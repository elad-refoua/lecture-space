
window.JourneyObjects['coat-pegs']={create(){
 const m=window.JourneyHosting.matter(),{T,PI,M,batch,sheet,slab,rod,tube,contact}=m,root=new T.Group(),{mix,clamp,ease}=window.JourneyHosting.plan,WALL=-3;
 function coat(z,tone,line,len,seed,lean){
  const g=new T.Group(),w=batch(M.wool,{seed}),x0=WALL+.125,yT=1.735;
  w.add(sheet((u,v)=>{const a=u*2*PI,ca=Math.cos(a),sa=Math.sin(a),y=v*len;
    const wide=v<.02?.05:v<.115?mix(.055,.19,Math.sin(clamp((v-.02)/.095)*PI/2)):mix(.19,.225,ease((v-.115)/.885)),deep=v<.115?mix(.045,.075,v/.115):mix(.075,.098,v);
    const f=1+.16*Math.sin(a*6+seed+1.2*Math.sin(v*3+seed))*clamp(v*1.5-.25)*.8+.06*Math.sin(a*11+seed*2+v*4)*v,sh=v<.115?0:0;
    return [x0+ca*deep*f+.012*Math.sin(v*5+seed),yT-y-.03*Math.abs(sa)*clamp((v-.02)*12)+sh,z+sa*wide*f+lean*v,.84+.16*Math.cos(a*6+seed)]},56,30,tone),{own:true,size:4,tone:0});
  for(const s of [-1,1])w.add(sheet((u,v)=>{const a=u*2*PI,cap=Math.min(1,v/.1),r=(v<.1?.056*Math.sqrt(Math.max(.0001,1-(1-cap)**2)):mix(.056,.046,(v-.1)/.9))*(1+.06*Math.sin(v*23+seed)*clamp(v*3)),c=Math.sin(v*2.4)*.03;return [x0+.018+Math.cos(a)*r*.85+c*.8,yT-.092-v*.64*len,z+s*(.15+.034*ease(v*4)+.012*Math.sin(v*2.6))+Math.sin(a)*r+lean*v*.6,.92]},16,26,tone),{own:true,size:4,tone:0});
  w.add(sheet((u,v)=>{const a=mix(-.4,PI+.4,u)-PI/2,r=mix(.062,.092,v);return [x0+Math.cos(a)*r*.95+.012,yT-.005-.075*v-.03*Math.abs(Math.sin(a)),z+Math.sin(a)*r*1.15,.8]},18,4,line),{own:true,size:4,tone:0});
  w.done(g,'coat');const b=batch(M.plain,{seed,cast:false});for(let i=0;i<4;i++)b.add(rod(.0125,.006,12),{at:[x0+.108+.012*i*.4,yT-.36-i*.15,z+.035+lean*(.3+i*.15)],turn:[0,0,PI/2],color:'#2b2119'});b.done(g,'buttons');
  const l=batch(M.wool,{seed});l.add(tube([[WALL+.1,yT-.03,z-.02],[WALL+.09,yT+.035,z],[WALL+.1,yT-.03,z+.02]],.004,8,5),{color:line});l.done(g,'loop');root.add(g);return g}
 const coats=[coat(6.372,'#8c7a5c','#66563f',1.02,3,-.012),coat(6.828,'#5f7068','#46554c',1.1,8,.014)];
 const iron=batch(M.iron,{seed:2});iron.add(rod(.012,1.5,8),{at:[WALL+.09,1.84,8.02],turn:[PI/2,0,0],color:'#4a4640'});for(const z of [7.32,8.02,8.72])iron.add(rod(.009,.1,8),{at:[WALL+.045,1.84,z],turn:[0,0,PI/2],color:'#4a4640'});iron.done(root,'long rail');
 const cover=new T.Group(),c=batch(M.linen,{seed:5});c.add(sheet((u,v)=>{const z=mix(7.24,8.8,u),k=clamp(v*8),hang=v<.06?0:(v-.06)/.94,b=.085+.055*(.5+.5*Math.cos((u-.17)*3*2*PI))*ease(hang*2.2)+.022*Math.sin(u*31+2*Math.sin(u*9))*hang;return [WALL+(v<.06?.06+.6*v:b+.02),1.865-hang*(1.22+.03*Math.sin(u*9))-(v<.06?0:.0)-.01*Math.sin(u*40)*k,z+.02*Math.sin(v*4+u*7)*hang,.93]},70,26,'#e2d8bf'),{own:true,size:9,tone:0});c.done(cover,'linen over the long rail');root.add(cover);
 return window.JourneyHosting.stand('pegs',{root,parts:{coats,cover},footprint:{r:.9,h:1.9},focus:[-2.85,1.25,6.6],cue(){},step(){},update(){}})
}};
