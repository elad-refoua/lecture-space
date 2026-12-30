'use strict';
const exhibits={
 '11':{name:'',textOnly:true},
 '04b':{name:'',textOnly:true},
 '01r':{name:''},
 '07v':{name:'',slots:{right:'מסך ימין',left:'מסך שמאל'}},
 '10b':{name:''}
};
const letterFields=[['original','המכתב',540],['translation','תרגום',300],['explanation','מה צריך לעשות',300]];
const selectedMode=a=>a?.display||(exhibits[a?.id]?'scene':'flat');
function displayMode(a){return S.d?.spatial?selectedMode(a):'flat'}
function replacementNotes(a){
 if(a.id==='10s'&&a.mediaSlots?.song)return ['',''];
 if(a.id==='10b'&&a.letter)return ['','','',''];
 if(a.id==='07v'&&a.mediaSlots)return ['','','',''];
 if(a.id==='09'&&a.mediaSlots?.call)return ['','',''];
 if(a.id==='08'&&a.mediaSlots)return ['','','','']
}
function normalizeExhibit(s,a){
 if(s.display==='projection'||s.display==='flat'||(s.display==='scene'&&exhibits[a.id]))a.display=s.display;
 if(s.letter&&a.id==='10b'){
  a.letter={};
  for(const [key,max] of letterFields){
   const txt=s.letter[key];
   if(typeof txt!=='string'||!txt.trim()||txt.length>max)throw Error('יש לבדוק את שדות המכתב');
   a.letter[key]=txt
  }
 }
 if(!s.mediaSlots||!exhibits[a.id]?.slots)return;
 for(const [key,val] of Object.entries(s.mediaSlots)){
  if(!Object.hasOwn(exhibits[a.id].slots,key))continue;
  const kind=a.id==='07v'?'film':'sound';
  if(!SpaceMedia.ok(val?.url,kind))throw Error('סוג קובץ לא מתאים להדגמה');
  const slot={url:val.url,name:String(val.name||'').slice(0,256)};
  if(a.id==='07v'){
   slot.label=String(val.label||'').slice(0,26);slot.detail=String(val.detail||'').slice(0,90)
  }
  (a.mediaSlots??={})[key]=slot
 }
}
let rehearsal=null;
const onRoute=a=>!a.hidden&&(!rehearsal||!!exhibits[a.id]);
function roomLens(layer,item,time,amount,shift,active,brightness=1,inside=false){
 const mode=displayMode(item);
 if(mode==='scene'){
  lens(layer,item.room,time,0,shift,false,1,false);
  if(active){
   const release=layer===nearSet;
   const z=release?.57+.43*amount:1;
   const q=fullQuad.map((v,i)=>.5+(v-.5)*z+(i%2?-.025*(1-z):shift));
   const visibility=release?smooth(unit(amount*1.55)):smooth(unit(amount/.88));
   project(item.room,q,0,brightness*visibility)
  }
  return
 }
 lens(layer,item.room,time,mode==='projection'?amount*.78:amount,shift,active,brightness,inside)
}
function restStage(){
 if(S.busy)return;
 const a=current();
 if(displayMode(a)!=='projection'){
  if(stageEl.classList.contains('projected'))cancelMovie();
  return
 }
 stageEl.classList.add('projected');
 theatre.hidden=false;
 nearSet.hidden=post.hidden=movie.hidden=$('#chapter').hidden=true;
 farSet.hidden=false;
 const shot=base+a.room+'.jpg';
 if($('#plate').getAttribute('src')!==shot)$('#plate').src=shot;
 roomLens(farSet,a,2.5,1,0,true,1,a.room==='lobby')
}
