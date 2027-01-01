
window.JourneyStudy.object('lattice','its-mind',{footprint:{r:.75,h:2.05},focus:[0,1.36,0],shot:{eye:[.55,1.5,2.7],aim:[0,1.38,0],fov:36}},(m,h)=>{
 const g=new m.T.Group();g.position.x=-.12;h.add(g);const {T,matter,slab,lathe,batch,box,copies,PI}=m,Y=.78,S=1.2,c=S/4,t=.024,d=.24,y0=Y+.065,w=batch(81);
 w.add(slab(1.42,.04,.34,.014),{at:[0,Y+.02,0]});for(let i=0;i<=4;i++){const e=i===0||i===4;w.add(slab(e?.036:t,S+.03,d+(e?.02:0),.006),{at:[-S/2+i*c,y0+S/2,0],grain:1});w.add(slab(S+.03,e?.036:t,d+(e?.02:0)-.004,.006),{at:[0,y0+i*c,0],grain:0})}
 w.done(g,matter('walnut'),'lattice');
 const shapes=[[[.0,0],[.045,0],[.05,.012],[.02,.03],[.018,.05],[.05,.075],[.066,.12],[.068,.15],[.062,.15],[.055,.11],[.0,.08]],[[.0,0],[.062,0],[.064,.012],[.052,.03],[.004,.165],[0,.166]],[[.0,0],[.04,0],[.042,.012],[.026,.02],[.044,.04],[.06,.07],[.063,.095],[.055,.125],[.035,.15],[0,.16]],[[.0,0],[.034,0],[.036,.01],[.028,.02],[.052,.06],[.056,.085],[.03,.125],[.024,.145],[.034,.168],[.028,.168],[0,.13]]];
 const tones=['#c9a06a','#8a3a24','#efe7d6','#b9905a'],things=[];for(let k=0;k<4;k++){const b=batch(83+k);b.add(lathe(shapes[k],20),{color:tones[k],tone:0});const list=[];for(let i=0;i<16;i++)if((i*5+(i>>2)*3)%4===k)list.push(i);const x=copies(g,b.geo(),matter(k===2?'paper':'plain'),list.length,'turned '+k);
  list.forEach((i,j)=>{const at=[-S/2+(i%4+.5)*c,y0+(i/4|0)*c+t/2,.01];x.put(j,at,i);things.push({cell:i,kind:k,mesh:x,index:j,at})})}
 const backs=new T.Group(),b=batch(88);for(const i of [1,6,8,11,14])b.add(box(c-t,c-t,.012),{at:[-S/2+(i%4+.5)*c,y0+((i/4|0)+.5)*c,-d/2+.008]});b.done(backs,matter('walnut'),'five backs');backs.visible=false;g.add(backs);
 return {things,backs,closed:[1,6,8,11,14]}});
