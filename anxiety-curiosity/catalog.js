'use strict';
function card(a,index,selected=false){
 return `<button data-card="${index}" class="${selected?'sel':''}" aria-pressed="${selected}" title="${esc(label(a))}">${picture(a)}<span class="num">${index+1}</span><span class="itemName">${esc(label(a))}</span><span class="meta">${esc(group(a))}${a.id==='01r'?' · פודקאסט':''}</span></button>`
}
