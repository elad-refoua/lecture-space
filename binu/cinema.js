'use strict';
const movie=$('#dolly'),theatre=$('#cinema'),motionOK=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
let animationId=0,guard;
const studioPlane={bounds:{x:0,y:0,s:1},pending:null,raf:0};
const surface=$('#portal'),stageEl=$('#screen'),nearSet=$('#outgoing'),farSet=$('#incoming'),post=$('#divider');
const unit=n=>Math.max(0,Math.min(1,n));
const cameraDelta=(now,last,pace)=>last==null?0:Math.min(64,Math.max(0,now-last))*pace;
const smooth=t=>t*t*(3-2*t);
const fullQuad=[0,0,1,0,1,1,0,1];
function corners(room,time){
 const track=window.STUDIO_TRACK?.[room];
 if(!track?.length)return [.35,.35,.65,.35,.65,.65,.35,.65];
 const f=Math.min(track.length-1,Math.max(0,time*24)),i=Math.floor(f);
 const a=track[i],b=track[Math.min(i+1,track.length-1)];
 return a.map((v,k)=>v+(b[k]-v)*(f-i))
}
function projection(q,{x=0,y=0,s=1}={}){
 const [x0,y0,x1,y1,x2,y2,x3,y3]=q.map((v,i)=>i%2?y+900*s*v:x+1600*s*v);
 const dx=x1-x2,dy=y1-y2,ux=x3-x2,uy=y3-y2;
 const sx=x0-x1+x2-x3,sy=y0-y1+y2-y3,det=dx*uy-ux*dy;
 if(!Number.isFinite(det)||Math.abs(det)<1e-6)return;
 const g=(sx*uy-ux*sy)/det,h=(dx*sy-sx*dy)/det;
 const m=[(x1-x0+g*x1)/1600,(y1-y0+g*y1)/1600,0,g/1600,
          (x3-x0+h*x3)/900,(y3-y0+h*y3)/900,0,h/900,
          0,0,1,0,x0,y0,0,1];
 return 'matrix3d('+m.join(',')+')'
}
function project(room,q,material=1,visibility=1){
 studioPlane.quad=q;
 const matrix=projection(q,studioPlane.bounds);
 if(!matrix)return;
 if(surface.dataset.room!==room)surface.dataset.room=room;
 surface.style.setProperty('--projection',matrix);
 surface.style.setProperty('--material',material);
 surface.style.opacity=String(visibility)
}
function pose(layer,dx,dy,scale){
 layer._framing=[dx,dy,scale];
 layer.style.transform=`translate3d(${1600*dx}px,${900*dy}px,0) scale(${scale})`
}
function lens(layer,room,time,amount,shift,active,light=1,inside=false){
 const q=corners(room,time);
 const cx=(q[0]+q[2]+q[4]+q[6])/4,cy=(q[1]+q[3]+q[5]+q[7])/4;
 const w=(q[2]+q[4]-q[0]-q[6])*.5;
 const atrium=room==='lobby'&&inside;
 const start=atrium ? .34+.12*smooth(unit(time/2.5)):w;
 const z=Math.pow(start,1-amount)/w;
 const ax=atrium ? .5:cx,ay=atrium ? .596:cy;
 const x=Math.max(1-z,Math.min(0,ax+(.5-ax)*amount-cx*z));
 const y=Math.max(1-z,Math.min(0,ay+(.5-ay)*amount-cy*z));
 pose(layer,shift,0,1);
 for(const child of layer.children)pose(child,x,y,z);
 if(!active)return;
 const align=smooth(amount);
 const quad=q.map((v,i)=>{
  const center=i%2?cy:cx;
  const flat=center+(fullQuad[i]-.5)*w;
  return (v+(flat-v)*align)*z+(i%2?y:x+shift)
 });
 project(room,quad,1-smooth(unit((amount-.78)/.22)),light)
}
function phase(name,t){
 stageEl.dataset.phase=name;
 stageEl.dataset.level=unit(t).toFixed(4)
}
function revealDestination(){
 const f=studioPlane.pending;studioPlane.pending=null;
 if(f)f()
}
function cancelMovie(){
 window.atriumTour?.stop();
 animationId++;clearTimeout(guard);cancelAnimationFrame(studioPlane.raf);
 if(studioPlane.videoFrame!=null){
  movie.cancelVideoFrameCallback(studioPlane.videoFrame);studioPlane.videoFrame=null
 }
 studioPlane.pending=null;
 movie.onended=movie.onerror=movie.onplaying=movie.ontimeupdate=null;movie.pause();
 theatre.hidden=true;theatre.className='';S.busy=false;
 studioPlane.landing=false;
 const stops=$('#stations');
 if(!stops.hidden){stops.hidden=true;stops.replaceChildren()}
 stageEl.classList.remove('galleryMove');
 post.style.removeProperty('--turn');
 for(const node of [nearSet,farSet])node.style.removeProperty('opacity');
 farSet.style.removeProperty('opacity');
 for(const node of [nearSet,farSet,...nearSet.children,...farSet.children])node.style.removeProperty('transform');
 stageEl.classList.remove('inRoom','projected','cutToPhone');delete stageEl.dataset.phase;delete stageEl.dataset.level;
 surface.style.removeProperty('--projection');surface.style.removeProperty('--material');
 surface.style.removeProperty('opacity');delete surface.dataset.room
}
function finishMovie(skip=false){
 if(!S.busy||studioPlane.landing)return;
 const token=animationId,uid=current()?.uid;
 const unpainted=!!studioPlane.pending||source(current())&&S.info?.uid!==uid;
 studioPlane.landing=true;
 cancelAnimationFrame(studioPlane.raf);
 if(unpainted)surface.style.opacity='0';
 revealDestination();
 const complete=()=>{
  if(token!==animationId)return;
  cancelMovie();restStage();
  send('settled',{uid,skip})
 };
 if(!unpainted&&!skip){complete();return}
 const expect=performance.now()+2300;
 const check=()=>{
  if(token!==animationId)return;
  if(!source(current())||S.info?.uid===uid||performance.now()>expect)
   studioPlane.raf=requestAnimationFrame(complete);
  else studioPlane.raf=requestAnimationFrame(check)
 };
 check()
}
$('#skip').onclick=e=>{e.stopPropagation();finishMovie(true)};
theatre.onclick=()=>finishMovie(true);
