
(() => {
 'use strict';
 const {T,V,merge}=window.JourneyKit,PI=Math.PI,R=.21,TILT=-.62;
 const turned=(prof,n=28)=>new T.LatheGeometry(prof.map(([r,y])=>new T.Vector2(r,y)),n);
 window.JourneyObjects.wheel={create(ctx){
  const parts=window.JourneyParts.garden,root=new T.Group(),inner=new T.Group();root.add(inner);
  const brass=parts.material('metal',{key:'brass'},{roughness:.32,metalness:.62}),wood=parts.material('wood',{key:'rim',albedo:'diffuseColor.rgb*=1.12;gAo=1.;'},{roughness:.42});
  const post=merge([{geo:turned([[0,0],[.13,0],[.13,.012],[.12,.022],[.05,.03],[.034,.05],[.030,.10],[.027,.5],[.026,.92],[.036,.93],[.036,.955],[.026,.965],[.024,1.0],[0,1.005]]),color:'#b4843a'},
   ...[0,1,2,3].map(i=>({geo:new T.CylinderGeometry(.011,.011,.012,8),at:[Math.sin(i*PI/2+.78)*.092,.03,Math.cos(i*PI/2+.78)*.092],color:'#7c5a26'}))],brass);
  const foot=merge([{geo:turned([[0,.0],[.30,.0],[.30,.03],[.285,.042],[0,.042]],36),color:'#bfa782'}],parts.material('stone',{key:'foot'}));foot.position.y=-.02;
  const head=new T.Group();head.position.set(0,1.015,0);head.rotation.x=TILT;
  const hub=new T.Group();head.add(hub);
  const face=q=>{q.rotation.x=PI/2;return q};
  const col=merge([{geo:turned([[0,-.16],[.02,-.16],[.024,-.05],[.05,-.03],[.052,.0],[.046,.014],[0,.02]]),turn:[PI/2,0,0],color:'#b4843a'}],brass);
  const spokes=merge([0,1,2].map(i=>{const a=i*2*PI/3+PI/2+PI;const g=new T.BoxGeometry(R-.045,.026,.009,4,1,1),p=g.attributes.position;for(let k=0;k<p.count;k++){const u=p.getX(k)/(R-.045)+.5;p.setY(k,p.getY(k)*(1.15-.5*Math.sin(u*PI)))}g.translate((R-.045)/2+.04,0,0);g.computeVertexNormals();return {geo:g,turn:[0,0,a],color:'#c3954a'}}),brass);
  const rg=new T.TorusGeometry(R,.0165,12,72),rp=rg.attributes.position;for(let i=0;i<rp.count;i++){const x=rp.getX(i),y=rp.getY(i),z=rp.getZ(i),a=Math.atan2(y,x),q=Math.hypot(x,y)-R,b=1-.055*Math.pow(Math.abs(Math.sin(a*12)),6)*(z<0?1:.2);rp.setXYZ(i,Math.cos(a)*(R+q*b),Math.sin(a)*(R+q*b),z*b)}rg.computeVertexNormals();
  const rim=merge([{geo:rg,color:'#6f4524'}],wood),rivets=merge([0,1,2].map(i=>{const a=i*2*PI/3+PI/2+PI;return {geo:new T.CylinderGeometry(.006,.006,.004,10),at:[Math.cos(a)*(R-.004),Math.sin(a)*(R-.004),.016],turn:[PI/2,0,0],color:'#d9b26a'}}),brass);
  hub.add(col,spokes,rim,rivets);inner.add(foot,post,head);
  inner.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  return {root,hub,footprint:{r:.3,h:1.25},focus:[0,1.0,0],shots:{object:{eye:[.42,1.62,2.1],aim:[-.12,.98,-1.2],fov:46},close:{eye:[.1,1.5,1.0],aim:[0,1.0,0],fov:40}},
   step(){},cue(){},update(){inner.visible=parts.now.id!=='27'}}
 }}
})();
