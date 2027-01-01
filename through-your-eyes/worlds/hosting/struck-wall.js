
window.JourneyObjects['struck-wall']={create(){
 const m=window.JourneyHosting.matter(),{T,V,PI,chance,M,batch,sheet,slab,rod,tube,contact}=m,{mix,clamp}=window.JourneyHosting.plan,root=new T.Group(),Z=-12.85;
 const w=batch(M.wood,{seed:51}),l=batch(M.linen,{seed:52});for(const x of [-4.55,-.95]){w.add(rod(.03,2.12,9,.024),{at:[x,1.06,Z],color:'#8c7757',grain:1});contact(root,x,Z,.12)}
 const line=t=>[mix(-4.55,-.95,t),2.06-.09*Math.sin(t*PI),Z];w.add(tube([0,.25,.5,.75,1].map(line),.006,24,5),{color:'#b9a983'});for(const x of [-4.0,-3.05,-2.1])w.add(slab(.018,.085,.022,.004),{at:[x,1.99,Z+.012],color:'#b08c5c'});w.done(root,'line');
 l.add(sheet((u,v)=>{const x=mix(-4.12,-1.98,u),t=(x+4.55)/3.6,y=2.06-.09*Math.sin(t*PI)-.02*Math.abs(Math.sin(u*PI*2))*(1-v),fold=.055*Math.sin(u*2*PI*3.2+.8*Math.sin(v*2.5))*(.25+.75*v)+.02*Math.sin(u*37+v*3)*v;return [x+.015*Math.sin(v*3+u*5),y-v*1.62-.02*Math.sin(u*11)*v,Z+fold,.93+.07*Math.cos(u*2*PI*3.2)]},72,24,'#efe7d3'),{own:true,size:13,tone:0});const linen=l.done(root,'sheet on the line');
 const ball=new T.Group(),R=.12,g=new T.IcosahedronGeometry(R,4),p=g.attributes.position,q=V();for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);const n=1+.045*Math.sin(q.x*50+q.y*31)+.035*Math.sin(q.z*57-q.x*23);q.multiplyScalar(n);p.setXYZ(i,q.x,q.y,q.z)}g.computeVertexNormals();
 const b=batch(M.wool,{seed:53}),r=chance(4);b.add(g,{color:'#8b8a83',tone:0});for(let i=0;i<9;i++){const a=r()*3.14,c=r()*3.14,e=new T.Euler(a,c,r()*3);b.add(new T.TorusGeometry(R*1.02,.0052,5,40),{turn:[e.x,e.y,e.z],color:i%3?'#b7a582':'#6d675c'})}b.done(ball,'ball');ball.position.set(-1.72,R+.004,-13.83);root.add(ball);contact(root,-1.72,-13.8,.17,.15);
 return window.JourneyHosting.stand('wall',{root,parts:{linen,ball},footprint:{r:1.6,h:2.1},focus:[-2.4,1.1,-13.4],cue(){},step(){},update(){}})
}};
