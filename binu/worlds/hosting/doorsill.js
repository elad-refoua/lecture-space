
window.JourneyObjects.doorsill={create(){
 const m=window.JourneyHosting.matter(),{T,V,PI,M,batch,slab,lathe,rod,contact}=m,root=new T.Group();
 const chest=new T.Group(),w=batch(M.wood,{seed:31}),i=batch(M.iron,{seed:32}),W=1.22,D=.56,B='#8b6a44',C='#9a774d';
 for(const s of [-1,1]){for(let k=0;k<3;k++){w.add(slab(W,.142,.026,.006),{at:[0,.125+k*.146,s*(D/2-.013)],color:k%2?B:C,grain:0});w.add(slab(.026,.142,D-.05,.006),{at:[s*(W/2-.02),.125+k*.146,0],color:C,grain:2})}for(const t of [-1,1])w.add(slab(.075,.5,.034,.008),{at:[s*(W/2-.045),.25,t*(D/2+.006)],color:'#76583a',grain:1})}
 for(let k=0;k<4;k++){const a=(k-1.5)*.2;w.add(slab(W+.05,.03,.152,.008),{at:[0,.527+.035*Math.cos(a*2.2),(k-1.5)*.148],turn:[a*.62,0,0],color:k%2?C:'#a27e52',grain:0})}
 for(const x of [-.36,.36]){i.add(slab(.055,.5,.008,.003),{at:[x,.27,-D/2-.006],color:'#5c5145'});i.add(slab(.055,.5,.008,.003),{at:[x,.27,D/2+.006],color:'#5c5145'});for(let k=0;k<4;k++){const a=(k-1.5)*.2;i.add(slab(.055,.008,.155,.003),{at:[x,.546+.035*Math.cos(a*2.2),(k-1.5)*.148],turn:[a*.62,0,0],color:'#5c5145'})}for(const y of [.1,.27,.44])i.add(new T.SphereGeometry(.011,8,6),{at:[x,y,-D/2-.011],color:'#7a6c5b'})}
 i.add(slab(.13,.15,.01,.004),{at:[0,.42,-D/2-.006],color:'#5c5145'});for(const s of [-1,1])i.add(new T.TorusGeometry(.055,.009,6,16,PI),{at:[s*(W/2+.012),.3,0],turn:[PI,PI/2,0],color:'#5c5145'});
 w.done(chest,'chest');i.done(chest,'bands');chest.position.set(.14,0,8.46);chest.rotation.y=-.13;root.add(chest);contact(chest,0,0,.86,.5);
 const line=new T.CatmullRomCurve3([[-.2,.055,11.6],[-.34,.052,10.1],[-.455,.052,9.3],[-.49,.05,8.86],[-.62,.018,8.1],[-.86,.017,7.2],[-1.05,.017,6.62],[-1.0,.017,6.3],[-.8,.017,6.18]].map(p=>V(...p)),false,'centripetal'),N=260,cord=new T.Group();
 const strand=(phase,c,seed)=>{const pts=[];for(let k=0;k<=N;k++){const t=k/N,p=line.getPointAt(t),d=line.getTangentAt(t),side=V(-d.z,0,d.x).normalize(),up=V().crossVectors(side,d).normalize(),a=k*.62+phase;pts.push(p.addScaledVector(side,Math.cos(a)*.0085).addScaledVector(up,Math.sin(a)*.0085))}const b=batch(M.wool,{seed,uv:3});b.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),N*2,.0098,6),{color:c,own:true,size:20,tone:0});return b.done(cord,'strand')};
 strand(0,'#e09a3c',33);strand(PI,'#2f86c9',34);root.add(cord);
 return window.JourneyHosting.stand('sill',{root,parts:{chest,cord,line},footprint:{r:.8,h:.6},focus:[0,1.1,8.8],cue(){},step(){},update(){}})
}};
