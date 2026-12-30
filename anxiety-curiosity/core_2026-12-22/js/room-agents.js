
(function () {
  'use strict';
  window.RoomScenes['11'] = ({root, screen}) => {
    const find = selector => screen.querySelector(selector);
    const n = Number(find('.cv11').dataset.count);
    const days = screen.querySelectorAll('.dy11').length;
    const cv = document.createElement('canvas');
    cv.width = 1920; cv.height = 1080;
    cv.setAttribute('aria-hidden','true');
    const g = cv.getContext('2d');
    if (!n || !g) return {};
    root.append(cv);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const clamp = x => Math.max(0,Math.min(1,x));
    const ease = x => (x = clamp(x), x*x*(3-2*x));
    const mix = (a,b,x) => a+(b-a)*x;
    const TAU = 2*Math.PI;
    let seed = 110;
    const random = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296);
    const colors = ['#69f6e4','#ffcc79','#afa9ff'];
    const stars = colors.map(color => {
      const sprite = document.createElement('canvas');
      sprite.width = sprite.height = 48;
      const c = sprite.getContext('2d');
      const grad = c.createRadialGradient(24,24,0,24,24,24);
      grad.addColorStop(0,'#ffffff');
      grad.addColorStop(.12,color);
      grad.addColorStop(.24,color+'ee');
      grad.addColorStop(.3,color+'55');
      grad.addColorStop(.55,color+'1f');
      grad.addColorStop(1,color+'00');
      c.fillStyle = grad; c.fillRect(0,0,48,48);
      return sprite;
    });
    const points = Array.from({length:n},(_,i)=>{
      const h = 1-2*(i+.5)/n, r = Math.sqrt(1-h*h), a = i*2.39996323;
      return {x:r*Math.cos(a), y:h, z:r*Math.sin(a), r:random(), phase:random(),
        endX:815+random()*290, endY:405+random()*155, px:0, py:0};
    });
    let step=0, raf=0, start=0, last=0, yaw=0, pitch=0, drift=0, lift=0;
    const point = e => {
      const r=screen.getBoundingClientRect();
      if(!r.width || !r.height || reduce.matches) return;
      drift=(clamp((e.clientX-r.left)/r.width)-.5)*.75;
      lift=(clamp((e.clientY-r.top)/r.height)-.5)*.42;
    };
    function leave(){drift=lift=0}
    function ellipse(x,y,rx,ry,color,width=1,rotation=0) {
      g.beginPath();g.ellipse(x,y,rx,ry,rotation,0,TAU);
      g.strokeStyle=color;g.lineWidth=width;g.stroke();
    }
    function light(x,y,w,h,rgb,alpha) {
      g.save();g.translate(x,y);g.scale(w,h);
      const grad=g.createRadialGradient(0,0,0,0,0,1);
      grad.addColorStop(0,'rgba('+rgb+','+alpha+')');
      grad.addColorStop(1,'rgba('+rgb+',0)');
      g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
    }
    function draw(now){
      if(!root.isConnected) return;
      if(!reduce.matches) raf=requestAnimationFrame(draw);
      if(now-last<30 && last) return;
      last=now;
      const t=reduce.matches ? 12000 : Math.max(0,now-(screen._c4?.t0??start));
      const time=reduce.matches ? 0 : now*.001;
      const first=step===0, ending=step===3;
      const depart=step===1?ease(t/840):first?0:1;
      const land=ending?ease(t/1900):0;
      const focus=depart-land;
      const x=960-420*focus, y=first?786:mix(788,824,focus)-125*land;
      const w=520-100*focus-135*land;
      const day=step===2?(t-700)/700:-1;
      const sun=day>=0 && day<days ? Math.sin(Math.PI*(day%1))**2 : 0;
      yaw+=(drift-yaw)*.1;pitch+=(lift-pitch)*.1;
      g.clearRect(0,0,1920,1080);
      g.save();
      g.globalCompositeOperation='lighter';
      light(x,y,w*1.25,96,'0,154,180',.32);
      light(x,y-20,w*.76,130,'26,223,208',.18);
      if(sun) light(x+310*Math.cos(day*TAU),515,455,320,'255,146,27',sun*.33);
      ellipse(x,y,w,54,'#68ecec73',2);
      ellipse(x,y+8,w,54,'#a0faff30');
      ellipse(x,y,w*.74,40,'#a0faff24');
      g.setLineDash([1.6,7]);ellipse(x,y,w*.95,48,'#d3ffff72',5);g.setLineDash([]);
      if(ending)light(960,495,480,300,'34,236,222',.27*ease(t/2600));
      if(first) {
        for(const [dx,tone] of [[-295,'44,255,233'],[0,'151,187,255'],[295,'255,185,87']]){
          light(960+dx,646,130,164,tone,.17+.05*Math.cos(time*2+dx));
          ellipse(960+dx,763,94,11,'rgba('+tone+',.48)',2);
        }
      } else if(!ending || t<2550) {
        const theta=time*.16+yaw, tilt=.32+pitch+.1*Math.cos(time*.52);
        const ca=Math.cos(theta),sa=Math.sin(theta),ct=Math.cos(tilt),st=Math.sin(tilt);
        const ox=540,oy=560;
        const dayLift=step===2 ? ease(t/850) : ending ? 1 : 0;
        const open=step===1 ? ease(t/1250) : 1;
        g.globalAlpha=open*(1-land);
        light(ox,oy,448,338,'10,144,165',.25);
        ellipse(ox,oy,405,72,'#6dfff754',1.2,.19+pitch);
        ellipse(ox,oy,393,94,'#ffe4aa55',1.2,-.26+pitch);
        for(let i=0;i<n;i++){
          const p=points[i];
          const emerge=step===1 ? ease((t-200-2.2*i)/950) : 1;
          const into=ending ? ease((t-250-(.5-.5*p.x)*1500)/760) : 0;
          p.valid=emerge>0 && into<1;
          if(!p.valid) continue;
          const dx=p.x*ca-p.z*sa, dz=p.z*ca+p.x*sa;
          const h=p.y*ct-dz*st, depth=p.y*st+dz*ct;
          const scale=1/(1-depth*.235);
          const radius=(.88+.12*p.r+.025*Math.sin(time*1.4+6*p.phase))*scale;
          const fx=ox+dx*354*radius, fy=oy+h*214*radius-12*dayLift;
          const bow=4*into*(1-into);
          const px=p.px=mix(mix(663,fx,emerge),p.endX,into)+bow*80*(p.r-.5);
          const py=p.py=mix(mix(638,fy,emerge)-Math.sin(emerge*Math.PI)*110,p.endY,into)-bow*(50+100*p.r);
          const role=Math.floor(p.phase*3+time/(1.7+1.9*p.r))%3;
          const highlight=step===1 && t>2800 && role===Math.floor(t/1500)%3;
          const size=(highlight?19:14)*scale*(.65+.55*p.r)*(1-.48*into);
          const tone=step===1 && t<2800 ? 0 : role;
          g.globalAlpha=clamp((.63+.3*depth+(highlight ? .29 : 0))*(1-into)*Math.min(1,emerge*4));
          g.drawImage(stars[tone],px-size,py-size,size*2,size*2);
          if(i>=34 && points[i-34].valid && !ending && emerge===1){
            const near=points[i-34];
            g.globalAlpha*=.27*(.5+.5*Math.sin(i*3+time*2));
            g.strokeStyle=colors[tone];g.lineWidth=1.35;
            g.beginPath();g.moveTo(px,py);g.lineTo(near.px,near.py);g.stroke();
          }
        }
      }
      g.restore();
    }
    screen.addEventListener('pointermove',point,{passive:true});
    screen.addEventListener('pointerleave',leave);
    function refresh(){cancelAnimationFrame(raf); last=0; draw(performance.now())}
    reduce.addEventListener('change',refresh);
    return {
      step(k){step=k;start=performance.now();refresh()},
      destroy(){
        cancelAnimationFrame(raf);
        screen.removeEventListener('pointermove',point);
        screen.removeEventListener('pointerleave',leave);
        reduce.removeEventListener('change',refresh);
      }
    };
  };
})();
