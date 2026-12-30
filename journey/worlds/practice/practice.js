
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,mix,clamp,damp,color}=K,PI=Math.PI;
 const HOURS=[
  {h:0,sky:{zenith:'#33507c',middle:'#8f8bab',horizon:'#e9b78d',ground:'#4e4d5c',glow:'#ff9a6a',glowSize:.62,stars:.10,bands:.62},fog:{color:'#b79a9c',density:.0042},sun:{color:'#ffd9b0',power:0},fill:{color:'#ffb79a',power:.35},air:{sky:'#9fa9cf',ground:'#5b5049',power:1.15},
   zen:[.50,.60,1.02],east:[1.95,1.02,.72],west:[.22,.28,.50],gnd:[.40,.31,.31],wall:[.165,.118,.128],wet:1,lamp:1,street:1,win:1,expo:1.10,paper:.8,hill:['#5b6285','#7d7c98','#a992a0','#cba79f'],bloom:.18,ibl:.62},
  {h:.6,sky:{zenith:'#3f6796',middle:'#a3a4bf',horizon:'#ffc9a0',ground:'#5c5a66',glow:'#ffb35c',glowSize:.72,stars:0,bands:.7},fog:{color:'#cfb0a4',density:.0040},sun:{color:'#ffd9b0',power:0},fill:{color:'#ffcfa0',power:.6},air:{sky:'#b3bcda',ground:'#6b5c50',power:1.35},
   zen:[.66,.76,1.12],east:[2.8,1.55,.84],west:[.30,.34,.50],gnd:[.55,.42,.35],wall:[.215,.16,.15],wet:.9,lamp:.92,street:.85,win:.7,expo:1.06,paper:.85,hill:['#5f6d92','#8a88a2','#c09d9c','#eabd98'],bloom:.18,ibl:.7},
  {h:1,sky:{zenith:'#4a7fb0',middle:'#9fc3da',horizon:'#ffe6c4',ground:'#8d8574',glow:'#fff0c8',glowSize:.5,stars:0,bands:.5},fog:{color:'#e0d4c0',density:.0036},sun:{color:'#ffe6bd',power:5.0},fill:{color:'#dfe8f4',power:.35},air:{sky:'#d3e2ea',ground:'#a3927a',power:1.3},
   zen:[1.10,1.34,1.78],east:[.8,.72,.6],west:[1.0,.94,.86],gnd:[2.2,1.8,1.25],wall:[.62,.56,.47],wet:.0,lamp:0,street:0,win:0,expo:.98,paper:.95,hill:['#7f97a4','#9db1b9','#bccac9','#dad9c8'],bloom:.2,ibl:.6}];
 function hourAt(h){let i=h>.6?1:0;const a=HOURS[i],b=HOURS[i+1],k=clamp((h-a.h)/(b.h-a.h)),m=(x,y)=>typeof x==='number'?mix(x,y,k):Array.isArray(x)?x.map((v,j)=>m(v,y[j])):typeof x==='string'?color(x).lerp(color(y),k):Object.fromEntries(Object.keys(x).map(n=>[n,m(x[n],y[n])]));return m(a,b)}
 const ORDER=['25f','25g','26','26c','26d','parent','lia-two','29'],HOUR={'25f':0,'25g':.2,'26':.35,'26c':.6,'26d':.6,parent:1,'lia-two':1,'29':1};
 window.JourneyWorlds.practice={create(ctx,options={}){
  const P=window.PRACTICE_PLAN,X=window.PracticeMatter(ctx),{U,M,bag,box,lathe,tube,rod,sheet,lump,chair,trestle,page,words,join,rnd,colors:{OAK,DARK,ZINC,BRASS,PAPER,LINEN,LIME,STONE}}=X;
  const root=new T.Group();root.name='practice';
  const ltr=options.direction==='ltr',side=ltr?-1:1;
  const lang=options.lang||'he',say=x=>typeof x==='string'?x:x?.[lang]??x?.he??'';
  const jobs=options.jobs||[],Y=P.yard,H=P.wallH,far=z=>Math.max(0,Y.z0-z)*.085;
  {
   const pos=[],ix=[],nx=24,zs=[];for(let z=9.9;z>-13.01;z-=1.0)zs.push(z);for(let z=-14;z>-62;z-=3)zs.push(z);
   zs.forEach((z,j)=>{for(let i=0;i<=nx;i++){const w=z<-13.2?[-6.5,6.5]:[-10.6,13.6];pos.push(mix(w[0],w[1],i/nx),far(z),z);if(i&&j){const q=j*(nx+1)+i;ix.push(q-nx-2,q-1,q,q-nx-2,q,q-nx-1)}}});
   for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}
   const g=new T.BufferGeometry(),n=pos.length/3;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(new Array(n*3).fill(1),3));g.setAttribute('grain',new T.Float32BufferAttribute(new Array(n*3).fill(0),3));g.setIndex(ix);g.computeVertexNormals();
   if(g.attributes.normal.getY(5)<0){for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}g.setIndex(ix);g.computeVertexNormals()}
   const m=new T.Mesh(g,M.paving);m.receiveShadow=true;m.name='paving';root.add(m)
  }
  const B=bag();
  for(const s of [-1,1]){for(let z=-4.95,i=0;z>-13;i++){const l=.7+rnd()*.35;B.add('stone',box(.2,.15,l-.012,.02),{at:[s*2.72,.045,z-l/2],color:STONE,vary:.1});z-=l}for(let z=-13;z>-46;z-=2)B.add('stone',box(1.1,.16,1.985,.02),{at:[s*3.15,far(z-1)+.05,z-1],turn:[.085,0,0],color:STONE,vary:.08})}
  const coping=(x0,x1,z0,z1,y,w=.46)=>{const along=Math.abs(x1-x0)>Math.abs(z1-z0),l=along?x1-x0:z1-z0,n=Math.max(1,Math.round(Math.abs(l)/.92));for(let i=0;i<n;i++){const k=(i+.5)/n,a=Math.abs(l)/n-.008;B.add('stone',box(along?a:w,.085,along?w:a,.018),{at:[mix(x0,x1,along?k:.5),y+.04,mix(z0,z1,along?.5:k)],turn:[(rnd()-.5)*.01,0,(rnd()-.5)*.012],color:STONE,vary:.1})}};
  const wall=(x0,x1,z0,z1,h,y=-.2,c=LIME)=>B.add('plaster',box(x1-x0,h-y,z1-z0,.03),{at:[(x0+x1)/2,(h+y)/2,(z0+z1)/2],color:c});
  wall(Y.x0-.32,Y.x0,Y.z0-.3,Y.z1+.32,H);coping(Y.x0-.16,Y.x0-.16,Y.z0+.02,Y.z1+.3,H);
  wall(Y.x1,Y.x1+.32,P.open.z,Y.z1+.1,P.rightH);coping(Y.x1+.16,Y.x1+.16,P.open.z-.05,Y.z1,P.rightH);
  wall(Y.x1,Y.x1+.32,Y.z0-.32,P.open.z,P.parapet);coping(Y.x1+.16,Y.x1+.16,Y.z0-.3,P.open.z-.02,P.parapet,.52);
  wall(P.open.x,Y.x1+.3,Y.z0-.32,Y.z0,P.parapet);coping(P.open.x,Y.x1,Y.z0-.16,Y.z0-.16,P.parapet,.52);
  const gw=P.gate.w/2;wall(Y.x0,-gw,Y.z1,Y.z1+.32,H);wall(gw,Y.x1,Y.z1,Y.z1+.32,H);wall(-gw-.02,gw+.02,Y.z1,Y.z1+.32,H,P.gate.h);coping(Y.x0,Y.x1,Y.z1+.16,Y.z1+.16,H);
  for(const s of [-1,1])B.add('stone',box(.2,P.gate.h,.44,.02),{at:[s*(gw+.02),P.gate.h/2,Y.z1+.14],color:STONE});B.add('stone',box(P.gate.w+.5,.24,.46,.02),{at:[0,P.gate.h+.1,Y.z1+.14],color:STONE});
  for(const s of [-1,1])B.add('linen',sheet(18,14,(u,v)=>{const f=Math.sin(u*31+v*1.1)*.045,tie=1-.42*Math.exp(-Math.pow((v-.62)/.16,2));return [s*(gw-.04-u*.42*tie),P.gate.h-.05-v*2.55,Y.z1-.1+f*tie]}),{color:LINEN});
  B.add('metal',rod([-gw,P.gate.h-.05,Y.z1-.1],[gw,P.gate.h-.05,Y.z1-.1],.014),{color:ZINC});
  const SHUT=['#8c9a92','#9aa39a','#7f8f90'];
  function windowAt(m,x,y,w,h,{lit=0,shutters=true,c=SHUT[0]}={}){
   B.add('stone',box(w+.22,.1,.16,.015),{at:[x,y-h/2-.05,.05],color:STONE,vary:.06}).add('stone',box(w+.3,.16,.09,.015),{at:[x,y+h/2+.08,.02],color:STONE,vary:.06});
   for(const s of [-1,1])B.add('wood',box(.05,h,.07,.008),{at:[x+s*(w/2-.02),y,.02],color:'#cfc6b4'});B.add('wood',box(w,.045,.06,.008),{at:[x,y+.12*h,.02],color:'#cfc6b4'}).add('wood',box(.04,h,.06,.008),{at:[x,y,.02],color:'#cfc6b4'}).add('wood',box(w,.05,.07,.008),{at:[x,y+h/2-.02,.02],color:'#cfc6b4'});
   if(lit)B.add('glow',new T.PlaneGeometry(w,h),{at:[x,y,.012],color:'#8e451a',fade:'#ffb468',grain:[12,lit*.95,.02]});else B.add('glass',new T.PlaneGeometry(w,h),{at:[x,y,.012],color:'#26303f'});
   if(shutters)for(const s of [-1,1])B.in([x+s*(w/2+.02),y,.05],s*(.12+rnd()*.35),()=>{B.add('wood',box(w/2,h+.04,.035,.008),{at:[s*w/4,0,0],color:c});for(let i=0;i<9;i++)B.add('wood',new T.BoxGeometry(w/2-.09,.022,.02),{at:[s*w/4,-h/2+.12+i*(h-.2)/8,.024],color:c,vary:.05})})
  }
  function door(m,x,w,h,c='#8a6440'){B.add('stone',box(w+.36,.2,.14,.02),{at:[x,h+.1,.03],color:STONE});for(const s of [-1,1])B.add('stone',box(.17,h,.13,.02),{at:[x+s*(w/2+.085),h/2,.03],color:STONE});planks(x,0,w,h,c,.02)}
  function planks(x,y,w,h,c,z=0){const n=Math.max(4,Math.round(w/.17));for(let i=0;i<n;i++)B.add('wood',box(w/n-.006,h-.02,.045,.007),{at:[x-w/2+(i+.5)*w/n,y+h/2,z],color:c,vary:.07});for(const k of [.16,.84])B.add('wood',box(w-.04,.11,.03,.008),{at:[x,y+h*k,z+.032],color:c})}
  const pipe=(x,h)=>{B.add('metal',rod([x,.05,.09],[x,h,.09],.045,.045,9),{color:ZINC});for(let y=.6;y<h;y+=1.5)B.add('metal',box(.13,.035,.13,.006),{at:[x,y,.07],color:ZINC})};
  const block=(x0,x1,z0,z1,h,y=0,c=LIME)=>{B.add('plaster',box(x1-x0,h+1.2,z1-z0,.04),{at:[(x0+x1)/2,y+h/2-.6,(z0+z1)/2],color:c});for(const [a,b,e,f] of [[x0,x1,z1-.12,z1-.12],[x0+.1,x0+.1,z0,z1],[x1-.1,x1-.1,z0,z1]])coping(a,b,e,f,y+h,.34)};
  block(-10.5,-2.78,-19,-13,5.7,0,'#d8cdbd');block(2.78,8.6,-18.4,-13,5.1,0,'#dbcbb8');
  B.in([0,0,-13],0,()=>{
   windowAt(0,-8.55,3.95,.86,1.3,{});windowAt(0,-6.45,3.95,.86,1.3,{lit:1.5,c:SHUT[0]});windowAt(0,-4.35,3.95,.86,1.3,{});
   windowAt(0,4.3,3.65,.86,1.25,{lit:1.15,c:SHUT[1]});windowAt(0,6.75,3.65,.86,1.25,{c:SHUT[1]});
   door(0,-4.6,1.05,2.2,'#7c5a3c');windowAt(0,-7.4,1.5,1.0,1.1,{c:SHUT[0]});door(0,4.05,1.0,2.15,'#86705a');windowAt(0,6.6,1.5,1.3,1.1,{c:SHUT[1]});pipe(-3.05,5.6);pipe(8.3,5)
  });
  for(const [x,h,s] of [[-10.18,5.6,1],[-2.8,5.6,-1],[2.8,5,1],[8.58,5,-1]])for(let y=0,i=0;y<h-.2;i++){const q=.27+rnd()*.09,l=i%2?.46:.27;B.add('stone',box(l,q-.012,.05,.012),{at:[x+s*l/2,y+q/2,-12.985],color:STONE,vary:.12});y+=q}
  for(const [a,b,y] of [[-9.7,-3.3,2.78],[3.3,8.1,2.62]]){const n=9;for(let i=0;i<n;i++)B.add('stone',box((b-a)/n-.008,.13,.07,.014),{at:[mix(a,b,(i+.5)/n),y,-12.975],color:STONE,vary:.1})}
  B.in([-2.78,0,0],PI/2,()=>{windowAt(0,15.2,2.0,.9,1.25,{c:SHUT[2]});windowAt(0,15.2,4.2,.9,1.25,{lit:.9});windowAt(0,17.6,4.2,.9,1.25,{})});
  B.in([2.78,0,0],-PI/2,()=>{windowAt(0,-15.4,3.8,.9,1.2,{});door(0,-16.6,1,2.2)});
  {let z=-19.2;const L=[0,0];for(let i=0;i<13;i++){const s=i%2?1:-1,k=s>0?1:0,z1=[-18.6,-19.2][1-k]-L[k],d=4.6+rnd()*2.6,h=4.6+rnd()*3.4,x=3.15+rnd()*.7+(s<0?0:.12*i*.35),y=far(z1-d/2)-.3;L[k]+=d+(rnd()<.25?1.1:.05);if(z1<-58)continue;
    const c=['#d6cabb','#dccdbb','#cfc6bd','#d9c7b4'][i%4];block(s>0?x:-x-6,s>0?x+6:-x,z1-d,z1,h,y,c);
    B.in([s*x,y,0],-s*PI/2,()=>{const near=z1>-42,n=d>5.6?2:1;for(let f=0;f<(h>6.4?3:2);f++)for(let q=0;q<n;q++){const a=s*(z1-d*(q+.5)/n);if(f===0&&q===0&&near)door(0,a,1,2.15,['#7c5a3c','#86705a','#6d6a5c'][i%3]);else windowAt(0,a,1.75+f*2.05,.85,1.15,{lit:rnd()<.34?.8+rnd()*.6:0,shutters:near&&rnd()<.75,c:SHUT[i%3]})}});
    B.in([(s>0?x:-x-6)+3,y,z1],0,()=>{if(h>5.2)windowAt(0,-s*1.6,h-1.2,.8,1.1,{lit:rnd()<.3?.9:0,shutters:false})});
    if(rnd()<.5)B.add('soft',new T.CylinderGeometry(.34,.34,1.1,14),{at:[s*(x+1.6),y+h+.75,z1-d/2],turn:[0,rnd()*3,PI/2],color:'#d9d6d0'}).add('metal',box(1.2,.05,1.5,.01),{at:[s*(x+2.6),y+h+.4,z1-d/2],turn:[.5,0,0],color:'#39424e'})}
  }
  const lantern=(x,y,z,lv=13,k=3)=>{B.add('metal',lathe([[0,.2],[.05,.17],[.17,.06],[.175,.03]],10),{at:[x,y,z],color:'#4a4f52'}).add('metal',lathe([[.12,-.30],[.13,-.27],[.05,-.34],[0,-.35]],10),{at:[x,y,z],color:'#4a4f52'});for(let i=0;i<4;i++){const a=i*PI/2+.4;B.add('metal',rod([x+Math.cos(a)*.115,y-.28,z+Math.sin(a)*.115],[x+Math.cos(a)*.16,y+.04,z+Math.sin(a)*.16],.007,.007,4),{color:'#4a4f52'})}B.add('glow',new T.CylinderGeometry(.125,.085,.26,10),{at:[x,y-.12,z],color:'#ffbe74',grain:[lv,k,.04]})};
  const L9=P.lamps[9];lantern(L9[0],L9[1],L9[2]);B.add('metal',tube([[L9[0],L9[1]+.52,-13],[L9[0],L9[1]+.6,-12.75],[L9[0],L9[1]+.42,L9[2]],[L9[0],L9[1]+.18,L9[2]]],.014,14),{color:'#4a4f52'});
  const posts=[[2.35,-20],[-2.4,-29],[2.6,-39],[-2.2,-50]];for(const [x,z] of posts){const y=far(z);B.add('metal',lathe([[.11,0],[.1,.25],[.05,.4],[.036,1.4],[.03,3.3]],10),{at:[x,y,z],color:'#4a4f52'});lantern(x,y+3.65,z)}
  const hills=[];
  [[70,-9,5.2,1],[112,-12,9.6,2],[165,-16,15,3],[230,-20,23,4]].forEach(([r,lo,hi,s])=>{const n=150,pos=[],ix=[];for(let i=0;i<=n;i++){const a=i/n*2*PI,h=lo*.25+(hi-lo*.25)*(.36+.27*Math.sin(a*2+s*2.1)+.2*Math.sin(a*5+s*1.3)+.1*Math.sin(a*11+s*4)+.035*Math.sin(a*29+s)+.02*Math.sin(a*61)),x=Math.cos(a)*r,z=Math.sin(a)*r-4;pos.push(x,-34,z,x,h*(z<-20&&Math.abs(x)<r*.5?1.25:1),z);if(i)ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{top:{value:color(0)},low:{value:color(0)},hi:{value:hi}},vertexShader:'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;uniform vec3 top,low;uniform float hi;void main(){gl_FragColor=vec4(mix(low,top,smoothstep(-hi*.5,hi*.75,y)),1.);}'}));m.frustumCulled=false;m.renderOrder=-10+4-s;m.name='hills';root.add(m);hills.push(m.material.uniforms)});
  {const g=[],ix=[],na=72,rs=[-1.5,.6,3,7,12,19,28,40,56,75],edge=a=>{const c=Math.cos(a),s=Math.sin(a),x=c>0?12.2/c:-12/c,z=s>0?11.6/s:-(s<0?11.4/s:0);return Math.min(Math.abs(c)>.001?x:99,Math.abs(s)>.001?Math.abs(z):99)};
   for(let j=0;j<rs.length;j++)for(let i=0;i<=na;i++){const a=i/na*2*PI,q=edge(a)+rs[j],x=1.5+Math.cos(a)*q,z=-1+Math.sin(a)*q,st=z<-10?clamp((-z-10)/6)*clamp(1-(Math.abs(x)-9)/14):0,down=Math.max(0,rs[j])*.17+1.1*Math.sin(rs[j]*.8+a*3)*clamp(rs[j]/12)*.5;g.push(x,mix(-.5-down,far(z)-.9,st),z);if(i&&j){const k=j*(na+1)+i;ix.push(k-na-2,k-1,k,k-na-2,k,k-na-1)}}
   const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(g,3));m.setIndex(ix);m.computeVertexNormals();B.add('land',m,{color:'#77745f'})}
  const olive=(x,z,y,k)=>{B.add('soft',rod([x,y-.6,z],[x+.1,y+1.1*k,z],.12*k,.07*k,6),{color:'#5b4c3f'});for(let i=0;i<6;i++)B.add('leaf',lump((.55+rnd()*.35)*k,i+x,.42,1),{at:[x+(rnd()-.5)*1.7*k,y+(1.45+rnd()*.9)*k,z+(rnd()-.5)*1.7*k],scale:[1.1,.75,1.1],color:'#6f7a68',vary:.12})};
  for(let i=0;i<17;i++){const a=-1.05+rnd()*2.0,q=27+rnd()*22,x=1.5+Math.cos(a)*q,z=-3+Math.sin(a)*q;olive(x,z,-.6-(q-13)*.17,.9+rnd()*.5)}for(let i=0;i<9;i++){const a=2.3+rnd()*1.7,q=22+rnd()*14;olive(1.5+Math.cos(a)*q,-1+Math.sin(a)*q,-.6-(q-13)*.17,.9+rnd()*.4)}
  const cypress=(x,z,y,h,r=.75)=>{const prof=[[0,0],[.05,.55],[.2,.95],[.34,1],[.58,.8],[.82,.42],[1,.02]],at=t=>{let i=1;while(prof[i][0]<t)i++;const A=prof[i-1],Z=prof[i];return mix(A[1],Z[1],(t-A[0])/(Z[0]-A[0]))},g=lathe(Array.from({length:23},(_,i)=>[Math.max(.02,at(i/22)*r),i/22*h]),22),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),q=p.getY(i),k=1+.12*Math.sin(a*4+q*1.9)+.10*Math.sin(a*7-q*4.1+x)+.08*Math.sin(a*11+q*7.3);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);p.setY(i,q+.12*Math.sin(a*6+q*3))}g.computeVertexNormals();B.add('leaf',g,{at:[x,y,z],color:'#39463c',vary:.12})};
  cypress(15.2,-15.6,-5.5,10.4,.9);cypress(17.3,-14.2,-6,9.2,.8);cypress(20,-2.6,-6,8.8,.85);cypress(-12.6,3,-1,8.8,.95);cypress(-13.4,1.2,-1,7.2,.8);cypress(15.6,6.8,-2,8.6,.9);
  for(let i=0;i<9;i++){const x=19+rnd()*26,z=-22+i*4.6+rnd()*2,h=2.2+rnd()*1.6,y=-3.2-(x-13)*.16;B.add('plaster',box(4+rnd()*3,h+3,4+rnd()*3,.05),{at:[x,y-1.5+h/2,z],turn:[0,rnd()*.7,0],color:'#cdbfb2',vary:.07});if(rnd()<.7)B.add('glow',new T.PlaneGeometry(.55,.7),{at:[x-2.6-rnd(),y+h*.5-.5,z],turn:[0,-PI/2,0],color:'#ffb566',grain:[12,1.6,.02]})}
  for(const a of P.awnings)B.in([a.x,0,a.z],a.yaw,()=>{
   const w=a.w/2-.06,d=a.d/2-.06,top=(u,v)=>{const x=(u-.5)*a.w,sag=Math.sin(u*PI)*.13*(.35+.65*Math.sin(v*PI))+.03*Math.sin(u*PI*6)*v;return [x,mix(a.y0,a.y1,v)-sag,(v-.5)*a.d]};
   B.add('linen',sheet(30,12,top),{color:LINEN});
   const out=Math.sign(a.x);
   B.add('linen',sheet(64,14,(u,v)=>{const x=out*mix(w-.03,-.05,u),f=(Math.sin(u*40+Math.sin(v*2.2))*.05+Math.sin(u*17+1)*.03)*(.35+.65*v),tie=0;return [x+tie,mix(a.y0-.03,.62+.05*Math.sin(u*9),v),-d+.05+f+.05*Math.sin(v*PI)]}),{color:'#dccbb0'});
   B.add('linen',sheet(16,18,(u,v)=>{const k=1-.62*Math.exp(-Math.pow((v-.6)/.2,2)),x=-out*(w-.05-u*.46*k);return [x,mix(a.y0-.03,.5,v),-d+.05+Math.sin(u*26+v)*.05*k]}),{color:'#dccbb0'});
   const edge=u=>top(u,1);B.add('linen',sheet(60,3,(u,v)=>{const e=edge(u),s=Math.abs(Math.sin(u*PI*9));return [e[0],e[1]-v*(.10+.13*s),e[2]+.012*Math.sin(u*40)*v]}),{color:'#dccdb4'});
   for(const s of [0,1])B.add('linen',sheet(20,2,(u,v)=>{const e=top(s,u);return [e[0],e[1]-v*.13,e[2]]}),{color:'#dccdb4'});
   for(const [x,z,y] of [[-w,-d,a.y0],[w,-d,a.y0],[-w,d,a.y1],[w,d,a.y1]]){B.add('wood',rod([x,0,z],[x,y+.12,z],.034,.028,9),{color:DARK}).add('stone',lathe([[0,.13],[.09,.12],[.13,.05],[.14,0]],12),{at:[x,0,z],color:STONE}).add('metal',lathe([[0,.05],[.018,.03],[.02,0]],8),{at:[x,y+.12,z],color:BRASS})}
   B.add('wood',rod([-w,a.y0+.02,-d],[w,a.y0+.02,-d],.02),{color:DARK});B.add('wood',rod([-w,a.y1+.02,d],[w,a.y1+.02,d],.02),{color:DARK});
   for(const s of [out])B.add('soft',tube([[s*w,a.y1+.06,d],[s*(w+.32),1.2,d+.42],[s*(w+.55),.05,d+.72]],.007,6,5,0),{color:'#b9a27c'}).add('stone',lump(.11,s+3,.2,1),{at:[s*(w+.55),.05,d+.72],color:STONE})
  });
  const W=P.desk.w,Dp=P.desk.d,Hh=P.desk.h,things=[bag(),bag()];
  const seat=i=>side>0?i:5-i;
  P.desks.forEach((d,i)=>B.in([d.x,0,d.z],d.yaw,()=>{
   for(let k=0;k<4;k++)B.add('wood',box(W,.038,Dp/4-.004,.007),{at:[0,Hh-.019,-Dp/2+(k+.5)*Dp/4],color:OAK,vary:.07});
   for(const x of [-1,1])for(const z of [-1,1])B.add('wood',rod([x*(W/2-.075),0,z*(Dp/2-.07)],[x*(W/2-.085),Hh-.04,z*(Dp/2-.075)],.02,.034,4),{color:DARK});
   for(const x of [-1,1])B.add('wood',box(.035,.11,Dp-.16,.006),{at:[x*(W/2-.08),Hh-.095,0],color:DARK});B.add('wood',box(W-.16,.11,.03,.006),{at:[0,Hh-.095,-Dp/2+.075],color:DARK});
   B.add('wood',box(W-.1,.40,.036,.008),{at:[0,Hh-.245,Dp/2-.06],color:'#9a6b40'});B.add('wood',box(W-.1,.018,.05,.005),{at:[0,Hh-.455,Dp/2-.06],color:DARK});
   B.add('wood',lathe([[0,.45],[.15,.452],[.172,.44],[.17,.42],[0,.415]],22),{at:[.05,0,-.85],color:OAK});for(let q=0;q<3;q++){const a=q*2.094+.5;B.add('wood',rod([.05+Math.cos(a)*.2,0,-.85+Math.sin(a)*.2],[.05+Math.cos(a)*.1,.425,-.85+Math.sin(a)*.1],.013,.017,7),{color:DARK})}
   const x=-.62;B.add('metal',lathe([[0,.026],[.075,.022],[.088,.008],[.09,0]],20),{at:[x,Hh,-.2],color:ZINC}).add('metal',tube([[x,Hh+.02,-.2],[x,Hh+.28,-.21],[x+.03,Hh+.42,-.15],[-.47,Hh+.447,-.02]],.0085,16),{color:ZINC}).add('metal',lump(.018,1,0,1),{at:[x,Hh+.28,-.21],color:BRASS});
   B.in([-.44,Hh+.4,.02],0,()=>{B.add('metal',lathe([[.02,.085],[.034,.07],[.05,.05],[.105,-.005],[.135,-.05],[.14,-.062]],24),{color:'#7d8a86'}).add('metal',lathe([[.136,-.06],[.1,-.012],[.046,.04],[0,.05]],24),{color:'#e8dcc0'}).add('glow',new T.SphereGeometry(.042,12,8),{at:[0,-.035,0],color:'#ffca86',grain:[i,9,.02]}).add('glow',new T.CircleGeometry(.125,20),{at:[0,-.045,0],turn:[PI/2,0,0],color:'#ffb868',grain:[i,1.6,.01]})},.18)
  }));
  const KIND={
   record(b){for(const s of [-1,1])b.add('soft',sheet(8,2,(u,v)=>[s*u*.235,.006+.018*Math.sin(Math.min(1,u*1.15)*PI),(v-.5)*.33*s]),{at:[.12,Hh,.1],turn:[0,-.1,0],color:PAPER});b.add('soft',box(.50,.008,.35,.003),{at:[.12,Hh+.002,.1],turn:[0,-.1,0],color:'#6d3a30'});
    const r=K.chance(5);for(let i=0;i<17;i++){const x=(i<9?-.13:.12)+(r()-.5)*.13;b.add('soft',box(.035+r()*.045,.0015,.0032,.0005),{at:[.12+x,Hh+.0265,.1+(r()-.5)*.24],turn:[0,(r()-.5)*.9,0],color:'#565660'})}
    b.add('wood',rod([.38,Hh+.012,-.05],[.5,Hh+.012,.12],.0055,.0055,6),{color:'#c98a3a'});page(b,.21,.3,[.52,Hh+.004,-.18],[0,.3,0]);page(b,.21,.3,[.5,Hh+.008,-.17],[0,.12,0])},
   rights(b){b.in([.1,Hh,-.04],.08,()=>{b.add('wood',box(.40,.025,.05,.006),{at:[0,.06,.09],color:DARK});for(const s of [-1,1])b.add('wood',rod([s*.15,0,.12],[s*.15,.45,-.12],.011,.011,6),{color:DARK}).add('wood',rod([s*.15,0,-.24],[s*.15,.40,-.09],.009,.009,6),{color:DARK});b.add('soft',box(.37,.50,.004,.001),{at:[0,.30,.015],turn:[-.46,0,0],color:'#f3ead8'})});
    b.in([.47,Hh+.012,.2],.6,()=>{b.add('metal',new T.TorusGeometry(.07,.008,8,28),{turn:[PI/2,0,0],color:BRASS}).add('glass',new T.CylinderGeometry(.066,.066,.006,24),{color:'#9fb4bd'}).add('wood',rod([.075,0,0],[.21,0,0],.0095,.012,8),{color:DARK})})},
   meet(b){b.in([.12,Hh,-.06],-.06,()=>{b.add('wood',box(.62,.45,.024,.007),{at:[0,.27,0],turn:[-.12,0,0],color:'#d9c6a2'});for(const s of [-1,1])b.add('wood',box(.03,.05,.2,.006),{at:[s*.24,.025,-.02],color:DARK});const r=K.chance(8);
     for(let i=0;i<7;i++)for(let j=0;j<4;j++){const at=[(i-3)*.078,.13+j*.085,.032+.0-(.13+j*.085-.27)*.12];b.add('soft',box(.066,.072,.002,.001),{at:[at[0],at[1],at[2]-.012],turn:[-.12,0,0],color:'#efe4cd',vary:.03});if(r()<.42)b.add('wood',new T.CylinderGeometry(.012,.0135,.04,9),{at,turn:[PI/2-.12,0,0],color:['#b9702f','#7d8f7c','#a14f3d'][Math.floor(r()*3)]})}});
    for(let i=0;i<4;i++)b.add('wood',new T.CylinderGeometry(.012,.0135,.04,9),{at:[.5+i*.035,Hh+.013,.17-(i%2)*.04],turn:[PI/2,0,i*1.3],color:['#b9702f','#7d8f7c','#a14f3d'][i%3]})},
   tongue(b){page(b,.24,.33,[.1,Hh+.004,-.05],[0,.05,0],'#f3ead8');const r=K.chance(4);for(let i=0;i<8;i++)b.add('soft',box(.16-(i%3)*.03,.001,.006,.0004),{at:[.1+(i%3)*.012,Hh+.0065,-.16+i*.031],turn:[0,.05,0],color:'#8d8678'});
    [['#a5523d',9],['#5f7f86',15],['#c19a4b',5]].forEach(([c,q],n)=>b.add('linen',sheet(26,3,(u,v)=>{const l=u*.92,x=.24+(n-1)*.02+Math.min(l,.44)+.02*Math.sin(u*q*.6),y=Hh+.006+.012*n+(l<.4?.012*Math.abs(Math.sin(u*q)):0)-(l>.47?(l-.47):0)+(l>.4&&l<=.47?-.0:0);return [Math.min(x,.765+.01*Math.sin(l*20)),y,-.14+n*.12+(v-.5)*.062+.018*Math.sin(u*4+n)]}),{color:c}))},
   letter(b){b.in([.08,Hh,-.02],.1,()=>{for(const s of [-1,1])b.add('soft',box(.19,.27,.003,.001),{at:[s*.088,.135,0],turn:[0,-s*.38,0],color:'#f3ead8'});for(let i=0;i<7;i++)b.add('soft',box(.11-(i%3)*.02,.005,.001,.0004),{at:[.09,.215-i*.026,.0045],turn:[0,-.38,0],color:'#8d8678'})});
    b.in([.47,Hh+.004,.12],-.3,()=>{b.add('soft',box(.24,.004,.15,.001),{color:'#d8c39c'});for(const s of [-1,1])b.add('soft',box(.135,.0015,.004,.0004),{at:[s*.056,.003,-.022],turn:[0,s*.52,0],color:'#a98f64'})});b.add('metal',rod([.3,Hh+.01,.22],[.44,Hh+.012,.28],.006,.004,7),{color:'#39424e'})},
   visit(b){page(b,.2,.31,[.06,Hh+.004,.06],[0,-.12,0],'#f3ead8');for(let i=0;i<6;i++)b.add('soft',box(.02,.0015,.02,.0004),{at:[.13,Hh+.0065,-.04+i*.042],turn:[0,-.12,0],color:'#8d8678'}).add('soft',box(.1-(i%2)*.025,.0012,.005,.0004),{at:[.05,Hh+.0065,-.045+i*.042],turn:[0,-.12,0],color:'#8d8678'});
    b.in([.36,Hh+.006,.12],.5,()=>b.add('metal',new T.TorusGeometry(.026,.006,7,18),{turn:[PI/2,0,0],color:BRASS}).add('metal',rod([.026,0,0],[.12,0,0],.0055,.0055,7),{color:BRASS}).add('metal',box(.012,.006,.03,.002),{at:[.108,0,.016],color:BRASS}).add('metal',box(.01,.006,.022,.002),{at:[.09,0,.012],color:BRASS}));
    b.in([.83,0,.24],.2,()=>{b.add('linen',lathe([[.012,.12],[.045,.35],[.058,.62],[.03,.78]],12),{turn:[0,0,-.02],color:'#4b5a68'}).add('wood',rod([0,.02,0],[0,.9,0],.008),{color:DARK}).add('wood',tube([[0,.9,0],[.0,.965,0],[.035,.99,0],[.07,.96,0],[.07,.925,0]],.0105,14),{color:OAK})},.1,-.16)}
  };
  jobs.forEach((j,i)=>{const p=P.desks[seat(i)],b=things[Math.abs(seat(i)-2.5)<1?1:0];b.in([p.x,0,p.z],p.yaw,()=>(KIND[j.kind]||KIND.record)(b))});
  const thingRoots=things.map((b,i)=>{const g=b.done('things '+i);root.add(g);return g});
  {const w=words(jobs.map(j=>say(j.word)),{size:[1024,1152],px:120,rtl:!ltr,ink:'#2a190d'}),m=new T.Matrix4(),q=[],f=new T.Matrix4();
   jobs.forEach((j,i)=>{const p=P.desks[seat(i)];m.makeRotationY(p.yaw).setPosition(p.x,0,p.z);q.push(w.plane(i,1.3,1.3*192/1024,f.makeTranslation(0,Hh-.243,Dp/2-.0405).premultiply(m)))});if(q.length){const d=join(q,w.material);d.name='words of the desks';root.add(d)}}
  const markers=new T.Group();markers.name='small lamps';markers.visible=false;root.add(markers);
  {const b=bag();P.desks.forEach((d,i)=>b.in([d.x,Hh,d.z],d.yaw,()=>b.add('metal',lathe([[0,.018],[.04,.016],[.045,0]],16),{at:[.62,0,.26],color:BRASS}).add('glass',lathe([[.028,.02],[.04,.045],[.04,.09],[.02,.12],[0,.123]],16),{at:[.62,0,.26],color:'#53605e'}).add('glow',new T.SphereGeometry(.024,10,8),{at:[.62,.065,.26],color:'#ffffff',grain:[15+i,3,0]})));markers.add(b.done('small lamps'))}
  const doorIn=(x,z,yaw,{w=.95,h=2.12,c='#8a6440',open=0,y=0,b=B}={})=>b.in([x,y,z],yaw,()=>{
   b.add('stone',box(w+.42,.2,.16,.02),{at:[0,h+.1,.02],color:STONE}).add('stone',box(w+.3,.07,.34,.015),{at:[0,.0,.1],color:STONE});for(const s of [-1,1])b.add('stone',box(.19,h,.15,.02),{at:[s*(w/2+.095),h/2,.02],color:STONE});
   b.add('glass',new T.PlaneGeometry(w,h),{at:[0,h/2,.004],color:'#0e0f14'});
   b.in([-w/2,0,.03],-open,()=>{const n=5;for(let i=0;i<n;i++)b.add('wood',box(w/n-.005,h-.02,.042,.006),{at:[(i+.5)*w/n,h/2,.02],color:c,vary:.08});for(const k of [.15,.52,.86])b.add('wood',box(w-.03,.1,.03,.008),{at:[w/2,h*k,.054],color:c});b.add('metal',lump(.024,2,.04,1),{at:[w-.09,h*.47,.078],color:BRASS});for(const k of [.15,.86])b.add('metal',box(.3,.035,.008,.003),{at:[.16,h*k,.072],color:'#4a4f52'})})});
  if(jobs.some(j=>j.kind==='visit'))doorIn(Y.x0,-1.45,PI/2,{open:.32});
  const [lx,ly,lz]=P.crossing.light,pole=P.crossing.pole;
  for(const s of [-1,1])B.add('stone',lathe([[.2,0],[.2,.22],[.15,.3],[.12,.34]],16),{at:[s*pole,0,lz],color:STONE}).add('metal',rod([s*pole,.3,lz],[s*pole,4.6,lz],.055,.042,12),{color:'#5b6468'}).add('metal',lathe([[.06,0],[.062,.05],[.0,.1]],12),{at:[s*pole,4.6,lz],color:'#5b6468'});
  for(const [y,sag] of [[4.42,.22],[4.14,.09]])B.add('metal',tube([[-pole,y,lz],[-pole/2,y-sag*.72,lz],[0,y-sag,lz],[pole/2,y-sag*.72,lz],[pole,y,lz]],.009,24,6),{color:'#4a4f52'});
  const light=new T.Group();light.name='traffic light';light.position.set(lx,ly,lz);root.add(light);
  {const b=bag(),g='#2d3335';b.add('metal',box(1.52,.52,.24,.07),{color:g}).add('metal',box(1.60,.60,.03,.012),{at:[0,0,-.06],color:'#23282a'});for(const s of [-1,1])b.add('metal',rod([s*.5,.24,0],[s*.5,.56,0],.012,.012,7),{color:'#4a4f52'});
   ['#4fd07a','#ffc23d','#ff5340'].forEach((c,i)=>{const x=(1-i)*.46*side;b.add('metal',new T.CylinderGeometry(.208,.208,.2,30,1,true,PI*.42,PI*1.16),{at:[x,.004,.2],turn:[PI/2,0,0],color:g}).add('metal',new T.TorusGeometry(.195,.014,8,30),{at:[x,0,.122],color:g});
    b.add('glass',lathe([[0,.05],[.08,.042],[.15,.02],[.185,0]],28),{at:[x,0,.115],turn:[PI/2,0,0],color:['#131a17','#1b1812','#1b1312'][i]}).add('glow',lathe([[0,.053],[.08,.045],[.15,.023],[.185,.003]],28),{at:[x,0,.115],turn:[PI/2,0,0],color:c,grain:[6+i,2.6,0]})});
   const m=b.done('traffic light');light.add(m)}
  const lens=light.getObjectByName('traffic light glow');lens.visible=false;
  const rail=new T.Group();rail.name='rail';rail.position.set(-2.42,0,-8.3);root.add(rail);
  {const q=bag();q.add('wood',box(.14,1.0,.14,.015),{at:[0,.5,0],color:DARK}).add('metal',box(.16,.05,.16,.01),{at:[0,1.02,0],color:ZINC});rail.add(q.done('rail post'));rail.visible=false;
   const b=bag();b.add('wood',box(3.6,.09,.06,.012),{at:[1.65,0,.1],color:OAK});for(let i=0;i<4;i++)b.add('soft',box(.3,.092,.062,.008),{at:[.55+i*.9,0,.1],color:'#b5503f'});b.add('metal',lump(.1,3,.02,2),{at:[-.2,0,.1],color:ZINC});const arm=b.done('rail');arm.position.y=.86;arm.rotation.z=1.5;rail.add(arm);rail.arm=arm}
  {const {z,x0,x1,w}=P.path;let x=x0;while(x<x1){const l=.62+rnd()*.42;for(const [k,q] of [[-.25+(rnd()-.5)*.08,.5],[.25+(rnd()-.5)*.08,.5]])B.add('stone',box(l-.018,.09,w*q-.014,.018),{at:[x+l/2,.0+(rnd()-.5)*.008,z+k*w],turn:[(rnd()-.5)*.008,(rnd()-.5)*.012,(rnd()-.5)*.008],color:'#cfc1a6',vary:.1});x+=l}
   doorIn(Y.x0,P.path.door[1],PI/2,{w:1.02,h:2.2,c:'#7c5a3c'});
   P.path.stops.forEach((q,i)=>{B.add('wood',box(1.25,.04,.62,.008),{at:[q-.55,.74,z-1.42],color:OAK,vary:.05});for(const a of [-1,1])for(const e of [-1,1])B.add('wood',rod([q-.55+a*.56,0,z-1.42+e*.25],[q-.55+a*.54,.72,z-1.42+e*.23],.017,.026,4),{color:DARK});B.add('wood',box(1.1,.08,.5,.006),{at:[q-.55,.68,z-1.42],color:DARK});
    chair(B,[q+.62,0,z-1.3],-.35);B.in([q-.55,0,z+.98],.0,()=>B.add('stone',box(.52,.40,.2,.03),{at:[0,.17,0],turn:[-.1,0,0],color:'#c9baa0',vary:.05}))})}
  const letters=words(options.letters||['C','A','S','E'],{size:[512,512],cols:2,rows:2,px:210,rtl:false,ink:'#4a3a2b',font:'700 {}px "Frank Ruhl Libre","David","Times New Roman",serif'});
  const letterMesh=(()=>{const f=new T.Matrix4(),e=new T.Matrix4();return join(P.path.stops.map((q,i)=>letters.plane(i,.36,.36,f.makeTranslation(q-.55,.18,P.path.z+.98).multiply(e.makeRotationX(-.1)).multiply(new T.Matrix4().makeTranslation(0,0,.1015)))),letters.material)})();letterMesh.name='letters';letterMesh.visible=false;root.add(letterMesh);
  for(const [i,yaw] of [[10,PI/2],[11,-PI/2]]){const l=P.lamps[i],wx=i===10?Y.x0:Y.x1,s=i===10?1:-1;B.add('metal',tube([[wx,l[1]+.34,l[2]],[wx+s*.2,l[1]+.42,l[2]],[l[0],l[1]+.2,l[2]]],.013,12),{color:'#4a4f52'});lantern(l[0],l[1],l[2],14,3)}
  const table=new T.Group();table.name='table';table.visible=false;root.add(table);
  {const b=bag(),t=P.table;b.in([t.x,0,t.z],PI/2,()=>{for(let k=0;k<5;k++)b.add('wood',box(t.w,.05,t.d/5-.004,.009),{at:[0,.735,-t.d/2+(k+.5)*t.d/5],color:'#9c6e45',vary:.1});for(const x of [-1,1])for(const z of [-1,1])b.add('wood',lathe([[.028,0],[.034,.06],[.024,.12],[.04,.42],[.03,.52],[.045,.58],[.045,.71]],12),{at:[x*(t.w/2-.1),0,z*(t.d/2-.09)],color:DARK});b.add('wood',box(t.w-.2,.1,.03,.008),{at:[0,.665,t.d/2-.09],color:DARK}).add('wood',box(t.w-.2,.1,.03,.008),{at:[0,.665,-t.d/2+.09],color:DARK});for(const s of [-1,1])b.add('wood',box(.03,.1,t.d-.2,.008),{at:[s*(t.w/2-.1),.665,0],color:DARK})});
   chair(b,[t.x-.35,0,t.z+1.18],PI-.25);chair(b,[t.x+.25,0,t.z-1.2],-.12);table.add(b.done('table'))}
  const doors=new T.Group();doors.name='two doors';doors.visible=false;root.add(doors);{const b=bag();P.live.doors.forEach((z,i)=>doorIn(Y.x1,z,-PI/2,{b,c:['#7f8f90','#9a6b40'][i],w:.92}));doors.add(b.done('two doors'))}
  const closed={};const stop=(name,fn)=>{const b=bag();fn(b);const g=b.done('closed '+name);g.name='closed '+name;root.add(g);closed[name]=g};
  {const h=P.hatch;B.add('plaster',box(h.w,h.h+.2,.27,.03),{at:[h.x,h.h/2-.1,h.z-.29],color:LIME});coping(h.x-h.w/2-.04,h.x+h.w/2+.04,h.z-.29,h.z-.29,h.h,.42);
   B.in([h.x,0,h.z-.155],0,()=>B.add('wood',box(1.7,.06,.44,.012),{at:[0,1.02,.17],color:OAK}).add('stone',box(1.1,.12,.1,.015),{at:[0,1.92,.02],color:STONE}));for(const s of [-1,1])B.in([h.x+s*.6,0,h.z-.155],0,()=>B.add('wood',tube([[0,.7,.02],[0,.78,.16],[0,.98,.3]],.018,8,6),{color:DARK}));
   stop('hatch',b=>b.in([h.x,0,h.z-.14],0,()=>{for(let i=0;i<9;i++)b.add('wood',box(.88,.078,.03,.008),{at:[0,1.11+i*.082,.0],turn:[.16,0,0],color:'#8f8268',vary:.06});for(const s of [-1,1])b.add('wood',box(.05,.82,.07,.008),{at:[s*.46,1.45,.01],color:DARK})}))}
  {const z=8.9;for(const x of [-10.02,-1.62]){B.add('metal',new T.TorusGeometry(.06,.011,8,22),{at:[x<-5?Y.x0+.07:x,2.18,x<-5?z:Y.z1-.07],turn:[0,x<-5?PI/2:0,0],color:'#4a4f52'})}
   stop('line',b=>{b.add('soft',tube([[-10.1,2.16,z],[-8,2.03,z],[-5.8,1.97,z],[-3.6,2.03,z],[-1.62,2.16,Y.z1-.1]],.011,40,6),{color:'#b9a27c'});b.in([-7.9,0,8.65],.2,()=>{for(let i=0;i<7;i++)b.add('wood',new T.TorusGeometry(1,.052,6,28),{at:[0,.05+i*.055,0],turn:[PI/2,0,0],scale:[.36+i*.012,.25+i*.01,.55],color:'#a98a5c',vary:.08});b.add('linen',sheet(28,7,(u,v)=>{const a=u*PI*2,q=v*1.1,e=Math.max(0,q-.92);return [Math.cos(a)*q*.45,.435+.05*(1-q*q)-e*.42+.012*Math.sin(a*7)*q,Math.sin(a)*q*.33]}),{color:LINEN})})})}
  stop('ajar',b=>doorIn(Y.x0,2.4,PI/2,{b,w:.95,h:1.95,c:'#8a6440'}));
  stop('hoops',b=>b.in([-9.1,0,-4.5],PI/2,()=>{trestle(b,0,0,0,.70,.95);b.add('wood',box(1.1,.035,.5,.008),{at:[0,.715,0],color:OAK});b.add('wood',box(.42,.17,.28,.012),{at:[-.12,.82,0],color:'#8f6a45'}).add('wood',box(.44,.035,.30,.01),{at:[-.12,.92,0],color:'#9d774f'}).add('metal',tube([[-.2,.935,0],[-.18,.975,0],[-.06,.975,0],[-.04,.935,0]],.006,10,6),{color:BRASS})}));
  stop('gutter',b=>{b.in([-7.5,0,-6.7],0,()=>{const half=new T.CylinderGeometry(.085,.085,3.8,14,1,true,PI/2,PI);b.add('metal',half,{at:[0,.83,-.05],turn:[0,0,PI/2-.012],color:ZINC}).add('metal',new T.CylinderGeometry(.08,.08,3.8,14,1,true,PI/2,PI),{at:[0,.833,-.05],turn:[0,0,PI/2-.012],scale:[-1,1,1],color:'#7d8a86'});trestle(b,1.35,-.05,0,.76,.34);trestle(b,-.2,-.05,0,.74,.34);
    b.in([-1.45,0,.2],0,()=>{b.add('wood',box(1.15,.035,.6,.008),{at:[0,.44,.1],color:OAK});for(const x of [-1,1])for(const z of [-1,1])b.add('wood',rod([x*.5,0,.1+z*.24],[x*.48,.43,.1+z*.22],.014,.02,5),{color:DARK});for(let i=0;i<5;i++)b.add('soft',lathe([[.105,0],[.108,.012],[.09,.05],[.055,.075],[.03,.078],[.03,.088],[0,.088]],20),{at:[-.42+i*.21,.458,.08+(i%2)*.14],color:'#ece7dc'})})})});
  stop('type-table',b=>b.in([5.5,0,-6.7],0,()=>{trestle(b,-.55,0,PI/2,.7,.7);trestle(b,.55,0,PI/2,.7,.7);b.add('linen',sheet(30,20,(u,v)=>{const x=(u-.5)*2,z=(v-.5)*2,e=Math.max(Math.abs(x)*1.0,Math.abs(z)),d=clamp((e-.82)/.18),f=.02*Math.sin(u*31+v*8)*d;return [x*(1-.08*d)*.98+f,.745+.05*Math.exp(-(x*x*3+z*z*4))-d*.24-(d>0?.015*Math.sin(u*25)*Math.sin(v*21):0),z*(1-.09*d)*.52+f]}),{color:'#7d8279'});b.add('wood',box(.62,.3,.5,.01),{at:[1.35,.16,.15],color:'#8f8268'}).add('wood',box(.66,.03,.54,.008),{at:[1.35,.325,.15],color:'#9a8c70'})}));
  B.add('stone',box(.62,.42,3.1,.03),{at:[12.89,.21,8.05],color:STONE}).add('stone',box(1.85,.42,.62,.03),{at:[11.66,.21,9.29],color:STONE}).add('stone',box(.68,.06,3.14,.015),{at:[12.87,.44,8.03],color:'#c9baa0'}).add('stone',box(1.88,.06,.68,.015),{at:[11.62,.44,9.27],color:'#c9baa0'});
  stop('corner',b=>{for(const [x,z,y] of [[12.86,7.75,.1],[11.75,9.26,1.5]])b.add('linen',new T.SphereGeometry(.24,18,10),{at:[x,.53,z],turn:[0,y,0],scale:[1,.3,.95],color:'#c8b89c'});b.in([12.1,0,8.5],0,()=>{b.add('metal',tube([[1.1,2.72,1.05],[.8,2.85,.76],[.3,2.72,.28],[0,2.45,0]],.011,14),{color:'#4a4f52'}).add('metal',lathe([[.02,.13],[.05,.11],[.2,.02],[.23,-.02]],24),{at:[0,2.32,0],color:ZINC}).add('glass',new T.SphereGeometry(.055,12,8),{at:[0,2.29,0],color:'#8a8f90'})})});
  stop('coat',b=>b.in([8,0,Y.z1],PI,()=>b.add('wood',box(.5,.12,.03,.01),{at:[0,1.86,.015],color:DARK}).add('metal',tube([[0,1.88,.03],[0,1.85,.09],[0,1.80,.095],[0,1.785,.07]],.009,10),{color:BRASS})));
  stop('sand',b=>b.in([12.35,0,3.55],-PI/2,()=>{trestle(b,-.42,0,PI/2,.6,.5);trestle(b,.42,0,PI/2,.6,.5);b.add('wood',box(1.22,.12,.82,.015),{at:[0,.67,0],color:OAK});for(let i=0;i<5;i++)b.add('wood',box(1.26,.024,.17,.006),{at:[0,.745,-.345+i*.1725],color:'#8f8268',vary:.07});b.add('wood',box(.06,.03,.7,.006),{at:[.4,.77,0],color:DARK}).add('wood',box(.06,.03,.7,.006),{at:[-.4,.77,0],color:DARK})}));
  root.add(B.done('yard'));
  const halo=(list,size,c)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(list.flat(),3));const m=new T.PointsMaterial({map:K.soft(),size,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});const p=new T.Points(g,m);p.frustumCulled=false;p.renderOrder=6;root.add(p);return m};
  const haloDesk=halo(P.lamps.slice(0,6).map(l=>[l[0],l[1]-.02,l[2]]),1.5,'#ffb060'),haloStreet=halo([P.lamps[9],P.lamps[10],P.lamps[11]].map(l=>[l[0],l[1]-.1,l[2]]).concat(posts.map(([x,z])=>[x,far(z)+3.55,z])),3.2,'#ffb060');
  const now={hour:0},want={hour:0,level:new Array(12).fill(0)},lit=new Array(12).fill(0);let sent=-1,since=0;
  const LAMP=color('#ff9f4c'),LV=[6.4,6.4,6.4,6.4,6.4,6.4,9,9,9,8.5,7,7],TL=['#3fdc78','#ffb52e','#ff4632'].map(color);
  function paint(){
   const e=hourAt(now.hour),set=(u,a)=>u.value.setRGB(...a);set(U.uZen,e.zen.map(v=>v*1.55));set(U.uEast,e.east.map(v=>v*1.55));set(U.uWest,e.west.map(v=>v*1.55));set(U.uGnd,e.gnd.map(v=>v*1.0));set(U.uWall,e.wall);U.uWet.value=e.wet;
   P.lamps.forEach((_,i)=>{const k=i>5&&i<9?lit[i]:lit[i]*(i<6||i>9?e.lamp:e.street);U.uLC.value[i].copy(i>5&&i<9?TL[i-6]:LAMP).multiplyScalar(LV[i]*k);U.uLv.value[i]=k});
   U.uLv.value[12]=e.win;U.uLv.value[13]=e.street*lit[9];U.uLv.value[14]=e.lamp*lit[10];lens.visible=lit[6]+lit[7]+lit[8]>.01;
   haloDesk.opacity=.34*e.lamp*lit[0];haloStreet.opacity=.42*e.street;
   const low=e.fog.color;U.uHaze.value.copy(low);hills.forEach((h,i)=>{h.top.value.copy(e.hill[i]);h.low.value.copy(low)});
   return e
  }
  const hex=c=>'#'+c.getHexString();
  function envOf(e){return {sky:{...Object.fromEntries(Object.entries(e.sky).map(([k,v])=>[k,v.isColor?hex(v):v])),glowDir:[.955,.055,-.29]},fog:{color:hex(e.fog.color),density:e.fog.density},sun:{dir:[.26,.70,.62],color:hex(e.sun.color),power:e.sun.power},fill:{dir:[.93,.35,-.2],color:hex(e.fill.color),power:e.fill.power},air:{sky:hex(e.air.sky),ground:hex(e.air.ground),power:e.air.power},lamps:[],spot:{power:0},paper:e.paper,ibl:e.ibl,exposure:e.expo,bloom:e.bloom,threshold:1.7,film:0,shadow:{at:[1.5,0,-1.7],r:15.5},grade:{contrast:1.1,saturation:1.06,vignette:.2}}}
  function scene({id,step,jump}){
   const n=id===null?-1:ORDER.indexOf(id);want.hour=id===null?0:HOUR[id]??options.stock?.hour??.35;
   const on=want.hour<.99;want.level=P.lamps.map((_,i)=>i>5&&i<9?0:on?1:0);
   thingRoots[1].visible=id!=='25g';
   letterMesh.visible=n>=3;table.visible=n>=4;doors.visible=n>=5;markers.visible=false;
   parts.now={id,step};
   if(jump){now.hour=want.hour;lit.splice(0,12,...want.level);sent=now.hour;ctx.light(envOf(paint()))}
  }
  const parts={lib:X,plan:P,things:thingRoots,desks:P.desks,seat,side,say,jobs,light,lens,rail,table,doors,letters:letterMesh,markers,closed,lit,want,flow:U.uFlow,now:{id:null,step:0}};
  want.level=P.lamps.map((_,i)=>i>5&&i<9?0:1);lit.splice(0,12,...want.level);const env0=envOf(paint());sent=0;
  function rest({at,yaw,width,fill=.72,right=.045,top=.05,fov=32,turn=.03,left=false,eyeY}){
   const wide=width/fill,d=wide/(2*Math.tan(fov/2*PI/180)*16/9),n=[Math.sin(yaw),0,Math.cos(yaw)],u=[Math.cos(yaw),0,-Math.sin(yaw)],h=width*9/16,tall=wide*9/16;
   const sx=(left?1:-1)*(wide/2-width/2-right*wide),sy=-(tall/2-h/2-top*tall),aim=[0,1,2].map(i=>at[i]+u[i]*sx+(i===1?sy:0)),eye=aim.map((v,i)=>v+n[i]*d*Math.cos(turn)-u[i]*d*Math.sin(turn)+(i===1?.012*d:0));
   if(eyeY){
    const p=Math.atan((at[1]+h/2-eyeY)/d)+(top-.5)*fov*PI/180;eye[1]=eyeY;const l=Math.hypot(aim[0]-eye[0],aim[2]-eye[2]);aim[1]=eyeY+Math.tan(p)*l}
   return {eye,aim,fov}
  }
  const zero=[0,0,0],S=(sheet,o,wide)=>({at:zero,yaw:0,object:zero,objectYaw:0,sheet:{at:sheet.at,yaw:sheet.yaw,width:sheet.width},plate:o.plate,shots:{pane:rest({...sheet,...o}),...(wide&&{wide}),...o.shots}});
  const E=-PI/2,main={
   desks:S({at:[.32,2.26,-2.42],yaw:0,width:3.5},{fill:.67,top:.03,fov:25,plate:[.42,0,-2.6,0]},{eye:[0,1.75,7.3],aim:[0,1.12,-2],fov:52}),
   trays:S({at:[.32,2.18,-2.3],yaw:0,width:3.46},{fill:.685,top:.025,fov:26,plate:[.42,0,-2.4,0]},{eye:[.5,1.9,3.2],aim:[0,1.05,-1.9],fov:46}),
   crossing:S({at:[2.42,1.98,-7.2],yaw:0,width:3.35},{fill:.635,top:.265,right:.035,fov:43,turn:0,eyeY:1.62,plate:[-1.0,0,-8.9,.35]},{eye:[.35,1.1,-2.9],aim:[.2,2.75,-7.6],fov:62}),
   path:S({at:[1.2,3.78,-12.62],yaw:0,width:7.6},{fill:.605,top:.03,right:.035,fov:53.5,turn:0,eyeY:1.9,plate:[4.4,0,-12.72,-.2]},{eye:[-.4,2.3,-7.1],aim:[-.4,1.3,-11.5],fov:78}),
   table:S({at:[12.4,2.5,-4.35],yaw:E,width:4.1},{fill:.60,top:.045,right:.045,fov:40,turn:.0,plate:[12.5,0,-2.65,E]},{eye:[6.6,1.7,-5.9],aim:[11.6,1.2,-6.9],fov:46}),
   live:S({at:[12.65,2.06,.92],yaw:E,width:3.4},{fill:.585,top:.045,right:.045,fov:32,turn:.0,eyeY:1.95,plate:[12.75,0,2.22,E]},{eye:[8.0,1.55,.6],aim:[11.8,.8,-1.5],fov:52})};
  const R=(at,yaw,fill,eye,aim,fov,plate,left,eyeY)=>S({at,yaw,width:3.3},{fill,plate,left,eyeY,...(left&&{right:.115}),shots:{object:{eye,aim,fov}}},{eye,aim,fov});
  Object.assign(main,{
   hatch:R([9.87,1.64,3.62],0,.6,[5.7,1.55,7.2],[7.0,1.2,3.9],38,[9.95,0,6.22,0]),
   line:R([-6.8,1.64,8.72],PI,.66,[-5.7,1.7,2.9],[-5.7,1.35,8.9],46,[-7.2,0,6.87,PI]),
   ajar:R([-10.02,1.64,4.69],PI/2,.64,[-6.1,1.6,3],[-9.9,.95,2.4],42,[-10.05,0,6.59,PI/2],1),
   hoops:R([-9.68,1.64,-2.4],PI/2,.64,[-7.1,1.5,-4.1],[-9.1,.95,-4.5],38,[-10.02,0,-.5,PI/2],1),
   gutter:R([-7.5,1.98,-7.45],0,.68,[-6.6,1.75,-3.3],[-7.5,.75,-6.7],44,[-9.6,0,-7.4,.2],0,2.1),
   'type-table':R([5.5,1.98,-7.45],0,.68,[5.1,1.8,-3.5],[5.5,.8,-6.7],42,[6.9,0,-7.55,-.15],0,2.1),
   corner:R([12.95,1.74,5.2],E,.64,[8.9,1.5,7.2],[12.2,1.05,7.7],42,[11.7,0,3.8,E],1),
   coat:R([5.71,1.64,9.35],PI,.68,[7.6,1.55,6.3],[8,1.25,9.2],40,[5.41,0,7.65,PI]),
   sand:R([12.95,1.68,6.05],E,.6,[10.3,1.75,3.85],[12.3,.8,3.55],42,[10.8,0,6.45,E])});
  main.corner.shots.seat={eye:[12.5,1.15,8.6],aim:[11.2,.45,6.4],fov:50};
  const stations=Object.fromEntries(ctx.stations.map(n=>[n,main[n]||main.desks]));
  const NODE={gate:[0,8.7],mid:[-.4,4.6],left:[-2.3,1.0],through:[-2.3,-2.7],step:[.9,3.2],inR:[2.32,1.0],gapR:[2.36,-.6],outR:[2.32,-2.4],liveIn:[8.5,.1],cross:[-.6,-4.2],back:[0,-7.4],right:[6.4,-5.2],past:[9.1,-2.5],east:[8.7,1.9],frontR:[4.6,5.9],west:[-6.7,2.6],south:[-5.6,4.6],nook:[-6.4,-3.4]};
  const LINKS={gate:['mid','frontR','south'],mid:['left','inR','frontR','south'],step:['inR','mid'],inR:['gapR','frontR'],gapR:['outR'],outR:['cross','right'],liveIn:['past','east'],left:['through','west','south'],through:['cross','nook'],cross:['back','right','nook'],right:['past','back'],east:['frontR'],west:['south']},EXIT={desks:'mid',trays:'step',crossing:'outR',path:'cross',table:'right',live:'liveIn',hatch:'frontR',line:'south',ajar:'west',hoops:'nook',gutter:'nook','type-table':'right',corner:'frontR',coat:'frontR',sand:'east'};
  const near={};for(const [a,l] of Object.entries(LINKS))for(const b of l){(near[a]||=[]).push(b);(near[b]||=[]).push(a)}
  const dist=(a,b)=>Math.hypot(NODE[a][0]-NODE[b][0],NODE[a][1]-NODE[b][1]);
  function way(a,b){const best={[a]:[0,null]},open=[a];while(open.length){open.sort((x,y)=>best[x][0]-best[y][0]);const n=open.shift();if(n===b)break;for(const m of near[n]||[]){const d=best[n][0]+dist(n,m);if(!best[m]||d<best[m][0]){best[m]=[d,n];open.push(m)}}}const o=[];for(let n=b;n;n=best[n]?.[1])o.unshift(n);return o}
  function travel(from,to){
   const a=from?EXIT[from]:'gate',b=to?EXIT[to]:'gate';if(from&&to&&(a===b||[['desks','trays'],['crossing','path']].some(q=>q.includes(from)&&q.includes(to))))return null;
   const p=way(a,b).map(n=>V(NODE[n][0],1.74,NODE[n][1])),goal=to?V(...stations[to].shots.pane.aim):V(0,1.7,14),start=from?V(...stations[from].shots.pane.aim):null;
   if(from){const e=stations[from].shots.pane.eye;p.unshift(V(e[0],Math.max(1.6,Math.min(2.1,e[1])),e[2]))}if(to){const e=stations[to].shots.pane.eye;p.push(V(e[0],Math.max(1.6,Math.min(2.1,e[1])),e[2]))}
   const c=new T.CatmullRomCurve3(p,false,'centripetal'),len=c.getLength();
   return {ms:clamp(1500+len*430,2600,9500),at(k){const eye=c.getPointAt(clamp(k)),d=c.getPointAt(clamp(k+.13)).sub(eye);if(d.lengthSq()<.04)d.copy(goal).sub(eye);d.setY(0).normalize();const path=eye.clone().addScaledVector(d,5).setY(1.45),aim=path.lerp(goal,Math.pow(clamp((k-.35)/.65),1.5)*(to?1:.6));if(start)aim.lerp(start,Math.pow(1-clamp(k/.22),2));return {eye,aim,fov:mix(54,46,k)}}}
  }
  return {root,parts,scene,stations,travel,whole:true,dome:true,env:env0,
   door:[0,1.7,Y.z1-.1],gate:{eye:[0,1.74,Y.z1-.45],aim:[0,1.62,-3],fov:58},
   solids:[...P.desks.map(d=>({at:[d.x,d.z],r:.8})),{at:[P.hatch.x,P.hatch.z-.2],r:1}],
   cue(name,data){if(name==='hour')want.hour=clamp(+(data?.to??data?.value??0)||0)},
   update(dt){
    let moved=false;const h=damp(now.hour,want.hour,1.6,dt);if(Math.abs(h-want.hour)>.002){now.hour=h;moved=true}else if(now.hour!==want.hour){now.hour=want.hour;moved=true}
    for(let i=0;i<12;i++)if(lit[i]!==want.level[i]){const v=damp(lit[i],want.level[i],3,dt);lit[i]=Math.abs(v-want.level[i])<.004?want.level[i]:v;moved=true}
    if(!moved&&sent===now.hour)return;const e=paint();since+=dt;if(since>.12||!moved||now.hour===want.hour){since=0;if(sent!==now.hour){sent=now.hour;ctx.light(envOf(e))}}
   }}
 }}
})();
