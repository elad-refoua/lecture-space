
(() => {
 'use strict';
 window.JourneyObjects.medals={create(ctx,{}={}){
  const F=window.JourneyField,{T,V,M,TAU,PI,block,lathe,tube,grid,place,CLOTH,LIT}=F,outer=new T.Group(),root=new T.Group(),r=F.chance(5);outer.add(root);root.scale.setScalar(1.06);
  const X=.245,ARM=1.79,MY=1.225,R=.165,bulb=[-.06,1.86,.52];
  const mat=F.matter({lamp:{at:bulb,color:'#ffd3a0',power:.80,down:.35},lamp2:{at:[-.9,1.2,1.4],color:'#ffd2a2',power:.8}}),b=new F.Press();
  b.add(lathe([[0,0],[.255,0],[.262,.012],[.255,.030],[.205,.046],[.165,.062],[.150,.090],[.080,.118],[.052,.150],[.044,.200],[.056,.235],[.060,.262],[.040,.300],[.034,.42],[.038,.60],[.046,.70],[.034,.74],[.050,.765],[.054,.785],[.030,.815],[0,.815]],52),null,{...M.walnut,along:'y',shade:(x,y)=>.6+.4*Math.min(1,y/.12)});
  b.add(lathe([[0,.80],[.030,.80],[.033,.812],[.018,.832],[.0125,.86],[.0115,1.2],[.0125,1.60],[.022,1.66],[.026,1.685],[.016,1.71],[.012,1.76],[.020,1.80],[.024,1.822],[.012,1.845],[.007,1.862],[0,1.87]],28),null,M.brass);
  for(const e of [-1,1]){b.add(tube([[0,1.70,0],[e*.07,1.775,0],[e*.16,1.805,0],[e*X,ARM-.005,0],[e*(X+.060),1.755,0],[e*(X+.062),1.715,0],[e*(X+.030),1.706,0],[e*(X+.018),1.730,0],[e*(X+.034),1.744,0]],.0082,56,9),null,M.brass);b.add(tube([[e*.012,1.50,0],[e*.045,1.60,0],[e*.058,1.68,0],[e*.10,1.752,0],[e*.165,1.787,0]],.0055,26,7),null,M.brass);
   b.add(tube([[e*X,ARM-.010,0],[e*X,ARM-.045,.004],[e*X,ARM-.075,.016],[e*X,ARM-.080,.036],[e*X,ARM-.058,.044]],.0052,18,7),null,M.brass);b.add(new T.SphereGeometry(.0095,12,8),place(e*X,ARM-.054,.044),M.brass)}
  b.add(tube([[0,1.84,0],[0,1.99,.03],[0,2.055,.16],[0,2.03,.31],[0,1.985,.385]],.0062,30,8),null,M.brass);b.add(lathe([[.013,.092],[.020,.088],[.028,.070],[.058,.018],[.068,0],[.066,0],[.056,.018],[.025,.068]],32),place(0,1.905,.40,0,.30),{color:'#2b2f36',r:.30});b.add(new T.SphereGeometry(.022,16,10),place(0,1.915,.405),{color:'#ffdca8',k:LIT,e:5,r:.5});
  const band=(e,y1,wide,part,seed)=>{for(const s of [-1,1])part.add(grid(6,18,(u,v)=>{const w=.046,y=ARM-.074-v*(ARM-.074-y1),k=Math.sin(Math.min(1,v)*PI*.5),x=e*X+s*(.006+(wide)*Math.sin(v*PI)*.55)+(u-.5)*w*(1-.25*v)+s*.010*(1-v);return [x,y,.036-.024*k+s*.0035+.004*Math.sin(u*PI)+.003*Math.sin(v*9+seed)]}),null,{color:s>0?'#1f3a68':'#1a315a',k:CLOTH,r:.55,s:(x,y)=>.0012*(ARM-y),shade:x=>1})};
  band(-1,MY+R+.028,.060,b,1);
  const right=new F.Press();for(const s of [-1,1])right.add(grid(6,20,(u,v)=>{const L=s>0?.37:.31,w=.046;return [X+s*(.010+.030*v)+(u-.5)*w,ARM-.074-v*L+(v>.98?(Math.abs(u-.5)*.040-.010):0),.036+s*.006-.010*v+.010*Math.sin(v*5+s)+.004*Math.sin(u*PI)]}),null,{color:s>0?'#7a5b2c':'#6b4f27',k:CLOTH,r:.55,s:(x,y)=>.0045*Math.max(0,ARM-.1-y)});
  const medal=new T.Group(),m=new F.Press();medal.position.set(-X,ARM-.06,.02);const cy=MY-(ARM-.06),gold={color:'#efcf90',m:.62,r:.27};
  m.add(lathe([[0,-.0065],[R-.012,-.0065],[R,-.0045],[R+.002,0],[R,.0055],[R-.007,.0085],[R-.013,.0085],[R-.018,.0050],[0,.0038]],72),place(0,cy,0,0,PI/2),{...gold,shade:(x,y,z)=>Math.hypot(x,y-cy)<R-.016?[.30,.26,.23]:1});
  m.add(new T.TorusGeometry(R-.030,.0016,6,72),place(0,cy,.0052),gold);for(let i=0;i<60;i++){const a=i/60*TAU;m.add(new T.SphereGeometry(.0024,6,4),place(Math.cos(a)*(R-.0225),cy+Math.sin(a)*(R-.0225),.0056),gold)}
  m.add(new T.TorusGeometry(.017,.0038,8,22),place(0,cy+R+.014,0),gold);
  const N=[];while(N.length<24){const a=r()*TAU,q=Math.sqrt(r())*(R-.044),p=[Math.cos(a)*q,Math.sin(a)*q];if(N.every(o=>Math.hypot(o[0]-p[0],o[1]-p[1])>.034))N.push(p)}
  const links=[];N.forEach((a,i)=>N.map((o,j)=>[Math.hypot(o[0]-a[0],o[1]-a[1]),j]).sort((x,y)=>x[0]-y[0]).slice(1,4).forEach(([,j])=>{if(!links.some(l=>l[0]===j&&l[1]===i))links.push([i,j])}));
  for(const [i,j] of links){const a=N[i],c=N[j];m.add(tube([[a[0],cy+a[1],.0052],[(a[0]+c[0])/2,cy+(a[1]+c[1])/2,.0060],[c[0],cy+c[1],.0052]],.0013,4,5),null,{...gold,r:.24})}
  N.forEach((p,i)=>m.add(new T.SphereGeometry(i%5?.0054:.0072,14,8),place(p[0],cy+p[1],.0058,0,0,0,[1,1,.7]),{...gold,color:'#ffe6b4',r:.18}));
  root.position.x=-.11;const body=b.build(mat,root,{name:'stand'}),disc=m.build(mat,root,{name:'the physics medal',parent:medal}),ribbon=right.build(mat,root,{name:'the bare ribbon'});root.add(medal);
  const halo=F.glow('#ffc484',.6,[0,1.905,.42],.34);root.add(halo);root.add(F.shades([[0,.014,0,.95,.95,.85,1]]));
  return {root:outer,parts:{body,medal,disc,ribbon,halo,mat,nodes:N,links,hook:[X,ARM-.06,.02],centre:[-X,MY,.025],R},footprint:{r:.42,h:2.05},focus:[0,1.35,0],
   shots:{object:{eye:[-.42,1.50,2.15],aim:[-.09,1.46,0],fov:42},close:{eye:[-.46,1.38,.95],aim:[-.28,1.36,0],fov:38}},
   step(){},cue(){},update(dt,t){mat.uniforms.uTime.value=t;medal.rotation.y=.16+.10*Math.sin(t*.55)}}
 }}
})();
