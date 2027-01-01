
(() => {
 'use strict';
 const L=window.JourneyLighthouse=window.JourneyLighthouse||{};
 L.tower=m=>{
  const {T,V,K,PI,U,M,batch,slab,lathe,rod,tube,color,std,STONE,mix}=m,P=L.plan,[X,Z]=P.TOWER,foot=P.Y.foot,lens=P.Y.lens,root=new T.Group();root.name='tower';
  const R=y=>mix(3.02,2.06,Math.pow((y-foot)/14,.82));
  M.shaft=std({roughness:.6},`{float y=ownP.y,an=atan(ownP.x-${X.toFixed(1)},ownP.z-(${Z.toFixed(1)}));vec2 uv=vec2(an*.42,y*.155);vec4 q=texture2D(stoneT,uv*vec2(1.6,1.4));vec2 r=(q.rg*2.-1.)*.34;vec3 t=normalize(cross(vec3(0.,1.,0.),bumpN));bumpN=normalize(bumpN+t*r.x+vec3(0.,1.,0.)*r.y);
   float g=texture2D(noise,vec2(an*.9,y*.05)).b,h=texture2D(noise,vec2(an*.31,y*.09)).r,k=texture2D(noise,vec2(an*3.1,y*.3)).g;
   float band=step(6.9,y)*step(y,9.3)+step(11.7,y)*step(y,14.1)+step(16.3,y)*step(y,18.35);
   vec3 white=vec3(.60,.62,.585)*(.80+.28*h),red=vec3(.205,.030,.022)*(.78+.5*h);vec3 c=mix(white,red,band);
   float peel=smoothstep(.70,.80,k*.55+h*.5);c=mix(c,vec3(.17,.165,.15),peel*.7);
   float weep=smoothstep(.52,.86,g)*smoothstep(19.4,13.,y)*.4+smoothstep(.45,.8,g)*smoothstep(8.,5.,y)*.55;c=mix(c,vec3(.075,.085,.065),weep);c*=mix(.72,1.,smoothstep(.0,.55,q.b));
   diffuseColor.rgb*=c;ruf=.38+.3*k+.1*peel;}`);
  const shaft=batch(M.shaft,{seed:2}),prof=[];for(let i=0;i<=30;i++){const y=foot-.3+i/30*14.1;prof.push([R(Math.max(foot,y)),y])}
  shaft.add(lathe(prof,56),{at:[X,0,Z],tone:0});shaft.done(root,'shaft');
  const stone=batch(M.stone,{seed:3});stone.add(lathe([[3.9,foot-1],[3.9,foot+.18],[3.84,foot+.24],[3.5,foot+.24],[3.5,foot+.5],[3.44,foot+.56],[3,foot+.56]],56),{at:[X,0,Z]});
  const paint=batch(M.paint,{seed:4}),iron=batch(M.iron,{seed:5}),W='#c9cdc4',D='#2a2f2f';
  const top=P.Y.watch;
  paint.add(lathe([[2.06,18.55],[2.2,18.6],[2.24,18.78],[2.12,18.86],[2.1,18.95],[2.1,21.1],[2.16,21.16],[2.4,21.3],[2.86,21.52],[2.94,21.56],[2.94,21.72],[1.75,21.74]],56),{at:[X,0,Z],color:W,tone:0});
  for(let i=0;i<20;i++){const a=i/20*2*PI;paint.add(slab(.1,.44,.62,.012),{at:[X+Math.sin(a)*2.42,21.24,Z+Math.cos(a)*2.42],q:new T.Quaternion().setFromEuler(new T.Euler(-.62,a,0,'YXZ')),color:W})}
  const brass=batch(M.brass,{seed:6}),dark=batch(M.plain,{seed:7});for(let i=0;i<8;i++){const a=i/8*2*PI+.39;const at=r=>[X+Math.sin(a)*r,20.15,Z+Math.cos(a)*r];brass.add(new T.TorusGeometry(.36,.05,8,28),{at:at(2.12),turn:[0,a,0],color:'#8f7440'});dark.add(new T.CircleGeometry(.35,24),{at:at(2.115),turn:[0,a,0],color:'#06090a',tone:0})}
  for(const [y,a] of [[9.9,.75],[13,-2.2],[15.3,.55],[8.2,-1.1],[11,2.4]]){const r=R(y)+.005,at=q=>[X+Math.sin(a)*q,y,Z+Math.cos(a)*q];dark.add(slab(.4,.95,.1,.01),{at:at(r-.02),turn:[-.06,a,0],color:'#07090a',tone:0});stone.add(slab(.66,.14,.24,.02),{at:[at(r)[0],y-.56,at(r)[2]],turn:[0,a,0]});stone.add(slab(.62,.13,.2,.02),{at:[at(r)[0],y+.54,at(r)[2]],turn:[0,a,0]})}
  {const a=-.35,q=r=>[X+Math.sin(a)*r,0,Z+Math.cos(a)*r],o=(r,y)=>{const p=q(r);p[1]=y;return p};stone.add(slab(1.7,2.7,.5,.03),{at:o(3.02,foot+1.75),turn:[0,a,0]});dark.add(slab(1.12,2.24,.1,.02),{at:o(3.25,foot+1.62),turn:[0,a,0],color:'#1a2524'});for(let i=0;i<5;i++)iron.add(slab(.2,2.2,.05,.012),{at:[o(3.31,0)[0]+Math.cos(a)*(i-2)*.215,foot+1.61,o(3.31,0)[2]-Math.sin(a)*(i-2)*.215],turn:[0,a,0],color:'#3a4a48'});for(let i=0;i<3;i++)stone.add(slab(2-.0*i,.19,.45,.02),{at:o(4.02+i*.4,foot+.42-i*.19),turn:[0,a,0]})}
  for(let i=0;i<28;i++){const a=i/28*2*PI;iron.add(rod(.02,1.02,6),{at:[X+Math.sin(a)*2.82,22.22,Z+Math.cos(a)*2.82],color:D})}for(const y of [22.06,22.4,22.74])iron.add(new T.TorusGeometry(2.82,y>22.7?.032:.017,6,64),{at:[X,y,Z],turn:[PI/2,0,0],color:D});
  paint.add(lathe([[1.62,21.7],[1.62,22.45],[1.68,22.5],[1.68,22.58],[1.5,22.6]],40),{at:[X,0,Z],color:W,tone:0});
  const n=10,r0=1.56;for(let i=0;i<n;i++)for(const s of [-1,1]){const a=i/n*2*PI,b=a+s*PI/n*2;iron.add(tube([0,.25,.5,.75,1].map(t=>{const c=mix(a,b,t);return [X+Math.sin(c)*r0,mix(22.56,24.9,t),Z+Math.cos(c)*r0]}),.022,8,5),{color:'#3a4342'})}
  for(const y of [22.6,23.72,24.88])iron.add(new T.TorusGeometry(r0,.034,6,48),{at:[X,y,Z],turn:[PI/2,0,0],color:'#3a4342'});
  iron.add(lathe([[1.8,24.86],[1.86,24.9],[1.8,25],[1.62,25.18],[1.2,25.55],[.66,25.86],[.34,25.98],[.3,26.05],[.3,26.3],[.36,26.34],[.4,26.5],[.32,26.68],[.12,26.8],[.03,26.84],[.02,28],[0,28.02]],40),{at:[X,0,Z],color:'#35403d',tone:0});
  for(let i=0;i<16;i++){const a=i/16*2*PI;iron.add(tube([[1.8,25.01],[1.62,25.2],[1.2,25.57],[.66,25.88]].map(([r,y])=>[X+Math.sin(a)*r,y,Z+Math.cos(a)*r]),.014,8,4),{color:'#2c3533'})}
  stone.done(root,'foot');paint.done(root,'white iron');iron.done(root,'dark iron');brass.done(root,'rims');dark.done(root,'dark openings');
  const beamDir={value:V(-.86,-.03,-.5).normalize()},power={value:1},turn=new T.Group();turn.position.set(X,lens,Z);root.add(turn);
  const rings=[];for(let k=-9;k<=9;k++){const y=k*.098,r=.86*Math.cos(Math.abs(k)/9*.86);rings.push([r-.03,y-.046],[r+.035,y-.022],[r+.015,y+.034],[r-.03,y+.046])}
  const glass=new T.Mesh(lathe(rings,48),new T.ShaderMaterial({fog:false,uniforms:{dir:beamDir,power},vertexShader:'varying vec3 n,p,q;void main(){n=normal;q=position;p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
   fragmentShader:`varying vec3 n,p,q;uniform vec3 dir;uniform float power;void main(){vec3 e=normalize(cameraPosition-p),r=normalize(vec3(q.x,0.,q.z));float a=dot(r,normalize(vec3(dir.x,0.,dir.z))),face=pow(max(0.,abs(a)),6.),toUs=pow(max(0.,dot(e,normalize(n))),1.5),bar=.55+.45*sin(q.y*64.),core=exp(-q.y*q.y*9.);
    gl_FragColor=vec4(vec3(.78,.93,1.)*power*(.35+1.1*bar*core+5.2*face*core+1.6*toUs*core),1.);}`}));turn.add(glass);
  const halo=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,uniforms:{power,c:{value:V(X,lens,Z)},dir:beamDir},vertexShader:'uniform vec3 c;varying vec2 u;varying float k;uniform vec3 dir;void main(){u=uv*2.-1.;vec4 o=viewMatrix*vec4(c,1.);vec3 e=normalize(cameraPosition-c);k=.55+.45*pow(max(0.,dot(e,dir)),2.);o.xyz+=normalize(-o.xyz)*2.2;o.xy+=position.xy*15.;gl_Position=projectionMatrix*o;}',
   fragmentShader:'varying vec2 u;varying float k;uniform float power;void main(){float r=length(u),a=pow(max(0.,1.-r),3.);gl_FragColor=vec4(vec3(.72,.88,.95)*power*k*(a*.3+pow(max(0.,1.-r*3.2),2.)*.55),1.);}'}));halo.frustumCulled=false;halo.renderOrder=7;root.add(halo);
  const LEN=430,geo=new T.CylinderGeometry(30,1.4,LEN,28,1,true);geo.translate(0,LEN/2,0);
  const beamMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,fog:false,blending:T.AdditiveBlending,uniforms:{dir:beamDir,power:{value:1},c:{value:V(X,lens,Z)},noise:U.noise,time:U.time},
   vertexShader:'uniform vec3 dir,c;varying vec3 p;void main(){vec3 y=normalize(dir),x=normalize(cross(vec3(0.,1.,0.),y)),z=cross(x,y);p=c+x*position.x+y*position.y+z*position.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
   fragmentShader:`varying vec3 p;uniform vec3 dir,c;uniform float power,time;uniform sampler2D noise;
    void main(){vec3 o=cameraPosition,d=normalize(p-o),a=normalize(dir),w=o-c;float da=dot(d,a),wd=dot(w,d),wa=dot(w,a),k=max(1e-4,1.-da*da),t=max(0.,(da*wa-wd)/k),s=max(0.,wa+t*da);t=max(0.,s*da-wd);
     vec3 q=o+d*t;float r=length(q-c-a*s),wide=.62+s*.026,b=exp(-r*r/(wide*wide)),len=wide*1.77/sqrt(k+.02);
     float near=1./(1.+s*.024+s*s*.00004);float mist=.72+.56*texture2D(noise,q.xz*.013+q.y*.02).r*(.6+.8*texture2D(noise,q.xy*.045).g);
     float v=power*.52*b*near*min(len,14.)/ (.62+s*.018)*mist*smoothstep(.2,1.3,s)*smoothstep(${LEN.toFixed(1)},${(LEN*.55).toFixed(1)},s);
     gl_FragColor=vec4(vec3(.90,1.,.97)*min(v,2.8),1.);}`});
  const beam=new T.Mesh(geo,beamMat);beam.frustumCulled=false;beam.renderOrder=6;beam.name='beam';root.add(beam);
  return {root,turn,glass,beam,halo,beamDir,power,beamPower:beamMat.uniforms.power}
 };
})();
