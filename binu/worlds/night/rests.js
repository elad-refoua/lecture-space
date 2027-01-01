
(() => {
 'use strict';
 const {T}=window.JourneyKit;
 const REST={'bell-panel':{focus:[1,1.45,4.92],r:.3,h:1.8},'blind-cords':{focus:[3.5,1.27,-4.6],r:.5,h:2.5},'night-phone':{focus:[4.6,.6,.55],r:1.1,h:1.1},'window-across':{focus:[-1,1.75,-11],r:.8,h:2.5},'ticket-roll':{focus:[-10.1,1.42,.36],r:.4,h:1.7}};
 for(const [name,x] of Object.entries(REST))window.JourneyObjects[name]={create(){const root=new T.Group();return {root,parts:window.JourneyParts.night,footprint:{r:x.r,h:x.h},focus:x.focus,step(){},cue(){},update(){}}}}
})();
