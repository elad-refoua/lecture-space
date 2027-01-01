
(() => {
 'use strict';
 const P=window.SpacePages,M=window.SpaceMedia;if(!P||!window.TALK)return;
 const runs=new Map();
 function read(t){
  if(Array.isArray(t.items))return Promise.resolve(t.items);
  const at=M.at(t.src,'talk');if(!at)return Promise.reject(Error('no file'));
  if(!runs.has(at)){
   const got=at.startsWith('data:')?Promise.resolve(new TextDecoder().decode(Uint8Array.from(atob(at.slice(at.indexOf(',')+1)),c=>c.charCodeAt(0)))):fetch(at).then(r=>{if(!r.ok)throw Error(String(r.status));return r.text()});
   runs.set(at,got.then(x=>{const d=JSON.parse(x);if(!Array.isArray(d.items))throw Error('no items');return d.items}).catch(e=>{runs.delete(at);throw e}))
  }
  return runs.get(at)
 }
 const said=(s,h)=>h.esc(s).split(/(\[[^\]]*\])/).map(x=>x[0]==='['&&x.at(-1)===']'?`<i class="pg-does">${x}</i>`:x).join('');
 const chat=(p,h,rows)=>{const beside=h.groups(p).length,under=h.slot(p)+h.lines(p,h);return h.page(p,h,`<div class="pg-chat"><div class="pg-roll">${rows}</div></div>${beside&&p.lines.length?`<div class="pg-side">${under}</div>`:under}`,'pg-stack pg-talk'+(beside?' pg-with':''))};
 function roll(d,k){
  const box=d.el.querySelector('.pg-chat'),all=[...d.el.querySelectorAll('.pg-roll>*')];if(!box)return;
  for(const n of all)n.classList.toggle('away',+n.dataset.s>k);
  const now=all.filter(n=>!n.classList.contains('away'));for(const n of all)n.classList.toggle('now',n===now.at(-1))
 }
 function size(d){
  const box=d.el.querySelector('.pg-chat');if(!box)return;const all=[...d.el.querySelectorAll('.pg-says')];
  for(const n of all){
   n.style.fontSize='';const away=n.classList.contains('away');n.classList.remove('away');let s=parseFloat(getComputedStyle(n).fontSize);
   while(s>30&&n.offsetHeight>box.clientHeight-8)n.style.fontSize=(s-=2)+'px';
   if(n.offsetHeight>box.clientHeight+2)d.el.dataset.tight='1';n.classList.toggle('away',away)
  }
 }
 function write(d,h,items){
  const t=d.page.talk,parts=P.ranges(t),out=[];let k=0,past=0;const gap=s=>out.push(`<div class="pg-gap" ${h.from(s)||'data-s="0"'} data-part="talk:gap"><span>${h.esc(d.say.gap)}</span></div>`);
  for(const [a,b] of parts){
   if(a>past+1)gap(k+1);
   for(let n=a;n<=b;n++){
    const m=items[n-1];k++;if(!m)continue;const who=m.who==='human'?'human':'other';
    out.push(`<div class="pg-says" data-who="${who}" ${h.from(k)} data-part="message:${n}"><p dir="${h.way(String(m.text||''))}">${said(String(m.text||''),h)}</p>${m.label?`<b class="pg-chip">${h.esc(m.label)}</b>`:''}</div>`)
   }
   past=b
  }
  if(past<Math.max(t.messages||0,items.length))gap(k);
  d.said=k;return out.join('')
 }
 const sounds=l=>[l.sound,l.then];
 function clips(d,l){
  const v=d.variant,flat=x=>x===undefined?[]:typeof x==='string'?[x]:Array.isArray(x)?x:flat(x[v]??Object.values(x)[0]);
  return sounds(l).flatMap(flat).map(x=>M.at(x,'sound')).filter(Boolean)
 }
 function hush(d){clearTimeout(d.next);for(const a of d.sounding||[]){a.onended=null;a.pause();a.remove()}d.sounding=[];d.el.querySelectorAll('.sounding').forEach(n=>n.classList.remove('sounding'))}
 function speak(d,k){
  hush(d);const at=d.page.lines.filter(x=>x.step===k),l=at.find(x=>clips(d,x).length);if(!l)return;
  const row=d.el.querySelector(`[data-part="line:${CSS.escape(l.id)}"]`),last=k>=Math.max(...d.page.lines.map(x=>x.step));
  d.sounding=clips(d,l).map(src=>{const a=document.createElement('audio');a.src=src;a.preload='auto';d.el.append(a);return a});
  row?.classList.add('sounding');
  d.sounding.forEach((a,i)=>a.onended=()=>{
   const next=d.sounding[i+1];if(next)d.next=setTimeout(()=>next.play().catch(()=>{}),450);
   else{row?.classList.remove('sounding');if(last)P.cue(d,'talk:end')}
  });
  d.sounding[0].play().catch(()=>row?.classList.remove('sounding'))
 }
 P.shape('talk',{
  html(p,h){
   if(p.talk)return chat(p,h,'');
   if(!p.lines.some(l=>l.who||l.sound))return h.page(p,h,h.lines(p,h)+h.slot(p),p.lines.length&&h.groups(p).length?'pg-two':'');
   const first=p.lines.find(l=>l.who)?.who,rows=p.lines.map(l=>`<div class="pg-says" data-who="${l.who&&l.who===first?'other':'human'}" ${h.from(l.step,l.until)||'data-s="0"'} data-part="line:${l.id}">${l.label?`<b class="pg-label pg-over">${h.esc(l.label)}</b>`:''}<p dir="${h.way(l.text)}">${h.esc(l.text)}</p>${l.sound||l.then?'<i class="pg-wave" aria-hidden="true"><s></s><s></s><s></s></i>':''}</div>`).join('');
   const names=(p.variants||[]).length>1?`<div class="pg-variants" data-part="variants">${p.variants.map(v=>`<button type="button" data-variant="${h.esc(v.id)}">${h.esc(v.label)}</button>`).join('')}</div>`:'';
   return h.page({...p,lines:[]},h,names+`<div class="pg-chat"><div class="pg-roll">${rows}</div></div>${h.slot(p)}`,'pg-stack pg-talk'+(h.groups(p).length?' pg-with':''))
  },
  mount(d,h){
   const p=d.page,on=()=>window.TALK.state().id===d.id?window.TALK.state().k:0;
   if(p.talk){
    const sig=d.sig,box=d.el.querySelector('.pg-roll');
    d.reading=read(p.talk).then(items=>{if(d.sig!==sig)return;box.innerHTML=write(d,h,items);P.repaint(d,on());document.fonts.ready.then(()=>size(d))})
     .catch(e=>{if(d.sig!==sig)return;box.innerHTML=`<div class="pg-lost">${h.esc(d.say.talk)}</div>`;console.warn('space: talk: '+e.message)});
    return
   }
   if(!d.el.querySelector('.pg-chat'))return;
   const has=v=>(p.variants||[]).some(x=>x.id===v);if(!has(d.variant)||d.asked0!==p.variant){d.variant=has(p.variant)?p.variant:p.variants?.[0]?.id;d.asked0=p.variant}
   const mark=()=>d.el.querySelectorAll('[data-variant]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.variant===d.variant)));mark();
   d.el.querySelectorAll('[data-variant]').forEach(b=>{
    for(const e of ['pointerup','pointerdown','touchend'])b.addEventListener(e,x=>x.stopPropagation());
    b.addEventListener('click',e=>{e.stopPropagation();d.variant=b.dataset.variant;mark();b.blur();const k=on();if(k)speak(d,k)})
   });
   roll(d,on());size(d);roll(d,on())
  },
  step(d,k,o){
   roll(d,k);
   if(d.page.talk){if(o.anim&&k>0&&k<=d.said){P.cue(d,'message:'+k);if(k===d.said)P.cue(d,'talk:end')}return}
   if(!d.el.querySelector('.pg-chat'))return;
   if(o.anim){if(k&&k!==o.prev)P.cue(d,'message:'+k);speak(d,k)}else hush(d)
  },
  repaint(d,k){roll(d,k)},
  leave(d){hush(d)}
 });
 window.SpaceTalk={clips,read}
})();
