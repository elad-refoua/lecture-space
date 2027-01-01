
(() => {
 'use strict';
 const S=window.JourneyStudy=window.JourneyStudy||{};
 S.outside=(m,root,P)=>{
  const {K,T,V,PI,chance,color,U,slab,box,lathe,rod,skin,batch,copies}=m,{HALL:H,ROOM:R,DOOR,END}=P,g=new T.Group();g.name='outside';root.add(g);
  const ease=K.ease,span=K.span,n2=(x,z)=>Math.sin(x*.13+1.3)*Math.cos(z*.11+.4)+.5*Math.sin(x*.29+z*.17)+.25*Math.sin(x*.61-z*.53+2),X=H.x+.72,zf=H.z0+.7,TOPY=6.7,SUN=V(...P.SUN).normalize();
  const height=(x,z)=>{const dx=Math.max(0,Math.abs(x)-9.6),dz=Math.max(0,z-15.2,-36.9-z),d=Math.hypot(dx,dz);let y=-.55+n2(x,z)*.14*ease((d-6)/9)+ease((d-24)/70)*(7.5+3.6*n2(x*.35+4,z*.35))*.9;
   const field=ease(span(-x,10.2,14))*(1-ease(span(-x,33,40)))*ease(span(-z,13,16.5))*(1-ease(span(-z,25,29)));y=y*(1-field)+(-2)*field;
   const path=Math.exp(-Math.pow(Math.max(0,Math.abs(x)-2.2)/.5,2))*ease(span(z,14.6,15.2))*(1-ease(span(z,17.2,17.5)));return y*(1-path)+(-.03)*path};
  const N=74,Q=130,geo=new T.PlaneGeometry(1,1,N,N),p=geo.attributes.position,warp=q=>Math.sign(q)*(Math.abs(q)*.32+Math.pow(Math.abs(q),2.6)*.68)*Q;
  for(let i=0;i<p.count;i++){const x=warp(p.getX(i)*2),z=-8-warp(p.getY(i)*2);p.setXYZ(i,x,height(x,z),z)}geo.computeVertexNormals();
  const f=x=>{const s=String(+x.toFixed(4));return /[.e]/.test(s)?s:s+'.'},v3=q=>`vec3(${q.toArray().map(f).join()})`;
  const spots=[[-15.5,8.5,1,1],[-21,2.5,.95,0],[-14.6,-5.2,1.05,1],[-25,-8.5,1.15,0],[-33,5,1.2,1],[-39,-30,1.1,0],[-17,-34,1,1],[15.2,10,1.05,1],[19.5,3.6,1.1,0],[15.6,-7.6,.95,1],[22,-14.5,1.1,0],[16.4,-21,1.05,1],[28,-3,1.2,0],[18,-31,1.1,1],[-13.2,18.6,1.0,0],[13.4,19.4,1.1,0],[-12.2,28,1.1,1],[12.8,29.5,1.1,1],[4.5,-47,1.2,1],[-6.4,-44.6,1,0],[-28,20,1.3,0],[30,18,1.3,0],[-47,-8,1.4,0],[43,-22,1.4,0],[-43,14,1.4,1],[-30.6,3,.9,0]];
  const near=spots.filter(q=>Math.hypot(q[0],q[1]+4)<23).slice(0,10).map(([x,z,s,k])=>k?[x,height(x,z)+2.5*s,z,1.5*s]:[x,height(x,z)+2.8*s,z,.62*s]);
  const HEAD=`varying vec3 wP,wN,vC;varying vec2 vU;float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    const vec3 SUN=${v3(SUN)},SC=vec3(3.25,2.30,1.28),SK=vec3(.29,.34,.43);
    vec3 far(vec3 c){float d=length(wP-cameraPosition);vec3 e=normalize(wP-cameraPosition);return mix(c,mix(vec3(.92,.90,.86),vec3(1.95,1.38,.74),pow(max(0.,dot(e,SUN)),3.)),1.-exp(-pow(d*.0078,1.8)));}
    // the shadow of the house on what lies east of it, and of the near trees
    float block(vec3 a,vec3 b){vec3 t0=(a-wP)/SUN,t1=(b-wP)/SUN,lo=min(t0,t1),hi=max(t0,t1);return step(max(max(lo.x,lo.y),max(lo.z,.05)),min(hi.x,min(hi.y,hi.z)));}
    float house(){return max(block(vec3(${f(-X)},-1.,${f(H.z1-.2)}),vec3(${f(X)},${f(TOPY)},${f(zf-.02)})),block(vec3(-7.4,-1.,${f(R.z1-.5)}),vec3(7.4,5.1,${f(H.z1)})));}
    vec3 light(vec3 n,float vis){return SC*max(0.,dot(n,SUN))*vis+SK*(.62+.38*n.y)+vec3(.17,.11,.055)*(1.-.6*n.y);}`;
  const make=(body,extra={})=>new T.ShaderMaterial({uniforms:U,...extra,vertexShader:`attribute vec3 tint;varying vec3 wP,wN,vC;varying vec2 vU;void main(){vec4 p=vec4(position,1.);vec3 n=normal;vC=tint;vU=uv;
    #ifdef USE_INSTANCING
     p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
     #ifdef USE_INSTANCING_COLOR
      vC*=instanceColor;
     #endif
    #endif
    p=modelMatrix*p;wP=p.xyz;wN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*p;}`,
   fragmentShader:HEAD+`void main(){vec3 n=normalize(wN),c;${body}gl_FragColor=vec4(far(c),1.);}`});
  geo.setAttribute('tint',new T.BufferAttribute(new Float32Array(p.count*3).fill(1),3));
  const inside=`vec2 d9=max(abs(wP.xz-vec2(0.,-10.7))-vec2(9.3,25.9),0.);float wall9=exp(-length(d9)*1.1);`;
  const land=make(`float a=ns(wP.xz*.45),b=ns(wP.xz*2.6),k=ns(wP.xz*11.),vis=1.-house();${inside}
    {vec4 q[${near.length}];${near.map((q,i)=>`q[${i}]=vec4(${q.map(f).join()});`).join('')}if(length(wP.xz)<60.)for(int i=0;i<${near.length};i++){vec3 r=q[i].xyz-wP;float t=dot(r,SUN);if(t>0.){vec3 u=r-SUN*t;u.y*=.62;vis*=1.-.72*smoothstep(q[i].w*1.05,q[i].w*.55,length(u)+.5*(b-.5)*q[i].w);}}}
    // winter grass between limestone, and the paved yard before the house
    vec3 al=mix(vec3(.17,.165,.07),vec3(.36,.29,.15),a*.6+b*.4)*(.8+.35*k);float rk=smoothstep(.60,.68,ns(wP.xz*.8+9.)*.7+b*.3)*step(1.,length(d9));al=mix(al,vec3(.56,.50,.40)*(.8+.3*k),rk);
    float yard=smoothstep(11.6,11.2,abs(wP.x)+.4*a)*smoothstep(14.6,14.9,wP.z)*smoothstep(38.,35.,wP.z+2.*a),way=smoothstep(1.9,1.8,abs(wP.x));vec2 sz=mix(vec2(.62,.62),vec2(1.0,.6),way);float rw=floor(wP.z/sz.y);vec2 s=vec2(wP.x/sz.x+h2(vec2(rw,3.)),wP.z/sz.y),fr=abs(fract(s)-.5);float px=max(fwidth(s.x),fwidth(s.y)),j=smoothstep(.455-px*.5,.485+px*.5,max(fr.x,fr.y))*clamp(.06/px,0.,1.);
    vec3 st=mix(vec3(.50,.415,.30),vec3(.70,.60,.45),h2(floor(s)+7.))*(.88+.2*b);st=mix(st,st*vec3(.42,.42,.34),j*.85);al=mix(al,st,yard);n=normalize(mix(n,vec3(0.,1.,0.),yard));n=normalize(n+vec3(b-.5,0.,k-.5)*.35*(1.-yard));
    // what is left of the snow: a thin crust in the shade of the house and in the low field
    float low=smoothstep(-12.,-15.,wP.x)*smoothstep(-15.,-18.,wP.z)*smoothstep(-28.,-25.,wP.z)*smoothstep(-38.,-32.,wP.x),sn=smoothstep(.77,.84,a*.55+b*.35+.10*k+.13*(1.-vis)*step(wP.x,30.)*step(8.,wP.x)+.12*low);al=mix(al,vec3(.95,.90,.84),sn*(1.-yard*.8)*max(low,step(9.,wP.x)*(1.-vis)));
    c=al*light(n,vis)*(1.-.45*wall9);`);
  const ground=new T.Mesh(geo,land);ground.name='ground';ground.renderOrder=2;g.add(ground);
  const leaf=make(`vec3 e=normalize(cameraPosition-wP);float r=ns(wP.xy*7.+wP.z*5.),q=ns(wP.zy*15.+wP.x*9.);if(vC.g>vC.r&&r*.6+q*.4<.52*smoothstep(.62,.05,abs(dot(n,e))))discard;n=normalize(n+vec3(r-.5,q-.5,r-q)*1.3);c=vC*(.55+.75*q)*light(n,1.)*(1.+.5*max(0.,dot(-e,SUN)));`,{side:T.DoubleSide});
  {const c=batch(5),r=chance(31);c.add(rod(.10,.7,6),{at:[0,.25,0],color:'#4a3626',tone:0});c.add(skin((a,b)=>{const q=a*2*PI,w=.62*Math.pow(Math.sin(Math.min(1,b*1.02+.045)*PI),.62)*(1-.42*b)*(1+.14*Math.sin(q*3+b*9)+.10*Math.sin(q*5-b*17));return [Math.cos(q)*w,.35+b*5.4,-Math.sin(q)*w]},11,10),{color:'#33472a',tone:0});
   const o=batch(6);const tr=[[0,-.2,0],[.10,.5,.04],[.02,1.0,-.03],[.16,1.5,.05]];o.add(m.tube(tr,.13,6,6),{color:'#5a4a3a',tone:0});o.add(m.tube([[.05,.95,0],[-.35,1.45,.1],[-.6,1.9,.05]],.07,4,5),{color:'#5a4a3a',tone:0});
   for(const [x,y,z,s] of [[.2,2.5,.1,1.05],[-.75,2.25,.15,.85],[.85,2.2,-.35,.8],[.0,2.2,.85,.75],[-.1,2.95,-.5,.75]]){const b=new T.IcosahedronGeometry(1,1),q=b.attributes.position;for(let i=0;i<q.count;i++){const k=1+.16*Math.sin(q.getX(i)*5+x*7)*Math.cos(q.getZ(i)*4+y);q.setXYZ(i,q.getX(i)*k,q.getY(i)*k*.72,q.getZ(i)*k)}b.computeVertexNormals();o.add(b,{at:[x,y,z],scale:s,color:'#5d6a45',tone:.1})}
   [c,o].forEach((b,k)=>{const mine=spots.filter(q=>q[3]===k),x=copies(g,b.geo(),leaf,mine.length,k?'olives':'cypresses');x.renderOrder=1;mine.forEach(([a,z,s],j)=>x.put(j,[a,height(a,z)-.05,z],a*3+z,k?s*1.05:[s,s*(1+.12*Math.sin(a)),s]))})}
  const field=make(`vec2 q=abs(n.x)>.6?wP.zy:abs(n.y)>.6?wP.xz:wP.xy;q=q/vec2(.34,.2);q.x+=h2(vec2(floor(q.y),1.))*3.;vec2 e=abs(fract(q)-.5);float j=smoothstep(.36,.5,max(e.x,e.y));c=vC*mix(vec3(.46,.39,.29),vec3(.68,.59,.45),h2(floor(q)))*(1.-.6*j)*light(n,1.-.85*house());`);
  const fb=batch(61),line=(x0,z0,x1,z1,h=.62)=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.round(l/3),yaw=-Math.atan2(z1-z0,x1-x0);for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.5)/n,z=z0+(z1-z0)*(i+.5)/n;fb.add(box(l/n+.05,h+.5,.42),{at:[x,height(x,z)+h/2-.25+.03*Math.sin(i*4),z],turn:[0,yaw,0],tone:.12})}};
  line(18.5,17,18.5,-34);line(-13.4,12,-13.4,-13);line(-11.6,17,-11.6,36,.5);line(11.6,17,11.6,36,.5);line(-60,-3,-22,16,.7);line(-52,-26,-41,-6,.7);line(26,10,48,-12,.7);const fence=fb.done(g,field,'terrace walls');
  {const r=chance(77),q=box(1,1,1);q.setAttribute('tint',new T.Float32BufferAttribute(new Float32Array(72).fill(1),3));const L=[];for(let i=0;i<54;i++){const a=(i<30?PI*(.62+.80*r()):r()*2*PI),d=58+r()*50,x=Math.sin(a)*-d*(i<30?-1:1)*-1,z=-8+Math.cos(a)*d;const X9=i<30?-Math.abs(x):x;if(Math.abs(X9)<16&&z>0)continue;L.push([X9,z,3.5+r()*5,3+r()*3.6,3.5+r()*4,r()*.6-.3])}
   const town=make(`float up=step(.6,n.y);vec2 q=abs(n.x)>.6?wP.zy:wP.xy;q/=vec2(1.7,1.75);vec2 e=fract(q);float w=step(.32,e.x)*step(e.x,.62)*step(.30,e.y)*step(e.y,.74)*(1.-up)*step(.28,h2(floor(q)+floor(vC.b*90.)));c=vC*vec3(.74,.62,.45)*light(n,1.);c=mix(c,h2(floor(q)*1.7)>.72?vec3(2.3,1.35,.5):c*.3,w);`),x=copies(g,q,town,L.length,'town');L.forEach(([a,z,w,h,d,y],i)=>{x.put(i,[a,height(a,z)+h/2-.6,z],y,[w,h,d]);x.setColorAt(i,new T.Color().setRGB(.9+.2*((i*7%5)/5),.92+.12*((i*3%5)/5),.9+.1*((i*11%9)/9)))})}
  const topOf=(w,d)=>{const r=(w.half**2+(w.top-w.rect)**2)/2/(w.top-w.rect);return w.rect+Math.sqrt(Math.max(0,r*r-d*d))-(r-(w.top-w.rect))},out=batch(62);
  const hole=(w,c)=>{const q=new T.Path();q.moveTo(c-w.half,w.sill??-.6);q.lineTo(c-w.half,w.rect);for(let i=1;i<=8;i++){const d=-w.half+2*w.half*i/8;q.lineTo(c+d,topOf(w,d))}q.lineTo(c+w.half,w.sill??-.6);q.closePath();return q};
  const face=(shape,place,n)=>{const q=new T.ShapeGeometry(shape,1),a=q.attributes.position;for(let i=0;i<a.count;i++)a.setXYZ(i,...place(a.getX(i),a.getY(i)));const nn=q.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,...n);const I=q.index,A=V().fromBufferAttribute(a,I.getX(0)),B=V().fromBufferAttribute(a,I.getX(1)),C=V().fromBufferAttribute(a,I.getX(2));if(B.sub(A).cross(C.sub(A)).dot(V(...n))<0)for(let i=0;i<I.count;i+=3){const t=I.getX(i);I.setX(i,I.getX(i+1));I.setX(i+1,t)}out.add(q,{tone:0})};
  const poly=pts=>{const s=new T.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();return s},FW={half:.72,sill:1.1,rect:3.1,top:3.78},fronts=[-6.4,-3.85,3.85,6.4],RT=5.1,XR=R.x+R.glass+.01;
  {const s=poly([[-X,-.8],[X,-.8],[X,TOPY],[-X,TOPY]]);s.holes.push(hole({...DOOR,sill:-.02},0));for(const c of fronts)s.holes.push(hole(FW,c));face(s,(u,v)=>[u,v,zf],[0,0,1])}face(poly([[-X,3],[X,3],[X,TOPY],[-X,TOPY]]),(u,v)=>[u,v,H.z1-.2],[0,0,-1]);
  for(const s of [-1,1]){const a=poly([[H.z1-.2,-1],[zf,-1],[zf,TOPY],[H.z1-.2,TOPY]]);for(let i=0;i<H.bays;i++)a.holes.push(hole(H.win,H.first-i*H.pitch));face(a,(u,v)=>[s*(H.x+H.glass+.01),v,u],[s,0,0]);
   const b=poly([[R.z1-.52,-2.4],[H.z1,-2.4],[H.z1,RT],[R.z1-.52,RT]]);for(let i=0;i<R.bays;i++)b.holes.push(hole(R.win,R.first-i*R.pitch));face(b,(u,v)=>[s*XR,v,u],[s,0,0])}
  {const s=poly([[-XR,-2.4],[XR,-2.4],[XR,RT],[-XR,RT]]);s.holes.push(hole(END,0));face(s,(u,v)=>[u,v,R.z1-.51],[0,0,-1])}
  const ashlar=`vec2 q=abs(n.x)>.6?wP.zy:wP.xy;vec3 tu=abs(n.x)>.6?vec3(0.,0.,1.):vec3(1.,0.,0.);float rw=floor(q.y/.31);vec2 s=vec2(q.x/.58+h2(vec2(rw,5.))*1.7,q.y/.31),id=floor(s),fr=fract(s)-.5;float px=max(fwidth(s.x),fwidth(s.y)),fd=clamp(.10/px,0.,1.);vec2 ed=smoothstep(.36,.5,abs(fr))*sign(fr);
    float t=h2(id),b=ns(q*9.+id*3.);vec3 al=mix(vec3(.60,.485,.335),vec3(.80,.69,.52),t)*(.86+.24*b);al=mix(al,al*vec3(1.05,.86,.72),step(.86,h2(id+9.))*.6);n=normalize(n+(tu*ed.x+vec3(0.,ed.y,0.))*.55*fd+(tu*(b-.5)+vec3(0.,ns(q*13.)-.5,0.))*.30);al*=1.-.42*fd*smoothstep(.44,.5,max(abs(fr.x),abs(fr.y)));`;
  const stoneOut=make(`${ashlar}c=vC*al*light(n,1.)*(.80+.20*smoothstep(-.6,1.4,wP.y));`);out.done(g,stoneOut,'outer walls');
  const roof=batch(63),fr=batch(67),gl=batch(66),dk=batch(64),lm=batch(65);
  for(const [x,y,z0,z1] of [[X,TOPY,zf,H.z1-.2],[XR,RT,H.z1-.2,R.z1-.51]]){const L=z0-z1,zc=(z0+z1)/2;for(const s of [-1,1]){fr.add(slab(.42,.14,L+.24,.02,1.05),{at:[s*(x-.10),y+.03,zc],tone:.05});fr.add(slab(.14,.16,L+.1,.03,1.05),{at:[s*(x+.03),y-.72,zc],tone:.05})}for(const z of z1<-30?[z1]:[z0,z1]){fr.add(slab(2*x+.24,.14,.42,.02,1.05),{at:[0,y+.03,z+(z===z0?-.10:.10)],tone:.05});fr.add(slab(2*x+.1,.16,.14,.03,1.05),{at:[0,y-.72,z+(z===z0?.03:-.03)],tone:.05})}
   roof.add(box(2*x-.3,.1,L-.3),{at:[0,y-.55,zc],tone:0,color:'#d9cdb8'})}
  const frame=(w,c,z,t,sill)=>{for(const s of [-1,1])for(let i=0;i<Math.round((w.rect-(w.sill??0))/.38);i++){const n=Math.round((w.rect-(w.sill??0))/.38),h=(w.rect-(w.sill??0))/n,k=i%2?t:t*1.45;fr.add(slab(k,h-.012,.12,.012,1.05),{at:[c+s*(w.half+k/2),(w.sill??0)+h*(i+.5),z],tone:.14})}
   for(let i=0;i<9;i++){const a=-1+2*(i+.5)/9,x=a*(w.half+t*.45),y=topOf(w,Math.min(w.half,Math.abs(a)*w.half))+t*.55,sl=Math.atan2(topOf(w,(a+.05)*w.half*.99)-topOf(w,(a-.05)*w.half*.99),.1*w.half);fr.add(slab((2*w.half+t)/9*1.03/Math.cos(sl),t*(i===4?1.45:1.12),.13,.012,1.05),{at:[c+x,y+(i===4?.05:0),z],turn:[0,0,sl],tone:.14})}if(sill)fr.add(slab(2*w.half+.5,.12,.26,.02,1.05),{at:[c,w.sill-.06,z+.04],tone:.05})};
  frame({...DOOR,sill:-.02},0,zf+.02,.30);for(const c of fronts)frame(FW,c,zf+.02,.20,true);
  for(const c of fronts){const z=zf-.22;gl.add(new T.PlaneGeometry(1.5,2.75),{at:[c,2.45,z],tone:0,own:true});for(const x of [-.70,-.24,.24,.70])dk.add(box(.045,topOf(FW,Math.min(.68,Math.abs(x)))-FW.sill,.05),{at:[c+x,(topOf(FW,Math.min(.68,Math.abs(x)))+FW.sill)/2,z+.05],color:'#8a6544'});for(let i=0;i<=4;i++)dk.add(box(1.44,.04,.05),{at:[c,FW.sill+.03+i*.5,z+.05],color:'#8a6544'});for(const s of [-1,1])fr.add(box(.24,2.1,.02),{at:[c+s*.72,2.1,zf-.12],turn:[0,PI/2,0],tone:0,color:'#b9a78a'});fr.add(box(1.44,.02,.24),{at:[c,FW.sill,zf-.12],tone:0})}
  for(const s of [-1,1]){dk.add(slab(1.04,2.3,.055,.012),{at:[s*(DOOR.half+.30+.56),1.15,zf+.13],grain:1,color:'#b98a5e'});for(const y of [.56,1.62])dk.add(slab(.76,.80,.075,.02),{at:[s*(DOOR.half+.86),y,zf+.13],grain:1,color:'#c89a6c'});dk.add(rod(.012,.16,6),{at:[s*(DOOR.half+.86-.40*s*s),1.05,zf+.18],color:'#5a4a30'})}
  dk.add(slab(2.2,.09,.09,.012),{at:[0,DOOR.rect,zf-.3],color:'#a87c54'});for(const x of [-.62,0,.62])dk.add(box(.045,topOf(DOOR,Math.abs(x))-DOOR.rect,.045),{at:[x,(topOf(DOOR,Math.abs(x))+DOOR.rect)/2,zf-.3],color:'#a87c54'});
  dk.add(slab(.028,.15,.022,.005),{at:[DOOR.half-.03,1.72,zf-.16],turn:[0,0,.32],color:'#cdbb96'});
  for(const s of [-1,1]){const x=s*2.72;dk.add(slab(.05,.05,.22,.008),{at:[x,3.02,zf+.11],color:'#4a4038'});dk.add(lathe([[.0,.30],[.02,.28],[.10,.20],[.105,.18],[.02,.18]],6),{at:[x,2.70,zf+.21],color:'#4a4038'});dk.add(lathe([[.0,-.03],[.06,-.02],[.065,.0]],6),{at:[x,2.70,zf+.21],color:'#4a4038'});lm.add(lathe([[.052,0],[.082,.18],[0,.19]],6),{at:[x,2.70,zf+.21],color:new T.Color(3.4,2.1,.85),tone:0})}
  fr.add(slab(4.4,.18,.9,.03,1.05),{at:[0,-.13,zf+2.45],tone:.05});fr.add(slab(5.0,.18,.9,.03,1.05),{at:[0,-.33,zf+2.85],tone:.05});fr.add(slab(2.3,.10,.44,.02,1.05),{at:[-5.1,-.06,zf+.5],tone:.05});for(const s of [-1,1])fr.add(box(.28,.44,.36),{at:[-5.1+s*.8,-.32,zf+.5],tone:.1});
  const plant=batch(68);for(const [x,s] of [[2.75,1],[3.25,.8],[-2.8,.95]]){fr.add(lathe([[.13*s,0],[.17*s,.30*s],[.18*s,.32*s],[.14*s,.32*s]],10),{at:[x,-.5,zf+.42],color:'#c08058',tone:.1});for(const [a,b,c] of [[0,.46,0],[.10,.40,.07],[-.10,.42,-.04]]){const q=new T.IcosahedronGeometry(.16*s,1);plant.add(q,{at:[x+a,-.5+b*s+.04,zf+.42+c],color:'#4c6a35',tone:.2})}for(let i=0;i<7;i++)plant.add(new T.IcosahedronGeometry(.034,0),{at:[x+.15*Math.cos(i*2.4)*s,-.5+.62*s+.05*Math.sin(i*5),zf+.42+.13*Math.sin(i*2.4)+.03],color:'#b8322a',tone:.2})}
  roof.add(new T.CylinderGeometry(.32,.32,1.5,14),{at:[3.2,7.35,2],turn:[0,0,PI/2],color:'#efe9dd',tone:0});roof.add(box(1.9,.07,1.0),{at:[3.2,6.75,2.75],turn:[.7,0,0],color:'#39424a',tone:0});for(const s of [-1,1])roof.add(box(.05,.9,.05),{at:[3.2+s*.6,6.7,2],color:'#8a8478'});roof.add(rod(.13,2.4,10),{at:[6.9,7.1,10.25],color:'#6a6258'});roof.add(lathe([[.22,0],[.2,.05],[0,.16]],10),{at:[6.9,8.36,10.25],color:'#6a6258'});
  const roofs=roof.done(g,make(`c=vC*(.82+.2*ns(wP.xz*2.))*vec3(.80,.74,.64)*light(n,1.);`),'roof'),smooth=fr.done(g,make(`float b=ns(wP.xy*8.+wP.z*5.);c=vC*mix(vec3(.66,.55,.39),vec3(.80,.70,.54),b)*light(normalize(n+vec3(b-.5,0.,b-.5)*.2),1.);`),'smooth stone');
  const under=dk.done(g,make(`c=vC*mix(vec3(.38,.30,.24),vec3(.62,.50,.40),ns(vec2(vU.x*3.,vU.y*34.)))*light(n,1.);`),'outer wood'),panes=gl.done(g,make(`vec2 q=vU;c=mix(vec3(.13,.095,.07),vec3(3.0,1.62,.52),exp(-5.5*length((q-vec2(.5,.66))*vec2(.75,1.15))))*(.85+.3*ns(wP.xy*3.));`),'lit panes'),lights=lm.done(g,make(`c=vC;`),'lanterns'),pots=plant.done(g,leaf,'geranium');
  const skinOut=[roofs,smooth,under,panes,lights,pots,...g.children.filter(o=>o.name==='outer walls')];for(const o of skinOut)o.renderOrder=0;
  return {root:g,ground,height,roofs,under,fence,skin:skinOut}};
})();
