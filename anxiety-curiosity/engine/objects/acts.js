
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
 
 
 
 
})();
