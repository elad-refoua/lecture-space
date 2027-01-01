
(function(){
 'use strict';
 const {sin,cos,sqrt,exp,abs,min,max,ceil}=Math;
 const clamp=x=>x<0?0:x>1?1:x;
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const gauss=(x,w)=>exp(-x*x/(w*w));
 const models=[
  {cx:445,ear:535,cheek:365,nose:304,
   lip:[[276,493,493],[286,497,502],[298,502,512],[312,506,516],[328,510,518],[345,514,519],[359,516,519],[375,518,518]],
   eye:[[274,346,346],[286,343,356],[294,345,361],[305,348,362],[320,360,360],
        [371,383,383],[385,376,391],[397,375,394],[408,379,395],[422,386,394],[437,394,394]]},
  {cx:292,ear:192,cheek:405,nose:496,
   lip:[[445,512,512],[454,509,514],[468,505,516],[481,501,516],[496,497,514],[510,493,511],[520,489,505],[526,487,487]],
   eye:[[382,399,399],[397,387,399],[411,380,399],[425,376,397],[437,376,393],[448,385,385],
        [493,370,370],[503,358,368],[513,352,366],[520,349,365],[527,351,360],[531,354,354]]}
 ];
 function pair(lines,x){
  let i=1;
  while(i<lines.length-1&&lines[i][0]<x)i++;
  const a=lines[i-1],b=lines[i],v=clamp((x-a[0])/(b[0]-a[0]));
  return [a[1]+(b[1]-a[1])*v,a[2]+(b[2]-a[2])*v]
 }
 function surface(model,sign){
  const {cx,ear,lip,eye,nose,cheek}=model;
  const xs=new Set([...eye,...lip].map(p=>p[0]));
  for(let x=0;x<768;x+=16)xs.add(x);
  for(let x=257;x<552;x+=9)xs.add(x);
  xs.add(768);
  const x1=lip[0][0],x2=lip.at(-1)[0],mouth=(x1+x2)/2;
  const vertices=[],cols=[...xs].sort((a,b)=>a-b);
  for(const x of cols){
   const [eu,el]=pair(eye,x),[mu,ml]=pair(lip,x);
   const width=x2-x1,s=(x-mouth)*2/width,q=sqrt(max(0,1-s*s));
   const corner=gauss(abs(x-mouth)-width*.5,24);
   const globe=gauss(x-cx,238),socket=clamp((el-eu)/14);
   const cheekW=gauss(x-cheek,94);
   const jawSide=gauss(x-mouth,131);
   const lowerHead=625-97*clamp((abs(x-cx)-104)/175);
   function vertex(y,band,f){
    const upper=band<2,inside=band===2;
    const dy=upper?mu-y:y-ml;
    const j=inside?f:band===3?1:0;
    const jaw=band===3?ease((y-ml)/35)*(1-ease((y-590)/110))*jawSide:0;
    const lipW=inside?1:gauss(dy,upper?27:52);
    const orbit=band===1?1:gauss(min(abs(y-eu),abs(y-el)),19);
    const eyeY=band===1?f:upper&&y<=eu?0:1;
    const z=184*globe*gauss(y-375,305)
        +57*cheekW*gauss(y-442,120)
        +76*gauss(x-nose,51)*gauss(y-427,46)
        +34*gauss(x-mouth,76)*gauss(y-505,47)
        -25*orbit*socket -39*gauss(x-ear,85)*gauss(y-418,100);
    vertices.push({
     x,y,z, u:17+x*440/768,v:-43+y*440/768,
     skin:(1-ease((y-lowerHead+2)/102))*ease((y-44)/88),
     jaw, curve:q, edge:lipW*q, gap:ml-mu, fraction:j, inMouth:inside,
     jawPoint:jaw*(1-lipW*q), cheek:cheekW*gauss(y-449,64),
     smile:corner*gauss(y-mu,42), squeeze:gauss(x-mouth,72)*gauss(y-(mu+ml)*.5,31),
     brow:gauss(y-(eu-36),20)*gauss(x-(ear+sign*143),118),
     lid:(el-eu)*orbit*(.78-eyeY), pupil:orbit*socket*sin(Math.PI*eyeY)
    })
   }
   for(let i=0;i<19;i++)vertex(72+(eu-72)*i/19,0,0);
   for(let i=0;i<4;i++)vertex(eu+(el-eu)*i/4,1,i/4);
   for(let i=0;i<15;i++)vertex(el+(mu-el)*i/15,1.5,1);
   for(const f of [0,.24,.37,.71,.88])vertex(mu+(ml-mu)*f,2,f);
   for(let i=0;i<=28;i++)vertex(ml+(1024-ml)*i/28,3,1)
  }
  return {vertices,n:vertices.length/cols.length,model,sign,mouth}
 }
 function triangle(a,b,c,dst,src,w,h,mat){
  if(a.y>b.y){const t=a;a=b;b=t}
  if(b.y>c.y){const t=b;b=c;c=t}
  if(a.y>b.y){const t=a;a=b;b=t}
  const y0=max(0,ceil(a.y)),y1=min(h,ceil(c.y));
  if(y1<=y0)return;
  const ax=a.x,ay=a.y,bx=b.x-ax,by=b.y-ay,cx=c.x-ax,cy=c.y-ay;
  const det=bx*cy-cx*by;
  if(abs(det)<.0001)return;
  const du=((b.u-a.u)*cy-(c.u-a.u)*by)/det;
  const dv=((b.v-a.v)*cy-(c.v-a.v)*by)/det;
  const xx=cx/cy,ud=(c.u-a.u)/cy,vd=(c.v-a.v)/cy;
  const l=by>0?bx/by:0,r=cy>by?(cx-bx)/(cy-by):0;
  for(let y=y0;y<y1;y++){
   const fy=y-ay,xa=ax+fy*xx,xb=y<b.y?ax+fy*l:b.x+(y-b.y)*r;
   const start=max(0,ceil(min(xa,xb))),end=min(w,ceil(max(xa,xb)));
   let u=a.u+fy*ud+(start-xa)*du,v=a.v+fy*vd+(start-xa)*dv;
   let idx=y*w+start;
   for(let x=start;x<end;x++,idx++,u+=du,v+=dv){
    if(mat){dst[idx]=mat;continue}
    if(u<0||v<0||u>=w-1||v>=h-1)continue;
    const i=(v|0)*w+(u|0);
    const aa=src[i],bb=src[i+1],cc=src[i+w],dd=src[i+w+1];
    if(!(aa|bb|cc|dd))continue;
    if(y>h*.69||y<62){dst[idx]=aa;continue}
    const rx=((u-(u|0))*128)|0,ry=((v-(v|0))*128)|0;
    const mask=0xff00ff;
    const p0=((((aa&mask)*(128-rx)+(bb&mask)*rx)>>>7)&mask);
    const p1=((((cc&mask)*(128-rx)+(dd&mask)*rx)>>>7)&mask);
    const p2=(((((aa>>>8)&mask)*(128-rx)+((bb>>>8)&mask)*rx)>>>7)&mask);
    const p3=(((((cc>>>8)&mask)*(128-rx)+((dd>>>8)&mask)*rx)>>>7)&mask);
    dst[idx]=(((p0*(128-ry)+p1*ry)>>>7)&mask)|((((p2*(128-ry)+p3*ry)>>>7)&mask)<<8)
   }
  }
 }
 window.boothFace=function(plate,blue){
  const w=plate.width,h=plate.height;
  const src=new Uint32Array(plate.getContext('2d').getImageData(0,0,w,h).data.buffer);
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d'),frame=ctx.createImageData(w,h),dst=new Uint32Array(frame.data.buffer);
  const rig=surface(models[+blue],blue?1:-1),{vertices,n,model,sign,mouth}=rig;
  const points=vertices.map(v=>({x:0,y:0,u:v.u,v:v.v}));
  const k=440/768, tx=17,ty=-43;
  const nextColumn=vertices.length-n;
  return function pose(a,voice){
   const {nod,turn,tilt,gaze,blink,breath,lift,smile}=a;
   const {open,round,wide}=voice;
   const cy=cos(turn),sy=sign*sin(turn),cp=cos(nod),sp=sin(nod);
   const cr=cos(tilt),sr=sign*sin(tilt);
   const hinge=.146*open,jy=sin(hinge),jz=cos(hinge);
   dst.fill(0);
   for(let i=0;i<vertices.length;i++){
    const v=vertices[i],p=points[i],strength=v.skin;
    const cornerLift=smile*6.2*v.smile;
    let z=v.z,x=v.x,y=v.y;
    const jointY=y-386,jointZ=z+24;
    y+=v.jawPoint*(jointZ*jy+jointY*(jz-1));
    z+=v.jaw*(jointZ*(jz-1)-jointY*jy);
    x-=sign*4.1*v.jaw*open;
    const mid=v.fraction-.31;
    const gap=1.8+(31+3.8*round-4.2*wide)*open;
    y+=v.edge*(gap-v.gap/max(.24,v.curve))*mid;
    x+=v.squeeze*((x-mouth)*(.10*wide-.30*round)+sign*4*round);
    z+=v.squeeze*round*10;
    y-=cornerLift+v.cheek*smile*3;
    y+=v.lid*blink-v.brow*lift*6.7;
    x+=sign*(gaze*4.8*v.pupil+v.smile*smile*(v.x>mouth?sign:-sign)*2.2);
    if(v.inMouth)z-=sin(Math.PI*v.fraction)*6;
    const dx=x-model.cx,dy=y-488;
    const vx=dx*cy+z*sy,vz=z*cy-dx*sy,vy=dy*cp+vz*sp;
    const persp=1+(vz*cp-dy*sp-z)/2500;
    const left=(vx*cr-vy*sr)*persp,down=(vx*sr+vy*cr)*persp;
    const sway=breath*(1-strength);
    p.x=tx+k*(x+(left-dx)*strength+sign*sway*1.8);
    p.y=ty+k*(y+(down-dy)*strength-breath*(2.2+1.8*(1-strength)));
    if(v.inMouth&&v.fraction>0){
     const height=min(1,10/gap);
     p.v=v.v+(min(.64,v.fraction/height*.55)-v.fraction)*v.gap*k
    }
   }
   const throat=blue?0xff272033:0xff162237;
   const tongue=blue?0xff4b496e:0xff344875;
   for(let i=0;i<nextColumn;i++){
    const row=i%n;
    if(row===n-1)continue;
    let mat=0;
    if(row>=38&&row<=42){
     if(vertices[i].curve===0&&vertices[i+n].curve===0)continue;
     if(row>=40)mat=row===42&&open>.58?tongue:throat;
     if(open<.12||round>.61&&row>=39)mat=throat;
    }
    triangle(points[i],points[i+n],points[i+1],dst,src,w,h,mat);
    triangle(points[i+1],points[i+n],points[i+n+1],dst,src,w,h,mat)
   }
   ctx.putImageData(frame,0,0);
   return canvas
  }
 }
})();
