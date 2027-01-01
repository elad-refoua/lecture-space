
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,chance,merge,damp,mix,clamp,color}=K,PI=Math.PI;
 const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
 const YAW={n:0,s:PI,e:-PI/2,w:PI/2};
 const STOPS={
  books:    {look:'n',sheet:[0,3.0,4.6],width:4.2,full:true,object:[0,1.0,7.5],wide:{eye:[0,1.78,11.1],aim:[0,1.12,7.5],fov:50}},
  eye:      {look:'n',sheet:[.12,1.96,-.35],width:2.8,fill:.62,object:[-2.45,1.1,-1.6],wide:{eye:[-.6,1.7,3.9],aim:[-1.7,1.15,-1.6],fov:40}},
  window:   {look:'n',sheet:[1.25,2.45,-15.5],width:3.3,fill:.62,object:[0,2.75,-16],wide:{eye:[0,1.7,-7.6],aim:[0,2.75,-16],fov:46}},
  lamps:    {look:'s',sheet:[-1.15,2.15,-9.85],width:2.9,fill:.62,object:[1.35,2.6,-5],wide:{eye:[0,1.72,-15.2],aim:[0,2.55,-5],fov:38}},
  seat:     {look:'e',sheet:[10.1,1.66,-4.15],width:2.05,fill:.62,object:[9.9,.6,-5.55],wide:{eye:[7.0,1.16,-5.35],aim:[9.8,1.12,-5.35],fov:56}},
  catalogue:{look:'e',sheet:[4.35,1.98,3.95],width:3.3,fill:.62,object:[6.3,1.8,2.1],wide:{eye:[-2.6,1.72,2.1],aim:[6.4,1.72,2.1],fov:40}},
  shelf:    {look:'w',sheet:[-4.35,1.98,.25],width:3.3,fill:.62,object:[-6.3,2.0,2.1],wide:{eye:[1.4,1.72,2.1],aim:[-6.4,1.85,2.1],fov:40}},
  glance:   {look:'w',sheet:[-4.5,1.95,-5.2],width:2.7,fill:.62,object:[-5.6,1.1,-3.0],wide:{eye:[-1.6,1.66,-3.3],aim:[-6.2,1.1,-3.3],fov:44}},
  curtain:  {look:'e',sheet:[4.35,1.9,-9.0],width:2.7,fill:.62,object:[5.5,1.2,-10.65],wide:{eye:[1.2,1.66,-10.3],aim:[6.2,1.25,-10.3],fov:42}}
 };
 const floorStop=(eye,aim,sheet,object)=>({eye,aim,fov:44,sheet,width:2.7,object,stock:'floor'});
 Object.assign(STOPS,{
  pegs:  {...floorStop([-2.7,1.6,-5.0],[-5.9,1.4,-5.0],[-5.6,1.75,-4.38],[-5.9,1.05,-6.4]),look:'w'},
  gap:   {...floorStop([-3.1,1.6,9.8],[-6.3,1.4,9.8],[-6.0,1.75,10.43],[-6.3,1.6,8.4]),look:'w'},
  porter:{...floorStop([4.5,1.6,9.6],[4.5,1.4,12.8],[5.12,1.75,12.5],[3.1,1.6,12.8]),look:'s'},
  covers:{...floorStop([-3.8,1.75,8.3],[-3.8,2.0,12.9],[-3.8,2.0,12.5],[-3.8,2.0,12.9]),look:'s',bare:true},
  seals: {...floorStop([-2.7,1.6,-8.6],[-5.9,1.4,-8.6],[-5.6,1.75,-7.97],[-5.9,1.0,-10.0]),look:'w'},
  mat:   {...floorStop([2.7,1.6,6.4],[5.9,1.4,6.4],[5.6,1.75,5.78],[5.9,.5,7.8]),look:'e'},
  sieves:{...floorStop([-2.7,1.6,-13.0],[-5.9,1.4,-13.0],[-5.6,1.75,-12.38],[-5.9,1.0,-14.4]),look:'w'},
  radios:{...floorStop([2.7,1.6,-14.0],[5.9,1.4,-14.0],[5.6,1.75,-14.62],[5.9,1.0,-12.6]),look:'e'}
 });
 const BAYS={left:{borrowers:9,switchboard:6.4,weather:3.8,'turning-door':1.2,breath:-1.4,tracings:-4,doorpost:-6.6,paintbox:-9.2},right:{level:6.4,birds:3.8,dinner:1.2,lids:-1.4,pane:-9.2,spikes:-11.8}};
 for(const [side,s] of [['left',-1],['right',1]])for(const [name,z] of Object.entries(BAYS[side]))
  STOPS[name]={look:'n',eye:[s*5.05,5.55,z+3.2],aim:[s*4.55,5.42,z],fov:44,sheet:[s*3.6,5.78,z-.4],width:3.4,object:[s*6.0,4.55,z],stock:'gallery',side:s,bay:z};
 const AT={'13':'books','14':'window','15':'lamps','16':'seat','18':'catalogue','19':'shelf',eye:'eye','left-out':'eye','voice-body':'curtain',errors:'glance',afterwards:'catalogue','five-times':'catalogue',
  blacklight:'pegs','no-such-book':'gap','seven-questions':'porter','wall-of-covers':'covers','two-names':'seals','you-first':'mat',dinner:'dinner','three-eyes':'lids',ceiling:'pane',colleagues:'switchboard','it-depends':'weather','turning-door':'turning-door',
  'calms-or-stirs':'breath','book-club':'level',chaplains:'birds','same-rupture':'tracings',vignettes:'spikes','israel-net':'borrowers','how-one-asks':'sieves','two-countries':'radios','after-october':'paintbox','enough-sessions':'doorpost'};
 function paneOf(s){
  if(s.eye)return {eye:V(...s.eye),aim:V(...s.aim),fov:s.fov};
  if(s.full){const h=s.width*9/16;return {eye:V(s.sheet[0],s.sheet[1],s.sheet[2]+h/(2*Math.tan(20*PI/180))),aim:V(...s.sheet),fov:40}}
  const yaw=YAW[s.look],n=V(Math.sin(yaw),0,Math.cos(yaw)),r=V(n.z,0,-n.x),fill=s.fill||.72,right=clamp((1-fill)*.78,0,.24),wide=s.width/fill,d=wide/(2*Math.tan(16*PI/180)*16/9);
  const aim=V(...s.sheet).addScaledVector(r,-right*wide/2);aim.y-=(1-fill)*.32*wide*9/16;const eye=aim.clone().addScaledVector(n,d*Math.cos(.05)).addScaledVector(r,-d*Math.sin(.05));eye.y+=.02*d;return {eye,aim,fov:32}
 }
 const START=1;
 function plateOf(s){
  if(s.stock==='gallery'){const e=s.eye,x=s.side*4.95,z=s.bay+.2;return [x,4.25,z,+Math.atan2(e[0]-x,e[2]-z).toFixed(2)]}
  const yaw=YAW[s.look]??0,n=V(Math.sin(yaw),0,Math.cos(yaw)),r=V(n.z,0,-n.x),h=s.width*9/16,p=V(...s.sheet).addScaledVector(r,START*(s.width/2-.24)).addScaledVector(n,.1);p.y+=-h/2-.3;
  if(s.full)return [2.42,1.03,7.2,-.3];
  const e=paneOf(s).eye;return [p.x,p.y,p.z,Math.atan2(e.x-p.x,e.z-p.z)].map(v=>+v.toFixed(2))
 }
 function create(ctx,options={}){
  const B=window.LibraryMatter,{HALL,M,ADD,cut,pad,lathe,cyl,tube,rod,heap,lit}=B,root=new T.Group(),r=chance(584),h=heap(),parts={stops:STOPS,matter:B};
  const X=HALL.x,Z0=HALL.z0,Z1=HALL.z1,H=HALL.h,box=(m,w,y,d,at,c,turn)=>h.add(m,new T.BoxGeometry(w,y,d),at,c,turn),edge=(m,w,y,d,at,c,e,turn)=>h.add(m,cut(w,y,d,e),at,c,turn);
  const LAC='#323842',LAC2='#414954',DEEP='#1b1e25',STONE='#8a9099',STONE2='#6c737e',IRON='#1b222d',BRASS='#b98c4c';
  {const pos=[],uv=[],col=[],idx=[],nx=10,nz=22,x0=-6.5,x1=11.1;const quad=(ax,bx,az,bz)=>{const b=pos.length/3;for(const [x,z] of [[ax,bz],[bx,bz],[bx,az],[ax,az]]){pos.push(x,0,z);uv.push(x/4.8,z/4.8);col.push(1,1,1)}idx.push(b,b+1,b+2,b,b+2,b+3)};
   quad(-6.5,6.5,Z0,Z1+1.4);quad(6.5,11.1,-7.2,-2.8);
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
   const m=new T.Mesh(g,M.stone());m.receiveShadow=true;m.renderOrder=1;root.add(m);
   for(const [a,b,c] of [[3.98,4.2,'#242c3a'],[3.7,3.76,'#3a4454'],[1.3,1.34,'#3a4454']])h.add('lacquer',new T.RingGeometry(a,b,72),[0,.004,-5],c,[-PI/2,0,0]);
   for(const s of [-1,1])h.add('lacquer',new T.PlaneGeometry(.12,28.6),[s*4.72,.004,-1.5],'#242c3a',[-PI/2,0,0])}
  const wall=(shape,z,yaw,deep,c)=>{const g=new T.ExtrudeGeometry(shape,{depth:deep,bevelEnabled:false,curveSegments:28});h.add('wall',g,[0,0,z],c,[0,yaw,0])};
  const {r:R,spring:SP,sill:SI}=HALL.arch;
  {const s=new T.Shape([[-X,0],[X,0],[X,H],[-X,H]].map(p=>new T.Vector2(...p))),o=new T.Path();o.moveTo(-R,SI);o.lineTo(-R,SP);o.absarc(0,SP,R,PI,0,true);o.lineTo(R,SI);o.lineTo(-R,SI);s.holes.push(o);wall(s,Z0-.55,0,.55,STONE)}
  {const s=new T.Shape([[-X,0],[-1.1,0],[-1.1,4.2],[1.1,4.2],[1.1,0],[X,0],[X,H],[-X,H]].map(p=>new T.Vector2(...p)));wall(s,Z1,0,.5,'#4a515d')}
  h.add('wall',new T.PlaneGeometry(29,H),[-X,H/2,-1.5],DEEP,[0,PI/2,0]);
  {
   const s=new T.Shape([[-14.5,0],[-14.5,H],[14.5,H],[14.5,0]].map(p=>new T.Vector2(...p))),o=new T.Path(),c=-3.5;o.moveTo(c-1.2,0.001);o.lineTo(c-1.2,2.1);o.absarc(c,2.1,1.2,PI,0,true);o.lineTo(c+1.2,.001);o.lineTo(c-1.2,.001);s.holes.push(o);h.add('wall',new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false,curveSegments:20}),[X+.02,0,-1.5],DEEP,[0,-PI/2,0])}
  {const s=new T.Shape([[-X,Z0],[X,Z0],[X,Z1],[-X,Z1]].map(([x,z])=>new T.Vector2(x,-z))),o=new T.Path();o.absarc(0,5,4.2,0,PI*2,true);s.holes.push(o);
   const g=new T.ExtrudeGeometry(s,{depth:.45,bevelEnabled:false,curveSegments:56});h.add('wall',g,[0,H,0],'#3a4557',[-PI/2,0,0]);
   for(let i=0;i<12;i++){const z=Z1-1.3-i*2.6,q=4.42**2-(z+5)**2;if(q>0&&q<8)continue;if(q>0){const a=Math.sqrt(q);for(const k of [-1,1])edge('lacquer',X-a,.34,.26,[k*(X+a)/2,H-.17,z],LAC2,.03)}else edge('lacquer',X*2,.34,.26,[0,H-.17,z],LAC2,.03)}
   for(const x of [-4.42,4.42])edge('lacquer',.3,.42,29,[x,H-.21,-1.5],LAC2,.04)}
  {const line=(rr,z,t,c)=>{const p=[[-rr,SI]];for(let i=0;i<=6;i++)p.push([-rr,mix(SI,SP,i/6)]);for(let i=1;i<20;i++){const a=PI-i/20*PI;p.push([Math.cos(a)*rr,SP+Math.sin(a)*rr])}for(let i=0;i<=6;i++)p.push([rr,mix(SP,SI,i/6)]);h.add(c==='i'?'iron':'wall',tube(p.map(([x,y])=>[x,y,z]),t,70,6),[0,0,0],c==='i'?IRON:'#8b95a3')};
   line(R+.12,Z0+.02,.1,'s');line(R+.34,Z0+.01,.045,'s');line(R-.02,Z0-.3,.045,'i');line(R*.5,Z0-.3,.028,'i');
   const top=x=>SP+Math.sqrt(Math.max(0,R*R-x*x));for(let i=-2;i<=2;i++){const x=i*R/3;box('iron',i?.045:.07,SP-SI,.07,[x,(SP+SI)/2,Z0-.3],IRON)}for(const y of [SI+.03,1.97,2.93,SP])box('iron',R*2,y===SP?.08:.04,.06,[0,y,Z0-.3],IRON);
   for(let i=1;i<6;i++){const a=i/6*PI;h.add('iron',rod([Math.cos(a)*R*.5,SP+Math.sin(a)*R*.5,Z0-.3],[Math.cos(a)*R,SP+Math.sin(a)*R,Z0-.3],.022,6),[0,0,0],IRON)}h.add('iron',rod([0,SP,Z0-.3],[0,SP+R*.5,Z0-.3],.022,6),[0,0,0],IRON);
   edge('wall',R*2+1.1,.16,.86,[0,SI-.08,Z0+.12],'#8b95a3',.03);edge('wall',R*2+.8,.74,.5,[0,.47,Z0+.22],STONE2,.03);edge('wall',R*2+1.1,.12,.66,[0,.06,Z0+.26],STONE2,.02)}
  for(const s of [-1,1]){edge('wall',.62,6.9,.24,[s*4.55,3.45,Z0+.1],STONE,.05);edge('wall',.84,.3,.36,[s*4.55,.15,Z0+.14],STONE2,.03);edge('wall',.86,.2,.36,[s*4.55,6.95,Z0+.14],'#8b95a3',.04);
   const panel=(x,y,w,hh)=>{for(const [dx,dy,a,b] of [[0,hh/2,w,.05],[0,-hh/2,w,.05],[w/2,0,.05,hh],[-w/2,0,.05,hh]])edge('lacquer',a,b,.05,[x+dx,y+dy,Z1-.02],LAC2,.012)};
   panel(s*3.8,2.0,4.5,2.7);panel(s*3.8,.32,4.5,.34);edge('lacquer',4.9,.1,.1,[s*3.85,.05,Z1-.04],DEEP,.01);edge('lacquer',4.95,.12,.16,[s*3.87,3.55,Z1-.07],LAC2,.02);
   edge('lacquer',.24,4.3,.2,[s*1.24,2.15,Z1-.08],LAC2,.03)}
  edge('lacquer',3.0,.34,.3,[0,4.42,Z1-.12],LAC2,.04);edge('lacquer',3.3,.09,.42,[0,4.63,Z1-.17],LAC,.02);
  const vol=[],tone=()=>new T.Color(B.TONES[r()*B.TONES.length|0]).multiplyScalar(1.5+r()*1.2),rows=8,pitch=.4,y0=.2;
  function shelves(side,za,zb){
   const n=Math.max(1,Math.round((za-zb)/1.3)),w=(za-zb)/n,yaw=side<0?PI/2:-PI/2,x=side*(X-.21);
   edge('lacquer',.46,.16,za-zb,[side*(X-.23),.08,(za+zb)/2],DEEP,.012);
   for(let i=0;i<=n;i++)edge('lacquer',.42,3.3,.055,[x,1.78,clamp(za-i*w,zb+.0275,za-.0275)],i%2?LAC:LAC2,.008);
   for(let j=0;j<=rows;j++)box('lacquer',.4,.032,za-zb,[side*(X-.2),y0-.02+j*pitch,(za+zb)/2],LAC);
   for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    let z=za-i*w-.045;const end=za-(i+1)*w+.045,lean=r()<.24,stop=lean?end+.1+r()*.22:end;
    while(z-stop>.05){const th=.036+r()*r()*.05,hi=.235+r()*.105,dp=.24+r()*.05;if(r()<.02){z-=.05+r()*.1;continue}
     if(r()<.022&&z-stop>.36){for(let k=0,y=0;k<3+r()*2;k++){const t=.034+r()*.024;vol.push({at:[side*(X-.3),y0+j*pitch+y+t/2,side<0?z-.33:z-.03],yaw,tilt:PI/2,size:[t,.26+r()*.04,.24],color:tone(),seed:r()});y+=t}z-=.36;continue}
     vol.push({at:[side*(X-.07-dp/2-r()*.035),y0+j*pitch-.004,z-th/2],yaw,size:[th*.95,hi,dp],color:tone(),seed:r()});z-=th}
    if(lean)vol.push({at:[side*(X-.07-.13),y0+j*pitch,z-.03],yaw,tilt:(side<0?1:-1)*(.2+r()*.12),size:[.04,.29,.25],color:tone(),seed:r()})}
  }
  shelves(-1,12.85,4.98);shelves(-1,-.78,-2.32);shelves(-1,-3.68,-15.9);shelves(1,12.85,5.98);shelves(1,-2.18,-3.68);shelves(1,-6.32,-15.9);
  parts.volumes=vol;
  {
   const by={};vol.forEach((b,i)=>{const k=(b.at[0]<0?'L':'R')+(b.at[2]>2?0:b.at[2]>-8?1:2);(by[k]||=[]).push(b);b.mesh=k;b.index=by[k].length-1});parts.shelfBooks={};for(const [k,l] of Object.entries(by)){const m=B.books(l);parts.shelfBooks[k]=m;root.add(m)}}
  const nil=new T.Matrix4().makeScale(0,0,0);parts.clearShelf=(side,za,zb,ya=0,yb=3.5)=>{let n=0;for(const b of vol)if(Math.sign(b.at[0])===side&&b.at[2]<za&&b.at[2]>zb&&b.at[1]>=ya&&b.at[1]<yb){const m=parts.shelfBooks[b.mesh];m.setMatrixAt(b.index,nil);m.instanceMatrix.needsUpdate=true;n++}return n};
  {const g=new T.BufferGeometry(),pos=[],nor=[],uv=[],col=[],idx=[];const face=(a,b,n,len,ya,yb,k=1)=>{const o=pos.length/3;for(const [p,y,s] of [[a,ya,0],[b,ya,1],[b,yb,1],[a,yb,0]]){pos.push(p[0],y,p[1]);nor.push(...n);uv.push(s*len/5.2,(y-3.7)/3.78);const c=y>6?.55*k:k;col.push(c,c,c)}idx.push(o,o+1,o+2,o,o+2,o+3)};
   face([-6.26,13],[-6.26,-16],[1,0,0],29,3.7,7.48);face([6.26,-16],[6.26,13],[-1,0,0],29,3.7,7.48);face([4.55,12.93],[-4.55,12.93],[0,0,-1],9.1,4.96,7.48,.9);
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);const m=new T.Mesh(g,M.high());m.receiveShadow=true;m.renderOrder=2;root.add(m);
   for(const s of [-1,1]){for(let j=0;j<=9;j++)box('lacquer',.22,.03,29,[s*6.2,3.7+j*.42,-1.5],LAC);edge('lacquer',.5,.3,29,[s*6.25,7.64,-1.5],LAC2,.04)}
   for(let j=0;j<=6;j++)box('lacquer',9.1,.03,.16,[0,4.96+j*.42,12.88],LAC);for(const x of [-4.55,-2.3,2.3,4.55])edge('lacquer',.12,2.7,.22,[x,6.2,12.86],LAC2,.01)}
  {const F=HALL.gallery.floor,U=HALL.gallery.under,I=HALL.gallery.inner;
   for(const s of [-1,1]){const za=12.8,zb=-13,len=za-zb,mid=(za+zb)/2;
    box('lacquer',X-I,F-U-.02,len,[s*(X+I)/2,(F+U)/2,mid],'#474543');edge('iron',.07,.24,len,[s*(I+.02),F-.1,mid],IRON,.012);box('iron',X-I,.24,.06,[s*(X+I)/2,F-.1,zb],IRON);
    for(const y of [.36,.7,1.02])h.add('iron',rod([s*I,F+y,za],[s*I,F+y,zb],y>1?.024:.01,6),[0,0,0],y>1?'#2a3342':IRON);
    for(let i=0;i<=60;i++){const z=za-i*len/60;h.add('iron',cyl(i%6?.007:.017,i%6?.007:.017,1.02,i%6?4:7),[s*I,F+.51,z],IRON)}
    for(let i=0;i<=20;i++){const z=12.7-i*1.3;if(z<zb+.2||(s<0?z<5.1&&z>-.9||z<-2.2&&z>-3.8:z<6.1&&z>-2.2||z<-3.6&&z>-6.4))continue;const p=[];for(let k=0;k<=6;k++){const a=k/6*PI/2;p.push([s*(X-.43-.5*(1-Math.cos(a))),U-.56+.5*Math.sin(a),z])}h.add('iron',tube(p,.02,9,5),[0,0,0],IRON);box('iron',.56,.045,.04,[s*(X-.7),U-.03,z],IRON);h.add('iron',new T.TorusGeometry(.1,.011,5,16),[s*(X-.57),U-.17,z],IRON)}
    for(let z=10.3;z>-13.2;z-=2.6){if(s>0&&z>9||s<0&&z<-10.6)continue;edge('lacquer',.75,2.5,.07,[s*(X-.375),F+1.25,z],LAC2,.012);edge('lacquer',.8,.07,.12,[s*(X-.39),F+2.52,z],LAC2,.02)}
    for(const z of Object.values(BAYS[s<0?'left':'right'])){edge('lacquer',.52,.045,1.25,[s*6.0,4.5,z],'#4a4640',.012);for(const a of [-1,1])for(const b of [-1,1])box('lacquer',.045,.78,.045,[s*6.0+a*.2,4.09,z+b*.55],'#332f2b')}
   }
   for(const [x,z,s] of [[5.7,9.9,1],[-5.7,-11.8,-1]]){h.add('iron',cyl(.05,.05,4.75,12),[x,2.37,z],IRON);const n=18,rail=[];for(let i=0;i<n;i++){const a=s*(i/n*PI*1.72)+(s>0?-PI*.2:PI*.8),y=(i+1)*F/n,g=new T.Shape([[.04,-.05],[.8,-.19],[.8,.19],[.04,.05]].map(p=>new T.Vector2(...p)));h.add('iron',new T.ExtrudeGeometry(g,{depth:.03,bevelEnabled:false}),[x,y,z],'#28303d',[-PI/2,0,a]);
     const px=x+Math.cos(a)*.78,pz=z-Math.sin(a)*.78;h.add('iron',cyl(.008,.008,.95,4),[px,y+.47,pz],IRON);rail.push([px,y+.95,pz])}h.add('iron',tube(rail,.02,50,6),[0,0,0],'#2a3342')}}
  {const c=[0,-5],P=(a,q)=>[Math.cos(a)*Math.cos(q)*4.2,8.42+Math.sin(q)*2.5,c[1]+Math.sin(a)*Math.cos(q)*4.2];
   h.add('wall',new T.TorusGeometry(4.24,.11,7,72),[0,H-.02,-5],'#8b95a3',[PI/2,0,0]);h.add('wall',new T.TorusGeometry(4.5,.05,6,72),[0,H-.03,-5],'#8b95a3',[PI/2,0,0]);
   for(let i=0;i<20;i++){const a=i/20*PI*2,p=[];for(let k=0;k<=8;k++)p.push(P(a,k/8*PI/2*.9));h.add('iron',tube(p,i%5?.024:.042,12,5),[0,0,0],IRON)}
   for(const q of [.02,.42,.8,1.12,1.41])h.add('iron',new T.TorusGeometry(Math.cos(q)*4.2,.026,5,60),[0,8.42+Math.sin(q)*2.5,-5],IRON,[PI/2,0,0])}
  {const z=7.5;edge('lacquer',5.4,.06,1.15,[0,.75,z],'#5a4436',.016);edge('lacquer',5.1,.008,.86,[0,.783,z],'#6a5641',.003);edge('lacquer',5.0,.13,.95,[0,.655,z],'#2a211d',.01);
   for(const x of [-2.25,2.25]){for(const k of [-1,1])h.add('lacquer',lathe([[.045,0],[.06,.04],[.035,.09],[.05,.3],[.062,.46],[.04,.55],[.055,.6],[.055,.64]],12),[x,.0,z+k*.36],'#33271f');edge('lacquer',.07,.06,.74,[x,.16,z],'#2a211d',.01)}edge('lacquer',4.5,.05,.06,[0,.16,z],'#2a211d',.01);
   for(const x of [-.86,.86]){h.add('brass',lathe([[.0,0],[.085,0],[.085,.012],[.03,.03],[.012,.05],[.011,.57],[.02,.59],[.0,.6]],16),[x,.785,z-.34],BRASS)}
   h.add('brass',rod([-1.15,1.36,z-.34],[1.15,1.36,z-.34],.01,10),[0,0,0],BRASS);
   const shade=new T.CylinderGeometry(.062,.062,2.1,18,1,true,-PI*.5,PI);shade.rotateZ(PI/2);h.add('shade',shade,[0,1.315,z-.32],'#ffffff',[-.3,0,0]);
   for(const x of [-1.05,1.05])h.add('brass',new T.CircleGeometry(.063,18,0,PI),[x,1.315,z-.32],BRASS,[-.35,x<0?-PI/2:PI/2,0]);
   parts.tableLight=new T.Mesh(new T.CylinderGeometry(.016,.016,2.0,8).rotateZ(PI/2),new T.MeshBasicMaterial({color:new T.Color(3.2,2.2,1.2)}));parts.tableLight.position.set(0,1.3,z-.31);root.add(parts.tableLight);
   for(const [x,t] of [[-.9,.12],[.95,-.2]]){const c=Math.cos(t),s=Math.sin(t),q=(g,a,y,b,k,tx=0)=>h.add('lacquer',g,[x+a*c+b*s,y,8.62-a*s+b*c],k,[tx,t,0]);
    q(cut(.46,.05,.44,.015),0,.46,0,'#2c3d3b');for(const a of [-1,1]){q(cut(.045,.46,.045,.01),a*.2,.23,-.19,'#33271f');q(cut(.045,.96,.045,.01),a*.2,.48,.2,'#33271f')}for(const y of [.62,.74,.86])q(cut(.4,.05,.022,.008),0,y,.2,'#3b2f29');q(cut(.46,.07,.03,.012),0,.95,.2,'#3b2f29')}}
  M.shade=()=>parts.shadeGlass||=B.std({color:'#a87b3e',roughness:.3,metalness:.72,side:T.DoubleSide,emissive:'#4a2c0c',emissiveIntensity:.3,vertexColors:true},{gloss:1.2,rough:.1,key:'shade'});
  {const n=110,m=34,pos=[],idx=[],col=[],f=chance(12),ph=[f()*6,f()*6,f()*6];const top=[.6,1.5];
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*PI*2,ca=Math.cos(a),sa=Math.sin(a),t=j/m,k=Math.pow(t,.72),fold=ss(.28,1,t)*(.05*Math.sin(a*9+ph[0])+.032*Math.sin(a*14+ph[1])+.02*Math.sin(a*23+ph[2]));
     const ax=mix(top[0]*Math.min(1,t*4.5),.7,ss(.2,1,t))+fold,az=mix(.1,.5,Math.pow(t,1.1))*Math.min(1,t*5)+fold*.9;
     const ridge=top[1]-.03*Math.abs(ca)*Math.min(1,t*3)+.15*Math.exp(-((ca*ax)**2)/.009)*(1-ss(0,.35,t)),y=mix(ridge,.012,ss(.14,.98,t)*.9+.1*t);pos.push(ca*ax,y+.012*Math.sin(a*9+ph[0]+1)*t,sa*az);const q=.72+.28*ss(-.05,.06,fold)*1;col.push(q,q,q);
     if(j&&i){const c=j*(n+1)+i;idx.push(c-n-2,c-1,c-n-1,c-n-1,c-1,c)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
   const c=new T.Mesh(g,B.std({color:'#c4cbd6',vertexColors:true,roughness:.95,side:T.DoubleSide},{key:'drape'}));c.castShadow=c.receiveShadow=true;const at=new T.Group();at.position.set(-4.25,0,6.2);at.rotation.y=.5;at.add(c);root.add(at);parts.balance={at,cloth:c};}
  {const x=6.0,F=(w,hh,d,at,c,e=.012)=>edge('lacquer',d,hh,w,at,c,e);
   F(8.06,2.86,.42,[X-.21,1.45,1.9],'#1f242d',.02);F(8.06,.5,.04,[X-.03,3.1,1.9],'#12151b');F(8.1,.5,.62,[X-.31,.26,1.9],LAC,.02);F(8.14,.05,.7,[X-.35,.53,1.9],LAC2,.012);
   F(8.14,.05,.6,[X-.3,2.72,1.9],LAC2,.012);F(8.14,.14,.6,[X-.3,3.36,1.9],LAC2,.03);for(const z of [-2.1,1.92,5.92])F(.09,2.8,.52,[X-.27,1.95,z],LAC2,.014);
   const front=merge([{geo:cut(.225,.235,.03,.007),at:[0,0,0],color:'#3c4c66'},{geo:cut(.12,.052,.01,.003),at:[0,.045,.018],color:'#8f8367'},{geo:new T.PlaneGeometry(.1,.036),at:[0,.045,.0245],color:'#d9d3c0'},{geo:lathe([[.008,0],[.008,.018],[.02,.028],[.016,.038],[0,.04]],8),at:[0,-.045,.015],turn:[PI/2,0,0],color:'#9a8a68'}],B.std({vertexColors:true,roughness:.36},{gloss:.6,rough:.2,key:'drawers'}));
   const put=(geo,mat,n,f)=>{const m=new T.InstancedMesh(geo,mat,n),o=new T.Object3D();for(let i=0;i<n;i++){f(o,i);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.castShadow=false;m.receiveShadow=true;m.computeBoundingSphere();root.add(m);return m};
   const cell=(i,nx,ny,cz,y,px,py)=>[cz-((nx-1)/2-i%nx)*px,y+((ny-1)/2-(i/nx|0))*py];
   parts.drawers=put(front.geometry,front.material,105,(o,i)=>{const [z,y]=cell(i,15,7,-.12,1.7,.246,.262);o.position.set(x+.055,y,z);o.rotation.set(0,-PI/2,0)});parts.drawers.name='library drawers';
   F(3.2,1.9,.05,[x+.06,1.72,3.92+.02],'#243147',.012);
   const plate=merge([{geo:cut(.15,.22,.012,.005),at:[0,0,0],color:'#4b5667'},{geo:new T.PlaneGeometry(.022,.15),at:[0,0,.0075],color:'#05070b'}],B.std({vertexColors:true,roughness:.4},{gloss:.6,rough:.25,key:'plates'})),arm=merge([{geo:cyl(.011,.009,.12,8),at:[0,.06,0],color:BRASS},{geo:new T.SphereGeometry(.02,12,9),at:[0,.128,0],color:'#d9b071'}],M.brass());
   const lever=i=>cell(i,12,5,3.94,1.72,.246,.36);
   put(plate.geometry,plate.material,60,(o,i)=>{const [z,y]=lever(i);o.position.set(x+.03,y,z);o.rotation.set(0,-PI/2,0)});
   const UP=.52;parts.levers=put(arm.geometry,arm.material,60,(o,i)=>{const [z,y]=lever(i);o.position.set(x+.03,y,z);o.rotation.set(0,-PI/2,0);o.rotateX(UP)});parts.levers.name='library levers';parts.leverUp=UP;
   parts.volumes5=B.books([0,1,2,3,4].map(i=>({at:[X-.24,2.745,3.6-i*.85],yaw:-PI/2,size:[.17,.41,.32],color:new T.Color(['#2c4468','#39444f','#4b4a5e','#2d4a4c','#474034'][i]).multiplyScalar(2),seed:.9+i*.01})));root.add(parts.volumes5);
   for(const z of [-1.3,.1,3.3,4.6]){h.add('iron',lathe([[0,0],[.06,0],[.06,.012],[.012,.03],[.01,.16],[0,.16]],14),[5.98,.555,z],'#2a3342');h.add('iron',lathe([[.055,0],[.04,.05],[.016,.075],[0,.078]],16),[5.98,.69,z],'#3a4454')}}
  {const cz=2.1,F=(w,hh,d,at,c,e=.012)=>edge('lacquer',d,hh,w,at,c,e);F(5.72,3.38,.06,[-X+.03,1.71,cz],'#0f1622');F(5.72,1.0,.5,[-X+.25,.5,cz],LAC,.02);F(5.8,.05,.58,[-X+.29,1.03,cz],LAC2,.012);F(5.76,.16,.52,[-X+.26,3.36,cz],LAC2,.03);
   for(const z of [-.76,4.96])F(.09,2.4,.5,[-X+.25,2.2,z],LAC2,.014);for(let i=0;i<5;i++)F(1.06,.72,.02,[-X+.505,.52,cz+(i-2)*1.13],LAC2,.01);
   const list=[];for(let j=0;j<5;j++){const y=1.09+(4-j)*.43;if(j<4)box('lacquer',.4,.03,5.6,[-X+.22,y-.017,cz],LAC);for(let i=0;i<(j<4?100:99);i++)list.push({at:[-X+.21+(r()-.5)*.012,y,cz+(i-49.5)*.055],yaw:PI/2,size:[.049,.29+r()*.07,.27],color:new T.Color(['#2f4a6e','#42566e','#54606e','#6d7076','#8b897f','#31474c'][r()*6|0]).multiplyScalar(1.5+r()*.6),seed:.25+r()*.75})}
   parts.books499=B.books(list);parts.books499.name='library 499';root.add(parts.books499)}
  const bar=(s,z,len)=>{for(const k of [-1,1])h.add('iron',tube([[s*(X-.5),3.3,z+k*len*.36],[s*(X-.8),3.42,z+k*len*.36],[s*(X-1.05),3.36,z+k*len*.36]],.012,10,5),[0,0,0],IRON);const g=new T.CylinderGeometry(.045,.045,len,14,1,true,0,PI);g.rotateX(PI/2);h.add('iron',g,[s*(X-1.05),3.35,z],'#2a3342',[0,0,s*.4]);
   const m=new T.Mesh(new T.CylinderGeometry(.018,.018,len-.06,8).rotateX(PI/2),new T.MeshBasicMaterial({color:0}));m.position.set(s*(X-1.05),3.335,z);root.add(m);return m};
  parts.bars={catalogue:bar(1,1.9,6.4),shelf:bar(-1,2.1,4.9)};
  {const z=-3.0,g=new T.Group();g.position.set(-X+.3,0,z+.46);const leaf=merge([{geo:cut(.05,2.28,.92,.01),at:[0,1.16,-.46],color:LAC2},...[[.62,.78],[1.68,.94]].map(([y,hh])=>({geo:cut(.02,hh,.66,.012),at:[.03,y,-.46],color:LAC})),{geo:lathe([[0,0],[.02,0],[.014,.03],[.03,.05],[.026,.07],[0,.076]],14),at:[.03,1.08,-.84],turn:[0,0,-PI/2],color:'#9a8a68'}],M.lacquer());g.add(leaf);root.add(g);parts.door=g;
   for(const k of [-1,1])edge('lacquer',.4,2.5,.16,[-X+.2,1.25,z+k*.56],LAC2,.02);edge('lacquer',.44,.22,1.32,[-X+.22,2.44,z],LAC2,.03);h.add('wall',new T.PlaneGeometry(1,2.4),[-X+.02,1.2,z],'#020306',[0,PI/2,0]);
   edge('lacquer',.4,.86,1.36,[-X+.2,2.99,z],LAC,.02);for(const s of [-1])edge('lacquer',.4,3.38,.03,[s*(X-.2),1.71,-2.34],LAC,.008)}
  {const x0=6.5,x1=11.1,za=-7.2,zb=-2.8,cx=(x0+x1)/2,hh=3.15,WALL='#5d6878';
   h.add('wall',new T.PlaneGeometry(4.4,hh),[x1,hh/2,-5],WALL,[0,-PI/2,0]);h.add('wall',new T.PlaneGeometry(x1-x0,hh),[cx,hh/2,za],WALL);h.add('wall',new T.PlaneGeometry(x1-x0,hh),[cx,hh/2,zb],WALL,[0,PI,0]);
   h.add('wall',new T.PlaneGeometry(4.4,hh),[x0+.03,hh/2,-5],'#1b2434',[0,PI/2,0]);h.add('wall',new T.PlaneGeometry(x1-x0,4.4),[cx,hh,-5],'#39424f',[PI/2,0,0]);h.add('wall',new T.BoxGeometry(x1-x0+.4,.2,4.8),[cx,hh+.2,-5],DEEP);
   for(const [w,d,x,z] of [[.05,4.4,x1-.02,-5],[x1-x0,.05,cx,za+.02],[x1-x0,.05,cx,zb-.02]]){edge('lacquer',w,.18,d,[x,.09,z],LAC2,.012);edge('lacquer',w+.01,.05,d+.01,[x,hh-.1,z],LAC2,.012)}
   const p=[];for(let i=0;i<=12;i++){const a=i/12*PI;p.push([6.43,2.1+Math.sin(a)*1.24,-5+Math.cos(a)*1.24])}h.add('lacquer',tube(p,.07,26,7),[0,0,0],LAC2);for(const k of [-1,1])edge('lacquer',.2,2.1,.14,[6.42,1.05,-5+k*1.25],LAC2,.02);
   h.add('fabric',cyl(1.0,1.0,.018,56),[9.0,.012,-5.35],'#2a3850',null,[1.9,1,1.35]);h.add('fabric',new T.TorusGeometry(1,.012,5,72),[9.0,.02,-5.35],'#7f8897',[PI/2,0,0],[1.78,1.24,.6]);
   const chair=(x,z,yaw,c)=>{const g=new T.Group(),f=heap(),q=(geo,x,y,z,t=0,k=c)=>f.add('fabric',geo,[x,y,z],k,[t,0,0]);
    q(pad(.68,.19,.66,.085,5),0,.445,.03);q(pad(.84,.24,.74,.09,4),0,.27,0);q(pad(.8,.8,.21,.1,6),0,.78,-.34,-.19);q(pad(.6,.5,.13,.065,5),0,.78,-.215,-.19);for(const s of [-1,1]){q(pad(.17,.42,.78,.082,5),s*.44,.45,.01);for(const k of [-1,1])f.add('lacquer',cyl(.024,.014,.17,10),[s*.34,.085,k*.29],'#33271f',[k*.12,0,-s*.12])}
    f.bake(g);g.position.set(x,0,z);g.rotation.y=yaw;root.add(g);return g};
   M.fabric=()=>parts.weave||=B.std({vertexColors:true,roughness:1},{key:'weave'});
   parts.chairs={ours:chair(7.15,-5.35,PI/2,'#2f5a50'),theirs:chair(9.95,-5.55,-PI/2+.16,'#7a5233')};
   h.add('lacquer',cyl(.27,.27,.03,32),[10.5,.55,-6.65],'#3b2f29');h.add('lacquer',lathe([[.17,0],[.18,.02],[.04,.05],[.026,.3],[.035,.52],[.1,.54]],18),[10.5,0,-6.65],'#33271f');
   h.add('brass',lathe([[.0,0],[.075,0],[.08,.015],[.03,.04],[.045,.12],[.02,.2],[.012,.34],[0,.34]],18),[10.5,.565,-6.65],BRASS);
   parts.alcoveShade=new T.Mesh(cyl(.13,.2,.24,32,true),new T.MeshBasicMaterial({color:0,side:T.DoubleSide}));parts.alcoveShade.position.set(10.5,1.0,-6.65);root.add(parts.alcoveShade)}
  {const N=584,glass=lathe([[.0,-.052],[.03,-.044],[.044,-.018],[.04,.012],[.02,.036]],8),cap=cyl(.013,.016,.03,6),g=merge([{geo:glass,color:'#ffffff'},{geo:cap,at:[0,.05,0],color:'#6b5a3c'}]).geometry,light=new Float32Array(N);
   g.setAttribute('light',new T.InstancedBufferAttribute(light,1));
   const mat=B.std({vertexColors:true,color:'#2c3a55',roughness:.12,metalness:.1},{gloss:3.2,rough:.12,key:'bulbs',vertexHead:'attribute float light;varying float bL2;',vertex:'bL2=light;',head:'varying float bL2;',end:'{vec3 vv=normalize(rP-cameraPosition);float rim=pow(1.-abs(dot(vv,rn0)),2.2);totalEmissiveRadiance+=moonlight*(.05+.42*rim);totalEmissiveRadiance+=vec3(1.,.62,.24)*bL2*2.6;}'});
   const m=new T.InstancedMesh(g,mat,N),q=chance(1955),at=[],line=new Float32Array(N*6);
   for(let i=0;i<N;i++){const row=i/30|0,c=i%30,n=row===19?14:30,x=1.35+(c-(n-1)/2)*.21+(q()-.5)*.08;at.push({x,down:[4.72-row*.2+(q()-.5)*.08,-5+(q()-.5)*.08],up:[6.6-row*.1-(q()*.1),-5+(q()-.5)*2.6]})}
   const cords=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(line,3)),new T.LineBasicMaterial({color:'#5a6880',transparent:true,opacity:.34})),o=new T.Object3D();let last=-1;
   const drop=k=>{if(k===last)return;last=k;at.forEach((p,i)=>{const own=clamp(k*1.5-(i*.618%1)*.5),e=ss(0,1,own),y=mix(p.up[0],p.down[0],e),z=mix(p.up[1],p.down[1],e);o.position.set(p.x,y,z);o.updateMatrix();m.setMatrixAt(i,o.matrix);line.set([p.x,y+.06,z,p.x,8.36,p.up[1]*.5-2.5],i*6)});m.instanceMatrix.needsUpdate=true;cords.geometry.attributes.position.needsUpdate=true;m.computeBoundingSphere();cords.geometry.computeBoundingSphere()};
   drop(0);m.castShadow=false;m.name='library lamps';root.add(m,cords);for(const z of [-3.8,-5,-6.2])h.add('iron',rod([-3.9,8.4,z],[4.0+.0,8.4,z],.03,6),[0,0,0],IRON);parts.lamps={mesh:m,cords,light,drop,at}}
  parts.books=window.LibraryBooks(B,root,h);
  parts.town=window.LibraryTown(B,root);
  {const m=new T.Mesh(new T.PlaneGeometry(2.2,4.2),new T.ShaderMaterial({vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 w;float hh(float x){return fract(sin(x*127.1)*43758.5);}float nn(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hh(i),hh(i+1.),f);}
     void main(){vec3 d=w-cameraPosition;float dz=max(.05,d.z);vec2 far=w.xy+d.xy/dz*60.,q=w.xy+d.xy/dz*13.;  // the garden: its tree 13 m behind the door, hills far off
      vec3 c=mix(vec3(.34,.19,.19),vec3(.05,.085,.19),smoothstep(1.,17.,far.y));float ridge=3.2+2.4*nn(far.x*.09+2.)+.7*nn(far.x*.31);c=mix(vec3(.052,.056,.09),c,smoothstep(ridge-.12,ridge+.12,far.y));
      float g=-w.y/min(-.0001,d.y);vec3 f=w+d*max(0.,g);if(d.y<0.&&f.z<13.+14.){vec2 s=f.xz*vec2(.8,1.1);s.x+=.5*step(1.,mod(s.y,2.));vec2 e=abs(fract(s)-.5);float gap=smoothstep(.47,.44,max(e.x,e.y));c=vec3(.085,.075,.08)*mix(.5,1.,gap)*(1.+1.4*exp(-.25*dot(f.xz-vec2(-1.8,19.),f.xz-vec2(-1.8,19.)))*vec3(1.6,.9,.4));}
      vec2 t=(q-vec2(.1,3.5))*vec2(.8,1.2);float a=atan(t.y,t.x),crown=length(t)-1.75-.34*nn(a*3.+3.)-.16*nn(a*11.)-.08*nn(q.x*9.+q.y*7.);float tree=smoothstep(.05,-.05,crown);
      float tr=abs(q.x-.1-.16*sin(q.y*2.1))-.2-.22*smoothstep(1.,.0,q.y);tree=max(tree,smoothstep(.03,-.03,tr)*step(.0,q.y)*step(q.y,3.));c=mix(c,vec3(.024,.03,.044),tree);gl_FragColor=vec4(c,1.);}`}));m.position.set(0,2.1,Z1+.46);m.rotation.y=PI;root.add(m)}
  const MOON=V(-.24,.46,-.86).normalize();
  {const beam=(ring,len,power)=>{const n=ring.length,pos=[],nor=[],k=[],idx=[],c=V();ring.forEach(p=>c.add(V(...p)));c.divideScalar(n);
    for(const e of [0,1])for(let i=0;i<=n;i++){const p=V(...ring[i%n]),o=p.clone().sub(c);o.addScaledVector(MOON,-o.dot(MOON)).normalize();p.addScaledVector(MOON,-len*e);pos.push(...p);nor.push(...o);k.push(e)}
    for(let i=0;i<n;i++)idx.push(i,i+1,i+n+1,i+1,i+n+2,i+n+1);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('k',new T.Float32BufferAttribute(k,1));g.setIndex(idx);
    const m=new T.Mesh(g,new T.ShaderMaterial({...ADD,side:T.DoubleSide,uniforms:{power:{value:power},tone:{value:color('#8fb0e6')}},vertexShader:'attribute float k;varying float e;varying vec3 n,w;void main(){e=k;n=mat3(modelMatrix)*normal;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:'varying float e;varying vec3 n,w;uniform float power;uniform vec3 tone;void main(){vec3 v=normalize(w-cameraPosition);float a=abs(dot(normalize(n),v));float near=smoothstep(.6,3.5,distance(w,cameraPosition));gl_FragColor=vec4(tone,power*pow(a,1.6)*pow(1.-e,1.5)*near*smoothstep(-.1,.5,w.y));}'}));m.renderOrder=5;m.castShadow=false;root.add(m);return m};
   const arch=[[-R,SI,Z0],[-R,SP,Z0]];for(let i=1;i<16;i++){const a=PI-i/16*PI;arch.push([Math.cos(a)*R,SP+Math.sin(a)*R,Z0])}arch.push([R,SP,Z0],[R,SI,Z0]);
   const vault=[];for(let i=0;i<30;i++){const a=i/30*PI*2;vault.push([Math.cos(a)*4.1,8,-5+Math.sin(a)*4.1])}parts.beams=[beam(arch,17,.17),beam(vault,18,.12)]}
  {const g=new T.PlaneGeometry(26,26),m=new T.Mesh(g,new T.ShaderMaterial({...ADD,uniforms:{},vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;void main(){float d=length(q);float disc=smoothstep(.155,.145,d);float m=.82+.18*smoothstep(-.1,.1,sin(q.x*31.+q.y*17.)*.5+sin(q.y*43.)*.4);gl_FragColor=vec4(vec3(.86,.92,1.),disc*m*1.5+(1.-disc)*.16*pow(max(0.,1.-d),2.6));}'}));m.position.copy(MOON).multiplyScalar(105);m.lookAt(0,2,0);m.renderOrder=-50;root.add(m)}
  Object.assign(parts,h.bake(root));
  const light_=(c,intensity,distance)=>({position:V(),color:color(c),intensity,distance}),table=light_('#ffc07a',7,8.5),own=light_('#cfdcf5',0,9);table.position.set(0,2.15,8.75);
  const COOL='#b9cbee',LIGHTS={eye:[[-1.5,4.6,.9],COOL,26,10],window:[[2.6,4.4,-9.6],COOL,9,9],lamps:[[1.4,5.6,-8.2],COOL,30,11],seat:[[10.2,1.5,-6.2],'#ffd3a0',5.5,7],catalogue:[[3.3,2.9,1.9],'#dbe5f6',15,9],shelf:[[-3.5,2.9,2.1],'#ffd9a8',15,9],glance:[[-3.3,2.7,-3.0],COOL,8,7],curtain:[[3.0,3.0,-11.6],COOL,6,7]};
  for(const [name,s] of Object.entries(STOPS))if(s.stock)LIGHTS[name]=s.stock==='gallery'?[[s.side*5.0,6.2,s.bay+.5],'#dbe5f6',7,6]:[[mix(s.object[0],s.eye[0],.5),2.8,mix(s.object[2],s.eye[2],.5)],'#dbe5f6',11,7];
  own.position.set(...LIGHTS.eye[0]);
  const st={at:null,step:0,power:0,want:0,next:null,drop:0,wantDrop:0,open:0,wantOpen:0,door:0,wantDoor:0,air:1,wantAir:1};parts.state=st;
  const take=l=>{own.position.set(...l[0]);own.color.set(l[1]);own.distance=l[3];st.lamp=l};
  function show(){own.intensity=st.power;parts.lamps.drop(st.drop);parts.books.open(st.open);parts.door.rotation.y=-st.door*1.05;for(const b of parts.beams)b.visible=st.air>.01;parts.beams[0].material.uniforms.power.value=.2*st.air;parts.beams[1].material.uniforms.power.value=.17*st.air;
   const on=n=>st.lamp===LIGHTS[n]&&LIGHTS[n][2]?st.power/LIGHTS[n][2]:0;parts.bars.catalogue.material.color.setRGB(1.05,1.15,1.35).multiplyScalar(.02+on('catalogue'));parts.bars.shelf.material.color.setRGB(1.7,1.25,.75).multiplyScalar(.02+on('shelf'));
   const a=.34+.66*on('seat');parts.alcoveShade.material.color.setRGB(1.65,1.12,.68).multiplyScalar(a)}
  function scene({id,uid,station,step=0,jump,here}){
   const at=id===null?null:station||AT[uid]||AT[id]||null;st.at=at;st.step=step;st.here=!!here;
   const l=at&&here!==false?LIGHTS[at]||null:null;st.wantDrop=at==='lamps'&&here!==false?1:0;st.wantOpen=at?1:0;st.wantDoor=at==='glance'&&here!==false?1:0;st.wantAir=!at||here===false?1:at==='books'?.3:0;st.next=l;
   if(jump){if(l)take(l);st.power=l?l[2]:0;st.drop=st.wantDrop;st.open=st.wantOpen;st.door=st.wantDoor;st.air=st.wantAir;show()}
  }
  function update(dt,t,info){
   let moved=false;const go=(k,want,speed)=>{if(st[k]===want)return;moved=true;const d=want-st[k];st[k]=Math.abs(d)<=speed*dt?want:st[k]+Math.sign(d)*speed*dt};
   if(st.next&&st.lamp!==st.next){if(st.power>0)go('power',0,22);if(st.power===0){take(st.next);moved=true}}else go('power',st.next?st.next[2]:0,14);
   go('drop',st.wantDrop,.42);go('open',st.wantOpen,.5);go('door',st.wantDoor,.9);go('air',st.wantAir,.5);if(moved)show();
   const c=info?.camera?.position;if(c&&parts.chairs){const o=parts.chairs.ours;o.visible=Math.hypot(c.x-7.15,c.z+5.35)>1.15||c.y>2.4}
  }
  show();
  const DOOR=[0,1.75,12.35];
  function way(a,b){
   const p=[a],mid=a.z>12&&b.z<11&&b.y<4.4,zone=q=>q.y>4.4?'up':q.x>6.3?'alcove':q.z>8.35?'front':'hall',A=zone(a),Bz=zone(b),add=(...q)=>p.push(V(...q));
   if(A==='up'&&Bz==='up'&&Math.sign(a.x)===Math.sign(b.x)){}
   else{
    if(mid)add(-.15,1.74,10.9);if(A==='up')add(Math.sign(a.x)*2.4,5.3,a.z);if(A==='alcove')add(5.4,1.66,-4.6);
    const from=p.at(-1),end=Bz==='up'?V(Math.sign(b.x)*2.4,5.3,b.z):Bz==='alcove'?V(4.7,1.7,-5.6):b,f=from.z>8.35,g=end.z>8.35;
    if(f!==g&&Bz!=='up'&&A!=='up'){const s=(f?from.x<=0&&a.x<=0:end.x<0&&a.x<0)?-1:1;const q=[[s*3.3,1.72,9.0],[s*3.42,1.72,6.4]];(f?q:q.reverse()).forEach(x=>add(...x))}
    if(b.z>12&&Bz!=='up')add(.15,1.74,10.7);
    if(Bz==='up')p.push(end);if(Bz==='alcove'){p.push(end);add(6.2,1.45,-5.45)}
   }
   p.push(b);return p
  }
  const poseOf=n=>{const s=STOPS[n];if(!s)return null;if(n==='books')return {eye:V(0,1.78,11.3),aim:V(0,1.3,7.5),fov:50};return paneOf(s)};
  const head=(e,a)=>{const d=a.clone().sub(e);return [Math.atan2(d.x,-d.z),Math.atan2(d.y,Math.hypot(d.x,d.z))]},turn=d=>Math.atan2(Math.sin(d),Math.cos(d));
  function travel(from,to){
   const a=from?poseOf(from):{eye:V(...DOOR),aim:V(0,1.7,0),fov:56},b=to?poseOf(to):{eye:V(...DOOR),aim:V(0,1.75,30),fov:56};if(!a||!b)return null;
   const pts=way(a.eye,b.eye).filter((p,i,l)=>!i||p.distanceTo(l[i-1])>.15);if(pts.length<2)return null;
   const c=new T.CatmullRomCurve3(pts,false,'centripetal'),len=c.getLength(),[ya,pa]=head(a.eye,a.aim),[yb,pb]=head(b.eye,b.aim),swing=Math.abs(turn(yb-ya)),d=V(),q=V();
   return {ms:clamp(1100+len*330+swing*520,2600,7200),at(k){
    k=clamp(k);const e=c.getPointAt(k);d.copy(c.getPointAt(Math.min(1,k+.05))).sub(c.getPointAt(Math.max(0,k-.05)));const yt=Math.atan2(d.x,-d.z);
    const w0=1-ss(.02,.42,k),w1=ss(.5,.97,k),free=Math.max(0,1-w0-w1)*clamp(len/6);let y=ya+turn(yb-ya)*ss(.12,.92,k);y+=turn(yt-y)*free*.8;const pi=mix(pa,pb,ss(.1,.9,k))*(1-.6*free);
    q.set(Math.sin(y)*Math.cos(pi),Math.sin(pi),-Math.cos(y)*Math.cos(pi));return {eye:e,aim:e.clone().addScaledVector(q,5),fov:mix(mix(a.fov,b.fov,k),54,.8*Math.sin(PI*k))}}}
  }
  const O=[0,0,0],stations={};for(const [name,s] of Object.entries(STOPS)){const p=paneOf(s);stations[name]={at:O,yaw:0,object:O,objectYaw:0,sheet:{at:s.sheet,yaw:YAW[s.look],width:s.width},shots:{wide:s.wide||p,...(s.eye?{pane:{eye:s.eye,aim:s.aim,fov:s.fov}}:{})},plate:s.bare?[-1.62,1.35,12.86,PI]:plateOf(s)}}
  return {root,parts,scene,update,travel,stations,whole:true,dome:true,door:[0,1.7,Z1],gate:{eye:[0,1.74,12.55],aim:[0,2.15,-4],fov:60},
   env:{sky:{zenith:'#0b1526',middle:'#2b426b',horizon:'#6f83a8',ground:'#0c1018',glow:'#6f8fc4',glowDir:MOON.toArray(),glowSize:.34,stars:.85,bands:.22},fog:{color:'#232c3c',density:.0085},
    sun:{dir:MOON.toArray(),color:'#bccdf0',power:3.0},fill:{dir:[.3,.5,.8],color:'#7f95c4',power:.12},air:{sky:'#a4afc4',ground:'#6a6f7b',power:1.55},spot:{power:0},paper:.72,ibl:.35,
    live:{lamps:[table,own],turn:new T.Quaternion()},exposure:1.45,bloom:.6,threshold:1.05,shadow:{at:[0,0,-1.5],r:16,size:2048},grade:{saturation:.76,contrast:1.05,vignette:.3}}}
 }
 window.JourneyWorlds.library={create};window.LibraryPlan={STOPS,AT,paneOf,plateOf};
})();
