
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,chance,canvasTexture,merge,color}=K,PI=Math.PI;
 const HALL={x:6.5,z0:-16,z1:13,h:8,shelf:6.08,vault:[0,-5,4.2],arch:{r:3.5,spring:3.9,sill:1},gallery:{floor:3.7,under:3.55,inner:4.7}};
 const u={moonlight:{value:new T.Color('#aebfda')},soft:{value:2.1},shine:{value:1},reading:{value:new T.Color('#ffb45e').multiplyScalar(1)}};
 const GLSL=`
  varying vec3 rP;varying vec3 rN;uniform vec3 moonlight,reading;uniform float soft,shine;
  float archOf(vec2 q){return max(length(vec2(q.x,max(0.,q.y-3.9)))-3.5,1.-q.y);}
  float roomDark(vec3 p,vec3 n){
   float ax=abs(p.x),up=abs(n.y),d=max(0.,6.1-ax),a=1.;
   if(p.z<-16.2||p.z>13.3)return 1.;
   if(p.x>6.55){float w=min(p.z+7.2,-2.8-p.z);return .62*(1.-.4*exp(-2.6*max(0.,w))*up-.35*exp(-2.2*max(0.,p.y))*(1.-up));}
   a-=.52*exp(-2.3*d)*up*step(p.y,3.6);a-=.42*exp(-1.7*max(0.,p.y))*(1.-up)*step(3.,ax);
   a*=1.-.5*smoothstep(4.4,6.1,ax)*smoothstep(-.2,3.6,p.y)*step(p.y,3.68);
   a*=1.-.38*exp(-1.6*max(0.,p.y-3.7))*step(3.69,p.y)*smoothstep(5.,6.2,ax);
   return max(.08,a);}
  vec3 roomGlow(vec3 p,vec3 n){
   vec3 a=vec3(0.,8.4,-5.)-p,b=vec3(0.,4.1,-16.2)-p;float da=dot(a,a),db=dot(b,b);a/=sqrt(da);b/=sqrt(db);
   float ea=55.*max(0.,dot(n,a)*.8+.2)*max(0.,a.y)/(da+17.),eb=40.*max(0.,dot(n,b)*.8+.2)*max(0.,-b.z)/(db+13.);
   if(p.x>6.55){ea*=.05;eb*=.05;}
   // the long lamp of the table: a line of light two metres long under its shade; nothing above the shade gets any
   vec3 t=vec3(clamp(p.x,-1.,1.),1.27,7.2)-p;float dt=dot(t,t);t/=sqrt(dt);float line=.62*max(0.,dot(n,t)*.85+.15)*smoothstep(-.02,.45,t.y)/(dt+.05);
   if(p.y<.7&&p.z>6.9&&p.z<8.1&&abs(p.x)<2.7)line*=.12;
   return moonlight*soft*(ea*.34+eb*.5)+reading*line;}
  vec3 roomMirror(vec3 p,vec3 n,float rough){
   vec3 v=normalize(p-cameraPosition),r=reflect(v,n);float f=.035+.75*pow(1.-max(0.,-dot(v,n)),4.);vec3 c=vec3(0.);
   if(r.z<-.02){float t=(-16.-p.z)/r.z;vec2 q=(p+r*t).xy;float s=.12+rough*t*.35;float m=smoothstep(s,-s,archOf(q));c+=moonlight*m*(1.15-.07*q.y);}
   if(r.y>.02){float t=(8.-p.y)/r.y;vec2 q=(p+r*t).xz;float s=.2+rough*t*.4;c+=moonlight*.22*smoothstep(s+1.2,-s-1.2,length(q-vec2(0.,-5.))-4.2);}
   if(p.x>6.55)c*=.1;return c*f*shine;}`;
 function room(material,{gloss=0,rough=.3,vertexHead='',vertex='',head='',body='',end='',key=''}={}){
  material.onBeforeCompile=s=>{
   Object.assign(s.uniforms,u,material.userData.uniforms||{});
   s.vertexShader='varying vec3 rP;varying vec3 rN;\n'+vertexHead+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vertex).replace('#include <project_vertex>',`#include <project_vertex>
    vec4 rw=vec4(transformed,1.);vec3 rn=normal;
    #ifdef USE_INSTANCING
     rw=instanceMatrix*rw;rn=mat3(instanceMatrix)*rn;
    #endif
    rP=(modelMatrix*rw).xyz;rN=mat3(modelMatrix)*rn;`);
   s.fragmentShader=GLSL+'\n'+head+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+body).replace('#include <aomap_fragment>',`#include <aomap_fragment>
    vec3 rn0=normalize(rN);if(!gl_FrontFacing)rn0=-rn0;float rd=roomDark(rP,rn0);
    reflectedLight.indirectDiffuse*=rd;reflectedLight.indirectDiffuse+=diffuseColor.rgb*roomGlow(rP,rn0)*rd;
    ${material.isMeshStandardMaterial?`reflectedLight.indirectSpecular*=rd;${gloss?`reflectedLight.indirectSpecular+=roomMirror(rP,rn0,${rough.toFixed(3)})*${gloss.toFixed(3)}*(.35+.65*rd);`:''}`:gloss?`totalEmissiveRadiance+=roomMirror(rP,rn0,${rough.toFixed(3)})*${gloss.toFixed(3)}*(.35+.65*rd);`:''}
    ${end}`)
  };
  material.customProgramCacheKey=()=>'library/'+key+gloss+'/'+rough+(material.isMeshStandardMaterial?'s':'l');return material
 }
 const std=(o,r)=>room(new T.MeshStandardMaterial(o),r),lam=(o,r)=>room(new T.MeshLambertMaterial(o),r);
 const once=f=>{let v;return ()=>v||=f()};
 const slabs=once(()=>canvasTexture(1024,1024,(c,w)=>{
  const r=chance(41);c.fillStyle='#3c3f45';c.fillRect(0,0,w,w);
  for(let y=0;y<6;y++)for(let x=0;x<4;x++){const s=148+r()*46,o=(y%2)*128,cool=r()*10,X=x*256+o,Y=y*170.67;
   for(const k of [0,-1024]){c.save();c.beginPath();c.rect(X+2+k,Y+2,252,166.6);c.clip();c.fillStyle=`rgb(${s-cool*.6},${s},${s+cool})`;c.fillRect(X+k,Y,256,171);
    const q=chance(y*13+x*7+3);for(let i=0;i<9;i++){c.strokeStyle=`rgba(${q()<.5?'235,238,244':'60,66,78'},${.05+q()*.12})`;c.lineWidth=.6+q()*2.6;let a=X+k+q()*256,b=Y+q()*170;c.beginPath();c.moveTo(a,b);for(let j=0;j<6;j++){a+=(q()-.35)*70;b+=(q()-.5)*52;c.lineTo(a,b)}c.stroke()}
    for(let i=0;i<300;i++){const l=q()<.5?230:70;c.fillStyle=`rgba(${l},${l},${l+6},${.03+q()*.06})`;c.beginPath();c.arc(X+k+q()*256,Y+q()*171,.6+q()*q()*7,0,7);c.fill()}
    c.restore()}}
 },{repeat:true}));
 const TONES=['#26344c','#2f405a','#3a4a5d','#40474f','#4e5158','#60636a','#7a766d','#99917f','#2e3d40','#453f4e','#232b38','#5a4c44'];
 const painted=once(()=>canvasTexture(1536,1024,(c,w,h)=>{
  const r=chance(97),row=h/9;c.fillStyle='#05070c';c.fillRect(0,0,w,h);
  for(let j=0;j<9;j++){const y1=(j+1)*row-7;let x=0;while(x<w){if(r()<.03){x+=20+r()*46;continue}const b=11+r()*12,l=row*(.56+r()*.27),t=new T.Color(TONES[r()*TONES.length|0]).multiplyScalar(.8+r()*.55);
    const g=c.createLinearGradient(x,0,x+b,0),k=m=>'#'+t.clone().multiplyScalar(m).getHexString();g.addColorStop(0,k(.35));g.addColorStop(.3,k(1.1));g.addColorStop(.7,k(.9));g.addColorStop(1,k(.3));c.fillStyle=g;c.fillRect(x,y1-l,b-.8,l);
    if(r()<.5){c.fillStyle=`rgba(214,210,196,${.14+r()*.2})`;c.fillRect(x+1.5,y1-l*.82,b-4,1.6);c.fillRect(x+1.5,y1-l*.2,b-4,1.6)}x+=b}
   const s=c.createLinearGradient(0,y1-row,0,y1);s.addColorStop(0,'rgba(2,4,8,.85)');s.addColorStop(.55,'rgba(2,4,8,.1)');s.addColorStop(1,'rgba(2,4,8,0)');c.fillStyle=s;c.fillRect(0,y1-row,w,row)}
 },{repeat:true}));
 const cloth=once(()=>canvasTexture(256,256,(c,w)=>{const r=chance(5);c.fillStyle='#dedede';c.fillRect(0,0,w,w);for(let i=0;i<w;i+=2){c.fillStyle=`rgba(0,0,0,${.03+r()*.09})`;c.fillRect(i,0,1,w);c.fillStyle=`rgba(255,255,255,${.03+r()*.1})`;c.fillRect(0,i,w,1)}},{repeat:true}));
 const M={
  stone:once(()=>std({color:'#b9bcc2',map:slabs(),roughness:.5,vertexColors:true},{gloss:.8,rough:.24,key:'stone'})),
  wall:once(()=>lam({vertexColors:true},{key:'wall'})),
  lacquer:once(()=>lam({vertexColors:true},{gloss:.62,rough:.2,key:'lacquer'})),
  iron:once(()=>lam({vertexColors:true},{gloss:.3,rough:.3,key:'iron'})),
  brass:once(()=>std({vertexColors:true,roughness:.3,metalness:.78,emissive:'#3a2408',emissiveIntensity:.35},{gloss:1.1,rough:.25,key:'brass'})),
  paper:once(()=>lam({vertexColors:true,side:T.DoubleSide},{key:'paper'})),
  cloth:once(()=>std({color:'#ffffff',map:cloth(),vertexColors:true,roughness:1,side:T.DoubleSide},{key:'cloth'})),
  high:once(()=>lam({map:painted(),color:'#ffffff',vertexColors:true},{key:'high'})),
  books:once(()=>{const m=lam({},{gloss:.16,rough:.5,key:'books',
   vertexHead:'attribute vec4 state;varying vec4 bS;varying vec3 bL;',vertex:'transformed.z+=state.x/max(.01,length(instanceMatrix[2].xyz));bS=state;bL=vec3(position.x,position.y,position.z);',
   head:'varying vec4 bS;varying vec3 bL;float lineAt(float y,float a,float w){float e=fwidth(y);return smoothstep(w+e,w,abs(y-a))*clamp(1.6-e*36.,0.,1.);}',
   body:`{float s=bS.w,face=step(.35,bL.z),k=fract(s*7.31);vec3 gilt=mix(vec3(.55,.56,.56),vec3(.52,.44,.30),step(.7,fract(s*3.7)));
     float g=(lineAt(bL.y,.12,.006)+lineAt(bL.y,.86,.006)+step(.4,k)*(lineAt(bL.y,.30,.004)+lineAt(bL.y,.68,.004)))*step(.25,s);
     float lab=step(.62,k)*step(abs(bL.y-.76),.055)*step(abs(bL.x),.36);
     diffuseColor.rgb=mix(diffuseColor.rgb,gilt*.55,clamp(g,0.,1.)*face*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.43,.42)*.6,lab*face*.55*clamp(1.6-fwidth(bL.y)*22.,0.,1.));
     diffuseColor.rgb*=mix(1.,.38,smoothstep(.62,1.02,bL.y))*(1.-.86*bS.z)*mix(.5,1.,smoothstep(-.5,.42,bL.z));}`,
   end:'totalEmissiveRadiance+=vec3(1.,.62,.24)*bS.y*1.6*(1.-step(.35,bL.z)*.7);'});return m})
 };
 const lit=(c,k)=>new T.MeshBasicMaterial({color:color(c).multiplyScalar(k),fog:false});
 const ADD={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};
 function cut(w,h,d,e=.008){
  const x=w/2,y=h/2,z=d/2,pos=[],c=[-1,1];e=Math.min(e,x*.9,y*.9,z*.9);
  const q=(...p)=>{const [a,b,g,f]=p,n=V().crossVectors(V(...b).sub(V(...a)),V(...g).sub(V(...a)));const o=n.dot(V(...a).add(V(...g)))<0?[a,f,g,b]:p;pos.push(...o[0],...o[1],...o[2],...o[0],...o[2],...o[3])};
  const t=(a,b,g)=>{const n=V().crossVectors(V(...b).sub(V(...a)),V(...g).sub(V(...a)));pos.push(...(n.dot(V(...a))<0?[...a,...g,...b]:[...a,...b,...g]))};
  for(const s of c){q([s*x,-y+e,-z+e],[s*x,y-e,-z+e],[s*x,y-e,z-e],[s*x,-y+e,z-e]);q([-x+e,s*y,-z+e],[x-e,s*y,-z+e],[x-e,s*y,z-e],[-x+e,s*y,z-e]);q([-x+e,-y+e,s*z],[x-e,-y+e,s*z],[x-e,y-e,s*z],[-x+e,y-e,s*z])}
  for(const a of c)for(const b of c){q([a*x,b*(y-e),-z+e],[a*x,b*(y-e),z-e],[a*(x-e),b*y,z-e],[a*(x-e),b*y,-z+e]);q([a*x,-y+e,b*(z-e)],[a*x,y-e,b*(z-e)],[a*(x-e),y-e,b*z],[a*(x-e),-y+e,b*z]);q([-x+e,a*y,b*(z-e)],[x-e,a*y,b*(z-e)],[x-e,a*(y-e),b*z],[-x+e,a*(y-e),b*z]);
   for(const g of c)t([a*x,b*(y-e),g*(z-e)],[a*(x-e),b*y,g*(z-e)],[a*(x-e),b*(y-e),g*z])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g
 }
 function pad(w,h,d,r=.06,n=4){
  const g=new T.BoxGeometry(w,h,d,n,n,n),p=g.attributes.position,q=g.attributes.normal,a=V(),b=V();r=Math.min(r,w/2,h/2,d/2);
  for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);b.set(K.clamp(a.x,-w/2+r,w/2-r),K.clamp(a.y,-h/2+r,h/2-r),K.clamp(a.z,-d/2+r,d/2-r));a.sub(b);if(a.lengthSq()<1e-9)a.fromBufferAttribute(q,i);a.normalize();q.setXYZ(i,a.x,a.y,a.z);p.setXYZ(i,b.x+a.x*r,b.y+a.y*r,b.z+a.z*r)}
  return g
 }
 const lathe=(pts,n=24)=>{const g=new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),n);return g};
 const cyl=(a,b,h,n=20,open=false)=>new T.CylinderGeometry(a,b,h,n,1,open);
 const tube=(pts,r,n=24,k=6,closed=false)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed),n,r,k,closed);
 function rod(a,b,r,k=8,r1=r){const p=V(...a),q=V(...b),d=q.clone().sub(p),g=new T.CylinderGeometry(r1,r,d.length(),k);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));const m=p.add(q).multiplyScalar(.5);g.translate(m.x,m.y,m.z);return g}
 function flat(shape,seg=24){return new T.ShapeGeometry(shape,seg)}
 function heap(){
  const by=new Map();return {
   add(m,geo,at=[0,0,0],c='#ffffff',turn,scale){if(!by.has(m))by.set(m,[]);by.get(m).push({geo,at,color:c,turn,scale})},
   bake(root,{cast=true}={}){const out={};for(const [m,parts] of by){const mesh=merge(parts,typeof M[m]==='function'?M[m]():m);mesh.castShadow=cast;mesh.name='library '+(typeof m==='string'?m:'light');mesh.renderOrder=({lacquer:-1,wall:3})[m]||0;if(m.isMeshBasicMaterial||m==='glow')mesh.castShadow=mesh.receiveShadow=false;root.add(mesh);out[typeof m==='string'?m:'light']=mesh}return out}}
 }
 const book=once(()=>{const p=[],q=(a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d),x=.5,z=.5,b=.40;
  const s=[[-x,b],[-.24,z],[.24,z],[x,b]];for(let i=0;i<3;i++)q([s[i][0],0,s[i][1]],[s[i+1][0],0,s[i+1][1]],[s[i+1][0],1,s[i+1][1]],[s[i][0],1,s[i][1]]);
  q([-x,0,-z],[-x,0,b],[-x,1,b],[-x,1,-z]);q([x,0,b],[x,0,-z],[x,1,-z],[x,1,b]);q([-x,1,b],[x,1,b],[x,1,-z],[-x,1,-z]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g});
 function books(list){
  const g=book().clone(),state=new Float32Array(list.length*4);list.forEach((b,i)=>state[i*4+3]=b.seed);
  g.setAttribute('state',new T.InstancedBufferAttribute(state,4));
  const m=new T.InstancedMesh(g,M.books(),list.length),o=new T.Object3D();
  list.forEach((b,i)=>{o.position.set(...b.at);o.rotation.set(0,b.yaw,b.tilt||0,'YXZ');o.scale.set(...b.size);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,b.color)});
  m.castShadow=false;m.receiveShadow=true;m.renderOrder=-3;m.computeBoundingSphere();return m
 }
 window.LibraryMatter={HALL,u,room,std,lam,M,TONES,lit,ADD,cut,pad,lathe,cyl,tube,rod,flat,heap,books,painted,slabs,cloth}
})();
