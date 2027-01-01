
(() => {
 'use strict';
 const {T,V,clamp,ease,mix,damp,span}=window.JourneyKit,W=window.JourneyWords,END=1e4;
 const Acts=window.JourneyActs=window.JourneyActs||{};
 const sound=()=>window.JourneyActivities?.sound()||{clip:null,playing:false,level:0,t:0};
 const say=(t,d)=>window.JourneyActivities?.say(t,d);
 const quiet=()=>typeof motionOK==='function'&&!motionOK();
 const mixV=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
 function act(slide,object,views,own){
  const board=W.board(object.group);
  const me={slide,k:-1,t:0,words:null,board,object,first:true};
  let from=null,to=views[0],go=1,secs=1.6,last=0;
  const pose=()=>go>=1?to:{eye:mixV(from.eye,to.eye,ease(go)),aim:mixV(from.aim,to.aim,ease(go)),fov:mix(from.fov,to.fov,ease(go))};
  me.look=(v,time=1.7)=>{if(v===to)return;from=pose();to=v;go=time?0:1;secs=time||1};
  me.pose=pose;me.view=()=>own.view?own.view(pose()):pose();
  function enter(k,jump){
   me.prev=me.k;me.k=k;me.t=jump?END:0;me.jump=jump;
   me.look(views[Math.min(k,views.length-1)],jump||me.first?0:undefined);me.first=false;own.enter(k,jump)
  }
  me.told=m=>{
   const fresh=JSON.stringify(m.words)!==JSON.stringify(me.words);
   if(fresh){me.words=m.words;me.custom=m.custom;board.empty();own.build(m.words,m.custom)}
   if(m.finish&&m.k===me.k){me.t=END;own.enter(m.k,true);return}
   if(m.k===me.k&&!m.anim){if(fresh)own.enter(m.k,me.t>=END||m.k>0);return}
   enter(m.k,quiet()||!m.anim&&!(m.k===0&&m.prev===null))
  };
  me.step=k=>{if(k!==me.k)enter(k,quiet()||k!==me.k+1)};
  me.leave=()=>{me.k=-1;me.first=true;me.t=0;board.hide();own.leave?.()};
  me.update=(dt,t,info)=>{
   const n=performance.now(),real=window.JOURNEY?.clock.manual||!last?dt:Math.min(1,(n-last)/1000);last=info.rest?n:0;
   if(info.rest){me.t+=real;if(go<1)go=Math.min(1,go+dt/secs)}
   const step=quiet()?30:info.rest?real:dt;
   if(quiet())go=1;
   if(me.k>=0&&(info.rest||me.t>=END))own.play(quiet()?1:dt,sound(),t);
   board.tick(step,!!info.rest)
  };
  me.hover=(ray,at)=>!!own.hover?.(ray,at);me.press=(ray,at)=>!!own.press?.(ray,at);
  return me
 }
 window.JourneyAct=act;
 const at=(t,a,b=a+.4)=>span(t,a,b);
 const local=(object,ray)=>{const m=object.group.matrixWorld.clone().invert();return new T.Ray(ray.ray.origin.clone().applyMatrix4(m),ray.ray.direction.clone().transformDirection(m))};
 const glowMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{c:{value:new T.Color(1,.7,.35)},k:{value:0},core:{value:.2}},
  vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 c;uniform float k,core;varying vec2 q;void main(){float r=length(q);if(r>1.)discard;float a=smoothstep(core,core*.55,r)*1.3+pow(1.-r,2.6)*.55;gl_FragColor=vec4(mix(c,vec3(1.,.97,.9),smoothstep(core,0.,r)*.75)*a,k);}'});
 const stroke=(g,w,c='#fff')=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round'};
 
 
 
 Acts.agents=object=>{
  const F=[-1.25,1.18,0],BASE={eye:[0,1.52,4.35],aim:F,fov:38};
  let me,board,w,I={},yaw=0,lift=0,toYaw=0,toLift=0,count=-1,seen=null;
  const X=-440;
  const own={
   view(p){const d=V(...p.eye).sub(V(0,1.05,0)),a=V(...p.aim).sub(V(0,1.05,0)),y=V(0,1,0);d.applyAxisAngle(y,yaw);a.applyAxisAngle(y,yaw);d.y+=lift*2.2;return seen={eye:[d.x,d.y+1.05,d.z],aim:[a.x,a.y+1.05,a.z],fov:p.fov}},
   build(words){
    w=words;I={};count=-1;const o={view:BASE,d:4.1,x:X};
    I.who=board.text(w.who,{...o,y:486,size:38,weight:600,color:'dim'});
    I.sent=board.text(w.sent,{...o,y:300,size:78,wrap:900});I.gloss=board.text(w.gloss,{...o,y:70,size:44,wrap:640,color:'dim',weight:600});
    const p={view:BASE,size:44};I.three=[board.text(w.three[0]||'',{...p,point:[.52,1.06,.10],y:84,color:'warm'}),null,board.text(w.three[2]||'',{...p,point:[-.50,1.06,.10],y:84,color:'cool'})];
    I.engineer=board.pane(glowMat(),{view:BASE,x:0,y:0,w:190,h:190,d:4,order:19});I.engineer.mesh.visible=false;I.engineer.mesh.material.uniforms.k.value=0;
    I.more=board.text(w.more,{...o,x:X+120,y:372,size:60});I.count=board.text(w.count,{...o,y:236,size:236,color:'warm',rise:0});I.agents=board.text(w.agents,{...o,y:86,size:92});I.dot=board.text(w.dot,{...o,y:-10,size:44,color:'dim',weight:600});
    const R=['#ffb765','#8fdcff','#d3b4ff'],wide=w.roles.map(r=>W.measure(r,{size:62})+60),sum=wide.reduce((a,b)=>a+b,0);let x=X+sum/2;I.roles=w.roles.map((r,i)=>{x-=wide[i]/2;const it=board.text(r,{...o,x,y:-116,size:62,color:R[i]});x-=wide[i]/2;return it});
    I.still=board.text(w.more+w.count+' '+w.agents,{...o,y:404,size:54});
    I.day=board.text('0',{...o,y:150,size:380,color:'warm',rise:0});I.days=board.text(w.daysLabel,{...o,y:-72,size:78});
    I.on=board.text(w.on,{...o,y:300,size:112,color:'warm'});I.chips=w.chips.map((c,i)=>board.text(c,{...o,y:150-i*88,size:66}));I.proto=board.text(w.proto,{...o,y:-140,size:46,color:'dim',weight:600});
    I.sun=board.pane(glowMat(),{view:BASE,x:0,y:0,w:300,h:300,d:5.2,order:3});I.sun.mesh.visible=false
   },
   enter(k,jump){
    if(k===0)object.cue('seed',jump?'':me.prev<0?'now':'');
    if(k===1){object.cue('born',jump?'now':'');object.cue('day',.7)}
    if(k===2){object.cue('born','now');object.cue('role',-1);if(jump)object.cue('clock',8)}
    if(k===3){object.cue('born','now');object.cue('role',-1);object.cue(jump?'whole':'done')}
    if(!w)return;
    board.hide([I.who]);I.who.show(true,.4);
    if(k===0){I.sent.show(true,jump?0:.3);I.gloss.show(true,jump?0:1.6);I.three[0]?.show(true,jump?0:.8);I.three[2]?.show(true,jump?0:1.2)}
    if(k===1){I.more.show(true,jump?0:.3);I.count.show(true,jump?0:.3);I.agents.show(true,jump?0:.5);I.dot.show(true,jump?0:1);I.roles.forEach((r,i)=>r.show(true,jump?0:2.8+i*1.5));if(jump)I.count.write(w.count)}
    if(k===2){I.still.show();I.day.show(true);I.days.show(true,.3);I.day.write(jump?String(w.days):'0')}
    if(k===3){I.on.show(true,jump?0:3);I.chips.forEach((c,i)=>c.show(true,jump?0:3.3+.3*i));I.proto.show(true,jump?0:4.1)}
   },
   play(dt){
    const k=me.k,t=me.t;
    yaw=damp(yaw,toYaw,2.6,dt);lift=damp(lift,toLift,2.6,dt);
    if(seen)for(const it of board.items)if(it.o.view)it.move({view:seen});
    if(!w)return;
    const g=I.engineer,u=g.mesh.material.uniforms;u.k.value=damp(u.k.value,k===0?.9:0,3,dt);g.mesh.visible=u.k.value>.01;u.c.value.setRGB(1,.62,.26);
    if(g.mesh.visible&&seen){const b=W.basis(seen),p=V(.52,1.06,.10),d=p.clone().sub(b.eye).dot(b.f);g.mesh.position.copy(p);g.mesh.quaternion.copy(b.turn);g.mesh.scale.setScalar((185+12*Math.sin(t*1.7))*b.k*d)}
    if(k===1){
     const n=w.n||1000,p=1-Math.pow(1-clamp((t-.3)/1.8),3),v=t>=2.1?w.count:(Math.round(n*p/25)*25).toLocaleString('en-US');if(v!==count){count=v;I.count.write(v)}
     const hi=t>2.8?Math.floor(t/1.5)%3:-1;object.cue('role',hi);I.roles.forEach((r,i)=>{r.lift=damp(r.lift,i===hi?1.35:.7,8,dt);r.scale=damp(r.scale,i===hi?1.08:1,8,dt)})
    }
    const D=w.days||8,td=(t-.7)/.7,run=k===2&&td>=0&&td<D;
    if(k===2){const d=clamp(td,0,D);object.cue('clock',Math.max(.7*(1-at(t,0,.7)),d*8/D));I.day.write(String(Math.floor(d)));I.day.scale=1+.10*Math.pow(1-(d%1),6)*(run?1:0)}
    I.sun.mesh.visible=run;if(run&&seen){const p=td%1,sun=p<.62,q=sun?p/.62:(p-.62)/.38,s=I.sun.mesh.material.uniforms;s.k.value=Math.sin(Math.PI*q)*(sun?1:.75);s.c.value.setRGB(...(sun?[1,.66,.26]:[.62,.78,1]));I.sun.o.view=seen;I.sun.put({x:930-1010*q,y:210+255*Math.sin(Math.PI*q),w:sun?420:240,h:sun?420:240});object.day=sun?Math.sin(Math.PI*q):0}else object.day=0
   },
   leave(){toYaw=toLift=0;object.cue('reset')},
   hover(ray,p){if(!p){toYaw=toLift=0;return false}toYaw=-p.x*.375;toLift=-p.y*.12;return false}
  };
  me=act('11',object,[BASE],own);board=me.board;return me
 }
})();
