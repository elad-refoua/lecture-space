
window.JourneyMixer=(() => {
 'use strict';
 const TRIM={garden:1.42,wonders:1.80,booth:2.15,workshop:1.88,meeting:1.63,library:1.64,practice:1.30};
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),soft=x=>{x=clamp(x);return x*x*(3-2*x)};
 function create(ctx,grains,seed=5){
  const r=window.JourneyGrains.chance(seed),beds=new Map(),log=[];
  const both=n=>{n.channelCount=2;n.channelCountMode='explicit';return n};
  const gain=(v=1,to)=>{const g=both(ctx.createGain());g.gain.value=v;if(to)g.connect(to);return g};
  const biquad=(type,f,q=.707,to,db=0)=>{const b=both(ctx.createBiquadFilter());b.type=type;b.frequency.value=f;b.Q.value=q;b.gain.value=db;if(to)b.connect(to);return b};
  const pan=(v,to)=>{const p=ctx.createStereoPanner();p.pan.value=v;p.connect(to);return p};
  const goals=new WeakMap();
  const glide=(param,v,tau,t)=>{const was=goals.get(param);if(was!==undefined&&Math.abs(was-v)<=Math.max(1e-5,Math.abs(v)*.004))return;goals.set(param,v);param.setTargetAtTime(v,t,tau)};
  const ceiling=both(ctx.createWaveShaper()),curve=new Float32Array(4097);
  for(let i=0;i<curve.length;i++){const x=i/2048-1,a=Math.abs(x);curve[i]=Math.sign(x)*(a<.5?a:.5+.2*Math.tanh((a-.5)/.2))}
  ceiling.curve=curve;ceiling.connect(ctx.destination);
  const floor=biquad('highpass',60,.707,ceiling);
  const master=gain(1,floor),open=gain(0,master),duck=gain(1,open),duckVoices=gain(1,open),presence=gain(1,duck);
  const room=ctx.createConvolver();room.buffer=grains.air;const roomOut=gain(.9,duck);
  room.channelCount=1;room.channelCountMode='explicit';const far=ctx.createDelay(.1),left=pan(-.8,roomOut),right=pan(.8,roomOut);far.delayTime.value=.017;room.connect(left);room.connect(far);far.connect(right);
  const presenceFar=gain(1,room);
  const steps=gain(1,duck),voices=gain(1,duckVoices);
  const last=gain(1,open);
  function play(buffer,t,{level=1,at=0,rate=1,to,send=0,far=room}={}){
   const s=ctx.createBufferSource(),g=gain(level*.71),p=pan(clamp(at,-1,1),to);let wet=null;
   s.buffer=buffer;s.playbackRate.value=rate;s.connect(g);g.connect(p);if(send){wet=gain(send);p.connect(wet);wet.connect(far)}
   s.start(Math.max(0,t));return s
  }
  function group(){
   const live=[],nodes=[];
   return {
    loop(name,rate,to){const s=ctx.createBufferSource();s.buffer=grains[name];s.loop=true;s.playbackRate.value=rate;s.connect(to);s.start(ctx.currentTime,r()*s.buffer.duration*.9);live.push(s);return s},
    tone(f,to,type='sine',detune=0){const o=ctx.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=detune;o.connect(to);o.start();live.push(o);return o},
    breath(param,depth,period){const g=gain(depth),o=this.tone(1/period,g);g.connect(param);nodes.push(g);return o},
    keep(...n){nodes.push(...n);return n[0]},
    end(){for(const s of live)try{s.stop()}catch{}live.length=nodes.length=0}
   }
  }
  const every=(least,more,fn)=>{let next=null;return (from,to)=>{if(next===null||next<from-1)next=from+r()*(least+more)*.6;while(next<to){fn(next);next+=least+r()*more}}};
  const PLACES={
   garden(out,far){
    const g=group(),leaves=gain(.1,out),lf=biquad('lowpass',6800,.5,leaves);g.loop('leaves',1,lf);
    const body=gain(.05,out),bf=biquad('bandpass',900,.45,body);g.loop('pink',.93,bf);
    const town=gain(.085,out),tf=biquad('bandpass',190,.5,town);g.loop('pink',.71,tf);g.breath(town.gain,.03,23);
    const string=gain(0),sp=pan(.32,out);string.connect(sp);const s1=biquad('bandpass',208,38,string),s2=biquad('bandpass',417,46,gain(.5,string)),s3=biquad('bandpass',629,52,gain(.22,string));for(const f of [s1,s2,s3])g.loop('pink',1.07,f);
    g.keep(leaves,lf,body,bf,town,tf,string,sp,s1,s2,s3);
    const places=[[-.75,.052,.30],[.62,.036,.45],[.15,.02,.7],[-.3,.015,.8]];
    const singers=grains.crickets.map((b,i)=>{let bout=0,rest=false;const gap=.52+i*.11+r()*.08;return every(gap,.05,t=>{
     if(bout--<=0){rest=!rest;bout=rest?5+r()*14|0:7+r()*16|0}
     if(!rest)play(b,t,{level:places[i][1]*(.8+r()*.3),at:places[i][0],rate:.985+r()*.02,to:out,far,send:places[i][2]})})});
    const car=every(38,46,t=>{
     const s=ctx.createBufferSource(),f=biquad('bandpass',300,.8),v=gain(0),p=ctx.createStereoPanner(),long=7+r()*4,way=r()<.5?-1:1;
     s.buffer=grains.pink;s.loop=true;s.connect(f);f.connect(v);v.connect(p);p.connect(out);
     v.gain.setValueCurveAtTime(Float32Array.from({length:40},(_,i)=>.060*Math.sin(Math.PI*i/39)**3),t,long);p.pan.setValueAtTime(-.6*way,t);p.pan.linearRampToValueAtTime(.6*way,t+long);f.frequency.setValueAtTime(380,t);f.frequency.linearRampToValueAtTime(230,t+long);
     s.start(t);s.stop(t+long)});
    return {g,wind(w,t){glide(leaves.gain,.006+.095*w*w,.35,t);glide(body.gain,.012+.085*w*w,.45,t);
      const pull=soft((w-.52)/.42);glide(string.gain,.17*pull,.5,t);for(const [f,k] of [[s1,208],[s2,417],[s3,629]])glide(f.frequency,k*(.94+.12*w),.4,t)},
     events(a,b){if(now.crickets!==false)for(const s of singers)s(a,b);car(a,b)}}
   },
   wonders(out,far){
    const g=group(),air=gain(.10,out),af=biquad('lowpass',300,.5,air);g.loop('pink',.63,af);g.breath(air.gain,.035,19);
    const high=gain(.018,out),hf=biquad('bandpass',1500,.4,high);g.loop('pink',.8,hf);g.breath(high.gain,.006,13);
    const reeds=gain(.03,out);g.loop('reeds',.9,reeds);g.keep(air,af,high,hf,reeds);
    const sky=gain(1,out);g.keep(sky);
    [[293.66,.001,31,-.5],[440,.0009,43,.45],[659.25,.0006,37,-.2],[987.77,.0003,29,.6]].forEach(([f,a,period,side])=>{const v=gain(a),p=pan(side,sky);v.connect(p);v.connect(far);g.tone(f,v,'sine',-3);g.tone(f,v,'sine',4);g.breath(v.gain,a*.85,period);g.keep(v,p)});
    const wave=every(2.6,3.4,t=>play(grains.laps[r()*grains.laps.length|0],t,{level:.030+r()*.034,at:-.55+r()*.8,rate:.85+r()*.3,to:out,far,send:.12}));
    const drop=every(3.5,9,t=>{let at=t;for(let n=1+(r()*2.4|0);n--;at+=.12+r()*.2)play(grains.drops[r()*grains.drops.length|0],at,{level:.012+r()*.014,at:-.5+r()*.9,rate:.8+r()*.5,to:out,far,send:.5})});
    return {g,wind(w,t){glide(reeds.gain,.006+.07*w*w,.6,t)},events(a,b){wave(a,b);drop(a,b)}}
   },
   booth:(out,far)=>hush(out,far,{modes:[[71,9,.21],[118,11,.12],[187,12,.05]],low:.09,air:.010,creak:[24,30,.02]}),
   workshop:(out,far)=>hush(out,far,{modes:[[92,7,.12],[163,8,.06]],low:.12,air:.026,creak:[60,60,.01]}),
   meeting:(out,far)=>hush(out,far,{modes:[[64,7,.17],[104,9,.10]],low:.15,air:.009,creak:[36,44,.014]}),
   library:(out,far)=>hush(out,far,{modes:[[48,6,.20],[83,8,.12],[131,9,.05]],low:.14,air:.017,creak:[34,40,.016],slow:17}),
   practice:(out,far)=>hush(out,far,{modes:[[88,6,.08]],low:.24,air:.020,street:.05,birds:[4,9,.013]})
  };
  function hush(out,far,o){
   const g=group(),low=gain(o.low,out),lf=biquad('lowpass',280,.5,low);g.loop('pink',.77,lf);
   for(const [f,q,a] of o.modes){const v=gain(a,out),b=biquad('bandpass',f,q,v);g.loop('brown',1+f/2000,b);g.breath(v.gain,a*.25,11+f/9);g.keep(v,b)}
   const air=gain(o.air,out),af=biquad('bandpass',2600,.35,air);g.loop('pink',.97,af);if(o.slow)g.breath(air.gain,o.air*.5,o.slow);g.keep(low,lf,air,af);
   if(o.street){const s=gain(o.street,out),f=biquad('bandpass',360,.5,s);g.loop('pink',.7,f);g.breath(s.gain,o.street*.5,14);g.keep(s,f)}
   const creak=o.creak&&every(o.creak[0],o.creak[1],t=>play(grains.creaks[r()*4|0],t,{level:o.creak[2]*(.6+r()*.6),at:-.8+r()*1.6,rate:.8+r()*.4,to:out,far,send:.35}));
   const bird=o.birds&&every(o.birds[0],o.birds[1],t=>{let at=t;const side=r()*1.6-.8,b=grains.sparrows[r()*6|0];for(let n=2+(r()*5|0);n--;at+=.13+r()*.12)play(b,at,{level:o.birds[2]*(.6+r()*.6),at:side,rate:.94+r()*.12,to:out,far,send:.8})});
   return {g,wind(){},events(a,b){creak?.(a,b);bird?.(a,b)}}
  }
  function bed(name){
   if(!beds.has(name)){
    const out=gain(0,presence),make=PLACES[name]||PLACES.wonders;
    const inner=gain(TRIM[name]||1,out),outFar=gain(0,presenceFar),far=gain(TRIM[name]||1,outFar);beds.set(name,{out,inner,outFar,far,weight:0,since:0,...make(inner,far)})
   }
   return beds.get(name)
  }
  const pass=(() => {
   let gate=null;
   return (k,t)=>{
    if(!gate){if(k<.003)return;const g=group(),v=gain(0,duck),f=biquad('bandpass',240,.9,v),low=gain(0,duck),lf=biquad('lowpass',95,1.1,low),wet=gain(.9,room);
     g.loop('pink',1.02,f);g.loop('brown',.9,lf);v.connect(wet);g.keep(v,f,low,lf,wet);gate={g,v,f,low,since:t}}
    if(k>=.003)gate.since=t;else if(t-gate.since>3){gate.g.end();gate=null;return}
    glide(gate.v.gain,.26*k*k,.10,t);glide(gate.low.gain,.16*k*k,.14,t);glide(gate.f.frequency,190+520*k,.12,t)
   }
  })();
  let crowd=null;
  function agents({day=0,working=0,done=0,level=0},t){
   if(!crowd){
    if(level<=.001)return;
    const g=group(),out=gain(0,voices),warm=biquad('lowpass',420,.5,out),ticks=gain(0,out);g.loop('tasks',1,ticks);
    const strings=[55,110,164.81,220,329.63,440,554.37,659.25].map((f,i)=>{const v=gain(0,warm);const h=gain(.45,v);g.tone(f,v,i<2?'triangle':'sine',-3);g.tone(f,h,'sine',4+i);g.keep(v,h);return v});
    g.keep(out,warm,ticks);crowd={g,out,warm,ticks,strings}
   }
   glide(crowd.out.gain,level,.7,t);
   crowd.strings.forEach((v,i)=>glide(v.gain,[.01,.013,.0105,.0085,.0065,.0048,.0036,.0028][i]*clamp(day-i),.5,t));
   glide(crowd.ticks.gain,.16*working*(1-done)*(.45+.55*day/8),.6,t);glide(crowd.warm.frequency,380+130*day+500*done,.8,t)
  }
  let dust=null;
  function record(on,t){
   if(!dust){if(!on)return;const g=group(),v=gain(0,voices);g.loop('crackle',1,v);dust={v,g}}
   glide(dust.v.gain,on?.080:0,on?.10:.18,t)
  }
  const once={
   needle:t=>play(grains.needle,t,{level:.075,at:.12,to:voices,send:.12}),
   lift:t=>play(grains.click,t,{level:.04,rate:.8,at:.12,to:last,send:.15}),
   hangup:t=>play(grains.click,t,{level:.085,to:last,send:.25}),
   arc(t,{note=0}={}){
    const land=[587.33,659.25,783.99,880,987.77,1174.66][note%6],long=1.15,s=ctx.createBufferSource(),f=biquad('bandpass',500,9),v=gain(0),p=ctx.createStereoPanner(),w=gain(.6);
    s.buffer=grains.pink;s.loop=true;s.connect(f);f.connect(v);v.connect(p);p.connect(voices);v.connect(w);w.connect(room);
    f.frequency.setValueAtTime(420,t);f.frequency.exponentialRampToValueAtTime(land*2.6,t+long*.6);f.frequency.exponentialRampToValueAtTime(land*2,t+long);
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.085,t+long*.55);v.gain.setTargetAtTime(0,t+long*.8,.16);p.pan.setValueAtTime(-.35,t);p.pan.linearRampToValueAtTime(.35,t+long);
    s.start(t);s.stop(t+long+1.6);
    const g=gain(0),q=ctx.createStereoPanner(),e=gain(.7),at=t+long;q.pan.value=.35;g.connect(q);q.connect(voices);g.connect(e);e.connect(room);
    const tones=[[1,1,.55],[2.76,.22,.22],[5.4,.07,.09]].map(([k,a,d])=>{const o=ctx.createOscillator(),h=gain(0);o.frequency.value=land*k;o.connect(h);h.connect(g);h.gain.setValueAtTime(0,at);h.gain.linearRampToValueAtTime(a,at+.006);h.gain.setTargetAtTime(0,at+.01,d);o.start(at);o.stop(at+3.4);return [o,h]});
    g.gain.value=.013
   },
   turn(t){const s=ctx.createBufferSource(),f=biquad('bandpass',150,5),v=gain(0);s.buffer=grains.brown;s.loop=true;s.connect(f);f.connect(v);v.connect(voices);
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.26,t+.7);v.gain.setTargetAtTime(0,t+.9,.55);f.frequency.setValueAtTime(120,t);f.frequency.linearRampToValueAtTime(185,t+.9);f.frequency.linearRampToValueAtTime(110,t+3);s.start(t);s.stop(t+4.2)}
  };
  let now={worlds:{},wind:.5},horizon=0,lastStep=-9,bag={};
  const api={ctx,out:ceiling,log,
   set(s,t=ctx.currentTime){
    now=s;const fast=s.quick??.16;
    for(const [name,w] of Object.entries(s.worlds))if(w>.002)bed(name);
    for(const [name,b] of beds){
     const w=clamp(s.worlds[name]||0);b.weight=w;
     for(const o of [b.out,b.outFar])glide(o.gain,Math.sin(w*Math.PI/2),fast,t);b.wind(s.wind,t);
     if(w>.002)b.since=t;else if(t-b.since>6){b.g.end();beds.delete(name)}
    }
    for(const o of [presence,presenceFar])glide(o.gain,s.presence??1,s.settle||.5,t);
    const d=s.duck??1;glide(duck.gain,d,d<(api.d??1)?.10:s.back||.9,t);glide(duckVoices.gain,d,d<(api.d??1)?.20:.6,t);api.d=d;
    glide(open.gain,s.open?1:0,s.open?s.openTau||.35:.07,t);glide(master.gain,s.master??1,.2,t);
    pass(clamp(s.pass||0),t);if(s.agents)agents(s.agents,t);record(!!s.record,t)
   },
   schedule(until,t=ctx.currentTime){
    const from=Math.max(horizon,t);if(until<=from)return;
    if(now.open)for(const b of beds.values())if(b.weight>.05)b.events(from,until);
    horizon=until
   },
   step({ground='stone',near=3,at=0,weight=1},t=ctx.currentTime){
    if(t-lastStep<.09)return;lastStep=t;
    const list=grains.steps[ground]||grains.steps.stone,i=bag[ground]=((bag[ground]??0)+1+(r()*(list.length-2)|0))%list.length;
    const level=.20*weight/(1+(near/3)**1.4)*(.82+r()*.3);play(list[i],t,{level,at:at*.7,rate:.94+r()*.12,to:steps,send:ground==='wood'||ground==='floor'?.35:.10});
    log.push([t,'step',ground,+level.toFixed(3)]);if(log.length>400)log.splice(0,200)
   },
   voice(name,data,t=ctx.currentTime+.005){if(!once[name])return;once[name](t,data);log.push([t,name])},
   beds:()=>Object.fromEntries([...beds].map(([k,b])=>[k,b.weight])),
   dispose(){for(const b of beds.values())b.g.end();master.gain.setTargetAtTime(0,ctx.currentTime,.05)}
  };
  return api
 }
 return {create,TRIM}
})();
