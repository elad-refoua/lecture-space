
(() => {
 'use strict';
 const {T,V,merge,clamp,mix}=window.JourneyKit,PI=Math.PI,P='#efe9da',P2='#e2dac7',P3='#cfc8b8',INK='#3c4658';
 const shape=(pts,holes=[])=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));for(const h of holes)s.holes.push(new T.Path(h.map(p=>new T.Vector2(...p))));return new T.ShapeGeometry(s,10)};
 const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
 function person(h=.2,lean=0){const s=new T.Shape();const k=h/.2;s.moveTo(-.028*k,0);s.bezierCurveTo(-.05*k,.06*k,-.046*k,.12*k,-.02*k+lean,.138*k);s.absarc(lean,.166*k,.024*k,-2.2,-.94+0,true);s.lineTo(.02*k+lean,.138*k);s.bezierCurveTo(.046*k,.12*k,.05*k,.06*k,.028*k,0);return new T.ShapeGeometry(s,8)}
 window.LibraryBooks=(B,root,h)=>{
  const books=[];
  const make=(x,yaw,cover,fold)=>{
   const g=new T.Group();g.position.set(x,.79,7.58);g.rotation.y=yaw;root.add(g);
   const w=.42,d=.6,half=s=>{const p=[],n=8,q=(u)=>[s*u*w,.012+.03*Math.sin(Math.min(1,u*1.25)*PI*.62)*(1-u*.45)];const list=[];for(let i=0;i<n;i++){const a=q(i/n),b=q((i+1)/n);p.push([a,b])}
     const pos=[];for(const [a,b] of p){const A=[a[0],a[1],d/2],Bq=[b[0],b[1],d/2],C=[b[0],b[1],-d/2],D=[a[0],a[1],-d/2];pos.push(...(s>0?[A,Bq,C,A,C,D]:[A,C,Bq,A,D,C]).flat());const E=[a[0],.004,d/2],F=[b[0],.004,d/2];pos.push(...(s>0?[E,F,Bq,E,Bq,A]:[E,Bq,F,E,A,Bq]).flat())}
     const e=q(1);pos.push(...(s>0?[[e[0],.004,d/2],[e[0],.004,-d/2],[e[0],e[1],-d/2],[e[0],.004,d/2],[e[0],e[1],-d/2],[e[0],e[1],d/2]]:[[e[0],.004,d/2],[e[0],e[1],-d/2],[e[0],.004,-d/2],[e[0],.004,d/2],[e[0],e[1],d/2],[e[0],e[1],-d/2]]).flat());
     const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();return geo};
   const side=s=>merge([{geo:half(s),at:[0,.006,0],color:P},...fold.lines(s).map(([u,z,l])=>({geo:new T.PlaneGeometry(l,.012),at:[s*u,.049-.012*Math.abs(u/w)*1.4,z],turn:[-PI/2,0,0],color:INK}))],B.M.paper()),coverHalf=s=>merge([{geo:B.cut(w+.02,.012,d+.03,.004),at:[s*(w+.02)/2,.006,0],color:cover}],B.M.lacquer());
   const right=new T.Group(),left=new T.Group();right.add(side(1),coverHalf(1));left.add(side(-1),coverHalf(-1));g.add(right,left);
   const leaves=fold.leaves.map(([geoList,z,delay])=>{const l=new T.Group();l.position.set(0,.045,z);const m=merge(geoList,B.M.paper());m.receiveShadow=true;l.add(m);g.add(l);return {l,delay}});
   books.push({g,left,leaves})
  };
  const lines=(rows,at)=>s=>rows.filter(q=>q[0]===s).flatMap(([,n,z0,l])=>Array.from({length:n},(_,i)=>[.21,z0+i*.034,l*(i===n-1?.6:1)*(1-.12*((i*7)%3))]));
  const house=(x,w,hh,g)=>shape([[x-w/2,0],[x+w/2,0],[x+w/2,hh],[x,hh+g],[x-w/2,hh]],[rect(x-w*.3,hh*.55,w*.2,hh*.2),rect(x+w*.1,hh*.55,w*.2,hh*.2),rect(x-w*.09,0.004,w*.2,hh*.32)]);
  make(1.75,-.13,'#2c4468',{lines:lines([[1,7,.06,.3],[-1,7,.06,.3]]),leaves:[[[{geo:house(-.31,.17,.26,.07),color:P3},{geo:house(-.13,.19,.34,.08),color:P3},{geo:house(.07,.2,.29,.09),color:P3},{geo:house(.28,.2,.36,.06),color:P3}],-.2,.0],[[{geo:house(-.22,.16,.17,.06),color:P2},{geo:house(.2,.17,.2,.05),color:P2}],-.1,.1],[[{geo:person(.23,.008),at:[-.12,0,0],color:P},{geo:person(.21,-.008),at:[.13,0,0],color:P}],.0,.2]]});
  {const eye=(x)=>{const a=new T.Shape();a.moveTo(x-.075,.375);a.quadraticCurveTo(x,.43,x+.075,.38);a.quadraticCurveTo(x,.335,x-.075,.375);return [{geo:new T.ShapeGeometry(a,12),at:[0,0,-.012],color:'#f6f2e8'},{geo:new T.CircleGeometry(.024,20),at:[x-.012,.383,-.0095],color:'#4a5a70'},{geo:new T.CircleGeometry(.0105,14),at:[x-.012,.383,-.0085],color:'#141a24'},{geo:shape([[x-.082,.378],[x-.02,.416],[x+.04,.418],[x+.08,.386],[x+.04,.407],[x-.02,.404]]),at:[0,0,-.008],color:'#2b3342'},{geo:shape([[x-.08,.452],[x-.01,.474],[x+.07,.458],[x-.005,.462]]),at:[0,0,-.0085],color:'#3a4352'}]};
   make(0,0,'#3f4a45',{lines:lines([[1,4,.12,.28],[-1,4,.12,.28]]),leaves:[[[{geo:shape(rect(-.3,0,.6,.62),[rect(-.23,.325,.46,.125)]),color:P2},{geo:shape(rect(-.26,.3,.52,.2)),at:[0,0,-.02],color:'#c9b9a4'},...eye(-.115),...eye(.115)],-.06,.12]]})}
  make(-1.75,.13,'#4a3a4c',{lines:lines([[1,3,.16,.28],[-1,3,.16,.28]]),leaves:[[[{geo:shape([[-.36,0],[.36,0],[.36,.42],[.0,.5],[-.36,.42]],[[[-.29,.0001],[.29,.0001],[.29,.34],[.15,.385],[0,.4],[-.15,.385],[-.29,.34]]]),color:P2}],-.06,.0],[[{geo:shape(rect(-.33,0,.66,.36)),color:P3},{geo:shape([[-.2,.12],[-.02,.12],[-.02,.27],[-.2,.27]]),at:[0,0,.004],color:'#b9b4aa'}],-.2,.08],
   [[{geo:person(.22,.012),at:[-.2,0,0],turn:[0,.5,0],color:P},{geo:person(.2,.01),at:[-.085,0,-.03],turn:[0,.35,0],color:P},{geo:person(.23,-.01),at:[.06,0,-.02],turn:[0,-.35,0],color:P},{geo:person(.21,-.012),at:[.19,0,.01],turn:[0,-.5,0],color:P}],.02,.22]]});
  const e=t=>{t=clamp(t);return t*t*(3-2*t)};let last=-1;
  function open(k){if(k===last)return;last=k;books.forEach((b,i)=>{const t=clamp(k*2-i*.5),turn=e(t/.55);b.left.rotation.z=-(1-turn)*PI*.985;b.left.position.y=(1-turn)*.052;b.leaves.forEach(({l,delay})=>{const q=e((t-.42-delay)/.36);l.rotation.x=-(1-q)*PI/2;l.visible=q>0;l.scale.z=1})})}
  open(0);return {list:books,open}
 };
 window.JourneyObjects.openbooks={create(){const root=new T.Group(),W=window.LibraryPlan.STOPS.books.wide;return {root,parts:window.JourneyParts.library,footprint:{r:2.7,h:1.5},focus:[0,1.0,7.5],shots:{object:W,close:W},step(){},cue(){}}}};
})();
