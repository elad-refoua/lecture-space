
window.JourneyGrains=(() => {
 'use strict';
 const RATE=48000,TAU=Math.PI*2;
 const chance=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
 const buffer=(channels)=>{const b=new AudioBuffer({numberOfChannels:channels.length,length:channels[0].length,sampleRate:RATE});channels.forEach((d,i)=>b.copyToChannel(d,i));return b};
 const seconds=s=>new Float32Array(Math.round(s*RATE));
 function filter(d,kind,f,q=.707){
  const w=TAU*Math.min(f,RATE*.45)/RATE,c=Math.cos(w),a=Math.sin(w)/(2*q),n=1/(1+a);
  let b0,b1,b2;if(kind==='lp'){b1=(1-c)*n;b0=b2=b1/2}else if(kind==='hp'){b1=-(1+c)*n;b0=b2=-b1/2}else{b0=a*n;b1=0;b2=-b0}
  const a1=-2*c*n,a2=(1-a)*n;let x1=0,x2=0,y1=0,y2=0;
  for(let i=0;i<d.length;i++){const x=d[i],y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;d[i]=y}
  return d
 }
 const white=(s,r)=>{const d=seconds(s);for(let i=0;i<d.length;i++)d[i]=r()*2-1;return d};
 const add=(d,e,k=1,at=0)=>{for(let i=0,j=Math.round(at*RATE);i<e.length&&j<d.length;i++,j++)d[j]+=e[i]*k;return d};
 const shape=(d,fn)=>{for(let i=0;i<d.length;i++)d[i]*=fn(i/RATE);return d};
 function finish(d,peak,inn=.002,out=.02){
  const a=Math.max(1,inn*RATE|0),b=Math.max(1,out*RATE|0);let m=1e-9;
  for(let i=0;i<a&&i<d.length;i++)d[i]*=i/a;for(let i=0;i<b&&i<d.length;i++)d[d.length-1-i]*=i/b;
  for(const x of d)m=Math.max(m,Math.abs(x));for(let i=0;i<d.length;i++)d[i]*=peak/m;return d
 }
 function loop(d,rms=.1,fold=.4){
  const n=Math.round(fold*RATE),out=d.slice(0,d.length-n);let mean=0,e=0;
  for(let i=0;i<n;i++){const k=i/n;out[i]=d[i]*Math.sin(k*Math.PI/2)+d[out.length+i]*Math.cos(k*Math.PI/2)}
  for(const x of out)mean+=x;mean/=out.length;for(const x of out)e+=(x-mean)**2;
  const g=rms/Math.sqrt(e/out.length);for(let i=0;i<out.length;i++)out[i]=(out[i]-mean)*g;return out
 }
 function pink(s,r){const d=seconds(s);let a=0,b=0,c=0;for(let i=0;i<d.length;i++){const w=r()*2-1;a=.99765*a+w*.099046;b=.963*b+w*.2965164;c=.57*c+w*1.0526913;d[i]=a+b+c+w*.1848}return d}
 function brown(s,r){const d=seconds(s);let a=0;for(let i=0;i<d.length;i++){a=a*.9985+(r()*2-1)*.03;d[i]=a}return d}
 function touches(s,r,perSecond,size,low,high,rough){
  const d=seconds(s);
  for(let n=s*perSecond|0;n--;){
   const at=r()*(d.length-RATE*size*3)|0,len=RATE*size*(.4+1.6*r())|0,f=TAU*(low+(high-low)*r()*r())/RATE,amp=Math.pow(r(),2.4),p=r()*TAU;
   for(let i=0;i<len;i++){const k=i/len;d[at+i]+=amp*Math.sin(p+f*i)*(rough?k*(1-k)*(1-k)*6*(1-rough*r()):16*k*k*(1-k)*(1-k))}
  }
  return d
 }
 const ringing=(s,list)=>{const d=seconds(s);for(const [f,amp,decay,p=0] of list)for(let i=0;i<d.length;i++)d[i]+=amp*Math.sin(p+TAU*f*i/RATE)*Math.exp(-i/RATE/decay);return d};
 const recipes={
  pink:r=>buffer([loop(pink(11.7,r)),loop(pink(11.7,r))]),
  brown:r=>buffer([loop(filter(brown(13.9,r),'hp',26)),loop(filter(brown(13.9,r),'hp',26))]),
  leaves:r=>buffer([0,1].map(()=>loop(filter(touches(9.4,r,1700,.0038,1300,8600,.5),'hp',1100),.1))),
  reeds:r=>buffer([0,1].map(()=>loop(filter(touches(10.6,r,420,.011,900,3600,0),'hp',600),.1))),
  air:r=>{const d=shape(white(1.25,r),t=>Math.exp(-t/.30)*(1-Math.exp(-t/.008)));filter(d,'lp',3600);filter(d,'hp',130);return buffer([finish(d,.5,.001,.2)])},
  crickets:r=>[[4310,4,.034],[4720,3,.040],[4080,5,.029],[4560,3,.036]].map(([f,n,gap])=>{
   const d=seconds(n*gap+.03);
   for(let k=0;k<n;k++)for(let i=0,len=gap*.62*RATE|0;i<len;i++){const u=i/len;d[(k*gap*RATE|0)+i]+=Math.sin(TAU*(f*(1-.012*u))*i/RATE)*Math.pow(Math.sin(Math.PI*u),1.4)*(.55+.45*k/(n-1))}
   return buffer([finish(d,.5)])}),
  drops:r=>Array.from({length:7},()=>{
   const f=380+r()*520,s=.10+r()*.08,d=seconds(s);let p=0;for(let i=0;i<d.length;i++){const t=i/RATE;p+=TAU*f*(1+t*5.5)/RATE;d[i]=Math.sin(p)*Math.exp(-t/.026)*(1-Math.exp(-t/.002))}
   return buffer([finish(d,.5)])}),
  laps:r=>Array.from({length:5},()=>{
   const s=1.7+r()*.9,top=s*(.28+r()*.1),a=shape(filter(filter(white(s,r),'bp',420+r()*160,.8),'lp',900),t=>Math.exp(-(((t-top)/(s*.17))**2)));
   const b=shape(filter(filter(white(s,r),'bp',1500+r()*700,.7),'lp',3200),t=>Math.exp(-(((t-top*1.35)/(s*.2))**2))*.32);
   for(let n=5;n--;){const at=top+r()*s*.35,f=500+r()*500,amp=.12*r();let p=0;for(let i=0;i<.05*RATE;i++){const t=i/RATE;p+=TAU*f*(1+t*6)/RATE;const j=(at*RATE|0)+i;if(j<a.length)a[j]+=amp*Math.sin(p)*Math.exp(-t/.014)*(1-Math.exp(-t/.002))}}
   return buffer([finish(add(a,b),.5,.05,.2)])}),
  creaks:r=>Array.from({length:4},()=>{
   const s=.34+r()*.2,d=seconds(s);let at=.02;while(at<s-.12){d[at*RATE|0]=.4+r()*.6;at+=.011+.012*r()+at*.012}
   const f=330+r()*220,e=d.slice(),g=d.slice();filter(d,'bp',f,14);filter(e,'bp',f*2.13,18);filter(g,'bp',f*3.7,16);add(d,e,.6);add(d,g,.3);return buffer([finish(shape(d,t=>Math.sin(Math.PI*t/s)),.5,.01,.08)])}),
  sparrows:r=>Array.from({length:6},()=>{const s=.09+r()*.07,d=seconds(s),f=3300+r()*1500,k=(r()-.3)*2600;let p=0;for(let i=0;i<d.length;i++){const u=i/d.length;p+=TAU*(f+k*u+500*Math.sin(u*9))/RATE;d[i]=Math.sin(p)*Math.pow(Math.sin(Math.PI*u),1.6)}return buffer([finish(d,.5)])}),
  steps:r=>Object.fromEntries(['stone','earth','wood','floor'].map(ground=>[ground,Array.from({length:7},()=>{
   const v=()=>.88+r()*.24,ball=.085+r()*.03,s=.36,d=seconds(s),hit=(at,amp)=>{
    if(ground==='stone'){add(d,ringing(.12,[[118*v(),.9,.018],[196*v(),.5,.012]]),amp,at);add(d,shape(filter(white(.05,r),'bp',1750*v(),1.6),t=>Math.exp(-t/.006)),amp*1.1,at);add(d,shape(filter(white(.12,r),'bp',3300*v(),.8),t=>Math.exp(-t/.022)),amp*.22,at)}
    if(ground==='earth'){add(d,ringing(.12,[[84*v(),.7,.022]]),amp,at);add(d,shape(filter(white(.2,r),'bp',950*v(),.6),t=>Math.exp(-t/.045)*(1-Math.exp(-t/.006))),amp*.8,at);for(let n=9;n--;)add(d,shape(filter(white(.012,r),'bp',2400+r()*2600,2),t=>Math.exp(-t/.002)),amp*.5*r()*r(),at+r()*.09)}
    if(ground==='wood'){add(d,ringing(.3,[[104*v(),1,.045],[187*v(),.55,.034],[342*v(),.28,.020],[610*v(),.10,.012]]),amp,at);add(d,shape(filter(white(.04,r),'bp',900*v(),1),t=>Math.exp(-t/.007)),amp*.6,at)}
    if(ground==='floor'){add(d,ringing(.14,[[96*v(),.9,.026],[154*v(),.4,.018]]),amp,at);add(d,shape(filter(white(.05,r),'bp',1200*v(),1),t=>Math.exp(-t/.008)),amp*.5,at)}};
   hit(.004,1);hit(ball,.42);
   add(d,shape(filter(white(.13,r),'bp',ground==='earth'?1300:2300,.7),t=>Math.sin(Math.PI*Math.min(1,t/.13))**2),ground==='earth'?.26:.10,ball+.02);
   return buffer([finish(filter(d,'lp',5200),.5,.0015,.06)])})])),
  crackle:r=>buffer([0,1].map(()=>{
   const turn=1.8,d=seconds(turn*5),bed=filter(filter(white(turn*5,r),'hp',900),'lp',5200);add(d,bed,.010);
   for(let n=150;n--;){const at=r()*(turn*5-.05),f=1200+r()*3800,a=Math.pow(r(),5);add(d,ringing(.004,[[f,a,.0006]]),.9,at)}
   for(let k=0;k<5;k++){add(d,ringing(.02,[[420,.35,.004],[1900,.3,.0015]]),.8,k*turn+.61);add(d,ringing(.01,[[2600,.2,.001]]),.8,k*turn+.655)}
   d[0]=0;return finish(d,.5,.004,.004)})),
  needle:r=>{const d=seconds(.7);add(d,ringing(.2,[[62,1,.05],[128,.5,.03]]),1,.02);add(d,shape(filter(white(.35,r),'bp',1700,.7),t=>Math.exp(-t/.07)*(1-Math.exp(-t/.01))),.5,.03);add(d,ringing(.01,[[2300,.8,.0015]]),.7,.02);return buffer([finish(d,.5,.002,.1)])},
  click:r=>{const d=seconds(.16);add(d,ringing(.05,[[640,.6,.006],[1480,.5,.003]]),1,.002);add(d,ringing(.05,[[430,.7,.008],[1210,.3,.003]]),.7,.062);return buffer([finish(d,.5,.001,.03)])},
  tasks:r=>buffer([0,1].map(()=>{const d=seconds(7.7),notes=[1174.7,1318.5,1568,1760,2093,2349.3,2637];for(let n=430;n--;)add(d,shape(ringing(.09,[[notes[r()*notes.length|0]*(1+(r()-.5)*.004),Math.pow(r(),3),.014]]),t=>1-Math.exp(-(t*t)/2e-6)),1,r()*7.6);return loop(filter(d,'hp',700),.05,.3)}))
 };
 const set={rate:RATE};let done=false;
 const jobs=Object.keys(recipes),seeds=Object.fromEntries(jobs.map((k,i)=>[k,7001+i*131]));
 const build=name=>set[name]||(set[name]=recipes[name](chance(seeds[name])));
 const ready=new Promise((yes,no)=>{
  const idle=window.requestIdleCallback?fn=>requestIdleCallback(fn,{timeout:900}):fn=>setTimeout(fn,30);
  const next=()=>{try{const name=jobs.shift();if(!name){done=true;yes(set);return}build(name);idle(next)}catch(e){no(e)}};
  idle(next)
 });
 return {set,ready,chance,get done(){return done}}
})();
