
window.JourneyObjects['cheval-glass']={create(){
 const m=window.JourneyHosting.matter(),{T,V,PI,M,batch,sheet,slab,lathe,rod,tube,contact,std}=m,P=window.JourneyHosting.plan,root=new T.Group(),{mix,clamp}=P,A=.37,B=.74,MID=1.27;
 const stand=new T.Group();stand.position.set(-2.3,0,1.2);stand.rotation.y=PI/2-.12;root.add(stand);const w=batch(M.wood,{seed:41}),br=batch(M.brass,{seed:42}),N='#6a4527',N2='#7a5230';
 const post=lathe([[.0,0],[.03,0],[.03,.1],[.021,.14],[.026,.2],[.02,.3],[.022,.9],[.027,1.0],[.02,1.05],[.022,1.5],[.03,1.58],[.018,1.63],[.024,1.68],[.026,1.7],[.014,1.74],[0,1.75]],16);
 for(const s of [-1,1]){w.add(post,{at:[s*(A+.1),.1,0],color:N,grain:1});w.add(slab(.05,.055,.56,.012),{at:[s*(A+.1),.1,0],color:N2});for(const t of [-1,1])w.add(new T.SphereGeometry(.034,12,8),{at:[s*(A+.1),.05,t*.25],color:N});br.add(rod(.012,.06,12),{at:[s*(A+.055),MID,0],turn:[0,0,PI/2],color:'#c79d55'});br.add(new T.SphereGeometry(.02,12,8),{at:[s*(A+.13),MID,0],color:'#c79d55'})}
 w.add(slab(2*A+.18,.045,.035,.008),{at:[0,.17,0],color:N2});
 w.add(slab(.86,.028,.3,.008),{at:[0,.47,.23],color:'#8a6238'});for(const s of [-1,1])w.add(slab(.022,.09,.26,.006),{at:[s*.36,.415,.21],color:N2});w.done(stand,'stand');br.done(stand,'pivots');
 const glass=new T.Group();glass.position.y=MID;stand.add(glass);const f=batch(M.wood,{seed:43}),ring=[];for(let i=0;i<48;i++){const a=i/48*2*PI;ring.push([Math.cos(a)*(A+.018),Math.sin(a)*(B+.018),0])}f.add(tube(ring,.026,96,10,true),{color:N2,own:true,size:6});f.done(glass,'frame');
 const disc=new T.CircleGeometry(1,64);disc.scale(A,B,1);
 const face=new T.Mesh(disc,std({roughness:.05,vertexColors:false,color:'#0a0c0a',envMapIntensity:0},{code:m.PAINT+m.TILES+`
   vec3 seen(vec3 o,vec3 d){vec3 a=(vec3(-3.,0.,-5.)-o)/d,b=(vec3(3.,4.4,9.)-o)/d,e=max(a,b);float t=min(e.x,min(e.y,e.z));vec3 h=o+d*t,n=t==e.x?vec3(-sign(d.x),0.,0.):t==e.y?vec3(0.,-sign(d.y),0.):vec3(0.,0.,-sign(d.z)),c;float s;
    if(n.z<0.){float q=smoothstep(-.02,.02,h.x+.7)*smoothstep(-.02,.02,gap-h.x)*smoothstep(2.77,2.73,h.y);c=paintAt(h,n,s)*lightAt(h,n)*.3183;return mix(c,vec3(3.2,3.,2.5),q);}
    if(n.z>0.){float x=max(-(.225-abs(abs(h.x)-.975)),abs(h.x)-2.7),q=smoothstep(.02,-.02,x)*smoothstep(3.,2.8,h.y);c=paintAt(h,n,s)*lightAt(h,n)*.3183;return mix(c,vec3(.75,.95,.5)*(.7+.5*ns(h.xy*6.)),q);}
    if(n.y>0.)return star(h.xz,vec3(.028,.115,.063),vec3(.48,.23,.045),vec3(.73,.64,.43),.012)*lightAt(h,n)*.3183*.9;
    c=paintAt(h,n,s);if(n.x<0.&&h.y<2.35&&(abs(h.z-6.15)<.55||abs(h.z-1.)<.58||abs(h.z+4.)<.5)){float y=abs(fract(h.y/.075)-.5)*2.;c=vec3(.047,.147,.084)*(.35+.9*y);}
    return c*lightAt(h,n)*.3183;}`,
   mirror:`{vec3 d=reflect(normalize(ownP-cameraPosition),on);float e=length((ownP.y-${MID.toFixed(2)})/${B.toFixed(2)});totalEmissiveRadiance+=seen(ownP+on*.01,d)*vec3(.88,.93,.88);
     // old silver: a few clouds at the rim
     float old=smoothstep(.55,.8,fb(ownP.yz*7.)*.6+.5*e*e);totalEmissiveRadiance*=1.-.45*old;}`}));
 face.position.z=.012;face.name='glass';glass.add(face);const back=batch(M.wood,{seed:44});back.add(disc.clone(),{at:[0,0,-.012],turn:[0,PI,0],color:'#4a3423'});back.done(glass,'back');glass.rotation.x=.03;
 const cloth=batch(M.linen,{seed:45}),lump=(x,z)=>.115*Math.exp(-(((x+.26)/.09)**2+(z/.075)**2))+.045*Math.exp(-(((x-.02)/.15)**2+((z-.01)/.05)**2))+.075*Math.exp(-(((x-.28)/.085)**2+(z/.07)**2));
 cloth.add(sheet((u,v)=>{const x=(u-.5)*.94,z=(v-.5)*.42,ex=Math.max(0,Math.abs(x)-.42),ez=Math.max(0,z-.145),y=lump(x,z)+.006-Math.min(.24,ez*2.9*(1+.12*Math.sin(x*21)))-ex*2.2;return [clamp(x,-.445,.445)+.004*Math.sin(z*40),.49+y,.23+Math.min(z,.158+.012*Math.sin(x*21+1)*Math.min(1,ez*9)),.95]},60,34,'#d9ceb2'),{own:true,size:7,tone:0});const c=cloth.done(stand,'cloth over three things');contact(stand,0,.05,.62,.42);
 return window.JourneyHosting.stand('glass',{root,parts:{stand,glass,cloth:c},footprint:{r:.6,h:2},focus:[-2.3,1.2,1.2],cue(){},step(){},update(){}})
}};
