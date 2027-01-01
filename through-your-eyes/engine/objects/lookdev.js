
(() => {
 'use strict';
 const T=window.THREE,K=window.JourneyKit;
 for(const f of ['voice-levels','words','acts'])K.load('engine/objects/'+f+'.js');
 K.load('engine/activities.js');
 const WORDS={
  globe:{turn:['language','he'],calm:['speak',0]},
  record:{calm:['stop']},
  phone:{calm:['reset']},
  agents:{gather:['work'],settle:['done'],calm:['reset']}
 };
 const FOCUS={globe:[0,1.15,0],record:[0,.86,0],phone:[0,.74,.1],agents:[0,1.05,0]};
 const TURN={globe:72,record:46,phone:46,agents:42};
 const SLIDE={globe:'08',record:'10s',phone:'09',agents:'11'};
 window.JourneyObjects.living={create(ctx,{kind}){
  const o=window.JourneyLookdev.objects[kind].create(T,{contact:true,lights:false}),f=o.footprint,shot=s=>s&&{eye:s.eye,aim:s.target,fov:s.fov};
  const near={phone:{eye:[.2,1.24,.62],aim:[.0,.755,.05],fov:36}}[kind];
  const mine=()=>{try{const a=current(),p=a&&window.JOURNEY.plans().get(a.uid);return a.id===SLIDE[kind]&&p?.content==='world'}catch{return false}};
  let act=null;if(window.JourneyActs?.[kind])try{act=window.JourneyActs[kind](o)}catch(e){console.warn('journey: act '+kind+': '+e.message)}
  const root=new T.Group(),turn=new T.Matrix4();root.add(o.group);
  const face=on=>{o.group.rotation.y=on&&act?TURN[kind]*Math.PI/180:0;turn.makeRotationY(o.group.rotation.y);root.updateMatrixWorld(true);return turn};
  return {root,act,face,footprint:{r:Math.max(f.w,f.d)/2,h:f.h},focus:FOCUS[kind]||[0,f.h*.6,0],
   shots:{object:near||shot(o.shots.wide),close:shot(o.shots.close)},
   update(dt,t,info){
    if(act&&info?.rest&&!motionOK()&&mine()){act.update(dt,t,info);for(let i=0;i<60;i++)o.update(.1,t);return}
    o.update(dt,t);act?.update(dt,t,info||{})
   },
   step(k){if(act&&mine())act.step(k)},
   cue(name,data){
    if(name==='wake')return;
    if(name==='calm'&&act)act.leave();
    const [word,value]=WORDS[kind]?.[name]||[name,data?.value];o.cue(word,value)
   },
   dispose:()=>o.dispose()}
 }}
})();
