
(function () {
  'use strict';
  const scenes = window.RoomScenes || (window.RoomScenes = {});
  const quiet = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = x => Math.min(1, Math.max(0, x));
  const rad = Math.PI / 180;
  const TAU = Math.PI * 2;
  const ease = t => t * t * (3 - 2 * t);
  function listen() {
    const controller = new AbortController();
    return {
      add(el, event, fn) { el.addEventListener(event, fn, {signal:controller.signal}); },
      stop() { controller.abort(); }
    };
  }
  const envelopes = new WeakMap();
  async function measureVoice(src) {
    const bytes = /^data:/i.test(src) ? Uint8Array.from(atob(src.slice(src.indexOf(',')+1)), c=>c.charCodeAt(0)) : new Uint8Array(await fetch(src).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)));
    const ctx = new OfflineAudioContext(1,1,12000);
    const buffer = await ctx.decodeAudioData(bytes.buffer);
    const stride = Math.round(buffer.sampleRate/20);
    const points = new Float32Array(Math.ceil(buffer.length/stride));
    for(let ch=0;ch<buffer.numberOfChannels;ch++){
      const a=buffer.getChannelData(ch);
      for(let j=0;j<points.length;j++){
        const from=j*stride,end=Math.min(a.length,from+stride);
        let sum=0;
        for(let i=from;i<end;i++)sum+=a[i]*a[i];
        points[j]=Math.max(points[j],Math.sqrt(sum/(end-from)));
      }
    }
    const sorted=points.slice().sort();
    const ref=Math.max(.002,sorted[Math.floor(.95*sorted.length)]||0);
    return Uint8Array.from(points,x=>Math.round(100*clamp((x/ref-.05)/.95)**.68));
  }
  function replacementEnvelope(audio, data, refresh) {
    const src=audio.getAttribute('src')||'';
    if(src&&!/^data:/i.test(src)){
      if(Array.isArray(data.given)){data.env=Uint8Array.from(data.given);refresh();return}
      let kept=envelopes.get(audio);
      if(!kept||kept.src!==src)envelopes.set(audio,kept={src,hear:SpaceMedia.listener(audio),env:null});
      if(kept.env)data.env=kept.env;
      if(!kept.whole)kept.whole=window.OfflineAudioContext&&location.protocol!=='file:'&&!(data.dur>600)?measureVoice(src).catch(()=>null):Promise.resolve(null);
      kept.whole.then(env=>{if(env){kept.done=true;data.env=kept.env=env;refresh()}});
      data.hear=t=>{
        if(kept.done)return;
        const now=kept.hear(t),n=Math.ceil((data.dur||600)*20)+2,j=Math.floor(t*20);if(now===null||j>=n)return;
        if(!kept.env)data.env=kept.env=Uint8Array.from({length:n},(_,i)=>(data.bars||[])[Math.floor(i*(data.bars?.length||0)/n)]||0);
        const v=Math.round(100*now),a=kept.last;if(a!==undefined&&j>a+1&&j-a<=12)for(let i=a+1;i<j;i++)kept.env[i]=Math.round(kept.env[a]+(v-kept.env[a])*(i-a)/(j-a));
        kept.env[j]=kept.env[Math.min(n-1,j+1)]=v;kept.last=j
      };return
    }
    if(!window.OfflineAudioContext || !/^data:(?:audio|video)\//i.test(src) ||
       src.length>24*1024*1024 || data.dur>600) return;
    let entry=envelopes.get(audio);
    if(!entry || entry.src!==src){
      entry={src,result:measureVoice(src).catch(()=>null)};
      envelopes.set(audio,entry);
    }
    entry.result.then(env=>{if(env){data.env=env;refresh()}});
  }
  function channel(screen, item, t) {
    const custom = screen._studioPodcast;
    const cues = (custom || window.K.NLM8).cues;
    let low = 0, high = cues.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (cues[mid].a <= t) low = mid + 1;
      else high = mid;
    }
    const i = low - 1, cue = cues[i];
    if (!custom) return (i === 3 || i === 8 || i >= 13) ? 'b' : 'a';
    if (!cue || t >= cue.b) return 'both';
    const s = String(item?.podcast?.cues?.[i]?.[3] || cue.he || '');
    if (/^(?:א|א׳|A|1|דובר 1|דוברת 1|Speaker 1)(?:\s*[:־–-]|$)/iu.test(s)) return 'a';
    if (/^(?:ב|ב׳|B|2|דובר 2|דוברת 2|Speaker 2)(?:\s*[:־–-]|$)/iu.test(s)) return 'b';
    return 'both';
  }
  scenes['01r'] = function ({screen, root, room, item}) {
    const events = listen(), audio = screen.querySelector('audio');
    root.classList.add('air-studio');
    root.dataset.booth = room === 'studio' ? 'studio' : 'portable';
    root.innerHTML =
      '<div class="air-board"><canvas aria-hidden="true" width="1120" height="204"></canvas></div>' +
      '<div class="air-mic air-a"><i></i></div><div class="air-mic air-b"><i></i></div>' +
      '<div class="air-deck"><i></i><i></i></div>' +
      '<button type="button" class="air-listen"><i></i><b dir="ltr"></b></button>';
    const btn = root.querySelector('.air-listen'), timer = btn.querySelector('b');
    const panel = root.querySelector('canvas'), g = panel.getContext('2d');
    const W = panel.width, H = panel.height;
    const data = screen._studioPodcast || window.K.NLM8;
    const hosts = window.boothHosts(root,data,!!screen._studioPodcast);
    let frame = 0, step = -1, alive = true;
    const mmss = t => [Math.floor(t / 60), Math.floor(t % 60)].map(n => String(n).padStart(2,'0')).join(':');
    function paint() {
      if (!alive) return;
      cancelAnimationFrame(frame);
      const live = step === 1 && !audio.paused && !audio.ended;
      const t = step === 1 ? audio.currentTime : 0;
      const duration = Number.isFinite(audio.duration) ? audio.duration : data.dur;
      const who = step===1 ? channel(screen, item, t) : '';
      const playing = live ? who : 'none';
      if (root.dataset.speaking !== playing) root.dataset.speaking = playing;
      const words = mmss(t) + ' / ' + mmss(duration || 0);
      if (timer.textContent !== words) timer.textContent = words;
      btn.setAttribute('aria-label', live ? 'השהיית ההקלטה' : 'השמעת ההקלטה');
      if (live) data.hear?.(t);
      const real = data.env;
      const color = who === 'b' ? '#9feafa' : '#ffda9f';
      const j0 = Math.floor(t*20), mix = screen._studioPodcast ? t*20-j0 : 0;
      const level = real && step===1 ?
        ((real[j0]||0)*(1-mix)+(real[j0+1]||0)*mix)/100 : 0;
      hosts(step,t,duration,who,level,quiet(),!live);
      root.style.setProperty('--air-volume', quiet() ? '.5' : String(.44 + level * .56));
      g.clearRect(0,0,W,H);
      const n = 129, pitch = (W-20)/n;
      const sweep = (step === 1 && duration) ? clamp(t/duration)*n : -1;
      const samples = real || data.bars || [];
      for (let b=0; b<n; b++) {
        const x = W-10-(b+.5)*pitch;
        const fixed = Math.floor((b+.5)*samples.length/n);
        const j = real && step === 1 && !quiet() ? Math.floor(t*20) + b - (n>>1) : fixed;
        const energy = Math.sqrt(Math.max(0,samples[j] || 0)/100);
        const amp = 2 + energy * (H*.46) * Math.pow(Math.sin(Math.PI*b/(n-1)),.64);
        g.fillStyle = color;
        g.globalAlpha = step !== 1 ? .69 : real ? .14 + .86*Math.pow(Math.sin(Math.PI*b/(n-1)),3) : b<sweep ? .95:.24;
        g.fillRect(x-2.3,H/2-amp,4.6,amp*2);
      }
      g.globalAlpha = 1;
      if (live && !document.hidden && !quiet()) frame = requestAnimationFrame(paint);
    }
    if(screen._studioPodcast) replacementEnvelope(audio,data,paint);
    events.add(btn, 'click', e => {
      e.stopPropagation();
      if (!audio.paused) { audio.pause(); return; }
      if (audio.ended) audio.currentTime = 0;
      audio.play().catch(paint);
    });
    for (const ev of ['play','pause','ended','loadedmetadata','seeked','timeupdate']) events.add(audio, ev, paint);
    events.add(document, 'visibilitychange', paint);
    return {
      step(k) {
        step = k;
        root.dataset.step = k;
        btn.hidden = k !== 1;
        paint();
      },
      destroy() {
        alive = false;
        events.stop();
        cancelAnimationFrame(frame);
      }
    };
  };
  const places = {
    he:[35,32], xx:[38,56], ar:[31,30], en:[-77,39], fr:[2,49], es:[-4,40], fa:[51,36],
    de:[13,52], it:[12,42], pt:[-47,-16], uk:[30,50], tr:[33,40], hi:[77,29], el:[24,38]
  };
  const shores = [
    [-17,14,-14,21,-9,27,-6,35,-2,36,2,36.5,10,37,11,34,15,32,20,30,24,32,30,31,33,31,36,23,40,16,43,12,51,12,49,7,44,1,41,-2,39,-7,40,-11,39,-16,35,-19,35,-25,32,-27,29,-32,25,-34,18,-35,14,-29,12,-21,12,-16,13,-13,12,-6,9,-2,10,4,5,6,0,5,-7,5,-12,7,-16,11],
    [43,-22,44,-17,49,-12,50,-16,47,-25,44,-26],
    [-9,36,-9,43,-2,43.5,-1,46,-5,48,1,50,5,52,9,54,8,57,11,58,13,55,18,55,23,57,28,60,23,60,24,65,21,64,18,59,14,56,11,59,7,58,5,60,7,63,12,66,20,70,29,71,35,69,41,67,36,66,34,64,43,67,50,68,59,69,68,68,67,73,72,72,74,67,80,73,94,76,104,77,113,73,126,73,128,71,139,72,145,71,151,71,157,70,166,69,175,70,180,68,180,65,171,62,166,60,162,56,163,53,157,51,157,57,163,61,157,62,149,60,141,59,137,55,142,52,139,46,132,43,129,40,129,35,126,35,125,39,121,40,120,37,123,37,121,33,122,30,120,26,117,23,110,21,108,22,106,20,108,16,109,11,105,9,104,12,100,13,100,8,104,2,102,2,99,7,98,14,94,16,93,21,89,22,85,19,80,15,80,10,77,8,74,14,72,20,69,22,68,24,64,25,60,25,57,26,52,27,49,30,51,25,54,24,56,26,57,24,60,22,57,18,52,16,49,14,44,13,42,16,39,21,34,28,35,32,36,36,34,36,30,36,27,37,26,40,31,41,36,42,40,41,41,42,37,45,34,45,35,44,30,46,28,43,28,41,24,40,23,38,23,36,21,37,19,41,15,44,13,45,16,41,18,40,16,38,13,41,10,44,7,44,5,43,3,43,2,41,0,39,-1,37,-6,36],
    [48,45,48,40,51,36,54,38,53,42,51,46], [-5,50,-1,51,2,53,-2,55,0,58,-5,59,-6,56,-4,54,-5,53],
    [-10,52,-9,55,-6,55,-6,52],[-25,65,-22,67,-14,66,-14,64,-22,64], [9,43,10,40,9,39,8,40], [12,38,16,38,15,37],
    [130,32,136,35,140,35,142,41,139,40,137,36,133,35,132,33], [140,42,142,45,145,44,143,42],
    [120,22,122,25,121,22], [79,8,81,10,82,7,80,6],[120,18,123,18,123,13,121,13], [123,9,125,12,127,7,124,6],
    [95,5,101,2,106,-5,104,-6,99,-1], [105,-6,112,-7,115,-9,108,-8],
    [109,2,114,4,118,7,119,3,116,-4,111,-3], [120,1,125,2,122,0,124,-4,120,-5],
    [131,-1,135,-3,141,-3,147,-5,151,-10,143,-9,136,-5],
    [113,-22,117,-20,122,-18,126,-14,130,-15,131,-11,137,-12,136,-16,141,-17,143,-11,146,-18,151,-23,153,-28,151,-33,149,-37,145,-39,141,-38,138,-35,134,-34,132,-32,126,-32,121,-34,116,-35,114,-32,115,-28],
    [144,-40,148,-40,147,-44,145,-43], [173,-35,177,-38,175,-41,174,-38], [173,-41,174,-42,168,-47,166,-46],
    [-166,65,-168,68,-157,71,-141,70,-132,69,-121,70,-110,68,-94,69,-88,67,-92,62,-95,60,-92,57,-84,55,-81,52,-79,54,-78,59,-78,62,-70,61,-66,58,-63,58,-60,55,-56,51,-60,50,-65,50,-71,47,-65,48,-60,46,-65,44,-67,45,-71,42,-74,41,-76,38,-75,35,-80,32,-81,28,-80,25,-82,25,-83,29,-88,30,-90,29,-95,29,-97,26,-97,22,-96,19,-91,18,-90,21,-87,21,-88,16,-84,16,-83,11,-80,9,-77,9,-79,8,-85,10,-90,14,-95,16,-100,17,-105,20,-106,23,-110,27,-114,32,-115,30,-110,23,-112,24,-115,28,-117,32,-121,35,-124,41,-124,47,-123,49,-128,52,-131,55,-138,59,-145,60,-151,59,-156,56,-164,55,-158,59,-167,59,-166,62,-161,64],
    [-74,11,-72,12,-70,11,-64,10,-60,9,-56,6,-52,4,-50,0,-44,-2,-40,-3,-35,-6,-35,-10,-39,-15,-40,-20,-44,-23,-49,-26,-54,-33,-57,-35,-62,-39,-64,-42,-67,-46,-68,-51,-65,-54,-70,-55,-75,-52,-75,-45,-73,-39,-71,-32,-70,-25,-70,-19,-75,-15,-80,-7,-81,-4,-79,0,-77,5,-77,8],
    [-72,77,-61,81,-46,84,-22,83,-13,80,-22,76,-17,71,-23,68,-40,64,-44,60,-49,63,-54,70,-58,75],
    [-89,74,-81,76,-74,73,-66,68,-63,65,-72,64,-76,68,-85,70],[-86,80,-82,83,-65,82,-74,77],
    [-118,73,-110,74,-102,73,-105,69,-115,70],[-60,48,-57,51,-53,47,-57,46],[-85,22,-80,23,-74,20,-77,20],
    [-180,-75,-166,-77,-143,-74,-106,-73,-80,-73,-63,-64,-61,-70,-54,-76,-28,-72,5,-69,36,-68,56,-66,88,-66,130,-67,160,-71,180,-76,180,-90,-180,-90]
  ];
  let atlas;
  function prepareWorld() {
    if (atlas) return atlas;
    const map=document.createElement('canvas'), width=1440, height=720;
    map.width=width; map.height=height;
    const c=map.getContext('2d',{willReadFrequently:true});
    c.fillStyle='#084669'; c.fillRect(0,0,width,height);
    c.beginPath();
    for(const coast of shores){
      for(let i=0;i<coast.length;i+=2){
        const x=(coast[i]+180)*4, y=(90-coast[i+1])*4;
        if(!i)c.moveTo(x,y);else c.lineTo(x,y);
      }
      c.closePath();
    }
    c.fillStyle='#43acaf'; c.fill('evenodd'); c.strokeStyle='#9cf7ed'; c.lineWidth=1.45; c.stroke();
    c.save();c.clip('evenodd');
    for(let y=0;y<height;y+=5){
      const stride=5/Math.max(.35,Math.sin(Math.PI*y/height));
      for(let x=0;x<width;x+=stride){
        c.fillStyle='rgba(176,250,245,'+(.12+.34*Math.cos(y*x)**2)+')';
        c.fillRect(x,y,2,2);
      }
    }
    c.restore();
    c.fillStyle='#caffff36';
    for(let x=0;x<width;x+=60)c.fillRect(x,0,1,height);
    for(let y=0;y<height;y+=60)c.fillRect(0,y,width,1);
    atlas=c.getImageData(0,0,width,height).data;
    return atlas;
  }
  function makeGlobe(canvas) {
    const world=prepareWorld(), ctx=canvas.getContext('2d');
    const size=640, R=size/2, tilt=30*rad, sin=Math.sin(tilt), cos=Math.cos(tilt);
    const disk=document.createElement('canvas'); disk.width=disk.height=size;
    const pen=disk.getContext('2d'), frame=pen.createImageData(size,size), pixels=frame.data;
    const last=size*size, uv=new Int32Array(last), shade=new Float32Array(last), haze=new Float32Array(last);
    for(let i=0;i<last;i++){
      const x=(i%size+.5)/R-1, y=1-(Math.floor(i/size)+.5)/R, h=1-x*x-y*y;
      if(h<=0)continue;
      const z=Math.sqrt(h);
      const lng=(180+Math.atan2(x,z*cos-y*sin)/rad)*4;
      const lat=(90-Math.asin(y*cos+z*sin)/rad)*4;
      uv[i]=Math.floor(lat)*1440+Math.floor(lng);
      shade[i]=.29+.8*Math.max(0,-x*.44+y*.46+z*.76);
      haze[i]=(1-z)**3.3;
      pixels[i*4+3]=255;
    }
    const glint=ctx.createRadialGradient(253,196,6,260,198,320);
    glint.addColorStop(0,'#d9ffff48');glint.addColorStop(1,'#aefdfa00');
    function project(lon,lat,axis){
      const a=(lon-axis)*rad,b=lat*rad;
      const x=Math.sin(a)*Math.cos(b),z=Math.cos(a)*Math.cos(b),y=Math.sin(b);
      return [400+x*333,400-(y*cos-z*sin)*333,z*cos+y*sin]
    }
    return (axis,selected,signal)=>{
      const shift=Math.round((axis%360+360)%360*4);
      for(let i=0;i<last;i++){
        if(!pixels[i*4+3])continue;
        const index=uv[i], source=(index+(index%1440+shift>=1440?shift-1440:shift))*4;
        const light=shade[i], edge=haze[i], dst=i*4;
        pixels[dst]=world[source]*light+edge*110;
        pixels[dst+1]=world[source+1]*light+edge*212;
        pixels[dst+2]=world[source+2]*light+edge*260;
      }
      pen.putImageData(frame,0,0);
      ctx.clearRect(0,0,800,800);ctx.drawImage(disk,67,67,666,666);
      ctx.beginPath();ctx.arc(400,400,333,0,TAU);ctx.fillStyle=glint;ctx.fill();
      ctx.strokeStyle='#90e9fa';ctx.lineWidth=2.2;ctx.stroke();
      const [lon,lat]=places[selected]||places.he;
      if (selected!=='he'){
        ctx.beginPath();
        for(let i=0;i<=50;i++){
          const p=i/50;
          const [x,y,z]=project(35+(lon-35)*p,32+(lat-32)*p+Math.sin(Math.PI*p)*12,axis);
          if(z<0||i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
        }
        ctx.strokeStyle='#ffdb9a';ctx.lineWidth=2.2;ctx.stroke();
      }
      const [x,y,z]=project(lon,lat,axis);
      if (z>0) {
        const glow=ctx.createRadialGradient(x,y,1,x,y,48+signal*17);
        glow.addColorStop(0,'#fffadd');glow.addColorStop(.23,'#ffbb4cd0');glow.addColorStop(1,'#ffb43d00');
        ctx.fillStyle=glow;ctx.fillRect(x-68,y-68,136,136);
        ctx.beginPath();ctx.arc(x,y,17+signal*12,0,TAU);ctx.strokeStyle='#ffd797da';ctx.lineWidth=2;ctx.stroke();
        ctx.beginPath();ctx.arc(x,y,6,0,TAU);ctx.fillStyle='white';ctx.fill();
      }
    };
  }
  scenes['08'] = function({screen,root,item}){
    const events=listen(), buttons=[...screen.querySelectorAll('.lb08')];
    const hebrew=screen.querySelector('audio[data-clip="voice_he"]');
    const originalTabs=buttons.map(b=>b.tabIndex);
    const name=screen.querySelector('.wlabel');
    const restore=[];
    if (Object.keys(item.mediaSlots||{}).some(key=>places[key]&&item.mediaSlots[key]?.url)){
      const substitute=(selector,key,text)=>{
        const node=screen.querySelector(selector)?.firstChild;
        if(!node||node.nodeType!==3||Object.hasOwn(item.fields||{},key))return;
        const previous=node.data;
        node.data=text;
        restore.push(()=>{if(node.data===text)node.data=previous});
      };
      substitute('.title','title','קולות ושפות');
      substitute('.wlabel','text','עברית');
      substitute('.same08','text2','מה נשאר דומה, ומה משתנה?');
      substitute('.few08','text3','');
    }
    root.classList.add('air-atlas');
    root.innerHTML='<div class="air-world"><canvas width="800" height="800" aria-hidden="true"></canvas><i></i></div>'+
      '<div class="air-sign" aria-live="polite"><strong></strong><bdi></bdi></div>';
    const panel=root.querySelector('.air-sign');
    const replay=document.createElement('button');
    replay.type='button';replay.className='air-he';
    replay.setAttribute('aria-label','השמעת הקטע בעברית');
    replay.innerHTML='<span aria-hidden="true">▶</span>';
    screen.querySelector('.heb08').append(replay);
    const render=makeGlobe(root.querySelector('canvas'));
    let axis=35, last=0, selected='he', k=-1, source=hebrew, frame=0, alive=true;
    function spin(code) {
      if(!alive||k===3)return;
      const b=buttons.find(btn=>btn.dataset.code===code);
      selected=code;
      panel.querySelector('strong').textContent=b?.querySelector('.lh08').textContent||name.textContent;
      panel.querySelector('bdi').textContent=b?.querySelector('.lo08').textContent||'';
      source=screen.querySelector('audio[data-clip="voice_'+code+'"]');
      cancelAnimationFrame(frame);
      const from=axis, target=(places[code]||places.he)[0], travel=target-from, start=performance.now();
      function draw(t) {
        if(!alive||k===3)return;
        if(t-last<40&&t!==start){frame=requestAnimationFrame(draw);return}
        last=t;
        const p=quiet()?1:clamp((t-start)/980);
        axis=from+travel*ease(p);
        const sounding=source&&!source.paused&&!quiet();
        render(axis,selected,sounding ? .5+.5*Math.cos(source.currentTime*6):0);
        if((p<1&&travel!==0)||sounding)frame=requestAnimationFrame(draw)
      }
      draw(start)
    }
    events.add(replay,'click',e=>{
      e.stopPropagation();
      if(!hebrew.paused){hebrew.pause();return}
      if(source&&source!==hebrew)source.pause();
      for(const b of buttons)b.classList.remove('cur');
      hebrew.currentTime=0;hebrew.play().catch(()=>{})
    });
    events.add(hebrew,'pause',()=>replay.firstChild.textContent='▶');
    events.add(hebrew,'play',()=>replay.firstChild.textContent='Ⅱ');
    for(const audio of screen.querySelectorAll('audio[data-clip^="voice_"]')){
      events.add(audio,'play',()=>spin(audio.dataset.clip.slice(6)));
    }
    for(const b of buttons){
      events.add(b,'click',()=>{ if(b.dataset.code!==selected)spin(b.dataset.code) });
    }
    return {
      step(n) {
        k=n;root.dataset.step=k;
        replay.tabIndex=k===3?-1:0;
        buttons.forEach(b=>b.tabIndex=k===1||k===2?0:-1);
        if(k===0||(!last&&k<3))spin('he');
        if(k===1&&selected==='he'&&!item.travelling&&item.editing)spin(buttons[0].dataset.code);
        if(k===3)cancelAnimationFrame(frame)
      },
      destroy(){
        alive=false;cancelAnimationFrame(frame);events.stop();replay.remove();
        restore.forEach(fn=>fn());
        buttons.forEach((b,i)=>b.tabIndex=originalTabs[i]);
      }
    }
  };
})();
