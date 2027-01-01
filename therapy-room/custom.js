'use strict';
const podcastDefaults={title:'שיחה להאזנה',text3:'מה שמעתם בשיחה?',bold:'המילים',text4:'איזה משפט נשאר איתכם?',bold2:'הקול',text5:'מה שמעתם בטון הדיבור?',bold3:'השיחה',text6:'מה הייתם רוצים לשאול את הדוברים?'};
function renderPersonal(a){
 const el=$('#custom'),m=a.media,f=a.fields;
 el.hidden=false;el.innerHTML=`<section class="plain ${a.bright?'bright':''}"><div class="words"><strong>${esc(f.caption)}</strong><h2>${esc(f.title)}</h2><p>${esc(f.body)}</p></div></section>`;
 const slide=el.firstElementChild;
 if(m){
  const isVideo=m.url.startsWith('data:video/')||SpaceMedia.file(m.url,'film');
  const player=document.createElement(isVideo?'video':'img');
  player.src=m.url;slide.prepend(player);
  if(isVideo){
    player.controls=true;player.playsInline=true;player.preload='metadata';
    slide.insertAdjacentHTML('beforeend','<div class="mediaBar"><button class="sel">1×</button><button>1.5×</button><button>2×</button></div>');
    $$('.mediaBar button').forEach(b=>b.onclick=()=>{player.playbackRate=parseFloat(b.textContent);$$('.mediaBar button').forEach(x=>x.classList.toggle('sel',x===b))});
  }
  if(f.title||f.caption||f.body)slide.querySelector('.words').style.textShadow='0 1px 12px #000,0 2px 30px #000';
 }
 el.ondblclick=e=>{if(!S.show&&e.target.nodeName!=='VIDEO'){tab('text');$('#fields [data-field="title"]')?.focus()}}
}
