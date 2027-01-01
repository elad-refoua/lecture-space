
(() => {
 'use strict';
 const {T,V,chance,canvasTexture,color,clamp,mix}=window.JourneyKit,PI=Math.PI;
 const X=3.7,H=4.1,R=2.3,Z=5.5,WALL=-5.42,RIBS=25,THICK=.105,SHEET={y:2,w:3.6,z:WALL+.05},WINDOW_X=.58,DOOR={w:.95,h:2.1,from:-2.08};
 const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
 const size=d=>({w:X-d,h:H-d,r:R-d*.55});
 function profile(d,up=5,bend=18,top=3){
  const {w,h,r}=size(d),p=[];
  for(let i=0;i<up;i++)p.push([w,(h-r)*i/up,-1,0]);
  for(let i=0;i<=bend;i++){const a=i/bend*PI/2;p.push([w-r+Math.cos(a)*r,h-r+Math.sin(a)*r,-Math.cos(a),-Math.sin(a)])}
  for(let i=1;i<top;i++)p.push([mix(w-r,0,i/top),h,0,-1]);
  const left=p.map(([x,y,n,m])=>[-x,y,-n,m]).reverse();p.push([0,h,0,-1],...left);
  let s=0;p.forEach((q,i)=>{if(i)s+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]);q.push(s)});return p
 }
 const ribs=Array.from({length:RIBS},(_,k)=>{const f=k/(RIBS-1);return {z:mix(Z-.42,WALL+.13,f),deep:.17+.40*Math.pow(f,1.25)}});
 const within=(x,y,q)=>{x=Math.abs(x);if(x>q.w||y>q.h)return false;const a=x-q.w+q.r,b=y-q.h+q.r;return !(a>0&&b>0&&a*a+b*b>q.r*q.r)};
 for(const k of ribs)k.open=size(k.deep);
 const once=make=>{let v;return ()=>v||=make()};
 const grain=(c,r,x,y,w,h,n,dark)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();for(let k=0;k<n;k++){const a=x+r()*w,q=r()*14-7;c.strokeStyle=`rgba(${r()<.8?'38,18,6':'255,214,160'},${(.05+r()*.17)*dark})`;c.lineWidth=.6+r()*r()*3.4;c.beginPath();c.moveTo(a,y-4);c.bezierCurveTo(a+q,y+h*.3,a-q,y+h*.7,a+q*.3,y+h+4);c.stroke()}c.restore()};
 const staves=once(()=>canvasTexture(512,1024,(c,w,h)=>{const r=chance(5);for(let i=0;i<8;i++){const s=176+r()*74;c.fillStyle=`rgb(${s},${s*.965},${s*.92})`;c.fillRect(i*64,0,64,h);grain(c,r,i*64,0,64,h,16,1);c.fillStyle='rgba(20,8,2,.55)';c.fillRect(i*64,0,1.6,h)}},{repeat:true}));
 const veneer=once(()=>canvasTexture(512,1024,(c,w,h)=>{const r=chance(9);c.fillStyle='#dcd3c8';c.fillRect(0,0,w,h);for(let i=0;i<9;i++){c.fillStyle=`rgba(${r()<.5?'70,34,12':'255,232,200'},.10)`;c.fillRect(r()*w,0,20+r()*90,h)}grain(c,r,0,0,w,h,150,1.1);
  for(let k=0;k<26;k++){c.strokeStyle='rgba(40,18,6,.13)';c.lineWidth=1.4;c.beginPath();c.ellipse(w*.52,h*.5,6+k*7.5,60+k*34,0,0,7);c.stroke()}},{repeat:true}));
 const boards=once(()=>canvasTexture(1024,1024,(c,w)=>{const r=chance(4);for(let x=0;x<8;x++){let y=-r()*500;while(y<w){const l=420+r()*460,s=150+r()*88;c.fillStyle=`rgb(${s},${s*.95},${s*.88})`;c.fillRect(x*128,y,128,l);grain(c,r,x*128,y,128,l,26,.9);c.fillStyle='rgba(12,6,2,.8)';c.fillRect(x*128,y,2.4,l);c.fillRect(x*128,y,128,2.4);y+=l}}},{repeat:true}));
 const wool=once(()=>canvasTexture(256,256,(c,w)=>{const r=chance(12);c.fillStyle='#d8d8d8';c.fillRect(0,0,w,w);for(let k=0;k<9000;k++){const s=r()<.5?120:255,a=r()*6.3,x=r()*w,y=r()*w,l=2+r()*7;c.strokeStyle=`rgba(${s},${s},${s},.16)`;c.lineWidth=.8;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}},{repeat:true}));
 const dial=once(()=>canvasTexture(512,300,(c,w,h)=>{const g=c.createRadialGradient(w/2,h*.95,30,w/2,h*.6,330);g.addColorStop(0,'#fff3cf');g.addColorStop(.6,'#f6dca4');g.addColorStop(1,'#c99a55');c.fillStyle=g;c.fillRect(0,0,w,h);c.translate(w/2,h*1.02);c.strokeStyle='#2a1a10';c.lineWidth=4;c.beginPath();c.arc(0,0,212,-PI*.78,-PI*.22);c.stroke();c.lineWidth=13;c.beginPath();c.arc(0,0,221,-PI*.36,-PI*.22);c.stroke();
  for(let i=0;i<=20;i++){const a=-PI*.78+i/20*PI*.56,q=i%5?20:38;c.lineWidth=i%5?3:5.5;c.beginPath();c.moveTo(Math.cos(a)*212,Math.sin(a)*212);c.lineTo(Math.cos(a)*(212+q),Math.sin(a)*(212+q));c.stroke()}}));
 const bag=()=>({pos:[],nor:[],uv:[],col:[],idx:[]});
 const M4=T.Matrix4,own=new T.Matrix3();
 function put(b,geo,m,c,along=1,tile=[.6,1.7],shift=[0,0]){
  const p=geo.attributes.position,n=geo.attributes.normal,o=b.pos.length/3,v=V(),w=V();own.getNormalMatrix(m);c=color(c);
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i);w.fromBufferAttribute(n,i);const a=[v.x,v.y,v.z],q=[Math.abs(w.x),Math.abs(w.y),Math.abs(w.z)],f=q.indexOf(Math.max(...q)),rest=[0,1,2].filter(k=>k!==f),l=rest.includes(along)?along:rest[1],s=rest.find(k=>k!==l);
   b.uv.push(a[s]/tile[0]+shift[0],a[l]/tile[1]+shift[1]);v.applyMatrix4(m);w.applyMatrix3(own).normalize();b.pos.push(v.x,v.y,v.z);b.nor.push(w.x,w.y,w.z);b.col.push(c.r,c.g,c.b)
  }
  if(geo.index)for(const i of geo.index.array)b.idx.push(i+o);else for(let i=0;i<p.count;i++)b.idx.push(i+o);geo.dispose()
 }
 function grid(b,ni,nj,at,flip=false){
  const o=b.pos.length/3;for(let i=0;i<=ni;i++)for(let j=0;j<=nj;j++){const q=at(i,j);b.pos.push(...q.p);b.nor.push(...q.n);b.uv.push(...q.u);b.col.push(...q.c)}
  for(let i=0;i<ni;i++)for(let j=0;j<nj;j++){const a=o+i*(nj+1)+j,d=a+nj+1;flip?b.idx.push(a,a+1,d,d,a+1,d+1):b.idx.push(a,d,a+1,d,d+1,a+1)}
 }
 const at=(x,y,z,rx=0,ry=0,rz=0)=>new M4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z);
 function block(w,h,d,e=.006){
  const s=[w/2,h/2,d/2],pos=[],nor=[];e=Math.min(e,...s.map(x=>x*.45));
  const quad=(q,n)=>{const [a,b,c,f]=q.map(x=>V(...x)),k=b.clone().sub(a).cross(c.clone().sub(a));const l=k.dot(V(...n))<0?[a,c,b,a,f,c]:[a,b,c,a,c,f];for(const p of l){pos.push(p.x,p.y,p.z);nor.push(...n)}};
  for(let k=0;k<3;k++){const u=(k+1)%3,v=(k+2)%3;for(const g of [-1,1]){
   const P=(a,b)=>{const p=[0,0,0];p[k]=g*s[k];p[u]=a*(s[u]-e);p[v]=b*(s[v]-e);return p},n=[0,0,0];n[k]=g;quad([P(-1,-1),P(1,-1),P(1,1),P(-1,1)],n);
   for(const f of [-1,1]){const Q=(o,b)=>{const p=[0,0,0];p[k]=g*(s[k]-(o?e:0));p[u]=f*(s[u]-(o?0:e));p[v]=b*(s[v]-e);return p},m=[0,0,0];m[k]=g*.7071;m[u]=f*.7071;quad([Q(0,-1),Q(1,-1),Q(1,1),Q(0,1)],m)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return g
 }
 function lighting(lamps,boxes,lines){
  const hits=(a,b,step)=>{
   for(let i=step>1?2:0;i<RIBS;i+=step){const k=ribs[i];if((k.z-a[2])*(k.z-b[2])<-1e-6){const t=(k.z-a[2])/(b[2]-a[2]);if(!within(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,k.open))return true}}
   for(const q of boxes){let t0=.02,t1=.98,ok=true;for(let i=0;i<3&&ok;i++){const d=b[i]-a[i];if(Math.abs(d)<1e-6){if(a[i]<q[0][i]||a[i]>q[1][i])ok=false;continue}let u=(q[0][i]-a[i])/d,v=(q[1][i]-a[i])/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>=t1)ok=false}if(ok)return true}
   return false
  };
  const add=(out,p,n,list,step=1)=>{for(const l of list){
   const x=l.at[0]-p[0],y=l.at[1]-p[1],z=l.at[2]-p[2],d2=x*x+y*y+z*z;if(d2>l.far)continue;const d=Math.sqrt(d2)+1e-5,c=(x*n[0]+y*n[1]+z*n[2])/d;if(c<=.001)continue;
   let e=1;if(l.dir){e=-(x*l.dir[0]+y*l.dir[1]+z*l.dir[2])/d;if(e<=0)continue;if(l.tight)e=Math.pow(e,l.tight)}
   const k=l.power*c*e/(d2+l.soft)*(1-smooth(l.far*.55,l.far,d2));if(k<.0018)continue;if(hits(p,l.at,l.dir?step:1))continue;out[0]+=k*l.color[0];out[1]+=k*l.color[1];out[2]+=k*l.color[2]}};
  const r=chance(31),back=[];for(let i=0;i<27;i++){let p,n,c;if(i%3){const q=profile(.03),k=q[(r()*q.length)|0],z=mix(Z-.3,WALL+.3,Math.pow(r(),.8));p=[k[0],k[1]+.02,z];n=[k[2],k[3],0];c=[.32,.24,.16]}else{p=[(r()-.5)*6,.02,mix(Z-.5,WALL+1.3,r())];n=[0,1,0];c=[.36,.21,.11]}
   const e=[0,0,0];add(e,p,n,lamps);back.push({at:p,dir:n,color:e.map((v,j)=>v*c[j]),power:2.1,far:40,soft:.5})}
  const line=(out,p,n)=>{let ax=Math.abs(p[0]),q=Math.sign(p[0])||1,u,v,d;const a=ax-X+R,b=p[1]-H+R;if(a>0&&b>0){const l=Math.hypot(a,b)||1;u=a/l;v=b/l;d=R-l}else if(X-ax<H-p[1]){u=1;v=0;d=X-ax}else{u=0;v=1;d=H-p[1]}u*=q;
   if(d>.9)return;for(const l of lines){if(p[2]>l.from||p[2]<l.to)continue;const z=l.z-p[2],y=d-.03,r2=z*z+y*y+.0016,c=(y*(u*n[0]+v*n[1])+z*n[2])/Math.sqrt(r2);if(c<=0)continue;const k=l.power*c/Math.sqrt(r2)*(1-smooth(.5,.9,d));out[0]+=k*l.color[0];out[1]+=k*l.color[1];out[2]+=k*l.color[2]}};
  const direct=lamps.filter(l=>!l.line);
  return b=>{const N=b.pos.length/3,out=new Float32Array(N*3),seen=new Map();for(let i=0;i<N;i++){
   const n=[b.nor[i*3],b.nor[i*3+1],b.nor[i*3+2]],q=v=>Math.round(v*200)+1300,o=v=>Math.round(v*8)+8,p=[b.pos[i*3]+n[0]*.012,b.pos[i*3+1]+n[1]*.012,b.pos[i*3+2]+n[2]*.012],key=((((q(p[0])*2600+q(p[1]))*2600+q(p[2]))*17+o(n[0]))*17+o(n[1]))*17+o(n[2]);
   let e=seen.get(key);if(!e){e=[.010,.0062,.0040];line(e,p,n);add(e,p,n,direct);add(e,p,n,back,3);seen.set(key,e)}out.set(e,i*3)}return out}
 }
 function create(ctx,options){
  const s=options.side||1,root=new T.Group(),r=chance(135),wx=WINDOW_X*s,U=u=>(WINDOW_X+u)*s;
  const wood=bag(),bent=bag(),felt=bag(),brass=bag(),dark=bag(),floor=bag(),tone=(c,k=.12)=>color(c).multiplyScalar(1-k+r()*2*k),shift=()=>[r(),r()];
  const rgb=c=>[c.r,c.g,c.b];
  ribs.forEach((k,n)=>{
   const c=rgb(tone(n%2?'#a56a3b':'#85502b',.07)),e=.012,D=k.deep,h=THICK/2,off=r();
   const cut=[[h,0,0,1],[h,D*.45,0,1],[h,D-e,0,1],[h,D-e,.7,.7],[h-e,D,.7,.7],[h-e,D,1,0],[-h+e,D,1,0],[-h+e,D,.7,-.7],[-h,D-e,.7,-.7],[-h,D-e,0,-1],[-h,0,0,-1]];
   const lines=cut.map(q=>profile(q[1]));
   for(const [j,q] of cut.entries()){if(!j)continue;const a=cut[j-1];if(a[0]===q[0]&&a[1]===q[1])continue;
    grid(bent,lines[0].length-1,1,(i,m)=>{const t=m?q:a,p=lines[m?j:j-1][i];return {p:[p[0],Math.max(0,p[1]),k.z+t[0]],n:[p[2]*t[2],p[3]*t[2],t[3]],u:[(t[1]+(h-t[0]))/.36+off,lines[0][i][4]/1.9+off],c}})}
   const next=n+1<RIBS?ribs[n+1].z:WALL,p=profile(.012),f=rgb(color('#355a5c'));
   grid(felt,p.length-1,2,(i,j)=>({p:[p[i][0],p[i][1],mix(k.z,next,j/2)],n:[p[i][2],p[i][3],0],u:[mix(k.z,next,j/2)*2.2,p[i][4]*2.2],c:f}))
  });
  grid(floor,46,72,(i,j)=>{const x=mix(-X,X,i/46),z=mix(Z+.6,WALL,j/72);return {p:[x,0,z],n:[0,1,0],u:[x/1.12,z/2.3],c:rgb(color('#5a3018'))}});
  const rug=[wx-2.2,wx+1.9,WALL+.3,WALL+2.5];
  grid(felt,20,12,(i,j)=>{const x=mix(rug[0],rug[1],i/20),z=mix(rug[3],rug[2],j/12);return {p:[x,.014,z],n:[0,1,0],u:[x*2.2,z*2.2],c:rgb(color('#355a5c'))}});
  for(const [w,d,x,z] of [[rug[1]-rug[0],.03,(rug[0]+rug[1])/2,rug[3]],[.03,rug[3]-rug[2],rug[0],(rug[2]+rug[3])/2],[.03,rug[3]-rug[2],rug[1],(rug[2]+rug[3])/2]])put(felt,block(w,.018,d),at(x,.01,z),'#8a6a3c',0,[.4,.4]);
  const last=ribs.at(-1).open,win=[wx-SHEET.w/2-.16,wx+SHEET.w/2+.16,SHEET.y-SHEET.w*9/32-.16,SHEET.y+SHEET.w*9/32+.16],dc=U(DOOR.from-DOOR.w/2),door=[dc-DOOR.w/2-.1,dc+DOOR.w/2+.1,0,DOOR.h+.1];
  {const c=rgb(color('#2a4547'));grid(felt,34,22,(i,j)=>{const x=mix(-X,X,i/34),y=mix(0,H,j/22);return {p:[x,y,WALL-.004],n:[0,0,1],u:[x*2.2,y*2.2],c}})}
  for(let i=0,n=70;i<n;i++){const x=mix(-last.w+.03,last.w-.03,i/(n-1));let top=last.h-.02;while(!within(x,top,last))top-=.02;const cuts=[[0,top]];
   for(const o of [win,door])if(x>o[0]-.02&&x<o[1]+.02){const l=cuts.pop();if(o[2]>.05)cuts.push([l[0],o[2]]);if(l[1]>o[3])cuts.push([o[3],l[1]])}
   const c=tone('#8a5832',.16),u=shift();for(const [a,b] of cuts){const g=new T.BoxGeometry(.036,b-a,.05,1,Math.max(1,Math.round((b-a)/.3)),1);put(wood,g,at(x,(a+b)/2,WALL+.025),c,1,[.6,1.7],u)}}
  const frame=(o,depth,wide,c,slope=.045,sill=true)=>{const [x0,x1,y0,y1]=o,cx=(x0+x1)/2,cy=(y0+y1)/2;
   for(const [len,x,y,turn] of [[x1-x0,cx,y1,0],[y1-y0,x1,cy,-PI/2],[x1-x0,cx,y0,PI],[y1-y0,x0,cy,PI/2]]){if(!sill&&turn===PI)continue;const m=at(x,y,WALL,0,0,turn),u=shift(),l=len/2,k=Math.max(2,Math.round(len/.3)),col=rgb(tone(c,.05));
    const cut=[[0,0,0,1,0],[0,depth-.008,0,1,0],[0,depth-.008,0,.7,.7],[-.008,depth,.008,.7,.7],[-.008,depth,.008,0,1],[-wide+slope,depth,wide-slope,0,1],[-wide+slope,depth,wide-slope,-.96,.28],[-wide,.05,wide,-.96,.28]];
    for(let j=1;j<cut.length;j++){const a=cut[j-1],b=cut[j];if(a[0]===b[0]&&a[1]===b[1])continue;grid(wood,k,1,(i,e)=>{const q=e?b:a,v=V(mix(-l+q[2],l-q[2],i/k),q[0],q[1]).applyMatrix4(m),n=V(0,q[3],q[4]).transformDirection(m);return {p:v.toArray(),n:n.toArray(),u:[(q[0]+q[1])/.6+u[0],i/k*len/1.7+u[1]],c:col}},true)}}};
  frame(win,.17,.16,'#7c4a28');
  const pane=[SHEET.w,SHEET.w*9/16];for(const [w,h,x,y] of [[pane[0]+.05,.018,0,pane[1]/2+.022],[pane[0]+.05,.018,0,-pane[1]/2-.022],[.018,pane[1]+.05,pane[0]/2+.022,0],[.018,pane[1]+.05,-pane[0]/2-.022,0]])put(brass,block(w,h,.03,.005),at(wx+x,SHEET.y+y,WALL+.066),'#c08a45');
  put(brass,block(pane[0],.012,.02,.004),at(wx,SHEET.y-pane[1]/2-.006,WALL+.088,-.5),'#cfe6dc');
  frame(door,.12,.1,'#6b3f22',.02,false);
  const leaf=new T.Group(),hinge=dc-s*DOOR.w/2,leafWood=bag(),leafFelt=bag(),leafBrass=bag(),lx=s*DOOR.w/2;
  const L=(b,g,x,y,z,c,al,t)=>put(b,g,at(hinge+x,y,WALL+.045+z),c,al,t,shift());
  L(leafWood,block(.16,DOOR.h-.02,.07),s*.08,DOOR.h/2+.012,0,'#7a4826');L(leafWood,block(.16,DOOR.h-.02,.07),s*(DOOR.w-.08),DOOR.h/2+.012,0,'#7a4826');
  for(const [y,h] of [[.16,.3],[1.05,.12],[DOOR.h-.09,.17]])L(leafWood,block(DOOR.w-.32,h,.07),lx,y,0,'#74431f',0);
  for(const [y0,y1] of [[.31,.99],[1.11,DOOR.h-.175]])for(let i=0;i<5;i++){const w=(DOOR.w-.32)/5;const g=new T.CylinderGeometry(w/2,w/2,y1-y0,12,6,true,-PI/2,PI);L(leafFelt,g,s*(.16+w*(i+.5)),(y0+y1)/2,-.012,'#355a5c',1,[.45,.45])}
  L(leafBrass,new T.CylinderGeometry(.014,.014,.62,12),s*(DOOR.w-.075),1.12,.085,'#d49a4e');for(const y of [.86,1.38])L(leafBrass,block(.022,.022,.06,.004),s*(DOOR.w-.075),y,.055,'#c08a45');
  L(leafBrass,block(.05,.22,.008,.003),s*(DOOR.w-.075),1.12,.037,'#a8783a');L(leafBrass,block(DOOR.w-.06,.13,.006,.002),lx,.09,.038,'#a8783a');
  for(const y of [.3,1.05,1.8])L(leafBrass,new T.CylinderGeometry(.013,.013,.12,10),s*-.004,y,.04,'#c08a45');
  const E=e=>WALL+e,deckAt=e=>mix(.765,.60,(e-.42)/.62),tilt=Math.atan2(.165,.62),W=3.2;
  for(const x of [-1,1]){const m=at(wx+x*(W/2-.02),0,WALL),sh=new T.Shape([[.1,0],[.96,0],[.90,.10],[.90,.44],[1.10,.56],[1.10,.625],[.42,.80],[.345,.955],[.27,.955],[.1,.72]].map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1});g.applyMatrix4(new M4().makeRotationY(-PI/2).setPosition(.025,0,0));put(wood,g,m,'#8a5530',1,[.6,1.7],shift())}
  const slab=(b,w,h,d,x,y,e,c,rx=0,al=0,edge=.006,cuts=11)=>{const g=edge?block(w,h,d,edge):new T.BoxGeometry(w,h,d,cuts,1,2);put(b,g,at(x,y,E(e),rx),c,al,[.6,1.7],shift())};
  for(let i=0;i<8;i++){const w=(W-.1)/8;slab(wood,w-.006,.42,.03,wx-W/2+.05+w*(i+.5),.29,.86,tone('#7c4a28',.08),0,1)}
  slab(dark,W-.1,.1,.03,wx,.05,.8,'#17110d');
  slab(dark,W-.1,.03,.70,wx,deckAt(.73)-.016,.73,'#17120f',tilt,0,0,24);
  slab(wood,W-.1,.05,.10,wx,.575,1.075,'#a06636',0,0,.02);slab(brass,W-.1,.006,.012,wx,deckAt(1.005)+.002,1.01,'#d49a4e',tilt);
  const bx=Math.atan2(.075,.185),bridge=at(wx,.872,E(.385),-bx);
  {const B=(b,g,x,y,z,c,al=0)=>put(b,g,bridge.clone().multiply(at(x,y,z)),c,al,[.6,1.7],shift());
   B(dark,new T.BoxGeometry(W-.1,.2,.03,24,2,1),0,0,-.015,'#17120f');B(wood,block(W-.1,.022,.09,.006),0,.106,-.035,'#a06636');B(brass,block(W-.1,.006,.008,.002),0,-.097,.004,'#d49a4e');
   for(const x of [-1,1])for(const [w,h,a,b] of [[.33,.012,0,.087],[.33,.012,0,-.087],[.012,.186,.165,0],[.012,.186,-.165,0]])B(brass,block(w,h,.022,.003),x*.36*s+a,b,.008,'#d49a4e');
   B(brass,new T.TorusGeometry(.052,.009,8,28),-.83*s,0,.004,'#d49a4e');
   for(let i=0;i<9;i++)for(let j=0;j<4;j++)B(dark,block(.05,.006,.006,.001),(.95+.0*i)*s+(i-4)*.058,(j-1.5)*.034,.002,'#0c0908')}
  const caps=[];for(let i=0;i<12;i++){const x=wx+(i-5.5)*.105,q=(e,h)=>[x,deckAt(e)+h,E(e)];slab(dark,.012,.004,.25,x,deckAt(.85)+.001,.85,'#050404',tilt);for(let j=0;j<5;j++)slab(brass,.03,.0016,.0025,x+.026,deckAt(.75+j*.05)+.0012,.75+j*.05,'#8a6a3c',tilt);
   for(let j=0;j<3;j++){const [a,b,c]=q(.49+j*.07,.012);put(j===1?brass:dark,new T.CylinderGeometry(.013,.017,.024,12),at(a,b,c,tilt),j===1?'#c08a45':'#4a3e36');}
   caps.push([x,deckAt(.955)+.014,E(.955)])}
  put(brass,new T.CylinderGeometry(.034,.034,3.0,14,10,false),at(wx,2.985+.12,E(.44),0,0,PI/2),'#c08a45');for(const x of [-1.2,1.2])put(brass,new T.CylinderGeometry(.009,.009,.42,8),at(wx+x,3.2,E(.23),1.2),'#a8783a');
  {const q=new T.Shape(),p=profile(0);p.forEach((k,i)=>i?q.lineTo(k[0],k[1]):q.moveTo(k[0],k[1]));const h=new T.Path(),w=1.27,g=3,e=.77;h.moveTo(-w,0);h.lineTo(w,0);h.lineTo(w,g-e);h.absarc(w-e,g-e,e,0,PI/2);h.lineTo(-w+e,g);h.absarc(-w+e,g-e,e,PI/2,PI);h.lineTo(-w,0);q.holes.push(h);
   put(wood,new T.ShapeGeometry(q,10),at(0,0,Z,0,PI),'#5b3820',1)
   const dusk=new T.Mesh(new T.PlaneGeometry(2.56,3.02),new T.ShaderMaterial({vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){gl_FragColor=vec4(mix(vec3(.62,.30,.16),vec3(.07,.10,.24),smoothstep(.05,.9,u.y)),1.);}'}));dusk.position.set(0,1.5,Z+.05);dusk.rotation.y=PI;root.add(dusk)}
  const lamps=[],lines=[],amber=[1,.50,.17],warm=[1,.60,.255];
  ribs.forEach((k,n)=>{if(n===RIBS-1)return;const f=n/(RIBS-2),g=.002+.030*Math.pow(f,1.8),c=amber.map((v,i)=>mix(v,warm[i],f)),p=profile(.035,3,6,2);lines.push({z:ribs[n+1].z+THICK/2+.10,from:k.z-THICK/2+.01,to:ribs[n+1].z-.01,color:c,power:(.003+.066*Math.pow(f,1.6))*3.4});for(let i=0;i<p.length;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=(b[4]-a[4])/2;lamps.push({at:[p[i][0],Math.max(.06,p[i][1]),ribs[n+1].z+THICK/2+.10],color:c,power:g*l*5.2,far:3,soft:.012,line:true})}});
  for(let i=0;i<5;i++)lamps.push({at:[wx+(i-2)*.68,3.06,E(.44)],dir:[0,-.93,.36],tight:1.4,color:warm,power:1.5,far:22,soft:.02},{at:[wx+(i-2)*.68,3.12,E(.46)],dir:[0,-.42,-.907],tight:1,color:warm,power:.62,far:16,soft:.03});
  for(const [x,y] of [[-1.2,-.5],[0,-.5],[1.2,-.5],[-1.2,.5],[0,.5],[1.2,.5]])lamps.push({at:[wx+x,SHEET.y+y,WALL+.1],dir:[0,0,1],color:[.35,.62,.74],power:.10,far:30,soft:.3});
  for(const x of [-.3,0,.3])lamps.push({at:[dc+x,.02,WALL+.12],dir:[0,.1,.995],color:[1,.78,.52],power:.05,far:3,soft:.006});
  const light=lighting(lamps,[[[wx-W/2,.02,E(.1)],[wx+W/2,.56,E(.82)]]],lines);
  const gain={value:1};
  const lit=(m,mirror)=>{m.onBeforeCompile=q=>{q.uniforms.uGain=gain;q.vertexShader='attribute vec3 bake;varying vec3 vBake;varying float vHigh;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBake=bake;vHigh=position.y;');
    q.fragmentShader='varying vec3 vBake;varying float vHigh;uniform float uGain;\n'+(mirror?q.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=diffuseColor.rgb*vBake*uGain*3.1416*exp(-max(0.,vHigh)*.30);\n#include <opaque_fragment>'):
     q.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=.16;reflectedLight.indirectDiffuse*=.25;reflectedLight.indirectDiffuse+=vBake*uGain*3.1416*diffuseColor.rgb*(1.-.35*metalnessFactor);float vEdge=pow(1.-saturate(dot(normal,normalize(vViewPosition))),4.);reflectedLight.indirectSpecular+=vBake*uGain*(1.-roughnessFactor)*(.25+1.6*vEdge)*mix(vec3(1.),diffuseColor.rgb*2.,metalnessFactor);'))};m.customProgramCacheKey=()=>'booth'+(mirror?1:0);return m};
  const mesh=(b,material,{casts=false,parent=root,mirror=null}={})=>{const g=new T.BufferGeometry();for(const [n,a,k] of [['position',b.pos,3],['normal',b.nor,3],['uv',b.uv,2],['color',b.col,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setAttribute('bake',new T.BufferAttribute(light(b),3));g.setIndex(b.idx);const m=new T.Mesh(g,material);m.castShadow=casts;m.receiveShadow=true;parent.add(m);
   if(mirror){const f=new T.Mesh(g,mirror);f.scale.y=-1;f.position.y=-.002;parent.add(f)}return m};
  const std=(o)=>lit(new T.MeshStandardMaterial({vertexColors:true,...o})),ghost=map=>lit(new T.MeshBasicMaterial({vertexColors:true,map}),true);
  const matter={bent:std({map:staves(),roughness:.42}),wood:std({map:veneer(),roughness:.46}),felt:std({map:wool(),roughness:1}),brass:std({roughness:.3,metalness:1}),dark:std({roughness:.82,metalness:0})};
  mesh(bent,matter.bent,{mirror:ghost(staves())});mesh(wood,matter.wood,{mirror:ghost(veneer())});mesh(felt,matter.felt,{mirror:ghost(wool())});mesh(brass,matter.brass);mesh(dark,matter.dark,{casts:true});
  const polish=std({map:boards(),roughness:.4,transparent:true}),grown=polish.onBeforeCompile;polish.onBeforeCompile=q=>{grown(q);q.fragmentShader=q.fragmentShader.replace('*(.25+1.6*vEdge)','*.0').replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.directSpecular*=vec3(.30,.20,.11);').replace('#include <opaque_fragment>','#include <opaque_fragment>\n{float c=saturate(dot(normal,normalize(vViewPosition)));gl_FragColor.a=1.-(.05+.62*pow(1.-c,3.2))*(.55+.75*texture2D(map,vMapUv).g);}')};polish.customProgramCacheKey=()=>'boothfloor';mesh(floor,polish);
  leaf.position.set(hinge,0,WALL+.045);root.add(leaf);const inner=new T.Group();inner.position.set(-hinge,0,-(WALL+.045));leaf.add(inner);
  mesh(leafWood,matter.wood,{parent:inner,mirror:ghost(veneer())});mesh(leafFelt,matter.felt,{parent:inner});mesh(leafBrass,matter.brass,{parent:inner});
  const glass=new T.Mesh(new T.PlaneGeometry(...pane),new T.MeshStandardMaterial({color:'#0b1518',roughness:.12,metalness:.1,emissive:'#0a1a20',emissiveIntensity:.5}));glass.position.set(wx,SHEET.y,WALL+.012);root.add(glass);
  const under=new T.Mesh(new T.PlaneGeometry(DOOR.w-.02,.016),new T.MeshBasicMaterial({color:color('#ffd9a0').multiplyScalar(2.4)}));under.position.set(dc,.010,WALL+.088);root.add(under);
  const tube=new T.Mesh(new T.PlaneGeometry(2.9,.022),new T.MeshBasicMaterial({color:color('#ffc98a').multiplyScalar(3.2),side:T.DoubleSide}));tube.position.set(wx,3.069,E(.455));tube.rotation.x=PI/2-.5;root.add(tube);
  {const g=bag();ribs.forEach((k,n)=>{if(n===RIBS-1)return;const p=profile(.014),f=.05+1.5*Math.pow(n/(RIBS-2),2),c=[1.7*f,.78*f,.24*f],z=ribs[n+1].z+THICK/2+.10;grid(g,p.length-1,1,(i,j)=>({p:[p[i][0],p[i][1],z-j*.018],n:[p[i][2],p[i][3],0],u:[0,0],c}))});
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(g.pos,3));q.setAttribute('color',new T.Float32BufferAttribute(g.col,3));q.setIndex(g.idx);const m=new T.MeshBasicMaterial({vertexColors:true}),line=new T.Mesh(q,m),low=new T.Mesh(q,m);low.scale.y=-1;root.add(line,low)}
  const needles=[-1,1].map(x=>{const g=new T.Group();g.matrixAutoUpdate=true;bridge.decompose(g.position,g.quaternion,g.scale);const m=new T.Group();m.applyMatrix4(bridge.clone().multiply(at(x*.36*s,0,.004)));root.add(m);
   const face=new T.Mesh(new T.PlaneGeometry(.32,.164),new T.MeshBasicMaterial({map:dial(),color:new T.Color(.62,.58,.52)}));m.add(face);
   const arm=new T.Group();arm.position.set(0,-.08,.004);const bar=new T.Mesh(new T.BoxGeometry(.0034,.135,.002),new T.MeshBasicMaterial({color:'#1a0d08'}));bar.position.y=.0675;arm.add(bar);const cap=new T.Mesh(new T.CircleGeometry(.017,18,0,PI),new T.MeshBasicMaterial({color:'#1a0d08'}));cap.position.z=.001;arm.add(cap);m.add(arm);return {arm,face,set(v){arm.rotation.z=mix(.86,-.86,clamp(v))}}});
  const air=new T.Mesh(new T.SphereGeometry(.05,24,10,0,PI*2,0,PI/2),new T.MeshStandardMaterial({color:'#5a0f0a',roughness:.25,emissive:'#ff2a14',emissiveIntensity:.05}));air.applyMatrix4(bridge.clone().multiply(at(-.83*s,0,.002,PI/2)).multiply(new M4().makeScale(1,.62,1)));root.add(air);
  const capGeo=block(.034,.026,.055,.006);capGeo.setAttribute('bake',new T.Float32BufferAttribute(Array.from({length:capGeo.attributes.position.count},(_,i)=>{const k=.35+.65*Math.max(0,capGeo.attributes.normal.getY(i));return [.30*k,.19*k,.09*k]}).flat(),3));capGeo.setAttribute('color',new T.Float32BufferAttribute(Array(capGeo.attributes.position.count*3).fill(1),3));
  const faders=new T.InstancedMesh(capGeo,lit(new T.MeshStandardMaterial({vertexColors:true,color:'#d8c7a4',roughness:.5})),12);caps.forEach(([x,y,z],i)=>faders.setMatrixAt(i,at(x,y,z,tilt)));faders.frustumCulled=false;root.add(faders);
  const sheetOf=new T.PlaneGeometry(.23,.325,6,8);{const p=sheetOf.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.004+.010*Math.pow(Math.abs(p.getX(i)/.115),3)*(p.getY(i)>0?1:.3));sheetOf.computeVertexNormals();sheetOf.setAttribute('bake',new T.Float32BufferAttribute(Array(p.count).fill([.24,.165,.095]).flat(),3));sheetOf.setAttribute('color',new T.Float32BufferAttribute(Array(p.count*3).fill(1),3))}
  const paper=new T.Mesh(sheetOf,lit(new T.MeshStandardMaterial({vertexColors:true,color:'#efe3cb',roughness:.95,side:T.DoubleSide})));paper.applyMatrix4(at(U(-1.12),deckAt(.80)+.004,E(.80),tilt).multiply(at(0,0,0,-PI/2,0,.16*s)));root.add(paper);
  const parts={needles,air,faders,paper,leaf,under,tube,gain,door:{at:[dc,0,WALL],turn:-s,open:70*PI/180}};
  const resting=()=>({needle:0,air:0,door:0,paper:0});
  function show(q){for(const n of needles)n.set(q.needle);air.material.emissiveIntensity=.05+2.2*q.air;leaf.rotation.y=parts.door.turn*q.door*parts.door.open;leaf.updateMatrixWorld(true)}
  const state=()=>resting();
  show(state(null,0));
  const S=-1.8*s;
  return {root,parts:{...parts,show,state},whole:true,dome:true,
   scene({id,step}){show(state(id,step))},
   stations:Object.fromEntries(ctx.stations.map(n=>[n,{at:[S,0,0],yaw:0,object:[wx-S,0,E(.62)],objectYaw:0,sheet:{at:[wx-S,SHEET.y,SHEET.z],yaw:0,width:SHEET.w},shots:{wide:{eye:[-.5*s-S,1.72,2.6],aim:[-.1*s-S,1.62,WALL],fov:44}}}])),
   door:[0,1.7,Z],gate:{eye:[0,1.72,Z-.35],aim:[0,1.62,-2.2],fov:58},shadows:true,
   env:{sky:{zenith:'#1d120b',middle:'#4a2a16',horizon:'#a8642c',ground:'#1a0f08',glow:'#ffb468',glowDir:[.1,.35,-.9],glowSize:.5,stars:0,bands:0},fog:{color:'#2c1a0f',density:.012},
    sun:{dir:[.16,.92,-.38],color:'#ffc48a',power:1.5},fill:{dir:[-.3,.5,.8],color:'#ffb878',power:.9},air:{sky:'#c98a52',ground:'#5a351c',power:.16},
    lamps:[{at:[wx,2.7,E(1.0)],color:'#ffc283',power:13,reach:7},{at:[0,3.2,1.2],color:'#ffb06a',power:9,reach:8}],
    spot:{power:0},paper:.5,ibl:.32,exposure:.96,bloom:.5,threshold:1.1,shadow:{at:[0,0,-1],r:6.2,size:1024},grade:{contrast:1.05,saturation:.92,vignette:.3}},
   update(){}}
 }
 window.JourneyWorlds=window.JourneyWorlds||{};window.JourneyWorlds.booth={create}
})();
