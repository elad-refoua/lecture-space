
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,canvasTexture,mix}=K,PI=Math.PI;
 const BRASS='#c08a45',col=(c,k)=>new T.Color(c).multiplyScalar(k);
 window.ObservatoryFurnish=(root,parts,options)=>{
  const {D,STOPS}=window.ObservatoryPlan,{M,ADD,lit,glow,cut,cyl,lathe,turned,rod,tube,heap}=window.ObservatoryMatter,h=heap();
  {const W=D.well,w=heap();
   w.add('stone',turned([[W.r+.34,0],[W.r+.34,.07],[W.r+.30,.09],[W.r+.12,.09],[W.r+.12,.17],[W.r+.06,.2]],128),'#41546c');
   w.add('lapis',turned([[W.r+.06,.2],[W.r-.02,.26],[W.r-.02,W.h-.16],[W.r+.05,W.h-.1]],128));
   w.add('brass',turned([[W.r+.0,.262],[W.r+.012,.285],[W.r-.0,.308]],128),BRASS);
   w.add('brass',turned([[W.r+.05,W.h-.1],[W.r+.07,W.h-.075],[W.r+.07,W.h-.02],[W.r+.05,W.h],[W.inner+.02,W.h],[W.inner,W.h-.02],[W.inner,W.h-.09]],160),BRASS);
   w.add('stone',turned([[W.inner,W.h-.09],[W.inner,.0]],96),'#1a2c42');w.add('stone',turned([[W.inner,.03],[0,.03]],64),'#0e1a29');
   for(let i=0;i<24;i++){const a=(i+.5)/24*2*PI;w.add('brass',cut(.03,W.h-.44,.018,.005),col(BRASS,.8),[Math.sin(a)*(W.r-.012),.5,Math.cos(a)*(W.r-.012)],[0,a,0])}
   w.into(root);
   const o=new T.Object3D(),m=new T.InstancedMesh(new T.PlaneGeometry(.007,1),new T.MeshBasicMaterial({color:'#1d1206',transparent:true,opacity:.85}),144);
   for(let i=0;i<144;i++){const a=i/144*2*PI,l=i%12===0?.2:i%2===0?.1:.055,rr=W.inner+.06+l/2;o.position.set(Math.sin(a)*rr,W.h+.0025,Math.cos(a)*rr);o.rotation.set(-PI/2,a,0,'YXZ');o.scale.set(i%12===0?1.6:1,l,1);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.name='marks';root.add(m)}
  {const n=window.makeNeedsObject(T);n.root.rotation.x=-PI/2;n.root.position.y=D.model.y;n.root.scale.setScalar(D.model.scale);
   n.root.traverse(o=>{if(o.isMesh){o.receiveShadow=true;for(const m of [].concat(o.material))if(m.isMeshStandardMaterial&&!m.userData.dome){m.userData.dome=true;lit(m,{key:'needs',gloss:.9,rough:.05,keep:.7})}}});
   for(const p of n.parts)p.obj.castShadow=true;
   root.add(n.root);parts.needs={update:n.update,parts:n.parts,root:n.root,layout:window.NEED_LAYOUT};
   const words=options.names?.[options.lang||'he']||[],ltr=(options.lang||'he')!=='he',cw=512,ch=256;
   if(words.length===7){
    const tex=canvasTexture(cw*2,ch*4,c=>{c.textAlign='center';c.textBaseline='middle';c.direction=ltr?'ltr':'rtl';c.fillStyle='#fff';
     words.forEach((w,i)=>{const x=(i%2+.5)*cw,y=((i>>1)+.5)*ch,rows=w.split('\n');let px=i<3?92:i<6?86:80;c.font=`600 ${px}px Heebo, Assistant, "Segoe UI", Arial, sans-serif`;const wide=Math.max(...rows.map(t=>c.measureText(t).width));if(wide>cw-24){px*=(cw-24)/wide;c.font=`600 ${px}px Heebo, Assistant, "Segoe UI", Arial, sans-serif`}
      rows.forEach((t,j)=>c.fillText(t,x,y+(j-(rows.length-1)/2)*px*1.02))})});tex.anisotropy=8;
    const g=[],L=window.NEED_LAYOUT,s=D.model.scale,names=new T.Group();
    words.forEach((w,i)=>{const e=L[i],a=(i===4?38:i===3?142:e.a)*PI/180,far=Math.sin(a)>.2&&e.level<2?1:0,q=[1.96+.12*far,1.03+.05*far,0][e.level]*s,wide=[1.12,.80,.66][e.level]*(1+.28*far),geo=new T.PlaneGeometry(wide,wide/2),uv=geo.attributes.uv;
     for(let k=0;k<4;k++)uv.setXY(k,(i%2+uv.getX(k))/2,1-((i>>1)+1-uv.getY(k))/4);
     const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,color:i===6?'#0b3346':'#cfe9f5',transparent:true,depthWrite:false,opacity:.9,fog:false}));m.position.set(Math.cos(a)*q,D.model.y+(e.d+.03)*s+.10+.13*far,-Math.sin(a)*q);m.rotation.x=-PI/2+.62+.22*far;m.renderOrder=3;names.add(m);g.push(m)});
    names.name='names';root.add(names);parts.names=g}}
  {const t=new T.Group(),b=heap();t.position.set(-6.3,0,1.4);t.rotation.y=-61*PI/180;
   const oak='#7a4d2b';b.add('wood',cut(1.24,.045,.74,.012),oak,[0,.75,0]);b.add('wood',cut(1.08,.085,.58,.008),col(oak,.8),[0,.69,0]);
   for(const x of [-1,1])for(const z of [-1,1])b.add('wood',lathe([[.012,0],[.022,.01],[.017,.06],[.021,.3],[.03,.5],[.022,.53],[.032,.56],[.032,.66]],14),col(oak,.85),[x*.52,0,z*.28]);
   b.add('brass',cut(1.246,.008,.746,.002),BRASS,[0,.725,0]);
   b.add('brass',lathe([[0,.0],[.095,.0],[.098,.012],[.06,.026],[.018,.04],[.011,.08],[.011,.33],[.02,.345],[.0,.36]],26),BRASS,[-.46,.773,-.2]);
   b.add('brass',tube([[-.46,1.10,-.2],[-.45,1.17,-.19],[-.40,1.21,-.16],[-.33,1.195,-.12]],.008,14,8),BRASS);
   b.into(t);
   const shade=new T.Mesh(lathe([[.028,.075],[.05,.07],[.115,.0],[.122,-.012]],30),new T.MeshStandardMaterial({color:'#0d2f66',roughness:.25,side:T.DoubleSide,emissive:'#2458b8',emissiveIntensity:.5}));shade.position.set(-.33,1.12,-.12);t.add(shade);
   const bulb=new T.Mesh(new T.SphereGeometry(.03,14,10),glow('#ffcf8c',5));bulb.position.set(-.33,1.125,-.12);t.add(bulb);
   const body=new T.Mesh(cut(.076,.009,.156,.003),new T.MeshStandardMaterial({color:'#11151b',roughness:.35,metalness:.5}));body.position.set(.12,.777,-.04);body.rotation.y=PI-.12;body.castShadow=true;t.add(body);
   const screen=new T.Mesh(new T.PlaneGeometry(.070,.150),new T.MeshStandardMaterial({color:'#04070c',roughness:.08,emissive:'#7fb8ff',emissiveIntensity:0}));screen.rotation.x=-PI/2;screen.position.y=.0052;body.add(screen);
   root.add(t);
   const c=new T.Group(),k=heap();c.position.set(-6.95,0,1.08);c.rotation.y=(90+61-14)*PI/180-PI/2+PI/2;
   k.add('wood',lathe([[0,.455],[.19,.455],[.205,.445],[.205,.43],[.19,.42],[0,.42]],30),oak);k.add('wood',new T.TorusGeometry(.165,.011,8,30),oak,[0,.24,0],[PI/2,0,0]);
   for(const [x,z] of [[-1,1],[1,1]])k.add('wood',rod([x*.13,.43,z*.13],[x*.18,0,z*.18],.017,10,.012),oak);
   k.add('wood',tube([[-.19,0,-.20],[-.165,.43,-.16],[-.175,.72,-.21],[-.12,.90,-.245],[0,.945,-.255],[.12,.90,-.245],[.175,.72,-.21],[.165,.43,-.16],[.19,0,-.20]],.0155,60,9),oak);
   k.add('wood',tube([[-.10,.45,-.16],[-.10,.66,-.2],[-.05,.80,-.225],[0,.825,-.23],[.05,.80,-.225],[.10,.66,-.2],[.10,.45,-.16]],.011,36,8),oak);
   k.into(c);root.add(c);
   parts.table={group:t,chair:c,phone:body,screen,bulb,shade,lamp:t.localToWorld(V(-.33,1.06,-.12)).toArray()};t.updateMatrixWorld(true);parts.table.lamp=t.localToWorld(V(-.33,1.05,-.12)).toArray()}
  {const at={},one=(name,foot,head,kind)=>{const f=V(...foot),q=V(...head),d=q.clone().sub(f).setY(0).normalize(),m=f.clone().lerp(q,.55);
    if(kind==='wall'){h.add('brass',cyl(.055,.055,.02,20),BRASS,f.toArray(),[PI/2,0,-Math.atan2(d.x,d.z)]);h.add('brass',tube([f,f.clone().addScaledVector(d,.12).setY(f.y+.10),m.clone().setY(Math.max(f.y,q.y)+.19),q.clone().setY(q.y+.07)],.0095,26,8),BRASS)}
    else{h.add('brass',lathe([[0,0],[.14,0],[.14,.014],[.03,.035],[.012,.06]],26),BRASS,[f.x,0,f.z]);h.add('brass',rod([f.x,.03,f.z],[f.x,q.y+.16,f.z],.010,10),BRASS);h.add('brass',tube([[f.x,q.y+.14,f.z],f.clone().addScaledVector(d,.1).setY(q.y+.23),q.clone().setY(q.y+.07)],.0085,18,8),BRASS)}
    const s=new T.Mesh(lathe([[.0,.085],[.024,.08],[.03,.055],[.082,.0],[.086,-.01],[.078,.0]],28),M.brass().clone());s.material.onBeforeCompile=M.brass().onBeforeCompile;s.material.customProgramCacheKey=M.brass().customProgramCacheKey;s.material.vertexColors=false;s.material.color.set(BRASS);s.material.side=T.DoubleSide;s.position.copy(q);s.castShadow=false;root.add(s);
    const b=new T.Mesh(new T.SphereGeometry(.026,12,8),new T.MeshBasicMaterial({color:'#000',fog:false}));b.position.copy(q).setY(q.y+.008);root.add(b);at[name]={bulb:b,shade:s,light:[q.x,q.y-.09,q.z]}};
   const wall=(name,o,y=2.55,aside=0,out=.62)=>{const f=Math.atan2(o[0],o[1])+aside,rr=Math.sqrt(D.R*D.R-(y-D.cy)**2)-.06;one(name,[Math.sin(f)*rr,y,Math.cos(f)*rr],[Math.sin(f)*(rr-out),y-.02,Math.cos(f)*(rr-out)],'wall')};
   wall('hoist',[-6.68,-2.7],2.35,.17,.8);wall('houses',[7.09,-1.25],2.75,0,.95);wall('prism',[4.91,-5.27],2.75,0,.7);wall('bells',[-4.33,-5.75],2.5,-.14,.85);
   one('basin',[1.72,0,4.42],[2.12,1.92,4.0],'foot');
   parts.lamps=at;
   for(const [x,z,y] of [[1.16,10.2,.32]]){h.add('brass',cut(.05,.30,.17,.008),BRASS,[x+.03,y,z]);const g=new T.Mesh(new T.BoxGeometry(.012,.22,.11),glow('#ffb765',3.2));g.position.set(x-.0,y,z);root.add(g);for(const k of [-.03,.03])h.add('brass',cut(.012,.24,.008,.002),BRASS,[x-.008,y,z+k]);parts.wayLamp=[x-.22,y+.02,z]}}
  h.into(root)
 }
})();
