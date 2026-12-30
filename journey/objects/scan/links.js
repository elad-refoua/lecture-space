
(() => {
 'use strict';
 const KINDS=['paper','preprint','source','film','page','demo','module'];
 const LOCKED=[];
 const SECRET=/(^|[?&#;_-])(pw|pwd|pass|password|passwd|passcode|token|access_token|api_?key|key|secret|sig|signature|auth|session|sid)=/i;
 const local=h=>!h.includes('.')||h.includes(':')||/^(127|10|0|169\.254|192\.168|172\.(1[6-9]|2\d|3[01])|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7]))\./.test(h)||/^\d+(\.\d+){3}$/.test(h)||/(^|\.)(localhost|local|lan|home|internal|intranet|corp|test|invalid|example|onion|arpa)$/.test(h)||NEAR.test(h);
 const NEAR=/(^|\.)(localdomain|private|workgroup|intra|fritz\.box|speedport\.ip|easy\.box|plex\.direct|ts\.net|tplinkwifi\.net|routerlogin\.(net|com)|asusrouter\.com|router\.asus\.com)$/;
 const HOME=/(^|\.)(nip\.io|sslip\.io|xip\.io|localtest\.me|lvh\.me|vcap\.me|lacolhost\.com|localho\.st|loopback\.jp|yoogle\.com|traefik\.me|backname\.io)$/;
 const PUBLIC=['arxiv.org','blacklight.science','blog.google','code.claude.com','deepmind.google','deploymentsafety.openai.com','doi.org','eladrefoua.com','en.wikipedia.org','epoch.ai','github.com','hbr.org','health.ucdavis.edu','huggingface.co','lifearchitect.ai','mentalhealth-uk.org','mentiverse.ai','metr.org','news.mit.edu','openai.com','osf.io','palisaderesearch.org','pubmed.ncbi.nlm.nih.gov','support.google.com','techcrunch.com','www.acronis.com','www.akingump.com','www.anthropic.com','www.artificialthird.com','www.bbc.com','www.bemyeyes.com','www.elysee.fr','www.figure.ai','www.gov.il','www.hebpsy.net','www.ic3.gov','www.ipd.uw.edu','www.kolzchut.org.il','www.lunduniversity.lu.se','www.mako.co.il','www.nature.com','www.nobelprize.org','www.oneusefulthing.org','www.psychology.org.il','www.redwoodresearch.org','www.sciencedirect.com','www.scientificamerican.com','www.theguardian.com','www.who.int','www.ynet.co.il','www.youtube.com','x.com'];
 const TWINS=Object.fromEntries('аa ɑa αa еe εe оo οo օo рp ρp сc ϲc уy үy γy хx ѕs іi ıi ιi јj ӏl ԁd һh кk κk мm тt τt вb νv ոn ωw ԝw ԛq'.split(' ').map(x=>[x[0],x[1]])),latin=t=>[...t].map(c=>TWINS[c]||c).join('');
 const KEY_WORDS=new Set('pw pwd pass password passwd passcode passphrase token key secret sig signature auth session sid jwt bearer credential credentials ticket otp'.split(' '));
 const KEY_PARTS=/password|passwd|passphrase|passcode|token(?!s)|secret|credential|sess(ion)?id|signature|(api|auth|access|resource|private|sharing|license)[-_]?key|bearer|jwt|authuser_key|סיסמ|מפתח/;
 const read=new TextDecoder('utf-8',{ignoreBOM:true}),undo=t=>t.replace(/(?:%[0-9a-f]{2})+/gi,m=>read.decode(Uint8Array.from(m.slice(1).split('%'),x=>parseInt(x,16))));
 function far(text,deep=4){const out=[];for(let i=0;i<deep;i++){out.push(text);const was=text;text=undo(text);if(text===was)return out}out.push(text);return out}
 const keyIn=tail=>far(tail).some(text=>[...text.matchAll(/(?:^|[?&;#/])([^?&;#/=]{1,200})=/g)].some(([,name])=>{
  const low=name.toLowerCase();return [...(name.match(/[A-Z]+(?![a-z])|[A-Z]?[a-z]+/g)||[]).map(p=>p.toLowerCase()),...low.split(/[^a-z]+/)].some(p=>KEY_WORDS.has(p))||KEY_PARTS.test(low)}));
 const shut=(host,path)=>far(path).some(text=>{const out=[];for(const p of text.toLowerCase().split(/[/\\]+/)){if(p==='..')out.pop();else if(p!==''&&p!=='.')out.push(p)}const at=host+'/'+out.join('/');return LOCKED.some(x=>at.startsWith(x))});
 function puny(t){
  let n=128,i=0,bias=72;const cut=t.lastIndexOf('-'),out=[...t.slice(0,Math.max(0,cut))],s=t.slice(cut+1);
  for(let at=0;at<s.length;){const old=i;let w=1;for(let k=36;;k+=36){if(at>=s.length)return null;const c=s.charCodeAt(at++),d=c>=48&&c<=57?c-22:c>=97&&c<=122?c-97:99;if(d>35)return null;i+=d*w;const m=k<=bias?1:k>=bias+26?26:k-bias;if(d<m)break;w*=36-m}
   const len=out.length+1;let delta=old===0?Math.floor((i-old)/700):(i-old)>>1;delta+=Math.floor(delta/len);let k=0;while(delta>455){delta=Math.floor(delta/35);k+=36}bias=k+Math.floor(36*delta/(delta+38));n+=Math.floor(i/len);i%=len;out.splice(i++,0,String.fromCodePoint(n))}
  return out.join('')
 }
 function lookalike(host){
  const bare=h=>h.replace(/^www\./,''),known=h=>PUBLIC.includes(h)||PUBLIC.includes('www.'+h);if(known(host))return null;
  const seen=[];for(const l of host.split('.')){const x=l.startsWith('xn--')?puny(l.slice(4)):l;if(x===null)return host;seen.push(x)}
  for(const l of seen)if(/\p{Script=Latin}/u.test(l)&&/[\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Armenian}]/u.test(l))return latin(l);
  const whole=seen.join('.'),plain=latin(whole);if(plain!==whole&&known(plain))return plain;
  const alike=h=>bare(h).replace(/[i1]/g,'l').replace(/0/g,'o').replace(/rn/g,'m').replace(/vv/g,'w');
  return PUBLIC.find(p=>alike(p)===alike(plain)&&bare(p)!==bare(host))||PUBLIC.find(p=>p.includes('.')&&(host.startsWith(p+'.')||host.startsWith(bare(p)+'.')))||null
 }
 function beyond(u,host,deep=0){
  if(HOME.test(host))return 'leads on: this name answers with a private address';
  const twin=lookalike(host);if(twin)return 'looks like another address: '+twin;
  let text=u.pathname.slice(1)+u.search+u.hash;const seen=new Set();
  for(let n=0;n<4&&!seen.has(text);n++){
   seen.add(text);if(SECRET.test(text)||keyIn(text))return 'carries a key or a password';
   for(const m of text.matchAll(/(?<![A-Za-z])(https?|ftps?|wss?|file|javascript|data|blob):/gi)){
    const inner=text.slice(m.index).split(/[\s"<>]/)[0],kind=m[1].toLowerCase();
    if(kind!=='http'&&kind!=='https'){if(kind==='data'&&!/^data:[\p{L}\p{N}_/+.-]*[;,]/iu.test(inner))continue;return 'leads on: not a web address'}
    if(!/^https?:[/\\]/i.test(inner)&&!(m.index>0&&text[m.index-1]==='='))continue;
    const why=closed(inner,deep);if(why)return why
   }
   for(const [,v] of text.matchAll(/[=/#]([/\\]{2}[^&\s]+)/g)){const why=closed('https:'+v,deep);if(why)return why}
   for(const [,v] of text.matchAll(/=([^&#;\s]+)/g))
    if(/^(?:[^/@\\]*@)?((?:localhost|[0-9a-z.-]+\.(?:local|lan|home|internal|intranet|corp|localdomain|private|workgroup|intra|plex\.direct|ts\.net)|(?:[0-9a-z-]+\.)*(?:fritz\.box|speedport\.ip|easy\.box)|(?:0x[0-9a-f]+|[0-9]+)(?:\.(?:0x[0-9a-f]+|[0-9]+)){3}|\[[0-9a-f:.]+\]))(?=[:/\\?]|$)/i.test(v))return 'leads on: a local or private address';
   text=undo(text)
  }
  return null
 }
 function rough(text){
  const front=/^https?:[/\\]*([^/\\?#]*)/i.exec(text)?.[1]||'',at=front.lastIndexOf('@'),h=front.slice(at+1).replace(/:[0-9]*$/,'').toLowerCase().replace(/\.+$/,'');
  if(at>=0&&!['',':'].includes(front.slice(0,at)))return 'leads on: carries a name or a password';
  return local(h)&&(h.includes('.')||h.includes(':')||h==='localhost')?'leads on: a local or private address':null
 }
 function closed(text,deep){
  let v;try{v=new URL(text)}catch{return rough(text)}
  const h=v.hostname.toLowerCase().replace(/\.+$/,'');
  if(v.username||v.password)return 'leads on: carries a name or a password';
  if(local(h))return h.includes('.')||h.includes(':')||h==='localhost'?'leads on: a local or private address':null;
  if(v.port)return 'leads on: an address with a port';
  if(shut(h,v.pathname))return 'leads on: opens only with a password';
  const more=deep<3?beyond(v,h,deep+1):'leads on: too many addresses inside each other';
  return more&&(more.startsWith('leads on')?more:'leads on: '+more)
 }
 function judge(link){
  if(!link||typeof link!=='object')return {why:'no link'};
  if(link.gate!=='public')return {why:link.gate==='ask'?"waits for Elad's yes":'no gate is written'};
  let u;try{u=new URL(String(link.url).trim())}catch{return {why:'not an address'}}
  if(u.protocol!=='https:'&&u.protocol!=='http:')return {why:'not a web address'};
  if(u.username||u.password)return {why:'carries a name or a password'};
  const host=u.hostname.toLowerCase().replace(/\.$/,'');
  if(local(host))return {why:'a local or private address'};
  if(u.port)return {why:'an address with a port'};
  let open=u.search+u.hash;try{open+=' '+decodeURIComponent(open)}catch{}
  if(SECRET.test(u.search)||SECRET.test(u.hash)||SECRET.test(open)||keyIn(u.search+u.hash))return {why:'carries a key or a password'};
  if(shut(host,u.pathname))return {why:'opens only with a password'};
  if(!String(link.he||link.en||'').trim())return {why:'has no plain name'};
  const why=beyond(u,host);return why?{why}:{href:u.href}
 }
 const open=(links,most=3)=>(Array.isArray(links)?links:[]).map(l=>({...l,...judge(l)})).filter(l=>l.href).slice(0,most);
 const name=(link,lang='he')=>String((lang==='en'?link.en||link.he:link.he||link.en)||'').trim();
 function written(href,most=64){
  const u=new URL(href);let t=u.host.replace(/^www\./,'')+u.pathname+u.search+u.hash;
  try{t=decodeURI(t)}catch{}
  t=t.replace(/\/$/,'');return t.length<=most?t:u.host.replace(/^www\./,'')+'/\u2026'
 }
 const api={KINDS,judge,open,name,written};
 if(typeof window!=='undefined')window.JourneyLinks=api;if(typeof module!=='undefined')module.exports=api
})();
