
(() => {
 'use strict';
 const {T,V,chance,merge,mix,clamp}=window.JourneyKit;
 window.LibraryTown=(B,root)=>{
  const r=chance(1402),parts=[],hill=(x,z)=>{const t=clamp((-17-z)/50);return z>-30?mix(-1.2,-6.5,clamp((-17-z)/13)):mix(-6.5,1.5,Math.pow(clamp((-30-z)/26),1.2))+2.2*Math.sin(x*.07+1)*clamp((-34-z)/20)+.35*Math.sin(x*.31+z*.2)};
  {const g=new T.PlaneGeometry(150,56,50,24);g.rotateX(-Math.PI/2);g.translate(0,0,-45);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hill(p.getX(i),p.getZ(i)));g.computeVertexNormals();parts.push({geo:g,color:'#35465f'})}
  for(const [z,y,a,c] of [[-78,8,3.4,'#3b5078'],[-105,15,5.5,'#5a73a2']]){const s=new T.Shape();s.moveTo(-120,-20);for(let i=0;i<=60;i++){const x=-120+i*4;s.lineTo(x,y+a*Math.sin(x*.035+z)+a*.4*Math.sin(x*.11+2)+.3*r())}s.lineTo(120,-20);parts.push({geo:new T.ShapeGeometry(s),at:[0,0,z],color:c})}
  const roof=(w,d,h)=>{const g=new T.BufferGeometry(),x=w/2+.3,z=d/2+.3,p=[[-x,0,z],[x,0,z],[x*.72,h,0],[-x*.72,h,0],[-x,0,-z],[x,0,-z]],f=[[0,1,2],[0,2,3],[1,5,2],[4,0,3],[5,4,3],[5,3,2]];g.setAttribute('position',new T.Float32BufferAttribute(f.flat().flatMap(i=>p[i]),3));g.computeVertexNormals();return g};
  const panes=[];
  for(const s of [1,-1]){const x=s*11,z=-46,w=9.2,h=9.9,y=.2;parts.push({geo:new T.BoxGeometry(w,h+6,4.4),at:[x,y+(h-6)/2,z],color:s>0?'#5a677e':'#525f78'},{geo:roof(w,4.4,1.9),at:[x,y+h,z],color:'#33415c'},{geo:new T.BoxGeometry(w+.4,.22,4.8),at:[x,y+h,z],color:'#6a7890'});
   for(const k of [-.3,.22])parts.push({geo:new T.BoxGeometry(.6,1.6,.6),at:[x+k*w,y+h+1.3,z-.4],color:'#46536b'});
   for(let j=0;j<10;j++)for(let i=0;i<10;i++){const px=x+(4.5-i)*.84,py=y+h-.75-j*.92;panes.push([px,py,z+2.23]);parts.push({geo:new T.BoxGeometry(.56,.06,.1),at:[px,py-.33,z+2.24],color:'#7c8aa2'})}}
  for(let i=0;i<46;i++){const x=(r()-.5)*84,z=-31-r()*22;if(Math.abs(Math.abs(x)-11)<7.5&&z>-52)continue;const w=2.4+r()*3,h=1.8+r()*2.6,d=2.4+r()*2,y=hill(x,z)-.3,c=['#3d4a63','#47536a','#364560'][r()*3|0];
   parts.push({geo:new T.BoxGeometry(w,h,d),at:[x,y+h/2,z],color:c},{geo:roof(w,d,.7+r()*.7),at:[x,y+h,z],color:'#2c3a55'});for(let k=0;k<2+r()*2;k++)parts.push({geo:new T.PlaneGeometry(.34,.46),at:[x+(k-1)*.8*(w/4),y+h*.6,z+d/2+.02],color:'#0d1524'})}
  for(let i=0;i<34;i++){const x=(r()-.5)*80,z=-27-r()*22;if(Math.abs(Math.abs(x)-11)<6)continue;const h=2.4+r()*3.6,g=new T.ConeGeometry(.32+r()*.25,h,6);parts.push({geo:g,at:[x,hill(x,z)+h/2-.2,z],color:'#16243a'})}
  const land=merge(parts,B.lam({vertexColors:true},{key:'town'}));land.castShadow=false;land.receiveShadow=false;land.name='library town';land.renderOrder=4;root.add(land);
  const light=new Float32Array(200),g=new T.PlaneGeometry(.5,.6);g.setAttribute('light',new T.InstancedBufferAttribute(light,1));
  const m=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:{},vertexShader:'attribute float light;varying float l;varying vec2 q;void main(){l=light;q=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying float l;varying vec2 q;void main(){float bar=smoothstep(.03,.05,abs(q.x-.5))*smoothstep(.025,.045,abs(q.y-.55));vec3 dark=mix(vec3(.018,.028,.052),vec3(.05,.075,.13),q.y);gl_FragColor=vec4(mix(dark,vec3(1.9,1.15,.48),l)*mix(.45,1.,bar),1.);}'}),200),o=new T.Object3D();
  panes.forEach((p,i)=>{o.position.set(...p);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.computeBoundingSphere();m.castShadow=false;m.name='library windows';root.add(m);
  const s=new T.Shape();s.moveTo(-3.5,1);s.lineTo(-3.5,3.9);s.absarc(0,3.9,3.5,Math.PI,0,true);s.lineTo(3.5,1);const pane=new T.Mesh(new T.ShapeGeometry(s,28),new T.ShaderMaterial({...B.ADD,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 w;void main(){float far=smoothstep(7.,27.,distance(w,cameraPosition));gl_FragColor=vec4(vec3(.50,.64,.92)*mix(.75,1.15,smoothstep(1.,7.,w.y)),mix(.03,.42,far));}'}));pane.position.z=-16.31;pane.renderOrder=3;pane.castShadow=false;root.add(pane);
  return {land,windows:m,light,pane,hill}
 };
 window.JourneyObjects.town={create(){const root=new T.Group();return {root,parts:window.JourneyParts.library,footprint:{r:3.5,h:6},focus:[0,2.75,-16],shots:{object:window.LibraryPlan.STOPS.window.wide,close:window.LibraryPlan.STOPS.window.wide},step(){},cue(){}}}};
})();
