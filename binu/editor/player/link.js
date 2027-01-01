
'use strict';
(() => {
 const J=window.JOURNEY,ask=new URLSearchParams(location.search),SPACE=false;
 const plainSend=send;let before=-1;
 const setting=()=>{const j=S.d?.journey||{},lang=j.lang==='en'?'en':'he';return {lang,dir:j.dir==='ltr'||j.dir==='rtl'?j.dir:lang==='en'?'ltr':'rtl'}};
 const lookOf=a=>({...setting(),edit:!!SpaceMedia.edit&&!S.show,goes:a.goes||a.stage?.links||null});
 addEventListener('message',e=>{const m=e.data;if(e.source!==frame.contentWindow||m?.studio!==1||m.type!=='cue'||m.uid!==current()?.uid)return;dispatchEvent(new CustomEvent('space-cue',{detail:{uid:m.uid,at:m.at,step:S.k,...(m.item!==undefined&&{item:m.item})}}))});
 window.send=(type,data={})=>{
  if(type==='show'){
   const a=current(),back=S.i<before;before=S.show?S.i:-1;
   if(a?.id==='page')data={...data,page:a.page,look:lookOf(a),arrive:S.show&&!sampler&&!back&&data.k===0}
   if(a?.id==='28'){
    const other=!['signature','proof'].includes(S.d.id)&&!S.d.id.startsWith('jerusalem'),c=other&&window.JourneyLinks?.open([S.d.journey?.companion],1)[0];
    data={...data,otherEvent:other,companion:c?{href:c.href,name:JourneyLinks.name(c,setting().lang)}:null}
   }
  }
  return plainSend(type,data)
 };
 {
  const R=window.JOURNEY_REGISTRY,files=new Set([R.worlds,R.objects,R.figures].flatMap(t=>Object.values(t)).flatMap(x=>x.src||[]));
  let here=false,asked=false;const rest0=window.restStage,begin1=window.begin;
  window.restStage=()=>{if(here)return rest0();asked=true;try{window.JOURNEY.early?.(current())}catch{}};
  let open=null;window.begin=(n,full)=>{if(here||window.JourneyStills?.of(S.d?.slides[n]?.uid,0))return begin1(n,full);open=()=>{if(!S.show)begin1(n,full)}};
  window.JourneyStills?.ready.then(()=>{if(!here&&asked&&!S.busy)window.restStage()});
  if(new URLSearchParams(location.search).has('show')&&window.JourneyStills)JourneyStills.ready.then(function go(){
   if(S.show||here)return;const a=S.d?.slides[S.i];
   if(a&&S.ready&&(!source(a)||S.info?.uid===a.uid)&&JourneyStills.of(a.uid)&&document.fonts.status==='loaded')window.begin(S.i,false);else setTimeout(go,50)
  });
  const whole=new Promise(done=>document.readyState==='complete'?done():addEventListener('load',done,{once:true}));
  Promise.race([Promise.all([whole,JourneyNear.first]),new Promise(done=>setTimeout(done,60000))]).then(async()=>{
   await Promise.race([window.JourneyStills?.ready,new Promise(done=>setTimeout(done,2500))]);
   if(!window.JourneyStills?.of(current()?.uid))try{await Promise.race([window.JOURNEY.first?.(),new Promise(done=>setTimeout(done,15000))])}catch{}
   here=true;if(asked&&!S.busy)window.restStage();open?.()
  });
 }

})();
