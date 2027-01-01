
window.JourneyHall=(() => {
 'use strict';
 const J=window.JOURNEY,K=window.JourneyKit,{T,V,mix,ease,color}=K,RAD=Math.PI/180;
 const HOURS=['script','morning','noon','sunset','night'],NAMES={script:'לפי ההרצאה',morning:'בוקר',noon:'צהריים',sunset:'שקיעה',night:'לילה'},KEY='journey.hall';
 const query=new URLSearchParams(location.search),state={bed:'on',hour:'script'};
 const fromTo={from:'script',to:'script',at:0,k:1,waiting:0};const GLIDE=2000;
 const okBed=x=>x===false||x==='off'?'off':x===true||x==='on'?'on':null,okHour=x=>HOURS.includes(x)?x:null;
 const SKY={
  morning:{sky:{zenith:'#3a6fae',middle:'#8db4d6',horizon:'#f2dcc2',ground:'#8d8274',glow:'#ffcf8e',glowSize:.7,stars:0,bands:.45},fog:{color:'#d9cfc4'},sun:{color:'#ffd9a8',power:4.4},fill:{color:'#c6d6ea',power:.3},air:{sky:'#b4cbe8',ground:'#8a765e',power:1.1},paper:.92},
  noon:{sky:{zenith:'#2f6cb4',middle:'#7fb2dc',horizon:'#dbe8ee',ground:'#a49a86',glow:'#fff4dc',glowSize:.4,stars:0,bands:.35},fog:{color:'#d0dde4'},sun:{color:'#fff4e2',power:5.2},fill:{color:'#dbe6f2',power:.35},air:{sky:'#cbdff2',ground:'#a89a80',power:1.3},paper:.95},
  sunset:{sky:{zenith:'#1b2c58',middle:'#665d86',horizon:'#ee9c62',ground:'#5a4946',glow:'#ff9448',glowSize:.75,stars:.06,bands:.6},fog:{color:'#a87f76'},sun:{color:'#ff9a56',power:3.2},fill:{color:'#c98f86',power:.3},air:{sky:'#7a8abc',ground:'#5c4a3e',power:.8},paper:.8},
  night:{sky:{zenith:'#050b20',middle:'#0e1e42',horizon:'#22365c',ground:'#0c1018',glow:'#30508a',glowSize:.25,stars:1,bands:.2},fog:{color:'#1d2a44'},sun:{color:'#9fb8f0',power:.9},fill:{color:'#4a66a8',power:.12},air:{sky:'#4a66a8',ground:'#20242f',power:.55},paper:.72}
 };
 const merge=(a,b)=>{const o={...a};for(const [k,v] of Object.entries(b||{}))o[k]=v&&typeof v==='object'&&!Array.isArray(v)&&!v.isColor&&!v.isVector3&&!v.isQuaternion?merge(a?.[k]&&typeof a[k]==='object'?a[k]:{},v):v;return o};
 const c=(hex,k=1)=>color(hex).multiplyScalar(k),times=k=>s=>s*k,tint=(hex,k=1)=>s=>s.clone().multiply(c(hex,k)),like=(hex,k)=>s=>c(hex,k*Math.max(s.r,s.g,s.b)),polar=(az,el)=>V(Math.sin(az*RAD)*Math.cos(el*RAD),Math.sin(el*RAD),-Math.cos(az*RAD)*Math.cos(el*RAD));
 function uni(w,name){
  const keep=w.hallU||(w.hallU={});if(name in keep)return keep[name];let hit=null;
  w.root.traverse(o=>{if(!hit)for(const m of [].concat(o.material||[]))if(m?.uniforms?.[name]){hit=m.uniforms[name];break}});return keep[name]=hit
 }
 function hidden(w,name){const keep=w.hallU||(w.hallU={});if(name in keep)return keep[name];let hit=null;w.root.traverse(o=>{if(!hit)for(const m of [].concat(o.material||[]))if(m&&Object.hasOwn(m,'onBeforeCompile')){const s={uniforms:{},vertexShader:'',fragmentShader:''};try{m.onBeforeCompile(s)}catch{}if(s.uniforms[name]){hit=s.uniforms[name];break}}});return keep[name]=hit}
 const all=(w,test)=>{const out=[];w.root.traverse(o=>{for(const m of [].concat(o.material||[]))if(m&&!out.some(x=>x.m===m)&&test(m,o))out.push({m,o})});return out};
 const slot=(o,key)=>o&&{o,key,get value(){return o[key]},set value(v){o[key]=v}};
 const slots=(w,name,make)=>(w.hallS||(w.hallS={}))[name]||(w.hallS[name]=make());
 const ROW={
  sunset:{zen:'#0c2148',mid:'#2f5c86',hor:'#8a8d92',glow:'#ff9440',gs:.95,ga:-30,sun:'#ffa35e',si:4.6,sa:-30,se:13,hs:'#7593c8',hg:'#55463c',hi:.72,star:.05,cloud:'#e8905c',cs:.42,lan:.8,fly:.55},
  night:{zen:'#040919',mid:'#0c1b3c',hor:'#1d2f52',glow:'#2a4a80',gs:.22,ga:0,sun:'#9db8ff',si:1.0,sa:70,se:48,hs:'#4a66a8',hg:'#20242f',hi:.52,star:1,cloud:'#2b3c60',cs:.22,lan:1,fly:1},
  morning:{zen:'#2f69ae',mid:'#7daad2',hor:'#dccdc0',glow:'#ffbe68',gs:1.6,ga:38,sun:'#ffcf96',si:4.7,sa:38,se:17,hs:'#a4c2ea',hg:'#7d6a54',hi:1.05,star:0,cloud:'#ffd0a8',cs:.42,lan:.0,fly:0},
  noon:{zen:'#235a9e',mid:'#6fa5d4',hor:'#cddde6',glow:'#fff2da',gs:.3,ga:-12,sun:'#fff3e0',si:5.0,sa:-14,se:60,hs:'#bcd5f2',hg:'#8c7c64',hi:1.2,star:0,cloud:'#f4f6f8',cs:.4,lan:0,fly:0}
 };
 const flat=g=>g.setY(0).normalize();
 const PLACES={
  garden:{
   night:w=>{const k=w.raw.parts?.garden?.time??0;return k>=.2&&k<.8},
   env(h){const r=ROW[h];return {sky:{zenith:r.zen,middle:r.mid,horizon:r.hor,ground:r.hg,glow:r.glow,glowDir:polar(r.ga,1.5),glowSize:.3+.3*r.gs,stars:0},sun:{dir:polar(r.sa,r.se),color:r.sun,power:r.si},air:{sky:r.hs,ground:r.hg,power:r.hi},fog:null,fill:null,
    lamps:s=>s*Math.min(1.4,r.lan/Math.max(.1,w_lan)),paper:{morning:.9,noon:.95,sunset:.8,night:.72}[h]}},
   own(h,w){const r=ROW[h],U=n=>uni(w,n);w_lan=read(U('uLan'))||.8;return [[U('uZen'),c(r.zen)],[U('uMid'),c(r.mid)],[U('uHor'),c(r.hor)],[U('uGlow'),c(r.glow)],[U('uCloud'),c(r.cloud)],[U('uGlowS'),r.gs],[U('uCloudS'),r.cs],[U('uStar'),r.star],[U('uLan'),r.lan],[U('uFly'),r.fly],
    [U('uGlowDir'),polar(r.ga,1.5),'dir'],[U('uKeyDir'),polar(r.sa,r.se),'turn'],[U('uKeyCol'),c(r.sun,r.si),'sun']]}
  },
  wonders:{
   night:()=>true,repaint:'field',
   env(h){if(h==='night')return {same:1};return {sun:{dir:SUN_FIELD[h]},ibl:{morning:.75,noon:.8,sunset:.7}[h],exposure:{morning:.92,noon:.88,sunset:1.05}[h],fog:{density:.0001},paper:{morning:.92,noon:.95,sunset:.85}[h],lamps:s=>s}},
   own(h,w){if(h==='night')return [];const X=field(w),d={morning:[c('#a9c6ea',1.05),c('#8f9068',.42),c('#ffd29a',1.9),c('#efd9c0',1.0),c('#ffbe78',.5),c('#8db4d6',.95),c('#3a6fae',.8)],noon:[c('#bcd6f2',1.2),c('#a2a27a',.5),c('#fff2dc',2.1),c('#d2e2ea',1.05),c('#fff4dc',.12),c('#7fb2dc',.95),c('#2f6cb4',.85)],
     sunset:[c('#8390c4',.5),c('#6a5648',.2),c('#ff9650',1.25),c('#b8786a',.62),c('#ff8c40',1.05),c('#6a6090',.45),c('#1f3160',.5)]}[h];
    return [[X.uHk,1],[X.uHu,d[0]],[X.uHg,d[1]],[X.uHs,d[2]],[X.uHd,V(...SUN_FIELD[h]).normalize(),'dir'],[X.uHh,d[3]],[X.uHw,d[4]],[X.uHm,d[5]],[X.uHz,d[6]],
     [uni(w,'uDim'),s=>{const v=s.clone();v.x*=h==='sunset'?.12:0;v.y*=h==='sunset'?.9:.25;v.w*=h==='sunset'?.05:0;return v}],[uni(w,'uLC'),s=>s.map(x=>x.clone().multiplyScalar(h==='sunset'?.9:.2))],...['uOn','uHal'].map(n=>[uni(w,n),s=>s.map(x=>x*(h==='sunset'?1:.08))])]}
  },
  workshop:{
   env(h,w){const m=Math.sign(w.raw.env?.sun?.dir?.[0]??-1)||-1,s=(x,y,z)=>[m*x,y,z];return {
    morning:{sun:{dir:s(.72,.40,-.40),color:'#ffd6a0',power:5.0},sky:{glowDir:s(.7,.3,-.5)},exposure:1.12},noon:{sun:{dir:s(.36,.88,-.24),power:5.6},sky:{glowDir:s(.4,.8,-.4)},exposure:1.12},
    sunset:{sun:{dir:s(.82,.20,-.40),color:'#ffa566',power:2.7},air:{power:1.0},sky:{glowDir:s(.8,.1,-.4)},exposure:1.2,lamps:[{at:[0,2.55,-1.4],color:'#ffb36a',power:7,reach:9}]},
    night:{sun:{dir:s(.62,.62,-.36),power:1.5},air:{power:.42},ibl:.35,exposure:1.3,bloom:.45,lamps:[{at:[0,2.55,-1.4],color:'#ffae62',power:16,reach:10},{at:[-m*2.6,1.9,1.6],color:'#ffb873',power:7,reach:6}]}}[h]},
   own:(h,w)=>[[uni(w,'sky'),x=>x?.isColor?c(SKY[h].sky.middle):x],[uni(w,'pale'),x=>x?.isColor?c(SKY[h].sky.horizon):x],
    ...slots(w,'own',()=>all(w,m=>m.isMeshStandardMaterial&&m.emissiveIntensity>0&&m.emissive.getHex()).map(x=>slot(x.m,'emissiveIntensity'))).map(x=>[x,times({morning:.9,noon:1,sunset:.5,night:.16}[h])])]
  },
  meeting:{
   night:()=>false,
   env(h,w){const d=w.raw.env.sun.dir;return {morning:{sun:{dir:d,power:1.6},fog:{density:.0024},exposure:.92},noon:{sun:{dir:[-.3,.9,-.3],power:2.0},fog:{density:.0018},exposure:.86},
     sunset:{sky:{zenith:'#141d3a',middle:'#4d4468',horizon:'#d98a5a',ground:'#8a5f58',glow:'#ff9a58',glowDir:d,glowSize:.42,stars:.1,bands:.5},fog:{color:'#8a5f58',density:.0029},sun:{dir:d,color:'#ff8a4a',power:.45},air:{sky:'#4f5f92',ground:'#5a3826',power:.75},exposure:1.02,paper:.72},
     night:{sun:{dir:d,power:.12},air:{ground:'#5a3826',power:.7},fog:{density:.0026},exposure:1.08}}[h]},
   own(h,w){const U=window.MeetingMatter?.light;if(!U)return [];const in_=this.lamps[h][0],lamp=this.lamps[h][1],dim=s=>s.map((x,i)=>x.clone().multiplyScalar(i?lamp:in_));
    return [[U.sky,{morning:c('#b4cbe8',1.7),noon:c('#cfe0f0',2.5),sunset:c('#4f5f92',.62),night:c('#4a66b4',.42)}[h]],[U.glow,{morning:c('#ffd3a0',1.5),noon:c('#fff2dc',1.3),sunset:c('#ff8a4a',.95),night:c('#5c6c98',.12)}[h]],[U.lampCol,dim],[U.bounce,s=>s.clone().multiplyScalar(in_)],
     ...slots(w,'shades',()=>all(w,m=>m.uniforms?.level&&m.uniforms?.hot).filter(x=>new T.Box3().setFromObject(x.o).getCenter(V()).applyMatrix4(w.matrix.clone().invert()).z<-8).map(x=>x.m.uniforms.level)).map(x=>[x,times({morning:.22,noon:.14,sunset:1,night:1}[h])])]},
   lamps:{morning:[.9,.12],noon:[.85,0],sunset:[1,1],night:[1,1]}
  },
  practice:{
   native:{morning:1,noon:1,sunset:0,night:0},
   env(h){return {morning:{sky:{glowDir:[.955,.12,-.29]},sun:{dir:[.62,.46,.42],color:'#ffdba6',power:4.2},exposure:1.0,fog:{density:.0036}},noon:{sun:{dir:[.26,.88,.42],power:5.4},exposure:.95,fog:{density:.003}},sunset:{sky:{glowDir:[-.955,.055,-.29]},sun:{power:0},exposure:1.08,fog:{density:.004}},
     night:{sun:{dir:[.3,.8,.4],power:.35},exposure:1.12,fog:{density:.004}}}[h]},
   own(h,w){const U=n=>uni(w,n),q=a=>new T.Color().setRGB(...a),d={morning:{zen:[1.35,1.62,2.2],east:[2.6,1.9,1.15],west:[1.0,.98,.98],gnd:[2.6,2.0,1.25],wall:[.62,.53,.42],hill:['#7f97a4','#9db1b9','#bccac9','#dad9c8'],wet:0},
      noon:{zen:[2.0,2.4,3.1],east:[1.5,1.45,1.35],west:[1.6,1.55,1.48],gnd:[2.7,2.4,1.9],wall:[.72,.68,.6],hill:['#7e9aa6','#9fb7c0','#bfd0d2','#d8e0dc'],wet:0},
      sunset:{zen:[.72,.80,1.4],east:[.36,.42,.72],west:[3.3,1.65,.95],gnd:[.62,.46,.42],wall:[.19,.13,.13],hill:['#4e5478','#6f688a','#9c7f8c','#c98f7c'],wet:.1},
      night:{zen:[.11,.15,.34],east:[.07,.09,.18],west:[.07,.09,.17],gnd:[.07,.07,.09],wall:[.03,.03,.045],hill:['#0c1426','#121c33','#1a2742','#223252'],wet:.35}}[h],low=c({morning:'#d9cfc4',noon:'#d0dde4',sunset:'#a87f76',night:'#1d2a44'}[h]),X=slots(w,'hills',()=>all(w,m=>m.uniforms?.top&&m.uniforms?.low).map(x=>x.m.uniforms));
    return [[U('uZen'),q(d.zen)],[U('uEast'),q(d.east)],[U('uWest'),q(d.west)],[U('uGnd'),q(d.gnd)],[U('uWall'),q(d.wall)],[U('uWet'),d.wet],[U('uHaze'),low],...X.flatMap((u,i)=>[[u.top,c(d.hill[Math.min(3,i)])],[u.low,low]])]}
  },
  cinema:{
   env(h){return {morning:{sun:{dir:[.62,.34,.6]},exposure:.92,fog:{density:.004}},noon:{sun:{dir:[.3,.88,.35]},exposure:.92,fog:{density:.003}},sunset:{sky:{glowDir:[.4,.05,.9]},sun:{dir:[.62,.24,.6],power:2.2},exposure:1.05,fog:{density:.0052}},night:{sun:{dir:[.4,.7,.5],power:.55},exposure:1.12,fog:{density:.0052}}}[h]},
   repaint:'ridges',lamps:{morning:.15,noon:0,sunset:1,night:1},
   own(h,w){const k={morning:.1,noon:0,sunset:1,night:1.05}[h],R=ridges(w);return [[uni(w,'uBulbs'),s=>s.clone().multiplyScalar(k)],
    ...slots(w,'glass',()=>all(w,(m,o)=>m.isMeshBasicMaterial&&o.isInstancedMesh&&o.geometry.type==='SphereGeometry').map(x=>slot(x.m,'color'))).map(x=>[x,s=>s.clone().multiplyScalar(Math.max(.08,k))]),
    [slots(w,'halo',()=>all(w,m=>m.uniforms?.on&&m.uniforms?.h).map(x=>x.m.uniforms.on))[0],times(k)],[slots(w,'town',()=>all(w,m=>m.uniforms?.px&&!m.uniforms?.on).map(x=>x.m.uniforms.px))[0],times(k>.5?1:0)],[R.uHt,{morning:new T.Color(7.4,4.1,2.7),noon:new T.Color(8.8,5.5,3.8),sunset:c('#ffc9a4',1.35),night:c('#8fa8d8',.5)}[h]]]}
  },
  lighthouse:{
   env(h){return {morning:{sun:{color:'#ffdcae',power:1.7},exposure:1.45},noon:{sun:{color:'#f2f6f4',power:2.1},air:{sky:'#cfdde2',ground:'#66726c',power:2.2},exposure:1.5},sunset:{sun:{color:'#ff9a5a',power:1.3},air:{power:1.25},exposure:1.45},night:{sun:{power:.6},air:{power:1.7},exposure:1.7}}[h]},
   fog:{morning:'#b9b4ab',noon:'#b4c3c6',sunset:'#80686a',night:'#1a2634'},keep:1,
   own(h,w){const U=n=>uni(w,n),d={morning:['#54708a','#5b5f68','#a9adb2','#ffe2ba',1.2,'#b9b4ab',1.0],noon:['#5f88a6','#7a8a90','#c2cdd0','#ffffff',1.3,'#b4c3c6',1.1],sunset:['#39435e','#352f42','#7c6474','#ff9c5c',1.35,'#80686a',.95],night:['#0b1322','#070c16','#1a2536','#364a66',.8,'#1a2634',.9]}[h],k={morning:1,noon:1.15,sunset:.62,night:.2}[h];
    return [[U('zenith'),c(d[0])],[U('cloudD'),c(d[1])],[U('cloudL'),c(d[2])],[U('strip'),c(d[3],d[4])],[U('hazeC'),c(d[5])],[U('bright'),d[6]],...['foamC','deepC','bodyC'].map(n=>[U(n),s=>s.clone().multiplyScalar(k)]),...slots(w,'coast',()=>all(w,m=>m.uniforms?.tone&&m.uniforms?.hazeC).map(x=>x.m.uniforms.tone)).map(x=>[x,times({morning:1,noon:1,sunset:.7,night:.1}[h])])]}
  },
  observatory:{
   night:()=>true,keepSun:1,
   env(h){if(h==='night')return {same:1};return {morning:{sun:{color:'#ffd8a4',power:5.2},air:{power:1.0},exposure:1.1},noon:{sun:{color:'#fff4e0',power:6.2},air:{power:1.25},exposure:1.08},sunset:{sun:{color:'#ff9452',power:4.4},air:{power:.72},exposure:1.15}}[h]},
   lamps:{morning:.3,noon:.2,sunset:1,night:1},
   own(h,w){if(h==='night')return [];const k={morning:3.2,noon:4.4,sunset:1.5}[h];return [[hidden(w,'skyLow'),like(SKY[h].sky.horizon,k)],[hidden(w,'skyHigh'),like(SKY[h].sky.middle,k)],[hidden(w,'bounce'),like({morning:'#ffe0bc',noon:'#f2eee4',sunset:'#ffa878'}[h],k)],
    ...slots(w,'rays',()=>all(w,m=>m.uniforms?.tint&&m.uniforms?.power).map(x=>x.m.uniforms.tint)).map(x=>[x,c({morning:'#ffd8a4',noon:'#fff0d8',sunset:'#ff9c5c'}[h])]),
    ...slots(w,'far',()=>all(w,(m,o)=>o.name==='ridges').map(x=>slot(x.m,'color'))).map(x=>[x,c({morning:'#ffe8d0',noon:'#eef4ff',sunset:'#ffc0a0'}[h],{morning:5,noon:6.5,sunset:2}[h])])]}
  },
  library:{
   night:()=>true,keepSun:1,
   env(h){if(h==='night')return {same:1};return {morning:{sun:{color:'#ffd6a2',power:4.6},air:{sky:'#c9d4e4',ground:'#8f8068',power:3.0},fog:{density:.0045},exposure:1.25,bloom:.3,threshold:1.7,grade:{saturation:.92}},noon:{sun:{color:'#fff2dc',power:4.9},air:{sky:'#dbe5f0',ground:'#9a8d76',power:3.8},fog:{density:.0035},exposure:1.2,bloom:.25,threshold:1.8,grade:{saturation:.95}},
     sunset:{sun:{color:'#ff9550',power:4.6},air:{sky:'#a08fae',ground:'#6e5848',power:1.45},fog:{density:.007},exposure:1.38,grade:{saturation:.88}}}[h]},
   lamps:{morning:.45,noon:.3,sunset:1,night:1},
   own(h,w){if(h==='night')return [];return [[hidden(w,'moonlight'),{morning:c('#ffe4c4',2.6),noon:c('#f0f4f8',3.4),sunset:c('#ffa474',1.5)}[h]],[hidden(w,'shine'),{morning:.55,noon:.4,sunset:.9}[h]],
    ...slots(w,'rays',()=>all(w,m=>m.uniforms?.power&&m.uniforms?.tone).map(x=>x.m.uniforms)).flatMap(u=>[[u.tone,c({morning:'#ffdcae',noon:'#fff0d8',sunset:'#ffa062'}[h])],[u.power,times({morning:.9,noon:.8,sunset:1}[h])]]),
    ...slots(w,'moon',()=>{const l=[];w.root.traverse(o=>{if(o.material?.fragmentShader?.includes('float disc=smoothstep'))l.push(slot(o,'visible'))});return l}).map(x=>[x,false])]}
  },
  hosting:{keepSun:1,baked:1,
   env(h,w,s){const k={morning:.86,noon:1,sunset:.42,night:.13}[h];if(h==='noon')return {same:1};const b=n=>c(SKY[h].sky[n],({morning:1.25,sunset:1.0,night:.9}[h])/k);
    return {same:1,sky:{zenith:b('zenith'),middle:b('middle'),horizon:b('horizon'),ground:b('ground'),glow:b('glow'),stars:h==='night'?1:0},fog:{color:c(SKY[h].fog.color,1.1/k)},exposure:s.exposure*k,grade:{tint:{morning:'#fff2e2',sunset:'#ffcaa6',night:'#a4b8ff'}[h]},paper:s.paper,
     lamps:h==='night'||h==='sunset'?s.lamps.map((l,i)=>({at:l.at,color:l.color,power:Math.max(l.power,h==='night'?i?10:46:12),reach:Math.max(l.reach,12)})):null}},
   own:()=>[]},
  study:{keepSun:1,baked:1,
   env(h,w,s){const k={morning:.94,noon:1.04,sunset:.62,night:.3}[h],b=n=>c(SKY[h].sky[n],2.0/k);if(h==='noon')return {same:1,exposure:s.exposure*k};
    return {same:1,sky:{zenith:b('zenith'),middle:b('middle'),horizon:b('horizon')},exposure:s.exposure*k,grade:{tint:{morning:'#fff0dc',sunset:'#ffccaa',night:'#a8bcff'}[h]}}},
   own:()=>[]},
  night:{night:()=>true,keepSun:1,baked:1,
   env(h){if(h==='night')return {same:1};return {same:1,sky:SKY[h].sky,fog:{color:SKY[h].fog.color},air:{power:{morning:.8,noon:1,sunset:.7}[h],sky:SKY[h].air.sky},paper:{morning:.7,noon:.8,sunset:.5}[h],ibl:.35}},
   lamps:{morning:.6,noon:.5,sunset:1,night:1},
   own(h,w){if(h==='night')return [];const U=n=>uni(w,n),k={morning:9,noon:15,sunset:4.2}[h];return [[U('skyColor'),s=>c({morning:'#ffe2c0',noon:'#e6f0fa',sunset:'#ff9a66'}[h],Math.max(s.r,s.g,s.b)*k)],[U('zenith'),c(SKY[h].sky.middle,h==='sunset'?.8:1)],[U('horizon'),c(SKY[h].sky.horizon,h==='sunset'?.8:1)],[U('glowC'),s=>s.clone().multiplyScalar(h==='sunset'?2:.5)],[U('haze'),c(SKY[h].fog.color)],
     [U('amount'),s=>{const v=s.clone();v.y*=h==='sunset'?.7:.12;return v}]]}
  }
 };
 let w_lan=.8;const SUN_FIELD={morning:[-.62,.34,-.70],noon:[.30,.90,-.30],sunset:[-.42,.13,-.90],night:[.45,.75,-.35]};
 const HEAD='uniform float uHk;uniform vec3 uHu,uHg,uHs,uHd,uHh,uHw,uHm,uHz;\n';
 const field=w=>w.hallX||(w.hallX={uHk:{value:0},uHu:{value:color(0)},uHg:{value:color(0)},uHs:{value:color(0)},uHd:{value:V(0,1,0)},uHh:{value:color(0)},uHw:{value:color(0)},uHm:{value:color(0)},uHz:{value:color(0)}});
 const ridges=w=>w.hallX||(w.hallX={uHt:{value:new T.Color(1,1,1)}});
 const REPAINT={
  field:{test:m=>m.fragmentShader?.includes('vec3 nightLight(vec3 n){')||m.vertexShader?.includes('vec3 nightLight(vec3 n){'),of:field,text:s=>!s.includes('vec3 nightLight(vec3 n){')?s:s
   .replace('vec3 nightLight(vec3 n){',()=>HEAD+'vec3 nightLight0(vec3 n){').replace('vec4 pathAt(vec3 p){',()=>'vec3 nightLight(vec3 n){return uHk<=0.?nightLight0(n):mix(nightLight0(n),uDim.z*(mix(uHg,uHu,n.y*.5+.5)+uHs*max(dot(n,uHd),0.)),uHk);}\nvec4 pathAt(vec3 p){')
   .replace('vec3 horizonCol(vec3 d){',()=>'vec3 horizonCol0(vec3 d){').replace('vec3 air(vec3 c, vec3 p){',()=>'vec3 horizonCol(vec3 d){if(uHk<=0.)return horizonCol0(d);float a=max(dot(normalize(d.xz+1e-5),normalize(uHd.xz+1e-5)),0.);return mix(horizonCol0(d),uDim.z*(uHh+uHw*pow(a,5.)),uHk);}\nvec3 air(vec3 c, vec3 p){')
   .replace(/(vec3 c=textureLod\(uSky,[^\n]*uDim\.z;)/,(_,a)=>a+'if(uHk>0.){float y=max(d.y,0.);vec3 s=mix(horizonCol(d),uHm,smoothstep(0.,.20,y));s=mix(s,uHz,smoothstep(.12,.7,y));c=mix(c,uDim.z*s,uHk);}')},
  ridges:{test:m=>m.fragmentShader?.includes('gl_FragColor=vec4(k,1.);')&&m.uniforms?.uBulbs,of:ridges,text:s=>s.includes('gl_FragColor=vec4(k,1.);')?'uniform vec3 uHt;'+s.replace('gl_FragColor=vec4(k,1.);','gl_FragColor=vec4(k*uHt,1.);'):s}
 };
 function repaint(w){
  const kind=PLACES[w.id]?.repaint;if(!kind||w.hallDone)return w.hallReady||null;w.hallDone=true;
  const R=REPAINT[kind],X=R.of(w),pairs=new Map(),list=[];
  w.root.traverse(o=>{if(!o.material||Array.isArray(o.material)||!R.test(o.material))return;
   const m=o.material;if(!pairs.has(m)){
    Object.assign(m.uniforms,X);const n=new T.ShaderMaterial({uniforms:m.uniforms,vertexShader:R.text(m.vertexShader),fragmentShader:R.text(m.fragmentShader),defines:m.defines});
    for(const k of Object.keys(m))if(!['uuid','version','type','vertexShader','fragmentShader','_listeners'].includes(k)&&(m[k]===null||typeof m[k]!=='object'&&typeof m[k]!=='function')&&n[k]!==m[k])n[k]=m[k];
    pairs.set(m,n)}
   list.push([o,m,pairs.get(m)])});
  const put=n=>{for(const x of list)x[0].material=x[n]};
  if(!J.gpu||!w.ready&&!w.weight){put(2);return null}
  try{
   const was=J.gpu.getRenderTarget(),t=J.prewarm.rt||(J.prewarm.rt=new T.WebGLRenderTarget(32,18,{type:T.HalfFloatType}));put(2);J.gpu.setRenderTarget(t);const built=J.gpu.compileAsync(w.root,J.cam,J.scene);J.gpu.setRenderTarget(was);put(1);
   return w.hallReady=built.then(()=>{put(2);w.hallReady=null},()=>{put(2);w.hallReady=null})
  }catch(e){put(2);return null}
 }
 const turn=new T.Quaternion();
 const paint=(o,w)=>{
  for(const [p,names] of [['sky',['zenith','middle','horizon','ground','glow']],['fog',['color']],['sun',['color']],['fill',['color']],['air',['sky','ground']],['grade',['tint']]])if(o[p])for(const n of names)if(typeof o[p][n]==='string')o[p][n]=color(o[p][n]);
  for(const [p,n] of [['sky','glowDir'],['sun','dir'],['fill','dir']]){const d=o[p]?.[n];if(d&&!d.settled){const v=(Array.isArray(d)?V(...d):d.clone()).normalize();if(w.raw.dome||w.id==='wonders')v.applyQuaternion(turn.setFromRotationMatrix(w.matrix));o[p]={...o[p],[n]:v}}}
  return o
 };
 function scriptEnv(w){
  const s=w.env,l=s.live,e={...s};if(!l)return e;delete e.live;
  if(l.sun){const d=l.sun.position.clone();if(l.sun.target)d.sub(l.sun.target.position);e.sun={dir:d.applyQuaternion(l.turn).normalize(),color:l.sun.color.clone(),power:l.sun.intensity}}
  if(l.air)e.air={sky:l.air.color.clone(),ground:l.air.groundColor.clone(),power:l.air.intensity};
  e.lamps=l.lamps.slice(0,2).map(p=>({at:p.position.clone(),color:p.color.clone(),power:p.intensity,reach:p.distance||12}));return e
 }
 function hourEnv(w,h,base){
  if(h==='script')return base;const P=PLACES[w.id],own=P.env(h,w,base),more={...own};let sky=own.same?{}:{...SKY[h]};
  if(P.fog)sky=merge(sky,{fog:{color:P.fog[h]}});
  for(const k of ['fog','fill'])if(k in more&&more[k]===null){delete more[k];delete sky[k]}
  const lampOf=more.lamps;delete more.lamps;delete more.same;
  const o=merge(sky,more);if(!own.same&&o.exposure===undefined)o.exposure=base.exposure;
  const e=merge(base,paint(o,w));delete e.environment;if(e.paper!==undefined&&P.baked)e.paper=o.paper??base.paper;
  const k=P.lamps?.[h];e.lamps=Array.isArray(lampOf)?lampOf.map(l=>({at:Array.isArray(l.at)?V(...l.at):l.at,color:typeof l.color==='string'?color(l.color):l.color,power:l.power,reach:l.reach})):base.lamps.map((l,i)=>({...l,power:typeof lampOf==='function'?lampOf(l.power):l.power*((Array.isArray(k)?k[i]:k)??1)}));
  return e
 }
 const isNight=(w,h)=>h==='script'?!!PLACES[w.id]?.night?.(w):h==='night';
 const lampsOf=(a,b,k)=>[0,1].map(i=>{const x=a[i],y=b[i];if(!x&&!y)return null;const near=k<.5?x||y:y||x,p=mix(x?.power||0,y?.power||0,k);return {...near,color:x&&y?x.color.clone().lerp(y.color,k):near.color,power:x&&y&&x.at.distanceTo(y.at)>.5?p*Math.abs(2*k-1):p}}).filter(Boolean);
 const same=(a,b)=>a===b||a&&b&&(Array.isArray(a)?a.length===b.length&&a.every((x,i)=>same(x,b[i])):!!a.equals&&a.equals(b));
 const copy=v=>Array.isArray(v)?v.map(copy):v?.clone?v.clone():v;
 const write=(s,v)=>{const o=s.value;if(Array.isArray(o))v.forEach((x,i)=>{o[i]?.copy?o[i].copy(x):o[i]=x});else if(o?.copy)o.copy(v);else s.value=v};
 const read=s=>s?.value;
 const between=(a,b,k)=>typeof a==='number'?mix(a,b,k):typeof a==='boolean'?k<.5?a:b:Array.isArray(a)?a.map((x,i)=>between(x,b[i]??x,k)):a.clone().lerp(b,k);
 function lift(w){const l=w.hallOn;if(!l)return;for(const [s,x] of l)if(same(s.value,x.put))write(s,x.kept);w.hallOn=null}
 const cloud=(k,cross)=>cross?Math.abs(2*k-1):.12+.88*Math.abs(2*k-1);
 function lay(w){
  const P=PLACES[w.id],{from,to}=fromTo,k=fromTo.k;if(!P)return;
  const list=h=>new Map(h==='script'?[]:P.own(h,w).filter(x=>x[0]).map(x=>[x[0],x])),A=list(from),B=list(to),on=new Map(),cross=isNight(w,from)!==isNight(w,to)&&k<1;
  const value=(x,s)=>x===undefined?s:typeof x[1]==='function'?x[1](s):x[1];
  const both=new Set([...A.keys(),...B.keys()]),swing=k<1&&[...both].some(s=>(B.get(s)||A.get(s))[2]==='turn'&&value(A.get(s),s.value).distanceTo(value(B.get(s),s.value))>.05);
  for(const s of both){
   const kept=copy(s.value),how=(B.get(s)||A.get(s))[2],a=value(A.get(s),kept),b=value(B.get(s),kept);if(a===undefined||b===undefined)continue;let v;
   if(how==='turn')v=copy(k<.5?a:b);else if(how==='dir')v=cross?copy(k<.5?a:b):a.clone().lerp(b,k).normalize();else{v=k>=1?copy(b):k<=0?copy(a):between(a,b,k);if(how==='sun'&&(cross||swing))v.multiplyScalar(cloud(k,cross))}
   write(s,v);on.set(s,{kept,put:copy(v)})
  }
  w.hallOn=on
 }
 const DAY={morning:1,noon:1,sunset:.35};let sky=null;const active=()=>fromTo.from!=='script'||fromTo.to!=='script';
 function beat(){
  if(fromTo.k<1&&!fromTo.waiting){fromTo.k=Math.min(1,Math.max(0,(J.clock.time()-fromTo.at)/GLIDE));if(fromTo.k>=1)fromTo.from=fromTo.to}
  const day=window.JourneyWords?.day;if(day)day.value=mix(DAY[fromTo.from]||0,DAY[fromTo.to]||0,fromTo.k)
 }
 function dial(side){
  const w=J.worlds.get(side.id)===side?side:null;if(!w||!PLACES[w.id])return side;
  lift(w);const base=scriptEnv(w),{from,to}=fromTo,k=ease(fromTo.k);lay(w);
  const a=hourEnv(w,from,base),b=from===to?a:hourEnv(w,to,base),still=from===to||fromTo.k>=1;let e;
  if(still)e=b;else{
   e=sky.blend(a,b,k);e.lamps=lampsOf(a.lamps,b.lamps,k);const cross=isNight(w,from)!==isNight(w,to);if(cross||a.sun.dir.distanceTo(b.sun.dir)>.05){e.sun.dir=(k<.5?a:b).sun.dir.clone();e.sun.power*=cloud(k,cross)}
   e.ibl*=.35+.65*Math.abs(2*k-1)
  }
  const h=k<.5?from:to;if(h==='script'&&w.env.environment)e.environment=w.env.environment;
  if(J.mode==='map')e.fog={...e.fog,density:w.env.fog.density};
  const key=h==='script'?side.key:side.key+'@'+h,box=e.shadow;
  if(key!==side.key){const id=key+'/'+box.r;if(!sky.shades.has(id))sky.shades.set(id,sky.shade(side.key,box.r,box.size))}
  return {id:side.id,key,env:e,matrix:side.matrix}
 }
 const Make=window.JourneySky;
 if(J.gpu)console.warn('journey: the hall came too late; the hour cannot be changed in this page');
 else window.JourneySky=function(gpu,scene){
  sky=Make(gpu,scene);const set=sky.set,ibl=sky.ibl;
  sky.set=function(a,b,k,...more){
   beat();if(!active())return set(a,b,k,...more);
   const x=dial(a),y=b===a?x:dial(b);return set(x,y,k,...more)
  };
  sky.ready=ibl;sky.ibl=(key,e)=>{const w=J.worlds.get(key);return active()&&w&&w.env===e&&fromTo.k>=1&&PLACES[key]?ibl(key+'@'+fromTo.to,hourEnv(w,fromTo.to,scriptEnv(w))):ibl(key,e)};
  return sky
 };
 const NATIVE=w=>PLACES[w.id]?.native?.[state.hour];
 function meet(w){
  if(!w?.raw||w.hallMet||!PLACES[w.id])return;w.hallMet=true;
  for(const n of ['update','scene','cue']){const f=w.raw[n];if(typeof f==='function')w.raw[n]=function(...a){lift(w);
   if(n==='scene')w.hallScene=a;
   const native=PLACES[w.id].native;if(native&&NATIVE(w)!==undefined){if(n==='cue'&&a[0]==='hour'){w.hallCue=a;return}const r=f(...a);if(n==='scene')own_hour(w,!!a[0]?.jump);return r}
   if(native&&n==='cue'&&a[0]==='hour')w.hallCue=a;else if(native&&n==='scene')w.hallCue=null;
   return f(...a)}}
  repaint(w);
  if(state.hour!=='script'&&NATIVE(w)!==undefined)own_hour(w,true)
 }
 function own_hour(w,jump){const p=w.raw.parts,h=NATIVE(w);if(!p?.want)return;p.want.hour=h;p.want.level=p.want.level.map((_,i)=>i>5&&i<9?0:h<.99?1:0);if(jump)w.raw.update(12,0,{rest:true})}
 function give_back(w){if(w.hallScene){const [a]=w.hallScene,c=w.hallCue;w.raw.scene({...a,jump:false});if(c)w.raw.cue(...c)}}
 for(const w of J.worlds.values())meet(w);
 {const put=J.worlds.set;J.worlds.set=function(k,w){const r=put.call(this,k,w);try{meet(w)}catch(e){console.warn('journey: hall: '+e.message)}return r}}
 let given={},own=false;
 function save(){}
 function bed(x,{keep=true}={}){const v=okBed(x);if(!v||v===state.bed)return state.bed;state.bed=v;if(keep)save();window.JourneySound?.tick?.();show();return v}
 function hour(x,{keep=true,now=false}={}){
  const h=okHour(x);if(!h||h===state.hour)return state.hour;
  const from=fromTo.k>=1?fromTo.to:fromTo.k<.5?fromTo.from:fromTo.to;state.hour=h;if(keep)save();
  const hidden=now||J.mode==='idle'||!motionOK(),ready=[];
  for(const w of J.worlds.values()){if(h!=='script'){const r=repaint(w);if(r&&!hidden)ready.push(r)}if(PLACES[w.id]?.native){if(h==='script')give_back(w);else own_hour(w,hidden)}}
  if(!hidden&&sky&&h!=='script')for(const w of new Set([J.worlds.get(J.plans().get(current()?.uid)?.world),J.worlds.get(window.JOURNEY_REGISTRY.hub)]))if(w&&PLACES[w.id])ready.push(new Promise(done=>setTimeout(()=>{try{lift(w);const e=hourEnv(w,h,scriptEnv(w));sky.ready(w.key+'@'+h,e)}catch{}done()},30)));
  const turn=++fromTo.waiting,go=()=>{if(turn!==fromTo.turn)return;fromTo.waiting=0;Object.assign(fromTo,{from:hidden?h:from,to:h,at:J.clock.time(),k:hidden?1:0});if(h==='script'&&hidden)for(const w of J.worlds.values())lift(w);if(!motionOK()&&S?.show&&!S.busy)window.restStage?.()};
  fromTo.turn=turn;if(ready.length)Promise.all(ready).then(go);else go();
  show();return h
 }
 let deck=null;
 function open_(){
  if(typeof S==='undefined'||!S.d||deck===S.d.id)return;deck=S.d.id;
  const j=S.d.journey||{},a={bed:okBed(query.get('bed')),hour:okHour(query.get('hour'))},d={bed:okBed(j.bed),hour:okHour(j.hour)};let m={};
  own=!!(a.bed||a.hour||d.bed||d.hour);given={address:a,lecture:d,remembered:m};
  bed(a.bed||d.bed||okBed(m.bed)||'on',{keep:false});hour(a.hour||d.hour||okHour(m.hour)||'script',{keep:false})
 }
 const CSS=`#hallPanel{position:fixed;left:18px;bottom:64px;z-index:16;direction:rtl;font:500 14px/1.3 "Heebo","Assistant","Segoe UI",sans-serif;color:#f3ead9;background:#001929e8;border-radius:12px;padding:10px 12px 9px;box-shadow:0 2px 19px #0004;display:grid;gap:8px}
#hallPanel[hidden]{display:none}#hallPanel div{display:flex;gap:4px;align-items:center}#hallPanel span{min-width:74px;opacity:.75}
#hallPanel button{font:inherit;color:inherit;background:none;border:0;border-radius:8px;padding:5px 9px;cursor:pointer}#hallPanel button:hover{background:#fff2}#hallPanel button[aria-pressed=true]{background:#ffd9a0;color:#1b1408}#hallPanel button:focus-visible{outline:2px solid #ffd9a0}
#journeyHall svg{display:block}#journeyHall[data-on=true]{color:#ffd9a0}`;
 const panels=new Map();let timer=0;
 function build(doc){
  if(panels.has(doc))return panels.get(doc);
  const st=doc.createElement('style');st.textContent=CSS;doc.head.append(st);
  const el=doc.createElement('div');el.id='hallPanel';el.hidden=true;el.setAttribute('role','group');el.setAttribute('aria-label','קולות רקע ושעה');
  const row=(label,list)=>{const r=doc.createElement('div'),s=doc.createElement('span');s.textContent=label;r.append(s);for(const [text,key,pick,on] of list){const b=doc.createElement('button');b.type='button';b.textContent=text;b.title='מקש '+key;b.onclick=e=>{e.stopPropagation();pick();b.blur();linger()};b.on=on;r.append(b)}el.append(r)};
  row('קולות רקע:',[['פועל','0',()=>bed('on'),()=>state.bed==='on'],['כבוי','0',()=>bed('off'),()=>state.bed==='off']]);
  row('שעה:',HOURS.map((h,i)=>[NAMES[h],String(i+1),()=>hour(h),()=>state.hour===h]));
  el.onpointermove=linger;doc.body.append(el);panels.set(doc,el);return el
 }
 const linger=()=>{clearTimeout(timer);timer=setTimeout(close,7000)};
 function close(){clearTimeout(timer);for(const p of panels.values())p.hidden=true}
 const shown=()=>[...panels.values()].some(p=>!p.hidden);
 function toggle(doc=document){const p=build(doc),on=p.hidden;close();if(on){p.hidden=false;linger()}show();return on}
 const button=document.createElement('button');button.id='journeyHall';button.type='button';
 button.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/></svg>';
 button.onclick=e=>{e.stopPropagation();toggle();button.blur()};
 function show(){
  const text='קולות רקע: '+(state.bed==='on'?'פועל':'כבוי')+' · שעה: '+NAMES[state.hour];button.title=text+' (H)';button.setAttribute('aria-label',button.title);button.dataset.on=String(state.bed==='off'||state.hour!=='script');
  for(const p of panels.values())for(const b of p.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.on()))
 }
 function key(e){
  if(e.ctrlKey||e.altKey||e.metaKey||typeof S==='undefined'||!S.show||document.querySelector('#dialog')?.open||e.target?.matches?.('textarea,input,select'))return;
  const open=shown(),n=/^(?:Digit|Numpad)([0-5])$/.exec(e.code)?.[1];
  if(e.code==='KeyH'&&!e.shiftKey){if(!e.repeat)toggle(e.view?.document===panelDoc()?panelDoc():document)}
  else if(open&&n!==undefined){if(!e.repeat){n==='0'?bed(state.bed==='on'?'off':'on'):hour(HOURS[n-1]);linger()}}
  else if(open&&e.key==='Escape')close();
  else return;
  e.preventDefault();e.stopImmediatePropagation()
 }
 const panelDoc=()=>{try{return typeof presenter!=='undefined'&&presenter&&!presenter.closed?presenter.document:null}catch{return null}};
 window.addEventListener('keydown',key,true);document.addEventListener('pointerdown',e=>{if(shown()&&!e.target.closest?.('#hallPanel,#journeyHall'))close()},true);
 let known=null,page=null;
 const watch=()=>{try{
  open_();if(!button.isConnected)(document.querySelector('#journeySound')||document.querySelector('#showMap'))?.before(button);
  let w=null;try{w=frame.contentWindow}catch{}const d=w&&(()=>{try{return w.document}catch{return null}})();if(d&&d!==page){page=d;d.addEventListener('keydown',key,true)}
  const p=panelDoc();if(p&&p!==known){known=p;p.defaultView.addEventListener('keydown',key,true)}else if(!p&&known){panels.delete(known);known=null}
 }catch(e){}};
 show();watch();setInterval(watch,400);
 return {HOURS,state,bed,hour,toggle,close,
  get quiet(){return state.bed==='off'||!!window.JourneyEnding?.hush},get crickets(){return state.hour==='script'||state.hour==='night'},
  inspect:()=>({...state,...fromTo,given,panel:shown(),places:Object.keys(PLACES),laid:[...J.worlds.values()].filter(w=>w.hallOn).map(w=>[w.id,w.hallOn.size])})}
})();
