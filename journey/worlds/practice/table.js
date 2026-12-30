
(() => {
 'use strict';
 const {T,V,chance}=window.JourneyKit,yard=()=>window.JourneyParts.practice;
 window.JourneyObjects['clearing-table']={create(){
  const Y=yard(),{bag,box,lathe,tube,rod,colors:{DARK,BRASS}}=Y.lib,t=Y.plan.table,root=new T.Group(),b=bag(),r=chance(31),H=.762;
  b.in([t.x,0,t.z],Math.PI/2,()=>{
   const pile=(x,z,n,yaw,c)=>{let y=H;for(let i=0;i<n;i++){const h=.0022+r()*.010*(i%4===0?1:.2);b.add('soft',box(.215+r()*.012,h,.30+r()*.012,.0008),{at:[x+(r()-.5)*.022,y+h/2,z+(r()-.5)*.022],turn:[0,yaw+(r()-.5)*.16,0],color:c[i%c.length],vary:.04});y+=h+.0006}return y};
   const y1=pile(-.52,-.12,34,.12,['#efe6d3','#e3d6bb','#f4eddf']);pile(-.22,.16,17,-.22,['#f1e8d6','#dfd2ba']);pile(.52,-.18,26,-.08,['#ece2cd','#d8cbb4','#f3ecdd']);pile(.60,.18,9,.35,['#efe6d3','#cfc3b0']);
   for(let i=0;i<7;i++)b.add('soft',box(.21,.0016,.297,.0006),{at:[-.05+r()*.35,H+.002+i*.0022,-.1+r()*.36],turn:[0,(r()-.5)*2,0],color:'#f1e9d9',vary:.05});
   for(const [x,y,z,k] of [[-.50,y1,-.08,1],[-.60,y1,-.19,.85],[.05,H+.018,-.27,1.1]])b.add('wood',lathe([[.026,0],[.027,.022],[.012,.034],[.011,.06],[.021,.078],[.018,.098],[0,.104]],18),{at:[x,y,z],scale:k,color:DARK}).add('soft',box(.052,.012,.032,.002),{at:[x,y+.004,z],scale:k,color:'#7a2e2a'});
   b.in([.12,H+.022,.27],-.1,()=>{b.add('metal',box(.40,.018,.135,.006),{color:'#4c5356'});for(let j=0;j<5;j++)for(let i=0;i<14;i++){if(j===4&&i>3&&i<10)continue;b.add('soft',box(.0245,.009,.0215,.003),{at:[-.182+i*.028,.0125,-.05+j*.0252],color:'#d9d5cc',vary:.03})}b.add('soft',box(.16,.009,.0215,.003),{at:[.0,.0125,.0508],color:'#d9d5cc'})},.05);
   b.add('soft',tube([[.3,H+.02,.2],[.42,H+.02,.02],[.38,H+.02,-.2],[.44,H+.01,-.43],[.45,H-.2,-.46]],.004,18,5),{color:'#3a3f42'});
   b.add('wood',rod([-.33,H+.05,.34],[-.17,H+.05,.29],.0045,.0045,6),{color:'#c98a3a'});
   b.in([-.66,H+.005,.27],.35,()=>b.add('metal',box(.076,.009,.156,.004),{color:'#22272b'}).add('glass',box(.069,.0014,.147,.0005),{at:[0,.0052,0],color:'#0d1116'}))
  });
  root.add(b.done('heap'));
  return {root,parts:Y,footprint:{r:.9,h:1.1},focus:[t.x,.85,t.z],step(){},shots:{object:{eye:[7.6,1.6,-6.2],aim:[11.6,.95,-7.05],fov:46}}}
 }};
 window.JourneyObjects['light-chair']={create(){
  const Y=yard(),{bag,chair,chairLines,tube,rod}=Y.lib,L=Y.plan.live,root=new T.Group(),b=bag();
  const yawTo=(a,c)=>Math.atan2(c[0]-a[0],c[1]-a[1]);
  const twin=yawTo(L.chair,L.opposite);chair(b,[L.chair[0],0,L.chair[1]],twin,'#b17f4b');root.add(b.done('wooden chair'));
  const ink=new T.MeshBasicMaterial({color:new T.Color('#2f86c9').multiplyScalar(1.5)}),halo=new T.MeshBasicMaterial({color:new T.Color('#4aa8ea'),transparent:true,opacity:.17,depthWrite:false,blending:T.AdditiveBlending});
  function drawn(){
   const g=new T.Group(),c=chairLines(),lines=[...c.legs.map(([a,z],i)=>[a,z]),...c.posts,...c.rails,[...c.seat,c.seat[0]],...c.spread],all=[];
   for(const [m,q] of [[ink,.0085],[halo,.026]]){const parts=[];for(const l of lines)if(l.length===5)for(let i=0;i<4;i++)parts.push({geo:rod(l[i],l[i+1],q,q,8)});else parts.push({geo:l.length===2?rod(l[0],l[1],q,q,8):tube(l,q,10,8)});
    const x=window.JourneyKit.merge(parts,m);x.castShadow=x.receiveShadow=false;g.add(x)}
   return g
  }
  const one=drawn(),two=drawn();root.add(one,two);
  const put=(g,at,yaw,size=1)=>{g.visible=!!at;if(at){g.position.set(at[0],0,at[1]);g.rotation.y=yaw;g.scale.setScalar(size)}};
  let shown='';
  function place(how){if(how===shown)return;shown=how;
   if(how==='beside'){put(one,L.beside,twin);put(two,null)}
   else if(how==='two'){put(one,L.opposite,yawTo(L.opposite,L.chair),.86);put(two,L.second,yawTo(L.second,L.chair),.86)}
   else if(how==='small'){put(one,L.opposite,yawTo(L.opposite,L.chair),.72);put(two,null)}
   else{put(one,L.opposite,yawTo(L.opposite,L.chair));put(two,null)}}
  const byId=()=>place({parent:'beside','lia-two':'two'}[Y.now.id]||'opposite');byId();
  return {root,parts:Y,place,footprint:{r:1.2,h:1},focus:[11.4,.6,-1.4],step(){byId()},cue(name){if(name==='wake')byId();if(name==='beside')place('beside')},
   shots:{object:{eye:[8.0,1.5,.3],aim:[11.6,.62,-1.5],fov:50}}}
 }}
})();
