
(() => {
 'use strict';
 const H=window.JourneyHosting=window.JourneyHosting||{};
 window.JourneyWorlds.hosting={create(ctx,options={}){
  const m=H.matter(),{T,V,K,PI,chance,color,U,M,glow,slab,box,lathe,rod,tube,batch,sheet,contact,lit,FACE}=m,P=H.plan,{mix,clamp,S}=P;
  const dir=options.dir||ctx.registry?.direction||'rtl',root=new T.Group();root.name='guest house';
  const GREEN='#3d6b52',DARK='#2f5642',STONE='#cbbf9f',OLIVE='#a98556';
  const lime=batch(M.lime,{seed:1});for(const [x0,y0,z0,x1,y1,z1] of P.walls)lime.add(box(x1-x0+.006,y1-y0,z1-z0+.006),{at:[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],tone:0});
  const top=P.ARCH[0].spring+P.ARCH[0].r*.86;
  for(const a of P.ARCH){const s=new T.Shape(),r=a.r,q=r*.86-.02;s.moveTo(-r-.002,0);for(let i=0;i<=18;i++){const t=PI-PI*i/18;s.lineTo(Math.cos(t)*r,Math.sin(t)*q)}s.lineTo(r+.002,r*.86+.004);s.lineTo(-r-.002,r*.86+.004);const g=new T.ExtrudeGeometry(s,{depth:.4,bevelEnabled:false});lime.add(g,{at:[a.x,a.spring,-5.4],tone:0})}
  lime.add(box(17.1,.12,.12),{at:[0,4.52,9.45],tone:0});lime.add(box(17,.2,.3),{at:[0,4.8,9.2],tone:0});lime.add(box(17,.2,.3),{at:[0,4.8,-5.2],tone:0});lime.add(box(.3,.2,14.4),{at:[-8.25,4.8,2],tone:0});lime.add(box(.3,.2,14.4),{at:[8.25,4.8,2],tone:0});
  lime.done(root,'walls');
  const stone=batch(M.stone,{seed:2});
  for(const [w,d,x,z] of [[12.9,.5,0,-14.2]])stone.add(slab(w,.07,d,.015),{at:[x,3.13,z],color:STONE});for(const x of [-6.2,6.2])stone.add(slab(.5,.07,8.6,.015),{at:[x,3.13,-9.7],color:STONE});
  stone.add(slab(21.8,.08,.52,.02),{at:[-2,1.05,13.8],color:'#d6cbb0'});
  for(const s of [-1,1])stone.add(slab(.2,2.75,.14,.012),{at:[s*.8,1.375,9.44],color:STONE});stone.add(slab(2.06,.24,.16,.012),{at:[0,2.87,9.45],color:STONE});stone.add(slab(1.5,.06,.86,.022,1.1),{at:[0,.015,9.2],color:'#d8ccb0'});
  for(const w of P.WINDOWS){const x=(w.x0+w.x1)/2,l=w.x1-w.x0;stone.add(slab(l+.34,.1,.2,.015),{at:[x,w.y0-.05,9.44],color:STONE});stone.add(slab(l+.3,.16,.1,.012),{at:[x,w.y1+.08,9.43],color:STONE});for(const s of [-1,1])stone.add(slab(.13,w.y1-w.y0,.1,.01),{at:[x+s*(l/2+.065),(w.y0+w.y1)/2,9.43],color:STONE})}
  for(const x of [-2.85,-.975,.975,2.85])stone.add(slab(x*x>4?.32:.5,.11,.5,.015),{at:[x*x>4?x+.0:x,2.35,-5.2],color:'#c9bd9d'});
  const quad=(x0,z0,x1,z1,y=0)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);return g};
  const floors=K.merge([[-8.2,-5.2,16.2,9.2],[-12.6,-14.2,6.2,-5.2],[-19,9.2,16,16.5]].map(q=>({geo:quad(...q),color:'#ffffff'})),M.floor);floors.castShadow=false;floors.name='floor';root.add(floors);
  const wood=batch(M.wood,{seed:3}),paint=batch(M.paint,{seed:4});
  for(let z=-4.3;z<8.9;z+=1.02)wood.add(slab(6.02,.22,.16,.012),{at:[0,4.28,z],color:'#6d5a3e'});
  for(const [x0,x1,zs] of [[-8,-3.4,[4.9,5.9,6.9,7.9]],[-8,-3.4,[.6,1.6,2.6]],[-8,-3.4,[-1.4,-2.5,-3.6]],[3.4,8,[3.1,4.2,5.3,6.4,7.5]],[3.4,6.2,[-1.2,-2.6,-4]]])for(const z of zs)wood.add(slab(x1-x0+.02,.18,.14,.01),{at:[(x0+x1)/2,4.3,z],color:'#7a6547'});
  for(const z of [-2,-.6,.8,2.2,3.4])wood.add(slab(4.66,.14,.12,.01),{at:[13.68,2.93,z],color:'#5b4a33'});for(const x of [-11.4,-10.2,-9,-7.8,-6.8])wood.add(slab(.12,.14,4.02,.01),{at:[x,2.78,-11.6],color:'#8d7350'});
  function louvre(w,h,tilt=.62,pitch=.075){const b=batch(M.paint,{seed:Math.round(w*100+h*10)}),d=.042,r=.062;for(const x of [r/2,w-r/2])b.add(slab(r,h,d,.005),{at:[x,h/2,0],color:GREEN});const rails=[r*.7,h*.46,h-r*.6];for(const y of rails)b.add(slab(w-2*r,r*1.35,d*.9,.004),{at:[w/2,y,0],color:GREEN});
   for(let y=.13;y<h-.09;y+=pitch)if(!rails.some(q=>Math.abs(q-y)<.065))b.add(box(w-2*r,.0085,pitch*.92),{at:[w/2,y,0],turn:[tilt,0,0],color:GREEN,tone:.14});return b}
  const leafGeo=(()=>{const g=new T.Group();return louvre(.52,2.28).done(g,'leaf').geometry})(),winGeo=(()=>{const g=new T.Group();return louvre(.695,1.63).done(g,'shutter').geometry})(),westGeo=(()=>{const g=new T.Group();return louvre(.645,1.48).done(g,'shutter').geometry})();
  const doors={};for(const [k,d] of Object.entries(P.DOORS)){const leaves=[0,1].map(i=>{const p=new T.Group(),x=new T.Mesh(leafGeo,M.paint);x.castShadow=x.receiveShadow=true;x.name='door '+k;p.add(x);p.position.set(d.at+d.into*.12,.02,i?d.b-.015:d.a+.015);root.add(p);return p});
    doors[k]={k,leaves,into:d.into,open:-1};for(const s of [-1,1]){const x=d.at+s*.2;paint.add(slab(.05,d.top+.07,.09,.006),{at:[x,d.top/2+.03,d.a-.045],color:DARK});paint.add(slab(.05,d.top+.07,.09,.006),{at:[x,d.top/2+.03,d.b+.045],color:DARK});paint.add(slab(.05,.1,d.b-d.a+.18,.006),{at:[x,d.top+.05,(d.a+d.b)/2],color:DARK})}}
  function swing(d,k){if(d.open===k)return;d.open=k;const a=k*(PI*.94);d.leaves[0].rotation.y=-PI/2+(d.into>0?a:-a);d.leaves[1].rotation.y=PI/2+(d.into>0?-a:a)}
  const win=(g,x,y,z,r)=>{const o=new T.Mesh(g,M.paint);o.position.set(x,y,z);o.rotation.y=r;o.castShadow=o.receiveShadow=true;root.add(o);return o},shutters=P.WINDOWS.map(w=>[win(winGeo,w.x0+.003,w.y0+.01,9.3,0),win(winGeo,w.x1-.7+.003,w.y0+.01,9.3,0)]);
  win(westGeo,-8.2,P.WEST.y0+.01,P.WEST.z0+.003,-PI/2);win(westGeo,-8.2,P.WEST.y0+.01,P.WEST.z0+.653,-PI/2);
  for(let i=0;i<2;i++){paint.add(slab(.05,1.5,.62,.01),{at:[-7.97,1.65,-3.1+i*.64],color:'#23402f'});for(const y of [1.1,1.65,2.2])paint.add(slab(.03,.07,.56,.006),{at:[-7.94,y,-3.1+i*.64],color:'#1f3a2b'})}
  const glare=new T.Group();for(const w of P.WINDOWS){const g=new T.Mesh(new T.PlaneGeometry(w.x1-w.x0,w.y1-w.y0),glow('#fff3da',1.2));g.position.set((w.x0+w.x1)/2,(w.y0+w.y1)/2,9.36);g.rotation.y=PI;glare.add(g)}{const g=new T.Mesh(new T.PlaneGeometry(1.3,1.5),glow('#f3f0e0',1));g.position.set(-8.36,1.65,1.75);g.rotation.y=PI/2;glare.add(g)}root.add(glare);
  const front=new T.Group();front.position.set(.69,.03,9.06);root.add(front);{const b=batch(M.paint,{seed:6});for(let i=0;i<7;i++)b.add(slab(.194,2.69,.045,.007),{at:[-.1-i*.196,1.345,0],color:GREEN,tone:.16});for(const y of [.35,1.35,2.35])b.add(slab(1.33,.15,.035,.008),{at:[-.69,y,-.038],color:DARK});b.bar(l=>slab(.12,l,.032,.006),[-.12,.42,-.036],[-1.26,1.28,-.036],{color:DARK});b.done(front,'front door');const i=batch(M.iron,{seed:7});i.add(lathe([[.0,0],[.026,.004],[.03,.03],[.012,.045],[.012,.075],[0,.076]],14),{at:[-1.24,1.1,-.02],turn:[-PI/2,0,0],color:'#6b5a45'});i.done(front,'knob')}
  const AJAR=.17,OPEN=1.83;function hang(k){front.rotation.y=-mix(AJAR,OPEN,k);U.door.value=k;U.gap.value=mix(-.7+.24,.7,k)}
  const iron=batch(M.iron,{seed:8,cast:false});iron.add(slab(.012,.05,.9,.003),{at:[-2.985,1.74,6.6],color:'#4a4640'});for(const z of [6.38,6.82]){iron.add(tube([[-2.98,1.74,z],[-2.9,1.735,z],[-2.87,1.76,z],[-2.865,1.8,z]],.008,10,6),{color:'#4a4640'});iron.add(tube([[-2.98,1.71,z],[-2.93,1.69,z],[-2.91,1.7,z],[-2.905,1.725,z]],.007,10,6),{color:'#4a4640'})}
  const covered=new T.Group();root.add(covered);{const c=batch(M.linen,{seed:9}),[x,,z]=S.plinth.t,st=batch(M.stone,{seed:10});
   st.add(lathe([[0,0],[.25,0],[.268,.01],[.27,.05],[.258,.056],[.258,.204],[.27,.21],[.27,.25],[.26,.26],[.27,.27],[.27,.31],[.258,.316],[.258,.464],[.27,.47],[.27,.51],[.26,.52],[.27,.53],[.27,.57],[.258,.576],[.258,.724],[.27,.73],[.27,.77],[.26,.78],[.27,.79],[.258,.84],[.258,1.04]],48),{at:[x,0,z],color:'#c6b795',tone:0});
   const q=[[0,0,2.5],[.05,.09,2.495],[.1,.16,2.47],[.15,.222,2.425],[.2,.265,2.36],[.26,.288,2.24],[.33,.296,2.08],[.42,.299,1.85],[.6,.303,1.45],[.8,.312,1.16],[1,.322,.93]];
   c.add(sheet((u,k)=>{const a=u*2*PI;let i=0;while(i<q.length-2&&k>q[i+1][0])i++;const t=clamp((k-q[i][0])/(q[i+1][0]-q[i][0])),sh=mix(q[i][1],q[i+1][1],t),y=mix(q[i][2],q[i+1][2],t),d=clamp(k*2.2-.5),sq=.75*clamp(k*5-.3),e=1-sq*.62,s0=Math.sin(a),c0=Math.cos(a),X=Math.sign(s0)*Math.abs(s0)**e,Q=Math.sign(c0)*Math.abs(c0)**e,g=Math.sin(a*5+1.3*Math.sin(a*2+1)+k*1.2),f=1+(.055*g+.03*Math.sin(a*12+k*4))*d,wide=1;return [X*sh*f*.94,y-(k>.9?(k-.9)*10*(.05*Math.sin(a*2+.6)+.025*Math.sin(a*7)):0),Q*sh*f*wide,.82+.18*g*d]},96,40,'#e4dcc6'),{at:[x,0,z],own:true,size:9});st.done(covered,'column');c.done(covered,'sheet over the plinth');contact(covered,x,z,.55)}
  {const x=7.62,b=batch(M.lime,{seed:11});b.add(box(.78,.86,3),{at:[x,.43,7.1],tone:0});b.add(box(.5,1.2,2.2),{at:[7.76,3.35,7.4],tone:0});
   b.add(sheet((u,k)=>{const y=mix(1.95,2.8,k),q=mix(.86,.5,k),l=mix(1.25,1.08,k),c=[[0,-l],[-q,-l],[-q,l],[0,l]],t=u*3,i=Math.min(2,t|0),f=t-i;return [8.0+mix(c[i][0],c[i+1][0],f),y,7.4+mix(c[i][1],c[i+1][1],f)]},3,1),{tone:0});b.done(root,'hearth');
   stone.add(slab(.86,.06,3.06,.014),{at:[x,.89,7.1],color:'#b9ad92'});stone.add(slab(.92,.07,2.6,.012),{at:[7.57,1.93,7.4],color:'#b9ad92'});iron.add(slab(.52,.03,.9,.006),{at:[7.62,.935,7.4],color:'#26241f'});for(const z of [7.15,7.65]){iron.add(new T.TorusGeometry(.13,.012,6,24),{at:[7.6,.952,z],turn:[PI/2,0,0],color:'#3a3630'})}
   for(const z of [6.2,7.4,8.1])iron.add(box(.02,.42,.62),{at:[7.226,.34,z],color:'#0d0b08'});
   wood.add(slab(1.7,.07,.3,.01),{at:[6.9,.98,2.36],color:'#8a6b45'});for(const s of [6.25,7.55])wood.add(slab(.06,.2,.22,.008),{at:[s,.85,2.32],color:'#7b5f3d'});
   wood.add(slab(.26,.045,2.5,.008),{at:[7.86,1.62,4.1],color:'#8a6b45'});const cu=batch(M.copper,{seed:12}),cl=batch(M.clay,{seed:13});
   const pan=(r,h)=>lathe([[0,0],[r*.92,0],[r,.012],[r*1.04,h],[r*1.07,h+.004],[r*1.02,h+.008],[r*.97,.02],[0,.016]],30);
   for(const [z,r,h] of [[3.1,.11,.11],[3.42,.085,.09],[3.68,.065,.075]])cu.add(pan(r,h),{at:[7.86,1.643,z],color:'#d08a5c'});
   for(const [z,r,h] of [[4.35,.075,.2],[4.62,.09,.09],[4.9,.06,.15]])cl.add(lathe([[0,0],[r*.6,0],[r,h*.4],[r*.92,h*.72],[r*.5,h*.92],[r*.6,h],[r*.52,h]],24),{at:[7.86,1.643,z],color:z>4.5&&z<4.8?'#d9cdb2':'#b4714c'});
   cu.done(root,'copper');cl.done(root,'clay');
   const [tx,tz]=[5.75,4.1];wood.add(slab(1.5,.05,1.1,.012),{at:[tx,.755,tz],color:OLIVE,grain:0});for(const sx of [-1,1])for(const sz of [-1,1])wood.add(slab(.07,.73,.07,.01),{at:[tx+sx*.64,.365,tz+sz*.44],color:'#8d6c44'});for(const s of [-1,1]){wood.add(slab(1.22,.09,.028,.006),{at:[tx,.68,tz+s*.44],color:'#8d6c44'});wood.add(slab(.028,.09,.82,.006),{at:[tx+s*.64,.68,tz],color:'#8d6c44'})}contact(root,tx,tz,1,.8)}
  {const b=batch(M.lime,{seed:14});b.add(box(.72,.34,3.1),{at:[-7.64,.17,1.75],tone:0});b.done(root,'bench');const l=batch(M.linen,{seed:15});for(const z of [.75,1.77,2.79])l.add(slab(.7,.13,.99,.05,1),{at:[-7.63,.405,z],color:'#c9bf9f',tone:.08,size:3});for(const z of [.6,2.95])l.add(slab(.16,.36,.5,.07,1),{at:[-7.86,.62,z],turn:[0,0,-.2],color:'#8fa183'});l.done(root,'cushions')}
  const six=[[7.97,-3.95,-PI/2],[7.97,-1.35,-PI/2],[4.6,-4.97,0],[6.4,-4.97,0],[5.2,-.23,PI],[7,-.23,PI]];for(const [x,z,r] of six){const q=new T.Quaternion().setFromAxisAngle(V(0,1,0),r),at=(a,b,c)=>V(a,b,c).applyQuaternion(q).add(V(x,0,z)).toArray(),put=(w,h,d,a,b,c,col)=>paint.add(slab(w,h,d,.008),{at:at(a,b,c),q,color:col});
   put(.82,2.1,.05,0,1.05,.0,GREEN);for(const s of [-1,1]){put(.09,2.2,.1,s*.455,1.1,.01,DARK);}put(1,.1,.1,0,2.2,.01,DARK);for(const y of [.55,1.5]){put(.56,y<1?.72:.94,.02,0,y,.032,'#467a5e')}}
  const blue=new T.Group();blue.position.set(11.2,.01,.515);root.add(blue);{const worn=m.std({roughness:.46},{code:'float limeH=0.;varying vec3 locP;',vertex:'locP=position;',normal:'normal=bump(normal,limeH,1.);',color:`{${FACE}float s=ns(vec2(ownP.y*2.5,(ownP.z+ownP.x)*70.)),q=fb(vec2(locP.z*2.1,ownP.y*2.1));diffuseColor.rgb*=.8+.18*s+.2*q;
     // the height of a hand: many have knocked here
     vec2 h=vec2(locP.z-.8,(locP.y-1.22)*.62);float w=length(h)+.085*(fb(locP.zy*vec2(9.,5.))-.5)+.05*(ns(locP.zy*vec2(60.,7.))-.5),k=smoothstep(.135,.10,w)*step(locP.x,-.012),rim=smoothstep(.19,.13,w)*step(locP.x,-.012);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.28,.36),rim*.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.24,.15)*(.75+.4*s),k*.92);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.25,.17),smoothstep(.82,.85,ns(locP.zy*vec2(9.,5.))*.55+ns(locP.zy*31.)*.45)*.6);limeH=s*.0009-k*.0006;}`}),wo=worn.onBeforeCompile;worn.onBeforeCompile=q=>{wo(q);q.vertexShader='varying vec3 locP;\n'+q.vertexShader};
   const b=batch(worn,{seed:16}),q=[0,PI/2,0];for(let i=0;i<5;i++)b.add(slab(.192,2.09,.04,.007),{at:[0,1.05,.098+i*.194],turn:q,color:'#2f6ea8',tone:.14});for(const y of [.3,1.75])b.add(slab(.95,.13,.03,.007),{at:[.034,y,.486],turn:q,color:'#2a6296'});b.done(blue,'blue door');
   const p=batch(M.brass,{seed:18});p.add(slab(.006,.17,.045,.002),{at:[-.0235,1.08,.885],color:'#b99a5e'});p.done(blue,'plate')}
  for(const z of [.45,1.55])paint.add(slab(.42,2.2,.08,.008),{at:[11.175,1.1,z+(z<1?-.005:.005)],color:'#285f91'});paint.add(slab(.42,.09,1.26,.008),{at:[11.175,2.165,1],color:'#285f91'});
  const brass=batch(M.brass,{seed:19}),lampGeo=lathe([[.035,-.1],[.055,-.06],[.06,.02],[.045,.09],[.03,.13]],20),lampMat=glow('#ffb863',1),flames=[];const lampAt=i=>P.LAMPS[i].at;
  {const [x,y]=lampAt(0),z=1.7;brass.add(lathe([[0,-.15],[.03,-.14],[.05,-.11],[.03,-.1]],18),{at:[x,y,z],color:'#b98f4d'});brass.add(lathe([[.05,.13],[.02,.17],[.008,.2],[0,.2]],18),{at:[x,y,z],color:'#b98f4d'});brass.add(tube([[x,y-.12,z],[x,y-.2,z+.05],[x,y-.16,z+.15]],.008,10,6),{color:'#a67f42'});flames.push({geo:lampGeo,at:[x,y,z]})}
  {const [x,y,z]=lampAt(1);brass.add(lathe([[.21,-.02],[.2,-.005],[.12,.07],[.04,.11],[.02,.15]],30),{at:[x,y+.05,z],color:'#7f6a45'});brass.add(rod(.005,.72,6),{at:[x,y+.55,z],color:'#5b4a33'});flames.push({geo:new T.SphereGeometry(.05,14,10),at:[x,y+.03,z]})}
  brass.done(root,'lamps of brass');const flame=K.merge(flames,lampMat);flame.castShadow=flame.receiveShadow=false;root.add(flame);
  wood.add(rod(.62,.04,36),{at:[12.4,.74,3.2],color:'#8a6a45',grain:0});wood.add(rod(.05,.7,12),{at:[12.4,.37,3.2],color:'#6f5436'});for(let i=0;i<3;i++)wood.bar(l=>slab(.06,l,.05,.01),[12.4,.1,3.2],[12.4+Math.cos(i*2.1)*.4,.03,3.2+Math.sin(i*2.1)*.4],{color:'#6f5436'});contact(root,12.4,3.2,.75);
  for(let i=0;i<5;i++)wood.add(slab(.055,1.36,.055,.008),{at:[-10.95+i*.62,1.825,-9.4],color:'#8d7350'});
  const posts=[-5.1,-1.75,1.75,5.1];for(const x of posts){wood.add(rod(.075,2.78,9,.06),{at:[x,1.39,-11.25],color:'#8c7757',grain:1});stone.add(slab(.28,.16,.28,.03),{at:[x,.08,-11.25],color:STONE});wood.add(slab(.11,.13,6.3,.012),{at:[x,2.83,-8.4],color:'#8c7757'})}
  for(const z of [-11.25,-9.9,-8.5,-7.1,-5.9])wood.add(slab(11.9,.1,.09,.01),{at:[0,2.93,z],color:'#7d6a4d'});
  const bark=batch(M.wood,{seed:21}),r=chance(17),vine=[];
  for(const [x,z,s] of [[-5.05,-11.1,1],[5.15,-11.12,-1],[1.85,-5.75,1]]){const p=[[x,-.05,z],[x+.09*s,.5,z+.05],[x-.05*s,1.1,z-.02],[x+.07*s,1.8,z+.05],[x+.02,2.5,z],[x+.25*s,2.95,z+.2]];bark.add(tube(p,.052,26,8),{color:'#6a5540'});bark.add(tube(p.map(([a,b,c],i)=>[a+.05*Math.sin(i*2.2),b,c+.05*Math.cos(i*2.2)]),.027,26,6),{color:'#7a634a'});
   for(let q=0;q<5;q++){const l=[p.at(-1)];for(let k=1;k<7;k++){const w=l.at(-1);l.push([clamp(w[0]+(s*(.9-q*.35)+(r()-.5)*.8)*.8,-5.8,5.8),2.98+r()*.09,clamp(w[2]+((z<-8?1:-1)*(.2+q*.28)+(r()-.5)*.7)*.8,-11.5,-5.6)])}bark.add(tube(l,.019,24,5),{color:'#6a5540'})}}
  bark.done(root,'vine wood');
  const leaf=(()=>{const o=[[0,-.4],[.42,-.42],[.38,.0],[.5,.32],[0,.62],[-.5,.32],[-.38,.0],[-.42,-.42]],pos=[0,0.03,0],idx=[];for(const [x,z] of o)pos.push(x,.03-Math.abs(x)*.22-.1*z*z,z);for(let i=1;i<=o.length;i++)idx.push(0,i,i%o.length+1);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];g.setIndex(idx);g.computeVertexNormals()}return g})();
  const leafMat=m.std({roughness:.55,side:T.DoubleSide,vertexColors:false},{color:'',through:0});
  {const o=leafMat.onBeforeCompile;leafMat.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    // the sun is above, the eye mostly below: what comes through a leaf is yellow-green and strong
    {float up=max(0.,normalize(ownN).y*(gl_FrontFacing?1.:1.)),sunlit=smoothstep(.25,.75,hs2(floor(ownP.xz*9.)+.5));sunlit=.12+.88*sunlit*sunlit;bool below=cameraPosition.y<ownP.y;if(below)reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.25,1.2,.6)*1.35*sunlit;}`)};}
  const X=P.VINE,q=new T.Quaternion(),e=new T.Euler(),mx=new T.Matrix4(),c=new T.Color(),spots=[],N1=(x,z)=>Math.sin(x*1.7+z*.9)+Math.sin(x*.8-z*1.9+2)+.7*Math.sin(x*3.1+z*2.3+1);
  for(let i=0;spots.length<8200&&i<60000;i++){const x=mix(X.x0,X.x1,r()),z=mix(-11.9,X.z1-.1,r()),d=Math.hypot(x-X.hole.x,z-X.hole.z);if(d<X.hole.r*(.9+.25*r())||N1(x,z)<-1.05&&r()<.8)continue;spots.push([x,2.98+r()*.2+.05*N1(x*2,z*2),z,.082+r()*.062,r()])}
  for(let i=0;i<420;i++){const x=mix(-5.9,5.9,r()),z=r()<.5?-11.7-r()*.25:mix(-11.7,-6,r()),h=r();if(Math.hypot(x-X.hole.x,z-X.hole.z)<1.2)continue;spots.push([x,2.9-h*h*.55,z,.09+r()*.06,r()])}
  const leaves=new T.InstancedMesh(leaf,leafMat,spots.length);spots.forEach(([x,y,z,s,k],i)=>{e.set((r()-.5)*1.1,r()*6.28,(r()-.5)*1.1);mx.compose(V(x,y,z),q.setFromEuler(e),V(s,s,s));leaves.setMatrixAt(i,mx);leaves.setColorAt(i,c.set(k<.07?'#7f7d3a':k<.5?'#476330':'#334f27').multiplyScalar(.65+.55*r()))});leaves.castShadow=true;leaves.receiveShadow=false;leaves.frustumCulled=false;leaves.name='vine';root.add(leaves);
  const far=[],R2=chance(5);for(let k=0;k<3;k++){const d=[46,88,150][k],hgt=[3.2,8,17][k],n=72,pos=[],idx=[];for(let i=0;i<=n;i++){const a=i/n*2*PI,h=hgt*(.42+.3*Math.sin(a*3+k*2)+.2*Math.sin(a*7+k)+.1*Math.sin(a*17+k*5));pos.push(Math.cos(a)*d,-2,Math.sin(a)*d,Math.cos(a)*d,h,Math.sin(a)*d);if(i<n){const c=i*2;idx.push(c,c+1,c+2,c+1,c+3,c+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();far.push({geo:g,color:['#b9ad83','#c9c0a0','#dcd6c2'][k]})}
  const hills=K.merge(far,m.std({roughness:1,side:T.DoubleSide}));hills.castShadow=hills.receiveShadow=false;hills.name='hills';root.add(hills);
  const land=K.merge([{geo:quad(-170,-170,170,170,-.06),color:'#bfb189'}],m.std({roughness:1},{color:`{float q=fb(ownP.xz*.06),w=fb(ownP.xz*.7);diffuseColor.rgb*=.78+.3*q+.16*w;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.36,.18),smoothstep(.55,.68,fb(ownP.xz*.17+5.))*.4);}`}));land.castShadow=false;land.name='land';root.add(land);
  {const b=batch(M.lime,{seed:23});for(const [x,z,w,h,d] of [[-16.6,11.6,.4,3.2,6],[-15,16.6,4,5.2,3.2],[-20,8,6,6.2,5],[-19.5,14.4,4,4.2,4]])b.add(box(w,h,d),{at:[x,h/2,z],tone:0});b.done(root,'houses')}
  const treeMat=leafMat,tree=new T.InstancedMesh(leaf,m.std({roughness:.7,side:T.DoubleSide,vertexColors:false}),1500);for(let i=0;i<1500;i++){const a=r()*6.28,b=Math.acos(1-r()*1.35),w=1.75+.35*Math.sin(a*3)+.25*Math.sin(b*5+a),k=.82+.2*r();e.set(r()*3,r()*6,r()*3);const s=.2+r()*.14;mx.compose(V(-1.9+Math.sin(b)*Math.cos(a)*w*1.45*k,3.5+Math.cos(b)*w*.92*k,15.9+Math.sin(b)*Math.sin(a)*w*1.2*k),q.setFromEuler(e),V(s,s,s));tree.setMatrixAt(i,mx);tree.setColorAt(i,c.set(r()<.5?'#56693a':'#6c7a48').multiplyScalar(.75+.5*r()))}
  tree.castShadow=true;tree.frustumCulled=false;tree.name='carob';root.add(tree);const tk=batch(M.wood,{seed:24,cast:false});tk.add(tube([[-1.8,-.1,15.9],[-2,1,15.8],[-1.7,1.9,15.9],[-2.1,3.4,16]],.2,14,9),{color:'#75624a'});tk.done(root,'trunk');
  stone.done(root,'stone');wood.done(root,'wood');paint.done(root,'paint');iron.done(root,'iron');
  const DN=70,dp=new Float32Array(DN*3);for(let i=0;i<DN;i++)dp.set([mix(-.65,.65,r())-r()*.5,.15+r()*2.1,8.7-r()*2.4],i*3);const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
  const dustMat=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,uniforms:{time:{value:0},power:{value:1},h:{value:1080}},vertexShader:'uniform float time,h;varying float a;void main(){vec3 p=position+vec3(sin(time*.05+position.z*9.),sin(time*.04+position.x*7.)*.6,cos(time*.045+position.y*5.))*.1;float z=(8.95-p.z)/.54,hit=p.y+z*.8;a=step(hit,2.7)*step(p.z,8.95);vec4 q=viewMatrix*modelMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(h*.0042/max(.4,-q.z),1.,3.);a*=smoothstep(.8,2.,-q.z);}',fragmentShader:'uniform float power;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.95,.82)*power*a*smoothstep(.5,.1,d),1.);}'});
  const dust=new T.Points(dg,dustMat);dust.frustumCulled=false;dust.renderOrder=6;root.add(dust);
  const wing=new T.PointLight('#ffc48a',0,9),spare=new T.PointLight('#ffb56b',0,3);wing.position.set(...lampAt(0));spare.position.set(0,1,0);const live={lamps:[wing,spare],turn:new T.Quaternion()};
  const EXPOSE=2.2,GAIN={street:1.5,H:3.3,A:3.6,B:2.6,C:3,K:3.2,D:4,W:1.9,S:1.8,Y:1.6,M:2},BASE=1.22;
  let want={place:null,rooms:[],door:1},last=[],doorK=1,gain=1.5,told=null,dim=1,dimTo=1,near=0;const eye=V(),old=V(1e9),inv=new T.Matrix4();H.things=H.things||[];
  const roomsOf=n=>{const o=n&&S[n].room;return o==='S'?['W','S']:o==='Y'||!o?[]:[o]};
  const stateOf=n=>({place:n,rooms:roomsOf(n),door:n==='sill'?0:1});
  function finish(){for(const d of Object.values(doors))swing(d,want.rooms.includes(d.k)?1:0);blue.rotation.y=want.place==='blue-door'?.12:0;doorK=want.door;hang(doorK);dim=dimTo;last=want.rooms;show(true)}
  function scene({id,uid,station,jump}){const n=id===null||id===undefined?null:P.stationOf(id,uid)||(Object.hasOwn(S,station)?station:told),was=want.place;if(n!==was)last=want.rooms;want=stateOf(n);dimTo=1;if(jump)finish()}
  const eyeBox=new T.Frustum(),em=new T.Matrix4(),ball=new T.Sphere();
  function show(jump,camera){if(camera)eyeBox.setFromProjectionMatrix(em.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   for(const o of H.things){if(o.home===want.place){o.inner.visible=true;continue}if(!o.inner.visible)continue;ball.set(V(...S[o.home].t).applyMatrix4(root.matrix),1.4);if(jump||!want.place||!camera||!eyeBox.intersectsSphere(ball))o.inner.visible=false}
   covered.visible=!H.things.some(o=>o.home==='plinth'&&o.inner.visible)}
  const go=(a,b,dt,s)=>a<b?Math.min(b,a+dt/s):Math.max(b,a-dt/s);
  function update(dt,t,info){dustMat.uniforms.time.value=t;const cam=info?.camera;
   if(cam){inv.copy(root.matrix).invert();eye.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv)}
   const leap=eye.distanceTo(old)>2.5;old.copy(eye);const here=P.roomAt(eye.x,eye.y,eye.z),s=want.place&&S[want.place],rest=s&&eye.distanceTo(V(...s.pane.eye))<1.2,g=rest?s.gain:GAIN[here];
   gain=leap?g:Math.exp(K.damp(Math.log(gain),Math.log(g),g>gain?1.7:4.5,dt));dim=go(dim,dimTo,dt,.9);
   for(const d of Object.values(doors)){const on=want.rooms.includes(d.k)||last.includes(d.k)&&(here===d.k||Math.hypot(eye.x-P.DOORS[d.k].at,eye.z-(P.DOORS[d.k].a+P.DOORS[d.k].b)/2)<1.7);swing(d,go(Math.max(0,d.open),on?1:0,dt,.8))}
   const b=want.place==='blue-door'?.12:want.rooms.includes('S')||last.includes('S')?(eye.x>9&&eye.x<12.6&&!rest?1.5:0):0;blue.rotation.y=go(blue.rotation.y,b,dt,.7);
   if(doorK!==want.door)hang(doorK=go(doorK,want.door,dt,1.2));
   const inWing=here==='W'||here==='S';wing.position.set(...lampAt(here==='S'?1:0));wing.intensity=inWing?(here==='S'?5:3.4)*dim:0;lampMat.color.set('#ffb258').multiplyScalar(inWing?5*dim:.4);
   if(want.place==='den')U.glow.value.set(-5.52,.05,-2.75,.03);else U.glow.value.set(0,-9,0,0);
   dustMat.uniforms.power.value=here==='H'?.5*doorK:0;glare.visible=here!=='street';
   U.lift.value.y=mix(.15,.5,clamp(Math.log(gain/1.5)/Math.log(2.1)));
   U.open.value=BASE*gain*(.25+.75*dim)/EXPOSE;
   show(leap,cam)}
  hang(1);finish();
  function environment(gpu){const s=new T.Scene(),mat=(c,p)=>new T.MeshBasicMaterial({color:color(c).multiplyScalar(p),side:T.DoubleSide}),put=(w,h,at,c,p)=>{const x=new T.Mesh(new T.PlaneGeometry(w,h),mat(c,p));x.position.set(...at);x.lookAt(0,0,0);s.add(x)};
   s.add(new T.Mesh(new T.SphereGeometry(40,16,12),new T.MeshBasicMaterial({color:'#4c5a48',side:T.BackSide})));put(3,6,[1,2,13],'#fff4dc',7);put(9,5,[0,2,-14],'#cfe0a0',2.2);put(2,4,[-13,3,3],'#f2ecd8',2.4);put(18,18,[0,-9,0],'#8d8a63',.8);put(20,20,[0,12,0],'#6c6a52',.5);
   const g=new T.PMREMGenerator(gpu),x=g.fromScene(s,.02,.1,100).texture;g.dispose();return x}
  const hot=(c,k)=>color(c).multiplyScalar(k);
  const parts={front,doors,blue,shutters,covered,leaves,hang,lampMat,get state(){return {place:want.place,doorK,gain,rooms:want.rooms,eye:eye.toArray().map(x=>+x.toFixed(2)),here:P.roomAt(eye.x,eye.y,eye.z)}}};
  return {root,parts,whole:true,dome:true,scene,update,arrive(s){told=s},cue(name,d={}){if(name==='dim')dimTo=d.lamp??1},size(h){dustMat.uniforms.h.value=h},
   stations:P.stations(dir,ctx.stations),door:P.doors.door,gate:P.doors.gate,travel:(a,b)=>P.travel(a,b,dir),
   env:{live,sky:{zenith:hot('#4d8fc4',1.0),middle:hot('#a9cfe0',1.25),horizon:hot('#f7efd8',1.7),ground:hot('#d8cba8',1.1),glow:hot('#fff4d8',1.5),glowDir:P.SUN,glowSize:.42,stars:0,bands:.12},fog:{color:hot('#efe6cd',1.25),density:.0062},
    sun:{dir:P.SUN,color:'#fff0d2',power:4.2},fill:{dir:[.3,.9,.3],color:'#8fb59a',power:0},air:{sky:'#cfe0e4',ground:'#c9b98f',power:0},spot:{power:0},paper:1.4,pool:0,rim:0,ibl:1,environment,exposure:EXPOSE,bloom:.4,threshold:1.9,shadow:{at:[0,0,-.5],r:15.2},grade:{saturation:1.05,contrast:1.02,vignette:.22}}}
 }}
})();
