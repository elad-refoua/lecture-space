
(() => {
 'use strict';
 window.JourneyObjects.cafe={create(ctx,{}={}){
  const F=window.JourneyField,{T,V,M,TAU,PI,block,lathe,tube,grid,place,STONE,LIT,WOOD}=F,outer=new T.Group(),root=new T.Group();outer.add(root);root.scale.setScalar(1.17);root.position.set(-.15,0,.02);
  const TOP=.76,R=.40,O=[-.03,0,.12],P=[.055,TOP+.004,.10],TILT=-.30,candle=[-.205,TOP+.082,-.10];
  const world=(x,y,z)=>[O[0]+x,y,O[2]+z];
  const mat=F.matter({lamp:{at:world(...candle),color:'#ffb46c',power:.17},lamp2:{at:world(P[0]-.01,P[1]+.20,P[2]+.17),color:'#8ec8ff',power:.040}}),b=new F.Press();b.frame=place(...O);
  b.add(lathe([[0,TOP-.022],[R-.006,TOP-.022],[R-.002,TOP-.016],[R-.002,TOP-.004],[R-.007,TOP],[0,TOP]],88),null,{color:'#d8d2c6',k:STONE,r:.30,shade:()=>1.05});b.add(lathe([[R-.004,TOP-.025],[R+.005,TOP-.025],[R+.0075,TOP-.013],[R+.005,TOP-.001],[R-.002,TOP-.001]],88),null,M.brass);
  b.add(lathe([[0,.10],[.030,.10],[.040,.12],[.024,.16],[.018,.24],[.022,.30],[.032,.33],[.022,.36],[.017,.46],[.019,.60],[.034,.66],[.060,.70],[.110,.728],[.118,.738],[0,.738]],28),null,{...M.iron,color:'#26272a'});
  for(let i=0;i<3;i++){const a=i*TAU/3+.52,c=Math.cos(a),s=Math.sin(a);b.add(tube([[c*.015,.205,s*.015],[c*.075,.215,s*.075],[c*.150,.150,s*.150],[c*.205,.060,s*.205],[c*.262,.018,s*.262],[c*.290,.034,s*.290]],.0135,26,8),null,{...M.iron,color:'#26272a'});b.add(lathe([[0,0],[.020,0],[.021,.008],[0,.014]],12),place(c*.262,0,s*.262),M.iron);
   b.add(tube([[c*.02,.60,s*.02],[c*.10,.60,s*.10],[c*.13,.66,s*.13],[c*.20,.722,s*.20]],.0075,16,6),null,{...M.iron,color:'#26272a'})}
  const cup=(x,z,turn,tea)=>{const q=(g,o,y=0)=>b.add(g,place(x,TOP+y,z,turn),o);q(lathe([[0,.004],[.036,.003],[.040,.0],[.056,.007],[.077,.0155],[.078,.0175],[.056,.0105],[.038,.007],[0,.007]],40),M.china);q(lathe([[0,.007],[.024,.007],[.028,.011],[.040,.036],[.045,.064],[.0465,.076],[.0440,.076],[.042,.062],[.037,.036],[.025,.016],[0,.013]],40),M.china);
   q(new T.TorusGeometry(.018,.0040,9,22,PI*1.3).applyMatrix4(place(.054,.044,0,0,0,-PI*.65)),M.china);q(new T.CircleGeometry(.0430,32).rotateX(-PI/2),{color:tea,r:.55},.066);q(tube([[-.052,.018,.038],[-.012,.0145,.060],[.030,.0165,.058],[.058,.022,.044]],.0019,12,6),M.steel);q(new T.SphereGeometry(.009,12,8).applyMatrix4(place(-.058,.0185,.034,.6,0,0,[1.5,.35,1])),M.steel)};
  cup(-.150,.135,2.6,'#2a1209');cup(.225,-.120,-.5,'#3a1b0c');
  const [cx,,cz]=candle;b.add(lathe([[0,0],[.030,0],[.034,.004],[.037,.050],[.040,.082],[.038,.082],[.035,.050],[.031,.010],[0,.008]],20),place(cx,TOP,cz),{color:'#ff9440',k:LIT,e:.55,r:.12,shade:(x,y)=>.35+1.3*Math.exp(-Math.pow((y-TOP-.040)/.022,2))});b.add(lathe([[0,.010],[.029,.010],[.029,.034],[0,.034]],20),place(cx,TOP,cz),{color:'#ffc27c',k:LIT,e:.8});
  b.add(lathe([[0,.036],[.0042,.042],[.0056,.050],[.0036,.062],[0,.074]],12),place(cx,TOP,cz),{color:'#ffd890',k:LIT,e:7});
  const W=.112,H=.232,D=.0105,ph=new T.Matrix4().multiplyMatrices(place(P[0],P[1],P[2],-.10),place(0,.014,0,0,TILT)),put=(g,m,o)=>b.add(g,new T.Matrix4().multiplyMatrices(ph,m),o);
  b.add(block(.13,.022,.085,.005),place(P[0],TOP,P[2]-.022,-.10),{...M.walnut,along:'x'});b.add(block(.030,.150,.012,.003),place(P[0]+.006,TOP+.018,P[2]-.040,-.10,-.42),{...M.walnut,along:'y'});
  const K=window.JourneyLookdev.kit(T),slab=(w,h,d,q,e)=>{const g=K.slab(w,h,d,q,e,7);g.rotateX(PI/2);g.translate(0,0,-h/2);return g};
  put(slab(W,D,H,.0185,.0028),place(0,H/2,0,PI),{color:'#565b63',m:1,r:.34});put(slab(W-.003,.0012,H-.003,.0172,.0005),place(0,H/2,D/2-.0002,PI),{color:'#07080a',r:.12});
  const body=b.build(mat,root,{name:'the table'});
  const tex=ctx.kit.canvasTexture(280,580,(g,w,h)=>{const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#1d4468');s.addColorStop(.55,'#123150');s.addColorStop(1,'#0a1c31');g.fillStyle=s;g.fillRect(0,0,w,h);const v=g.createRadialGradient(w/2,h*.40,4,w/2,h*.40,150);v.addColorStop(0,'#8fd0ffcc');v.addColorStop(.25,'#4a94cf66');v.addColorStop(1,'#4a94cf00');g.fillStyle=v;g.fillRect(0,0,w,h);
   g.fillStyle='#02060c';g.beginPath();g.roundRect(w/2-34,14,68,18,9);g.fill();const back=F.reading()<0;g.fillStyle='#e8f4ff';g.beginPath();g.roundRect(24,h-92,w-48,52,26);g.fill();g.fillStyle='#2f86c9';g.beginPath();g.arc(back?52:w-52,h-66,17,0,7);g.fill();g.fillStyle='#7d95ab';g.fillRect(back?w-52:50,h-80,3,28)});
  const screen=new T.Mesh(new T.PlaneGeometry(W-.008,H-.008),new T.MeshBasicMaterial({map:tex,color:new T.Color(1.25,1.25,1.25)}));screen.applyMatrix4(new T.Matrix4().multiplyMatrices(place(...O),new T.Matrix4().multiplyMatrices(ph,place(0,H/2,D/2+.0012))));root.add(screen);
  const sit=V(F.reading()*-(W/2-.022),H+.007,.002).applyMatrix4(ph).add(V(...O)),fly=new T.Group();fly.position.copy(sit);const spark=new T.Mesh(new T.SphereGeometry(.0062,12,8),new T.MeshBasicMaterial({color:new T.Color(1.7,2.5,3.2)})),aura=F.glow('#8fd2ff',.20,[0,0,0],.75);fly.add(spark,aura);root.add(fly);
  const steamU={t:{value:0}},steam=new T.Mesh(new T.PlaneGeometry(.13,.30).translate(0,.15,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:steamU,vertexShader:'varying vec2 q;void main(){q=uv;vec4 c=modelViewMatrix*vec4(0.,position.y,0.,1.);c.x+=position.x;gl_Position=projectionMatrix*c;}',
   fragmentShader:'varying vec2 q;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float y=q.y,x=(q.x-.5)*2.+(n(vec2(y*2.6-t*.22,3.))-.5)*1.5*y;float a=0.;for(int i=0;i<2;i++){float k=float(i);float c=(n(vec2(y*3.4-t*.26+k*9.,k*5.))-.5)*1.1*(.25+y);a+=exp(-pow((x-c+(k-.5)*.30)/(.10+.20*y),2.));}a*=smoothstep(0.,.10,y)*pow(max(0.,1.-y),1.4)*(.35+.65*n(vec2(x*2.,y*4.-t*.35)));gl_FragColor=vec4(vec3(.95,.80,.66),a*.23);}'}));
  steam.position.set(O[0]-.150,TOP+.068,O[2]+.135);steam.renderOrder=3;root.add(steam);
  const halo=F.glow('#ffab5a',.55,world(cx,TOP+.055,cz),.36);root.add(halo);
  root.add(F.shades([[O[0],.014,O[2],.95,.95,.8,1],[O[0]-.150,TOP+.0009,O[2]+.135,.215,.215,.55,1],[O[0]+.225,TOP+.0009,O[2]-.120,.215,.215,.5,1],[O[0]+P[0],TOP+.0009,O[2]+P[2]-.02,.22,.16,.6,0,-.1],[O[0]+cx,TOP+.0009,O[2]+cz,.12,.12,.4,1]]));
  return {root:outer,parts:{body,screen,fly,steam,halo,mat,phone:new T.Matrix4().multiplyMatrices(place(...O),ph),rim:sit.toArray(),top:TOP},footprint:{r:.5,h:1.27},focus:[-.14,.98,.14],
   shots:{object:{eye:[-.46,1.54,1.75],aim:[-.14,.98,.12],fov:38},close:{eye:[-.21,1.36,1.10],aim:[-.11,1.03,.20],fov:36}},
   step(){},cue(){},update(dt,t){mat.uniforms.uTime.value=t;steamU.t.value=t;const k=.80+.20*Math.sin(t*1.05);aura.material.opacity=.68*k;spark.scale.setScalar(.92+.10*k)}}
 }}
})();
