'use strict';
const frame=$('#slide');
let presenter=null,fadeTimer,screenTimer;
function send(type,data={}){
 if(S.ready)frame.contentWindow.postMessage({studio:1,type,...data},location.protocol==='file:'?'*':location.origin)
}
function haltMedia(keepPose=false){
 send(keepPose?'hold':'pause');
 for(const player of $$('#custom video,#listen'))player.pause()
}
function sizeFrame(){
 const r=$('#screen').getBoundingClientRect(),ratio=Math.min(r.width/1600,r.height/900);
 if(!ratio)return;
 // Always give the original slide its full desktop layout, even in a small editor pane.
 const bounds={s:ratio,x:(r.width-1600*ratio)/2,y:(r.height-900*ratio)/2};
 studioPlane.bounds=bounds;
 $('#screen').style.setProperty('--stage-fit',`translate(${bounds.x}px,${bounds.y}px) scale(${ratio})`)
 if(!S.busy&&stageEl.classList.contains('projected'))restStage()
}
new ResizeObserver(sizeFrame).observe($('#screen'));
function showStage(forward=false){
 const a=current();S.branch=null;S.info=null;
 $('#empty').hidden=!!a;$('#custom').hidden=a?.id!=='custom';frame.hidden=!source(a);
 $('#custom').replaceChildren();sizeFrame();
 if(source(a))send('show',{id:a.id,k:S.k,uid:a.uid,fields:a.fields,notes:{},editing:!S.show,podcast:a.podcast,
  room:a.room,display:displayMode(a),sampling:!!sampler,travelling:S.busy,forward:forward===true,letter:a.letter,mediaSlots:a.mediaSlots});
 else if(a)renderPersonal(a);
 if(!S.busy)restStage();
 updateSteps()
}
function updateSteps(){
 const a=current(),steps=S.info?.steps??source(a)?.steps??0,k=S.k;
 $('#phase').textContent=a?`שלב ${k+1} מתוך ${steps+1}`:'';
 $('#noteStep').textContent=a?'· '+$('#phase').textContent:'';
 $('#dots').innerHTML=a&&!S.branch&&steps<13?Array.from({length:steps+1},(_,i)=>`<button aria-label="מעבר לשלב ${i+1}" data-k="${i}" class="${i===k?'active':''}"></button>`).join(''):'';
 
 $('#position').textContent=S.d.slides.slice(0,S.i+1).filter(onRoute).length+' / '+S.d.slides.filter(onRoute).length;
 updatePresenter()
}
function selectSlide(i,k=0,journey=false,advance=false){
 const last=current(),oldIndex=S.i;cancelMovie();
 S.i=Math.max(0,Math.min(i,S.d.slides.length-1));const a=current();
 S.k=Math.max(0,Math.min(source(a)?.steps||0,k));
 const cross=a&&journey&&((sampler&&!sampler.walk)||S.d.spatial&&(a.transition==='always'||(a.transition!=='direct'&&(journey==='start'||last?.room!==a.room))));
 const within=!cross&&journey&&a&&last&&a!==last&&a.transition!=='direct'&&S.d.spatial&&last.room===a.room&&
  (displayMode(a)==='scene'||displayMode(last)==='scene'||displayMode(a)!==displayMode(last)||walkBetween(last,a));
 const moving=(cross||within)&&motionOK();
 const forward=advance&&S.show&&!sampler&&motionOK()&&S.k===0&&i>oldIndex;
 const commit=()=>showStage(forward);
 haltMedia(!!moving);
 if(!S.show){drawList(true);drawInspector()}
 sizeFrame();
 if(moving){
  // The next stop lies to the left in a Hebrew presentation.
  const direction=journey!=='start'&&i<oldIndex?1:-1;
  if(!window.atriumTour?.start(journey==='start'?null:last,a,commit)){
   commit()
  }
  // Keep clicker keys in the host. Tab can still reveal the skip button.
  theatre.tabIndex=-1;theatre.focus({preventScroll:true})
 }else commit();
// Keyboard navigation must not flash the controls or dim the native artwork.
 if(S.show&&moving){
  clearTimeout(fadeTimer);$('#liveTools').classList.add('faint')
 }
}
function findIndex(dir,from=S.i){
 let n=from+dir;
 while(S.show&&S.d.slides[n]&&!onRoute(S.d.slides[n]))n+=dir;
 return S.d.slides[n]?n:-1
}
function edge(dir){
 const n=findIndex(dir);
 if(n<0){
  if(S.show)toast(dir>0?'זה סוף המסלול':'זאת תחילת המסלול');
  return
 }
 selectSlide(n,dir<0?source(S.d.slides[n])?.steps:0,S.show,dir===1)
}
function step(dir){
 if(S.busy){finishMovie(true);return}
 if(!$('#black').hidden){$('#black').hidden=true;return}
 if(!current())return;
 if(source(current()))send('step',{dir});else edge(dir)
}
window.addEventListener('message',e=>{
 const m=e.data;
 if(e.source!==frame.contentWindow||m?.studio!==1||(location.protocol==='file:'?e.origin!=='null':e.origin!==location.origin))return;
 if(m.type==='ready'){S.ready=true;if(S.d&&!studioPlane.pending)showStage();return}
 if(!S.d||!current())return;
 if(m.type==='pointer'){toolsVisible();return}
 if(m.type==='key'){command(m.key);return}
 if(m.uid!==current().uid)return;
 if(m.type==='state'){
  S.branch=m.id!==current().id?m.id:null;S.info=m;S.k=m.k;updateSteps();
  window.atriumTour?.rememberSurface();
 }else if(m.type==='edge')edge(m.dir);
 else if(m.type==='field'&&!S.show){
  const t=$(`[data-field="${CSS.escape(m.key)}"]`);if(t){tab('text');t.focus();t.select();t.scrollIntoView({block:'center'})}
 }
});
function toolsVisible(){
 if(!S.show)return;
 $('#liveTools').classList.remove('faint');clearTimeout(fadeTimer);
 fadeTimer=setTimeout(()=>{if(!$('#liveTools').matches(':hover,:focus-within'))$('#liveTools').classList.add('faint')},2400)
}
function begin(n,allowFull=true){
 const index=S.d.slides.findIndex((a,i)=>i>=n&&onRoute(a));if(index<0)return;
 closeDialog();S.show=true;document.body.classList.add('show');
 $('#resumeTour').hidden=!rehearsal;$('#liveTools').hidden=false;toolsVisible();selectSlide(index,0,'start');
 if(allowFull&&!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{});
}
function leave(){
 if(!S.show)return;closeDialog();S.show=false;
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 $('#liveTools').hidden=true;$('#black').hidden=true;document.body.classList.remove('show');
 if(rehearsal){
  const {i,k}=rehearsal;rehearsal=null;S.branch=null;selectSlide(i,k);return
 }
 selectSlide(S.i,S.branch?0:S.k)
}
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 else document.documentElement.requestFullscreen?.().catch(()=>toast('אפשר לעבור למסך מלא עם F11'))
}
function mapDialog(){
 if(S.busy)finishMovie();haltMedia();
 openDialog('כל התחנות',`<div id="map" class="cards">${S.d.slides.map((a,i)=>!onRoute(a)?'':card(a,i,i===S.i)).join('')}</div>`,[],true);
 $('#map').onclick=e=>{const b=e.target.closest('button');if(b){closeDialog();selectSlide(+b.dataset.card,0,true)}};
 $('#map .sel')?.scrollIntoView({block:'center'})
}
function command(key,code=''){
 if(!S.d||$('#dialog').open)return false;
 if(sampler){
  return true
 }
 if(key==='g'&&S.show){window.atriumTour?.survey();return true}
 if(key==='escape'){
  if(S.busy)finishMovie(true);else if(!$('#black').hidden)$('#black').hidden=true;else if(S.show)leave();else haltMedia()
 }else if(key==='m'&&S.show)mapDialog();
 else if(key==='f'){if(S.show)fullscreen();else begin(S.i)}
 else if(key==='home'||key==='end'){
  const start=key==='home',i=findIndex(start?1:-1,start?-1:S.d.slides.length);
  if(i>=0)selectSlide(i,0,S.show)
 }else if(['arrowleft','arrowdown','pagedown',' ','enter'].includes(key))step(1);
 else if(['arrowright','arrowup','pageup','backspace'].includes(key))step(-1);
 else if(key==='b'&&S.show){haltMedia();$('#black').hidden=!$('#black').hidden}
 else if(S.show&&current()?.id!=='custom'&&key.length===1)send('keyboard',{key,code});
 else return false;
 return true
}
function handleKey(e){
 if(e.defaultPrevented||$('#dialog').open||e.target?.matches?.('textarea,input,select,video,audio'))return;
 if(e.ctrlKey||e.metaKey){
  return
 }
 if(e.altKey||(!S.show&&e.target?.closest?.('button,.item')&&[' ','Enter'].includes(e.key)))return;
 const key=/^Key[PFMBG]$/.test(e.code)?e.code.slice(3).toLowerCase():e.key.toLowerCase();
 if(!e.repeat&&command(key,e.code))e.preventDefault()
}
document.addEventListener('keydown',handleKey);
document.addEventListener('pointermove',toolsVisible);
$('#liveTools').onmouseleave=toolsVisible;
$('#liveTools').onpointerup=e=>{e.target.closest('button')?.blur();toolsVisible()};
$('#before').onclick=$('#showPrev').onclick=()=>step(-1);
$('#after').onclick=$('#showNext').onclick=()=>step(1);
$('#dots').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=+b.dataset.k;if(k===S.k+1)step(1);else selectSlide(S.i,k)};
$('#exitShow').onclick=leave;
$('#full').onclick=fullscreen;
$('#showMap').onclick=mapDialog;
$('#custom').onclick=e=>{if(S.show&&!e.target.closest('button,video'))step(1)};
let sampler=null;
frame.src='core_2026-12-22/index.html';
