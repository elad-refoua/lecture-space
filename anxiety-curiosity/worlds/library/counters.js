
(() => {
 'use strict';
 const {T}=window.JourneyKit;
 window.JourneyObjects['counters']={create(ctx,options={}){const root=new T.Group(),S=window.LibraryPlan.STOPS['catalogue'],W=S.wide;
  return {root,parts:window.JourneyParts.library,footprint:{r:4,h:3.4},focus:S.object,shots:{object:W,close:W},step(k){},cue(name,data){},update(){}}}};
})();
