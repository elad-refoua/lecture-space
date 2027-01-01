
(function(){
 'use strict';
 const ring=[[1.47,2.46,57,.15],[.70,1.36,58.5,.315],[0,.60,180,.445]];
 const entries=[90,210,330,150,30,270,0].map((a,i)=>{
    const level=i<3?0:i<6?1:2;
    const [r,R,h,d]=ring[level],points=[],n=i===6?100:45;
    const add=(radius,j)=>{const q=(a-h+(2*h*j/n))*Math.PI/180;points.push([radius*Math.cos(q),radius*Math.sin(q)])};
    for(let k=0;k<=(i===6?n-1:n);k++)add(R,k);
    if(r)for(let k=n;k>=0;k--)add(r,k);
    return {a,level,r,R,d,points};
 });
 window.NEED_LAYOUT=entries;
 window.makeNeedsObject=function(T){
   const root=new T.Group();
   root.name='Needs • Refoua lab';
   const standard=(color,m=.28,r=.32)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r});
   const material=(color)=>new T.MeshBasicMaterial({color});
   function mesh(geometry,mat,z,parent=root){
     const m=new T.Mesh(geometry,mat);parent.add(m);m.position.z=z;return m;
   }
   function disc(r,h,m,z){const obj=mesh(new T.CylinderGeometry(r,r,h,128),m,z);obj.rotation.x=Math.PI/2;return obj}
   disc(2.58,.14,standard(0x162d3e),-.185);
   disc(2.561,.046,standard(0xd8a363,.45),-.104);
   disc(2.535,.054,standard(0x071f30),-.055);
   mesh(new T.RingGeometry(2.498,2.505,160),material(0xb49058),-.024);
   mesh(new T.RingGeometry(1.406,1.416,160),material(0x3999ac),-.024);
   mesh(new T.RingGeometry(.646,.658,120),material(0x77dbea),-.024);
   const marks=[];
   for(let i=0;i<120;i++){
     const a=i*Math.PI/60;
     for(const r of [2.507,i%5?2.522:2.534])marks.push(r*Math.cos(a),r*Math.sin(a),-.022);
   }
   const ticks=new T.BufferGeometry();ticks.setAttribute('position',new T.Float32BufferAttribute(marks,3));
   root.add(new T.LineSegments(ticks,new T.LineBasicMaterial({color:0xffda9c})));
   const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
   const ctx=canvas.getContext('2d');
   const wash=ctx.createLinearGradient(0,168,477,391);
   ['#5e97bf','#e2fbff','#b3d9f3','#789eba','#b7def7','#ffffff','#8abfdf'].forEach((c,i)=>wash.addColorStop([0,.15,.24,.41,.63,.79,1][i],c));
   ctx.fillStyle=wash;ctx.fillRect(0,0,512,512);
   const glint=ctx.createRadialGradient(274,268,5,256,256,254);
   glint.addColorStop(0,'#ffffff50');glint.addColorStop(.52,'#10408040');glint.addColorStop(.61,'#efffff40');glint.addColorStop(.95,'#00547822');glint.addColorStop(1,'#b7ffff88');
   ctx.fillStyle=glint;ctx.fillRect(0,0,512,512);
   const tex=new T.CanvasTexture(canvas);tex.offset.set(.5,.5);tex.repeat.set(.2,.2);tex.colorSpace=T.SRGBColorSpace;
   const parts=entries.map(({level,d,points},i)=>{
     const path=points.map(([x,y])=>new T.Vector2(x,y)),shape=new T.Shape(path);
     const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:.025,bevelSize:.013,bevelSegments:3,steps:1});
     const face=standard(0x007999,.26,.31);face.map=tex;
     const wall=standard(0x123c5b,.32,.24);
     const obj=mesh(geo,[face,wall],0);
     const line=new T.LineLoop(new T.BufferGeometry().setFromPoints(path),new T.LineBasicMaterial({transparent:true,color:0xb7f7ff}));
     line.position.z=d+.026;obj.add(line);
     const strip=mesh(new T.ExtrudeGeometry(shape,{depth:.006,bevelThickness:.005,bevelSize:.022,bevelSegments:1}),
       material(0x2387aa),d-.036,obj);
     const base=new T.Color([0x0a4f66,0x14758f,0xcfeaf1][level]),lit=new T.Color([0x008abc,0x00a9da,0xe7ffff][level]);
     return {obj,wall,face,line,strip,base,lit};
   });
   const update=(values,compare=-1)=>{
     parts.forEach(({obj,face,wall,base,lit,line,strip},i)=>{
       const v=values[i]||0,match=i===compare;
       obj.position.z=v*.112;
       face.color.copy(base).lerp(lit,v);
       face.emissive.setRGB(.002,.058,.104).multiplyScalar(v);
       wall.emissive.setRGB(.004,.35,.67).multiplyScalar(v);
       line.material.color.set(match?0xffca78:0xc2fbff);
       line.material.opacity=match?1:.24+.76*v;
       if(match)strip.material.color.set(0xffb357);
       else strip.material.color.setRGB(.015+.19*v,.074+.86*v,.132+.868*v);
     });
   };
   update([.55,.55,.55,.32,.32,.32,.25]);
   return {root,parts,update};
 };
})();
