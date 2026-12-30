
window.NEARBY=(() => {
 'use strict';
 const NAMES=['src','poster','preload'];
 const far=html=>typeof html!=='string'?html:html.replace(/<(img|video|audio)\b[^>]*>/g,(tag,kind)=>kind==='img'?tag.replace(/\ssrc=/,' data-near-src='):
  (/\spreload=/.test(tag)?tag:tag.replace(/^<\w+/,'$& preload="metadata"')).replace(/\sposter=/,' data-near-poster=').replace(/\spreload="(auto|metadata)"/,' preload="none" data-near-preload="$1"'));
 function near(x){
  const el=typeof x==='string'?document.getElementById('s'+x):x;if(!el||el.dataset.near)return;el.dataset.near='1';
  for(const name of NAMES)for(const n of el.querySelectorAll('[data-near-'+name+']')){n.setAttribute(name,n.getAttribute('data-near-'+name));n.removeAttribute('data-near-'+name)}
 }
 return {far,near}
})();
