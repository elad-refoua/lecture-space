
(() => {
  'use strict';
  const {TALK:T,K}=window;
  const scenes=window.RoomScenes ||= {};
  const get=id=>T.all().find(s=>s.id===id);
  const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const unit=x=>Math.max(0,Math.min(1,x));
  const ease=t=>t*t*(3-2*t);
  const original=get('10s');
  const nativeSong=original.step, nativeGuard=original.guardNext, nativeLeave=original.leave;
  const call=get('09');
  const nativeCall=call.step;
  const mySlot=(id,name)=>window.RoomItem?.id===id&&window.RoomItem.mediaSlots?.[name];
  function resetUpload(el) {
    const a=K.song.aud(el);
    if (!el.classList.contains('rm-upload')) return;
    K.song.stop(el,0);
    a.controls=false;
    el.classList.remove('rm-upload','rm-playing');
    el.querySelector('.rm-track')?.remove();
    el.querySelector('.kshint')?.classList.remove('on');
    K.song.st(el).last=0;
  }
  original.step=function(el,k,o){
    const upload=mySlot('10s','song');
    if(!upload) {
      resetUpload(el);
      return nativeSong.call(this,el,k,o);
    }
    const a=K.song.aud(el);
    if(!el.classList.contains('rm-upload')) {
      nativeLeave.call(this,el);
      el.classList.add('rm-upload');
      const panel=document.createElement('div');
      panel.className='rm-track';
      panel.innerHTML='<span aria-hidden="true">♪</span><b dir="auto"></b>';
      el.appendChild(panel);
    }
    const track=el.querySelector('.rm-track b');
    track.textContent=window.RoomItem.fields?.title||String(upload.name||'שיר להאזנה').replace(/\.[a-z0-9]{1,8}$/i,'');
    el.classList.toggle('rm-playing',k===1);
    a.controls=k===1;
    if(k===0) {
      K.song.stop(el,0);
      el.querySelector('.kshint')?.classList.remove('on');
      return;
    }
    if(!o.anim&&o.prev===1)return;
    K.song.stop(el,0);
    const state=K.song.st(el);
    state.done=false; state.last=0; state.failed=false;
    K.fadeAudio(a,1,0);
    a.muted=false;
    try {a.currentTime=0;}catch{}
    if(o.anim) a.play().catch(()=>{state.failed=true;});
  };
  original.guardNext=function(el,k,...args) {
    return el.classList.contains('rm-upload')?K.song.guardNext(el,k===1):nativeGuard.call(this,el,k,...args);
  };
  original.leave=function(el){
    nativeLeave.call(this,el);
    resetUpload(el);
  };
  call.step=function(el,k,o){
    el.classList.toggle('rm-new-call',!!mySlot('09','call'));
    return nativeCall.call(this,el,k,o);
  };
  const level=(t,levels)=>{
    const bars=levels?.levels;
    if(!bars?.length||!levels.hop_s)return .38;
    const s=Math.max(0,t/levels.hop_s),i=Math.min(bars.length-1,Math.floor(s));
    return unit((bars[i]+((bars[i+1]??bars[i])-bars[i])*(s-i))/100);
  };
  function lighting(canvas) {
    const ctx=canvas.getContext('2d');
    if(!ctx)return ()=>{};
    const ratio=canvas.width/1920;
    ctx.scale(ratio,ratio);
    const tones=['255,174,91','80,220,239','144,159,255','255,209,135'];
    function flare(x,y,w,h,rgb,a) {
      ctx.save();ctx.translate(x,y);ctx.scale(w,h);
      const fill=ctx.createRadialGradient(0,0,0,0,0,1);
      fill.addColorStop(0,'rgba('+rgb+','+a+')');
      fill.addColorStop(.48,'rgba('+rgb+','+a*.29+')');
      fill.addColorStop(1,'rgba('+rgb+',0)');
      ctx.fillStyle=fill;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    function beam(x,y,target,rgb,a) {
      const dy=963-y,dx=target-x;
      ctx.save();
      ctx.translate(x,y);ctx.transform(1,0,dx/dy,1,0,0);
      const fill=ctx.createLinearGradient(0,0,0,dy);
      fill.addColorStop(0,'rgba('+rgb+','+a+')');
      fill.addColorStop(.28,'rgba('+rgb+','+a*.27+')');
      fill.addColorStop(1,'rgba('+rgb+','+a*.07+')');
      ctx.fillStyle=fill;
      for(let j=1;j<=5;j++){
        ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(14,0);
        ctx.lineTo(35*j,dy);ctx.lineTo(-35*j,dy);ctx.fill();
      }
      ctx.restore();
      flare(x,y,110,70,rgb,.85*a+.23);
      flare(x,y,33,15,'255,254,226',.92);
      flare(target,968,250,36,rgb,a*1.45);
      flare(target,995,172,170,rgb,a*.64);
    }
    return (t,power,live)=>{
      ctx.clearRect(0,0,1920,1080);
      ctx.globalCompositeOperation='lighter';
      const fill=live ? .038+power*.139 : .03;
      [206,485,1435,1714].forEach((x,i)=>{
        const sweep=live?181*Math.sin(.65*t+i*1.48):0;
        beam(x,158+Math.abs(i-1.5)*16,x+(i<2?140:-140)+sweep,tones[i],fill);
      });
      if(!live)return;
      flare(960,838,1110,490,'80,200,240',.03+.08*power);
      for(let i=0;i<113;i++){
        const u=(i-56)/56, z=1+.37*u*u;
        const x=960+u*666*z, y=925+129*u*u;
        const a=(.7+.3*Math.sin(i*.32-t*3.25))*(.28+.70*power);
        const rgb=(i%7===0)?tones[0]:tones[1];
        flare(x,y,17*z,12*z,rgb,a);
        ctx.fillStyle='rgba(238,255,255,'+a+')';
        ctx.beginPath();ctx.ellipse(x,y,3.6*z,1.9*z,0,0,Math.PI*2);ctx.fill();
      }
    };
  }
  scenes['10s']=({screen,root,item})=>{
    root.dataset.ambient='1';
    root.classList.add('rm-stage');
    root.innerHTML='<div class="rm-space"></div><div class="rm-house"></div><canvas width="1280" height="720" aria-hidden="true"></canvas>';
    const a=K.song.aud(screen);
    const render=lighting(root.querySelector('canvas'));
    const source=item.mediaSlots?.song?null:K.SONG?.levels;
    let raf=0,previous=-Infinity,energy=0,active=false;
    function paint(now){
      if(now-previous>38||quiet()||!active||a.paused){
        previous=now;
        const t=a.currentTime||0;
        energy+=.43*(level(t,source)-energy);
        render(quiet()?0:t,quiet() ? .48:energy,active);
      }
      if(!quiet()&&active&&!a.paused&&!a.ended)raf=requestAnimationFrame(paint);
    }
    function update(){cancelAnimationFrame(raf);previous=-Infinity;paint(performance.now())}
    const events=['playing','pause','seeked','ended'];
    for(const name of events)a.addEventListener(name,update);
    return {
      step(k){
        active=item.mediaSlots?.song?k===1:k>=3;
        screen.dataset.music=active?'performance':k===0?'opening':'making';
        update();
      },
      destroy(){
        cancelAnimationFrame(raf);
        for(const name of events)a.removeEventListener(name,update);
        delete screen.dataset.music;
      }
    };
  };
  function furniture(root) {
    root.innerHTML=
      '<div class="rm-room"></div><div class="rm-desk"><div class="rm-table"></div>'+
      '<div class="rm-pad"></div><div class="rm-book"><div class="rm-pen"></div></div>'+
      '<div class="rm-cup"><div></div></div></div><div class="rm-falloff"></div>';
    root.classList.add('rm-call-stage');
    root.dataset.ambient='1';
  }
  const approach=[115,325,-330,63,-12,.54];
  const tabletop=[0,26,0,26,-7,.91];
  const handset=[-142,12,0,13,-4,.83];
  const camera=([x,y,z,rx,rz,scale])=>'perspective(2380px) translate3d('+x+'px,'+y+'px,'+z+'px) rotateX('+rx+'deg) rotateZ('+rz+'deg) scale3d('+scale+','+scale+','+scale+')';
  scenes['09']=({screen,root,item})=>{
    furniture(root);
    const phone=screen.querySelector('.ph09'), answer=phone.querySelector('.kb09.yes');
    const paper=screen.querySelector('.rp09');
    let pose=approach,frame=0,timer=0,waiting=false,at=-1,closed=false;
    const cleanup=new AbortController(), options={signal:cleanup.signal};
    const permitted=()=>!closed&&at===0&&screen.classList.contains('active')&&!item.editing&&!item.sampling;
    function stopRing(){
      clearTimeout(timer);waiting=false;
      if(K.sfx.ringing())K.sfx.stop();
    }
    function move(next,duration) {
      cancelAnimationFrame(frame);
      const source=pose,start=performance.now();
      function draw(now) {
        const u=duration&&!quiet()?unit((now-start)/duration):1;
        const e=ease(u);
        pose=next.map((v,i)=>source[i]+(v-source[i])*e);
        screen.style.setProperty('--dial-camera',camera(pose));
        if(u<1) frame=requestAnimationFrame(draw);
      }
      draw(start);
    }
    function enter(){
      waiting=false;
      const animated=permitted();
      if(animated&&screen._c4)screen._c4.t0=performance.now();
      if(screen.classList.contains('physicalCall')){
        move([0,0,0,22,0,.92],0);
      }else move(tabletop,animated?1910:0);
      if(animated) {
        timer=setTimeout(()=>{
          if(permitted()&&!document.hidden&&!K.sfx.ringing())K.sfx.ring({anim:true});
        },1300);
      }
    }
    function answerNow(e){
      if(!permitted()||waiting)return;
      e.preventDefault();e.stopPropagation();T.next();
    }
    answer.addEventListener('click',answerNow,options);
    answer.addEventListener('touchend',answerNow,options);
    window.addEventListener('room-settled',()=>{if(waiting&&at===0)enter()},options);
    window.addEventListener('message',e=>{
      if(e.source===parent&&e.data?.studio===1&&['pause','hold'].includes(e.data.type))stopRing();
    },options);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stopRing()},options);
    phone.dataset.ambient='1';paper.dataset.ambient='1';
    return {
      step(k) {
        if(k===at)return;
        const was=at;at=k;stopRing();
        screen.dataset.dial=String(k);
        if(k===0) {
          if(item.travelling&&permitted()){
            waiting=true;
            if(screen._c4)screen._c4.t0=Infinity;
            move(approach,0);
          }
          else enter();
        } else if(k===1)move(screen.classList.contains('physicalCall')?[-175,-2,0,18,0,.84]:handset,was===0?760:0);
        else cancelAnimationFrame(frame);
      },
      destroy(){
        closed=true;stopRing();cancelAnimationFrame(frame);cleanup.abort();
        screen.classList.remove('physicalCall');
        delete phone.dataset.ambient;delete paper.dataset.ambient;delete screen.dataset.dial;
        screen.style.removeProperty('--dial-camera');
      }
    };
  };
})();
