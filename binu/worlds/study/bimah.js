
(() => {
 'use strict';
 const S=window.JourneyStudy=window.JourneyStudy||{};
 S.bimah=(m,root)=>{
  const {T,PI,matter,slab,box,lathe,skin,batch,copies,K}=m,g=new T.Group(),Z=-3.6;g.name='bimah';g.position.set(0,0,Z);root.add(g);
  const oak=matter('walnut'),st=batch(51),Y0=.19,top=2.93;
  st.add(slab(3.5,.10,3.5,.012,1.25),{at:[0,.05,0],color:'#d8c8b8',tone:.03});st.add(slab(3.14,.09,3.14,.012,1.3),{at:[0,.145,0],color:'#f0dcc4',tone:.03});
  for(const [x,z,w,d] of [[0,1.3,2.86,.13],[0,-1.3,2.86,.13],[1.3,0,.13,2.47],[-1.3,0,.13,2.47]])st.add(slab(w,.15,d,.014,1.25),{at:[x,top+.075,z],tone:.06});
  st.add(slab(2.47,.09,.09,.012,1.2),{at:[0,top+.075,-.35],tone:.06});
  const rails=[[0,1.3,2.43,0],[0,-1.3,2.43,0],[-1.3,-.62,1.2,1],[1.3,-.62,1.2,1]],bal=[];
  for(const [x,z,l,a] of rails){const s=(w,h,d,y,o={})=>st.add(slab(a?d:w,h,a?w:d,.014,1.35),{at:[x,Y0+y,z],tone:.04,...o});s(l,.05,.09,.90);st.add(box(a?.05:l,.045,a?l:.05),{at:[x,Y0+.12,z]});const n=Math.round(l/.186);for(let i=0;i<n;i++){const t=-l/2+l*(i+.5)/n;bal.push([x+(a?0:t),Y0+.14,z+(a?t:0)])}}
  for(const s of [-1,1])st.add(slab(.085,.98,.085,.01,1.3),{at:[s*1.3,Y0+.49,.02],grain:1});
  st.done(g,oak,'bimah wood');
  const bb=batch(54);bb.add(lathe([[.013,0],[.022,.03],[.013,.06],[.026,.18],[.029,.24],[.016,.40],[.012,.5],[.024,.56],[.012,.6],[.022,.70],[.013,.74]],7),{tone:0,grain:1});
  const bars=copies(g,bb.geo(),oak,bal.length,'balusters');bal.forEach((p,i)=>bars.put(i,p,i));
  const cut=.40,H=top-Y0,shaft=[[.062,cut],[.075,.44],[.056,.49],[.066,.62],[.070,.95],[.066,1.5],[.058,2.05],[.052,2.28],[.068,2.32],[.068,2.37],[.054,2.41],[.062,2.46]];
  const whole=(b,at)=>{foot(b,at);upper(b,at)},foot=(b,[x,y,z])=>{b.add(slab(.20,.07,.20,.014,1.3),{at:[x,y+.035,z]});b.add(slab(.155,cut-.07,.155,.014,1.3),{at:[x,y+.07+(cut-.07)/2,z],grain:1})},upper=(b,[x,y,z])=>{b.add(lathe(shaft,14),{at:[x,y,z],grain:1,tone:0});b.add(slab(.15,H-2.46,.15,.014,1.25),{at:[x,y+(H+2.46)/2,z],grain:1})};
  const three=batch(52);for(const [x,z] of [[1.3,1.3],[-1.3,1.3],[1.3,-1.3]])whole(three,[x,Y0,z]);const pillars=three.done(g,oak,'three pillars');
  const one=batch(53);upper(one,[-1.3,Y0,-1.3]);const fourth=one.done(g,oak,'fourth pillar');const two=batch(53);foot(two,[-1.3,Y0,-1.3]);const footing=two.done(g,oak,'its foot, until the act');
  const desk=new T.Group(),w=1.34,d=.78;desk.position.set(-.5,Y0,-.35);g.add(desk);const dk=batch(55),lean=.27;
  dk.add(slab(w-.1,.80,d-.1,.012,1.2),{at:[0,.44,0],grain:1,color:'#e2d2c4'});dk.add(slab(w,.08,d,.014,1.3),{at:[0,.04,0]});for(const s of [-1,0,1])dk.add(slab(.07,.72,.03,.008,1.2),{at:[s*(w/2-.09),.44,d/2-.045],grain:1});for(const s of [-1,1]){dk.add(slab(w-.1,.07,.03,.008,1.2),{at:[0,.44+s*.35,d/2-.045]});dk.add(slab(.03,.14,d-.16,.008,1.2),{at:[s*(w/2-.09),.88,-.02]})}
  dk.done(desk,oak,'reading table');
  const slope=new T.Group();slope.position.set(0,.93,0);slope.rotation.x=lean;desk.add(slope);const tp=batch(56);tp.add(slab(w+.06,.035,d+.10,.012,1.35),{tone:.03});tp.add(slab(w+.06,.035,.03,.01,1.35),{at:[0,.03,d/2+.035]});tp.done(slope,oak,'its slanted top');
  const cw=.74,cl=batch(57),prof=[[-.40,.022],[-.1,.022],[.2,.022],[.40,.024],[.435,.052],[.462,.04],[.468,-.05],[.472,-.17],[.476,-.29]];
  cl.add(skin((a,b)=>{const q=b*(prof.length-1),i=Math.min(prof.length-2,q|0),t=q-i,z=K.mix(prof[i][0],prof[i+1][0],t),y=K.mix(prof[i][1],prof[i+1][1],t),h=Math.max(0,.04-y)*1.0;return [(a-.5)*cw,y,z+h*.05*Math.sin(a*19)]},14,8,{uv:(a,b)=>[a*cw,b],ao:(a,b)=>b>.6?.78+.22*Math.sin(a*19+1):1}),{color:'#3d1517',tone:0,own:true});
  const cloth=cl.done(slope,matter('linen',{side:T.DoubleSide}),'runner');
  const bk=batch(58);bk.add(S.volume(m,.62,.42,.036),{at:[0,.026,-.04],own:true,tone:0});bk.done(slope,matter('daf',{side:T.DoubleSide}),'open volume');
  const br=batch(59),y=2.42,z=-.35;br.add(lathe([[.0,.24],[.02,.24],[.024,.20],[.05,.17],[.12,.09],[.205,.0],[.200,0],[.115,.082],[.045,.158],[0,.165]],18),{at:[-.5,y,z],tone:0});br.add(m.rod(.006,top-y-.2,6),{at:[-.5,(top+y+.24)/2,z],tone:0});br.done(g,matter('brass',{side:T.DoubleSide}),'lamp of the bimah');
  const gl=batch(60);gl.add(lathe([[0,-.035],[.05,-.022],[.066,.02],[.05,.07],[0,.10]],12),{at:[-.5,y+.02,z],color:new T.Color(4.6,3.0,1.35),tone:0});gl.done(g,matter('glow'),'its light');
  return {root:g,pillars,fourth,foot:footing,desk,cloth}};
 S.volume=(m,w,d,h)=>{const {T,skin,batch,box}=m,b=batch(61),W=w/2,up=a=>h*(.35+.65*Math.pow(Math.min(1,a*5),.6))*(1-.55*a*a*a)+.004;
  for(const s of [-1,1]){const X=a=>s*W*a,page=skin((a,q)=>{const t=s>0?a:1-a;return [X(t),up(t),d/2-q*d]},7,1,{uv:(a,q)=>[a,q],ao:a=>{const t=s>0?a:1-a;return t<.12?.72+2.3*t:1}});b.add(page,{own:true,tone:0});
   for(const e of [-1,1])b.add(skin((a,q)=>{const t=(s*e>0)?a:1-a;return [X(t),.004+(up(t)-.004)*q,e*d/2]},5,1,{uv:()=>[-1,-1],ao:()=>.80}),{own:true,tone:0});
   b.add(skin((a,q)=>[X(1),.004+(up(1)-.004)*q,s*(d/2-a*d)],1,1,{uv:()=>[-1,-1],ao:()=>.84}),{own:true,tone:0})}
  const lid=box(w+.022,.008,d+.018),u=lid.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,-1,-1);b.add(lid,{at:[0,.002,0],own:true,color:'#3f1b14',tone:0});const G=b.geo();G.setAttribute('color',G.attributes.tint);return G};
 window.JourneyObjects=window.JourneyObjects||{};
 window.JourneyObjects.bimah={create(){const T=window.JourneyKit.T,root=new T.Group();root.add(new T.Group());
  return {root,parts:window.JourneyParts?.study?.bimah,footprint:{r:1.8,h:3.2},focus:[0,1.6,0],shots:{object:{eye:[2,1.75,6.7],aim:[0,1.6,0],fov:42},close:{eye:[1.2,1.7,3.6],aim:[-.4,1.3,-.2],fov:42}},step(){}}}};
})();
