
window.atriumTour=(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,mix,clamp,ease,span,load}=K,C=window.JourneyCamera,PI=Math.PI;
 const REG=window.JOURNEY_REGISTRY,ASPECT=16/9;
 const stageBox=document.querySelector('#screen');
 const canvas=Object.assign(document.createElement('canvas'),{id:'journeyCanvas',hidden:true,tabIndex:-1});
 const title=document.createElement('div');title.id='journeyTitle';title.hidden=true;title.innerHTML='<div><small></small><strong></strong></div>';
 const pins=document.createElement('div');pins.id='journeyPins';pins.hidden=true;
 stageBox.append(canvas,title,pins);
 const plates=[window.JourneySheet.plate(stageBox),window.JourneySheet.plate(stageBox)];
 const cam=new T.PerspectiveCamera(40,ASPECT,.1,900),eye=new T.PerspectiveCamera(40,ASPECT,.1,900);
 const LOOK=new URLSearchParams(location.search).get('look')||REG.look;
 if(LOOK==='lookdev')for(const table of [REG.worlds,REG.objects,REG.figures])for(const x of Object.values(table))if(x.next)Object.assign(x,x.next);
 if(LOOK==='lookdev')for(const [id,x] of Object.entries(REG.worlds))if(x.status==='sketch'&&window.JourneyRooms?.[id])Object.assign(x,window.JourneyRooms[id],{place:{...x.place,...window.JourneyRooms[id].place}});
 let loaded=false;JourneyNear.base(REG,load).then(()=>{loaded=true;if(typeof S!=='undefined'&&S.show&&!S.busy&&mode==='idle')window.restStage?.()});
 const clock={manual:false,now:0,queue:[],ask(fn){if(clock.manual)clock.queue.push(fn);else return requestAnimationFrame(fn)},
  time:()=>clock.manual?clock.now:performance.now(),
  hold(on=true){clock.now=performance.now();clock.manual=on;clock.queue=[];wake()},
  step(ms){clock.now+=ms;const q=clock.queue;clock.queue=[];for(const f of q)f(clock.now)}};
 const late={n:0,on:false,all:0,made:[],mine:new Set(),into:null,busy:()=>false,due:()=>false};
 function patient(gl){
  const side=gl.getExtension('KHR_parallel_shader_compile'),get=gl.getProgramParameter,link=gl.linkProgram,draw1=gpu.renderBufferDirect,built=new WeakSet(),line=[],NOT_YET={};let now=null,soon=0;
  const look=()=>{soon=0;
   if(now&&gl.getSyncParameter(now.fence,gl.SYNC_STATUS)===gl.SIGNALED){gl.deleteSync(now.fence);built.add(now.p);now=null}
   if(!now&&line.length&&mode!=='ride'&&mode!=='tour'){const p=line.shift();link.call(gl,p);now={p,fence:gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)};gl.flush()}
   if(now||line.length)soon=setTimeout(look,now?12:120)
  };
  const there=p=>{
   if(built.has(p))return true;if(side){if(!get.call(gl,p,side.COMPLETION_STATUS_KHR))return false;built.add(p);return true}
   if(late.into){late.into.add(p);const i=line.indexOf(p);if(i>0)line.unshift(...line.splice(i,1))}if(!soon)soon=setTimeout(look,0);return false
  };
  if(!side){late.busy=()=>!!now||line.length>0;late.due=()=>{for(const p of late.mine)if(!built.has(p))return true;return false};gl.linkProgram=p=>{line.push(p);if(!soon)soon=setTimeout(look,0)}}
  gl.getProgramParameter=function(p,k){
   if(!built.has(p)){
    if(late.on&&k===gl.ACTIVE_UNIFORMS){if(!there(p))throw NOT_YET}
    else if(!side){const i=line.indexOf(p);if(i>=0){line.splice(i,1);link.call(gl,p)}}
   }
   return get.call(gl,p,k)
  };
  gpu.renderBufferDirect=function(...a){if(!late.on)return draw1.apply(gpu,a);try{draw1.apply(gpu,a)}catch(e){if(e!==NOT_YET)throw e;late.n++;late.all++}}
 }
 const gently=what=>{const was=late.on;late.on=true;try{return what()}finally{late.on=was}},pause=ms=>new Promise(done=>setTimeout(done,ms));
 const stillEl=Object.assign(document.createElement('img'),{id:'journeyStill',alt:'',hidden:true,decoding:'sync'});stillEl.setAttribute('aria-hidden','true');stageBox.insertBefore(stillEl,title);
 let covered=null,leaving=0;
 const stillOf=(item,k=S.k)=>{const p=plansNow().get(item?.uid);return !p||p.steps?.[k]||window.JourneyFree?.on?null:window.JourneyStills?.of(item.uid,k)||null};
 const placeReady=item=>{const p=plansNow().get(item?.uid),w=p&&worlds.get(p.world);if(!w?.ready)return false;if(!p.object)return true;const o=objects.get(p.world+'/'+p.station+'/'+p.object);return o===null||!!o?.ready};
 function cover(item){
  const pic=stillOf(item);if(!pic){uncover(true);return false}
  clearTimeout(leaving);stillEl.classList.remove('going');if(stillEl.getAttribute('src')!==pic.src)stillEl.src=pic.src;stillEl.hidden=false;canvas.style.visibility='hidden';covered={uid:item.uid,pic};return true
 }
 function uncover(now){
  if(!covered)return;covered=null;canvas.style.visibility='';clearTimeout(leaving);if(now){stillEl.hidden=true;return}
  stillEl.classList.add('going');leaving=setTimeout(()=>{stillEl.hidden=true;stillEl.classList.remove('going')},650)
 }
 function early(item){
  const p=plansNow().get(item?.uid);if(!p||p.content==='full'||!cover(item))return false;
  const {m}=covered.pic,b=studioPlane.bounds||{x:0,y:0,s:1},pane=p.content!=='world';
  mode='idle';loop++;resting=null;stageBox.classList.remove('journeyRide');stageBox.classList.add('journeyRest');stageBox.classList.toggle('journeyObject',!pane);title.hidden=true;for(const x of plates)x.pin(null);
  if(pane&&m){surface.style.setProperty('--projection',`translate(${b.x}px,${b.y}px) scale(${b.s}) ${m}`);surface.style.opacity='1'}
  return true
 }
 function picture(quality=.82){
  if(mode!=='rest'||!resting||settle)return null;restFrame(0);if(late.n||covered)return null;
  return {src:canvas.toDataURL('image/webp',quality),m:resting.wantsSheet?sheets[0].matrix(cam):'',size:[canvas.width,canvas.height]}
 }
 let gpu=null,scene,sky,post,land,lost=false,unavailable=false;
 const worlds=new Map(),objects=new Map(),people=new Map(),seen=new Set(),visited=new Set(),timers=[];
 let plans=new Map(),planKey='',sheets=null;
 let mode='idle',ride=null,resting=null,last=null,loop=0,previous=null,T0=0,lastStep='';
 const quality={scales:[1,.85,.7,.58],tier:0,restFps:30,avg:16.7,slow:0,fast:0,patience:12000,calls:0,triangles:0,cpu:0,frames:0,samples:4,changes:[],changed:0,locked:false};
 function init(){
  if(gpu)return !lost;
  if(unavailable||!loaded)return false;
  const context=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'default'});
  if(!context){unavailable=true;return false}
  gpu=new T.WebGLRenderer({canvas,context,alpha:true,antialias:false});
  gpu.debug.checkShaderErrors=false;gpu.setPixelRatio(1);gpu.info.autoReset=false;gpu.toneMapping=T.NoToneMapping;
  const probe=context.getExtension('WEBGL_debug_renderer_info');
  gpu.name=probe?String(context.getParameter(probe.UNMASKED_RENDERER_WEBGL)):'';
  gpu.cpu=/swiftshader|llvmpipe|basic render/i.test(gpu.name);
  if(gpu.cpu){quality.tier=3;quality.restFps=10}else patient(context);gpu.late=late;
  gpu.shadowMap.enabled=!gpu.cpu;gpu.shadowMap.type=T.PCFShadowMap;gpu.shadowMap.autoUpdate=false;
  scene=new T.Scene();scene.matrixAutoUpdate=scene.matrixWorldAutoUpdate=false;sky=window.JourneySky(gpu,scene);post=window.JourneyPost(gpu);if(!gpu.cpu)post.ready?.();
  land=makeLand();sheets=[window.JourneySheet.make(3.3),window.JourneySheet.make(3.3)];
  for(const s of sheets){s.root.visible=false;scene.add(s.root)}
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;if(ride)finishMovie(true);else sleep()});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;for(const s of sky.shades.values())s.needsUpdate=true;if(!S.busy)restStage()});
  resize();return true
 }
 let sized='';
 function resize(force){
  if(!gpu)return;
  const box=S?.show?[stageBox.clientWidth,stageBox.clientHeight]:[screen.width,screen.height];
  const css=Math.min(1920,Math.max(640,Math.min(box[0],box[1]*ASPECT)*devicePixelRatio)),level=String(quality.samples);
  const w=Math.round(css/16)*16,h=Math.round(w/ASPECT);
  if(!force&&sized===level&&canvas.width>=w&&canvas.width<w*1.5)return;
  sized=level;gpu.setSize(w,h,false);post.size(w,h,gpu.cpu?0:quality.samples);sky.starScale.value=h/1080
 }
 function placeOf(cfg,door){
  const a=cfg.place.angle*PI/180,d=cfg.place.distance,m=new T.Matrix4().makeRotationY(d?-a:0).setPosition(Math.sin(a)*d,0,-Math.cos(a)*d);
  return door?m.multiply(new T.Matrix4().makeTranslation(-door[0],1.7-door[1],-door[2])):m
 }
 function makeLand(){
  const tex=K.canvasTexture(256,256,(c,w)=>{const r=K.chance(3);c.fillStyle='#d6d6d6';c.fillRect(0,0,w,w);for(let i=0;i<2600;i++){const s=170+r()*85;c.fillStyle=`rgba(${s},${s},${s},.25)`;c.beginPath();c.arc(r()*w,r()*w,1+r()*5,0,7);c.fill()}},{repeat:true});tex.repeat.set(70,70);
  const ground=new T.Mesh(new T.CircleGeometry(230,64),new T.MeshLambertMaterial({map:tex}));ground.rotation.x=-PI/2;ground.position.y=-.012;ground.receiveShadow=true;const group=new T.Group();scene.add(group);group.add(ground);
  const ridges=[];
  [[74,5.5,1],[112,11,2],[160,19,3]].forEach(([q,high,seed])=>{
   const g=new T.CylinderGeometry(q,q*1.02,1,180,1,true),p=g.attributes.position;
   for(let i=0;i<p.count;i++)if(p.getY(i)>0){const a=Math.atan2(p.getX(i),p.getZ(i));p.setY(i,high*(.42+.3*Math.sin(a*3+seed*2)+.18*Math.sin(a*7+seed)+.09*Math.sin(a*17+seed*5)+.03*Math.sin(a*43)))}else p.setY(i,-1);
   g.computeVertexNormals();ridges.push({geo:g})
  });
  const far=K.merge(ridges,new T.MeshLambertMaterial({side:T.DoubleSide}));far.castShadow=far.receiveShadow=false;far.frustumCulled=false;group.add(far);
  const stones=[],r=K.chance(21);
  for(const [id,cfg] of Object.entries(REG.worlds)){
   const a=cfg.place.angle*PI/180,end=cfg.place.distance-cfg.place.radius;
   if(!cfg.place.distance||cfg.way)continue;
   for(let d=9.2;d<end+.4;d+=.62)for(const side of [-1,1])stones.push([id,Math.sin(a)*d+Math.cos(a)*side*(.42+r()*.12),-Math.cos(a)*d+Math.sin(a)*side*(.42+r()*.12),a+(r()-.5)*.5,.8+r()*.4])
  }
  for(let i=0;i<84;i++){const a=i/84*2*PI;for(const q of [7.95,8.65])stones.push(['hub',Math.sin(a)*q,-Math.cos(a)*q,a+(r()-.5)*.5,.75+r()*.4])}
  const mesh=new T.InstancedMesh(new T.CylinderGeometry(.27,.3,.05,9),new T.MeshLambertMaterial(),stones.length),o=new T.Object3D();
  stones.forEach(([,x,z,a,s],i)=>{o.position.set(x,.004,z);o.rotation.y=a;o.scale.set(s,1,s*.8);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(.75,.75,.75))});
  mesh.receiveShadow=true;mesh.frustumCulled=false;group.add(mesh);
  return {group,paint(e){ground.material.color.copy(e.land.color);far.material.color.copy(e.land.color);mesh.material.color.copy(e.land.path)},
   remember(){stones.forEach(([id],i)=>mesh.setColorAt(i,visited.has(id)?new T.Color(1.35,1.22,1):new T.Color(.75,.75,.75)));mesh.instanceColor.needsUpdate=true}}
 }
 function make(table,name,args){
  const maker=table[name];
  if(!maker)throw Error('module '+name+' is not loaded');
  const t=performance.now(),x=maker.create(...args);late.made.push([name,Math.round(performance.now()-t)]);return x
 }
 const reading=()=>{const j=typeof S!=='undefined'&&S.d?.journey||{},lang=j.lang==='en'?'en':'he',dir=j.dir==='ltr'||j.dir==='rtl'?j.dir:lang==='en'?'ltr':'rtl';return {lang,dir,next:dir==='rtl'?'left':'right'}};
 const context=(more={})=>({T,kit:K,registry:REG,quality,direction:reading(),...more});
 const onRoute2=()=>{const used=new Set();for(const p of plansNow().values())if(!p.hidden)used.add(p.world);return {...REG,worlds:Object.fromEntries(Object.entries(REG.worlds).filter(([k,x])=>!x.late||used.has(k)))}};
 function world(id){
  if(worlds.has(id))return worlds.get(id);
  JourneyNear.must(id);
  const cfg=REG.worlds[id],over=S.d?.journey?.worlds?.[id]||{};
  let raw;
  const self={},args=options=>[context({id,...(id===REG.hub&&{registry:onRoute2()}),place:cfg.place,stations:Object.keys(cfg.stations).filter(k=>!cfg.stations[k].board),light:env=>{if(self.w)light(self.w,{...self.w.raw.env,...env})}}),options];
  try{raw=window.JourneyAdapt.world(make(window.JourneyWorlds,cfg.make,args({...cfg.options,...over.options})),id)}
  catch(e){console.warn('journey: world '+id+' falls back to the sketch: '+e.message);raw=window.JourneyAdapt.world(make(window.JourneyWorlds,'sketch',args({mood:id in REG.worlds?id:'garden'})),id)}
  const w={id,cfg,raw,root:raw.root,matrix:placeOf(cfg,raw.door),env:null,key:id,weight:0,hub:id===REG.hub,base:+(over.options?.time??cfg.options?.time??0)};w.hour=w.base;
  light(w,raw.env);if(raw.parts)window.JourneyParts[id]=raw.parts;self.w=w;
  w.root.matrixAutoUpdate=false;w.root.matrix.copy(w.matrix);w.root.visible=false;scene.add(w.root);w.root.updateMatrixWorld(true);
  worlds.set(id,w);tellScene(w);return w
 }
 const own3=new T.Quaternion();
 function light(w,env){
  const e=sky.complete(env||{});if(w.env?.live)e.live=w.env.live;if(w.env?.environment)e.environment=w.env.environment;
  if(w.raw.dome){own3.setFromRotationMatrix(w.matrix);for(const [part,n] of [['sky','glowDir'],['sun','dir'],['fill','dir']])e[part][n].applyQuaternion(own3)}
  w.env=w.env?Object.assign(w.env,e):e
 }
 let present=null;
 function tellScene(w,smooth=false){
  let x=null,item=null;const list=S.d?.slides||[],n=present?list.findIndex(a=>a.uid===present.uid):-1,map=n>=0?plansNow():null,at=()=>x&&map.get(x.uid);
  for(let i=n;i>=0&&!x;i--)if((i===n||!list[i].hidden)&&!(window.JourneyBoards?JourneyBoards.film(list[i]):REG.pages?.[list[i].id]?.film)&&map.get(list[i].uid)?.world===w.id)x=list[i];
  if(n>=0)item=list[n];
  const here=!!x&&x===item,step=!x?0:here?present.k:source(x)?.steps||0,key=x?x.uid+':'+step:'closed';
  if(w.told===key)return;const jump=!(here&&smooth)||!motionOK();w.told=key;
  try{w.raw.scene({id:x?.id??null,uid:x?.uid??null,station:at()?.station??null,object:at()?.object??null,step,jump,here,now:item?{id:item.id,step:present.k}:null})}catch(e){console.warn('journey: scene of '+w.id+': '+e.message)}
 }
 function nowAt(item,k){
  const was=present;if(was&&was.uid===item.uid&&was.k===k)return;present={uid:item.uid,k};
  let smooth=!!was&&was.uid===item.uid&&k===was.k+1;
  if(was&&was.uid!==item.uid&&k===0){const l=S.d.slides.filter(a=>!a.hidden),i=l.findIndex(a=>a.uid===was.uid);smooth=i>=0&&l[i+1]?.uid===item.uid}
  for(const w of worlds.values())tellScene(w,smooth)
 }
 const anyHour=()=>{for(const p of plansNow().values())if(p.hour!==null)return true;return false};
 const hourOf=p=>anyHour()?p.hour??world(REG.hub).base:null;
 function setHour(h){const w=world(REG.hub);if(h===null||w.hour===h)return;w.hour=h;w.raw.cue('time',{to:h})}
 function plansNow(){
  if(!S.d)return plans;
  const key=S.d.id+'|'+S.d.updated+'|'+S.d.slides.length+'|'+S.d.slides.map(a=>a.hidden?1:0).join('');
  if(key!==planKey){planKey=key;plans=window.StageModel.plan(S.d,REG);for(const s of stops.values())s.stale=true}
  return plans
 }
 const stops=new Map();
 let closer=null;
 function stop(item,k){
  if(typeof k!=='number')k=current()?.uid===item.uid?S.k:0;
  const whole=plansNow().get(item.uid),slot=item.uid+(whole.steps?.[k]?'|'+k:'');
  let p=window.StageModel.at(whole,k);if(closer?.uid===item.uid)p={...p,content:closer.content,shot:closer.content==='pane'?'pane':'auto'};
  let s=stops.get(slot);
  const sig=JSON.stringify([p.world,p.station,p.object,p.content,p.shot,p.sheet,p.view]);
  if(s&&s.sig===sig){s.plan=p;return s}
  const w=world(p.world),all=Object.values(w.raw.stations),st=w.raw.stations[p.station]||all[Math.max(0,Object.keys(w.cfg.stations).indexOf(p.station))%all.length];
  const base=w.matrix.clone().multiply(new T.Matrix4().makeRotationY(st.yaw||0).setPosition(...st.at));
  const yaw0=(w.cfg.place.distance?-w.cfg.place.angle*PI/180:0)+(st.yaw||0);
  const L=(a,m=base)=>V(...a).applyMatrix4(m);
  s={sig,uid:item.uid,plan:p,world:w,station:p.station,key:p.world+'/'+p.station,base,yaw:yaw0,L};
  if(p.object){
   const at=st.object||[-1.64,0,-.05];
   s.object=object(s.key+'/'+p.object,p.object,w,base.clone().multiply(new T.Matrix4().makeRotationY(st.objectYaw??.22).setPosition(...at)));
   s.objectAt=at
  }
  const own=p.sheet||{},given=st.sheet||{};
  const width=own.width||given.width||3.3,at=own.at||given.at||[.93,1.64,-.45];
  s.sheet={at:L(at),yaw:yaw0+(own.yaw??given.yaw??-.11),width,floor:base.elements[13]};
  s.spot=L(s.object?[at0(st)[0]*.55,3.1,1.5]:[.2,3.2,1.7]);
  s.wantsSheet=p.content!=='world';
  s.shots=shots(s,st);if(p.view){const v={eye:L(p.view.eye),aim:L(p.view.aim),fov:p.view.fov};s.shots.own=()=>v}
  const wanted=p.shot!=='auto'&&s.shots[p.shot]?p.shot:p.content==='full'?'sheet':p.content==='pane'?'pane':s.object?'object':'wide';
  s.rest=s.shots[p.content==='full'?'sheet':wanted];s.restName=p.content==='full'?'sheet':wanted;
  stops.set(slot,s);return s
 }
 const at0=st=>st.object||[-1.64,0,-.05];
 function shots(s,st){
  const {L}=s,lift=shot=>{const q={eye:L(shot.eye),aim:L(shot.aim),fov:shot.fov};return ()=>q},out={};
  const n=V(Math.sin(s.sheet.yaw),0,Math.cos(s.sheet.yaw)),h=s.sheet.width/ASPECT,front={eye:s.sheet.at.clone().addScaledVector(n,h/(2*Math.tan(20*PI/180))),aim:s.sheet.at.clone(),fov:40};
  out.sheet=()=>front;
  const u=V(n.z,0,-n.x),read=(fill,right,turn)=>{
   const lens=32,wide=s.sheet.width/fill,d=wide/(2*Math.tan(lens/2*PI/180)*ASPECT),aim=s.sheet.at.clone().addScaledVector(u,-right*wide/2);aim.y-=(1-fill)*.32*wide/ASPECT;
   const q={aim,eye:aim.clone().addScaledVector(n,d*Math.cos(turn)).addScaledVector(u,-d*Math.sin(turn)),fov:lens};q.eye.y+=.02*d;return ()=>q
  };
  const fill=clamp(s.plan.sheet?.fill||.72,.4,.97),side=clamp((1-fill)*.78,0,.24);
  out.pane=read(fill,side,.05);out.near=read(.88,.06,.02);
  out.wide=lift({eye:[.3,2.05,6.4],aim:[-.2,1.35,-.6],fov:46});
  if(s.object){
   const o=s.object,m=o.matrix,{r,h:high}=o.raw.footprint,f=o.raw.focus||[0,high*.6,0],P=a=>V(...a).applyMatrix4(m);
   const lift2=shot=>{const q={eye:P(shot.eye),aim:P(shot.aim),fov:shot.fov};return ()=>q};
   const reach=Math.max(r,high*.55);
   out.object=lift2(o.raw.shots?.object||{eye:[reach*.35,f[1]+reach*.45,reach*2.35+.35],aim:f,fov:40});
   out.close=lift2(o.raw.shots?.close||{eye:[reach*.2,f[1]+reach*.3,reach*1.55+.2],aim:f,fov:40});
   if(o.raw.track)for(const [name,get] of Object.entries(o.raw.track)){const k=out[name]||out.object;out[name]=()=>({...k(),aim:P(get().toArray())})}
  }else out.object=out.close=out.wide;
  for(const [name,shot] of Object.entries(st.shots||{}))out[name]=typeof shot==='function'?shot:lift(shot);
  return out
 }
 function object(key,id,w,matrix){
  if(!objects.has(key)){
   const cfg=REG.objects[id];let raw=null;
   try{raw=window.JourneyAdapt.object(make(window.JourneyObjects,cfg.make,[context({id}),cfg.options||{}]),id)}
   catch(e){console.warn('journey: object '+id+' is missing: '+e.message);objects.set(key,null);return null}
   if(raw)giveAct(raw,id,cfg);
   const o={id,key,at:key.slice(0,key.lastIndexOf('/')),raw,world:w,matrix};
   raw.root.matrixAutoUpdate=false;raw.root.matrix.copy(matrix);scene.add(raw.root);raw.root.updateMatrixWorld(true);raw.root.visible=false;
   objects.set(key,o)
  }
  const o=objects.get(key);
  if(o&&!o.matrix.equals(matrix)){o.matrix=matrix;o.raw.root.matrix.copy(matrix);o.raw.root.updateMatrixWorld(true)}
  return o
 }
 const still=new T.Matrix4();
 function giveAct(raw,id,cfg){
  raw.group??=raw.root;
  if(raw.act||!window.JourneyActs[cfg.make]||cfg.make==='living')return;
  let act;try{act=window.JourneyActs[cfg.make](raw)}catch(e){console.warn('journey: act '+id+': '+e.message);return}
  const mine=()=>{const a=current(),p=a&&plansNow().get(a.uid);return p?.object===id&&window.StageModel.at(p,S.k).content==='world'},own={update:raw.update,step:raw.step,cue:raw.cue};
  Object.assign(raw,{act,face:raw.face||(()=>still),
   update(dt,t,info){own.update(dt,t,info);act.update(dt,t,info||{})},
   step(k){own.step(k);if(mine())act.step(k)},
   cue(name,data){if(name==='calm')act.leave();own.cue(name,data)}})
 }
 let stood=new Map(),stoodKey='';
 function standing(){
  const n=x=>x?plansNow().get(x.uid)?.index??-1:-1,limit=ride&&mode==='ride'?ride.same?n(ride.progress<.5?ride.from:ride.item):Math.max(n(ride.from),n(ride.item)):n(S.d&&current()),key=planKey+limit;
  if(key!==stoodKey){stoodKey=key;stood=new Map();for(const p of plansNow().values())if(p.object&&p.index<=limit&&(!p.hidden||p.index===limit))stood.set(p.world+'/'+p.station,p.world+'/'+p.station+'/'+p.object)}
  return stood
 }
 function person(id){
  if(people.has(id))return people.get(id);
  const entry=S.d?.journey?.cast?.find(c=>c.id===id),cfg=entry&&REG.figures[entry.figure];
  if(!cfg)return null;
  let raw=null;
  try{raw=window.JourneyAdapt.figure(make(window.JourneyFigures,cfg.make,[context({id}),cfg.options||{},entry]),id)}catch(e){console.warn('journey: figure '+id+': '+e.message)}
  if(raw){raw.root.visible=false;scene.add(raw.root)}
  const p=raw&&{id,entry,raw,spot:null};people.set(id,p);return p
 }
 const theta=v=>Math.atan2(v.x,-v.z),ring=(a,r,y)=>V(Math.sin(a)*r,y,-Math.cos(a)*r);
 const short=d=>{d%=2*PI;return d>PI?d-2*PI:d<-PI?d+2*PI:d};
 let HUB=8.3,HUBY=2;const measure=()=>{const r=world(REG.hub).raw.ring;if(r){HUB=r.radius;HUBY=r.height}};
 function gate(w,inward){
  if(w.raw.gate&&inward){const g=w.raw.gate,m=w.matrix;return {eye:V(...g.eye).applyMatrix4(m),aim:V(...g.aim).applyMatrix4(m),fov:g.fov||56}}
  const R=w.cfg.place.radius,p=a=>V(...a).applyMatrix4(w.matrix);
  return inward?{eye:p([0,1.85,R+1.9]),aim:p([0,1.6,-R*.3]),fov:56}:{eye:p([.25,1.9,R+.9]),aim:p([-4.2,1.75,R+4.6]),fov:58}
 }
 const lift=(w,s)=>({eye:s.eye.clone().applyMatrix4(w.matrix),aim:s.aim.clone().applyMatrix4(w.matrix),fov:s.fov});
 const through=(id,out,face)=>{const g=world(REG.hub).raw.gateTo?.(id);if(!g)return null;if(out)return g.map(s=>lift(world(REG.hub),s));return face?[...g].reverse().map(s=>lift(world(REG.hub),s)):[...g].reverse().map(s=>{const q=lift(world(REG.hub),s);return {...q,aim:q.eye.clone().multiply(V(.2,1,.2)).setY(2.3)}})};
 function inside(add,w,s,out){
  const back=out&&w.cfg.exit==='reverse',own=back?walk(w)?.(null,s.station):walk(w)?.(out?s.station:null,out?null:s.station);if(!own)return false;
  for(let i=1;i<8;i++)add(lift(w,own.at(back?1-i/8:i/8)),out?'a':'b');return true
 }
 const walk=w=>w.raw.travel?w.walk=w.raw.travel:w.walk;
 const forward=s=>{const l=s.world.raw.exit??s.world.cfg.exit;return !!walk(s.world)&&l!=='back'&&l!=='reverse'&&!(Array.isArray(l)&&l.includes(s.station))};
 const back=s=>{const q=s.rest(),d=q.eye.clone().sub(q.aim).setY(0).normalize();return {eye:q.eye.clone().addScaledVector(d,1.15).setY(mix(q.eye.y,s.sheet.floor+1.85,.6)),aim:q.aim.clone(),fov:mix(q.fov,50,.6)}};
 const meet=s=>s.object&&!s.object.raw.standin?s.shots[s.restName==='object'||s.restName==='close'?'wide':'object']():null;
 function around(a,b){
  const d=short(b-a),n=Math.max(1,Math.ceil(Math.abs(d)/.75)),out=[];
  for(let i=1;i<n;i++){const k=i/n,q=a+d*k;out.push({eye:ring(q,HUB,HUBY+(HUBY>1.9?.35:.1)*Math.sin(k*PI)),aim:ring(q+Math.sign(d)*.95,3.4,2.15),fov:58})}
  return out
 }
 function route(a,b){
  measure();
  const own=a&&a.world===b.world&&a.key!==b.key&&walk(a.world)?.(a.station,b.station);
  if(own){
   const n=13,keys=[{t:0,get:a.rest}],p=a.restName==='wide'?0:.12,q=b.restName==='wide'?1:.88;
   for(let i=p?0:1;i<=(q<1?n:n-1);i++)keys.push({t:mix(p||0,q,i/n),get:C.still(lift(a.world,own.at(i/n)))});
   keys.push({t:1,get:b.rest});keys.marks=keys.map((_,i)=>i<keys.length/2?'a':'b');keys.effort=1;keys.ms=own.ms+(p?500:0)+(q<1?500:0);return keys
  }
  const gets=[],marks=[],add=(shot,mark)=>{if(!shot)return;gets.push(typeof shot==='function'?shot:C.still(shot));marks.push(mark||null)};
  if(!a){
   const door=world(REG.hub).raw.ring?.entrance,q=b.world.hub?theta(b.sheet.at):b.world.cfg.place.angle*PI/180,start=door??q+1.15;
   add({eye:ring(start,25,door===undefined?8.2:6.4),aim:V(0,3.4,0),fov:46},'hub');add({eye:ring(door===undefined?q+.75:start+short(q-start)*.12,16,door===undefined?4.2:2.9),aim:V(0,3.2,0),fov:50},'hub');
   if(b.world.hub)add({eye:ring(q+.3,10.8,2.3),aim:V(0,2.3,0),fov:50},'hub');
   else{
    const g=through(b.world.id,true),from=start+short(q-start)*.12;
    if(g){for(const s of around(from,q))add(s,'hub');for(const s of g)add(s,'hub')}else add({eye:ring(q+.35,HUB+.6,2.1),aim:ring(q-.1,17,1.8),fov:56},'hub');
    add(gate(b.world,true),'b');inside(add,b.world,b,false)}
  }else{
   add(a.rest,'a');
   if(a.world===b.world){
    const p=a.rest(),q=b.rest(),d=p.eye.distanceTo(q.eye);
    if(a.key!==b.key){
     add(back(a),'a');
     if(d>2.6){
      const m=p.eye.clone().lerp(q.eye,.5),centre=a.world.hub?null:V(0,1.5,0).applyMatrix4(a.world.matrix);
      if(a.world.hub)for(const s of around(theta(p.eye),theta(q.eye)))add(s,'a');
      else add({eye:m.clone().lerp(centre.setY(m.y),clamp(1-1.4/Math.max(1.5,m.distanceTo(centre)),0,.45)).setY(2.02),aim:a.sheet.at.clone().lerp(b.sheet.at,.62).setY(1.35),fov:54},'a')
     }
    }else if(a.restName!==b.restName||a.sheet.at.distanceTo(b.sheet.at)>.05)add(back(b),'a');
   }else{
    add(back(a),'a');
    const qa=a.world.hub?theta(a.rest().eye):a.world.cfg.place.angle*PI/180,qb=b.world.hub?theta(b.rest().eye):b.world.cfg.place.angle*PI/180,way=short(qb-qa);
    if(!a.world.hub){
     const own=forward(a),g=through(a.world.id,false,!own),walked=inside(add,a.world,a,true);if(!own&&!walked)add(gate(a.world,!!g),'a');if(g)for(const s of g)add(s,'hub');else add({eye:ring(qa,HUB+1.2,HUBY+.05),aim:V(0,2.5,0),fov:56},'hub')}
    for(const s of around(qa+Math.sign(way)*.12,qb-Math.sign(way)*.12))add(s,'hub');
    if(!b.world.hub){const g=through(b.world.id,true);if(g)for(const s of g)add(s,'hub');else add({eye:ring(qb-Math.sign(way||1)*.06,HUB+1.3,2.05),aim:ring(qb,HUB+12,1.7),fov:56},'hub');add(gate(b.world,true),'b');inside(add,b.world,b,false)}
   }
   if(a.key!==b.key)add(meet(b),'b')
  }
  if(!a)add(meet(b),'b');
  add(b.rest,'b');
  if(gets.length<2)gets.unshift(gets[0]),marks.unshift(marks[0]);
  const keys=C.pace(gets);keys.marks=marks;return keys
 }
 function follow(a,b,who,ms){
  const f=person(who);if(!f)return null;measure();
  const ground=[a.L([-.9,0,2.5]),a.L([.4,0,3.9])];
  if(a.world!==b.world){
   const qa=a.world.hub?theta(ground[1]):a.world.cfg.place.angle*PI/180,qb=b.world.hub?theta(b.L([0,0,3])):b.world.cfg.place.angle*PI/180,d=short(qb-qa);
   for(let k=0,n=Math.max(1,Math.ceil(Math.abs(d)/.4));k<=n;k++)ground.push(ring(qa+d*k/n,HUB,0));
   if(!b.world.hub)ground.push(ring(qb,b.world.cfg.place.distance-(b.world.raw.door?0:b.world.cfg.place.radius)-.8,0))
  }
  ground.push(b.L([.9,0,3.1]),b.L(b.plan.walkers.find(w=>w.cast===who)?.at?.length===2?[b.plan.walkers.find(w=>w.cast===who).at[0],0,b.plan.walkers.find(w=>w.cast===who).at[1]]:[2.95,0,.35]));
  const line=new T.CatmullRomCurve3(ground,false,'centripetal').getSpacedPoints(90);
  let length=0,from=line.length-1;const max=1.5*ms/1000*.9;
  while(from>0&&length<max)length+=line[from].distanceTo(line[--from]);
  const path=line.slice(from),dir=V(0,0,1);
  const behind=()=>{
   const h=f.raw.heading??f.raw.root.rotation.y,d=V(Math.sin(h),0,Math.cos(h));dir.lerp(d,.06).normalize();
   const p=f.raw.position||f.raw.root.position,side=V(dir.z,0,-dir.x);
   return {eye:p.clone().addScaledVector(dir,-2.9).addScaledVector(side,-.95).setY(1.78),aim:p.clone().addScaledVector(dir,2.6).addScaledVector(side,.1).setY(1.42),fov:50}
  };
  dir.copy(path[1]).sub(path[0]).normalize();
  const door=b.world!==a.world&&!b.world.hub&&through(b.world.id,true);
  let past=null;if(door){const d=door[1],z=b.rest(),m=d.eye.clone().lerp(z.eye,.5),go=z.eye.clone().sub(d.eye).setY(0).normalize(),side=V(go.z,0,-go.x),his=line.at(-1).clone().sub(m).dot(side);past={eye:m.addScaledVector(side,(his>0?-1:1)*1.25),aim:d.aim.clone().lerp(z.aim,.6),fov:mix(d.fov,z.fov,.5)}}
  const keys=[{t:0,get:a.rest},{t:.11,get:C.still(back(a))},{t:.27,get:behind},{t:.5,get:behind},...(door?[{t:.65,get:behind},{t:.77,get:C.still(door[1])},{t:.89,get:C.still(past)}]:[{t:.76,get:behind}]),{t:1,get:b.rest}];
  keys.marks=['a','a',a.world.hub?'a':'hub','hub',...(door?['hub','hub','b']:['b']),'b'];keys.ms=ms;keys.walk={f,path,ms:ms*.9};return keys
 }
 function lights(keys,a,b){
  const h=world(REG.hub),G=h.raw.ring?.gates;
  if(G&&(a?.world!==b.world)){
   const from=a?.world||h,inner=keys.map((k,i)=>keys.marks[i]==='hub'?k.t:null).filter(t=>t!==null),half=inner.length?(inner[0]+inner.at(-1))/2:.5,first=inner[0]??0,end=inner.at(-1)??1;
   return (t,p)=>{const other=from===h?b.world:b.world===h?from:t<half?from:b.world;if(other===h)return [h,h,0];
    const g=other.cfg.place.angle*PI/180,along=p.x*Math.sin(g)-p.z*Math.cos(g),beside=Math.abs(p.x*Math.cos(g)+p.z*Math.sin(g));
    return [h,other,beside<3.2?ease(span(along,G-1.05,G-.25)):(other===b.world&&t>end||other===from&&other!==h&&t<first)?1:0,other]}
  }
  const at={a:(a||b).world,b:b.world,hub:world(REG.hub)},list=[];
  keys.forEach((k,i)=>{const w=at[keys.marks[i]||'b'];if(list.at(-1)?.w===w)list.at(-1).to=k.t;else list.push({w,from:k.t,to:k.t})});
  return t=>{
   for(let i=0;i<list.length;i++){
    if(t<=list[i].to||i===list.length-1)return [list[i].w,list[i].w,0];
    if(t<list[i+1].from)return [list[i].w,list[i+1].w,ease(span(t,list[i].to,list[i+1].from))]
   }
  }
 }
 const timer={on:false,list:[],log:[],open:[],begin(){if(!timer.on&&(clock.manual||quality.locked)||timer.open.length>12)return;const g=gpu.getContext();if(timer.ext===undefined)timer.ext=g.getExtension('EXT_disjoint_timer_query_webgl2');const x=timer.ext;if(!x)return;timer.q=g.createQuery();g.beginQuery(x.TIME_ELAPSED_EXT,timer.q)},
  end(tag){if(!timer.q)return;const g=gpu.getContext();g.endQuery(timer.ext.TIME_ELAPSED_EXT);timer.open.push([timer.q,tag]);timer.q=null;timer.read()},
  read(){const g=gpu.getContext();while(timer.open.length&&g.getQueryParameter(timer.open[0][0],g.QUERY_RESULT_AVAILABLE)){const [q,tag]=timer.open.shift();
    if(!g.getParameter(timer.ext.GPU_DISJOINT_EXT)){const ms=g.getQueryParameter(q,g.QUERY_RESULT)/1e6;quality.gpu=mix(quality.gpu||ms,Math.min(ms,60),.35);if(timer.on){timer.list.push(ms);tag.gpu=+ms.toFixed(2);timer.log.push(tag)}}g.deleteQuery(q)}}};
 function sharpness(two,look){
  const cap=quality.scales[quality.tier];
  if(clock.manual||quality.locked)quality.scale=cap;
  else if(!timer.ext)quality.scale=mode==='ride'?Math.min(cap,.85):cap;
  else{
   const s=quality.scale||cap,want=clamp(s*Math.sqrt((mode==='ride'?11:mode==='rest'?18:14)/(quality.gpu||9)),.6,cap);
   quality.scale=want<s?mix(s,want,.35):s+Math.min(.015,(want-s)*.12)
  }
  return post.use(clock.manual||quality.locked?quality.scale:Math.max(.55,quality.scale*(two?.82:look?.93:1)))
 }
 function shadows(w,busy){
  const s=sky.sun.shadow;s.age=(s.age||0)+1;
  let every=mode==='rest'?3:5;
  if(!busy)for(const p of people.values())if(p?.raw.root.visible)every=2;
  if(!JOURNEY.freeze&&!busy&&s.age>=every)s.needsUpdate=true;
  if(s.needsUpdate&&gpu.shadowMap.enabled){s.age=0;gpu.shadowMap.needsUpdate=true}
 }
 function windowOf(w){
  const d=world(REG.hub).raw.gateBox?.(w.id);if(!d)return [0,0,1,1];
  let x0=1,y0=1,x1=-1,y1=-1,behind=0;
  for(const p of d){const q=V(...p).applyMatrix4(cam.matrixWorldInverse);if(q.z>-.15){behind++;continue}q.applyMatrix4(cam.projectionMatrix);x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y)}
  if(behind===d.length)return null;if(behind)return [0,0,1,1];
  const r=[x0,y0,x1,y1].map(v=>clamp(v*.5+.5));return r[2]-r[0]<.004||r[3]-r[1]<.004?null:r
 }
 const ground=V();let waited=0,whole1=false,oneMore=0;
 const settleScene=(force=true)=>{scene.matrixWorld.copy(scene.matrix);for(const o of scene.children)if(o.visible)o.updateMatrixWorld(force)};
 function draw(q,[a,b,k,beyond],dt,t,hidden){
  const began=performance.now();late.n=0;late.into=mode==='rest'&&!hidden?late.mine=new Set():null;
  last=q;C.apply(cam,q);
  const ahead=V(0,0,-1).applyQuaternion(cam.quaternion);
  const focus=q.p.clone().addScaledVector(ahead.setY(0).normalize(),4.5).setY(0);
  const spots=(ride&&mode==='ride'?[ride.a&&[ride.a,1-ease(span(ride.progress,.1,.5))],[ride.b,ease(span(ride.progress,.4,.85))]]:resting?[[resting,1]]:[]).map(x=>x&&{...x[0].world.env.spot,at:x[0].spot,level:x[1]});
  const whole=a.raw.whole||b.raw.whole,two=whole&&a!==b&&k>0&&k<1,alone=k>=1?b:a;
  const gated=whole&&(ride&&mode==='ride'||mode==='tour'&&trip.drive)&&a.hub&&a.raw.peek&&beyond&&!beyond.hub&&k<1&&beyond,part=gated&&windowOf(gated);
  const g=gated&&gated.cfg.place.angle*PI/180,far=gated&&Math.hypot(q.p.x-Math.sin(g)*a.raw.ring.gates,q.p.z+Math.cos(g)*a.raw.ring.gates);
  const open=part&&far<13?ease(span(far,13,10)):0,look=open>0;
  const drawn=new Set(two?[a,b]:[alone]);if(!whole)drawn.add(b).add(a);if(look)drawn.add(gated);
  for(const w of worlds.values())if(w.env.live)w.env.live.turn.setFromRotationMatrix(w.matrix);
  for(const w of worlds.values()){
   w.weight=(w===a?1-k:0)+(w===b?k:0);
   w.near=drawn.has(w)||mode==='map'&&!w.raw.whole||!whole&&!!ride&&(ride.a?.world===w||ride.b.world===w);
   if(w.near){w.raw.presence(w.weight);w.raw.update(dt,t,{weight:w.weight,rest:mode==='rest',camera:cam})}
  }
  const all=window.JourneyFree?.stand(),stand=all||standing();for(const o of objects.values())if(o)o.near=o.due=o.world.near&&(all||seen.has(o.key))&&stand.get(o.at)===o.key;
  for(const p of people.values())if(p)p.due=true;
  const at=w=>{const s=ride&&mode==='ride'?(ride.a?.world===w&&(ride.progress<.5||ride.b.world!==w)?ride.a:ride.b):resting;return w.env.shadow.station&&s?.world===w?ground.setFromMatrixPosition(s.base):focus};
  const cast=(w,e,busy)=>{
   const own=whole&&w.raw.whole;land.group.visible=!own;sky.show(!own||!!w.raw.dome);
   for(const x of worlds.values())x.root.visible=own?x===w:x.near&&!x.raw.whole;
   for(const s of sheets){s.uniforms.fogColor.value.copy(e.fog.color);s.uniforms.fogDensity.value=e.fog.density;s.uniforms.bright.value=e.paper;s.sit(e.paper,s.home?.env)}
   if(own)scene.matrix.copy(w.matrix).invert();else scene.matrix.identity();
   cam.updateMatrixWorld();
   eye.matrixWorld.multiplyMatrices(scene.matrix,cam.matrixWorld).decompose(eye.position,eye.quaternion,eye.scale);eye.fov=cam.fov;eye.updateProjectionMatrix();eye.updateMatrixWorld();
   for(const o of objects.values())if(o)o.raw.root.visible=o.near&&(o.world===w||!own&&!o.world.raw.whole);
   for(const x of sheets){x.root.visible=!!x.on&&(own?x.home===w:!x.home.raw.whole);if(x.on)x.from(cam.position)}
   settleScene();
   for(const o of objects.values())if(o?.raw.root.visible&&o.due){o.due=false;o.raw.update(dt,t,{rest:mode==='rest',camera:eye})}
   for(const p of people.values())if(p?.raw.root.visible&&p.due){p.due=false;p.raw.update(dt,t,{camera:eye})}
   if(w.raw.size&&w.sized!==canvas.height)w.raw.size(w.sized=canvas.height);
   settleScene(false);land.paint(e);shadows(w,busy)
  };
  gpu.info.reset();timer.begin();const part1=sharpness(two,look&&!two);
  let eb;
  if(two){eb=sky.set(b,b,0,at(b),t,spots);cast(b,eb,true);gently(()=>post.layer(1,scene,eye))}
  if(look){
   if(!two){const d=V(0,0,-1).applyQuaternion(cam.quaternion);eye.near=Math.max(.1,(Math.sin(g)*a.raw.ring.gates-q.p.x)*d.x+(-Math.cos(g)*a.raw.ring.gates-q.p.z)*d.z-.9);cast(gated,sky.set(gated,gated,0,at(gated),t,spots),true);gently(()=>post.layer(2,scene,eye,part));eye.near=.1}
   if(a.peeking&&a.peeking!==gated.id)a.raw.peek(a.peeking,null);
   a.raw.peek(gated.id,two&&gated===b?post.second:post.far,open);a.peeking=gated.id
  }else for(const w of [a,world(REG.hub)])if(w.peeking){w.raw.peek(w.peeking,null);w.peeking=null}
  const one=two?a:alone,e=sky.set(whole?one:a,whole?one:b,whole?0:k,at(one),t,spots);
  cast(one,e,two||look);gently(()=>post.layer(0,scene,eye));
  if(late.n)sky.sun.shadow.needsUpdate=true;
  if(mode==='rest'&&!hidden){if(late.n&&(covered||waited<4)){waited+=dt||.016;hidden=true;if(!motionOK()){clearTimeout(oneMore);oneMore=setTimeout(()=>{if(mode==='rest')restFrame(.05)},60)}}else{waited=0;whole1=!late.n}}
  const out=two?sky.blend(e,eb,k):e;
  scene.matrix.identity();scene.matrixWorld.identity();for(const x of sheets){x.root.visible=!!x.on;if(x.on)x.root.updateMatrixWorld(true)}
  if(!hidden&&whole1&&covered){whole1=false;uncover()}
  if(!hidden)post.finish(mode==='map'||tall?{...out,exposure:out.exposure*1.45,bloom:out.bloom*.6}:out,quality.frames,two?k:0);
  timer.end({to:ride?.item?.id||resting?.uid,p:+(ride?.progress||0).toFixed(3),at:Math.round(began),cpu:+(performance.now()-began).toFixed(2),calls:gpu.info.render.calls,tri:gpu.info.render.triangles,two:!!two,look:!!look,programs:gpu.info.programs.length,tex:gpu.info.memory.textures,geo:gpu.info.memory.geometries,size:Math.round(canvas.width*part1),mode});
  quality.frames++;quality.calls=gpu.info.render.calls;quality.triangles=gpu.info.render.triangles;
  quality.cpu=mix(quality.cpu||0,performance.now()-began,.1)
 }
 function setSheet(n,s){const sh=sheets[n];sh.root.visible=sh.on=!!s;sh.home=s?.world;if(s){sh.fresh=sh.of!==s.key;sh.of=s.key;sh.full=s.plan.content==='full'}else sh.of=null;if(!s){plates[n].pin(null);return}const k=s.sheet.width/3.3;sh.root.scale.setScalar(k);sh.place(s.sheet.at,s.sheet.yaw,s.sheet.floor)}
 const held=new Map();
 function occupy(...list){
  for(const [key,s] of held)if(!list.includes(s)){held.delete(key);s.world.raw.occupy?.(s.station,false)}
  for(const s of list)if(s){held.set(s.key,s);s.world.raw.occupy?.(s.station,true,s.object?true:undefined)}
 }
 function pin(n,live,item,step){
  const sh=sheets[n];if(!sh.root.visible)return false;
  const m=sh.matrix(cam,studioPlane.bounds);sh.uniforms.live.value=m?sh.lit??1:0;const dusk=sh.full?0:.07;    sh.uniforms.veil.value=sh.fresh?dusk:mix(sh.uniforms.veil.value,dusk,.09);sh.fresh=false;
  if(live){if(m){surface.style.setProperty('--projection',m);surface.style.opacity='1'}else surface.style.opacity='0';plates[n].pin(null)}
  else{plates[n].show(item,step);plates[n].pin(m)}
  return !!m
 }
 function later(ms,fn){timers.push({at:T0+ms/1000,fn})}
 function fire(s,moment,backwards=false){
  if(!s)return;
  if(s.object){if(moment==='arrive')s.object.raw.cue('wake',{});if(moment==='depart')s.object.raw.cue('calm',{})}
  for(const c of s.plan.cues)if(c.at===moment){
   const who=c.who||'object';
   if(backwards&&who==='world')continue;
   const target=who==='object'?s.object?.raw:who==='world'?s.world.raw:who.startsWith('cast:')?person(who.slice(5))?.raw:null;
   if(target)later(c.after||0,()=>{if(who==='world'&&c.do==='time'&&s.world.hub)s.world.hour=+c.with?.to||0;(target.cue||(()=>{}))(c.do,c.with||{})})
  }
 }
 function company(s){
  const here=new Set();
  for(const w of s.plan.walkers){
   const p=person(w.cast);if(!p)continue;here.add(p.id);
   const at=s.L([w.at?.[0]??2.95,0,w.at?.at(-1)??.35]),face=s.yaw+(w.yaw??-.55);
   p.raw.root.visible=true;
   if(p.spot!==s.key&&!(ride?.walk?.f===p)){
    if(w.do==='walk'){const from=s.L([(w.at?.[0]??2.95)+.6,0,(w.at?.at(-1)??.35)+4.2]);p.raw.walk([from,at],{speed:1.2});p.then={at,face}}else p.raw.stand(at,face)
   }
   if(ride?.walk?.f===p)p.then={at,face};
   p.spot=s.key;p.lookAt=w.look||'camera'
  }
  for(const p of people.values())if(p&&!here.has(p.id)&&ride?.walk?.f!==p){p.leaving=true}
 }
 function crowd(){
  for(const p of people.values()){
   if(!p?.raw.root.visible)continue;
   if(p.leaving&&mode==='rest'){p.raw.root.visible=false;p.leaving=false;p.spot=null;continue}
   if(p.then&&!p.raw.walking){p.raw.stand(p.then.at,p.then.face);p.then=null}
   p.raw.look(p.lookAt==='sheet'&&resting?resting.sheet.at:p.lookAt==='object'&&resting?.object?V().setFromMatrixPosition(resting.object.matrix).setY(1.1):cam.position)
  }
 }
 function wake(){const id=++loop;previous=null;const tick=now=>{if(id!==loop||mode==='idle')return;clock.ask(tick);frame(now)};if(mode!=='idle')clock.ask(tick)}
 let left=null;
 function sleep(){
  if(mode==='rest'||mode==='map'||mode==='tour')left={pose:last,at:performance.now()};
  mode='idle';loop++;resting=null;landing=false;canvas.hidden=true;title.hidden=true;plates.forEach(p=>p.pin(null));uncover(true);
  stageBox.classList.remove('journeyRest','journeyObject','journeyRide','journeyMap');pins.hidden=true;
  if(typeof surface!=='undefined'){surface.style.removeProperty('--projection');surface.style.removeProperty('opacity');surface.style.removeProperty('z-index')}
 }
 let owed=0,shown=0;
 function frame(now){
  const gap=previous==null?16.7:now-previous;previous=now;
  if(mode==='rest'){
   govern(gap);
   owed+=gap;const every=1000/quality.restFps;
   if(covered&&late.due()){
    if(owed<30)return;const dt=Math.min(.1,owed/1000);owed=0;advance(dt);const o=resting?.object;try{o?.raw.update(dt,T0,{rest:true,camera:eye})}catch{}return
   }
   if(owed<every-6&&shown>2)return;
   const dt=Math.min(.1,owed/1000);owed=0;shown++;restFrame(dt)
  }else if(mode==='ride')rideFrame(gap);
  else if(mode==='tour')tourFrame(gap);
  else if(mode==='map')mapFrame(Math.min(.064,gap/1000))
 }
 function advance(dt){
  T0+=dt;
  for(let i=timers.length-1;i>=0;i--)if(timers[i].at<=T0)timers.splice(i,1)[0].fn();
  crowd()
 }
 function govern(gap){
  if(quality.locked||clock.manual||document.hidden||gap>400||quality.innocent===resting?.uid)return;
  quality.avg=mix(quality.avg,gap,.04);
  if(quality.fast>quality.patience&&(quality.tier||quality.restFps<30)){
   quality.fast=0;if(quality.restFps<30)quality.restFps=30;else quality.tier--;
   quality.patience=Math.min(240000,quality.patience*2);quality.changes.push([Math.round(now()),quality.tier,quality.restFps]);resize()
  }
  if(quality.avg>21.5){quality.slow+=gap;quality.fast=0}else{quality.slow=Math.max(0,quality.slow-gap*.5);quality.fast+=gap}
  if(quality.slow>1400){
   const was=quality.trial;quality.slow=0;
   if(was&&was.uid===resting?.uid&&quality.avg>was.avg*.9){
    quality.tier=was.tier;quality.restFps=was.fps;quality.trial=null;quality.innocent=resting.uid;quality.changes.push([Math.round(now()),quality.tier,quality.restFps,'not us']);resize();return
   }
   if(!was||was.uid!==resting?.uid)quality.trial={uid:resting?.uid,avg:quality.avg,tier:quality.tier,fps:quality.restFps};
   if(quality.tier<3)quality.tier++;else if(quality.restFps>15)quality.restFps-=7.5;else return;
   quality.changes.push([Math.round(now()),quality.tier,quality.restFps]);resize()
  }
 }
 const now=()=>performance.now();
 function governRide(gap){
  if(quality.locked||clock.manual||timer.ext)return;
  ride.sum=(ride.sum||0)+gap;ride.n=(ride.n||0)+1;
  if(ride.n===45&&ride.sum/45>22&&quality.tier<3){quality.tier++;quality.changes.push([Math.round(now()),quality.tier,quality.restFps])}
 }
 function rest(){
  if(typeof S==='undefined'||!S.d||S.busy)return false;
  const item=current();
  if(!item||!S.d.spatial||!(S.show||window.JOURNEY.trial)||!init()){if(mode!=='idle')sleep();return false}
  if(covered&&covered.uid!==item.uid)uncover(true);
  if(window.JourneyNear&&!JourneyNear.ready(item)){const ok=early(item);if(JourneyNear.started)JourneyNear.wait(item).then(()=>{if(current()?.uid===item.uid&&!S.busy)window.restStage()});if(ok)return true;if(mode!=='idle')sleep();return false}
  if(!gpu.cpu&&!covered&&!placeReady(item)&&!worlds.has(plansNow().get(item.uid).world)&&early(item)){
   building=item.uid;requestAnimationFrame(()=>setTimeout(()=>{if(building===item.uid&&current()?.uid===item.uid&&!S.busy){building=null;rest()}},40));return true
  }
  building=null;if(!gpu.cpu&&!covered&&!placeReady(item)&&plansNow().get(item.uid).content!=='full')cover(item);
  const s=stop(item),before=mode==='rest'&&resting!==null&&resting.uid===item.uid?resting:null;seen.add(s.object?.key);visited.add(s.world.id);nowAt(item,S.k);
  if(hourFor!==item.uid){hourFor=item.uid;setHour(hourOf(s.plan))}
  const turning=stepping&&before&&before!==s&&motionOK();stepping=false;if(turning&&s.plan.content==='full')landing=true;
  if(closer&&closer.uid!==item.uid)closer=null;
  if(s.plan.content==='full'&&!landing){sleep();skipped=false;last=C.pose(s.rest());setTimeout(()=>{if(mode==='idle')resize()},400);warmSoon();return true}
  const from=mode==='rest'||last&&skipped?last:null,up=arise;skipped=arise=false;
  resting=s;mode='rest';shown=0;owed=0;resize();
  settle=from&&from.p.distanceTo(s.rest().eye)<60?{from,k:0,secs:turning||up?1.4:.7}:null;
  if(settle&&from.p.distanceTo(s.rest().eye)<.02&&!turning)settle=null;
  stageBox.classList.remove('journeyRide');stageBox.classList.add('journeyRest');stageBox.classList.toggle('journeyObject',s.plan.content==='world');
  if(settle&&turning){if(before.wantsSheet&&!s.wantsSheet)settle.out=before;else if(!before.wantsSheet&&s.wantsSheet)settle.up=true;else if(s.wantsSheet&&before.sheet.at.distanceTo(s.sheet.at)+Math.abs(before.sheet.yaw-s.sheet.yaw)+Math.abs(before.sheet.width-s.sheet.width)>.01)settle.move=before.sheet}
  stageBox.classList.toggle('journeyObject',s.plan.content==='world'&&!settle?.out);sheets[0].lit=settle?.up?0:1;canvas.hidden=false;title.hidden=true;setSheet(0,s.wantsSheet?s:settle?.out||null);setSheet(1,null);occupy(s);
  company(s);restFrame(0);
  if(motionOK())wake();
  warmSoon();return true
 }
 let building=null,settle=null,skipped=false,landing=false,arise=false,stepping=false,hourFor=null;
 function restFrame(dt){
  const s=resting;advance(dt);
  let q=C.pose(s.rest());
  if(landing&&!settle){landing=false;rest();return}
  let sheeted=s.wantsSheet;
  if(settle){
   settle.k=Math.min(1,settle.k+dt/settle.secs);const k=ease(settle.k),z=settle;q=C.sample([{t:0,get:()=>C.toShot(settle.from)},{t:1,get:s.rest}],k);
   if(z.out){sheeted=z.k<.5;sheets[0].lit=1-ease(z.k*2);if(!sheeted){setSheet(0,null);surface.style.opacity='0';stageBox.classList.add('journeyObject');z.out=null}}
   if(z.up)sheets[0].lit=ease(span(z.k,.3,.9));
   if(z.move)setSheet(0,{...s,sheet:{...s.sheet,at:z.move.at.clone().lerp(s.sheet.at,k),yaw:mix(z.move.yaw,s.sheet.yaw,k),width:mix(z.move.width,s.sheet.width,k)}});
   if(settle.k>=1)settle=null
  }
  const w=s.world;C.apply(cam,q);
  if(sheeted)pin(0,'ready');
  draw(q,[w,w,0],dt,T0)
 }
 function toggle(){
  if(!S.show||S.busy||mode==='map'||!S.d.spatial||!current()||!init())return false;
  const item=current(),now=stop(item).plan.content,own=window.StageModel.at(plansNow().get(item.uid),S.k).content;
  const to=now==='full'?(own==='full'?'pane':own):'full';closer=to===own?null:{uid:item.uid,content:to};
  const still=!motionOK();
  if(to==='full'){if(still||mode!=='rest'){rest();return true}landing=true;skipped=true;rest()}
  else{landing=false;last=C.pose(stop(item).shots.sheet());skipped=!still;rest()}
  return true
 }
 const nudge=()=>{if(mode==='rest'&&!motionOK())restFrame(.016)};
 function calmer(keys,ms,most){
  const N=120,d=[],s=ms/N;let was=C.sample(keys,0),fast=false;
  for(let i=1;i<=N;i++){const q=C.sample(keys,i/N),turn=Math.hypot((q.yaw-was.yaw)*Math.cos(q.pitch),q.pitch-was.pitch)*180/PI;d.push(Math.max(1,Math.min(2.6,turn/most*1000/s)));fast||=d.at(-1)>1.04;was=q}
  if(!fast)return null;
  const wide=d.map((_,i)=>Math.max(...d.slice(Math.max(0,i-5),i+6))),soft=wide.map((_,i)=>{const l=wide.slice(Math.max(0,i-5),i+6);return l.reduce((a,b)=>a+b,0)/l.length}),sum=[0];for(const x of soft)sum.push(sum.at(-1)+x);
  const all=sum.at(-1);return {ms:Math.round(s*all),at(k){const x=clamp(k)*all;let i=0,j=N;while(j-i>1){const m=i+j>>1;if(sum[m]<=x)i=m;else j=m}return clamp((i+(x-sum[i])/(sum[i+1]-sum[i]))/N)}}
 }
 const EVEN=new URLSearchParams(location.search).get('even')!=='0';
 function evenly(keys,exact,most=19000){
  const N=400,way=[0],cost=[0];let was=C.sample(keys,0);const turn=[];
  for(let i=1;i<=N;i++){const q=C.sample(keys,i/N);way.push(way.at(-1)+q.p.distanceTo(was.p));turn.push(Math.hypot((q.yaw-was.yaw)*Math.cos(q.pitch),q.pitch-was.pitch)*180/PI);was=q}
  const L=way.at(-1);for(let i=1;i<=N;i++){const m=(way[i]+way[i-1])/2,v=Math.min(13,2+.5*Math.min(m,L-m));cost.push(cost.at(-1)+Math.hypot((way[i]-way[i-1])/v,turn[i-1]/58,.0008))}
  const find=(list,x)=>{let i=0,j=list.length-1;while(j-i>1){const m=i+j>>1;if(list[m]<=x)i=m;else j=m}return i+(list[j]>list[i]?clamp((x-list[i])/(list[j]-list[i])):0)},read=(list,x)=>{const i=Math.min(list.length-2,Math.floor(x));return list[i]+(list[i+1]-list[i])*(x-i)};
  const M=Math.max(20,Math.ceil(cost[N]/.05)),dt=cost[N]/M,at=[],go=[];for(let j=0;j<=M;j++)at.push(find(cost,j*dt));
  for(let j=0;j<M;j++)go.push((read(way,at[j+1])-read(way,at[j]))/dt);
  const w=11,low=go.map((_,j)=>Math.min(...go.slice(Math.max(0,j-w),j+w+1))),even=low.map((_,j)=>{const l=low.slice(Math.max(0,j-w),j+w+1);return l.reduce((x,y)=>x+y,0)/l.length}),time=[0];
  go.forEach((v,j)=>time.push(time.at(-1)+dt*Math.min(3,(v+.4)/(even[j]+.4))));
  const all=time[M],R=Math.min(.2,.7/all),ms=Math.round(exact||clamp(all*1000/(1-R),1500,most)),soft=k=>k<R?k*k/(2*R*(1-R)):k>1-R?1-(1-k)*(1-k)/(2*R*(1-R)):(k-R/2)/(1-R);
  return {ms,wanted:Math.round(all*1000/(1-R)),at:k=>k>=1?1:clamp(read(at,find(time,soft(clamp(k))*all))/N)}
 }
 const swerve=(p,t,dodge)=>{for(const d of dodge)p.addScaledVector(d.by,ease(1-Math.min(1,Math.abs(t-d.t)/d.w)));return p};
 function crossing(keys,s,dodge=[]){
  const m=new T.Matrix4().makeRotationY(s.sheet.yaw).setPosition(s.sheet.at).invert(),w=s.sheet.width/2+.3,h=s.sheet.width*9/32+.3;let was=null;
  for(let i=0;i<=160;i++){const p=swerve(C.sample(keys,i/160).p,i/160,dodge).applyMatrix4(m);if(was&&was.z*p.z<0){const k=was.z/(was.z-p.z);if(Math.abs(mix(was.x,p.x,k))<w&&Math.abs(mix(was.y,p.y,k))<h)return i/160}was=p}
  return null
 }
 function dodges(keys,ms,slow,sofar){
  const all=window.JourneyCompany?.people,out=[],N=140;if(!all)return out;
  const eyes=[];for(let i=0;i<=N;i++){const t=slow?slow.at(i/N):i/N;eyes.push([t,swerve(C.sample(keys,t).p,t,sofar)])}
  for(const p of all.values()){
   const to=p.next&&!p.next.away&&!p.next.from?p.next:null;if(!p.f||!to&&(!p.on||p.goal?.away||p.next?.away||p.road&&!(keys.walk&&p.led)))continue;
   const s=to?V(to.at[0],0,to.at[1]).applyMatrix4(to.w.matrix):p.f.state,road=[V(s.x,s.y,s.z),...(!to&&p.road||[])],place=sec=>{let left=(!to&&p.road?p.led.speed:0)*sec,i=0;while(i<road.length-1){const l=road[i].distanceTo(road[i+1]);if(left<=l)return road[i].clone().lerp(road[i+1],l?left/l:0);left-=l;i++}return road.at(-1)};
   let best=null;for(let i=keys.walk?Math.ceil(N*.78):2;i<N-1;i++){const [t,e]=eyes[i],q=place(i/N*ms/1000);if(Math.abs(e.y-q.y)>2.6)continue;const d=Math.hypot(e.x-q.x,e.z-q.z);if(d<1.2&&(!best||d<best.d))best={d,t,i,q}}
   if(!best)continue;
   const a=eyes[best.i-1][1],b=eyes[best.i+1][1],go=b.clone().sub(a).setY(0);if(go.length()<.004)continue;go.normalize();
   const side=V(go.z,0,-go.x),off=eyes[best.i][1].clone().sub(best.q).dot(side),w=Math.min(.32,best.t,1-best.t);if(w<.05)continue;
   const home=to?to.w:p.w,g=home&&!home.none&&window.JourneyGround?.of(home),back=g&&!g.none&&home.matrix.clone().invert(),open=by=>!back||eyes.every(([t,e])=>{const k=ease(1-Math.min(1,Math.abs(t-best.t)/w));if(k<.04)return true;const o=e.clone().applyMatrix4(back),q=e.clone().addScaledVector(by,k).applyMatrix4(back);return g.solid(o.x,o.z)||!g.solid(q.x,q.z)}),way=off<0?-1:1;
   const by=[way*(1.55-Math.abs(off)),-way*(1.55+Math.abs(off)),way*(.8-Math.min(.8,Math.abs(off)))].filter(x=>Math.abs(x)>.05).map(x=>side.clone().multiplyScalar(x)).find(open);if(!by)continue;
   out.push({t:best.t,w,by})
  }
  return out
 }
 const drawUp=(n,s,k)=>{const sh=sheets[n];sh.root.position.y=s.sheet.at.y+k*(sh.height*sh.root.scale.y+1.1);sh.root.updateMatrixWorld(true)};
 function start(from,item,commit,kind='ride'){
  const show=S.show||kind==='watch'||window.JOURNEY.trial;
  const cut=()=>{commit?.();return true};
  if(!S.d.spatial||!show)return false;
  if(!motionOK()||!init())return cut();
  if(kind==='ride'||kind==='watch'){if(!gpu.cpu&&stillOf(item)&&!(placeReady(item)&&(!from||placeReady(from)||!stillOf(from,0))))return cut()}
  let a=null,b;
  const k0=S.info?.uid===from?.uid?S.info?.k??0:0;
  try{b=stop(item,S.k);a=from&&plansNow().has(from.uid)?stop(from,k0):null}catch(e){console.error('journey: '+e.message);return cut()}
  const tour=window.JourneyFree?.leg(b)||null,free=tour||window.JourneyRoute?.leg(a,b)||null;if(free)a=free.a;
  if(!free&&(b.plan.travel.kind==='cut'||a?.world!==b.world&&(a?.world.cfg.way==='cut'||b.world.cfg.way==='cut'))&&kind==='ride')return cut();
  const origin=mode==='rest'||mode==='map'||mode==='tour'?last:left&&performance.now()-left.at<60?left.pose:null;
  cancelMovie();
  const ahead=!a||a.plan.index<=b.plan.index,forced=b.plan.travel.ms;
  for(const s of [a,b])if(s)walk(s.world);
  let keys=free?.keys||null;nowAt(item,S.k);
  if(!keys&&a&&ahead&&b.plan.travel.kind==='follow'&&b.plan.travel.who)keys=follow(a,b,b.plan.travel.who,forced||9000);
  if(!keys&&ahead)keys=route(a,b);
  if(!keys){const there=route(b,a);keys=C.reverse(there);keys.ms=there.ms;keys.marks=there.marks.map(m=>m==='a'?'b':m==='b'?'a':m).reverse()}
  if(origin&&kind!=='watch')keys[0]={t:0,get:C.still(C.toShot(origin))};
  if(kind==='back'){keys=[{t:0,get:C.still(C.toShot(origin))},{t:.6,get:C.still(back(b))},{t:1,get:b.rest}];keys.marks=['hub','b','b'];keys.ms=2600}
  const brisk=kind!=='map'&&REG.pages?.[item.id]?.flight||0;let ms=keys.ms||forced||Math.round(clamp(!a?(b.world.hub?5200:b.world.raw.travel?10500:7800):keys.effort*265,a?.key===b.key?900:2300,a&&a.world!==b.world&&(a.world.raw.travel||b.world.raw.travel)?10500:7800));
  if(brisk)ms=Math.min(ms,brisk);
  const same=a?.key===b.key,most=Math.max(...[a,b].map(s=>s?.world.cfg.turns||0))||150;const even=EVEN&&a&&!same&&!keys.walk&&!tour&&(kind==='ride'||kind==='watch');let slow=keys.walk||kind==='map'?null:even?evenly(keys,brisk?Math.min(brisk,ms):forced):calmer(keys,ms,most);
  for(let n=0;!even&&brisk&&n<6&&slow&&slow.ms>brisk*1.06;n++)slow=calmer(keys,ms*=.92,most);
  const dodge=[];if(!same&&kind!=='map')for(let n=0;n<3;n++){const more=dodges(keys,slow?.ms||ms,slow,dodge);if(!more.length)break;dodge.push(...more)}
  ride={a,b,from,item,early:!same&&(!a?.wantsSheet||plates[0].has(from,k0)),keys,ms:slow?.ms||ms,slow,dodge,lifts:same?[]:[a,b].map(s=>s?.wantsSheet?crossing(keys,s,dodge):null),light:lights(keys,a,b),clock:0,progress:0,k0,step:S.k,committed:false,kind,token:animationId,walk:keys.walk,same:a?.key===b.key,arrived:false,frames:[]};
  seen.add(b.object?.key);seen.add(a?.object?.key);
  if(!visited.has(b.world.id)){visited.add(b.world.id);land.remember()}
  fire(a,'depart',!ahead);
  const h=hourOf(b.plan),hub=world(REG.hub);hourFor=item.uid;
  if(h!==null){
   if(!a||!a.world.hub||a.plan.content==='full'){setHour(h);if(b.world.hub)ride.hour=null;else ride.hour=h}
   else ride.hour=h;
   if(ride.hour!=null&&b.world.hub){if(b.plan.content==='full'){ride.hour=null;hourFor=null}else if(hub.hour!==h)ride.hours=[hub.hour,h]}
  }
  if(ride.walk){const {f,path,ms:m}=ride.walk;f.raw.root.visible=true;f.leaving=false;f.spot=b.key;f.raw.walk(path,{ms:m})}
  company(b);
  mode='ride';resize();S.busy=true;studioPlane.pending=commit;theatre.hidden=false;
  stageBox.classList.remove('journeyRest','journeyObject','journeyMap');stageBox.classList.add('journeyRide');stageEl.classList.add('inRoom');
  canvas.hidden=false;setSheet(0,a?.wantsSheet?a:null);setSheet(1,ride.same&&a?.wantsSheet||!b.wantsSheet?null:b);occupy(a,b);
  if(b.world.arrived!==b.station||b.world.hub){b.world.arrived=b.station;b.world.raw.arrive?.(b.station)}
  for(const id of visited)world(REG.hub).raw.visit?.(id);
  const enter=(!a||a.world!==b.world)&&!(item.id==='01'&&!item.intro);title.hidden=!enter;title.style.opacity='0';
  title.querySelector('small').textContent=b.world.cfg.label;
  title.querySelector('strong').textContent=item.intro??(item.id==='01'?'':b.world.cfg.question);
  rideFrame(0);wake();return true
 }
 function rideFrame(gap){
  const r=ride;if(!r||r.token!==animationId||studioPlane.landing)return;
  if(gap){r.frames.push(+gap.toFixed(1));governRide(gap)}
  const dt=cameraDelta(gap,0,S.d.pace||1);r.clock+=dt;
  const t=r.progress=r.slow?r.slow.at(r.clock/r.ms):clamp(r.clock/r.ms);advance(dt/1000);
  const q=C.sample(r.keys,t);swerve(q.p,t,r.dodge);C.apply(cam,q);
  if(!r.committed&&t>=(r.early&&(!r.a?.wantsSheet||plates[0].ready(r.from,r.k0))?.012:.5)){r.committed=true;revealDestination()}
  if(!r.arrived&&t>=.6){r.arrived=true;fire(r.b,'arrive')}
  const ready=!source(r.item)||S.info?.uid===r.item.uid;
  const own=r.same?0:1;
  if(r.committed&&ready&&t>=(r.a?.5:.12))r.lit=Math.min(1,(r.lit||0)+dt/260);
  if(r.lifts[0]!=null)drawUp(0,r.a,ease(span(t,r.lifts[0]-.24,r.lifts[0]-.06)));
  if(r.lifts[1]!=null)drawUp(1,r.b,1-ease(span(t,r.lifts[1]+.06,r.lifts[1]+.24)));
  const still=r.a&&plates[0].has(r.from,r.k0);
  sheets[0].lit=r.same?(r.committed?r.lit||0:1-ease(span(t,.36,.5))):still?1:1-ease(span(t,.3,.5));
  sheets[1].lit=r.lit||0;
  if(!r.committed){if(r.a?.wantsSheet){pin(0,'ready');
    if(r.early&&plates[0].has(r.from,r.k0)){plates[0].show(r.from,r.k0);plates[0].pin(sheets[0].matrix(cam,studioPlane.bounds))}}else surface.style.opacity='0';if(own)pin(1,false,null,0)}
  else{
   if(!r.same&&r.a?.wantsSheet)pin(0,false,r.from,r.k0);
   if(r.b.wantsSheet&&(own?sheets[1]:sheets[0]).root.visible)pin(own,ready?'ready':'waiting');else surface.style.opacity='0'
  }
  const away=s=>s?.wantsSheet?s.sheet.at.distanceToSquared(cam.position):1e9;
  surface.style.zIndex=r.committed&&(t<.5||away(r.a)<away(r.b))?'5':'10';
  stageEl.dataset.phase=t<.25?'depart':t<.7?'cross':t<.9?'approach':'land';
  if(!title.hidden)title.style.opacity=String(ease(span(t,.42,.52))*(1-ease(span(t,.8,.9))));
  const lit=r.light(t,q.p);
  if(r.hours)setHour(+mix(...r.hours,ease(span(t,.12,.9))).toFixed(3));
  else if(r.hour!=null&&!(lit[0].hub&&lit[2]<1)&&!(lit[1].hub&&lit[2]>0)){setHour(r.hour);if(t>.5)r.hour=null}
  draw(q,lit,dt/1000,T0);
  if(t>=1)finishMovie()
 }
 const trips=[];
 function stopRide(){
  if(ride){
   if(ride.hours)setHour(ride.hours[1]);else if(ride.hour!=null&&ride.kind!=='map'&&!ride.b.world.hub)setHour(ride.hour);
   trips.push({from:ride.from?.id||null,to:ride.item?.id,ms:ride.ms,done:+ride.progress.toFixed(3),frames:ride.frames,tier:quality.tier});if(trips.length>200)trips.shift();
   skipped=ride.progress<1&&ride.kind!=='map';
   if(ride.kind!=='map'&&!ride.arrived)fire(ride.b,'arrive');
   if(ride.kind!=='map')fire(ride.b,'rest')
  }
  ride=null;
  if(mode!=='idle'){const keep=last;sleep();last=keep}
 }
 let trip=null;
 function flyby({world:id=REG.hub,keys,ms=6000,station,from,drive=null}){
  if(S.busy||!S.show||!init())return false;
  window.JourneyActivities?.on?.act.leave();
  const w=world(id),lifted=keys.map(k=>C.still(lift(w,{eye:V(...k.eye),aim:V(...k.aim),fov:k.fov||50})));
  const keep=from==='here'&&mode==='rest'&&resting?.world===w?resting:null;
  if(from==='here'&&last)lifted.unshift(C.still(C.toShot(last)));
  if(station)w.raw.arrive?.(station);
  trip={w,keep,keys:lifted.length>1?C.pace(lifted):[{t:0,get:lifted[0]},{t:1,get:lifted[0]}],ms,clock:0,drive};settle=null;landing=false;
  mode='tour';stageBox.classList.remove('journeyRest','journeyObject');stageBox.classList.add('journeyRide');canvas.hidden=false;title.hidden=true;if(!keep?.wantsSheet){surface.style.opacity='0';setSheet(0,null);occupy(keep)}setSheet(1,null);
  tourFrame(0);wake();return true
 }
 function tourFrame(gap){
  const dt=Math.min(64,gap);trip.clock+=dt;advance(dt/1000);if(trip.drive){const r=trip.drive(dt/1000);if(r)draw(r.q,r.light,r.dt,T0);return}
  const q=C.sample(trip.keys,clamp(trip.clock/trip.ms));C.apply(cam,q);if(trip.keep?.wantsSheet)pin(0,'ready');
  draw(q,[trip.w,trip.w,0],dt/1000,T0)
 }
 let angle=0,drag=null,rise=0,mapFrom=null;
 const overview=a=>{const o=world(REG.hub).raw.overview||{radius:50,height:43,fov:46};return {eye:V(Math.sin(a)*o.radius,o.height,Math.cos(a)*o.radius),aim:V(0,-1,0),fov:o.fov}};
 function survey(){
  if(mode==='map'){returnFromMap();return}
  if(S.busy||!S.show||sampler||!current())return;
  if(!motionOK()||!S.d.spatial||!init()){mapDialog();return}
  haltMedia(true);
  const s=stop(current()),origin=mode==='rest'?last:C.pose(s.rest());
  cancelMovie();for(const p of plansNow().values())if(!p.hidden)world(p.world);
  mode='map';resize();S.busy=true;theatre.hidden=false;rise=0;mapFrom=origin;angle=Math.atan2(origin.p.x,origin.p.z);
  stageBox.classList.add('journeyRide','journeyMap');stageEl.classList.add('inRoom');canvas.hidden=false;surface.style.opacity='0';setSheet(0,null);setSheet(1,null);
  ride={a:null,b:s,from:current(),item:current(),kind:'map',progress:0,frames:[],ms:1500};
  const used=new Map();S.d.slides.forEach((x,i)=>{const p=plans.get(x.uid);if(onRoute(x)&&!used.has(p.world))used.set(p.world,i)});
  pins.replaceChildren(...[...used].map(([id,i])=>{
   const b=document.createElement('button');b.type='button';b.textContent=REG.worlds[id].label;b.dataset.world=id;b.setAttribute('aria-pressed',String(id===s.world.id));
   b.onclick=e=>{e.stopPropagation();if(id===s.world.id)returnFromMap();else selectSlide(i,0,'start')};return b}),
   Object.assign(document.createElement('button'),{type:'button',className:'back',textContent:'חזרה לשקף · G',onclick:e=>{e.stopPropagation();returnFromMap()}}));
  wake()
 }
 function mapFrame(dt){
  advance(dt);rise=Math.min(1,rise+dt/1.6);ride.progress=rise;
  const w=world(REG.hub),q=rise<1?C.sample([{t:0,get:()=>C.toShot(mapFrom)},{t:.45,get:C.still({eye:mapFrom.p.clone().multiplyScalar(1.15).setY(13),aim:V(0,1,0),fov:50})},{t:1,get:()=>overview(angle)}],ease(rise)):C.pose(overview(angle));
  const haze=w.env.fog.density;w.env.fog.density=.0035;
  try{draw(q,[rise<1?ride.b.world:w,w,ease(rise)],dt,T0)}finally{w.env.fog.density=haze}
  pins.hidden=rise<1;
  const low=[];
  if(rise===1)for(const b of pins.querySelectorAll('[data-world]')){
   const id=b.dataset.world,own=!!REG.worlds[id].way,g=!own&&through(id,true),v=g?g[1].eye.clone().setY(3.9):V(0,id===REG.hub?5.6:3.2,0).applyMatrix4(world(id).matrix);
   if(own){const q=v.applyMatrix4(cam.matrixWorldInverse),h=Math.tan(cam.fov*PI/360),d=Math.max(1,-q.z);let x=q.x/(d*h*ASPECT),y=q.y/(d*h);if(q.z>-1){x=Math.sign(q.x||1)*Math.min(1,Math.abs(q.x)/30);y=-1}v.set(clamp(x,-.9,.9),clamp(y,-.9,.86),0);while(low.some(o=>Math.abs(o.x-v.x)<.24&&Math.abs(o.y-v.y)<.12))v.y+=.125;low.push(v)}else v.project(cam);b.style.left=(50+v.x*50)+'%';b.style.top=(50-v.y*50)+'%'
  }
 }
 function returnFromMap(){
  if(mode!=='map')return;
  if(rise<1){finishMovie(true);return}
  const keep=last;if(!start(null,current(),null,'back')){last=keep;restStage()}
 }
 canvas.addEventListener('pointerdown',e=>{if(mode==='map'&&rise===1){drag={x:e.clientX,a:angle,far:0};canvas.setPointerCapture(e.pointerId)}});
 canvas.addEventListener('pointermove',e=>{if(drag){drag.far=Math.max(drag.far,Math.abs(e.clientX-drag.x));angle=drag.a-(e.clientX-drag.x)*.006}});
 canvas.addEventListener('pointerup',()=>{drag=null});canvas.addEventListener('pointercancel',()=>{drag=null});
 canvas.addEventListener('click',e=>e.stopPropagation());
 let warming=null,busyWarm=false;const warmed=new Set();
 const toWarm=()=>S.d.slides.slice(S.i).concat(S.d.slides.slice(0,S.i)).filter(x=>!x.hidden).slice(0,JourneyNear.ahead).filter(x=>!warmed.has(x.uid)&&JourneyNear.ready(x));
 function warmSoon(){
  if(warming||!gpu||gpu.cpu)return;
  warming=setTimeout(()=>{
   warming=null;
   if(mode==='ride'||mode==='map'||S.busy||covered||window.JourneyFree?.moving){warmSoon();return}
   const next=toWarm()[0];
   if(!next)return;
   warmed.add(next.uid);busyWarm=true;const on=()=>{busyWarm=false;warmSoon()};Promise.resolve(prewarm(next)).then(on,on)
  },200)
 }
 function prewarm(item){
  const s=stop(item),w=s.world,first=!w.ready&&mode==='idle',cast=prewarm.cast?[]:(S.d.journey?.cast||[]).map(c=>person(c.id)).filter(Boolean),was=[w.root.visible,s.object?.raw.root.visible];
  if(w.ready&&(!s.object||s.object.ready))return;
  w.root.visible=true;if(s.object)s.object.raw.root.visible=true;
  const tiny=prewarm.rt||=new T.WebGLRenderTarget(32,18,{type:T.HalfFloatType}),eye=new T.PerspectiveCamera(70,ASPECT,.1,300);
  C.apply(eye,C.pose(s.shots.wide()));scene.environment=sky.ibl(w.key,w.env);sky.sun.shadow=sky.shade(w.key,w.env.shadow.r,w.env.shadow.size);gpu.shadowMap.needsUpdate=true;
  if(first)for(const x of sheets)x.root.visible=true;for(const p of cast)p.raw.root.visible=true;prewarm.cast=true;
  gpu.setRenderTarget(tiny);const built=gpu.compileAsync(scene,eye);gpu.setRenderTarget(null);
  const put=on=>{for(const p of cast)p.raw.root.visible=on;if(first)for(const x of sheets)x.root.visible=on;w.root.visible=on||was[0];if(s.object)s.object.raw.root.visible=on||was[1]};put(false);
  return built.then(()=>{
   if(mode==='ride'||mode==='map'){warmed.delete(item.uid);return}
   let left=0;const fresh=!w.ready;
   const picture=()=>{
    const all=[];for(const r of [w.root,s.object?.raw.root])r?.traverse(o=>{if(o.frustumCulled){o.frustumCulled=false;all.push(o)}});
    put(true);settleScene();late.n=0;scene.environment=sky.ibl(w.key,w.env);sky.sun.shadow=sky.shade(w.key,w.env.shadow.r,w.env.shadow.size);sky.sun.shadow.needsUpdate=true;gpu.shadowMap.needsUpdate=true;
    gpu.setRenderTarget(tiny);gently(()=>gpu.render(scene,eye));gpu.setRenderTarget(null);for(const o of all)o.frustumCulled=true;left=late.n;
    if(fresh){const keep=last,shown=waited;if(mode==='idle')resize();w.near=true;draw(C.pose(s.shots.wide()),[w,w,0],0,T0,mode!=='idle'||opening);last=keep;waited=shown;left+=late.n}
    put(false)
   };
   return (async()=>{
    for(let n=0;n<260;n++){picture();if(!left)break;do await pause(late.busy()?90:fresh&&opening?30:60);while(late.busy());if(mode==='ride'||mode==='map'){warmed.delete(item.uid);return}}
    if(s.object)s.object.ready=true;w.ready=true;nudge()
   })()
  })
 }
 let opening=false;const firsts=new Map();
 function first(item=current()){
  if(!item||!S.d?.spatial||!init()||gpu.cpu||mode!=='idle')return Promise.resolve(false);
  if(!firsts.has(item.uid))firsts.set(item.uid,(async()=>{
   opening=true;try{const s=stop(item);seen.add(s.object?.key);const h=hourOf(s.plan);if(h!==null){hourFor=item.uid;setHour(h)}await prewarm(item);warmed.add(item.uid);return true}catch(e){console.warn('journey: the opening picture: '+e.message);return false}finally{opening=false}
  })());
  return firsts.get(item.uid)
 }
 function rememberSurface(){
  const item=current();if(!item||!(S.show||window.JOURNEY.trial)||S.info?.uid!==item.uid)return;
  if(!S.busy&&S.d.spatial)plates[0].show(item,S.k);
  const mark=item.uid+':'+S.k;if(mark===lastStep)return;lastStep=mark;
  if(!gpu||!S.d.spatial)return;
  const steps=plansNow().get(item.uid)?.steps;if(!steps&&!stops.has(item.uid))return;
  nowAt(item,S.k);const s=stop(item);s.object?.raw.step(S.k);fire(s,'step:'+S.k);
  if(steps&&!S.busy&&S.show&&(mode==='rest'&&resting!==s||mode==='idle'&&s.plan.content!=='full')){
   if(mode==='idle'){last=C.pose(s.shots.sheet());skipped=arise=motionOK()}else if(!motionOK())sleep();
   stepping=true;window.JOURNEY.rest();stepping=false;return
  }
  nudge()
 }
 function inspect(){
  return {active:mode==='ride'||mode==='map',waiting:mode==='map'&&rise===1,mode,sceneId:scene?.uuid,rooms:worlds.size,stops:plansNow().size,
   from:ride?.from?.id,to:ride?.item?.id,progress:ride?.progress,ms:ride?.ms,left:ride&&mode==='ride'?Math.max(0,ride.ms-ride.clock)/(S.d.pace||1):0,eye:cam.position.toArray(),target:cam.getWorldDirection(V()).add(cam.position).toArray(),
   renderer:unavailable?'legacy':'webgl',calls:quality.calls,triangles:quality.triangles,software:!!gpu?.cpu,gpu:gpu?.name,
   size:[canvas.width,canvas.height],tier:quality.tier,restFps:quality.restFps,cpu:+quality.cpu.toFixed(2),changes:quality.changes}
 }
 addEventListener('resize',()=>{if(mode!=='idle'){resize();if(mode==='rest')restFrame(0)}});
 let tall=false;const ways={lights,gate,through,calmer,high(x){tall=x},paint(q,w){draw(q,[w,w,0],0,T0)},get last(){return last}};
 window.JOURNEY={trial:false,ways,get direction(){return reading()},timer,nowAt,warm:warmSoon,clock,quality,inspect,rest,trips,toggle,flyby,get touring(){return mode==='tour'&&trip.clock<trip.ms},get waiting(){return S.d?toWarm().length+(warming||busyWarm?1:0):1},plans:plansNow,stop,world,worlds,objects,people,prewarm,first,late,early,picture,placeReady,get behind(){return !!covered&&plansNow().get(covered.uid)?.content==='world'&&resting?.uid!==covered.uid},init,resize,cam,get scene(){return scene},get mode(){return mode},get gpu(){return gpu},refresh(){planKey='';stops.clear()},
  look(eye,aim,fov=45,worldId=REG.hub){if(!init())return;const w=world(worldId);canvas.hidden=false;draw(C.pose({eye:V(...eye),aim:V(...aim),fov}),[w,w,0],.016,T0+=.016)}};
 return {start,stop:stopRide,inspect,survey,returnFromMap,rememberSurface}
})();
