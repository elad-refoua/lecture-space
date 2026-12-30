
(() => {
 'use strict';
 const W=window.JourneyWorkshop=window.JourneyWorkshop||{};let made;
 W.craft=()=>made||=make();
 function make(){
  const K=window.JourneyKit,{T,V,chance,canvasTexture,color}=K,PI=Math.PI;
  const smooth=(a,b,x)=>{x=K.clamp((x-a)/(b-a));return x*x*(3-2*x)};
  function relief(source,power){
   const w=source.width,h=source.height,src=source.getContext('2d').getImageData(0,0,w,h).data,c=document.createElement('canvas');c.width=w;c.height=h;
   const g=c.getContext('2d'),im=g.createImageData(w,h),o=im.data,at=(x,y)=>src[(((y+h)%h)*w+(x+w)%w)*4];
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=(at(x-1,y)-at(x+1,y))*power/255,b=(at(x,y+1)-at(x,y-1))*power/255,l=1/Math.hypot(a,b,1),i=(y*w+x)*4;o[i]=(a*l*.5+.5)*255;o[i+1]=(b*l*.5+.5)*255;o[i+2]=(l*.5+.5)*255;o[i+3]=255}
   g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
  }
  function surface(w,h,paint,power){
   const a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=w;a.height=b.height=h;const ca=a.getContext('2d'),cb=b.getContext('2d',{willReadFrequently:true});cb.fillStyle='#808080';cb.fillRect(0,0,w,h);paint(ca,cb,w,h);
   const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;return {map,normalMap:relief(b,power)}
  }
  const wrap=(w,h,x,y,r,f)=>{for(const i of [-w,0,w])for(const j of [-h,0,h])if(x+i>-r&&x+i<w+r&&y+j>-r&&y+j<h+r)f(x+i,y+j)};
  const oak=surface(1024,512,(c,b,w,h)=>{const r=chance(4);c.fillStyle='#f4eee2';c.fillRect(0,0,w,h);
   for(let i=0;i<26;i++){const y=r()*h,q=10+r()*46;c.fillStyle=`rgba(${r()<.5?'120,84,48':'255,246,228'},${.05+r()*.09})`;for(const j of [-h,0,h])c.fillRect(0,y+j,w,q)}
   for(let i=0;i<520;i++){const y=r()*h,a=2+r()*9,p=r()*6.28,k=1+(r()*2|0),dark=r()<.72,z=.5+r()*1.7,o=.05+r()*.2;for(const [g,s] of [[c,dark?`rgba(120,84,48,${o*.8})`:`rgba(255,248,232,${o*.7})`],[b,dark?`rgba(40,40,40,${o*1.5})`:`rgba(190,190,190,${o})`]]){g.strokeStyle=s;g.lineWidth=z;for(const j of [-h,0,h]){g.beginPath();for(let x=-20;x<=w+20;x+=24)g.lineTo(x,y+j+Math.sin(x/w*6.2832*k+p)*a);g.stroke()}}}
   for(let i=0;i<2600;i++){const x=r()*w,y=r()*h,l=6+r()*26;c.fillStyle=`rgba(96,64,36,${.1+r()*.18})`;c.fillRect(x,y,l,1);b.fillStyle='rgba(20,20,20,.5)';b.fillRect(x,y,l,1)}
   for(let i=0;i<4;i++){const x=80+r()*(w-160),y=50+r()*(h-100);for(let q=17;q>1;q-=2.4){c.strokeStyle=`rgba(74,42,18,${.16+.02*(17-q)})`;c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,q*2.1,q,0,0,7);c.stroke()}c.fillStyle='rgba(66,36,16,.55)';c.beginPath();c.ellipse(x,y,6,3.6,0,0,7);c.fill()}},1.5);
  const stone=surface(512,512,(c,b,w,h)=>{const r=chance(12);c.fillStyle='#e6e0d4';c.fillRect(0,0,w,h);
   for(let i=0;i<700;i++){const x=r()*w,y=r()*h,q=8+r()*52,s=r()<.5?'150,132,104':'255,252,242',o=.03+r()*.05;wrap(w,h,x,y,q,(X,Y)=>{c.fillStyle=`rgba(${s},${o})`;c.beginPath();c.ellipse(X,Y,q,q*.6,r()*3,0,7);c.fill()})}
   for(let i=0;i<5200;i++){const x=r()*w,y=r()*h,q=.5+r()*r()*2.6,d=r()<.6;c.fillStyle=d?`rgba(110,94,72,${.1+r()*.25})`:'rgba(255,253,246,.25)';c.beginPath();c.arc(x,y,q,0,7);c.fill();b.fillStyle=d?`rgba(30,30,30,${.3+r()*.4})`:'rgba(200,200,200,.35)';b.beginPath();b.arc(x,y,q*1.1,0,7);b.fill()}},1.3);
  const plaster=surface(512,512,(c,b,w,h)=>{const r=chance(31);c.fillStyle='#f7f3ea';c.fillRect(0,0,w,h);
   for(let i=0;i<900;i++){const x=r()*w,y=r()*h,q=14+r()*70,l=r()<.5,o=.025+r()*.04,a=r()*3;wrap(w,h,x,y,q,(X,Y)=>{c.fillStyle=l?`rgba(186,170,142,${o*.7})`:`rgba(255,255,250,${o*1.6})`;c.beginPath();c.ellipse(X,Y,q,q*.35,a,0,7);c.fill();b.fillStyle=l?`rgba(70,70,70,${o*3})`:`rgba(190,190,190,${o*3})`;b.beginPath();b.ellipse(X,Y,q,q*.3,a,0,7);b.fill()})}},2.2);
  const flags=surface(1536,1536,(c,b,w)=>{const r=chance(8);c.fillStyle='#8f816a';c.fillRect(0,0,w,w);b.fillStyle='#2c2c2c';b.fillRect(0,0,w,w);
   const rows=[];let y=0;while(y<w){let q=190+r()*120;if(w-y-q<150)q=w-y;rows.push([y,q]);y+=q}
   for(const [y0,q] of rows){const cuts=[r()*200];while(cuts.at(-1)<w+cuts[0]-420)cuts.push(cuts.at(-1)+210+r()*230);cuts.push(cuts[0]+w);
    for(let i=0;i<cuts.length-1;i++){const l=cuts[i],m=cuts[i+1]-l,s=206+r()*38,warm=r()*12,tilt=r()*26;for(const k of [-w,0]){const X=l+k+4,Y=y0+4,A=m-8,B=q-8;
      c.fillStyle=`rgb(${s},${s-7-warm*.5},${s-24-warm})`;c.beginPath();c.roundRect(X,Y,A,B,9);c.fill();const g=c.createLinearGradient(X,Y,X+A,Y+B);g.addColorStop(0,'rgba(255,250,236,.16)');g.addColorStop(1,'rgba(96,78,54,.13)');c.fillStyle=g;c.fill();c.strokeStyle='rgba(84,68,46,.35)';c.lineWidth=3;c.stroke();
      const v=140+tilt;b.fillStyle=`rgb(${v},${v},${v})`;b.beginPath();b.roundRect(X,Y,A,B,11);b.fill();b.strokeStyle='rgba(80,80,80,.8)';b.lineWidth=4;b.stroke()}}}
   for(let i=0;i<9000;i++){const x=r()*w,z=r()*w,q=.7+r()*r()*7,d=r()<.6,o=.05+r()*.1;c.fillStyle=d?`rgba(88,70,46,${o})`:`rgba(255,251,240,${o})`;c.beginPath();c.arc(x,z,q,0,7);c.fill();if(q<3.4){b.fillStyle=d?'rgba(30,30,30,.45)':'rgba(190,190,190,.3)';b.beginPath();b.arc(x,z,q,0,7);b.fill()}}
   for(let i=0;i<34;i++){let x=r()*w,z=r()*w;c.strokeStyle=b.strokeStyle='rgba(70,54,34,.4)';for(const g of [c,b]){g.lineWidth=1.2;g.beginPath();g.moveTo(x,z)}for(let k=0;k<7;k++){x+=(r()-.5)*70;z+=(r()-.5)*70;c.lineTo(x,z);b.lineTo(x,z)}c.stroke();b.stroke()}},2.4);
  const earth=surface(512,512,(c,b,w,h)=>{const r=chance(19);c.fillStyle='#d2cabb';c.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const x=r()*w,y=r()*h,q=.8+r()*3.2,s=130+r()*120;c.fillStyle=`rgba(${s},${s-6},${s-18},.5)`;c.beginPath();c.arc(x,y,q,0,7);c.fill();const v=60+r()*170;b.fillStyle=`rgba(${v},${v},${v},.5)`;b.beginPath();b.arc(x,y,q,0,7);b.fill()}},1.6);
  function housed(m,{floor=false,air=1}={}){
   m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 inHouse;varying vec3 faceUp;').replace('#include <begin_vertex>','#include <begin_vertex>\ninHouse=position;faceUp=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 inHouse;varying vec3 faceUp;').replace('#include <aomap_fragment>',`#include <aomap_fragment>
     {float in1=step(abs(inHouse.x),6.8)*step(abs(inHouse.z),6.35);
      float a=${floor?'1.':'mix(.62,1.,smoothstep(0.,.9,inHouse.y))*mix(1.,.62,smoothstep(.2,-.9,faceUp.y))'};
      a*=mix(1.,mix(.62,1.,smoothstep(.1,1.7,6.75-abs(inHouse.x)))*mix(.62,1.,smoothstep(.1,1.7,6.25-abs(inHouse.z))),in1);
      reflectedLight.indirectDiffuse*=a*${air.toFixed(2)};reflectedLight.indirectSpecular*=a;}`)
   };m.customProgramCacheKey=()=>'house'+floor+air;return m
  }
  const std=(o,q)=>housed(new T.MeshStandardMaterial({vertexColors:true,...o}),q);
  const dull=o=>housed(new T.MeshLambertMaterial({vertexColors:true,...o}),{air:1.45});
  const mats={
   oak:std({map:oak.map,normalMap:oak.normalMap,roughness:.58}),
   stone:dull({map:stone.map,normalMap:stone.normalMap}),
   plaster:dull({map:plaster.map,normalMap:plaster.normalMap}),
   flags:std({map:flags.map,normalMap:flags.normalMap,roughness:.74},{floor:true}),
   earth:dull({map:earth.map}),
   iron:std({roughness:.52,metalness:.35}),
   brass:std({roughness:.3,metalness:.62}),
   plain:dull({}),
   china:std({roughness:.22,emissive:'#a8a08f',emissiveIntensity:.42})
  };
  mats.plain.side=T.DoubleSide;
  function batch(material,{seed=1,cast=true,receive=true,uv=.42}={}){
   const pos=[],nor=[],tex=[],col=[],idx=[],r=chance(seed*97+5),o=new T.Object3D(),n3=new T.Matrix3(),a=V(),b=V();let count=0;
   function add(geo,{at=[0,0,0],turn=[0,0,0],q=null,scale=1,color:c='#ffffff',grain=0,tone=.12,own=false,size=uv}={}){
    o.position.set(...at);if(q)o.quaternion.copy(q);else o.rotation.set(...turn);Array.isArray(scale)?o.scale.set(...scale):o.scale.setScalar(scale);o.updateMatrix();n3.getNormalMatrix(o.matrix);
    const P=geo.attributes.position,N=geo.attributes.normal,C=geo.attributes.color,U=geo.attributes.uv,tint=color(c).multiplyScalar(1-tone/2+r()*tone),ou=r()*7,ov=r()*7,sc=Array.isArray(scale)?scale:[scale,scale,scale];
    for(let i=0;i<P.count;i++){
     a.fromBufferAttribute(P,i);b.fromBufferAttribute(N,i);
     if(own&&U)tex.push(U.getX(i)*own+ou,U.getY(i)*own+ov);
     else{const e=[a.x*sc[0],a.y*sc[1],a.z*sc[2]],m=[Math.abs(b.x),Math.abs(b.y),Math.abs(b.z)],k=m[0]>m[1]&&m[0]>m[2]?0:m[1]>m[2]?1:2,g=grain===k?(k+1)%3:grain,h=3-k-g;tex.push(e[g]*size+ou,(e[h]+e[k]*.37)*size*2+ov)}
     a.applyMatrix4(o.matrix);b.applyMatrix3(n3).normalize();pos.push(a.x,a.y,a.z);nor.push(b.x,b.y,b.z);
     C?col.push(tint.r*C.getX(i),tint.g*C.getY(i),tint.b*C.getZ(i)):col.push(tint.r,tint.g,tint.b)
    }
    const I=geo.index;if(I)for(let i=0;i<I.count;i++)idx.push(I.getX(i)+count);else for(let i=0;i<P.count;i++)idx.push(i+count);
    count+=P.count;return api
   }
   const api={add,get count(){return count},done(parent,name){if(!count)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);
    const m=new T.Mesh(g,material);m.castShadow=cast;m.receiveShadow=receive;m.name=name||'';parent?.add(m);return m}};
   return api
  }
  const boards=new Map();
  function board(w,h,d,r=.012,worn=1.28){
   const key=[w,h,d,r,worn].join();if(boards.has(key))return boards.get(key);
   r=Math.min(r,w/2.01,h/2.01,d/2.01);const g=new T.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,n=g.attributes.normal,c=new Float32Array(p.count*3),H=[w/2,h/2,d/2];
   for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)],face=[n.getX(i),n.getY(i),n.getZ(i)];let ends=0;const out=q.map((v,k)=>{const t=Math.round(v*6)/3;if(Math.abs(t)>.99)ends++;return Math.abs(t)>.99?Math.sign(t)*H[k]:Math.sign(t)*(H[k]-r)});
    const inner=out.map((v,k)=>K.clamp(v,-H[k]+r,H[k]-r)),dv=out.map((v,k)=>v-inner[k]),l=Math.hypot(...dv);if(ends>1){const u=dv.map(v=>v/l);p.setXYZ(i,...inner.map((v,k)=>v+u[k]*r));n.setXYZ(i,...u)}else{p.setXYZ(i,...out);n.setXYZ(i,...face)}
    const e=ends>1?worn:1;c.set([e,e*(ends>1?.985:1),e*(ends>1?.95:1)],i*3)}
   g.setAttribute('color',new T.BufferAttribute(c,3));boards.set(key,g);return g
  }
  const turned=(list,n=28)=>new T.LatheGeometry(list.map(([x,y])=>new T.Vector2(Math.max(x,.0001),y)),n);
  const rod=(r,h,n=10,r2=r)=>new T.CylinderGeometry(r2,r,h,n);
  const up=V(0,1,0);
  function between(b,geoOf,p,q,opt={}){const A=V(...p),B=V(...q),d=B.clone().sub(A),l=d.length();b.add(geoOf(l),{...opt,at:A.add(B).multiplyScalar(.5).toArray(),q:new T.Quaternion().setFromUnitVectors(up,d.normalize())})}
  function hoop(R,thick,deep,{stain='#ffffff',wood='#ffffff',seg=120,from=0,to=PI*2,c=.12}={}){
   const e=Math.min(thick,deep)*c,a=R,b=R-thick,d=deep/2,S=[[a,-d+e],[a,d-e],[a-e,d],[b+e,d],[b,d-e],[b,-d+e],[b+e,-d],[a-e,-d]],pos=[],nor=[],uv=[],col=[],idx=[],w=color(wood),s=color(stain);let n=0;
   for(let k=0;k<8;k++){const p=S[k],q=S[(k+1)%8],dr=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dr,dz),nr=dz/l,nz=-dr/l,t=k===4?s:w,pale=k%2?1.22:1;
    for(let i=0;i<=seg;i++){const A=from+(to-from)*i/seg,x=Math.cos(A),y=Math.sin(A);for(const [m,v] of [[p,0],[q,l]]){pos.push(x*m[0],y*m[0],m[1]);nor.push(x*nr,y*nr,nz);uv.push(A*R*.42,(v+k*.19)*.9);col.push(t.r*pale,t.g*pale,t.b*pale)}}
    for(let i=0;i<seg;i++){const z=n+i*2;idx.push(z,z+2,z+1,z+1,z+2,z+3)}n+=(seg+1)*2}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
   const v=i=>V(pos[idx[i]*3],pos[idx[i]*3+1],pos[idx[i]*3+2]),q=v(1).sub(v(0)).cross(v(2).sub(v(0)));if(q.dot(V(nor[0],nor[1],nor[2]))<0)for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];
   g.setIndex(idx);return g
  }
  const sky={value:color('#a9cbd8')},pale={value:color('#f3ead2')};
  const grain={value:canvasTexture(128,128,(c,w)=>{const r=chance(3),im=c.createImageData(w,w),q=16,g=Array.from({length:q*q},()=>r()),s=t=>t*t*(3-2*t);for(let y=0;y<w;y++)for(let x=0;x<w;x++){const a=x/w*q,b=y/w*q,i=a|0,j=b|0,f=s(a-i),h=s(b-j),G=(m,n)=>g[(n%q)*q+m%q],v=((G(i,j)*(1-f)+G(i+1,j)*f)*(1-h)+(G(i,j+1)*(1-f)+G(i+1,j+1)*f)*h)*255,k=(y*w+x)*4;im.data[k]=im.data[k+1]=im.data[k+2]=v;im.data[k+3]=255}c.putImageData(im,0,0)},{srgb:false,repeat:true})};
  const glass=(o={})=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,uniforms:{grain,sky,pale,bar:{value:new T.Vector2(...(o.bar||[.6,1.1]))},milk:{value:o.milk??.008},shine:{value:o.shine??.34},tone:{value:color(o.tone||'#ffffff')}},
   vertexShader:'varying vec2 u0;varying vec3 n0,e0;void main(){u0=uv;vec4 w=modelMatrix*vec4(position,1.);n0=normalize(mat3(modelMatrix)*normal);e0=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:`varying vec2 u0;varying vec3 n0,e0;uniform vec3 sky,pale,tone;uniform vec2 bar;uniform float milk,shine;uniform sampler2D grain;
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float n(vec2 p){return texture2D(grain,p/16.).r;}
    void main(){vec3 e=normalize(e0),m=normalize(n0);float c=abs(dot(e,m)),f=pow(1.-c,3.)*shine;vec2 q=abs(fract(u0/bar)-.5)*bar;vec2 d=bar*.5-q;float edge=min(d.x,d.y);
     float dust=smoothstep(.16,0.,edge)*(.35+.65*n(u0*9.))*.07+milk*(.6+.8*n(u0*vec2(1.3,.7)));float pane=h(floor(u0/bar));
     vec3 r=mix(pale,sky,clamp(reflect(-e,m).y*1.4+.25,0.,1.));float a=clamp(f*(.75+.5*pane)+dust,0.,.8);gl_FragColor=vec4(mix(pale*.9,r,f/(f+dust+.001))*tone,a);}`});
  function leaves(list,parent,{long=1,wide=.42,cast=true,thin=false,glow=true}={}){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0, -wide*.5,.05,long*.42, 0,-.015,long*.45, wide*.5,.05,long*.42, 0,.02,long],3));g.setIndex(thin?[0,4,1,0,3,4]:[0,2,1,1,2,4,0,3,2,2,3,4]);g.computeVertexNormals();
   const q=g.attributes.normal;for(let i=0;i<q.count;i++){const v=V(q.getX(i)*.5,Math.abs(q.getY(i))*.7+.5,q.getZ(i)*.5).normalize();q.setXYZ(i,v.x,v.y,v.z)}
   const m=new T.InstancedMesh(g,glow?leafMat:needleMat,list.length),o=new T.Object3D();list.forEach(([x,y,z,s,yaw,tilt,roll,c],i)=>{o.position.set(x,y,z);o.rotation.set(tilt,yaw,roll||0,'YXZ');o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,color(c))});
   m.castShadow=cast;m.receiveShadow=true;m.computeBoundingSphere();parent.add(m);return m
  }
  const leafMat=new T.MeshLambertMaterial({side:T.DoubleSide}),needleMat=new T.MeshLambertMaterial({side:T.DoubleSide});
  leafMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\n{float back=max(0.,dot(normalize(vViewPosition)*-1.,directionalLights[0].direction));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.1,1.15,.5)*directionalLights[0].color*back*back*.16;}\n#endif')};
  return {K,T,V,PI,chance,color,smooth,mats,batch,board,turned,rod,between,hoop,glass,leaves,housed,canvasTexture,textures:{oak,stone,plaster,flags,earth}}
 }
})();
