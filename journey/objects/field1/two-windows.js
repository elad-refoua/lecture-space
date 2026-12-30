
(() => {
 'use strict';
 window.JourneyObjects['two-windows']={create(ctx,{at=[-.06,-.12,-4.0],turn=.03}={}){
  const F=window.JourneyField,{T,V,M,block,lathe,tube,grid,place,CLOTH,LIT,PLASTER,STONE}=F,root=new T.Group(),wall=new T.Group();root.add(wall);wall.position.set(...at);wall.rotation.y=turn;
  const W=2.78,H=2.42,D=.27,X=[-.63,.63],OW=.80,OH=1.16,SILL=.80,r=F.chance(12);
  const lampAt=x=>[x+.215,SILL+.175,D/2+.085],flame=x=>{const p=lampAt(x);return [p[0]+at[0],p[1]+at[1],p[2]+at[2]+.02]};
  const mat=F.matter({lamp:{at:flame(X[0]),color:'#ffb572',power:.36},lamp2:{at:flame(X[1]),color:'#ffb572',power:.36}}),b=new F.Press();
  const s=new T.Shape(),top=[];for(let i=0;i<=26;i++){const k=i/26;top.push([W/2-k*W,H-.10*Math.pow(Math.abs(k*2-1),3)*1.6-.05*r()-(i%7===3?.045:0)])}
  s.moveTo(-W/2,-.5);s.lineTo(W/2,-.5);for(const [x,y] of top)s.lineTo(x+(r()-.5)*.012,y);s.closePath();
  for(const x of X){const h=new T.Path();h.moveTo(x-OW/2,SILL);h.lineTo(x-OW/2,SILL+OH);h.lineTo(x+OW/2,SILL+OH);h.lineTo(x+OW/2,SILL);h.closePath();s.holes.push(h)}
  const g=new T.ExtrudeGeometry(s,{depth:D-.03,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2,curveSegments:2});g.translate(0,0,-D/2+.015);
  b.add(g,null,{color:'#c6b496',k:PLASTER,r:.94,shade:(x,y)=>.42+.58*Math.min(1,Math.max(0,(y+.05)/.75))});
  const stone=(x,y,w,h,d,z=0)=>{const q=new T.IcosahedronGeometry(.5,2),p=q.attributes.position,o=r()*9;for(let i=0;i<p.count;i++){const v=V().fromBufferAttribute(p,i),e=n=>Math.sign(n)*Math.pow(Math.abs(n)*2,.30)/2,k=.93+.09*Math.sin(v.x*9+o)*Math.sin(v.y*8+o*2);p.setXYZ(i,e(v.x)*w*k,e(v.y)*h*k,e(v.z)*d*k)}q.computeVertexNormals();b.add(q,place(x,y,z,(r()-.5)*.05,0,(r()-.5)*.05),{color:['#94897a','#a3947e','#867c70'][r()*3|0],k:STONE,r:.9,shade:(a,c)=>.8+.35*Math.min(1,Math.max(0,(c+.05)/.7))})};
  for(let x=-W/2+.1;x<W/2;){const w=.26+r()*.2;stone(x+w/2-.06,.06+r()*.05,w,.24+r()*.06,D+.10);x+=w+.015}
  for(const e of [-1,1])for(let y=.34,i=0;y<H-.34;i++){const h=.2+r()*.07,w=(i%2?.30:.20);stone(e*(W/2-w/2+.03),y+h/2,w,h,D+.05);y+=h+.012}
  for(let i=0;i<9;i++)stone(-W/2+.2+i*.3+(r()-.5)*.1,H-.05-.13*Math.pow(Math.abs(i/4-1),3),.24+r()*.09,.12+r()*.05,D-.02);
  const wood={...M.grey,color:'#a08f76'},leafs=[],glass=[];
  for(const x of X){
   b.add(block(OW+.34,.15,D+.045,.008),place(x,SILL+OH+.005,0),{...M.walnut,color:'#5b432e',r:.75});
   b.add(block(OW+.20,.055,.24,.008),place(x,SILL-.055,D/2-.01),{...M.stone,color:'#b0a48f'});
   const z=.045;for(const e of [-1,1])b.add(block(.045,OH,.075,.005),place(x+e*(OW/2-.0225),SILL,z),{...wood,along:'y'});b.add(block(OW-.09,.045,.075,.005),place(x,SILL+OH-.045,z),wood);b.add(block(OW-.09,.04,.085,.005),place(x,SILL,z),wood);
   const C=OW+.03;b.add(grid(72,14,(u,v)=>{const w=(1-v)*.35+.65,q=u*Math.PI*2*8.5;return [x+(u-.5)*C,SILL+.03+v*(OH-.02),-.022+(.020*Math.sin(q+.7*Math.sin(u*9))+.010*Math.sin(q*2.3+1))*w]}),null,{color:'#ff9c4a',k:LIT,r:1,e:.80,s:(a,y)=>.0028*Math.max(0,1-(y-SILL)/OH),shade:(a,y)=>{const u=(a-x)/C,h=(y-SILL)/OH;return .16+1.0*Math.exp(-(Math.pow((u-.16)*1.9,2)+Math.pow((h-.26)*1.75,2)))}});
   b.add(tubeRod(x,C),null,M.brassDull);
   F.lantern(b,...lampAt(x).map((n,i)=>i===1?SILL+.0:n),1.0)
  }
  function tubeRod(x,C){return tube([[x-C/2-.02,SILL+OH-.055,-.05],[x,SILL+OH-.055,-.05],[x+C/2+.02,SILL+OH-.055,-.05]],.007,4,6)}
  const body=b.build(mat,root,{name:'the wall',parent:wall});
  for(const x of X)for(const e of [-1,1]){const l=new F.Press(),w=OW/2-.05,h=OH-.09,t=.034,o={...wood,color:'#ab9a80'};
   l.add(block(t,h,.032,.004),place(-e*t/2,0,0),{...o,along:'y'});l.add(block(t,h,.032,.004),place(-e*(w-t/2),0,0),{...o,along:'y'});for(const y of [0,h-t])l.add(block(w-t*2,y?t:.05,.032,.004),place(-e*w/2,y,0),o);for(const k of [.36,.69])l.add(block(w-t*2,.018,.022,.003),place(-e*w/2,h*k,0),o);
   if(e<0)l.add(lathe([[0,0],[.011,0],[.013,.008],[.006,.014],[.006,.026],[0,.026]],10),place(w-t/2,h*.45,.016,0,Math.PI/2),M.brass);
   const p=new T.Group();p.position.set(x+e*(OW/2-.047),SILL+.043,.075);wall.add(p);l.build(mat,root,{name:'casement',parent:p});p.userData={side:x<0?'left':'right',hinge:e};leafs.push(p)}
  const halos=X.map(x=>{const p=lampAt(x),q=F.glow('#ffab5e',.95,[p[0],SILL+.11,p[2]+.05],.26);wall.add(q);return q});
  root.add(F.shades([[at[0],.02,at[2]+.02,W+.5,1.3,.75,0,turn]]));
  return {root,parts:{wall,body,leafs,halos,mat,windows:X,opening:{w:OW,h:OH,sill:SILL,depth:D}},footprint:{r:W/2,h:H},focus:[at[0],1.32,at[2]],
   shots:{object:{eye:[-1.05,1.52,at[2]+5.0],aim:[at[0]-.04,1.30,at[2]],fov:42},close:{eye:[at[0],1.42,at[2]+2.6],aim:[at[0],1.36,at[2]],fov:42}},
   step(){},cue(){},update(dt,t){mat.uniforms.uTime.value=t}}
 }}
})();
