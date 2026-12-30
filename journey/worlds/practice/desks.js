
(() => {
 'use strict';
 const {T}=window.JourneyKit,yard=()=>window.JourneyParts.practice;
 window.JourneyObjects['six-desks']={create(){
  return {root:new T.Group(),parts:yard(),footprint:{r:1,h:1.2},focus:[0,.9,-1.7],step(){},shots:{object:{eye:[0,1.75,6.6],aim:[0,1.1,-2],fov:52}}}
 }};
 window.JourneyObjects['six-trays']={create(){
  const Y=yard(),{bag,box,lathe,lump,sheet,colors:{OAK,DARK,PAPER}}=Y.lib,root=new T.Group(),b=bag(),H=Y.plan.desk.h,r=window.JourneyKit.chance(17),dir=Y.side;
  const tray=(x,w=.56,d=.42)=>{b.add('wood',box(w,.014,d,.004),{at:[x,H+.012,.1],color:'#c39a68'});for(const s of [-1,1])b.add('wood',box(w,.036,.016,.005),{at:[x,H+.03,.1+s*d/2],color:OAK}).add('wood',box(.016,.036,d,.005),{at:[x+s*w/2,H+.03,.1],color:OAK})};
  [2,3].forEach((q,i)=>{const p=Y.desks[dir>0?q:5-q];b.in([p.x,0,p.z],p.yaw,()=>{
   for(const s of [-1,1])tray(s*.33+.05);const before=.33*dir+.05,after=-.33*dir+.05,y=H+.02;
   if(i===0){
    for(let k=0;k<6;k++)b.add('soft',lump(.036+r()*.012,k+1,.22,2),{at:[before+(k%3-1)*.14+(r()-.5)*.04,y+.024,.1+(k<3?-.08:.08)+(r()-.5)*.05],scale:[1.15,.7,1],turn:[0,r()*6,0],color:['#8d8a83','#a89a86','#74767c','#b7a78c','#93816f','#7f8784'][k]});
    for(let k=0;k<3;k++)b.add('soft',lathe([[0,.012],[.03,.012],[.055,.026],[.074,.055],[.079,.056],[.062,.022],[.035,.002],[0,0]],24),{at:[after+(k-1)*.17,y,.1],color:'#e6dcc8'})
   }else{
    for(let k=0;k<7;k++)b.add('soft',(()=>{const g=lump(.048+r()*.014,k*3+2,.5,2).toNonIndexed();g.computeVertexNormals();return g})(),{at:[before+(r()-.5)*.30,y+.035+(k>4?.05:0),.1+(r()-.5)*.2],turn:[r()*3,r()*6,0],color:PAPER,vary:.05});
    for(let k=0;k<4;k++)b.add('soft',box(.105,.004,.24,.001),{at:[after+(k-1.5)*.125,y+.003,.1],turn:[0,(r()-.5)*.05,0],color:'#f4ecdb'})
   }})});
  root.add(b.done('six trays'));
  return {root,parts:Y,footprint:{r:1,h:1},focus:[0,.85,-1.7],step(){},shots:{object:{eye:[.1,1.62,.9],aim:[0,.86,-1.75],fov:50}}}
 }}
})();
