
(() => {
 'use strict';
 const {T}=window.JourneyKit;
 for(const f of ['voice-levels','words','acts'])window.JourneyKit.load('engine/objects/'+f+'.js');
 window.JourneyObjects['hoops']={create(ctx){
  const root=new T.Group(),parts=window.JourneyParts.workshop;
  return {root,parts,footprint:{r:1.2,h:2},focus:[0,1.9,.4],step(){},cue(){},update(){}}
 }};
 const VIEWS=[{eye:[0,1.7,5.6],aim:[0,2.0,0],fov:46},{eye:[0,1.6,1.1],aim:[0,1.9,-1.6],fov:46},{eye:[0,1.5,-1.9],aim:[0,1.65,-3.5],fov:46},{eye:[0,1.4,-3.72],aim:[0,1.32,-4.4],fov:46}];
 window.JourneyActs['hoops']=object=>window.JourneyAct(null,object,VIEWS,{build(){},enter(){},play(){},leave(){}})
})();
