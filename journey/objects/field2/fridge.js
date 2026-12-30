
(() => {
 'use strict';
 window.JourneyObjects.fridge={create(ctx){
  const F=window.JourneyField,{T,V,M,PI,TAU,LIT,PLASTER,STONE,WOOD,grid,block,lathe,rod,tube,place}=F,root=new T.Group();
  const HW=.325,HD=.295,H=1.62,Y0=.105,lens=[-.235,1.262,.560];
  const mat=F.matter({lamp:{at:[lens[0]+.03,lens[1]+.01,lens[2]-.06],color:'#a9d4ff',power:.060}}),b=new F.Press(),door=new F.Press();
  const enamel={color:'#cfc7ae',r:.26},chrome={...M.steel,r:.2};
  const sq=(a,e)=>{const c=Math.cos(a),s=Math.sin(a);return [Math.sign(c)*Math.pow(Math.abs(c),e),Math.sign(s)*Math.pow(Math.abs(s),e)]};
  const shell=(hw,hd,z0,y0,y1,round,nv=26)=>grid(56,nv,(u,q0)=>{const v=q0<.12?q0*.35:q0<.30?.042+(q0-.12)/.18*(1-round/(y1-y0)-.042):1-round/(y1-y0)*Math.cos(Math.min(1,(q0-.30)/.70)*PI/2),y=y0+(y1-y0)*v,d=Math.max(0,1-(y1-y)/round),e=Math.max(0,1-(y-y0)/(round*.35)),k=Math.pow(Math.max(0,1-Math.pow(d,2.6)),1/2.6)*Math.pow(Math.max(0,1-Math.pow(e,3)),1/3)*.98+.02,[x,z]=sq(u*TAU,.36);return [x*hw*(.02+.98*k),y,z0+z*hd*(.02+.98*k)]},true);
  b.add(shell(HW,HD-.05,-.05,Y0,Y0+H,.17,44),null,{...enamel,shade:(x,y,z)=>.80+.2*Math.min(1,(y-Y0)/.3)});
  b.add(block(HW*1.62,.085,.40,.010),place(0,.03,-.05),{color:'#2b2a28',r:.6});for(const x of [-1,1])for(const z of [-.20,.12])b.add(lathe([[0,0],[.026,0],[.026,.010],[.016,.016],[.016,.045],[0,.045]],14),place(x*.22,-.012,z),chrome);
  const DY0=.235,DY1=Y0+H-.030,DZ=.198,DW=HW-.012,pillow=(X,Y)=>Math.pow(Math.max(0,1-Math.pow(Math.abs(X),5)),.42)*Math.pow(Math.max(0,1-Math.pow(Math.abs(Y),11)),.42);
  const round=(X,Y)=>{const top=Math.max(0,(Y-.80)/.20);return X*Math.pow(Math.max(0,1-Math.pow(top,2.7)),1/2.7)*.985+X*.015};
  door.add(grid(44,72,(u,v)=>{const g=t=>{const q=t*2-1;return Math.sign(q)*(1-Math.pow(1-Math.abs(q),2.3))},X=g(u),Y=g(v);return [round(X,Y)*DW,(DY0+DY1)/2+Y*(DY1-DY0)/2,DZ+.082*pillow(X,Y)+.016*(1-X*X)]}),null,enamel);
  door.add(grid(40,2,(u,v)=>{const X=u*2-1;return [X*DW*.985,DY0+.250+(v-.5)*.012,DZ+.0835*pillow(X,-.6)+.0165*(1-X*X)+.0015]}),null,chrome);
  const hx=DW-.075;door.add(tube([[hx,1.010,DZ+.092],[hx,1.018,DZ+.128],[hx+.002,1.060,DZ+.142],[hx+.004,1.200,DZ+.146],[hx+.002,1.330,DZ+.138],[hx,1.372,DZ+.120],[hx,1.380,DZ+.092]],.0125,40,12),null,chrome);door.add(lathe([[0,0],[.024,0],[.026,.004],[.020,.010],[0,.012]],22),place(hx,1.010,DZ+.088,0,PI/2),chrome);door.add(lathe([[0,0],[.024,0],[.026,.004],[.020,.010],[0,.012]],22),place(hx,1.380,DZ+.088,0,PI/2),chrome);
  for(const y of [.36,1.46])b.add(rod(.011,.011,.075,12),place(-DW-.004,y,DZ-.004),chrome);
  b.add(block(HW*1.50,.066,.012,.004),place(0,.135,DZ+.030),{color:'#8f8a7b',r:.5});for(let i=0;i<5;i++)b.add(block(HW*1.30,.0045,.004,.001),place(0,.147+i*.010,DZ+.041),{color:'#24221f',r:.8});
  const c0=[.030,.012,.520],c1=[.128,1.300,.330];b.add(tube([c0,[.079,.656,.420],c1],.0085,20,10),null,{color:'#f1efe8',r:.32});b.add(tube([c0,[.0379,.117,.5045],[.0452,.212,.4905]],.0092,8,10),null,{color:'#b3301f',r:.4});b.add(tube([[.1178,1.165,.350],c1,[.1298,1.324,.3265]],.0125,10,12),null,{color:'#1a1b1d',r:.7});b.add(new T.SphereGeometry(.0125,12,8),place(...c0),{color:'#d9d6cc',r:.5});
  b.add(tube([[.1298,1.322,.326],[.158,1.280,.348],[.168,1.190,.350],[.146,1.170,.346],[.126,1.250,.340],[.1298,1.322,.326]],.0022,30,6),null,{color:'#26272a',r:.9});
  b.add(lathe([[0,0],[.120,0],[.124,.012],[.112,.030],[.030,.040],[0,.040]],36),place(lens[0],.010,lens[2]+.03),{color:'#8f8778',k:STONE,r:.85});b.add(rod(.0135,.0105,1.125,14),place(lens[0],.045,lens[2]+.03),{...M.walnut,along:'y'});
  b.add(lathe([[.0105,0],[.017,.002],[.017,.026],[.0105,.028]],18),place(lens[0],1.142,lens[2]+.03),M.brass);b.add(tube([[lens[0]-.046,1.205,lens[2]+.026],[lens[0]-.040,1.176,lens[2]+.030],[lens[0],1.168,lens[2]+.032],[lens[0]+.040,1.176,lens[2]+.030],[lens[0]+.046,1.205,lens[2]+.026]],.0052,18,8),null,M.brass);
  const slab=window.JourneyLookdev.kit(T).slab,ph=place(lens[0],1.176,lens[2]+.026,-.34),up=(w,h,d,q,e)=>{const g=slab(w,h,d,q,e,6);g.rotateX(PI/2);g.translate(0,d/2,-h/2);return g};
  const put=(g,m,o)=>b.add(g,new T.Matrix4().multiplyMatrices(ph,m),o);put(up(.078,.0095,.160,.012,.0024),place(),{color:'#41464e',m:1,r:.34});put(up(.074,.0010,.156,.011,.0004),place(0,.002,.0050),{color:'#05070a',r:.10});
  put(new T.CircleGeometry(.0030,12),place(0,.148,.0060),{color:'#9fd0ff',k:LIT,e:1.4});put(new T.PlaneGeometry(.060,.0022),place(0,.018,.0060),{color:'#7fb6e8',k:LIT,e:.35});
  put(lathe([[0,.0],[.0070,0],[.0078,.0015],[.0050,.0032],[0,.0032]],18),place(-.022,.138,-.0048,0,-PI/2),{color:'#d9efff',k:LIT,e:2.6});
  const body=b.build(mat,root,{name:'refrigerator'}),leaf=door.build(mat,root,{name:'door'});
  const halo=F.glow('#a9d4ff',.20,[lens[0]+.035,lens[1]+.050,lens[2]-.045],.42);root.add(halo);
  root.add(F.shades([[0,.013,-.02,1.15,1.05,.85],[lens[0],.013,lens[2]+.03,.42,.42,.6,1],[c0[0],.013,c0[2],.10,.10,.6,1]]));
  return {root,parts:{body,door:leaf,hinge:[-DW-.004,0,DZ],halo,mat,lens},footprint:{r:.55,h:1.75},focus:[0,1.0,.1],
   shots:{object:{eye:[-.75,1.52,2.75],aim:[-.02,.98,.05],fov:40},close:{eye:[-.75,1.45,1.55],aim:[-.12,1.12,.2],fov:40}},
   step(){},cue(){},update(dt,t){mat.uniforms.uTime.value=t}}
 }}
})();
