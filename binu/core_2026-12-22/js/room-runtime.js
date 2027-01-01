
(function(){
 'use strict';
 const scenes=window.RoomScenes=Object.create(null);
 const defaults=new WeakMap(),previews=new WeakMap(),clicks=new WeakMap();
 let running,root,screen,activeId,previousStep;
 const srcOf=(value,kind)=>value?.url?SpaceMedia.at(value.url,kind==='video'?'film':'sound'):undefined;
 function bind(el,url){
  if(!el)return;
  if(!defaults.has(el))defaults.set(el,el.getAttribute('src'));
  const src=url??defaults.get(el);
  if(src!==el.getAttribute('src')){
   el.pause();
   if(src)el.setAttribute('src',src);else el.removeAttribute('src');
   el.load()
  }
 }
 function film(el,side,idx,entry){
  const url=srcOf(entry,'video');
  const pre=el.querySelector(side+' video.pvv'),film=el.querySelectorAll('.kfilm')[idx];
  if(!pre||!film)return;
  if(!previews.has(film))previews.set(film,pre.cloneNode(false));
  const base=previews.get(film);
  if((url??base.getAttribute('src'))!==pre.getAttribute('src')){
   const preview=base.cloneNode(false);
   if(url!==undefined){
    if(url)preview.setAttribute('src',url);else preview.removeAttribute('src');preview.removeAttribute('poster');
    preview.dataset.a='0';preview.dataset.b='86400';preview.loop=true
   }
   pre.pause();pre.replaceWith(preview);
   pre.removeAttribute('src');pre.load()
  }
  bind(film.querySelector('video.kfv'),url);
  for(const stale of film.querySelectorAll('.kfstill,track')){
   if(url!==undefined)stale.style.setProperty('display','none','important');
   else stale.style.removeProperty('display')
  }
 }
 function release(){
  try{running?.destroy?.()}catch(e){console.error('Scene cleanup',e)}
  root?.remove();root=null;running=null;screen=null;activeId=null;previousStep=undefined;
  delete document.body.dataset.exhibit;
  document.body.style.removeProperty('--room-still')
 }
 function prepare(d,item){
  release();
  window.RoomItem=item;
  const slots=item.mediaSlots||{},el=d.el;
  if(!clicks.has(d))clicks.set(d,d.clicks);
  d.clicks=d.id==='10s'&&slots.song?1:clicks.get(d);
  if(d.id==='07v'){
   film(el,'.pvr',0,slots.right);
   film(el,'.pvl',1,slots.left)
  }else if(d.id==='08'){
   for(const audio of el.querySelectorAll('audio[data-clip^="voice_"]'))
    bind(audio,srcOf(slots[audio.dataset.clip.slice(6)],'audio'))
  }else if(d.id==='09')bind(el.querySelector('audio[data-clip="voice_scam"]'),srcOf(slots.call,'audio'));
  else if(d.id==='10s')bind(el.querySelector('audio[data-song],audio'),srcOf(slots.song,'audio'))
 }
 function paint(d,k,item){
  if(!item||item.id!==d.id||item.display!=='scene'||!scenes[d.id]){
   if(activeId)release();
   return
  }
  try{
   if(screen!==d.el){
    release();activeId=d.id;screen=d.el;
    const room=/^(lobby|studio|discovery|meeting|research|practice)$/.test(item.room)?item.room:'discovery';
    document.body.dataset.exhibit=d.id;
    const src=new URL('../scenes_2026-12-22/'+room+'.jpg',location.href);
    document.body.style.setProperty('--room-still','url("'+src.href+'")');
    root=document.createElement('div');root.className='exhibit-root';
    screen.append(root);
    running=scenes[d.id]({screen,root,id:d.id,item,room,settings:item.settings||{}})
   }
   if(k!==previousStep){previousStep=k;running?.step?.(k)}
  }catch(error){
   console.error('Room scene',d.id,error);release()
  }
 }
 function settled(item){
  item.travelling=false;
  window.dispatchEvent(new CustomEvent('room-settled'))
 }
 window.RoomRuntime={prepare,paint,settled};
 addEventListener('pagehide',release)
})();
