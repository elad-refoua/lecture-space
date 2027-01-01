
window.JourneyDoubleVoice=(() => {
 'use strict';
 const D=()=>window.JourneyDoubleLines,L=()=>window.JourneyDoubleLevels||{hop:.05,clips:{}};
 function loud(id,a,b,own){
  const m=!own&&L().clips[id];if(!m?.l){let s=0;for(let i=0;i<4;i++){const t=a+(b-a)*(i+.5)/4;s+=t<0||t>length(id,own)?0:.3+.5*Math.abs(Math.sin(t*5.3))*Math.abs(Math.sin(t*1.9+1))}return s/4}
  const h=L().hop,i0=Math.floor(a/h),i1=Math.max(i0+1,Math.ceil(b/h));let s=0;for(let i=i0;i<i1;i++)s+=m.l[i]||0;return s/(i1-i0)/100
 }
 async function read(){
  return false;
  const get=async f=>{throw Error(f)};
  let list;try{list=await (await get('clips.json')).json()}catch(e){console.warn('double: '+e.message+', levels.js is used');return false}
  const clips={};for(const c of list)if(/^[\w.-]+$/.test(c.file)){const m=L().clips[c.id];clips[c.id]={file:c.file,dur:c.seconds,gap:c.gap_after??0,text:c.text,l:m&&Math.abs(m.dur-c.seconds)<.06?m.l:null}}
  window.JourneyDoubleLevels={hop:.05,clips};
  const Off=window.OfflineAudioContext;if(!Off)return true;const ear=new Off(1,1,24000);
  for(const c of Object.values(clips))try{
   const b=await ear.decodeAudioData(await (await get(c.file)).arrayBuffer()),x=b.getChannelData(0),n=Math.round(b.sampleRate*.05),r=[];
   for(let i=0;i<x.length;i+=n){let q=0,k=Math.min(n,x.length-i);for(let j=0;j<k;j++)q+=x[i+j]*x[i+j];r.push(Math.sqrt(q/k))}
   const top=[...r].sort((p,q)=>p-q)[Math.floor(r.length*.97)]||1;c.l=r.map(v=>Math.min(100,Math.round(100*v/top)))
  }catch(e){console.warn('double: loudness of '+c.file+': '+e.message)}
  return true
 }
 const ready=read();
 const text=id=>L().clips[id]?.text||D().lines[id]?.he||'';
 const length=(id,own)=>own?.seconds||L().clips[id]?.dur||Math.max(.9,text(id).split(' ').length/2.4);
 const breath=id=>L().clips[id]?.gap??0;
 function silence(){const n=8000,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),w=(i,s)=>{for(let k=0;k<4;k++)b[i+k]=s.charCodeAt(k)};
  w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,n,true);v.setUint32(28,n,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);
  let s='';for(const x of b)s+=String.fromCharCode(x);return 'data:audio/wav;base64,'+btoa(s)}
 function create(){
  let still=null;
  let list=[],at=0,t=0,wait=0,playing=false,held=false,audio=null;const files=new Map(),swap={},now={id:null,t:0,dur:0,speaking:false,line:0};
  const byHand=()=>!!window.JOURNEY?.clock?.manual||!!window.JOURNEY_DOUBLE_SILENT;
  const source=id=>swap[id]||(L().clips[id]?D().folder+L().clips[id].file:null);
  function file(id){
   const src=source(id);if(!src||byHand())return null;
   let a=files.get(src);if(!a){a=new Audio(src);a.preload='auto';a.bad=false;a.addEventListener('error',()=>{a.bad=true});files.set(src,a)}
   return a
  }
  function begin(){
   if(audio&&!audio.paused)audio.pause();t=0;wait=0;const id=list[at].id;audio=file(id);
   if(audio){audio.currentTime=0;audio.play().catch(()=>{audio&&(audio.bad=true)})}
  }
  const own=id=>{if(!swap[id])return null;const a=files.get(swap[id]);return {seconds:a&&Number.isFinite(a.duration)?a.duration:null}};
  function stop(){if(audio&&!audio.paused)audio.pause();audio=null;playing=false;list=[];now.id=null;now.speaking=false}
  return {now,
   prepare(ids){for(const id of ids)file(id)},
   play(ids){stop();list=ids.map(id=>({id}));at=0;playing=list.length>0;if(playing)begin()},
   cut:stop,
   open(on){if(!on){still?.pause();return}if(byHand())return;if(!still){still=new Audio(silence());still.loop=true}if(still.paused)still.play().catch(()=>{})},
   replace(id,src){if(typeof src==='string'&&(/^objects\/double\/audio\/[\w.-]+\.(mp3|wav|m4a)$/.test(src)||/^data:audio\//.test(src)))swap[id]=src;else delete swap[id]},
   hold(on){if(on===held)return;held=on;if(!audio||!playing)return;if(on)audio.pause();else if(t<length(list[at].id,own(list[at].id)))audio.play().catch(()=>{})},
   get busy(){return playing},
   total:ids=>ids.reduce((s,id)=>s+length(id,own(id))+breath(id),0),
   update(dt){
    if(!playing||held)return;
    const id=list[at].id,mine=own(id),dur=length(id,mine);
    if(audio&&!audio.bad&&!audio.ended&&t<dur){
     if(audio.readyState>2&&!audio.paused&&audio.currentTime>0)t=audio.currentTime;else if((wait+=dt)>4)t+=dt
    }else t+=dt;
    if(audio?.ended&&t<dur)t=dur;
    if(t>=dur+(at<list.length-1?breath(id):0)){
     if(at<list.length-1){at++;begin();return}
     if(t>=dur+breath(id)){stop();return}
    }
    now.id=id;now.line=at;now.t=t;now.dur=dur;now.speaking=t<dur
   },
   rhythm(){if(!now.speaking)return {quick:0,slow:0};const m=own(now.id),t0=now.t;return {quick:loud(now.id,t0-.04,t0+.10,m),slow:loud(now.id,t0-.5,t0+.4,m)}},
   dispose(){stop();still?.pause();files.clear()}}
 }
 return {create,length,breath,text,ready}
})();
