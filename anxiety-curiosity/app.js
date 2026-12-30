'use strict';
const icons={
 play:'M6 4l14 8-14 8z',down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',left:'M20 12H4m7 7-7-7 7-7',right:'M4 12h16m-7-7 7 7-7 7',x:'M5 5l14 14M5 19 19 5',plus:'M12 4v16M4 12h16',
 notes:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',stack:'M12 3 2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5',
 check:'m4 12 5 5L20 6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 pen:'M4 15 16 3l5 5L9 20l-6 1zM13 6l5 5',folder:'M2 6V4h7l3 3h10v13H2zM2 10h20',
 save:'M4 3h12l4 4v14H4zM8 3v7h8V3M8 21v-7h8v7',
 undo:'M4 10h10a6 6 0 1 1 0 12M9 5l-5 5 5 5',redo:'M20 10H10a6 6 0 1 0 0 12M15 5l5 5-5 5',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 copy:'M8 8h13v13H8zM16 5V3H3v13h2',trash:'M3 6h18M5 6l1 15h12l1-15M9 6V3h6v3M10 10v7M14 10v7',
 full:'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',drag:'M9 6h.1M15 6h.1M9 12h.1M15 12h.1M9 18h.1M15 18h.1',
 audio:'M3 10v4M7 6v12M12 2v20M17 5v14M21 9v6',swap:'M3 7h18l-5-5M21 17H3l5 5',
 download:'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5'
};
function svg(key){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[key]||icons.notes}" ${key==='drag'?'style="stroke-width:3"':''}/></svg>`}
function icon(k){return `<i data-i="${k}">${svg(k)}</i>`}
$$('[data-i]').forEach(el=>el.innerHTML=svg(el.dataset.i));
$$('button[title]').forEach(el=>el.setAttribute('aria-label',el.title));
function picture(a){
 const url=source(a)?.thumb;
 if(url)return `<div class="pic"><img src="${esc(url)}" loading="lazy" decoding="async" alt=""></div>`;
 const el=a.media?(a.media.url.startsWith('data:image/')?`<img alt="" src="${esc(a.media.url)}">`:icon('play')):`<span>${esc(label(a).slice(0,25))}</span>`;
 return `<div class="pic">${el}</div>`
}
function openDialog(name,html,actions=[],wide=false){
 const d=$('#dialog');d.classList.toggle('wide',wide);$('#dialogtitle').textContent=name;$('#dialogbody').innerHTML=html;
 const foot=$('#dialogfoot');foot.replaceChildren();
 for(const [text,fn,style=''] of actions){
  const b=document.createElement('button');b.textContent=text;b.className=style;b.onclick=fn;foot.append(b)
 }
 if(!d.open)d.showModal()
}
function closeDialog(){$('#dialog').close()}
$('#close').onclick=closeDialog;
$('#dialog').onclose=()=>{if(!$('#dialog').open){$('#dialogbody').replaceChildren();$('#dialogfoot').replaceChildren()}};
