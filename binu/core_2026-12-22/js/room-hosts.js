
(function(){
 'use strict';
 const {sin,cos,abs,exp,sqrt,PI,min,max,floor}=Math;
 const tau=PI*2, W=474,H=554, origin=139;
 const unit=x=>min(1,max(0,x)),ease=x=>unit(x)**2*(3-2*unit(x));
 const bell=x=>exp(-x*x);
 function section(rows,y){
  let k=1;
  while(k<rows.length-1&&rows[k][0]<y)k++;
  const a=rows[k-1],b=rows[k],f=unit((y-a[0])/(b[0]-a[0]));
  return a.map((v,i)=>v+(b[i]-v)*f);
 }
 function sculpt(longHair){
  let points=new Float32Array(225000*7),count=0;
  let seed=longHair?117:601;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function add(x,y,z,light,jaw=0,lid=0,head=1){
   if(count+7>points.length){
    const next=new Float32Array(points.length*2);
    next.set(points);points=next;
   }
   points[count++]=x;points[count++]=y;points[count++]=z;
   points[count++]=light;points[count++]=jaw;points[count++]=lid;points[count++]=head;
  }
  const face=[[-111,1,0,-8],[-105,32,35,-8],[-92,54,62,-7],[-74,68,80,-6],[-50,76,91,-6],[-21,78,94,-5],[0,77,93,-5],[18,77,93,-3],[33,75,92,-1],[55,71,84,4],[71,66,76,11],[82,57,64,18],[94,42,42,32],[104,24,21,45],[108,1,1,57]];
  for(let y=-110;y<108;y+=.9){
   const [,w,d,c]=section(face,y);
   const width=w*(longHair ? .966:1)+(!longHair?4*bell((y-77)/17):0);
   for(let a=-PI;a<PI;a+=1.08/max(w,12)){
    const x=width*sin(a),u=abs(x),v=cos(a);
    let z=c+d*v,light=.78,jaw=0,lid=0;
    if(v>0){
     const g=(cx,cy,rx,ry)=>bell((u-cx)/rx)*bell((y-cy)/ry);
     z+=7*g(42,23,24,15)-6*g(55,51,20,24)+6*g(30,-16,28,9)-10*g(31,2,19,11);
     z+=5*g(31,2,12,6)+7*g(19,51,26,20)+12*g(0,85,19,15);
     z+=13*g(0,13,8,25)+19*g(0,30,11,10)+10*g(10,34,7,5)-4*g(7,38,6,3);
     light-=.69*g(8,37,5,2.2)+.26*g(0,40,15,4);
     const arch=-13-5*bell((u-36)/15)+.05*(u-34);
     if(u>11&&u<55)light-=.65*bell((y-arch)/(longHair?2.6:3.8));
     const eye=1-((u-31)/15)**2,ey=y-2+.09*(u-31);
     if(eye>0){
      const top=-4.9*eye,bottom=3.3*eye;
      if(ey>=top&&ey<bottom){
       light=abs(x-(x<0?-28:34))<4.5 ? .11:1.19;
       if(abs(x-(x<0?-26:36))<1&&abs(ey+1)<1.3)light=2;
       }
      if(abs(ey-top)<1.45)light=.07;
      if(abs(ey-bottom)<1)light=.49;
      lid=unit(1-abs(ey)/9);
     }
     const m=1-(u/25)**2,ym=y-58+4*(1-m);
     if(m>0){
      z+=4.1*bell(ym/6)*m;
      if(abs(ym)<1.7*m+.25)light=.06;
      else if(ym<0&&ym>-5*m)light=.39;
      else if(ym>2&&ym<5*m)light=1.17;
     }
     jaw=ease((ym+1.8)/4.2)*ease((44-u)/27)*ease((110-y)/19);
     if(!longHair&&y>32&&((u>48&&y>89-u*.64)||(y>82-.011*x*x+random()*6&&u>18)||(y>77+random()*6&&u<33)||y>47&&y<54&&u>3&&u<23)){
      light*=.24+.45*random();
     }
    }
    add(x,y,z,light*(.94+random()*.12),jaw,lid);
   }
  }
  for(let i=0;i<540;i++){
   const angle=i*tau/540,tint=.16+random()*.31,front=cos(angle);
   const length=longHair?1.14+.75*ease((.86-front)/.44):1.12+.86*ease((.88-front)/1.28)+.09*sin(3*angle)+.028*cos(14*angle);
   for(let k=0;k<length;k+=.011){
    const ph=angle-.47*(1-k/length),h=longHair?0:2.8*sin(angle*12+k*5)+4*bell((angle-.44)/.92);
    add((87+h)*sin(k)*sin(ph),-5-(118+h)*cos(k)-11*max(front,0)*sin(k*3),
      -5+(104+h)*sin(k)*cos(ph),tint+(i%22===0 ? .24:0));
   }
   if(longHair&&front<.53){
    const w=cos(angle),end=182+22*sin(angle*6)+random()*27;
    for(let y=-77;y<end;y+=1.12){
     const r=(93+8*sin(.025*y+angle*5)+2*cos(angle*8+y*.034)+15*unit(y/145))*ease((y+136)/125);
     add(sin(angle)*r,y,w*(r+24)-14-10*sin(y*.036+angle*5),tint+(i%17===0 ? .29:0),0,0,1-.78*ease(y/141));
    }
   }
  }
  for(let a=-PI/2;a<PI/2;a+=.009){
   for(let z=-32;z<0;z+=1.2){
    const r=abs(z+16)>12?4:1;
    add((99+r)*sin(a),12-(140+r)*cos(a),z,r===4?1.18:.27);
   }
  }
  for(const side of [-1,1]){
   for(let r=.7;r<39;r+=.85){
    for(let a=0;a<tau;a+=1/max(2,r)){
     const lip=r>31?5:r>24?14:18;
     const i=abs(r-26)<1.4||abs(r-34)<.9?1.93:r<10 ? .97:.25;
     add(side*(95+lip+.06*r),14+1.14*r*sin(a),-8+r*cos(a),i);
    }
   }
   for(let x=71;x<104;x+=1.1)for(let a=0;a<tau;a+=.029)
    add(side*x,14+44*sin(a),-8+39*cos(a),x>100 ? .87:.36);
  }
  const suit=[[111,39,45,0],[132,58,60,-3],[150,94,77,-5],[165,145,83,-5],[181,181,92,-5],[201,199,97,-6],[235,212,99,-8],[305,224,104,-8],[419,228,112,-10]];
  for(let y=50;y<414;y+=1.32){
   const neck=y<150;
   const [,w,d,c]=section(suit,y);
   const r=neck?39+(longHair?-5:3)+13*ease((y-110)/39):w*(longHair ? .92:1);
   for(let a=-2.2;a<2.2;a+=1.2/r){
    const x=r*sin(a),z=neck?47*cos(a)-2:d*cos(a)+c;
    const v=abs(x),seam=52-(y-156)*(longHair ? .61:.48);
    let l=neck ? .53:.33+.09*cos(x*.067+y*.03);
    if(!neck){
     if(v<seam)l=.57;
     if(v>=seam&&v<seam+24)l=.55;
     if(abs(v-seam)<1.6||abs(v-seam-23)<1||abs(v-159+(y-175)*.14)<1.4)l=.81;
    }
    add(x,y+(neck?0:5*bell(v/48)+8*ease(v/200)+8*sin(a)*sin(a)),z+(neck?0:6*bell((v-seam-11)/16)),l,0,0,neck ? .65*ease((150-y)/100):0);
   }
  }
  return points.subarray(0,count);
 }
 const bodies=[],palette=[];
 function colors(blue){
  const lut=new Uint32Array(512);
  for(let i=0;i<512;i++){
   const v=i/255;
   const r=blue?12+236*v**1.65:28+271*v**.77;
   const g=blue?37+224*v:21+204*v**1.01;
   const b=blue?59+223*v:21+153*v**1.5;
   lut[i]=min(255,r)|(min(255,g)<<8)|(min(255,b)<<16)|(min(250,169+v*94)<<24);
  }
  return lut;
 }
 let portrait;
 const plates=[],rigs=[];
 const rest={open:0,wide:0,round:0};
 function preparePhoto(){
  if(portrait)return;
  portrait=new Image();
  if(location.protocol==='file:'){
   const script=document.createElement('script');
   script.onload=()=>{portrait.src=window.boothInline;delete window.boothInline;script.remove()};
   script.src='assets/img/booth-local-2026-12-23.js';document.head.append(script)
  }else portrait.src='assets/img/booth-hosts-2026-12-23.png';
 }
 function layer(){
  const c=document.createElement('canvas');
  c.width=W;c.height=H;
  return c.getContext('2d');
 }
 function expose(blue){
  const c=layer(),w=portrait.naturalWidth/2,h=portrait.naturalHeight;
  const key=blue?'#64ecff':'#ffce88';
  c.imageSmoothingQuality='high';
  c.filter='saturate(.72) contrast(1.08) brightness(1.08)';
  c.drawImage(portrait,blue?0:w,0,w,h,17,-43,440,440*h/w);
  c.filter='none';
  c.globalCompositeOperation='source-atop';
  const tint=c.createLinearGradient(0,40,0,H);
  tint.addColorStop(0,key+'35');tint.addColorStop(.39,key+'12');
  tint.addColorStop(.83,key+'58');tint.addColorStop(1,key+'ab');
  c.fillStyle=tint;c.fillRect(0,0,W,H);
  c.globalCompositeOperation='destination-in';
  const fade=c.createLinearGradient(0,0,0,H);
  fade.addColorStop(0,'white');fade.addColorStop(.68,'white');
  fade.addColorStop(.83,'#ffffff9c');fade.addColorStop(.96,'#ffffff00');
  c.fillStyle=fade;c.fillRect(0,0,W,H);
  const edges=c.createLinearGradient(0,0,W,0);
  edges.addColorStop(.04,'transparent');edges.addColorStop(.13,'white');
  edges.addColorStop(.87,'white');edges.addColorStop(.96,'transparent');
  c.fillStyle=edges;c.fillRect(0,0,W,H);
  const lit=layer();
  lit.drawImage(c.canvas,0,0);
  lit.globalCompositeOperation='source-in';lit.fillStyle=key;
  lit.fillRect(0,0,W,H);
  const plate=layer();
  plate.shadowColor=key;plate.shadowBlur=12;plate.globalAlpha=.42;
  plate.drawImage(lit.canvas,0,0);
  plate.shadowBlur=0;plate.globalAlpha=.85;
  plate.drawImage(lit.canvas,blue?2:-2,0);
  plate.globalAlpha=1;
  plate.drawImage(c.canvas,0,0);
  return plate.canvas
 }
 function projectPhoto(g,blue,time,p,live,amp,reduced,pose,voice){
  const plate=plates[+blue]??=expose(blue),t=reduced?0:time;
  const rig=rigs[+blue]??=window.boothFace(plate,blue);
  const img=rig(pose,voice);
  const key=blue?'#8df8ff':'#ffda8e';
  const sweep=(1-ease(p))*(H+55)-42;
  g.clearRect(0,0,W,H);
  g.save();
  g.globalAlpha=reduced ? .94 : live ? .94 : .78;
  g.drawImage(img,0,0);
  g.globalAlpha=1;
  g.globalCompositeOperation='source-atop';
  g.fillStyle='#06162838';
  for(let y=1;y<H;y+=4)g.fillRect(0,y,W,1);
  if(live&&!reduced){
   g.fillStyle=key;g.globalAlpha=.03+amp*.115;g.fillRect(0,0,W,H);g.globalAlpha=1;
  }
  if(!reduced){
   const y=p<1?sweep+5:(t*92+(blue?160:0))%(H+130)-65;
   const glow=g.createLinearGradient(0,y-55,0,y+55);
   glow.addColorStop(0,'transparent');glow.addColorStop(.5,key);
   glow.addColorStop(1,'transparent');
   g.fillStyle=glow;g.globalAlpha=p<1 ? .8:.12;g.fillRect(0,y-55,W,110);
   g.fillStyle='#f2ffff';g.globalAlpha=p<1 ? .99:.21;g.fillRect(0,y,W,2);
   g.globalAlpha=1;
  }
  if(p<1){
   g.globalCompositeOperation='destination-in';
   const band=g.createLinearGradient(0,sweep-18,0,sweep+5);
   band.addColorStop(0,'transparent');band.addColorStop(1,'white');
   g.fillStyle=band;g.fillRect(0,0,W,H);
  }
  g.restore();
  g.save();g.globalCompositeOperation='lighter';g.fillStyle=key;
  const power=reduced ? .37 : (live ? .52+.42*amp : .21);
  const fan=g.createLinearGradient(0,H-18,0,H-157);
  fan.addColorStop(0,key+'a5');fan.addColorStop(.37,key+'41');fan.addColorStop(1,key+'00');
  g.fillStyle=fan;g.globalAlpha=power;
  g.beginPath();g.moveTo(W/2-92,H-17);g.lineTo(19,H-160);
  g.lineTo(W-19,H-160);g.lineTo(W/2+92,H-17);g.closePath();g.fill();
  g.strokeStyle=key;g.fillStyle=key;
  for(let r=0;r<3;r++){
   g.globalAlpha=power*(1-r*.29);g.lineWidth=r===0?2:1;
   g.beginPath();g.ellipse(W/2,H-17,92+18*r,6+3*r,0,0,tau);g.stroke()
  }
  for(let i=0;i<(p<1?360:96);i++){
   const a=i*2.39996+t*(blue?1:-1)*.83;
   const b=(i*.754877+t*.16)%1,r=155+27*sin(i*77.53);
   const z=r*sin(a),s=680/(680-z);
   const yy=p<1?sweep+116*(b-.5):H-22-b*195;
   const x=W/2+r*cos(a)*s,y=yy+z*.09;
   g.globalAlpha=(p<1 ? .6:(.18+.4*amp)*(1-b))*(.7+.3*cos(a*12));
   g.fillRect(x,y,1.3*s,(i%9?1.5:5)*s);
  }
  g.restore()
 }
 function projector(canvas,blue){
  const g=canvas.getContext('2d'),img=g.createImageData(W,H),pixels=new Uint32Array(img.data.buffer);
  const depth=new Float32Array(W*H),tint=new Float32Array(W*H);
  const lut=palette[+blue]??=colors(blue);
  const sign=blue?1:-1;
  function draw(time,progress,live,amp,reduced,pose,voice){
   if(progress<=0){canvas.hidden=true;return}
   canvas.hidden=false;
   const d=canvas.dataset;
   d.open=voice.open.toFixed(4);d.nod=pose.nod.toFixed(5);
   d.turn=pose.turn.toFixed(5);d.blink=pose.blink.toFixed(4);
   if(portrait?.naturalWidth&&portrait.complete){
    if(!canvas.dataset.portrait)canvas.dataset.portrait='on';
    projectPhoto(g,blue,time,progress,live,amp,reduced,pose,voice);
    return
   }
   const points=bodies[+blue]??=sculpt(blue);
   const t=reduced?0:time,phase=t+(blue?1.3:0);
   const yaw=.83+pose.turn;
   const pitch=.07+pose.nod;
   const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch);
   const blink=pose.blink;
   const breath=3*pose.breath,jaw=voice.open*13;
   const sweep=(1-ease(progress))*(H+36)-18;
   depth.fill(-600);pixels.fill(0);
   for(let j=0;j<points.length;j+=7){
    const y=points[j+1]+points[j+4]*jaw;
    if(origin+y<sweep-35)continue;
    const x=points[j],z=points[j+2],m=points[j+6];
    const dz=z*ca-x*sa,dx=x*ca+z*sa;
    const u=round(W/2+sign*(x*.93+(dx-x*.93+breath)*m));
    const v=round(origin+y+breath*.5+((cb-1)*y+sb*dz)*m);
    if(u<1||u>=W-2||v<1||v>=H-2)continue;
    const dz2=z+(dz*cb-y*sb-z)*m;
    const pos=v*W+u;
    if(depth[pos]>dz2+2)continue;
    const shade=points[j+3]*(1-blink*points[j+5]);
    for(let k=0;k<4;k++){
     const q=pos+(k&1)+(k>>1)*W;
     if(depth[q]<dz2){depth[q]=dz2;tint[q]=shade}
    }
   }
   const scan=floor((t*94)%H);
   for(let y=max(3,floor(sweep-26));y<H-3;y++){
    const strength=1-ease((y-H+78)/76);
    const stripe=(y%4===0 ? .65:1)+.11*bell((y-scan)/15);
    const beam=progress<1?1.49*bell((y-sweep)/8)+.44*bell((y-sweep)/33):0;
    for(let x=3;x<W-3;x++){
     const j=y*W+x,d=depth[j];if(d===-600)continue;
     const noise=Math.imul(j,2654435761)>>>24;
     if(y<sweep-3&&noise>6||strength*278<noise)continue;
     const l=depth[j-3],r=depth[j+3],a=depth[j-W*3],b=depth[j+W*3];
     const edge=max(abs(d-l),abs(d-r),abs(d-a),abs(d-b));
     const nx=(l-r)*sign/6,ny=(a-b)/6;
     const dot=(.50*nx-.64*ny+.58)/sqrt(1+nx*nx+ny*ny);
     const rim=unit(edge/13)*.56;
     const rad=tint[j]*(.51+.53*dot)+rim;
     const val=(max(.02,rad)*stripe*(live ? .99+amp*.2:.86)+beam+(noise>252 ? .37:noise/2450))*strength;
     pixels[j]=lut[min(511,floor(val*255))];
    }
   }
   g.putImageData(img,0,0);
   const color=blue?'#8aeeff':'#ffdc8e';
   if(progress<1){
    g.fillStyle=color;
    for(let i=0;i<460;i++){
     const x=(i*71)%W,y=floor(sweep+((i*223)%107)-50);
     if(depth[(y+24)*W+x]>-600){
      g.globalAlpha=.2+.68*(i%11)/11;
      g.fillRect(x,y,1.6,(i%23===0?10:2));
     }
    }
    g.globalAlpha=1
   }
  }
  return draw;
 }
 const round=Math.round;
 window.boothHosts=function(root,data,custom){
  preparePhoto();
  const group=document.createElement('div');group.className='air-holograms';
  group.setAttribute('aria-hidden','true');group.dataset.ambient='1';
  group.innerHTML='<canvas class="air-host-a" hidden></canvas><canvas class="air-host-b" hidden></canvas><i class="air-arms"></i>';
  root.querySelector('.air-board').after(group);
  for(const x of root.querySelectorAll('.air-mic,.air-board'))x.dataset.ambient='1';
  const hosts=[...group.querySelectorAll('canvas')].map((canvas,i)=>{
   canvas.width=W;canvas.height=H;return projector(canvas,i===1)
  });
  let prev=-100,warming=false;
  function warm(){
   if(!group.isConnected||portrait?.naturalWidth)return;
   if(!bodies[0])bodies[0]=sculpt(false);
   else if(!bodies[1])bodies[1]=sculpt(true);
   if(!bodies[1])requestIdleCallback(warm,{timeout:1400});
  }
  return (k,t,dur,who,amp,reduced,paused)=>{
   if(k!==1){if(root.dataset.hosts!=='none')root.dataset.hosts='none';prev=-100;return}
   if(!warming&&window.requestIdleCallback&&(!bodies[0]||!bodies[1])){
    warming=true;requestIdleCallback(warm,{timeout:650});
   }
   if(!paused&&abs(t-prev)<.026&&prev>=0)return;
   prev=t;
   const sound=custom?{speaker:who,open:unit(amp*1.2),wide:.18,round:.1}:window.boothSpeech(t);
   const startA=custom?min(2.62,(dur||20)*.10):data.cues[1].a;
   const startB=custom?min(4,(dur||20)*.23):data.cues[3].a;
   const duration=custom?min(1.12,(dur||20)*.10):1.12;
   const n=t<startA?'none':t<startB?'a':'pair';
   if(root.dataset.hosts!==n)root.dataset.hosts=n;
   group.style.setProperty('--lamp-a',String(reduced ? .15 : .13+(sound.speaker==='a'?sound.open*.28:0)));
   group.style.setProperty('--lamp-b',String(reduced ? .15 : .13+(sound.speaker==='b'?sound.open*.28:0)));
   for(let i=0;i<2;i++){
    const v=t-(i?startB:startA);
    const p=reduced?+(v>=0):unit(v/duration);
    const side=i?'b':'a',speaking=sound.speaker===side;
    const pose=window.boothActing(t,side,sound.speaker,sound.open,custom);
    if(reduced)Object.assign(pose,{nod:0,turn:0,tilt:0,blink:0,gaze:0,lift:0,smile:0,breath:0});
    hosts[i](t,p,who===side,amp,reduced,pose,speaking&&!reduced?sound:rest);
   }
  };
 };
})();
