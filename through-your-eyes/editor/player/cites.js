
(() => {
 'use strict';
 const P=window.SpacePages,T=window.TALK;if(!P||!T)return;
 const BIG=40,LEAST=30,FLOOR=24,FOOT=20,MARGIN=20;
 function fit(c){
  const all=[...c.querySelectorAll('.ln')];if(!all.length||!c.offsetParent)return;
  c.classList.remove('hall');c.style.cssText='';c.removeAttribute('dir');for(const n of all){n.dataset.full??=n.textContent;n.textContent=n.dataset.full;delete n.dataset.more}
  const now=all.filter(n=>getComputedStyle(n).display!=='none'&&(n.dataset.s===undefined||n.classList.contains('in'))&&!n.classList.contains('out'));if(!now.length)return;
  const room=c.offsetHeight+parseFloat(getComputedStyle(c).bottom)-FOOT+MARGIN,en=now.every(n=>n.classList.contains('en')),both=!en&&now.some(n=>n.classList.contains('en'));
  c.classList.add('hall');c.style.bottom=FOOT+'px';if(en)c.dir='ltr';c.classList.toggle('apart',both&&now.length===2);c.classList.toggle('mixed',both&&now.length>2);now.slice(0,-1).forEach(n=>n.dataset.more='');
  const good=(s,rows)=>{c.style.fontSize=s+'px';return c.offsetHeight<=room+1&&(!rows||c.offsetHeight<=rows*s*1.15+14)};
  for(const [much,from,to,rows] of [[1,BIG,BIG-4,2],[2,BIG,LEAST,2],[2,LEAST-1,FLOOR,0]]){for(const n of now)n.textContent=P.short(n.dataset.full,much);for(let s=from;s>=to;s--)if(good(s,rows))return}
  c.classList.remove('hall','apart','mixed');c.style.cssText='';c.removeAttribute('dir');for(const n of all){n.textContent=n.dataset.full;delete n.dataset.more}
 }
 const wait=new Set();let soon=0;
 const ask=c=>{wait.add(c);soon||=requestAnimationFrame(()=>{soon=0;for(const x of wait)if(x.closest('.screen.active'))fit(x);wait.clear()})};
 const home=document.getElementById('screens'),of=n=>n.classList.contains('ln')?n.closest('.cite'):n.classList.contains('screen')&&!n.classList.contains('pg')?n.querySelector('.cite'):null;
 if(home)new MutationObserver(all=>{for(const m of all){const c=of(m.target);if(c)ask(c)}}).observe(home,{subtree:true,attributes:true,attributeFilter:['class']});
 document.fonts.ready.then(()=>{const c=document.querySelector('.screen.active:not(.pg) .cite');if(c)ask(c)});
 window.SpaceCites={fit}
})();
