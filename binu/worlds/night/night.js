
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,mix,damp,ease,clamp}=K,P=window.NightPlan;
 const CLOSED={door:1,hall:0,sofa:0,shelf:0,cords:0};
 const AT={'first-place-2025':{door:0},'first-place':{door:0},'not-zero':{shelf:1,cords:1},'one-night':{sofa:1},'who-listens':{hall:1},'life-behind':{}};
 const THERE={bell:'first-place',cords:'not-zero',chair:'one-night',corridor:'who-listens',window:'life-behind'};
 window.JourneyWorlds.night={create(ctx){
  const root=new T.Group(),house=window.NightHouse(T,K),data=window.NIGHT_LIGHT,M=window.NightMatter.make(house,data,P),Z=house.zones,u=M.uniforms;
  const add=(geo,mat,on=root)=>{const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=false;on.add(m);return m},own=(name,zone,o={})=>{const g=Z[name].geo;g.setAttribute('lit',M.set(name));if(o.two)g.setAttribute('lit2',M.set(name+'2'));g.computeBoundingSphere();return add(g,M.matter(zone,o))};
  const flat=(name,zone)=>add(Z[name].flat,M.matter(zone,{flat:true}));
  const turnOf=(m,k)=>{m.renderOrder=k;return m};
  turnOf(flat('room',0),1);const stairs=[turnOf(flat('hall',1),2)];turnOf(flat('front',2),0);turnOf(flat('opp',2),3);
  const room=own('room',0,{sides:true}),sofa=own('sofa',0),cords=[0,1,2,3].map(i=>own('cord'+i,0)),bundle=own('bundle',0),hall=own('hall',1),front=own('front',2,{sides:true}),bells=own('bells',2);turnOf(own('opp',2),3);turnOf(own('far',2),4);turnOf(room,1);turnOf(sofa,1);stairs.push(turnOf(hall,2));
  const leaf=own('leaf',2,{two:true}),inner=own('hallLeaf',0,{two:true});
  const shine=(geo,color,power,at)=>{const m=add(geo,new T.MeshBasicMaterial({color:K.color(color).multiplyScalar(power)}));if(at)m.position.set(...at);return m};
  const lamps=[...P.lampStreet.map(p=>shine(new T.SphereGeometry(.13,20,14),'#ffb066',9,p)),shine(new T.SphereGeometry(.058,18,12),'#ffb871',7,P.lampDoor),shine(new T.SphereGeometry(.042,18,14),'#ffc78c',7,P.lampHall)];
  const shine_hall=lamps[3],home=new T.Matrix4();
  const face=`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const screen=(m4,power)=>{const m=add(new T.PlaneGeometry(.066,.143),new T.ShaderMaterial({uniforms:{on:{value:0}},vertexShader:face,fragmentShader:`varying vec2 q;uniform float on;
    float r(vec2 p,vec2 c,vec2 h,float e){vec2 d=abs(p-c)-h+e;return smoothstep(.012,-.012,length(max(d,0.))-e);}
    void main(){vec2 p=q*vec2(1.,2.17);float edge=r(p,vec2(.5,1.085),vec2(.5,1.085),.12);vec3 c=vec3(.30,.46,.66);c=mix(c,vec3(.95,1.05,1.15),r(p,vec2(.40,1.66),vec2(.32,.17),.07));c=mix(c,vec3(.50,.72,.98),r(p,vec2(.64,1.27),vec2(.27,.09),.07));c=mix(c,vec3(.95,1.05,1.15),r(p,vec2(.42,.78),vec2(.34,.27),.07));c=mix(c,vec3(.62,.78,.95),r(p,vec2(.5,.2),vec2(.42,.07),.07));
     gl_FragColor=vec4(mix(vec3(.006),c*${power.toFixed(2)},on)*edge,1.);}`}));m.matrixAutoUpdate=false;m.matrix.copy(m4);return m};
  const phones={sofa:screen(P.phoneSofaM,1.9),shelf:screen(P.phoneShelfM,1.9)};
  const wy=1.05+.7,awake=P.opp.windows.map((x,i)=>{const lit=P.opp.glow.includes(x),m=add(new T.PlaneGeometry(1.1,1.36),new T.ShaderMaterial({uniforms:{on:{value:lit?1:0},at:{value:[[.3,.3],[.62,.36],[.5,.3],[.4,.26]][i]},seed:{value:i*3.7},warm:{value:0}},vertexShader:face,fragmentShader:`varying vec2 q;uniform float on,seed,warm;uniform vec2 at;
    void main(){float x=q.x*5.8+seed,f=.5+.5*sin(x*6.283+sin(q.y*2.6+seed)*.5)*.62+.19*sin(x*17.+seed);float d=length((q-at)*vec2(1.,1.25));float g=exp(-d*d*7.5)*1.05+.17*exp(-d*1.9);
     vec3 c=mix(vec3(.42,.68,1.),vec3(1.,.62,.30),warm)*g*(.55+.55*f)*on;c+=vec3(.026,.022,.02)*(.5+.7*f);float part=smoothstep(.012,.0,abs(q.x-.53-.012*sin(q.y*5.)));c*=1.-.7*part;gl_FragColor=vec4(c*1.15,1.);}`}));m.position.set(x,wy,P.opp.z-.105);m.visible=lit;return m});
  let want={...CLOSED};const now={...CLOSED},parts={plan:P,house:Z,matter:M.matter,dress:M.dress,light:u,amount:u.amount.value,sofa,cords,bundle,bells,room,front,hall,phones,awake,lamps,door:leaf,innerDoor:inner,state:now,breath:1};
  const stops=Object.fromEntries(Object.entries(P.STOPS).map(([n,s])=>[n,P.pane(s)]));parts.stops=stops;
  function scene({id,uid,station,jump}){want={...CLOSED,...(id===null||id===undefined?{}:AT[id]||AT[uid]||AT[THERE[station]]||{})};if(jump){Object.assign(now,want);show()}}
  function show(){
   const swing=(m,k,place)=>{m.matrixAutoUpdate=false;m.matrix.copy(place(k));m.matrixWorldNeedsUpdate=true};
   const d=ease(now.door),h=ease(now.hall);swing(leaf,d,P.leafM);leaf.material.uniforms.turned.value=1-d;swing(inner,h,P.hallLeafM);inner.material.uniforms.turned.value=h;
   u.amount.value.z=now.sofa*.95*parts.breath;u.amount.value.w=now.shelf*.45;phones.sofa.material.uniforms.on.value=now.sofa*parts.breath;phones.shelf.material.uniforms.on.value=now.shelf;
   const loose=now.cords>.5;bundle.visible=!loose;for(const c of cords)c.visible=loose
  }
  show();
  function travel(from,to){
   const A=from&&stops[from],B=to&&stops[to],mid=P.way(from,to).map(q=>V(q[0],1.62,q[1])),a=A?V(...A.eye):null,b=B?V(...B.eye):null,pts=[...(a?[a]:[]),...mid,...(b?[b]:[])];if(pts.length<2)pts.push(pts[0].clone().add(V(0,0,.01)));
   const line=pts.length>2?new T.CatmullRomCurve3(pts,false,'centripetal'):new T.LineCurve3(pts[0],pts[1]),length=line.getLength(),dir=(s,e)=>V(...s.aim).sub(V(...s.eye)).normalize(),da=A&&dir(A),db=B&&dir(B);
   const turn=(p,q,k)=>{const x=Math.atan2(p.x,p.z);let y=Math.atan2(q.x,q.z)-x;y=((y+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;const g=x+y*k;return V(Math.sin(g),mix(p.y,q.y,k),Math.cos(g))};
   return {ms:clamp(1500+length*620,2200,8200),at(k){const e=line.getPointAt(clamp(k)),t=line.getTangentAt(clamp(k+.03)).setY(-.02).normalize();let d=t;
     if(length<.6||!mid.length)d=da&&db?turn(da,db,ease(k)):da||db||t;else{if(da)d=turn(da,d,ease(K.span(k,0,.32)));if(db)d=turn(d,db,ease(K.span(k,.58,1)))}
     return {eye:e,aim:e.clone().addScaledVector(d,4),fov:mix(46,36,db?ease(K.span(k,.6,1)):0)}}}
  }
  const shotOf={bell:{eye:[1.12,1.52,6.1],aim:[1,1.45,4.92],fov:34},window:{eye:[-.35,1.62,-3.2],aim:[-1,1.62,-11],fov:34},sill:{eye:[.4,1.62,-1.7],aim:[0,1.25,-4.5],fov:40},cords:{eye:[3.62,1.42,-3.0],aim:[3.5,1.32,-4.6],fov:38},chair:{eye:[1.7,1.36,1.35],aim:[4.5,.62,.5],fov:40},corridor:{eye:[-7.3,1.5,.05],aim:[-10.1,1.25,.36],fov:40},table:{eye:[-2.5,1.45,1.35],aim:[-4.5,.75,1.75],fov:40}};
  const wide={eye:[3.6,1.75,4.1],aim:[-1.6,1.2,-4],fov:56},stations={};
  const DOWN=3,up=a=>[a[0],a[1]+DOWN,a[2]],raise=s=>({...s,eye:up(s.eye),aim:up(s.aim)}),spare={at:[0,-DOWN,0],yaw:0,object:[0,DOWN,0],objectYaw:0};
  for(const name of ctx.stations){const s=stops[name]||stops.window,q=P.STOPS[name]||P.STOPS.window,pane={eye:s.eye,aim:s.aim,fov:s.fov};
   const n=[Math.sin(q.look),Math.cos(q.look)],[x,,z]=s.sheet.at,near=q.width/.88/(Math.tan(16*Math.PI/180)*32/9);
   stations[name]={...spare,sheet:{...s.sheet,at:up(s.sheet.at)},plate:[...q.plate,q.look],place:q.object,shots:Object.fromEntries(Object.entries({pane,near:{eye:[x+n[0]*near,s.sheet.at[1],z+n[1]*near],aim:s.sheet.at,fov:32},object:shotOf[name],close:shotOf[name],wide:name==='bell'?{eye:[.6,1.66,8.7],aim:[.1,1.55,4],fov:46}:name==='corridor'?{eye:[-5.9,1.6,-.35],aim:[-10,1.2,-.2],fov:52}:wide}).map(([n,x])=>[n,raise(x)]))}}
  return {root,parts,stations,scene,travel,whole:true,dome:true,door:[0,1.7,P.Z],gate:{eye:[.42,1.66,9.7],aim:[-.12,1.62,-3],fov:46},
   env:{sky:{zenith:'#0b1226',middle:'#16203c',horizon:'#2c3a5e',ground:'#0c0f18',glow:'#7a4a30',glowDir:[.25,.02,-1],glowSize:.55,stars:.16,bands:.35},fog:{color:'#232c47',density:.004},
    sun:{dir:[-.2,.9,.3],color:'#8fa9e0',power:.12},fill:{dir:[0,.4,1],color:'#ffb36b',power:.1},air:{sky:'#5a5f80',ground:'#6a4630',power:.55},land:{color:'#2b2c34',path:'#4a4640'},
    lamps:[{at:[0,2.5,-2.4],color:'#ffb36b',power:2.4,reach:7},{at:P.lampHall,color:'#ffb871',power:2.6,reach:4}],spot:{power:0},paper:.34,ibl:.2,film:0,exposure:1.05,bloom:.42,threshold:1.2,grade:{saturation:1.02,contrast:1.05,vignette:.3},shadow:{at:[0,0,0],r:2,size:256}},
   update(dt,t,info){
    const eye=info?.camera?info.camera.position.clone().applyMatrix4(home.copy(root.matrix).invert()):null,inHall=!eye||eye.x<-5;for(const m of stairs)m.visible=now.hall>.001||want.hall>0||inHall;shine_hall.visible=stairs[0].visible;
    let moving=false;for(const k of Object.keys(now)){const v=damp(now[k],want[k],k==='door'||k==='hall'?2.6:4.5,dt);if(Math.abs(want[k]-v)>.002){now[k]=v;moving=true}else if(now[k]!==want[k]){now[k]=want[k];moving=true}}
    parts.breath=1+.02*Math.sin(t*1.05);for(const [i,m] of awake.entries())if(m.visible)m.material.uniforms.on.value=(m.material.uniforms.warm.value?1.5:1)*(1+.02*Math.sin(t*.9+i*2.1));if(moving||now.sofa)show()},
   dispose(){M.dispose();K.dispose(root)}}
 }}
})();
