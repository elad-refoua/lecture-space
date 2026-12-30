
(() => {
 'use strict';
 window.JourneyObjects.label={create(ctx,{at=[-.7,-22.2]}={}){
  const {T,color,merge}=window.JourneyKit,M=window.MeetingMatter,W=window.JourneyParts.meeting,root=new T.Group(),here=new T.Group(),Y=W.LAND+.99,[x0,z0]=at;root.add(here);
  here.add(M.thing('oak',W.baker,h=>{h.add(M.pad(2.2,.035,.26,.012,3),[x0,Y+.0175,z0],'#a06d40');for(const s of [-1,1])h.add(M.pad(.12,.05,.2,.01,2),[x0+s*.8,Y-.02,z0],'#6d4427')}));
  const top=Y+.035,lights=[],rims=[];
  for(const [s,c] of [[-1,'#4f9fdc'],[1,'#ffac52']]){const g=new T.Group();g.position.set(x0+s*.93,top,z0);
   const flame=new T.Mesh(new T.SphereGeometry(.034,20,14),new T.MeshBasicMaterial({color:color(c).multiplyScalar(3.4)}));flame.position.y=.085;flame.scale.y=1.25;g.add(flame);
   const glass=new T.Mesh(M.lathe([[.03,.0],[.052,.004],[.062,.05],[.064,.1],[.056,.15],[.05,.17]],30),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{c:{value:color(c)}},vertexShader:'varying vec3 n,e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,e;uniform vec3 c;void main(){float f=1.-abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(mix(c,vec3(1.),.35)*(.25+1.1*f*f),.1+.75*f*f*f);}'}));glass.renderOrder=3;g.add(glass);
   const pool=new T.Mesh(new T.PlaneGeometry(.62,.25),new T.MeshBasicMaterial({map:window.JourneyKit.soft(),color:color(c),transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending}));pool.rotation.x=-Math.PI/2;pool.position.y=.002;g.add(pool);
   rims.push({geo:new T.CylinderGeometry(.05,.056,.014,30),at:[x0+s*.93,top+.007,z0],color:'#d2a052'},{geo:new T.TorusGeometry(.05,.004,8,30),at:[x0+s*.93,top+.17,z0],turn:[Math.PI/2,0,0],color:'#d2a052'});here.add(g);lights.push({group:g,flame})}
  const brass=merge(rims,new T.MeshStandardMaterial({vertexColors:true,metalness:.85,roughness:.35}));brass.castShadow=brass.receiveShadow=false;here.add(brass);
  const bits=[];for(const s of [-1,1])for(let i=0;i<7;i++)bits.push({geo:new T.CylinderGeometry(.0035,.0035,.05,6),at:[x0+s*(.8-i*.092),top+.085-.018*Math.sin(i/6*1.5),z0],turn:[0,0,Math.PI/2],color:s<0?'#6fb2e4':'#ffbe74'});
  const thread=merge(bits,new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(1.4,1.4,1.4)}));thread.castShadow=thread.receiveShadow=false;here.add(thread);
  return {root,here,lights,thread,top,footprint:{r:1.2,h:.4},focus:[x0,top+.1,z0],update(){here.visible=W.there('label')}}
 }}
})();
