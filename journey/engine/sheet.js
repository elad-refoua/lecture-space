
(() => {
 'use strict';
 const {T,V,mix}=window.JourneyKit;
 const RATIO=16/9;
 function make(width=3.2){
  const root=new T.Group(),h=width/RATIO;
  const u={live:{value:0},bright:{value:1},paper:{value:new T.Color('#efe4cf')},fogColor:{value:new T.Color()},fogDensity:{value:0},veil:{value:0}};
  const hole=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:u,blending:T.NoBlending,
   vertexShader:'varying float z;varying vec2 u0;void main(){u0=uv;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}',
   fragmentShader:`varying float z;varying vec2 u0;uniform float live,fogDensity,bright,veil;uniform vec3 paper,fogColor;
    void main(){float f=1.-exp(-fogDensity*fogDensity*z*z);vec2 q=u0-.5;
     vec3 card=paper*bright*(.5-.45*dot(q,q));vec3 c=mix(card,fogColor,f);float w=(1.-veil)*(1.-f),a=1.-live*w;
     // veil: the evening lies on the slide too, so a white page does not glare against the dusk. 0 where the slide fills the hall
     // (it only darkens, with a breath of warmth: added light lifted the dark letters and cost a fifth of their contrast)
     gl_FragColor=vec4(mix(c,fogColor*f+vec3(.012,.007,.004)*veil,live),a);}`}));
  hole.scale.set(width*.9985,h*.9985,1);root.add(hole);
  const back=new T.Mesh(new T.PlaneGeometry(width+.03,h+.03),new T.MeshStandardMaterial({color:'#8f7a5a',roughness:.9,side:T.DoubleSide}));
  back.position.z=-.025;back.castShadow=true;root.add(back);
  const rim=new T.MeshBasicMaterial({color:new T.Color('#ffd9a0').multiplyScalar(1.15)});
  const bar=(x,y,w,t)=>{const m=new T.Mesh(new T.BoxGeometry(w,t,.03),rim);m.position.set(x,y,-.008);root.add(m)};
  const e=.012;bar(0,h/2+e/2,width+2*e,e);bar(0,-h/2-e/2,width+2*e,e);bar(width/2+e/2,0,e,h);bar(-width/2-e/2,0,e,h);
  const pool=new T.Mesh(new T.PlaneGeometry(width*1.5,2.6),new T.MeshBasicMaterial({map:window.JourneyKit.soft(),color:'#ffe2b4',transparent:true,opacity:.16,depthWrite:false,
   blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}));
  pool.rotation.x=-Math.PI/2;root.add(pool);
  const amber=new T.Color('#ffd9a0'),wood=new T.Color('#4a3626');
  return {root,width,height:h,uniforms:u,rim,pool,
   sit(paper,{pool:a=1,rim:b=1,shade:c=1}={}){
    rim.color.copy(amber).multiplyScalar(.35+.8*paper);if(b!==1)rim.color.lerp(wood.clone().multiplyScalar(.35+.8*paper),1-b);
    pool.material.opacity=(.05+.12*(1-paper))*a;pool.visible=a>0;back.castShadow=c>0},
   from(p){const y=root.rotation.y,on=Math.sin(y)*(p.x-root.position.x)+Math.cos(y)*(p.z-root.position.z)>0;for(const c of root.children)if(c!==pool)c.visible=on},
   place(at,yaw,floor){root.position.copy(at);root.rotation.y=yaw;pool.position.set(0,floor-at.y+.03,.75);root.updateMatrixWorld(true)},
   corners(){return [[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,y])=>V(x*width/2,y*h/2,0).applyMatrix4(root.matrixWorld))},
   matrix(cam,{x=0,y=0,s=1}={}){
    const w=root.matrixWorld,at=(a,b)=>new T.Vector4(a*width/2,b*h/2,0,1).applyMatrix4(w).applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix);
    const o=at(-1,1),r=at(1,1),d=at(-1,-1),e=at(1,-1);if(Math.max(o.w,r.w,d.w,e.w)<.08)return null;
    const n=V(0,0,1).transformDirection(w),c=V().setFromMatrixPosition(w);if(n.dot(cam.position.clone().sub(c))<=.001)return null;
    const col=(p,k)=>[(x*p.w+s*800*(p.x+p.w))/k,(y*p.w+s*450*(p.w-p.y))/k,0,p.w/k],u=r.clone().sub(o),v=d.clone().sub(o),q=Math.max(o.w,.05);
    return 'matrix3d('+[...col(u,1600*q),...col(v,900*q),0,0,1,0,...col(o,q)].map(t=>+t.toPrecision(12)).join(',')+')'
   },
   quad(cam){
    const out=[];
    for(const p of this.corners()){
     const q=p.clone().applyMatrix4(cam.matrixWorldInverse);if(q.z>-.12)return null;
     p.project(cam);if(Math.abs(p.x)>6||Math.abs(p.y)>6)return null;
     out.push((1+p.x)/2,(1-p.y)/2)
    }
    const facing=(out[2]-out[0])*(out[7]-out[1])-(out[3]-out[1])*(out[6]-out[0]);
    return facing>0?out:null
   }}
 }
 const stillOf=(name,item)=>window.galleryArt?.has(name)?'core_2026-12-22/assets/gallery_2026-12-23/'+name+'.jpg':window.JOURNEY_STILLS?.has(name)&&!item.display?'engine/slides/'+name+'.jpg':'';
 function plate(host){
  const el=document.createElement('div');el.className='journeyPlate';el.hidden=true;
  const img=new Image();img.alt='';img.decoding='sync';el.append(img);host.append(el);
  let key='';
  return {el,
   ready(item,k){return !!item&&key===item.id+'-'+k&&!img.hidden},
   has(item,k){return !!item&&!Object.keys(item.fields||{}).length&&!item.podcast&&!item.mediaSlots&&!item.letter&&!!stillOf(item.id+'-'+k,item)},
   show(item,k){
    if(!item)return;
    const plain=item&&!Object.keys(item.fields||{}).length&&!item.podcast&&!item.mediaSlots&&!item.letter;
    const name=item?.id+'-'+k,next=plain&&stillOf(name,item)?name:'';
    if(key!==next){key=next;img.hidden=true;if(next){img.onload=()=>{if(key===next)img.hidden=false};img.src=stillOf(next,item)}}
   },
   pin(matrix){if(!matrix){el.hidden=true;return}el.hidden=false;el.style.transform=matrix}}
 }
 window.JourneySheet={make,plate,RATIO}
})();
