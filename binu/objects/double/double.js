
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,clamp,mix,damp}=K,sin=Math.sin;
 const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 const Bodies=window.JourneyDoubleBodies=window.JourneyDoubleBodies||{};
 Bodies.carved=(ctx,{rest,lod})=>{
  const F=window.JourneyLookdev.figure,near=lod||'near',f=F.create(T,F.dress(window.JourneyDoubleLook),{label:false,lod:near}),h=f.entry.height/1.75;
  f.setLabelVisible(false);f.lookAt(null);
  const thin=F.create(T,f.entry,{label:false,lod:'far'}),caster=new T.SkinnedMesh(thin.mesh.geometry,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
  caster.name='shadow of the double';caster.castShadow=true;caster.frustumCulled=false;f.mesh.parent.add(caster);caster.bind(f.mesh.skeleton,new T.Matrix4());
  const {PARENT,A_SPREAD}=window.JourneyFigureBody,a0=[V(sin(A_SPREAD),-Math.cos(A_SPREAD),0),V(-sin(A_SPREAD),-Math.cos(A_SPREAD),0)],Z=V(0,0,1);
  let e={pitch:0,yaw:0,tilt:0,lean:0,twist:0,side:0,rest:0,hand:null},moving=false,end=null;
  const pq=i=>{const p=f.bones[i].position.clone(),q=f.bones[i].quaternion.clone();for(let k=PARENT[i];k>=0;k=PARENT[k]){p.applyQuaternion(f.bones[k].quaternion).add(f.bones[k].position);q.premultiply(f.bones[k].quaternion)}return {p,q}};
  function hanging(i){const u=i?10:6,s=pq(u).p,el=pq(u+1).p,w=pq(u+2),d=w.p.clone().sub(s).normalize(),pole=el.sub(s);pole.addScaledVector(d,-pole.dot(d));if(pole.lengthSq()<1e-6)pole.set(i?-.2:.2,0,-1);return {at:w.p,elbow:pole.normalize(),palm:a0[i].clone().applyQuaternion(w.q),thumb:Z.clone().applyQuaternion(w.q)}}
  const between=(a,g,w)=>({at:a.at.clone().lerp(V(...g.at),w).multiplyScalar(1/h).toArray(),elbow:a.elbow.clone().lerp(V(...g.elbow).normalize(),w).toArray(),hand:a.palm.clone().lerp(V(...g.palm).normalize(),w).toArray(),thumb:a.thumb.clone().lerp(V(...g.thumb).normalize(),w).toArray()});
  const mir=(a,b,k)=>b.map((v,i)=>mix(v,i?a[i]:-a[i],k)),other=g=>({at:mir(g.at,rest.at,g.w2).map((v,i)=>i===1?v+.10*Math.sin(Math.PI*g.w2):v),elbow:mir(g.elbow,rest.elbow,g.w2),palm:mir(g.palm,rest.palm,g.w2),thumb:mir(g.thumb,rest.thumb,g.w2)});
  const flat=p=>[p[0],0,p.at(-1)];
  return {group:f.group,figure:f,
   stand(){moving=false;end=null;f.standAt([0,0,0],0)},
   walk(points,speed,done){moving=true;end=done;f.walkTo(points.map(flat),speed,{onArrive:()=>{moving=false;end?.()}})},
   enter(points,speed,done){moving=true;end=done;f.walkTo(points.map(flat),speed,{fromHere:false,facing:0,onArrive:()=>{moving=false;end?.()}})},
   get walking(){return moving},get place(){const s=f.state;return {x:s.x,z:s.z,yaw:s.yaw}},
   express(x){e=x},
   update(dt,t){
    const pose={lean:e.lean,twist:e.twist,side:e.side,head:{yaw:e.yaw,pitch:e.pitch,tilt:e.tilt}};
    f.setPose(pose);f.update(dt,t);
    const g=e.hand,l=g&&g.w>.002,r=e.rest>.002;
    if(l||r){const L=l&&hanging(0),R=r&&hanging(1);if(l)pose.left=between(L,g,g.w);if(r)pose.right=between(R,g&&g.w2>.002?other(g):rest,e.rest);f.setPose(pose);f.update(0,t)}
    const d=-f.state.z;f.setLod(d>13?'far':d>4?'mid':near)
   },
   light:f.place,sun:v=>{f.setSun(v);f.setShadows(false,true);f.setShade({long:0,amount:.9,lift:.008})},dispose:()=>{caster.material.dispose();thin.dispose();f.dispose()}}
 };
 const HAND={
  beat:{at:[.245,1.275,.365],elbow:[.32,-1,-.35],palm:[.02,.52,.85],thumb:[.72,.62,.05]},
  open:{at:[.455,1.300,.310],elbow:[.36,-1,-.35],palm:[.38,.22,.90],thumb:[.86,.48,-.2]},
  heart:{at:[.085,1.31,.190],elbow:[.9,-.8,-.1],palm:[-.92,.34,.05],thumb:[0,.95,.2]},
  shrug:{at:[.480,1.30,.230],elbow:[.5,-1,-.4],palm:[.70,.12,.70],thumb:[.62,.70,-.3]},
  plates:{at:[.560,1.38,.200],elbow:[.4,-1,-.4],palm:[.92,.20,.35],thumb:[.1,.95,-.2]}
 };
 const blend=(a,b,k)=>Object.fromEntries(Object.keys(a).map(n=>[n,a[n].map((v,i)=>mix(v,b[n][i],k))]));
 const MOVES={
  beat:t=>({hand:HAND.beat,both:.5+.5*sin(t*1.6-1.2)}),
  open:(t,d)=>({hand:blend(HAND.beat,HAND.open,smooth(.1,.7,t)*(1-.4*smooth(d-1.2,d,t))),both:smooth(.3,.9,t)*(.55+.45*sin(t*1.3))}),
  sure:(t,d)=>({hand:blend(HAND.open,HAND.beat,.5+.5*sin(t*1.9)),tilt:.035*sin(t*1.1),both:smooth(-.2,.5,sin(t*1.25+.4))}),
  hello:(t,d)=>({hand:blend(HAND.open,HAND.beat,smooth(d*.35,d*.6,t)),both:1-smooth(d*.4,d*.6,t),nod:.13*smooth(d-1.25,d-1.0,t)*Math.max(0,sin((t-d+1.25)*8.6))}),
  thanks:(t,d)=>({hand:blend(HAND.beat,HAND.heart,smooth(.35,.8,t)),nod:.11*smooth(.1,.4,t)*(1-smooth(d-.4,d,t))}),
  me:(t,d)=>({hand:blend(HAND.heart,HAND.beat,smooth(1.1,1.7,t)),both:smooth(1.9,2.6,t)*(.5+.5*sin(t*1.2-1)),nod:.03*(1-smooth(.4,1,t))}),
  ask:(t,d)=>({hand:blend(HAND.beat,HAND.plates,smooth(d-1.5,d-.5,t)),tilt:.07*smooth(d-1.3,d-.4,t)}),
  maybe:(t,d)=>({hand:HAND.shrug,both:1,tilt:.13*smooth(.0,.35,t),side:-.03,full:1})
 };
 let stage=null;
 const UP=-.075;
 window.JourneyObjects.double={create(ctx,options={}){
  const D=window.JourneyDoubleLines,Things=window.JourneyDoubleThings,scene=options.scene||'open',lang=options.lang||'he',rtl=lang!=='en';
  const root=new T.Group(),script=D.scenes[scene],closing=D.closings[options.version||'b'],PRESS=script.presses;
  const path=options.path||[[.95,-3.1],[1.75,-6.4],[2.0,-9.2],[2.45,-14],[2.95,-18.6],[3.15,-21]];
  const LECTERN=[-.60,.12],desk=new T.Group();desk.position.set(LECTERN[0],0,LECTERN[1]);root.add(desk);
  Things.lectern(desk);const glass=Things.glass(desk,[-.17,.10]);
  const plates=scene==='return'?Things.plates(root,{rtl,...options.plates}):null;
  const body=Bodies[options.body||'carved'](ctx,{lod:options.lod,rest:{at:[LECTERN[0]+.225,Things.TOP+.045,LECTERN[1]+.05],elbow:[-.55,-.75,-.75],palm:[-.62,-.30,.72],thumb:[.72,-.1,.66]}});
  root.add(body.group);
  const voice=window.JourneyDoubleVoice.create();
  let words={},k=-1,choice=0,mark=1,here=false,after=null,clock=0,kept=null,keep=0,coming=false,early=false,round=0;
  const s={w:0,w2:0,rest:1,quick:0,slow:0,nod:0,tilt:0,side:0,hand:HAND.beat};
  const answers=()=>words.answers?.length===3?words.answers:closing.answers.map(a=>a[lang]||a.he);
  const spoken=(p,n)=>p.do==='say'?p.lines:p.do==='ask'?[closing.ask]:p.do==='answer'?[closing.answers[(n||1)-1].says]:p.do==='last'?[closing.last]:[];
  const after_=n=>{let on=script.here;for(let i=0;i<=n;i++){const d=PRESS[i]?.do;if(d==='come')on=true;if(d==='leave'||d==='empty')on=false}return on};
  const appear=on=>{here=on;body.group.visible=on;if(on)body.stand()};
  function boards(n,jump){
   if(!plates)return;const d=PRESS[n]?.do,late=n>=PRESS.findIndex(p=>p.do==='answer'),shown=d==='ask'?[1,1,1]:d==='leave'&&window.JourneyEnding?.on()?[0,0,0]:late?[1,2,3].map(i=>i===(choice||mark)):[0,0,0];
   plates.words(answers());plates.show(shown,d==='ask'?0:choice||mark,jump);plates.mark(d==='ask'?mark:late&&shown.some(Boolean)?choice||mark:0,jump)
  }
  const away=()=>{body.walk(path,options.pace||1.3,()=>{if(PRESS[k]?.do==='leave')appear(false)})};
  function go(n,jump){
   n=clamp(n,0,PRESS.length-1);stage=scene;left=false;const p=PRESS[n],was=voice.now.speaking,held=voice.now.id&&current_;k=n;after=null;coming=early=false;round=0;voice.cut();
   if(p.do==='ask'||p.do==='come'||p.do==='empty'){if(jump&&p.do==='ask'&&choice)mark=choice;else if(!jump||p.do!=='ask')mark=1;choice=0}
   if(jump){glass.still();appear(after_(n));Object.assign(s,{w:0,w2:0,rest:1,quick:0,slow:0,nod:0,tilt:0,side:0});kept=null;boards(n,true);body.express(face());body.update(0,clock);return}
   if(!after_(n-1)===here&&!body.walking)appear(after_(n-1));
   if(p.do==='cut'){glass.tremble();if(was&&held){kept=held;keep=.75}}
   else kept=null;
   if(p.do==='come'){appear(true);s.rest=0;coming=true}
   if(p.do==='answer'&&!choice)choice=mark;const lines=spoken(p,choice),start=()=>{
    boards(n,false);if(p.do==='leave')away();else if(lines.length)voice.play(lines)
   };
   if((body.walking||coming)&&p.do!=='come')after=start;else if(p.do!=='come')start()
  }
  const PACE=options.paceBack||1.45,SOON=1.2;
  function last(m){const out=[[0,0]];let at=[0,0];for(const q of path){const d=Math.hypot(q[0]-at[0],q.at(-1)-at[1]);if(d>=m){out.push([mix(at[0],q[0],m/d),mix(at[1],q.at(-1),m/d)]);break}out.push([q[0],q.at(-1)]);m-=d;at=[q[0],q.at(-1)]}return out.reverse()}
  function comes(resting){
   if(coming){const fly=resting?0:(window.JOURNEY?.inspect?.().left||0)/1000;coming=false;early=!resting;body.enter(last(PACE*(fly+SOON)),PACE)}
   else if(early&&resting){early=false;const p=body.place;if(body.walking&&Math.hypot(p.x,p.z)>PACE*(SOON+.7))body.enter(last(PACE*SOON),PACE)}
  }
  let current_=null,left=false;
  const face=(q=s)=>({pitch:Math.min(-.02,UP+.060*(q.quick-q.slow)*q.w)+q.nod,yaw:.022*sin(clock*.61)*q.w+.012*sin(clock*1.7)*q.slow,tilt:q.tilt+.018*sin(clock*.83+1)*q.slow,
   lean:.012+.095*q.slow+.020*(q.quick-q.slow)*q.w,twist:-.045*(q.w-q.w2)+.055*sin(clock*1.5)*q.slow,side:q.side+.022*sin(clock*1.8)*q.slow,rest:q.rest,hand:{...q.hand,w:q.w,w2:q.w2*q.w}});
  function update(dt,t,info){
   clock+=dt;const resting=info?.rest!==false;
   if(left&&resting&&!body.walking&&k!==PRESS.length-1){k=PRESS.length-1;after=null;voice.cut();appear(after_(k));boards(k,true)}
   const mine=stage===scene;for(const c of root.children)if(c!==body.group&&c.name!=='words')c.visible=mine;if(mine&&here)comes(resting);body.group.visible=mine&&here;if(!mine)return;
   voice.hold(!resting);voice.update(dt);
   if(after&&!voice.busy&&!body.walking&&document.querySelector('#black')?.hidden!==false){const f=after;after=null;f()}
   const v=voice.now,line=v.speaking&&D.lines[v.id],r=voice.rhythm(),m=line?(MOVES[line.move]||MOVES.beat)(v.t,v.dur):null;
   const walking=body.walking;
   s.quick=damp(s.quick,r.quick,r.quick>s.quick?26:11,dt);s.slow=damp(s.slow,r.slow,5,dt);
   const lift=m?m.full?smooth(0,.12,v.t):smooth(.04,.18,r.slow):0;
   if(kept&&(keep-=dt)>0){s.quick=s.slow=0}else{
    kept=null;s.w=damp(s.w,walking?0:lift,walking?9:m?m.full?11:6.5:2.8,dt);s.w2=damp(s.w2,walking?0:(m?.both||0)*lift,walking?9:m?5:3,dt);
    for(const n of ['nod','tilt','side'])s[n]=damp(s[n],walking?0:m?.[n]||0,n==='nod'?16:5,dt);
    if(m){const goal={...m.hand,at:[m.hand.at[0]+.045*sin(clock*2.6)*s.slow+.06*(s.quick-s.slow),m.hand.at[1]+.17*(s.quick-.34)*(m.full?.25:1)+.028*sin(clock*2.1),m.hand.at[2]+.10*(s.quick-.4)]};for(const n in goal)s.hand={...s.hand,[n]:s.hand[n].map((x,i)=>damp(x,goal[n][i],n==='at'?18:10,dt))}}
   }
   current_=line?s:null;
   s.rest=damp(s.rest,here&&!walking?1:0,walking?8:2.4,dt);
   if(here){lighten();body.express(face());body.update(dt,t)}
   glass.update(dt);plates?.update(dt,t)
  }
  let know=null;const at=V(),sun=V();
  function lighten(){
   const L=body.light,g=window.JourneyParts.garden,p=body.place||{x:0,z:0},w=window.JOURNEY?.world?.('garden');if(!L)return;
   if(know===null&&g&&window.JourneyPlaces)try{know=window.JourneyPlaces.of('garden',{root:g.garden.group,places:g.places,stations:g.stations||{}})}catch(e){know=false}
   at.set(p.x,0,p.z).applyMatrix4(root.matrix);
   if(know)know.light(at.x,at.z,-p.z+5,L);
   const q=options.front??1,far=clamp(1+p.z/7),hour=w?.hour??options.hour??0,f=mix(1,.42,smooth(.8,1,hour));
   L.plB.value.r+=.62*f*q*far;L.plB.value.g+=.44*f*q*far;L.plB.value.b+=.31*f*q*far;L.plBd.value.set(-.25,.35,1).applyQuaternion(root.quaternion.setFromRotationMatrix(root.matrix)).normalize();
   const d=w?.env?.sun?.dir;if(d)body.sun?.(sun.copy(d));else if(options.sun)body.sun?.(sun.set(...options.sun))
  }
  if(plates)plates.words(answers());
  voice.prepare(PRESS.flatMap(p=>spoken(p,0)));if(scene==='return')voice.prepare(closing.answers.map(a=>a.says));
  window.JourneyDoubleVoice.ready.then(on=>{if(on)voice.prepare([...PRESS.flatMap(p=>spoken(p,0)),...(plates?closing.answers.map(a=>a.says):[])])});
  const playing=stage;go(0,true);k=-1;if(playing)stage=playing;
  return {root,footprint:{r:1.2,h:1.85},focus:[0,1.2,0],scene,
   shots:{object:VIEWS[scene][0],close:{eye:[0,1.52,3.3],aim:[.1,1.35,0],fov:30}},
   go,step(n){},update,
   text(w){words=w||{};if(plates){plates.words(answers())}},
   choose(n){n=+n;if(!plates||!(n>=1&&n<=3))return false;const ask=PRESS.findIndex(p=>p.do==='ask');if(k<ask||k>ask+1)return false;choice=mark=n;if(k===ask+1)go(k,false);else plates.mark(n);return true},
   take(){if(!plates?.marked||choice||PRESS[k]?.do!=='ask')return false;return this.choose(mark)},
   get leaves(){return scene==='return'&&PRESS[k]?.do==='leave'},
   turn(dir){const d=PRESS[k]?.do;if(!plates)return false;
    if(d==='answer')return dir<0&&voice.now.speaking;
    if(d!=='ask')return false;
    if(choice)return dir<0;
    if(!plates.marked)return dir>0;
    if(dir>0&&round<3){round++;mark=mark%3+1;plates.mark(mark);return true}
    this.choose(mark);return 'next'},
   get asking(){return PRESS[k]?.do==='ask'},
   hit:ray=>PRESS[k]?.do==='ask'?plates.hit(ray):0,
   cue(name,data){
    if(name==='voice')for(const [id,src] of Object.entries(data||{}))voice.replace(id,src);
    if(name==='choose')this.choose(data?.n??data?.value);
    if(name==='calm'){voice.cut();voice.open(false);left=true}
    if(name==='wake'){left=false;voice.open(true)}
   },
   get state(){return {scene,k,here,choice,mark:plates?.marked||0,walking:body.walking,speaking:voice.now.speaking?voice.now.id:null,t:voice.now.t,place:body.place,water:glass.amount,plates:plates?.list.map(p=>+p.a.toFixed(2))}},
   voice,body,dispose(){voice.dispose();body.dispose();K.dispose(root)}}
 }};
 const VIEWS={open:[{eye:[0,1.50,5.2],aim:[.22,1.075,0],fov:27.5}],return:[{eye:[0,1.50,5.2],aim:[.72,1.16,0],fov:30.5}]};
 window.JourneyActs=window.JourneyActs||{};
 window.JourneyActs.double=object=>{
  let words;const caption=window.JOURNEY_DOUBLE_CAPTIONS;let line=null,shown='';
  const me=window.JourneyAct(null,object,VIEWS[object.scene],{
   build(w){words=w;object.text(w);if(caption){shown='';line=me.board.text('',{view:VIEWS[object.scene][0],y:-440,d:2.2,size:46,wrap:1500})}},
   enter(k,jump){object.go(k,jump)},
   play(){if(!line)return;const n=object.voice.now,t=n.speaking?window.JourneyDoubleVoice.text(n.id):'';if(t!==shown){shown=t;line.write(t);line.show(!!t)}},
   leave(){object.voice.cut()},
   hover:ray=>!!ray&&!!object.hit(ray),
   press(ray){const n=object.hit(ray);if(n)object.choose(n);else if(!object.take())return false;window.step?.(1);return true}
  });
  const told=me.told;me.told=m=>{if(object.scene==='return'&&m.k===0&&m.arrive===false&&!m.anim&&!m.finish)m={...m,prev:0};told(m)};
  me.take=()=>object.take();Object.defineProperty(me,'leaves',{get:()=>object.leaves});
  me.choose=n=>object.choose(n);me.turn=dir=>object.turn(dir);Object.defineProperty(me,'asking',{get:()=>object.asking});return me
 }
})();
