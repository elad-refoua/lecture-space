
(() => {
 'use strict';
 window.JourneyObjects=window.JourneyObjects||{};
 window.JourneyObjects.console={create(){
  const {T}=window.JourneyKit,root=new T.Group(),parts=window.JourneyParts.booth;
  return {root,parts,footprint:{r:1.6,h:1},focus:[-.35,1.3,-.4],shots:{object:{eye:[-1.15,1.72,4.9],aim:[-.7,1.42,-.6],fov:40},close:{eye:[-.9,1.62,2.2],aim:[-.6,.95,-.3],fov:38}},cue(){},step(){}}
 }}
})();
