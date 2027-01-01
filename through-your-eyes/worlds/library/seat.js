
(() => {
 'use strict';
 const {T}=window.JourneyKit;
 window.JourneyObjects['seat']={create(ctx,options={}){const root=new T.Group(),S=window.LibraryPlan.STOPS['seat'],W=S.wide;
  return {root,parts:window.JourneyParts.library,footprint:{r:.6,h:1.05},focus:S.object,shots:{object:W,close:W},step(k){},cue(name,data){},update(){}}}};
})();
