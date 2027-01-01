
(() => {
 'use strict';
 const {PI,sin,cos}=Math, tau=2*PI;
 const shores = [
    [-17,14,-14,21,-9,27,-6,35,-2,36,2,36.5,10,37,11,34,15,32,20,30,24,32,30,31,33,31,36,23,40,16,43,12,51,12,49,7,44,1,41,-2,39,-7,40,-11,39,-16,35,-19,35,-25,32,-27,29,-32,25,-34,18,-35,14,-29,12,-21,12,-16,13,-13,12,-6,9,-2,10,4,5,6,0,5,-7,5,-12,7,-16,11],
    [43,-22,44,-17,49,-12,50,-16,47,-25,44,-26],
    [-9,36,-9,43,-2,43.5,-1,46,-5,48,1,50,5,52,9,54,8,57,11,58,13,55,18,55,23,57,28,60,23,60,24,65,21,64,18,59,14,56,11,59,7,58,5,60,7,63,12,66,20,70,29,71,35,69,41,67,36,66,34,64,43,67,50,68,59,69,68,68,67,73,72,72,74,67,80,73,94,76,104,77,113,73,126,73,128,71,139,72,145,71,151,71,157,70,166,69,175,70,180,68,180,65,171,62,166,60,162,56,163,53,157,51,157,57,163,61,157,62,149,60,141,59,137,55,142,52,139,46,132,43,129,40,129,35,126,35,125,39,121,40,120,37,123,37,121,33,122,30,120,26,117,23,110,21,108,22,106,20,108,16,109,11,105,9,104,12,100,13,100,8,104,2,102,2,99,7,98,14,94,16,93,21,89,22,85,19,80,15,80,10,77,8,74,14,72,20,69,22,68,24,64,25,60,25,57,26,52,27,49,30,51,25,54,24,56,26,57,24,60,22,57,18,52,16,49,14,44,13,42,16,39,21,34,28,35,32,36,36,34,36,30,36,27,37,26,40,31,41,36,42,40,41,41,42,37,45,34,45,35,44,30,46,28,43,28,41,24,40,23,38,23,36,21,37,19,41,15,44,13,45,16,41,18,40,16,38,13,41,10,44,7,44,5,43,3,43,2,41,0,39,-1,37,-6,36],
    [48,45,48,40,51,36,54,38,53,42,51,46], [-5,50,-1,51,2,53,-2,55,0,58,-5,59,-6,56,-4,54,-5,53],
    [-10,52,-9,55,-6,55,-6,52],[-25,65,-22,67,-14,66,-14,64,-22,64], [9,43,10,40,9,39,8,40], [12,38,16,38,15,37],
    [130,32,136,35,140,35,142,41,139,40,137,36,133,35,132,33], [140,42,142,45,145,44,143,42],
    [120,22,122,25,121,22], [79,8,81,10,82,7,80,6],[120,18,123,18,123,13,121,13], [123,9,125,12,127,7,124,6],
    [95,5,101,2,106,-5,104,-6,99,-1], [105,-6,112,-7,115,-9,108,-8],
    [109,2,114,4,118,7,119,3,116,-4,111,-3], [120,1,125,2,122,0,124,-4,120,-5],
    [131,-1,135,-3,141,-3,147,-5,151,-10,143,-9,136,-5],
    [113,-22,117,-20,122,-18,126,-14,130,-15,131,-11,137,-12,136,-16,141,-17,143,-11,146,-18,151,-23,153,-28,151,-33,149,-37,145,-39,141,-38,138,-35,134,-34,132,-32,126,-32,121,-34,116,-35,114,-32,115,-28],
    [144,-40,148,-40,147,-44,145,-43], [173,-35,177,-38,175,-41,174,-38], [173,-41,174,-42,168,-47,166,-46],
    [-166,65,-168,68,-157,71,-141,70,-132,69,-121,70,-110,68,-94,69,-88,67,-92,62,-95,60,-92,57,-84,55,-81,52,-79,54,-78,59,-78,62,-70,61,-66,58,-63,58,-60,55,-56,51,-60,50,-65,50,-71,47,-65,48,-60,46,-65,44,-67,45,-71,42,-74,41,-76,38,-75,35,-80,32,-81,28,-80,25,-82,25,-83,29,-88,30,-90,29,-95,29,-97,26,-97,22,-96,19,-91,18,-90,21,-87,21,-88,16,-84,16,-83,11,-80,9,-77,9,-79,8,-85,10,-90,14,-95,16,-100,17,-105,20,-106,23,-110,27,-114,32,-115,30,-110,23,-112,24,-115,28,-117,32,-121,35,-124,41,-124,47,-123,49,-128,52,-131,55,-138,59,-145,60,-151,59,-156,56,-164,55,-158,59,-167,59,-166,62,-161,64],
    [-74,11,-72,12,-70,11,-64,10,-60,9,-56,6,-52,4,-50,0,-44,-2,-40,-3,-35,-6,-35,-10,-39,-15,-40,-20,-44,-23,-49,-26,-54,-33,-57,-35,-62,-39,-64,-42,-67,-46,-68,-51,-65,-54,-70,-55,-75,-52,-75,-45,-73,-39,-71,-32,-70,-25,-70,-19,-75,-15,-80,-7,-81,-4,-79,0,-77,5,-77,8],
    [-72,77,-61,81,-46,84,-22,83,-13,80,-22,76,-17,71,-23,68,-40,64,-44,60,-49,63,-54,70,-58,75],
    [-89,74,-81,76,-74,73,-66,68,-63,65,-72,64,-76,68,-85,70],[-86,80,-82,83,-65,82,-74,77],
    [-118,73,-110,74,-102,73,-105,69,-115,70],[-60,48,-57,51,-53,47,-57,46],[-85,22,-80,23,-74,20,-77,20],
    [-180,-75,-166,-77,-143,-74,-106,-73,-80,-73,-63,-64,-61,-70,-54,-76,-28,-72,5,-69,36,-68,56,-66,88,-66,130,-67,160,-71,180,-76,180,-90,-180,-90]
  ];
 window.makeTableObject=function(T,kind){
  const root=new T.Group();
  root.name='desktop-'+kind;
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  const paint=(color,shininess=32,specular=0x514640)=>new T.MeshPhongMaterial({color,shininess,specular});
  const brass=paint(0xe3aa62,65,0xffdfab),edge=paint(0x96613d,48),steel=paint(0xbccbd1,90,0xedfaff);
  const black=paint(0x101d2c),leather=paint(0x173940,12),ivory=paint(0xfff5d8,18),dark=paint(0x07141d);
  function paper(w,h,draw){
   const c=document.createElement('canvas');c.width=w;c.height=h;
   draw(c.getContext('2d'),w,h);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   return new T.MeshBasicMaterial({map,alphaTest:.25})
  }
  function add(g,geo,m,x,y,z){
   const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);g.add(obj);
   obj.castShadow=!m.isMeshBasicMaterial;obj.receiveShadow=obj.castShadow;
   return obj
  }
  function group(g,x,y,z,angle=0){
   const n=new T.Group();n.position.set(x,y,z);n.rotation.y=angle;g.add(n);return n
  }
  function slab(g,m,x,y,z,w,h,d,r){
   const s=new T.Shape(),a=w/2,b=d/2;
   s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);
   s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);
   s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
   const geo=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:5});
   const mesh=add(g,geo,m,x,y,z);mesh.rotation.x=-PI/2;return mesh
  }
  const cylinder=(g,m,x,y,z,r,h,r2=r)=>add(g,new T.CylinderGeometry(r2,r,h,40),m,x,y,z);
  function face(g,m,x,y,z,w,d){
   const o=add(g,new T.PlaneGeometry(w,d),m,x,y,z);o.rotation.x=-PI/2;return o
  }
  function loop(g,m,x,y,z,r,t,flat=true){
   const o=add(g,new T.TorusGeometry(r,t,7,54),m,x,y,z);if(flat)o.rotation.x=-PI/2;return o
  }
  function line(g,m,points,r){
   return add(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>v(...a))),20,r,8,false),m,0,0,0)
  }
  const dot=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
  function ao(g,x,y,z,w,d){
   const m=paper(96,96,c=>{
    const a=c.createRadialGradient(48,48,0,48,48,48);
    a.addColorStop(0,'#050c15c5');a.addColorStop(.53,'#04061092');a.addColorStop(1,'#050c1500');
    c.fillStyle=a;c.fillRect(0,0,96,96)
   });
   m.alphaTest=0;m.transparent=true;m.depthWrite=false;
   face(g,m,x,y,z,w,d)
  }
  function pen(g,x,y,z,angle){
   const p=group(g,x,y,z,angle);
   const barrel=(m,c,r,h,r2=r)=>{const a=cylinder(p,m,0,0,c,r,h,r2);a.rotation.x=PI/2};
   barrel(black,-.025,.017,.403,.014);barrel(brass,.205,.014,.057,.001);
   barrel(brass,-.227,.017,.01);barrel(brass,-.094,.018,.011);barrel(brass,.123,.016,.007);
   line(p,brass,[[0,0,-.229],[0,.019,-.215],[0,.022,-.127],[0,.018,-.119]],.0036)
  }
  function pad(g,w,d){
   slab(g,edge,0,0,0,w,.009,d,.045);
   slab(g,leather,0,.009,0,w,.005,d,.045);
   const stitch=paper(1024,640,(c,w,h)=>{
    c.strokeStyle='#bcac84';c.lineWidth=1.7;c.setLineDash([5,5]);
    c.beginPath();c.roundRect(15,15,w-30,h-30,26);c.stroke()
   });
   face(g,stitch,0,.0145,0,w,d)
  }
  function phone(){
   pad(root,1.404,.824);
   const book=group(root,-.44,.015,.066,.095);
   slab(book,black,0,0,0,.408,.061,.614,.019);
   slab(book,ivory,.003,.009,.006,.394,.046,.59,.013);
   slab(book,black,0,.055,0,.408,.012,.614,.019);
   slab(book,dark,.13,0,0,.024,.071,.617,.004);
   slab(book,edge,-.075,.02,.312,.03,.006,.047,.002);
   pen(book,.086,.102,-.03,-.37);
   const mug=group(root,.473,.015,-.17);
   ao(mug,0,.001,0,.411,.399);
   cylinder(mug,edge,0,.011,0,.133,.017,.15);
   cylinder(mug,black,0,.021,0,.144,.006);
   const rim=[[.001,.023],[.077,.023],[.088,.034],[.106,.095],[.106,.106],[.098,.108],[.092,.054],[.001,.054]];
   const ceramic=paint(0xe9ece4,58);
   add(mug,new T.LatheGeometry(rim.map(q=>new T.Vector2(...q)),44),ceramic,0,0,0);
   line(mug,ceramic,[[.095,.093,0],[.15,.09,0],[.151,.055,0],[.093,.046,0]],.011);
   loop(mug,brass,0,.108,0,.102,.003);
   cylinder(mug,paint(0x2c160d,70),0,.091,0,.096,.008);
   loop(mug,paint(0x995023),0,.095,0,.094,.0038);
   const phone=group(root,0,.015,0);
   root.userData.handset=phone;
   ao(phone,0,.001,0,.508,.819);
   slab(phone,steel,0,0,0,.349,.031,.675,.05);
   slab(phone,black,0,.003,0,.351,.025,.677,.051);
   slab(phone,dark,0,.031,0,.346,.007,.673,.049);
   for(const z of [-.134,-.05])slab(phone,steel,-.176,.011,z,.006,.011,.063,.003);
   slab(phone,steel,.176,.01,-.083,.007,.012,.091,.003);
   const glass=paper(512,1024,(c,w,h)=>{
    c.beginPath();c.roundRect(0,0,w,h,61);c.clip();
    const sky=c.createRadialGradient(300,270,5,240,240,737);
    sky.addColorStop(0,'#477e83');sky.addColorStop(.5,'#213e50');sky.addColorStop(1,'#081a29');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    c.fillStyle='#07141d';c.beginPath();c.roundRect(192,12,128,26,14);c.fill();
    dot(c,302,25,8,'#132838');
    c.direction='rtl';c.textAlign='center';c.font='32px Arial';c.fillStyle='#cdeae9';c.fillText('שיחה נכנסת',256,135);
    dot(c,256,300,100,'#a0d9cd55');dot(c,256,272,33,'#f9ecda');
    c.beginPath();c.ellipse(256,353,56,40,0,PI,tau);c.fill();
    c.font='bold 79px Arial';c.fillText('הבן',256,511);
    for(const yes of [false,true]){
     const x=yes?374:138;
     dot(c,x,786,72,yes?'#16b088':'#d65450');
     c.save();c.translate(x,786);c.rotate(yes?-.36:2.32);
     c.fillStyle='#fff';c.beginPath();c.moveTo(-31,-27);
     c.bezierCurveTo(-55,1,9,57,31,28);c.lineTo(16,11);c.lineTo(3,18);
     c.lineTo(-20,-6);c.lineTo(-13,-19);c.fill();c.restore();
     c.fillStyle='#e7f5ed';c.font='32px Arial';c.fillText(yes?'ענה':'דחה',x,916);
    }
    c.fillStyle='#effaffb8';c.fillRect(187,988,138,6)
   });
   face(phone,glass,0,.039,0,.326,.646);
   root.userData.animate=(t,f)=>{
    glass.color.setScalar(.2+(.78+.12*cos(t*8))*f);
   }
  }
  function record(){
   const walnut=paint(0x81412b,29);
   for(const x of [-.45,.45])for(const z of [-.29,.29])cylinder(root,dark,x,.022,z,.068,.044);
   slab(root,edge,0,.037,0,1.122,.012,.811,.048);
   slab(root,walnut,0,.049,0,1.132,.063,.819,.046);
   slab(root,brass,0,.11,0,1.125,.008,.813,.044);
   slab(root,black,0,.118,0,1.113,.006,.803,.044);
   const body=group(root,-.105,0,0);
   cylinder(body,steel,0,.129,0,.372,.015);
   cylinder(body,dark,0,.137,0,.367,.012);
   const grooves=paper(768,768,(c,w,h)=>{
    c.translate(w/2,h/2);dot(c,0,0,382,'#07111b');
    const rays=c.createConicGradient(.22,0,0);
    for(let i=0;i<2;i++)for(const [f,color] of [[0,'#06101d'],[.12,'#182838'],[.17,'#527383'],[.235,'#14202e'],[.32,'#07101b'],[.42,'#192739'],[.475,'#09111c']])
     rays.addColorStop(i*.5+f,color);
    dot(c,0,0,376,rays);
    c.lineWidth=1.45;
    for(let i=108;i<375;i+=3){
     c.strokeStyle=i%69<4?'#080f14':i%13<6?'#b4eaff33':'#101720aa';
     c.beginPath();c.arc(0,0,i,0,tau);c.stroke()
    }
    dot(c,0,0,108,'#d39d51');dot(c,0,0,101,'#0d5a60');dot(c,0,0,80,'#187779');
    c.fillStyle='#f5ce8a';c.textAlign='center';c.font='bold 22px Georgia';c.fillText('AI',0,-33);
    c.fillStyle='#fce4b6';
    for(let i=-9;i<=9;i++){
     const a=5+Math.sin(i*3.43)**2*13;
     c.fillRect(i*6,39-a/2,3,a)
    }
   });
   const platter=add(body,new T.CircleGeometry(.364,96),grooves,0,.144,0);
   platter.rotation.x=-PI/2;
   cylinder(body,brass,0,.156,0,.013,.026);
   cylinder(root,edge,.395,.16,-.275,.094,.077);
   cylinder(root,steel,.395,.213,-.275,.071,.029);
   cylinder(root,black,.395,.235,-.275,.055,.02);
   const live=m=>{const moving=m.clone();moving.transparent=true;return moving};
   const arm=group(root,.395,.235,-.275,-.31);
   line(arm,live(steel),[[0,0,-.119],[0,0,0],[0,-.015,.317],[-.027,-.038,.406],[-.103,-.043,.483]],.0135);
   const weight=cylinder(arm,live(black),0,0,-.082,.042,.071);weight.rotation.x=PI/2;
   const cart=group(arm,-.11,-.043,.489,-.73);
   slab(cart,live(brass),0,-.021,0,.053,.033,.096,.012);
   slab(cart,live(dark),0,-.032,.015,.036,.018,.055,.004);
   cylinder(cart,live(steel),0,-.04,.028,.003,.016);
   for(const x of [.338,.472]){
    cylinder(root,steel,x,.147,.277,.043,.047);cylinder(root,black,x,.17,.277,.042,.006);
    slab(root,brass,x,.173,.252,.005,.003,.025,.001);
   }
   const led=new T.MeshBasicMaterial({color:0x63ffda});
   cylinder(root,led,.403,.132,.335,.011,.006);
   root.userData.animate=(t,f)=>{
    platter.rotation.z=-t*3.49;
    arm.rotation.y=-.035-.29*f;
    arm.rotation.x=-.078*(1-f);
    led.color.setRGB(.05,.28+.68*f,.24+.65*f)
   }
  }
  function globe(){
   const stand=group(root,0,0,0);
   ao(stand,0,.001,0,.684,.57);
   for(const [m,y,r,h,top] of [[edge,.02,.213,.04,.205],[brass,.047,.201,.014,.201],
     [black,.074,.199,.04,.142],[brass,.104,.098,.026,.064],[edge,.17,.055,.109,.038]])
    cylinder(stand,m,0,y,0,r,h,top);
   const tilt=group(stand,0,.564,0);
   tilt.rotation.z=-.22;
   loop(tilt,brass,0,0,0,.391,.011);
   loop(tilt,edge,0,0,0,.373,.004);
   for(const d of [-1,1]){
    cylinder(tilt,brass,0,d*.366,0,.019,.065);
    cylinder(tilt,edge,0,d*.341,0,.033,.023);
   }
   const dial=paper(1440,720,(c,w,h)=>{
    c.fillStyle='#0a405e';c.fillRect(0,0,w,h);c.lineWidth=1.8;
    c.beginPath();
    for(const points of shores){
     for(let i=0;i<points.length;i+=2){
      const x=(180+points[i])*4,y=(90-points[i+1])*4;
      if(i)c.lineTo(x,y);else c.moveTo(x,y)
     }
     c.closePath()
    }
    c.fillStyle='#51afaf';c.fill('evenodd');c.strokeStyle='#a1e4dd';c.stroke();
    c.save();c.clip('evenodd');c.fillStyle='#c2f7e190';
    for(let y=0;y<h;y+=5)for(let x=0;x<w;x+=5/Math.max(.26,sin(PI*y/h)))c.fillRect(x,y,1.5,1.5);
    c.restore();c.fillStyle='#afffff40';
    for(let x=0;x<w;x+=60)c.fillRect(x,0,1,h);
    for(let y=0;y<h;y+=60)c.fillRect(0,y,w,1);
    for(const [a,b] of [[35,32],[-74,40],[-.1,51],[37,55],[139,35],[78,29],[116,39],[-46,-23],[151,-34],[2,48]]){
     const x=4*(a+180),y=4*(90-b),r=a===35?8:3;
     const light=c.createRadialGradient(x,y,0,x,y,4*r);
     light.addColorStop(0,'#ffe56b');light.addColorStop(1,'#ffc45400');
     dot(c,x,y,4*r,light);dot(c,x,y,r,'#ffca65');dot(c,x,y,.5*r,'#fffbee')
    }
   });
   const orb=add(tilt,new T.SphereGeometry(.336,56,36),dial,0,0,0);
   const meridian=-tau*(.25+35/360);
   orb.rotation.y=meridian;
   const rim=new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:'varying float edge; void main(){vec4 p=modelViewMatrix*vec4(position,1.0);edge=1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying float edge; void main(){ gl_FragColor=vec4(.48,.94,1.,.83*pow(edge,3.0)); }'
   });
   add(tilt,new T.SphereGeometry(.34,48,32),rim,0,0,0);
   root.userData.animate=(t,f)=>{
    orb.rotation.y=meridian+(1-f)*(.45+.24*sin(t*.54));
    orb.rotation.x=.15*f
   }
  }
  function letter(){
   pad(root,1.385,.821);
   const folio=group(root,.113,.016,0,-.029);
   const sheet=paper(720,976,(c,w,h)=>{
    c.fillStyle='#f5eedc';c.fillRect(0,0,w,h);
    c.fillStyle='#445670';c.fillRect(0,0,w,95);
    c.fillStyle='#fff8e2';c.direction='rtl';c.textAlign='right';
    c.font='bold 33px Arial';c.fillText('מכתב לדוגמה',671,61);
    c.fillStyle='#102638';c.font='bold 30px Arial';c.fillText('בקשה להשלמת מסמכים',671,266);
    for(const [y,l] of [[146,168],[184,257],[345,569],[381,491],[501,598],[537,543],
                          [573,456],[683,595],[719,547],[755,471],[875,202],[912,282]]){
     c.fillStyle='#536673bb';c.fillRect(671-l,y,l,11)
    }
    for(const [y,col] of [[475,'#408cb1'],[655,'#c77352']]){
     c.strokeStyle=col;c.lineWidth=4;c.strokeRect(50,y,637,131);
     c.fillStyle=col+'18';c.fillRect(50,y,637,131)
    }
   });
   const underneath=group(folio,-.022,0,-.006,-.076);
   slab(underneath,ivory,0,.001,0,.557,.006,.741,.004);
   slab(folio,ivory,0,.009,0,.55,.006,.737,.004);
   face(folio,sheet,0,.0165,0,.548,.735);
   const envelope=group(root,-.348,.016,-.013,.058);
   slab(envelope,ivory,0,.001,0,.502,.01,.294,.006);
   const fold=paper(512,304,(c,w,h)=>{
    c.fillStyle='#e8dcbf';c.fillRect(0,0,w,h);
    c.fillStyle='#fef2db';c.strokeStyle='#998761';c.lineWidth=3;
    c.beginPath();c.moveTo(0,0);c.lineTo(w/2,h*.6);c.lineTo(w,0);c.closePath();c.fill();c.stroke()
   });
   face(envelope,fold,0,.012,0,.5,.292);
   cylinder(envelope,paint(0xa03e35),0,.021,.031,.046,.015);
   loop(envelope,brass,0,.029,.031,.033,.002);
   pen(root,-.385,.037,.288,1.395)
  }
  switch(kind){
   case 'phone':phone();break;
   case 'record':record();break;
   case 'globe':globe();break;
   case 'letter':letter();break;
  }
  root.userData.animate ||= ()=>{};
  return root
 }
})();
