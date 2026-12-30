
(() => {
 'use strict';
 const PI=Math.PI,add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
 function view({eye,at,see,fov,page:[px,py,fill,far]}){
  const tv=Math.tan(fov/2*PI/180),th=tv*16/9;let yaw=Math.atan2(at[0]-eye[0],-(at[2]-eye[2])),pitch=0;
  const axes=()=>{const c=Math.cos(pitch),s=Math.sin(pitch);return {f:[Math.sin(yaw)*c,s,-Math.cos(yaw)*c],r:[Math.cos(yaw),0,Math.sin(yaw)],u:[-Math.sin(yaw)*s,c,Math.cos(yaw)*s]}};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],d=add(at,eye,-1);
  for(let i=0;i<40;i++){const {f,r,u}=axes(),z=dot(d,f);yaw+=.7*(dot(d,r)/z/th-see[0])*th;pitch+=.7*(dot(d,u)/z/tv-see[1])*tv}
  const {f,r,u}=axes(),put=(x,y,k)=>add(add(add(eye,f,k),r,x*th*k),u,y*tv*k),at2=put(px,py,far),turn=-yaw;
  let k=1.2;while(k<6&&put(0,-.74,k)[1]>.72)k+=.02;const plate=put(px+(px>0?.42:-.42),-.74,k);
  return {pane:{eye,aim:add(eye,f,4),fov},sheet:{at:at2,yaw:turn,width:fill*2*far*th},plate:[plate[0],0,plate[2],turn]}
 }
 const STOPS={
  rings:{of:'04',object:{eye:[.05,1.7,5.9],aim:[0,2.0,-1],fov:44},v:{eye:[.05,1.62,6.15],at:[0,2.55,1.4],see:[-.575,.2],fov:54,page:[.395,.2,.585,2.7]}},
  counter:{of:'04b',object:{eye:[-3.1,1.6,-.5],aim:[-5.6,1.2,-1.2],fov:38},v:{eye:[-3.85,1.46,.95],at:[-5.5,1.12,-1.2],see:[-.585,-.33],fov:41,page:[.375,.2,.6,2.0]}},
  doors:{of:'04c',object:{eye:[-1.5,1.62,.4],aim:[-1.7,1.6,6.2],fov:50},v:{eye:[-2.0,1.6,-3.4],at:[-1.6,1.3,6.1],see:[.47,-.12],fov:51,page:[-.44,.3,.54,2.7]}},
  clock:{of:'06',object:{eye:[2.4,1.62,.9],aim:[6.3,1.75,1.5],fov:44},v:{eye:[1.1,1.6,2.7],at:[6.3,1.78,1.95],see:[-.52,.05],fov:42,page:[.37,.18,.6,2.8]}},
  planks:{of:'cutter',v:{eye:[-2.9,1.55,3.2],at:[-6.1,1.3,3.2],see:[-.6,-.1],fov:42,page:[.37,.18,.6,2.2]}},
  tack:{of:'bridle',v:{eye:[-2.5,1.5,4.3],at:[-6.0,1.15,4.55],see:[-.6,-.1],fov:44,page:[.37,.18,.6,2.2]}},
  stool:{of:'wheel-of-work',v:{eye:[2.5,1.75,3.3],at:[5.6,.7,4.2],see:[-.58,-.3],fov:44,page:[.37,.2,.6,2.2]}},
  'bench-two':{of:'seven-files',v:{eye:[2.6,1.9,-1.7],at:[3.8,.95,-5.6],see:[-.5,-.24],fov:46,page:[.38,.22,.58,2.3]}},
  board:{of:'whiteboard',v:{eye:[-4.3,1.6,-2.2],at:[-4.2,1.55,-5.95],see:[-.56,.05],fov:46,page:[.38,.18,.6,2.2]}},
  cabinet:{of:'three-keys',v:{eye:[-3.2,1.55,-2.9],at:[-6.2,1.15,-4.45],see:[-.6,-.06],fov:44,page:[.36,.18,.58,1.75]}},
  knot:{of:'useful-fiction',v:{eye:[2.2,1.9,-9.2],at:[5,.8,-10],see:[-.55,-.25],fov:44,page:[.37,.2,.6,2.2]}},
  sheds:{of:'note-and-lock',v:{eye:[.2,1.65,-8.2],at:[.2,1.0,-13],see:[-.55,-.1],fov:44,page:[.37,.18,.6,2.4]}},
  cloches:{of:'errand-boys',v:{eye:[-.6,1.9,-9.6],at:[-4.2,.5,-10],see:[-.55,-.3],fov:44,page:[.37,.2,.6,2.2]}}
 };
 const WALKS={
  'rings counter':{ms:4000,by:[{eye:[-1.0,1.72,5.0],aim:[-.7,1.7,0],fov:54},{eye:[-2.7,1.68,3.1],aim:[-4.7,1.35,-1.0],fov:50}]},
  'counter doors':{ms:4000,by:[{eye:[-2.65,1.64,.4],aim:[-6.2,1.45,1.1],fov:48},{eye:[-2.1,1.64,-1.7],aim:[-4.1,1.45,4.2],fov:50}]},
  'doors clock':{ms:4600,by:[{eye:[-2.25,1.63,-1.2],aim:[-1.9,1.5,6],fov:50},{eye:[-1.95,1.63,1.7],aim:[.4,1.45,6.3],fov:50},{eye:[-.5,1.62,3.1],aim:[4.2,1.6,4.4],fov:46}]}
 };
 function walk(from,to,dir='rtl'){
  const w=WALKS[from+' '+to];if(!w)return null;const m=dir==='ltr'?-1:1,s=stations(dir).stations,P=p=>[p[0]*m,p[1],p[2]];
  return {ms:w.ms,keys:[s[from].shots.pane,...w.by.map(k=>({eye:P(k.eye),aim:P(k.aim),fov:k.fov})),s[to].shots.pane]}
 }
 const round=a=>typeof a==='number'?+a.toFixed(3):Array.isArray(a)?a.map(round):a;
 function stations(dir='rtl'){
  const m=dir==='ltr'?-1:1,P=p=>round([p[0]*m,p[1],p[2]]),S=s=>({eye:P(s.eye),aim:P(s.aim),fov:s.fov}),out={},plates={};
  for(const [name,s] of Object.entries(STOPS)){
   const q=view(s.v),near=s.object||{eye:s.v.eye,aim:s.v.at,fov:s.v.fov-6};
   out[name]={at:[0,0,0],yaw:0,object:[0,0,0],objectYaw:0,sheet:{at:P(q.sheet.at),yaw:round(q.sheet.yaw*m),width:round(q.sheet.width)},shots:{pane:S(q.pane),object:S(near),close:S(near),wide:S(near)}};
   plates[name]=round([q.plate[0]*m,q.plate[1],q.plate[2],q.plate[3]*m])
  }
  return {stations:out,plates}
 }
 window.JourneyWorkshop=Object.assign(window.JourneyWorkshop||{},{plan:{STOPS,stations,walk}})
})();
