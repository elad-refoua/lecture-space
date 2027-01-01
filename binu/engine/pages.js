
(() => {
 'use strict';
 const P=window.JOURNEY_REGISTRY?.pages||{};
 for(const [id,p] of Object.entries(P))if(!SOURCES.some(s=>s.id===id))SOURCES.push({id,title:p.title,act:p.act||'',steps:p.steps||0,time:p.time||'',skip:false,extra:true,
  fields:p.fields||[],notes:Array.from({length:(p.steps||0)+1},(_,k)=>p.notes?.[k]||''),aside:[],thumb:(p.files||[]).find(f=>/\.jpg$/.test(f))||''});
 const has=id=>Object.hasOwn(P,id);
 function wire(){
  const say=window.send,hush=window.haltMedia,mine=()=>{const a=current();return a&&(has(a.id)||window.JourneyBoards?.own(a))?a:null};let last=null;
  const words=(a,p)=>{const f=(p.fields||[]).filter(x=>/^answer\d+$/.test(x.key));return f.some(x=>a.fields?.[x.key]!==undefined&&a.fields[x.key]!==x.value)?{answers:f.map(x=>a.fields?.[x.key]??x.value)}:{}};
  function tell(a,k,anim,prev,arrive){
   const p=source(a);last={uid:a.uid,k};
   try{const s=window.JourneyActivities?.here();if(s){s.object.raw.act.told({id:a.id,uid:a.uid,k,anim,prev,arrive,finish:!anim&&prev===k,words:words(a,p)});
    if(!motionOK()&&JOURNEY.mode==='rest'){window.atriumTour.stop();window.restStage()}}}catch(e){console.warn('journey: page '+a.id+': '+e.message)}
   window.dispatchEvent(new MessageEvent('message',{source:frame.contentWindow,origin:location.protocol==='file:'?'null':location.origin,
    data:{studio:1,type:'state',id:a.id,uid:a.uid,k,steps:p.steps,note:a.notes?.[k]??p.notes?.[k]??'',aside:[]}}))
  }
  window.send=function(type,data={}){
   const a=mine();if(!a||!['show','step','keyboard'].includes(type))return say(type,data);
   if(type==='show'){
    say('pause');frame.hidden=true;const box=$('#custom');box.hidden=S.show;
    if(!S.show)box.innerHTML='<section class="plain"><div class="words"><strong></strong><h2>'+esc(label(a))+'</h2><p></p></div></section>';
    const fly=window.atriumTour?.inspect?.()||{},arrive=data.forward===true||fly.mode==='ride'&&!fly.from;
    const k=data.k||0,prev=last?.uid===a.uid?last.k:null,mark=last={uid:a.uid,k};setTimeout(()=>{if(last===mark&&current()===a&&S.k===k)tell(a,k,false,prev,arrive)});return
   }
   if(type==='step'&&!S.busy){const was=last?.uid===a.uid?last.k:S.k,k=was+data.dir;if(k<0||k>source(a).steps){edge(data.dir);return}tell(a,k,data.dir>0,was)}
  };
  window.haltMedia=function(...x){const r=hush(...x);if(window.JOURNEY)for(const o of JOURNEY.objects.values())o?.raw?.voice?.cut?.();return r}
 }
 window.JourneyPages={has,wire}
})();
