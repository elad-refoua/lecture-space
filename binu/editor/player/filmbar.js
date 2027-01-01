
(() => {
 'use strict';
 if(!window.TALK)return;
 const RATES=[1,1.5,2],mark='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M7 4.5 19.5 12 7 19.5Z"/><path class="wait" d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
 const bar=document.createElement('div');bar.className='pg-bar';bar.dataset.aside='';bar.dir='ltr';bar.hidden=true;
 bar.innerHTML=`<button type="button" data-do="pause">${mark}</button><span class="pg-time">0:00 / 0:00</span><input type="range" min="0" max="1000" step="1" value="0"><span class="pg-rates">${RATES.map(r=>`<button type="button" data-rate="${r}">${r}\u00d7</button>`).join('')}</span>`;
 const [button,time,range]=[bar.querySelector('[data-do]'),bar.querySelector('.pg-time'),bar.querySelector('input')];
 const clock=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
 let d=null,films=[],f=null,drag=false,timer=0;
 const EVENTS=['timeupdate','play','pause','ended','ratechange','loadedmetadata','seeked'];
 function paint(){
  if(!f)return;const v=f.el,all=f.m.to||v.duration||0,start=f.m.from||0,span=Math.max(.1,all-start),off=v.paused||v.ended;
  if(!drag)range.value=Math.round((v.currentTime-start)/span*1000);
  time.textContent=clock(drag?range.value/1000*span:v.currentTime-start)+' / '+clock(span);
  bar.classList.toggle('off',off);button.setAttribute('aria-label',off?d.say.play:d.say.pause);range.setAttribute('aria-label',d.say.time);
  bar.querySelectorAll('[data-rate]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.rate===v.playbackRate)));
  bar.hidden=!(v.currentTime>start+.05||!off)||f.box.classList.contains('pg-lost')
 }
 function hold(next){
  if(next===f)return paint();
  if(f)for(const e of EVENTS)f.el.removeEventListener(e,paint);
  f=next;drag=false;if(!f){bar.hidden=true;bar.remove();return}
  for(const e of EVENTS)f.el.addEventListener(e,paint);
  f.box.append(bar);paint()
 }
 button.addEventListener('click',()=>{if(f)f.el.paused||f.el.ended?window.SpacePages.play(f):window.SpacePages.halt(f)});
 bar.querySelectorAll('[data-rate]').forEach(b=>b.addEventListener('click',()=>{if(f){f.el.playbackRate=+b.dataset.rate;paint()}}));
 range.addEventListener('input',()=>{drag=true;if(f?.el.duration){const s=f.m.from||0,e=f.m.to||f.el.duration;f.el.currentTime=Math.min(e-.05,s+range.value/1000*(e-s))}paint()});
 range.addEventListener('change',()=>{drag=false;paint()});
 for(const e of ['click','pointerdown','pointerup','touchstart','touchend','dblclick'])bar.addEventListener(e,x=>{x.stopPropagation();if(e==='click')document.activeElement?.blur?.()});
 document.addEventListener('pointermove',()=>{bar.classList.add('near');clearTimeout(timer);timer=setTimeout(()=>bar.classList.remove('near'),2600)},{passive:true});
 document.addEventListener('play',e=>{const n=films.find(x=>x.el===e.target);if(n)hold(n)},true);
 window.SpaceFilmBar=(page,list)=>{
  if(!list.length){if(d===page||!page){films=[];hold(null)}return}
  d=page;films=list.filter(x=>!x.m.loop||!x.m.mute);hold(films.includes(f)?f:films.at(-1)||null)
 }
})();
