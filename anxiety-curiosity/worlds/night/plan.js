
(() => {
 'use strict';
 const X=5.2,Z=4.7,H=2.85;
 const P={X,Z,H,
  win:{x0:-2.8,x1:2.8,y0:.92,y1:2.5},
  door:{w:1.3,h:2.28},
  hall:{x0:-10.2,x1:-5.4,z0:-1.95,z1:1.05,h:2.7,door:[-1.1,-.15],side:[-8.95,-8.05]},
  opp:{z:-11,x0:-7.4,x1:5.1,roof:3.3,ground:-6.2,windows:[-3,-1,1,3],glow:[-3,-1,3],lone:2},
  sofa:{x:4.62,z:.55,yaw:-Math.PI/2},shelf:{x:3.5,y:.98,z:-4.56},cords:{x:3.5,top:2.46,low:1.27,step:.14},table:{x:-4.5,z:1.75},bells:{x:1,y:1.45,z:4.92},
  lampStreet:[[-1.9,-1.15,-8.1],[7.4,-1.15,-8.1]],lampDoor:[1.0,2.13,5.21],lampHall:[-9.98,2.1,.36],
  phoneSofa:null,phoneShelf:null
 };
 const T16=Math.tan(16*Math.PI/180)*32/9;
 P.STOPS={
  bell:    {eye:[1.62,1.52,7.1],look:0,width:.78,fill:.58,object:[1,1.45,4.92],plate:[1.95,1.04,4.95]},
  window:  {eye:[2.12,1.56,-1.7],look:0,width:1.02,fill:.56,object:[-1,1.65,-11],plate:[2.42,1.12,-4.5]},
  sill:    {eye:[1.95,1.56,.95],look:0,width:1.35,fill:.56,object:[0,.96,-4.5],plate:[3.05,.72,-3.6]},
  cords:   {eye:[4.33,1.45,-1.9],look:0,width:.86,fill:.58,object:[3.5,1.27,-4.56],plate:[4.72,.88,-4.62]},
  chair:   {eye:[-1.9,1.5,2.5],look:-Math.PI/2,width:1.3,fill:.56,object:[4.62,0,.55],plate:[3.6,.5,3.3]},
  corridor:{eye:[-5.75,1.5,-.86],look:Math.PI/2,width:1.12,fill:.58,object:[-10.05,1.42,.36],plate:[-10.12,.62,-1.05]},
  table:   {eye:[-1.15,1.5,.72],look:Math.PI/2,width:1.1,fill:.56,object:[-4.5,.75,1.75],plate:[-4.7,.74,.62]}
 };
 P.pane=s=>{
  const wide=s.width/s.fill,d=wide/T16,side=Math.min(.24,(1-s.fill)*.78)*(P.mirror?-1:1),turn=.05,n=[Math.sin(s.look),Math.cos(s.look)],u=[n[1],-n[0]],c=d*Math.cos(turn),q=d*Math.sin(turn),e=s.eye;
  const aim=[e[0]-n[0]*c+u[0]*q,e[1]-.02*d,e[2]-n[1]*c+u[1]*q],k=side*wide/2;
  return {eye:[...e],aim,fov:32,d,sheet:{at:[aim[0]+u[0]*k,aim[1]+(1-s.fill)*.32*wide*9/16,aim[2]+u[1]*k],yaw:s.look,width:s.width}}
 };
 const N={out:[0,8.4],step:[.35,6.2],door:[0,4.7],mid:[.2,2.9],west:[-3.4,.2],gap:[-5.3,-.62],hall:[-6.2,-.72]};
 const HOME={bell:['step'],window:['mid'],sill:['mid'],cords:['mid','sofaSide'],chair:['mid'],corridor:['mid','west','gap'],table:['mid']};N.sofaSide=[2.9,-.7];
 P.way=(from,to)=>{
  const a=from?['bell'===from?'step':null,...(from==='bell'?[]:[...HOME[from]].reverse())].filter(Boolean):['out','door'],b=to?(to==='bell'?['step']:HOME[to]):['door','out'];
  let l;
  if(!from)l=to==='bell'?['out']:['out','door',...HOME[to]];else if(!to)l=from==='bell'?['out']:[...a,'door','out'];
  else if(from==='bell')l=['step','door',...b];else if(to==='bell')l=[...a,'door','step'];
  else{const tail=a.slice(),head=b.slice();while(tail.length>1&&head.length>1&&tail.at(-1)===head[0]&&tail.at(-2)===head[1]){tail.pop();head.shift()}if(tail.at(-1)===head[0])tail.pop();l=[...tail,...head];
   if(from!=='corridor'&&to!=='corridor'&&from!=='cords'&&to!=='cords')l=[]}
  return l.map(n=>N[n])
 };
 P.CLOSED=['first-place-2025','first-place'];
 (typeof window==='undefined'?globalThis:window).NightPlan=P
})();
