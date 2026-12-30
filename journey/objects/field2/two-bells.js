
(() => {
 'use strict';
 window.JourneyObjects['two-bells']={create(ctx){
  const F=window.JourneyField,{T,V,M,PI,TAU,LIT,CLOTH,grid,block,lathe,rod,tube,place}=F,root=new T.Group(),r=F.chance(7);
  const H=.745,R=.43,A=[-.205,H,.045],B=[.205,H,.045],lampAt=[0,H+.135,-.235];
  const mat=F.matter({lamp:{at:lampAt,color:'#ffb266',power:.100},lamp2:{at:[0,H+.30,.34],color:'#cfe0ff',power:.020}}),b=new F.Press();
  b.add(lathe([[0,H-.034],[R-.030,H-.034],[R-.006,H-.026],[R,H-.013],[R-.005,H-.003],[R-.016,H],[0,H]],88),null,{...M.walnut,along:'x'});b.add(lathe([[0,.10],[.060,.10],[.066,.13],[.040,.18],[.034,.30],[.050,.42],[.054,.50],[.036,.58],[.048,.65],[.12,.690],[.19,.711],[0,.711]],44),null,{...M.walnut,along:'y'});
  for(let i=0;i<3;i++){const a=i*TAU/3+PI/6,c=Math.cos(a),s=Math.sin(a);b.add(tube([[c*.03,.150,s*.03],[c*.13,.155,s*.13],[c*.23,.070,s*.23],[c*.315,.022,s*.315]],.022,20,10),null,{...M.walnut,along:'x'})}
  b.add(lathe([[R-.060,H+.0006],[R-.052,H+.0010],[R-.052,H+.0004]],88),null,M.brass);
  for(const P of [A,B]){b.add(lathe([[0,0],[.158,0],[.163,.005],[.163,.014],[.156,.022],[.140,.024],[0,.024]],60),place(...P),{...M.dark,color:'#4a2f1d',along:'x'});b.add(lathe([[.1385,.0245],[.1385,.0275],[.1335,.0275],[.1335,.0245]],60),place(...P),M.brass);b.add(lathe([[0,.0245],[.120,.0245],[.120,.0262],[0,.0262]],48),place(...P),{color:'#263a3a',k:F.FELT,r:1})}
  const y=H+.026,E=place(A[0],y+.090,A[2]+.004,.30,-1.02);b.add(rod(.0045,.0045,.080,12),place(A[0],y,A[2]-.004),M.brass);b.add(lathe([[0,0],[.030,0],[.031,.004],[.010,.009],[0,.009]],26),place(A[0],y,A[2]-.004),M.brass);
  b.add(block(.118,.008,.118,.002),new T.Matrix4().multiplyMatrices(E,place(0,-.004,0,0,PI/2-.02,0)),{color:'#2b3036',m:.7,r:.35});for(let i=0;i<10;i++)for(let j=0;j<10;j++){const x=(i-4.5)*.0108,z=(j-4.5)*.0108,g=new T.CylinderGeometry(.00035,.0016,.040,5,1,true);b.add(g,new T.Matrix4().multiplyMatrices(E,new T.Matrix4().multiplyMatrices(place(0,-.004,0,0,PI/2-.02,0),place(x,.028,z))),{color:'#ffd79c',m:1,r:.24,e:.16})}
  b.add(tube([[A[0],y+.085,A[2]-.012],[A[0]-.045,y+.050,A[2]-.050],[A[0]-.105,y+.010,A[2]-.060],[A[0]-.128,y+.002,A[2]-.030]],.0024,22,7),null,{color:'#d59a3c',m:1,r:.3});
  const D=place(B[0],y+.108,B[2],-.20,PI/2-.30);b.add(rod(.0045,.0045,.066,12),place(B[0],y,B[2]),M.brass);b.add(lathe([[0,0],[.030,0],[.031,.004],[.010,.009],[0,.009]],26),place(B[0],y,B[2]),M.brass);b.add(tube([[B[0]-.038,y+.104,B[2]],[B[0]-.030,y+.076,B[2]],[B[0],y+.064,B[2]],[B[0]+.030,y+.076,B[2]],[B[0]+.038,y+.104,B[2]]],.0030,20,8),null,M.brass);
  b.add(lathe([[0,-.0055],[.0400,-.0055],[.0425,-.0035],[.0425,.0035],[.0400,.0055],[0,.0055]],48),D,{color:'#d7d9dc',m:1,r:.26});b.add(lathe([[.0300,.0056],[.0305,.0068],[.0322,.0068],[.0327,.0056]],48),D,{color:'#98a3ad',m:1,r:.3});b.add(lathe([[0,.0058],[.0110,.0058],[.0110,.0066],[0,.0066]],30),D,{color:'#3a4048',m:.6,r:.3});
  for(let i=0;i<34;i++){const a=(i/34-.5)*2.5-PI/2,x=Math.cos(a)*.040,l=.055+r()*.030;b.add(tube([[B[0]+x,y+.108+Math.sin(a)*.039,B[2]+.006],[B[0]+x*1.35,y+.078-r()*.012,B[2]+.030+r()*.012],[B[0]+x*1.5+(r()-.5)*.02,y+.105-l,B[2]+.040+r()*.020],[B[0]+x*1.75+(r()-.5)*.03,y+.0035,B[2]+.050+r()*.030]],.00055,9,3),null,{color:'#c9ced4',m:.8,r:.35})}
  F.lantern(b,lampAt[0],H,lampAt[2],1.12);
  const body=b.build(mat,root,{name:'two ways'});
  const rows=[[.133,.0],[.133,.150]];for(let i=1;i<=12;i++){const a=i/12*PI/2;rows.push([Math.max(.004,.133*Math.cos(a)),.150+.118*Math.sin(a)])}
  const glassMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{dim:{value:1}},
   vertexShader:'varying vec3 n,v,w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);w=position;gl_Position=projectionMatrix*p;}',
   fragmentShader:'uniform float dim;varying vec3 n,v,w;void main(){float e=1.-abs(dot(normalize(n),normalize(v)));float f=pow(max(e,1e-4),3.2);vec3 r=reflect(-normalize(v),normalize(n)*sign(dot(n,v)));float warm=pow(max(0.,dot(r,normalize(vec3(-.35,.25,-.9)))),26.),cool=pow(max(0.,dot(r,normalize(vec3(-.55,.62,.55)))),40.),strip=smoothstep(.86,.93,dot(r,normalize(vec3(-.8,.25,.5))))*.22;vec3 c=vec3(.34,.44,.55)*f*.62+vec3(1.,.62,.28)*warm*.55+vec3(.75,.88,1.)*(cool*.8+strip*.32);gl_FragColor=vec4(c*dim,1.);}'});
  const bells=[A,B].map(P=>{const m=new T.Mesh(lathe(rows,56),glassMat);m.position.set(P[0],P[1]+.026,P[2]);m.renderOrder=8;m.name='bell';root.add(m);return m});
  const kb=new F.Press();for(const P of [A,B]){kb.add(lathe([[0,0],[.006,0],[.005,.006],[.0125,.014],[.0145,.022],[.0110,.031],[0,.034]],20),place(P[0],P[1]+.026+.267,P[2]),M.brass)}const knobs=kb.build(mat,root,{name:'knobs'});
  const halo=F.glow('#ffb266',.62,[lampAt[0],lampAt[1],lampAt[2]+.05],.36);root.add(halo);
  root.add(F.shades([[0,.014,0,1.15,1.15,.78,1],[A[0],H+.0012,A[2],.40,.40,.55,1],[B[0],H+.0012,B[2],.40,.40,.55,1],[0,H+.0012,lampAt[2],.24,.24,.4,1]]));
  let lit=1;const glows=[halo].map(h=>[h,h.material.opacity]);
  return {root,parts:{body,bells,knobs,halo,mat,glass:glassMat},footprint:{r:.5,h:1.08},focus:[0,.88,0],
   shots:{object:{eye:[.02,1.22,1.72],aim:[0,.85,-.02],fov:38},close:{eye:[-.10,1.06,.92],aim:[-.03,.86,.02],fov:40}},
   step(){},cue(){},update(dt,t){mat.uniforms.uTime.value=t;const l=window.JourneyParts.wonders?.field?.dimmed.lamp??1;if(l!==lit){lit=l;mat.uniforms.uK.value.set(l,l);for(const [h,o] of glows)h.material.opacity=o*l}}}
 }}
})();
