
(() => {
 'use strict';
 window.JourneyObjects['kitchen-letter']={create(ctx){
  const F=window.JourneyField,{T,V,M,PI,TAU,CLOTH,PAPER,LIT,PLASTER,grid,block,lathe,rod,tube,place}=F,root=new T.Group(),r=F.chance(23);
  const W=.90,D=.60,H=.75,TOP=H+.0045,bulb=[-.165,1.150,-.040];
  const mat=F.matter({lamp:{at:bulb,color:'#ffb469',power:.200,down:1}}),b=new F.Press();
  F.table(b,W,D,H,M.oak,{leg:.052});
  const C=.0425,nx=26,nz=19,cloth=(x,z)=>{const ox=Math.max(0,Math.abs(x)-W/2),oz=Math.max(0,Math.abs(z)-D/2),sx=Math.sign(x),sz=Math.sign(z),o=Math.max(ox,oz),wave=.010*Math.sin(x*17+1)*Math.min(1,o*9)+.012*Math.sin(z*19)*Math.min(1,o*9);
   return [sx*Math.min(Math.abs(x),W/2+.007+ox*.05)+(ox>0?sx*wave:0),TOP-Math.max(0,o-.004)*.985+.0010*Math.sin(x*23)*Math.sin(z*29),sz*Math.min(Math.abs(z),D/2+.007+oz*.05)+(oz>0?sz*wave:0)]};
  const tones=['#e9dfc8','#b9a878','#7d7f4c'];
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=(i-nx/2)*C,z=(j-nz/2)*C;b.add(grid(1,1,(u,v)=>cloth(x+u*C,z+(1-v)*C)),null,{color:tones[(i%2)+(j%2)],r:.34})}
  const LW=.236,LH=.334,L0=[.045,TOP+.002,.105],LT=place(L0[0],L0[1],L0[2],-.10),seg=[[-.62,.36],[-.34,.33],[-.50,.31]];
  const spine=v=>{let y=0,z=0,left=v;for(const [a,n] of seg){const k=Math.min(left,n);y+=Math.cos(a)*k*LH;z+=Math.sin(a)*k*LH;left-=k;if(left<=0)break}return [y,z]};
  const sheet=(u,v,n=0)=>{const [y,z]=spine(v),c=Math.max(0,(u-.72)/.28)*Math.max(0,(v-.80)/.20),bow=.006*Math.sin(u*PI);return [(u-.5)*LW-c*c*.018,y+n*.5+c*c*.012,z+bow+n*.86+c*c*.070]};
  b.add(grid(22,36,(u,v)=>sheet(u,v)),LT,{color:'#f0e8d6',k:PAPER,r:.88});
  const back=F.reading()<0,bar=(x0,x1,y,h,color,n=.0012)=>{const [a,c]=back?[1-x1,1-x0]:[x0,x1];b.add(grid(6,2,(u,v)=>sheet(a+(c-a)*u,y+(v-.5)*h,n)),LT,{color,r:.9})};
  bar(.10,.36,.935,.012,'#3b3f47');bar(.70,.90,.935,.012,'#6a6d72');bar(.10,.90,.905,.0035,'#5b6068');bar(.10,.62,.845,.017,'#23262c');
  for(const [y,w] of [[.785,.88],[.755,.90],[.725,.70]])bar(.10,w,y,.0085,'#4d5158');
  bar(.07,.93,.612,.120,'#c3d3dc',.0007);for(const [y,w] of [[.648,.88],[.614,.90],[.580,.60]])bar(.12,w,y,.0095,'#47525c',.0015);
  for(const [y,w] of [[.500,.90],[.470,.83]])bar(.10,w,y,.0085,'#4d5158');
  bar(.07,.93,.375,.105,'#e2bdb0',.0007);for(const [y,w] of [[.398,.88],[.360,.72]])bar(.12,w,y,.0100,'#6a3a30',.0015);
  for(const [y,w] of [[.270,.90],[.240,.86],[.210,.50]])bar(.10,w,y,.0085,'#4d5158');bar(.62,.88,.110,.030,'#6d7690');
  b.add(lathe([[0,0],[.058,0],[.060,.004],[.060,.118],[.0615,.120],[.0615,.146],[.058,.150],[.0,.152]],36),place(.040,TOP,-.115,0),{color:'#7c2f22',r:.38,m:.35,shade:(x,y)=>y>TOP+.119?1.25:1});b.add(lathe([[.0606,.040],[.0612,.041],[.0612,.080],[.0606,.081]],36),place(.040,TOP,-.115),{...M.brassDull});
  const G=[.300,TOP,.030];b.add(lathe([[0,.004],[.030,.003],[.034,.0],[.052,.006],[.070,.013],[.071,.0155],[.050,.0095],[0,.0075]],36),place(...G),M.china);
  b.add(lathe([[.030,.010],[.0335,.012],[.0335,.054],[.0325,.056]],28),place(...G),{...M.steel,r:.36,shade:(x,y)=>.8+.3*Math.sin((y-TOP)*420)});b.add(tube([[.033,.052,0],[.060,.050,0],[.064,.032,0],[.056,.016,0],[.033,.017,0]],.0030,18,7),place(G[0],G[1],G[2],-.5),M.steel);
  b.add(lathe([[0,.012],[.0300,.012],[.0315,.050],[.0325,.072],[0,.072]],28),place(...G),{color:'#a4470f',k:LIT,e:.16,r:.05,shade:(x,y)=>.55+(y-TOP)*9});b.add(lathe([[.0325,.070],[.0345,.092],[.0338,.092],[.0318,.070]],28),place(...G),{color:'#cfd8d8',r:.06,m:.2});
  b.add(tube([[.012,.075,.004],[.022,.110,-.008],[.030,.142,-.018]],.0022,8,6),place(...G),M.steel);
  const E=place(-.255,TOP+.001,.165,.34);b.add(grid(18,3,(u,v)=>[(u-.5)*.232,.0012+.0015*v,(.5-v)*.114]),E,{color:'#cdbb97',k:PAPER,r:.92});const tear=Array.from({length:19},()=>r()*.011);
  b.add(grid(18,5,(u,v)=>{const i=Math.round(u*18);return [(u-.5)*.232,.0045+.007*Math.sin(v*PI*.9),-.057+.114*(1-v)-(v===1?tear[i]:0)]}),E,{color:'#dccaa6',k:PAPER,r:.92,shade:(x,y)=>.92+(y-TOP)*9});
  b.add(grid(1,1,(u,v)=>[-.035+u*.080,.0135,.012+v*.030]),E,{color:'#eef0ee',r:.2});
  const Q=place(.215,TOP+.001,.215,.42),horn={color:'#4a2413',r:.24},ring=s=>{const p=[];for(let i=0;i<22;i++){const a=i/22*TAU;p.push([s*.034+Math.cos(a)*.0250,.0190+Math.sin(a)*.0180,0])}return tube(p,.0023,44,7,true)};
  for(const s of [-1,1]){b.add(ring(s),Q,horn);b.add(tube([[s*.0590,.024,0],[s*.0630,.024,-.004],[s*.0630,.023,-.060],[s*.0610,.018,-.104],[s*.0590,.004,-.130]],.0021,20,7),Q,horn)}b.add(tube([[-.0095,.022,0],[0,.0265,.001],[.0095,.022,0]],.0021,8,7),Q,horn);
  const slab=window.JourneyLookdev.kit(T).slab;b.add(slab(.080,.0095,.166,.013,.0024,6),place(-.325,TOP+.0008,-.045,.5),{color:'#1b1e24',r:.3,m:.4});b.add(slab(.026,.0022,.026,.006,.0008,5),place(-.302,TOP+.0102,-.095,.5),{color:'#0a0b0d',r:.1});
  const N=[-.330,TOP,-.200];b.add(lathe([[0,0],[.074,0],[.078,.007],[.070,.018],[.022,.026],[.012,.042],[0,.042]],36),place(...N),{color:'#3e5a4b',r:.3});
  b.add(tube([[N[0],TOP+.03,N[2]],[N[0]-.010,TOP+.26,N[2]],[N[0]+.012,TOP+.46,N[2]+.030],[N[0]+.090,TOP+.530,N[2]+.090],[bulb[0]-.002,TOP+.485,bulb[2]]],.0068,34,9),null,M.brass);
  const S=place(bulb[0],bulb[1]-.040,bulb[2],0,.10,.16);b.add(lathe([[.012,.122],[.020,.118],[.028,.092],[.070,.048],[.112,.006],[.114,.0]],44),S,{color:'#40604f',r:.24});b.add(lathe([[.1135,.0],[.110,.006],[.067,.047],[.024,.088]],44),S,{color:'#fff0d2',k:LIT,e:.55,r:.5});b.add(lathe([[.1125,-.0015],[.1155,-.0008],[.1155,.0012],[.1125,.0018]],44),S,{color:'#20352b',r:.3});
  b.add(new T.SphereGeometry(.026,18,12),place(bulb[0],bulb[1]-.004,bulb[2]),{color:'#ffe0ae',k:LIT,e:4.2});
  const K=place(.03,0,-.74,.38),wood={...M.oak,color:'#8d6038'};b.frame=K;for(let i=0;i<4;i++)b.add(block(.42,.020,.098,.004),place(0,.445,-.155+i*.103),wood);
  for(const x of [-1,1]){b.add(rod(.016,.020,.445,10),place(x*.180,0,.165),{...wood,along:'y'});b.add(tube([[x*.185,0,-.190],[x*.183,.45,-.180],[x*.178,.70,-.205],[x*.170,.94,-.250]],.0165,18,9),null,{...wood,along:'y'});b.add(rod(.009,.009,.35,8),place(x*.182,.20,-.180,0,PI/2),{...wood,along:'z'})}
  for(const [y,h] of [[.86,.085],[.70,.05]])b.add(grid(12,2,(u,v)=>{const x=(u-.5)*.37;return [x,y+(v-.5)*h,-.236+.030*Math.pow(x/.185,2)-(.86-y)*-.16]}),null,{...wood,along:'x'});b.frame=null;
  const body=b.build(mat,root,{name:'kitchen table'});
  const halo=F.glow('#ffb668',.70,[bulb[0],bulb[1]-.03,bulb[2]+.03],.34);root.add(halo);
  root.add(F.shades([[0,.014,0,1.25,.95,.75],[.03,.013,-.74,.7,.7,.6,1],[L0[0],TOP+.0022,.045,.27,.20,.42,0,-.1],[.04,TOP+.0022,-.115,.17,.17,.5,1],[G[0],TOP+.0022,G[2],.18,.18,.5,1],[N[0],TOP+.0022,N[2],.22,.22,.5,1],[-.325,TOP+.0022,-.045,.13,.22,.5,0,.5]]));
  let lit=1;const glows=[halo].map(h=>[h,h.material.opacity]);
  return {root,parts:{body,halo,mat,sheet,letter:LT,red:[.07,.93,.375,.105],edge:i=>[-W/2+.045+i*(W-.09)/13,TOP,D/2-.012]},footprint:{r:.62,h:1.3},focus:[0,.93,0],
   shots:{object:{eye:[.18,1.42,1.95],aim:[-.02,.88,-.02],fov:38},close:{eye:[.10,1.18,.86],aim:[.03,.86,.02],fov:38}},
   step(){},cue(){},update(dt,t){mat.uniforms.uTime.value=t;const l=window.JourneyParts.wonders?.field?.dimmed.lamp??1;if(l!==lit){lit=l;mat.uniforms.uK.value.set(l,l);for(const [h,o] of glows)h.material.opacity=o*l}}}
 }}
})();
