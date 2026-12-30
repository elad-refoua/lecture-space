
(() => {
 'use strict';
 const {T}=window.JourneyKit;
 for(const f of ['voice-levels','words','acts'])window.JourneyKit.load('engine/objects/'+f+'.js');
 window.JourneyObjects['cups3']={create(ctx){
  const root=new T.Group(),parts=window.JourneyParts.workshop;
  return {root,parts,footprint:{r:1.2,h:2},focus:[-5.5,1.15,-1.2],step(){},cue(){},update(){}}
 }};
 const VIEWS=[{eye:[-2.3,1.5,-1.2],aim:[-5.6,1.62,-1.2],fov:40},{eye:[-2.3,1.5,-1.2],aim:[-5.6,1.62,-1.2],fov:40},{eye:[-2.6,1.5,.2],aim:[-5.6,1.5,.9],fov:40}];
 window.JourneyActs['cups3']=object=>window.JourneyAct(null,object,VIEWS,{build(){},enter(){},play(){},leave(){}})
})();
