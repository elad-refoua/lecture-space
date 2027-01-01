
(() => {
 'use strict';
 const {T}=window.JourneyKit;
 for(const f of ['voice-levels','words','acts'])window.JourneyKit.load('engine/objects/'+f+'.js');
 window.JourneyObjects['threedoors']={create(ctx){
  const root=new T.Group(),parts=window.JourneyParts.workshop;
  return {root,parts,footprint:{r:1.2,h:2},focus:[-1.9,1.4,6],step(){},cue(){},update(){}}
 }};
 const VIEWS=[{eye:[-1.9,1.62,.2],aim:[-1.9,1.75,6.2],fov:44},{eye:[-1.9,1.62,.2],aim:[-1.9,1.75,6.2],fov:44},{eye:[-1.9,1.62,.2],aim:[-1.9,1.75,6.2],fov:44},{eye:[2.4,1.65,1.4],aim:[3.2,1.55,8],fov:38}];
 window.JourneyActs['threedoors']=object=>window.JourneyAct(null,object,VIEWS,{build(){},enter(){},play(){},leave(){}})
})();
