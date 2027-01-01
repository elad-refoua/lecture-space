
window.JourneyStudy.object('pantograph','extended',{footprint:{r:.85,h:1.05},focus:[0,.82,0],shot:{eye:[.45,1.75,1.55],aim:[-.02,.78,.02],fov:36}},(m,g)=>{
 const {T,matter,slab,lathe,rod,batch,box,PI,skin,tube}=m,Y=.78,paper=batch(91);
 paper.add(skin((a,b)=>[(a-.5)*1.5,Y+.004+.035*Math.pow(Math.max(0,Math.abs(a-.5)*2-.9)/.1,2),(.5-b)*.62],40,4,{uv:(a,b)=>[a*1.5,b*.62]}),{color:'#ffffff',tone:0,own:true});paper.done(g,matter('paper',{side:T.DoubleSide}),'sheet');
 const arm=new T.Group();arm.position.set(-.55,Y+.03,-.12);arm.rotation.y=.14;g.add(arm);const br=batch(92),ir=batch(93),L=.86,q=.13,dir=[[Math.cos(q),-Math.sin(q)],[Math.cos(q),Math.sin(q)]],bar=(x,z,l,s,y)=>br.add(slab(l,.007,.02,.0025,1.15),{at:[x+dir[s][0]*l/2,y,z+dir[s][1]*l/2],turn:[0,s?-q:q,0],tone:.05});
 bar(0,0,L,0,.012);bar(0,0,L,1,.021);const k=.58*L,u=dir[0],v=dir[1];bar(k*u[0],k*u[1],.30*L,1,.021);bar(k*v[0],k*v[1],.30*L,0,.012);
 const pin=(x,z,h=.03,r=.0085)=>br.add(lathe([[r,0],[r,h],[r*1.5,h+.002],[r*1.5,h+.006],[r*.7,h+.012],[0,h+.013]],12),{at:[x,.0,z]});pin(0,0,.034,.012);pin(k*u[0],k*u[1]);pin(k*v[0],k*v[1]);pin(k*u[0]+.3*L*v[0],k*u[1]+.3*L*v[1]);
 br.add(lathe([[.05,-.026],[.05,-.018],[.02,-.012],[.012,0]],18),{at:[0,0,0]});for(const s of [0,1]){const e=dir[s];ir.add(lathe([[.0005,-.025],[.004,-.008],[.0065,.0],[.0065,.055],[.009,.06],[.009,.075],[0,.08]],10),{at:[L*e[0]*.985,0,L*e[1]*.985]})}
 br.done(arm,matter('brass'),'pantograph');ir.done(arm,matter('iron'),'points');
 const stamp=new T.Group();stamp.position.set(.42,Y+.006,.12);stamp.rotation.y=-.3;g.add(stamp);const w=batch(94),r=batch(95),c=batch(96);
 r.add(slab(.2,.014,.066,.003,1),{at:[0,.007,0],color:'#7a2a1c',tone:0});c.add(slab(.208,.012,.074,.004,1.1),{at:[0,.02,0]});w.add(slab(.2,.04,.07,.012),{at:[0,.046,0]});w.add(lathe([[.022,.062],[.017,.08],[.014,.10],[.02,.125],[.03,.15],[.031,.17],[.022,.19],[0,.197]],22),{at:[0,0,0]});
 w.done(stamp,matter('walnut'),'stamp');r.done(stamp,matter('plain'),'its face');c.done(stamp,matter('brass'),'its collar');return {arm,stamp}});
