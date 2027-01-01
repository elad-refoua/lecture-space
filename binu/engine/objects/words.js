
(() => {
 'use strict';
 const {T,V,clamp,ease,damp}=window.JourneyKit;
 const SANS='"Assistant","Segoe UI",Arial,sans-serif',SERIF='"Frank Ruhl Libre","David","Times New Roman",serif';
 const probe=document.createElement('canvas').getContext('2d');
 const fontOf=o=>`${o.weight||700} ${o.size}px ${o.serif?SERIF:SANS}`;
 const measure=(text,o)=>{probe.font=fontOf(o);probe.direction=o.ltr?'ltr':'rtl';return probe.measureText(text).width};
 function wrap(text,o){
  if(!o.wrap)return String(text).split('\n');
  const out=[];
  for(const part of String(text).split('\n')){
   let row='';
   for(const w of part.split(' ')){const next=row?row+' '+w:w;if(row&&measure(next,o)>o.wrap){out.push(row);row=w}else row=next}
   out.push(row)
  }
  return out
 }
 function paint(text,o){
  const rows=wrap(text,o),q=o.size>90?1.35:1.7,pad=Math.round(o.size*.55),line=o.size*(o.leading||1.24);
  const w=Math.ceil(Math.max(...rows.map(r=>measure(r,o))))+pad*2,h=Math.ceil(line*rows.length)+pad*2;
  const c=document.createElement('canvas');c.width=Math.ceil(w*q);c.height=Math.ceil(h*q);
  const g=c.getContext('2d');g.scale(q,q);g.font=fontOf(o);g.direction=o.ltr?'ltr':'rtl';g.textBaseline='middle';
  const align=o.align||'center';g.textAlign=align;const x=align==='center'?w/2:align==='right'?w-pad:pad;
  const each=fn=>rows.forEach((r,i)=>fn(r,x,pad+line*(i+.5)));
  g.shadowColor=`rgba(5,9,18,${o.halo??.85})`;g.shadowBlur=o.size*.42*q;g.fillStyle='rgba(5,9,18,.55)';each((r,a,b)=>g.fillText(r,a,b));
  g.shadowBlur=o.size*.12*q;each((r,a,b)=>g.fillText(r,a,b));
  g.shadowColor='transparent';g.shadowBlur=0;g.fillStyle='#fff';each((r,a,b)=>g.fillText(r,a,b));
  return {canvas:c,w,h,pad,inner:w-pad*2}
 }
 function drawn(o){
  const q=o.sharp||1.6,c=document.createElement('canvas');c.width=Math.ceil(o.w*q);c.height=Math.ceil(o.h*q);const g=c.getContext('2d');g.scale(q,q);o.draw(g,o.w,o.h);
  return {canvas:c,w:o.w,h:o.h,pad:0,inner:o.w}
 }
 const tint=new Map();
 const color=c=>{if(!tint.has(c))tint.set(c,new T.Color(c));return tint.get(c)};
 function material(map){
  return new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{day,map:{value:map},wipe:{value:9},low:{value:0},dir:{value:1},ink:{value:new T.Color(1,1,1)},k:{value:0},lift:{value:1}},
   vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform sampler2D map;uniform vec3 ink;uniform float k,lift,wipe,low,dir,day;varying vec2 q;void main(){vec4 t=texture2D(map,q);if(day>0.){t.a=mix(t.a,min(1.,pow(t.a,.2)),day);t.rgb*=1.+.3*day;}float x=dir>0.?q.x:1.-q.x,on=wipe>8.?1.:1.-smoothstep(wipe-.02,wipe+.005,x);gl_FragColor=vec4(t.rgb*ink*lift,t.a*k*mix(low,1.,on));}'})
 }
 const day={value:0};
 const INK={cream:'#fff1d8',warm:'#ffc679',cool:'#9fdcff',dim:'#c9d3df',green:'#8fe8b4'};
 let fonts=false;const waiting=new Set();
 Promise.allSettled([document.fonts?.load('700 40px Assistant','א'),document.fonts?.load('500 40px Assistant','א'),document.fonts?.load('700 40px Assistant','a')]).then(()=>{fonts=true;for(const f of waiting)f();waiting.clear()});
 function basis(view){
  const eye=V(...view.eye),f=V(...view.aim).sub(eye).normalize(),r=f.clone().cross(V(0,1,0)).normalize(),u=r.clone().cross(f),k=Math.tan(view.fov*Math.PI/360)/540;
  const turn=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(r,u,f.clone().negate()));
  return {eye,f,r,u,k,turn,at:(x,y,d)=>eye.clone().addScaledVector(f,d).addScaledVector(r,x*k*d).addScaledVector(u,y*k*d)}
 }
 function board(root){
  const group=new T.Group();group.name='words';root.add(group);
  const items=new Set(),panes=new Set();
  const unit=new T.PlaneGeometry(1,1);
  function text(string,o){
   const it={o:{x:0,y:0,d:2,color:'cream',rise:14,...o},string,on:false,a:0,to:1,delay:0,mesh:null,lift:1,dx:0,dy:0,scale:1};
   function build(){
    if(it.mesh){it.mesh.material.uniforms.map.value.dispose();it.mesh.material.dispose();group.remove(it.mesh);it.mesh=null}
    if(!it.string&&!it.o.draw)return;
    const p=it.o.draw?drawn(it.o):paint(it.string,it.o),map=new T.CanvasTexture(p.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    it.w=p.w;it.h=p.h;it.inner=p.inner;it.pad=p.pad;
    const m=it.mesh=new T.Mesh(unit,material(map));m.renderOrder=it.o.order||20;m.frustumCulled=false;m.material.uniforms.ink.value.copy(color(INK[it.o.color]||it.o.color));m.material.uniforms.dir.value=it.o.ltr?1:-1;m.visible=false;group.add(m);place()
   }
   function place(){
    const b=it.b||(it.b=basis(it.o.view)),{x,y,d,align,rise}=it.o,edge=align==='right'?-it.inner/2:align==='left'?it.inner/2:0;
    const e=ease(it.a);
    const far=it.o.point?V(...it.o.point).sub(b.eye).dot(b.f):d;
    if(it.o.point)it.mesh.position.set(...it.o.point).addScaledVector(b.r,((x||0)+edge*it.scale+it.dx)*b.k*far).addScaledVector(b.u,((y||0)+it.dy-(1-e)*rise)*b.k*far);
    else it.mesh.position.copy(b.at(x+edge*it.scale+it.dx,y+it.dy-(1-e)*rise,d));it.mesh.quaternion.copy(b.turn);
    if(it.turn)it.mesh.rotateZ(it.turn);it.mesh.scale.set(it.w*b.k*far*it.scale,it.h*b.k*far*it.scale,1)
   }
   Object.assign(it,{
    show(on=true,delay=0){if(on&&!it.on)it.delay=delay;it.on=on;if(on&&!it.mesh)build();return it},
    ready(){if(!it.mesh)build();return it},
    move(o){Object.assign(it.o,o);if(o.view)it.b=null;if(it.mesh)place();return it},
    ink(c){it.o.color=c;it.mesh?.material.uniforms.ink.value.copy(color(INK[c]||c));return it},
    write(s){if(s===it.string)return it;it.string=s;if(it.mesh)build();return it},
    redraw:build,
    tick(dt,here=true){
     if(!it.mesh||it.on&&!here&&!it.a)return;
     if(it.on&&it.delay>0){it.delay-=dt;return}
     it.a=clamp(it.a+(it.on?dt/(it.o.fade||.55):-dt/.35));it.mesh.visible=it.a>.002;
     if(!it.mesh.visible)return;
     it.mesh.material.uniforms.k.value=ease(it.a)*it.to;it.mesh.material.uniforms.lift.value=it.lift;
     if(it.wipe!==undefined){const u=it.mesh.material.uniforms;u.wipe.value=it.wipe>=1?9:(it.pad+it.inner*it.wipe)/it.w;u.low.value=it.low||0}
     place()
    },
    drop(){items.delete(it);waiting.delete(build);if(it.mesh){it.mesh.material.uniforms.map.value.dispose();it.mesh.material.dispose();group.remove(it.mesh);it.mesh=null}}
   });
   items.add(it);if(!fonts)waiting.add(()=>{if(items.has(it)&&it.mesh)build()});
   return it
  }
  const picture=(draw,w,h,o)=>text('',{...o,draw,w,h});
  function pane(mat,o){
   const m=new T.Mesh(unit,mat);m.renderOrder=o.order||18;m.frustumCulled=false;group.add(m);
   const it={mesh:m,o,put(n){Object.assign(it.o,n);const b=basis(it.o.view),{x,y,w,h,d=2}=it.o;m.position.copy(b.at(x,y,d));m.quaternion.copy(b.turn);m.scale.set(w*b.k*d,h*b.k*d,1);return it},drop(){panes.delete(it);m.material.dispose();m.removeFromParent()}};
   panes.add(it);return it.put({})
  }
  return {group,text,picture,pane,basis,items,
   tick(dt,here){for(const it of items)it.tick(dt,here)},
   hide(except=[]){for(const it of items)if(!except.includes(it))it.show(false)},
   empty(){for(const it of [...items,...panes])it.drop()},
   clear(){for(const it of items){it.on=false;it.a=0;if(it.mesh)it.mesh.visible=false}}}
 }
 window.JourneyWords={board,basis,measure,paint,INK,day}
})();
