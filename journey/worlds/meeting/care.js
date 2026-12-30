
(() => {
 'use strict';
 const PI=Math.PI;
 window.JourneyObjects.care={create(){
  const {T,V,chance,color}=window.JourneyKit,M=window.MeetingMatter,W=window.JourneyParts.meeting,root=new T.Group(),here=new T.Group();root.add(here);
  const [tx,,tz]=W.TABLE,Y=W.LAND+.721,put=(kind,build,o)=>{const m=M.thing(kind,W.baker,build,o);here.add(m);return m};
  const book=[tx-.92,Y,tz+.02];
  const flat=s=>{const g=new T.BoxGeometry(.21,.018,.29,12,1,1);g.translate(.105,0,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setY(i,p.getY(i)+.014+.034*Math.sin(PI*Math.min(1,x/.2))*Math.exp(-x*8))}if(s<0)g.rotateY(PI);g.computeVertexNormals();return g};
  put('plain',h=>{h.add(M.pad(.45,.008,.31,.003,2),[book[0],Y+.004,book[2]],'#5a2f22',{turn:[0,.12,0]});for(const s of [-1,1])h.add(flat(s),[book[0],Y+.002,book[2]],'#efe2c6',{turn:[0,.12,0]});
   for(const s of [-1,1])for(let i=0;i<8;i++)if(s<0||i<4)h.add(new T.BoxGeometry(.13+.03*Math.sin(i*2.3),.0012,.0035),[book[0]+s*.115*Math.cos(.12)-.0,Y+.0375,book[2]-.1+i*.026-s*.115*Math.sin(.12)],'#6d6253',{turn:[0,.12,0]})},{gloss:0});
  const pen=put('plain',h=>{h.add(M.cyl(.0055,.0055,.125,10),[book[0]+.12,Y+.046,book[2]+.05],'#20303a',{turn:[PI/2,.7,0],order:'YXZ'});h.add(M.cyl(.0055,.0008,.02,10),[book[0]+.12+.0725*Math.sin(.7),Y+.046,book[2]+.05+.0725*Math.cos(.7)],'#d2a052',{turn:[-PI/2,.7,0],order:'YXZ'})},{gloss:.5});
  const r=chance(8),tones=['#c0573a','#d79a48','#5c7f77','#3f5f86','#b98a6a','#8a4a5a','#e0c48c','#6d7f4a'],squares=[];
  put('clay',h=>{for(let i=0;i<16;i++){const c=i%4,q=i/4|0,order=[tx-.31+(c-1.5)*.098,Y+.002,tz+(q-1.5)*.098],loose=[order[0]+(r()-.5)*.05,Y+.002+i*.0006,order[2]+(r()-.5)*.05],turn=(r()-.5)*.7,s=new T.Shape(),n=5,pts=[];for(let e=0;e<4;e++)for(let k=0;k<n;k++){const u=k/n-.5,j=(r()-.5)*.006,p=[[u,-.5],[.5,u],[-u,.5],[-.5,-u]][e];pts.push(new T.Vector2(p[0]*.082+j,p[1]*.082+(r()-.5)*.006))}s.setFromPoints(pts);
   const g=new T.ShapeGeometry(s);h.add(g,loose,tones[(i*5)%8],{turn:[-PI/2,turn,0],order:'YXZ'});squares.push({loose,order,turn})}},{gloss:0,s:[.3,.3],bump:.002});
  const bowls=[tx+.2,tx+.45].map(x=>[x,Y,tz+(x<tx+.3?.03:-.05)]),water=[];
  put('clay',h=>{for(const b of bowls)h.add(M.lathe([[0,.006],[.045,.004],[.05,.0],[.054,.006],[.085,.028],[.106,.062],[.112,.082],[.107,.084],[.1,.064],[.08,.034],[.0,.02]],36),b,'#bfa28c')},{gloss:.35,shine:30,s:[.5,.5],bump:.004,side:T.DoubleSide});
  for(const b of bowls){const m=new T.Mesh(new T.CircleGeometry(.103,40),new T.ShaderMaterial({fog:false,uniforms:{ring:{value:0},lampAt:M.light.lampAt,lampCol:M.light.lampCol,sky:M.light.sky,glow:M.light.glow},vertexShader:'varying vec3 P;varying vec2 q;void main(){q=position.xy/.103;vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:`varying vec3 P;varying vec2 q;uniform float ring;uniform vec3 lampAt[2],lampCol[2],sky,glow;
    void main(){float d=length(q),w=ring*.22*cos((d-.0)*26.)*smoothstep(1.,.2,d);vec3 n=normalize(vec3(q.x/max(d,.01)*w,1.,-q.y/max(d,.01)*w)),e=normalize(cameraPosition-P),r=reflect(-e,n),l=normalize(lampAt[1]-P);float f=.04+.96*pow(1.-max(dot(n,e),0.),5.);
     vec3 c=vec3(.03,.045,.05)*lampCol[1]*.05+(sky*1.6+glow*.6)*f*smoothstep(-.1,.7,r.y)+lampCol[1]*(pow(max(dot(r,l),0.),220.)*2.2+pow(max(dot(r,l),0.),18.)*.05);gl_FragColor=vec4(c+sky*.05,1.);}`}));m.rotation.x=-PI/2;m.position.set(b[0],b[1]+.07,b[2]);here.add(m);water.push(m.material)}
  const hand=(h,m,c)=>{const o=(g,at,turn=[0,0,0])=>h.add(g,at,c,{turn,m,grain:'z'}),finger=(p,q0,q1)=>{const n=9,curve=new T.CatmullRomCurve3(p.map(a=>V(...a)),false,'centripetal'),g=new T.TubeGeometry(curve,n,1,10),a=g.attributes.position,v=V(),e=V();
     for(let i=0;i<=n;i++){curve.getPointAt(i/n,e);const q=(q0+(q1-q0)*i/n)*(1+.07*Math.sin(i/n*PI*3));for(let k=0;k<=10;k++){v.fromBufferAttribute(a,i*11+k).sub(e).multiplyScalar(q).add(e);a.setXYZ(i*11+k,v.x,v.y,v.z)}}g.computeVertexNormals();o(g,[0,0,0]);const l=p.at(-1);o(new T.SphereGeometry(q1,10,8),l)};
   o(M.bend(M.pad(.096,.034,.112,.017,8),v=>{const k=(v.z+.056)/.112;v.x*=1-.34*k*k;v.y+=.006*Math.cos(v.x*26)-.003*k}),[0,0,0]);
   for(const [x,l,q] of [[-.0355,.068,.0098],[-.0122,.081,.0106],[.0118,.076,.0103],[.0345,.058,.0088]])finger([[x*.95,.002,-.045],[x*1.05,.008,-.052-l*.3],[x*1.1,.003,-.052-l*.68],[x*1.1,-.009,-.052-l]],q*1.06,q*.8);
   finger([[.03,-.002,.028],[.056,0,.0],[.066,-.004,-.03],[.066,-.009,-.052]],.0135,.0094);
   finger([[0,0,.03],[0,.002,.07],[0,.004,.115]],.031,.0285)};
  put('oak',h=>{const e=[tx+.93,Y,tz],A=(x,y,z,yaw,pitch,roll)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')).multiply(new T.Matrix4().makeScale(1.22,1.22,1.22)).setPosition(e[0]+x,e[1]+y,e[2]+z);hand(h,A(-.045,.021,.0,-1.38,0,0),'#a9774a');hand(h,A(.05,.064,.02,1.12,.09,-.05),'#c69a6c')},{s:[.12,.35],bump:.0012,gloss:.3});
  return {root,here,pen,squares,water,footprint:{r:1.3,h:.4},focus:[tx,Y+.1,tz],update(){here.visible=W.there('care')}}
 }}
})();
