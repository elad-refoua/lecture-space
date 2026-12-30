
(() => {
 'use strict';
 window.JourneyObjects.exam={create(ctx,{}={}){
  const F=window.JourneyField,{T,V,M,TAU,PI,block,lathe,rod,tube,limb,grid,place,CLOTH,PAPER,LIT,PLAIN}=F,root=new T.Group(),r=F.chance(77);
  const TB=[-.16,0,.10],TOP=.76,LX=-.30,LZ=-.10,bulb=[TB[0]+LX+.10,TOP+.33,TB[2]+LZ+.05];
  const mat=F.matter({lamp:{at:bulb,color:'#ffcb98',power:.44,down:.72},lamp2:{at:[-.55,2.0,.9],color:'#ffd9b0',power:.50}}),b=new F.Press();
  F.table(b,.88,.52,TOP,M.oak,{at:TB,ry:.10});
  const f=b.frame;b.frame=place(TB[0],0,TB[2],.10);
  const book=(x,z,ry,y=TOP,i=0)=>{const w=.150,h=.205,t=.009;b.add(block(w-.004,t,h-.006,.0008),place(x,y+.0012,z,ry),{color:'#efe8d8',k:PAPER,r:.9});b.add(block(w,.0014,h,.0005),place(x,y+t+.0010,z,ry),{color:'#8fa3a8',k:PAPER,r:.8});b.add(block(w,.0012,h,.0004),place(x,y,z,ry),{color:'#8fa3a8',k:PAPER,r:.8});b.add(block(.010,.0112,h+.0004,.0012),place(x-(w/2-.003)*Math.cos(ry)*-F.reading()*-1,y,z+(w/2-.003)*Math.sin(ry)*-F.reading()*-1,ry),{color:'#5e7378',k:CLOTH,r:.8});b.add(block(.074,.0006,.040,.0002),place(x+Math.sin(ry)*-.045,y+t+.0024,z-.045,ry),{color:'#efe8d8',k:PAPER,r:.9})};
  for(let i=0;i<4;i++)book(-.045+i*.128*1.0+(i>2?.0:0),(i%2?.082:.052)-.02,(r()-.5)*.24,TOP+(i%2)*.0115,i);book(.21,-.135,.32,TOP);
  b.add(lathe([[0,0],[.0008,.002],[.0042,.020],[.0050,.045],[.0052,.100],[.0046,.128],[.0030,.134],[0,.134]],14),place(-.20,TOP+.0055,.17,.9,PI/2),{color:'#18202c',r:.25});b.add(lathe([[.0053,.060],[.0057,.061],[.0057,.065],[.0053,.066]],14),place(-.20,TOP+.0055,.17,.9,PI/2),M.brass);
  b.add(lathe([[0,0],[.066,0],[.070,.006],[.064,.018],[.018,.024],[.010,.036],[0,.036]],32),place(LX,TOP,LZ),M.brassDull);b.add(tube([[LX,TOP+.03,LZ],[LX-.035,TOP+.20,LZ-.02],[LX-.005,TOP+.37,LZ],[LX+.075,TOP+.415,LZ+.035]],.0062,24,8),null,M.brass);
  b.add(lathe([[.012,.105],[.020,.100],[.030,.080],[.066,.028],[.082,.0],[.0795,.0],[.063,.028],[.027,.078]],36),place(LX+.10,TOP+.318,LZ+.05,0,.18,-.22),{color:'#2f5f58',r:.32,shade:(x,y)=>y<TOP+.33?1.1:.9});b.add(new T.SphereGeometry(.028,18,12),place(LX+.102,TOP+.338,LZ+.052),{color:'#ffd9a0',k:LIT,e:5,r:.5});
  b.frame=f;
  const C=[-.02,0,-.72],S=place(C[0],0,C[2],-.10),wood={...M.walnut,color:'#5f3d26'};b.frame=S;
  b.add(rod(.021,.017,1.80,16),place(0,.06,-.02),{...wood,along:'y'});b.add(lathe([[0,0],[.018,0],[.026,.012],[.030,.030],[.018,.050],[0,.056]],18),place(0,1.86,-.02),wood);
  for(let i=0;i<4;i++){const a=i*TAU/4+.6,x=Math.cos(a),z=Math.sin(a);b.add(tube([[x*.015,.36,z*.015-.02],[x*.10,.27,z*.10-.02],[x*.19,.11,z*.19-.02],[x*.285,.012,z*.285-.02]],.0125,16,8),null,{...wood,along:'y'})}
  b.add(tube([[-.150,1.462,-.005],[-.085,1.506,0],[0,1.548,0],[.085,1.506,0],[.150,1.462,-.005]],.014,20,8),null,{...wood,along:'x'});
  const WHITE='#e4e1d8',cloth={color:WHITE,k:CLOTH,r:.92};
  const rows=[[.60,.262,.150],[.80,.248,.142],[1.02,.226,.128],[1.22,.222,.122],[1.36,.226,.114],[1.455,.212,.092],[1.528,.156,.074],[1.566,.086,.060]];
  const at=v=>{const q=v*(rows.length-1),i=Math.min(rows.length-2,Math.floor(q)),t=q-i,e=t*t*(3-2*t);return rows[i].map((n,k)=>n*(1-e)+rows[i+1][k]*e)};
  const open=v=>-.10+.24*Math.max(0,1-v/.28)+.52*Math.pow(Math.max(0,(v-.62)/.38),1.3);
  const hem=(x,y)=>.0055*Math.pow(Math.max(0,1-(y-.6)/.8),2);
  const shell=(k,o)=>b.add(grid(96,30,(u,v)=>{const [y,rx,rz]=at(v),g=open(v),a=PI/2+g+u*(TAU-2*g),lap=1+.035*u*k,low=Math.pow(1-v,1.4);const fold=1+low*(.055*Math.sin(a*7+1)+.035*Math.sin(a*12+3))+.012*Math.sin(a*5+v*14)*(1-v*.6);const c=Math.cos(a),s=Math.sin(a),e=n=>Math.sign(n)*Math.pow(Math.abs(n),.86);return [e(c)*rx*k*fold*lap,y+(.012*Math.sin(a*3)*low),e(s)*rz*k*fold*lap+.012*low]}),null,o);
  shell(1,{...cloth,s:hem});shell(.965,{color:'#77746e',k:CLOTH,r:1,s:hem,shade:(x,y)=>.35});
  for(const e of [-1,1]){const w=(u,v)=>1+.035*Math.sin(v*21+u*6.3)+.05*Math.sin(u*TAU*2+v*9)*v;b.add(limb([[e*.105,1.462,.0,.022,.034],[e*.168,1.462,.0,.046,.066],[e*.226,1.395,.004,.057,.074],[e*.262,1.24,.012,.054,.066],[e*.276,1.07,.032+(e>0?.02:0),.049,.060],[e*.272,.93,.066+(e>0?.03:0),.050,.058]],22,30,w),null,{...cloth,s:(x,y)=>.004*Math.max(0,(1.35-y))})}
  const roll=new T.CatmullRomCurve3([[.070,1.530],[.0725,1.560],[.076,1.584],[.085,1.592],[.096,1.578],[.106,1.552],[.112,1.532]].map(q=>V(q[0],q[1],0)));
  for(const e of [-1,1]){b.add(grid(10,12,(u,v)=>{const y=1.560-v*.31,rx=.060+.060*Math.sin(Math.min(1,v*1.15)*PI*.55),wide=.082*Math.pow(Math.max(0,Math.sin(Math.min(1,v*.98+.02)*PI)),.8);const x0=.028+.052*(1-v)*(1-v)*1.1,x=x0+u*wide;const z=.066+.064*Math.sin(Math.min(1,v*1.3)*PI/2)+.012-Math.pow(x/.25,2)*.075;return [e*x,y,z+.006*Math.sin(u*PI)+.006]}),null,{...cloth,color:'#ebe8df'});
   b.add(grid(20,12,(u,v)=>{const a=PI/2+e*(.42+u*2.73),q=roll.getPoint(v),point=Math.pow(1-u,6)*v;return [Math.cos(a)*q.x*1.16+e*-.014*point*-1,q.y-.022*point,Math.sin(a)*q.x*.98-.006+.010*point]}),null,{...cloth,color:'#ebe8df'})}
  for(const [x,y,w,h] of [[-.135,.90,.120,.135],[.135,.90,.120,.135],[.120,1.255,.085,.090]]){b.add(grid(6,6,(u,v)=>{const X=x+(u-.5)*w,k=y>1?[.224,.120]:[.245,.140];return [X,y+(v-.5)*h,k[1]*Math.sqrt(Math.max(.05,1-Math.pow(Math.abs(X)/k[0],2.3)))+.013]}),null,{...cloth,s:y>1?0:hem});b.add(tube([0,.5,1].map(u=>{const X=x+(u-.5)*w,k=y>1?[.224,.120]:[.245,.140];return [X,y+h/2,k[1]*Math.sqrt(Math.max(.05,1-Math.pow(Math.abs(X)/k[0],2.3)))+.0145]}),.0024,6,5),null,{...cloth,color:'#c9c5ba'})}
  [1.20,1.08,.96,.84].forEach((y,i)=>b.add(lathe([[0,0],[.0105,0],[.0115,.002],[.0100,.0040],[0,.0032]],16),place(.030,y,.139+(1.2-y)*.055,0,PI/2),i===0?M.brass:{color:'#4a3524',r:.35}));
  b.frame=f;
  const body=b.build(mat,root,{name:'table and coat'});
  const N=100,STEP=.03,P0=V(-.80,0,-1.62),turn=.0,rail=new F.Press();rail.frame=place(P0.x+N*STEP/2,.16,P0.z,turn);
  rail.add(block(N*STEP+.10,.055,.075,.008),place(0,0,0),{...M.grey,color:'#8a7d6b'});for(const x of [-1.4,-.48,.48,1.4])rail.add(block(.07,.52,.05,.006),place(x,-.52,0),{...M.grey,color:'#6f5d48',along:'y',shade:()=>.6});
  const railMesh=rail.build(mat,root,{name:'the rail'}),one=new F.Press();
  one.add(new T.CylinderGeometry(.0056,.0056,.135,6,1,true),place(0,.0675,0),{color:'#d99b34',r:.42});one.add(new T.CylinderGeometry(.0015,.0056,.022,6,1,true),place(0,.146,0),{color:'#dcb98a',r:.8});one.add(new T.ConeGeometry(.0017,.007,6,1,true),place(0,.160,0),{color:'#23201e',r:.5});
  const proto=one.build(mat,root,{name:'pencil'}),pencils=new T.InstancedMesh(proto.geometry,mat.material,N);proto.removeFromParent();pencils.name='100 pencils';pencils.onBeforeRender=proto.onBeforeRender;pencils.castShadow=true;
  for(let i=0;i<N;i++)pencils.setMatrixAt(i,place(P0.x+STEP/2+i*STEP,.195+.006*r(),P0.z+(r()-.5)*.004,r()*3,(r()-.5)*.05,(r()-.5)*.05));pencils.frustumCulled=false;root.add(pencils);
  const halo=F.glow('#ffc07a',.62,[bulb[0]-.01,bulb[1]-.02,bulb[2]+.04],.34);root.add(halo);
  root.add(F.shades([[TB[0],.014,TB[2],1.15,.8,.7,0,.1],[C[0],.016,C[2],.95,.8,.8,1],[P0.x+N*STEP/2,.012,P0.z,N*STEP+.4,.4,.6,0,0],[TB[0]+LX,TOP+.0008,TB[2]+LZ+.03,.2,.2,.55,1]]));
  return {root,parts:{body,pencils,rail:railMesh,halo,mat,count:N,pencil:i=>[P0.x+STEP/2+i*STEP,.2,P0.z]},footprint:{r:.8,h:1.92},focus:[.03,1.05,-.3],
   shots:{object:{eye:[-.55,1.50,2.45],aim:[-.03,1.05,-.40],fov:42},close:{eye:[-.35,1.32,1.25],aim:[-.02,.86,.02],fov:40}},
   step(){},cue(){},update(dt,t){mat.uniforms.uTime.value=t}}
 }}
})();
