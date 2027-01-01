
(() => {
 'use strict';
 const P=window.SpacePages;if(!P||!window.TALK)return;
 P.shape('sides',(p,h)=>{
  const at=p.lines.findIndex(l=>l.side),heads=p.sides&&(p.sides.a||p.sides.b);
  if(at<0&&!heads)return h.page(p,h,h.lines(p,h)+h.slot(p),p.lines.length&&h.groups(p).length?'pg-two':'');
  const none=p.lines.filter(l=>!l.side),above=p.lines.slice(0,Math.max(0,at)).filter(l=>!l.side),below=none.filter(l=>!above.includes(l));
  const column=s=>`<section class="pg-column" data-side="${s}">${h.text('h2','sides:'+s,p.sides?.[s])}${h.lines(p,{...h,line:{over:true}},p.lines.filter(l=>l.side===s))}</section>`;
  const own=p.lines.filter(l=>l.side),from=heads?0:Math.min(...own.map(l=>l.step)),ends=own.map(l=>l.until||0),out=!heads&&own.length&&ends.every(Boolean)?Math.max(...ends):0;
  return h.page(p,h,h.lines(p,h,above)+`<div class="pg-sides" data-flow ${h.from(from,out)}>${column('a')}${column('b')}</div>`+h.lines(p,h,below)+h.slot(p),'pg-stack')
 });
 P.shape('quote',(p,h)=>{
  const q=p.quote?`<blockquote class="pg-quoted">${h.text('p','quote',p.quote)}${h.text('p','by',p.by)}</blockquote>`:h.text('p','by',p.by);
  return h.page(p,h,`<div class="pg-saying">${q}${h.lines(p,h)}</div>`+h.slot(p),h.groups(p).length?'pg-two':'')
 });
 P.shape('number',(p,h)=>{
  const n=p.number?`<div class="pg-count">${h.text('p','number',p.number)}${p.prelim?`<span class="pg-prelim">${h.esc(h.say.prelim)}</span>`:''}${h.text('p','caption',p.caption)}</div>`:h.text('p','caption',p.caption);
  return h.page(p,h,n+h.lines(p,h)+h.slot(p),'pg-counted')
 })
})();
