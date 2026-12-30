
(() => {
 'use strict';
 const {T}=window.JourneyKit;
 for(const f of ['voice-levels','words','acts'])window.JourneyKit.load('engine/objects/'+f+'.js');
 window.JourneyObjects['beadclock']={create(ctx){
  const root=new T.Group(),parts=window.JourneyParts.workshop;
  return {root,parts,footprint:{r:1.2,h:2},focus:[6.2,1.7,1.2],step(){},cue(){},update(){}}
 }};
 const VIEWS=[{eye:[1.6,1.62,0],aim:[6.2,1.7,0],fov:44},{eye:[1.6,1.62,0],aim:[6.2,1.7,0],fov:44},{eye:[1.6,1.62,0],aim:[6.2,1.7,0],fov:44}];
 window.JourneyActs['beadclock']=object=>window.JourneyAct(null,object,VIEWS,{build(){},enter(){},play(){},leave(){}})
})();
