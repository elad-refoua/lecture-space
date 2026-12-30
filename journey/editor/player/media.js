
(() => {
 'use strict';
 const DATA={film:/^data:video\/(mp4|webm);base64,/i,sound:/^data:audio\/[\w.+-]+;base64,/i,picture:/^data:image\/(png|jpeg|webp);base64,/i,
  podcast:/^data:(audio|video)\/[a-z0-9.+-]+;base64,/i,talk:/^data:application\/json;(charset=utf-8;)?base64,/i};
 const EXT={film:'mp4|webm',sound:'mp3|m4a|wav|ogg|aac|flac|opus|webm',picture:'png|jpe?g|webp|gif',talk:'json'};EXT.podcast=EXT.sound+'|mp4';
 const FILE=Object.fromEntries(Object.entries(EXT).map(([k,x])=>[k,new RegExp('^media/[\\w-]{1,80}\\.(?:'+x+')$','i')]));
 const LOST=/^media:[\w-]{1,80}$/;
 const kinds=kind=>kind?[kind]:Object.keys(DATA);
 const up=/\/core_2026-12-22\/[^/]*$/.test(location.pathname)?'../':'';
 const file=(url,kind)=>typeof url==='string'&&kinds(kind).some(k=>FILE[k].test(url));
 const data=(url,kind)=>typeof url==='string'&&kinds(kind).some(k=>DATA[k].test(url));
 const lost=url=>typeof url==='string'&&LOST.test(url);
 const at=(url,kind)=>file(url,kind)?up+url:data(url,kind)?url:'';
 let context=null;
 function listener(audio){
  let from=null,ear=null,box=null,loud=.02,failed=false;
  return t=>{
   if(failed||audio.paused||audio.ended)return null;
   try{
    const src=audio.currentSrc;
    if(from!==src||!ear){
     const stream=(audio.captureStream||audio.mozCaptureStream).call(audio);
     if(!stream.getAudioTracks().length)return null;
     context??=new AudioContext();
     ear=context.createAnalyser();ear.fftSize=2048;box=new Float32Array(ear.fftSize);
     context.createMediaStreamSource(stream).connect(ear);from=src;loud=.02
    }
    if(context.state!=='running'){context.resume().catch(()=>{});return null}
    ear.getFloatTimeDomainData(box);
    let sum=0;for(const x of box)sum+=x*x;
    const now=Math.sqrt(sum/box.length);
    loud=Math.max(now,loud*.9995,.004);
    return Math.max(0,Math.min(1,(now/loud-.05)/.95))**.68
   }catch{failed=true;return null}
  }
 }
 const ask=new URLSearchParams(location.search),edit=false;
 window.SpaceMedia={edit,ok:(url,kind)=>file(url,kind)||data(url,kind)||lost(url),at,lost,file,listener,get context(){return context}}
})();
