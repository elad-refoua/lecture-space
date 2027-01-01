
window.JourneyPost=function(gpu){
 'use strict';
 const T=window.THREE,cam=new T.OrthographicCamera(-1,1,1,-1,0,1),scene=new T.Scene();
 const quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;scene.add(quad);
 const vert='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const pass=(uniforms,fragmentShader)=>new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:'varying vec2 u;'+fragmentShader,depthTest:false,depthWrite:false,blending:T.NoBlending});
 const down=pass({map:{value:null},map2:{value:null},k:{value:0},px:{value:new T.Vector2()},cut:{value:-1},part:{value:1}},`uniform sampler2D map,map2;uniform vec2 px;uniform float part;uniform float cut,k;
  vec3 s(vec2 o){vec2 q=min(u*part+o*px,vec2(part)-px*.5);vec3 c=texture2D(map,q).rgb;if(k>0.)c=mix(c,texture2D(map2,q).rgb,k);c=min(max(c,vec3(0.)),vec3(24.)); // max() also turns a broken number into 0
if(cut>=0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(cut,cut*1.6+.1,l);}return c;}
  void main(){vec3 c=s(vec2(0))*.25+(s(vec2(1,1))+s(vec2(-1,1))+s(vec2(1,-1))+s(vec2(-1,-1)))*.125+(s(vec2(2,0))+s(vec2(-2,0))+s(vec2(0,2))+s(vec2(0,-2)))*.0625;gl_FragColor=vec4(c,1.);}`);
 const up=pass({map:{value:null},base:{value:null},px:{value:new T.Vector2()}},`uniform sampler2D map,base;uniform vec2 px;
  void main(){vec3 c=texture2D(map,u).rgb*.25;for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 d=vec2(cos(a),sin(a));c+=texture2D(map,u+d*px*1.3).rgb*.125+texture2D(map,u+vec2(d.x-d.y,d.x+d.y)*px).rgb*.0625;}
  gl_FragColor=vec4(c+texture2D(base,u).rgb,1.);}`);
 const final=pass({map:{value:null},map2:{value:null},k:{value:0},aces:{value:0},glow:{value:null},bloom:{value:.5},exposure:{value:1},saturation:{value:1},contrast:{value:1},vignette:{value:.2},tint:{value:new T.Color(1,1,1)},seed:{value:0},part:{value:1},px:{value:new T.Vector2()}},`
  uniform sampler2D map,map2,glow;uniform float k,aces,bloom,exposure,saturation,contrast,vignette,seed,part;uniform vec2 px;uniform vec3 tint;
  // A soft shoulder and no crushed toe: a hall projector eats the shadows by itself.
  vec3 film(vec3 x){x*=1./.6;mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(b*x,0.,1.);}
  vec3 curve(vec3 x){x*=1.18;vec3 c=x*(1.+x/20.)/(1.+x);float l=dot(x,vec3(.2126,.7152,.0722));vec3 h=x*(1.+l/20.)/(1.+l);
   return clamp(pow(mix(c,h,.35),vec3(1.06)),0.,1.);}
  void main(){vec2 w=min(u*part,vec2(part)-px*.5);vec4 p=texture2D(map,w);if(k>0.)p=mix(p,texture2D(map2,w),k);p=min(max(p,vec4(0.)),vec4(500.,500.,500.,1.));vec3 c=p.rgb+texture2D(glow,u).rgb*bloom;
   // the edge of a sheet is half world, half hole: its colour is developed as a whole colour and only then thinned, or a bright broken line runs along it
   float thin=mix(1.,max(p.a,.05),smoothstep(.2,.4,p.a));c/=thin;p.a/=thin;
   c*=exposure*tint;c=aces<=0.?curve(c):aces>=1.?film(c):mix(curve(c),film(c),aces);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,saturation);
   c=clamp((c-.18*p.a)*contrast+.18*p.a,0.,1.);
   vec2 q=u-.5;float v=1.-vignette*smoothstep(.25,.95,dot(q,q)*2.);
   c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c))*mix(1.,v,p.a);
   c+=(fract(sin(dot(gl_FragCoord.xy+seed,vec2(12.9898,78.233)))*43758.5453)-.5)/200.*p.a;
   gl_FragColor=vec4(c,p.a)*thin;}`);
 const target=(w,h,samples=0)=>{const t=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples,depthBuffer:!!samples});t.texture.generateMipmaps=false;return t};
 let main=null,second=null,far=null,chain=[],ups=[],W=0,H=0,many=4,part=1;
 function size(w,h,samples=4){
  if(w===W&&h===H&&samples===many)return;W=w;H=h;
  for(const t of [main,second,far,...chain,...ups])t?.dispose();
  many=samples;main=target(w,h,samples);second=target(w,h,samples);far=target(w>>1,h>>1);far.depthBuffer=true;
  chain=[];ups=[];
  for(let k=0,a=w>>2,b=h>>2;k<4;k++,a>>=1,b>>=1){chain.push(target(Math.max(2,a),Math.max(2,b)));if(k<3)ups.push(target(Math.max(2,a),Math.max(2,b)))}
 }
 function use(k){part=Math.max(.4,Math.min(1,k));for(const t of [main,second,far]){t.viewport.set(0,0,Math.round(t.width*part),Math.round(t.height*part));t.scissor.copy(t.viewport)}return part}
 function ready(){for(const m of [down,up,final]){quad.material=m;gpu.compile(scene,cam)}}
 function blit(material,to){quad.material=material;gpu.setRenderTarget(to);gpu.render(scene,cam)}
 function layer(n,world,camera,window){
  const t=[main,second,far][n],v=t.viewport;t.scissorTest=!!window;
  if(window)t.scissor.set(Math.floor(v.z*window[0]),Math.floor(v.w*window[1]),Math.ceil(v.z*(window[2]-window[0])),Math.ceil(v.w*(window[3]-window[1])));
  gpu.setRenderTarget(t);gpu.setClearColor(0,1);gpu.clear();gpu.render(world,camera);t.scissorTest=false
 }
 function finish(e,seed,k=0){
  let from=main;down.uniforms.map2.value=final.uniforms.map2.value=k?second.texture:null;final.uniforms.k.value=k;final.uniforms.aces.value=e.film;
  chain.forEach((t,n)=>{down.uniforms.map.value=from.texture;down.uniforms.px.value.set(1/from.width,1/from.height);down.uniforms.part.value=n?1:part;down.uniforms.cut.value=n?-1:e.threshold;down.uniforms.k.value=n?0:k;blit(down,t);from=t});
  for(let n=2;n>=0;n--){up.uniforms.map.value=from.texture;up.uniforms.base.value=chain[n].texture;up.uniforms.px.value.set(1/from.width,1/from.height);blit(up,ups[n]);from=ups[n]}
  const f=final.uniforms;f.map.value=main.texture;f.glow.value=from.texture;f.bloom.value=e.bloom*.3;f.exposure.value=e.exposure;
  f.saturation.value=e.grade.saturation;f.contrast.value=e.grade.contrast;f.vignette.value=e.grade.vignette;f.tint.value.copy(e.grade.tint);f.seed.value=seed%97;f.part.value=part;f.px.value.set(1/W,1/H);
  blit(final,null)
 }
 return {get far(){return {texture:far.texture,w:W,h:H}},get second(){return {texture:second.texture,w:W,h:H}},size,use,layer,finish,ready,get target(){return main}}
};
