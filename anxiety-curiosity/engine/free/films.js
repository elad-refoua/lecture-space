
window.JourneyFilms=(() => {
 'use strict';
 const K=window.JourneyKit,{T,V}=K,{FILMS,ROOMS,STOPS}=window.JOURNEY_FILMS,HERE=window.JOURNEY_FILMS_THERE||{},BESIDE=window.JOURNEY_BESIDE||{},box=document.querySelector('#screen'),DIR='worlds/films/',REG=window.JOURNEY_REGISTRY,B=window.JourneyBoards;
 const film=id=>FILMS[id]||(String(id).startsWith(B.OWN)&&S.d?B.own(S.d.slides.find(a=>B.OWN+a.uid===id)):null);
 const parts=f=>f.pages?f.pages.filter(p=>p.film).map(p=>p.film):[],alone=id=>!!FILMS[id]&&(FILMS[id].audio?true:!!HERE[id]),has=id=>{const f=film(id);return !!f&&('src' in f?!!f.src:f.pages?parts(f).every(alone):alone(id))};
 const seconds=id=>{const f=film(id);return f.pages?parts(f).reduce((s,x)=>s+seconds(x),0):f.seconds||HERE[id]?.seconds||0},long=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0');
 const placed=new Map();
 const row=world=>(ROOMS[world]||[]).filter(r=>has(r.film)).map(r=>r.film);
 const all=world=>placed.get(world)||[],of=world=>all(world).filter(f=>f.film),at=(world,station)=>all(world).find(f=>f.station===station);
 const forStop=item=>{const mine=window.JourneyBoards?.film(item);if(mine){const w=window.JOURNEY.plans().get(item.uid)?.world,l=row(w);return l.find(x=>x!==mine)||(has(mine)?mine:null)}
  const p=item&&window.JOURNEY.plans().get(item.uid),l=p?row(p.world):[],own=item&&STOPS[item.id];return own&&has(own)?own:l[0]||null};
 const faces=new Map(),partOf=(id,how)=>how&&(how.from||how.to)?(how.to||seconds(id))-how.from:seconds(id);
 function face(id,how){
  const f=film(id),pic=f.thumb||id,key=[id,f.title,f.credit,partOf(id,how)].join('|');if(faces.has(key))return faces.get(key);
  const draw=(c,w,h,img)=>{
   const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#18212c');g.addColorStop(1,'#0b0f15');c.fillStyle=g;c.fillRect(0,0,w,h);
   if(img){const iw=img.videoWidth||img.width,ih=img.videoHeight||img.height,lay=(s,a)=>{c.globalAlpha=a;c.drawImage(img,(w-iw*s)/2,(h-ih*s)*.4,iw*s,ih*s)},wide=Math.max(w/iw,h/ih),whole=Math.min(w/iw,h/ih);if(wide>whole*1.25){lay(wide,.16);lay(whole,.8)}else lay(wide,.8);c.globalAlpha=1;const v=c.createLinearGradient(0,h*.42,0,h);v.addColorStop(0,'#0b0f1500');v.addColorStop(.62,'#0b0f15e8');v.addColorStop(1,'#0b0f15');c.fillStyle=v;c.fillRect(0,0,w,h)}
   const y=img?h*.8:h*.52;c.textAlign='center';c.direction='rtl';c.fillStyle='#f7e6c4';let size=84;do c.font='700 '+size+'px "Frank Ruhl Libre","Heebo",Arial,serif';while(c.measureText(f.title).width>w-90&&(size-=4)>40);c.fillText(f.title,w/2,y);
   c.fillStyle='#d9c69c';c.font='500 40px Heebo,Arial,sans-serif';c.direction='ltr';const n=partOf(id,how),t=n?long(n):'';if(t)c.fillText(t,w/2+18,y+62);const x=w/2-(t?c.measureText(t).width/2+14:-8);c.beginPath();c.moveTo(x-20,y+34);c.lineTo(x+4,y+48);c.lineTo(x-20,y+62);c.closePath();c.fill();
   if(f.credit){c.font='400 28px Heebo,Arial,sans-serif';c.direction='rtl';const long=c.measureText(f.credit).width;if(long>w-60)c.font='400 '+Math.max(13,Math.floor(28*(w-60)/long))+'px Heebo,Arial,sans-serif';c.fillText(f.credit,w/2,34)}};
  const map=K.canvasTexture(1024,576,(c,w,h)=>draw(c,w,h,null)),m=new T.MeshBasicMaterial({map}),img=new Image();let from=null;
  m.still=v=>{if(from||HERE[pic]?.picture||location.protocol==='file:'||!v.videoWidth)return;from=v;const c=map.image;draw(c.getContext('2d'),c.width,c.height,v);map.needsUpdate=true};
  img.onload=()=>{const c=map.image;if(c?.getContext){draw(c.getContext('2d'),c.width,c.height,img);map.needsUpdate=true}};if(HERE[pic]?.picture&&location.protocol!=='file:')img.src=DIR+pic+'.jpg';
  document.fonts?.ready.then(()=>{if(!img.complete||!img.width)return;img.onload()});faces.set(key,m);return m
 }
 let wood=null;const box1=new T.BoxGeometry(1,1,1),flat=new T.PlaneGeometry(1,1);
 function board(id,width,{posts=0,cord=0}={}){
  wood||=new T.MeshStandardMaterial({color:'#4a3524',roughness:.85});const g=new T.Group(),h=width*9/16,t=Math.max(.03,width*.028);g.name='film:'+id;
  const add=(x,y,z,a,b,d)=>{const m=new T.Mesh(box1,wood);m.position.set(x,y,z);m.scale.set(a,b,d);m.castShadow=true;g.add(m)};
  add(0,0,-.02,width+2*t,h+2*t,.035);const p=new T.Mesh(flat,id?face(id):undefined);p.scale.set(width,h,1);p.position.z=.004;g.add(p);g.userData.face=p;
  if(posts)for(const x of [-width*.42,width*.42])add(x,-(posts+h/2)/2,-.02,.04,Math.max(.02,posts-h/2),.04);
  if(cord)for(const x of [-width*.42,width*.42])add(x,(cord+h/2)/2,-.02,.012,cord-h/2,.012);
  return g
 }
 const high=(w,x,z)=>{const y=window.JourneyGround.of(w).height(x,z);return y===null?0:y},lift=width=>Math.max(1.5,width*9/32+.62);
 function hang(w){
  if(placed.has(w.id))return;const l=[];placed.set(w.id,l);
  const own1=(station,b,id)=>{
   if(l.some(f=>f.station===station))return;const at=V(...b.at),yaw=b.yaw,width=b.width;let g;
   if(b.cloth){g=new T.Mesh(flat,id?face(id):undefined);g.scale.set(width,width*9/16,1);g.own=true}else g=board(id,width,{posts:b.floor!==undefined?b.at[1]-b.floor:0,cord:b.cord?b.cord-b.at[1]:0});
   g.name='film:'+(id||station);if(b.guest)g.guest=station;g.visible=b.guest||!id?false:b.cloth?!!window.JourneyFree?.walking:true;
   g.position.copy(at);g.rotation.y=yaw;w.root.add(g);g.updateMatrixWorld(true);const c=Math.cos(yaw)*width/2,q=Math.sin(yaw)*width/2;
   l.push({station,own:id,id,film:id,title:id?film(id).title:'',place:at,yaw,width,group:g,solid:b.floor!==undefined&&!b.guest?[[at.x-c,at.z+q],[at.x+c,at.z-q]]:null})
  };
  for(const r of ROOMS[w.id]||[]){
   const place=B.of(w.id,'film-'+r.film);if(place){own1('film-'+r.film,place,has(r.film)?r.film:null);continue}
   if(!has(r.film))continue;let at,yaw=r.yaw,width=r.width,g;
   if(r.station){const st=w.raw.stations[r.station];if(!st?.sheet)continue;at=V(...st.sheet.at).applyAxisAngle(V(0,1,0),st.yaw||0).add(V(...st.at));yaw=st.sheet.yaw+(st.yaw||0);width=st.sheet.width*.98;at.add(V(Math.sin(yaw)*.05,0,Math.cos(yaw)*.05));g=new T.Mesh(flat,face(r.film));g.scale.set(width,width*9/16,1);g.name='film:'+r.film;g.own=true;g.visible=!!window.JourneyFree?.walking}
   else if(r.at){const stands=r.at[1]===null,y=stands?high(w,r.at[0],r.at[2]):0,up=lift(width);at=V(r.at[0],stands?y+up:r.at[1],r.at[2]);g=board(r.film,width,{posts:stands?up:0,cord:r.cord?r.cord-r.at[1]:0})}
   else continue;
   g.position.copy(at);g.rotation.y=yaw;w.root.add(g);g.updateMatrixWorld(true);
   const c=Math.cos(yaw)*width/2,q=Math.sin(yaw)*width/2;l.push({own:r.film,id:r.film,film:r.film,title:FILMS[r.film].title,place:at,yaw,width,group:g,solid:r.at&&r.at[1]===null?[[at.x-c,at.z+q],[at.x+c,at.z-q]]:null})
  }
  for(const [station,s] of Object.entries(REG.worlds[w.id]?.stations||{}))if(s.board)own1(station,s.board,null);
  dressed=''
 }
 let dressed='',last=null,left=null;
 function dress(){
  const now=S.show&&S.d?current():null;if(now!==last&&now?.uid!==last?.uid){left=last;last=now}
  const riding=window.JOURNEY.mode==='ride',key=[S.d?.id,S.d?.updated,S.d?.slides.length,now?.uid,riding,placed.size,S.d?.journey?.films].join('|');if(key===dressed&&S.d===dress.of)return;dressed=key;dress.of=S.d;
  const use=new Map();if(S.d){const plans=window.JOURNEY.plans();S.d.slides.forEach((a,i)=>{if(a.hidden||!B.film(a)||B.passed(a))return;const p=plans.get(a.uid),k=p.world+' '+p.station;if(!use.has(k))use.set(k,[]);use.get(k).push([i,a])})}
  for(const [world,l] of placed)for(const f of l){
   if(!f.station)continue;const u=use.get(world+' '+f.station)||[],a=(u.find(x=>x[1].uid===now?.uid)||riding&&u.find(x=>x[1].uid===left?.uid)||u.find(x=>x[0]>S.i)||u.at(-1))?.[1],id=a?B.film(a):f.own;
   if(id&&has(id)){const m=face(id,a?B.how(a):null),p=f.group.userData.face||f.group;if(p.material!==m)p.material=m;f.id=f.film=id;f.how=a?B.how(a):null;f.title=film(id).title}else f.id=f.film=f.how=null;
   if(!f.group.guest&&!f.group.own)f.group.visible=!!f.film
  }
 }
 const own=on=>{for(const l of placed.values())for(const f of l)if(f.group.own)f.group.visible=on;stay()};
 const stood=new Map();let shown=[];
 function side(item){
  if(!item)return null;const b=BESIDE[item.id],p=window.JOURNEY.plans().get(item.uid),id=forStop(item);if(!b||!p||!id)return null;
  if(!stood.has(item.id)){const w=window.JOURNEY.world(p.world),g=board(id,b.width,{posts:b.posts||0,cord:b.cord||0});g.position.set(...b.at);g.rotation.y=b.yaw;g.visible=false;w.root.add(g);g.updateMatrixWorld(true);stood.set(item.id,{id,film:id,title:film(id).title,place:V(...b.at),yaw:b.yaw,width:b.width,group:g,world:w})}
  return stood.get(item.id)
 }
 function stay(){
  const want=[];if(!window.JourneyFree?.on&&S.show&&S.d&&window.JourneyFreeWanted()&&S.d.journey?.beside===true){const q=window.atriumTour.inspect(),x=current();if(window.JOURNEY.mode==='ride'&&q.from&&q.progress<.5){const a=S.d.slides.find(s=>s.id===q.from&&!s.hidden);want.push(side(a))}else want.push(side(x))}
  for(const s of shown)if(!want.includes(s))s.group.visible=false;for(const s of want)if(s)s.group.visible=true;shown=want.filter(Boolean);
  dress();
  if(S.d&&placed.size){const riding=window.JOURNEY.mode==='ride',plans=S.show?window.JOURNEY.plans():null,on=[last,riding&&left].map(a=>plans&&a&&B.film(a)&&plans.get(a.uid)).filter(Boolean).map(p=>p.world+' '+p.station);
   for(const [world,l] of placed)for(const f of l)if(f.group.guest)f.group.visible=!!f.film&&(!!window.JourneyFree?.walking||on.includes(world+' '+f.station)&&S.d.journey?.films!==false)}
  window.JourneyRoute?.stay()
 }
 const near=()=>shown[0]||null;
 const el=document.createElement('div');el.id='freeFilm';el.hidden=true;el.dir='rtl';
 el.innerHTML='<div class="page" hidden></div><video playsinline controls controlslist="nodownload noremoteplayback" disablepictureinpicture preload="none"></video><div class="credit"></div><div class="bar"><b></b><select dir="ltr" title="מהירות הסרטון" aria-label="מהירות הסרטון"><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select><button type="button" class="more">עוד בחדר הזה <kbd>V</kbd></button><button type="button" class="shut">סגירה <kbd>Esc</kbd></button></div><div class="row" hidden></div>';
 box.append(el);const $e=s=>el.querySelector(s),video=$e('video'),speed=$e('select'),page=$e('.page'),line=$e('.row');
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let showing=null,world=null,at_=0,k=0,beds=false,mark=0,how=null;
 speed.onchange=()=>{video.playbackRate=+speed.value;speed.blur()};video.addEventListener('playing',()=>{video.playbackRate=+speed.value});
 let bell=0;function ends(){clearTimeout(bell);if(!how?.to||showing===null||video.paused)return;const left=how.to-video.currentTime;if(left<=.03){video.pause();if(left<-.08)try{video.currentTime=how.to}catch{}}else bell=setTimeout(ends,Math.min(1000,left*1000/(video.playbackRate||1)))}
 for(const n of ['playing','timeupdate','seeked','ratechange'])video.addEventListener(n,ends);
 video.addEventListener('error',()=>{if(showing&&video.getAttribute('src')){toast('הסרט לא נמצא במחשב הזה');close()}});
 $e('.shut').onclick=()=>close();$e('.more').onclick=()=>choose();
 for(const n of ['pointerdown','pointerup','wheel'])el.addEventListener(n,e=>e.stopPropagation());
 el.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('.page'))press(1)});
 const pages=()=>film(showing).pages||[{film:showing}],endOf=p=>p.film?0:Math.max(0,...(p.lines||[]).map(l=>l.at),(p.titles||[]).length-1);
 function stopFilm(){video.pause();if(video.getAttribute('src')){video.removeAttribute('src');video.load()}}
 function paint(){
  const p=pages()[at_],f=p.film&&film(p.film);page.hidden=!!f;video.hidden=!f;speed.hidden=!f;$e('.credit').textContent=f?.credit||'';el.classList.toggle('sound',!!f?.audio);
  if(f){const src=source(p.film);video.muted=how?.sound===false;if(video.getAttribute('src')!==src){video.poster=f.audio?DIR+p.film+'.jpg':'';video.src=src;video.currentTime=how?.from||0;video.play().catch(()=>{})}return}
  stopFilm();  page.className='page'+pageClass(p,k);page.innerHTML=pageHtml(p,k)
 }
 const linesAt=(p,k)=>(p.lines||[]).filter(x=>x.at<=k&&!(x.until<=k)),pageClass=(p,k)=>(p.picture?' withPicture':'')+(linesAt(p,k).length?'':' only');
 function pageHtml(p,k){
  const title=p.titles?p.titles[Math.min(k,p.titles.length-1)]:p.title,l=linesAt(p,k);
  return '<div class="words"><h2>'+esc(title)+'</h2>'+(p.sub?'<p class="sub">'+esc(p.sub)+'</p>':'')+l.map(x=>'<p class="'+(x.strong?'strong':'')+(x.at===k&&k?' new':'')+'">'+(x.label?'<b>'+esc(x.label)+'</b>':'')+'<span>'+esc(x.text)+'</span></p>').join('')+'</div>'+(p.picture&&HERE[p.picture]?'<img alt="" src="'+DIR+p.picture+'.jpg">':'')+(p.source?'<footer dir="auto">'+esc(p.source)+'</footer>':'')
 }
 const partFor=id=>{if(!S.d)return null;const now=S.show?current():null,l=S.d.slides.filter(a=>!a.hidden&&B.film(a)===id),a=l.find(a=>a.uid===now?.uid)||l.find(a=>{const h=B.how(a);return h.from||h.to||!h.sound})||l[0];return a?B.how(a):null};
 function play(id,where,as){
  as=as||id?.how||null;id=id?.film||id;as=as||partFor(id);if(!has(id))return false;if(showing===null){haltMedia(true);if(window.JourneySound&&!JourneySound.muted){beds=true;JourneySound.mute(true)}}
  showing=id;how=as||null;world=where||world||window.JourneyFree?.here;at_=k=0;stopFilm();line.hidden=true;$e('.bar b').textContent=film(id).title;$e('.more').hidden=row(world).length<2;el.hidden=false;paint();return true
 }
 function close(){if(showing===null)return false;showing=null;world=null;line.hidden=true;stopFilm();el.hidden=true;if(beds){beds=false;JourneySound.mute(false)}document.querySelector('#journeyCanvas').focus?.({preventScroll:true});return true}
 function press(dir){
  if(!line.hidden){choose();return}const l=pages();
  if(dir>0){if(k<endOf(l[at_])){k++;paint()}else if(at_<l.length-1){at_++;k=0;paint()}else close()}
  else if(k>0){k--;paint()}else if(at_>0){at_--;k=endOf(l[at_]);paint()}else close()
 }
 function choose(){
  const l=row(world);if(l.length<2)return false;if(!line.hidden){line.hidden=true;return true}
  mark=Math.max(0,l.indexOf(showing));line.replaceChildren(...l.map((id,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<kbd>'+(i+1)+'</kbd><span>'+esc(FILMS[id].title)+'</span><small dir="ltr">'+long(seconds(id))+'</small>';b.onclick=()=>play(id,world);return b}));line.hidden=false;point();return true
 }
 const point=()=>[...line.children].forEach((b,i)=>b.setAttribute('aria-current',String(i===mark)));
 function key(e){
  if(showing===null)return false;const c=e.code,once=!e.repeat;
  if(!line.hidden){
   const l=row(world),n=+(/^(?:Digit|Numpad)([1-9])$/.exec(c)?.[1]||0);if(n&&l[n-1]){if(once)play(l[n-1],world);return true}
   if(['ArrowLeft','ArrowDown','PageDown'].includes(e.key)){mark=(mark+1)%l.length;point();return true}if(['ArrowRight','ArrowUp','PageUp'].includes(e.key)){mark=(mark+l.length-1)%l.length;point();return true}
   if(e.key==='Enter'||e.key===' '){if(once)play(l[mark],world);return true}if(e.key==='Escape'||c==='KeyV'){if(once)line.hidden=true;return true}return true
  }
  if(e.key==='Escape'){if(once)close();return true}
  if(c==='KeyV'){if(once&&!choose())close();return true}
  if((e.key===' '||c==='KeyK')&&!video.hidden){if(once){if(video.paused){if(how?.to&&video.currentTime>=how.to-.05)video.currentTime=how.from;video.play()}else video.pause()}return true}
  if(['PageDown','ArrowLeft','ArrowDown','Enter',' '].includes(e.key)){if(once)press(1);return true}
  if(['PageUp','ArrowRight','ArrowUp','Backspace'].includes(e.key)){if(once)press(-1);return true}
  return /^Key[GMFZCPB]$/.test(c)
 }
 const source=id=>{const f=film(id);return f.audio||('src' in f?f.src:DIR+id+'.mp4')};
 return {FILMS,ROOMS,STOPS,film,at,all,face,has,seconds,lastOf:endOf,pageHtml,pageClass,source,row,of,forStop,hang,own,stay,near,side,play,close,press,choose,key,board,lift,video,placed,get showing(){return showing},get page(){return showing===null?null:[at_,k]}}
})();
