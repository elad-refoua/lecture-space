
(() => {
 'use strict';
 const PER={L:[7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
  M:[10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28]};
 const BLOCKS={L:[1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],
  M:[1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49]};
 const LEVEL={L:1,M:0};
 const raw=v=>{let n=(16*v+128)*v+64;if(v>1){const a=Math.floor(v/7)+2;n-=(25*a-10)*a-55;if(v>6)n-=36}return n};
 const room=(v,e)=>Math.floor(raw(v)/8)-PER[e][v-1]*BLOCKS[e][v-1];
 const need=(n,v)=>Math.ceil((4+(v<10?8:16)+8*n)/8);
 const times=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=z<<1^(z>>>7)*0x11D;z^=(y>>>i&1)*x}return z};
 function divisor(n){const r=Array(n).fill(0);r[n-1]=1;let root=1;for(let i=0;i<n;i++){for(let j=0;j<n;j++){r[j]=times(r[j],root);if(j+1<n)r[j]^=r[j+1]}root=times(root,2)}return r}
 function rest(data,div){const r=div.map(()=>0);for(const b of data){const f=b^r.shift();r.push(0);div.forEach((c,i)=>r[i]^=times(c,f))}return r}
 const MASK=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
 function make(text,{ecc='auto',mask=-1}={}){
  const bytes=[...new TextEncoder().encode(String(text))],fit=e=>{for(let v=1;v<=40;v++)if(need(bytes.length,v)<=room(v,e))return v;return 0};
  if(ecc==='auto')ecc=(fit('M')||99)<=8?'M':'L';
  const v=fit(ecc);if(!v)throw Error('too long for a code: '+bytes.length+' bytes');
  const size=v*4+17,on=Array.from({length:size},()=>new Uint8Array(size)),fixed=on.map(r=>r.slice());
  const put=(x,y,d)=>{on[y][x]=d?1:0;fixed[y][x]=1},bit=(n,i)=>n>>>i&1;
  const bits=[],add=(n,len)=>{for(let i=len-1;i>=0;i--)bits.push(bit(n,i))};
  add(4,4);add(bytes.length,v<10?8:16);for(const b of bytes)add(b,8);
  const cap=room(v,ecc)*8;add(0,Math.min(4,cap-bits.length));add(0,(8-bits.length%8)%8);for(let p=0xEC;bits.length<cap;p^=0xEC^0x11)add(p,8);
  const words=[];for(let i=0;i<bits.length;i+=8)words.push(parseInt(bits.slice(i,i+8).join(''),2));
  const nb=BLOCKS[ecc][v-1],per=PER[ecc][v-1],all=Math.floor(raw(v)/8),short=nb-all%nb,len=Math.floor(all/nb),div=divisor(per),blocks=[];
  for(let i=0,k=0;i<nb;i++){const d=words.slice(k,k+=len-per+(i<short?0:1)),c=rest(d,div);if(i<short)d.push(null);blocks.push(d.concat(c))}
  const out=[];for(let i=0;i<blocks[0].length;i++)for(const b of blocks)if(b[i]!==null)out.push(b[i]);
  for(let i=0;i<size;i++){put(6,i,i%2===0);put(i,6,i%2===0)}
  for(const [cx,cy] of [[3,3],[size-4,3],[3,size-4]])for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const d=Math.max(Math.abs(x),Math.abs(y)),a=cx+x,b=cy+y;if(a>=0&&b>=0&&a<size&&b<size)put(a,b,d!==2&&d!==4)}
  const spots=[];if(v>1){const n=Math.floor(v/7)+2,step=Math.floor((v*8+n*3+5)/(n*4-4))*2;spots.push(6);for(let p=size-7,i=0;i<n-1;i++,p-=step)spots.splice(1,0,p)}
  spots.forEach((cx,i)=>spots.forEach((cy,j)=>{const z=spots.length-1;if(i===0&&j===0||i===0&&j===z||i===z&&j===0)return;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)put(cx+x,cy+y,Math.max(Math.abs(x),Math.abs(y))!==1)}));
  const format=m=>{const d=LEVEL[ecc]<<3|m;let r=d;for(let i=0;i<10;i++)r=r<<1^(r>>>9)*0x537;const f=(d<<10|r)^0x5412;
   for(let i=0;i<=5;i++)put(8,i,bit(f,i));put(8,7,bit(f,6));put(8,8,bit(f,7));put(7,8,bit(f,8));for(let i=9;i<15;i++)put(14-i,8,bit(f,i));
   for(let i=0;i<8;i++)put(size-1-i,8,bit(f,i));for(let i=8;i<15;i++)put(8,size-15+i,bit(f,i));put(8,size-8,1)};
  format(0);
  if(v>=7){let r=v;for(let i=0;i<12;i++)r=r<<1^(r>>>11)*0x1F25;const f=v<<12|r;for(let i=0;i<18;i++){const a=size-11+i%3,b=Math.floor(i/3);put(a,b,bit(f,i));put(b,a,bit(f,i))}}
  let i=0;for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let n=0;n<size;n++)for(let j=0;j<2;j++){const x=right-j,y=(right+1&2)===0?size-1-n:n;if(!fixed[y][x]&&i<out.length*8){on[y][x]=bit(out[i>>>3],7-(i&7));i++}}}
  const flip=m=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!fixed[y][x]&&MASK[m](x,y)===0)on[y][x]^=1};
  if(mask<0){let best=1e9;for(let m=0;m<8;m++){flip(m);format(m);const p=penalty(on,size);if(p<best){best=p;mask=m}flip(m)}}
  flip(mask);format(mask);
  return {size,version:v,ecc,mask,bytes:bytes.length,rows:on.map(r=>[...r].join('')),dark:(x,y)=>x>=0&&y>=0&&x<size&&y<size&&on[y][x]===1}
 }
 function penalty(on,n){
  let p=0,dark=0;const L='10111010000',R='00001011101';
  for(const at of [(a,b)=>on[a][b],(a,b)=>on[b][a]])for(let a=0;a<n;a++){
   let run=0,was=-1,line='';for(let b=0;b<n;b++){const c=at(a,b);line+=c;if(c===was){run++;if(run===5)p+=3;else if(run>5)p++}else{was=c;run=1}}
   for(let b=0;b+11<=n;b++){const s=line.substr(b,11);if(s===L||s===R)p+=40}
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){dark+=on[y][x];if(x+1<n&&y+1<n&&on[y][x]===on[y][x+1]&&on[y][x]===on[y+1][x]&&on[y][x]===on[y+1][x+1])p+=3}
  return p+Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10
 }
 function boxes(q){
  const done=new Set(),out=[],free=(x,y)=>q.dark(x,y)&&!done.has(y*q.size+x);
  for(let y=0;y<q.size;y++)for(let x=0;x<q.size;x++){
   if(!free(x,y))continue;let w=1,h=1;while(free(x+w,y))w++;
   grow:while(y+h<q.size){for(let i=0;i<w;i++)if(!free(x+i,y+h))break grow;h++}
   for(let b=0;b<h;b++)for(let a=0;a<w;a++)done.add((y+b)*q.size+x+a);out.push([x,y,w,h])
  }
  return out
 }
 const QUIET=4;
 const svg=(q,ink='#0d1c28')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${q.size+2*QUIET} ${q.size+2*QUIET}" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff" d="M0 0h${q.size+2*QUIET}v${q.size+2*QUIET}H0z"/><path fill="${ink}" d="${boxes(q).map(([x,y,w,h])=>`M${x+QUIET} ${y+QUIET}h${w}v${h}h-${w}z`).join('')}"/></svg>`;
 const api={make,boxes,svg,QUIET};
 if(typeof window!=='undefined')window.JourneyQR=api;if(typeof module!=='undefined')module.exports=api
})();
