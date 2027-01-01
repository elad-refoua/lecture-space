
window.JourneyHeads = (() => {
 'use strict';
 const here = (document.currentScript?.src || '').split('?')[0].replace(/heads\.js$/, '') || 'engine/figures/', asked = new URLSearchParams(location.search).get('heads');
 const on = () => asked !== null ? asked === '1' : (typeof S !== 'undefined' && S.d || null)?.journey?.heads === true;
 const LOOK = { deep: [.92, .92, .94], share: .46, mean: .9, least: .42, most: 1.5, rim: .22 };
 function matter(T, place, u, map) {
  const m = new T.MeshStandardMaterial({ vertexColors: !map, roughness: .95, metalness: 0, side: T.DoubleSide, ...(map ? { map } : {}) });
  m.name = map ? 'journey-head-of-picture' : 'journey-body-of-picture'; m.customProgramCacheKey = () => m.name;
  m.onBeforeCompile = s => {
   Object.assign(s.uniforms, place, u);
   s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aAux;varying vec3 vBind;varying vec2 vAux;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBind=position;vAux=aAux;');
   s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vBind;varying vec2 vAux;uniform vec3 plA,plAd,plB,plBd,plUp;uniform float plLow;uniform vec4 plHaze;uniform vec3 hDeep;uniform vec4 hLight;uniform float hRim;uniform vec4 hEyes;uniform vec2 hShut;uniform float hBlink;uniform vec3 hExp;uniform vec4 hFin;
vec3 hCurve(vec3 x){x*=1.18;vec3 c=x*(1.+x/20.)/(1.+x);float l=dot(x,vec3(.2126,.7152,.0722));vec3 h=x*(1.+l/20.)/(1.+l);return clamp(pow(mix(c,h,.35),vec3(1.06)),0.,1.);}
vec3 hFilm(vec3 x){x*=1./.6;mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(b*x,0.,1.);}
vec3 hSeen(vec3 x){return hFin.x<=0.?hCurve(x):hFin.x>=1.?hFilm(x):mix(hCurve(x),hFilm(x),hFin.x);}
vec3 hUndo(vec3 c){c=clamp((c-.18)/hFin.z+.18,.0008,.94);float l=dot(c,vec3(.2126,.7152,.0722));c=clamp(mix(vec3(l),c,1./hFin.y),.0008,1.4);
 float m=max(c.r,max(c.g,c.b)),L=min(hSeen(vec3(hFin.w)*hExp).g*.95,.93),k=L*.55,n=L-k;if(m>k)c*=(k+n*(1.-exp((k-m)/n)))/m;             // what the world lets glow (hFin.w) a face never reaches: it is made darker as a whole, so its colour stays
 vec3 x=c/(1.02-c);for(int i=0;i<9;i++){vec3 y=hSeen(x);x=max(x*mix(vec3(1.),clamp(c/max(y,vec3(.0004)),.3,3.),.8),vec3(.0002));}return x/hExp;}`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=.95;')
    .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=vAux.y;reflectedLight.directSpecular*=.25;reflectedLight.indirectSpecular*=.25*vAux.y;
  {vec3 wn=inverseTransformDirection(normal,viewMatrix);float up=max(vBind.y-.7,0.);
   vec3 pl=plA*exp(-up*plLow)*(.34+.66*max(dot(wn,plAd)*.7+.3,0.))+plB*max(dot(wn,plBd)*.8+.2,0.)+plUp*(.5-.5*wn.y)*exp(-vBind.y*1.25);
   reflectedLight.indirectDiffuse+=diffuseColor.rgb*pl*vAux.y;}`)
    .replace('#include <opaque_fragment>', `{vec3 p=diffuseColor.rgb,q=outgoingLight/(p+.004);q=mix(vec3(dot(q,vec3(.3,.5,.2))),q,.35)/hLight.y;float e=smoothstep(.62,.97,-normal.x)*hRim;
  vec3 d=p*hDeep*mix(.60,1.,vAux.y);d=mix(d,d*vec3(1.,.80,.55)+vec3(.30,.13,.03),e);outgoingLight=hUndo(d)*mix(vec3(1.),clamp(q,hLight.z,hLight.w),hLight.x);}
outgoingLight=mix(outgoingLight,plHaze.rgb,plHaze.a);
#include <opaque_fragment>`);
   if (map) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `{vec2 q=vMapUv,d1=dFdx(q),d2=dFdy(q),a=(q-hEyes.xy)/hEyes.zw;if(hBlink>.5&&a.x>0.&&a.x<1.&&a.y>0.&&a.y<1.)q=hShut+a*hEyes.zw;
   diffuseColor*=textureGrad(map,q,d1,d2);}`)
  };
  return m
 }
 let ENV = null; const env = T => ENV || (ENV = { hExp: { value: new T.Vector3(1, 1, 1) }, hFin: { value: new T.Vector4(1, 1, 1, 1) } }), post = window.JourneyPost;
 if (post) window.JourneyPost = (...a) => { const p = post(...a), finish = p.finish; p.finish = (e, ...more) => { if (ENV) { const t = e.grade.tint; ENV.hExp.value.set(e.exposure * t.r, e.exposure * t.g, e.exposure * t.b); ENV.hFin.value.set(e.film, e.grade.saturation, e.grade.contrast, e.threshold * .95) } return finish(e, ...more) }; return p };
 const papers = new Map(), shapes = new WeakMap();
 function paper(T, id) {
  if (papers.has(id)) return papers.get(id);
  const t = new T.Texture(); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; papers.set(id, t);
  const put = () => { const s = window.JourneyFigurePaint?.[id]; if (!s) return console.warn('journey: heads: no paint for ' + id); const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true }; im.src = s; delete window.JourneyFigurePaint[id] };
  if (window.JourneyFigurePaint?.[id]) put(); else { const s = document.createElement('script'); s.src = here + 'heads/' + id + '.p.js'; s.onload = put; s.onerror = () => console.warn('journey: heads: the paint of ' + id + ' is missing'); document.head.append(s) }
  return t
 }
 function shape(T, h) {
  if (shapes.has(h)) return shapes.get(h);
  const b = atob(h.data), raw = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) raw[i] = b.charCodeAt(i);
  let at = 0; const take = (A, n) => { const a = new A(raw.buffer, at, n).slice(); at += a.byteLength + (4 - a.byteLength % 4) % 4; return a }, n = h.n;
  const q = take(Uint16Array, n * 3), nr = take(Int8Array, n * 3), uv = take(Uint16Array, n * 2), ax = take(Uint8Array, n * 2), si = take(Uint8Array, n * 4), sw = take(Uint8Array, n * 4), ix = take(Uint16Array, h.tri * 3), pos = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) { const k = i % 3; pos[i] = h.lo[k] + q[i] / 65535 * (h.hi[k] - h.lo[k]) }
  const g = new T.BufferGeometry(), put = (name, a, size, norm) => g.setAttribute(name, new T.BufferAttribute(a, size, norm));
  put('position', pos, 3); put('normal', nr, 3, true); put('uv', uv, 2, true); put('aAux', ax, 2, true); put('skinIndex', new Uint16Array(si), 4); put('skinWeight', sw, 4, true); g.setIndex(new T.BufferAttribute(ix, 1)); g.computeBoundingSphere();
  shapes.set(h, g); return g
 }
 function dress(T, f, { id, mesh, place, head }) {
  const W = head.W, H = head.H, [x, y, w, h] = head.eyes, [X, Y] = head.shut, map = paper(T, id);
  const u = { hDeep: { value: new T.Vector3(...LOOK.deep) }, hLight: { value: new T.Vector4(LOOK.share, LOOK.mean, LOOK.least, LOOK.most) }, hRim: { value: LOOK.rim }, hEyes: { value: new T.Vector4(x / W, y / H, w / W, h / H) }, hShut: { value: new T.Vector2(X / W, Y / H) }, hBlink: { value: 0 }, ...env(T) };
  const old = mesh.material; mesh.material = matter(T, place, u, null); setTimeout(() => old.dispose(), 60000);
  const g = shape(T, head), m = mesh.isSkinnedMesh ? new T.SkinnedMesh(g, matter(T, place, u, map)) : new T.Mesh(g, matter(T, place, u, map)); m.name = 'head of the picture:' + id;
  if (m.isSkinnedMesh) { mesh.parent.add(m); m.bind(mesh.skeleton, mesh.bindMatrix.clone()); m.boundingSphere = g.boundingSphere.clone(); m.boundingSphere.radius += .5 } else mesh.add(m);
  for (const k of ['castShadow', 'receiveShadow', 'frustumCulled']) Object.defineProperty(m, k, { configurable: true, get: () => mesh[k], set() { } });
  let clock = [...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 47 / 10, next = clock + 1.2 + clock % 2, n = 0; const update = f.update, dispose = f.dispose;
  f.update = (dt, ...more) => { clock += dt || 0; if (clock > next + .13) { const r = Math.sin(++n * 12.9898 + id.length) * 43758.5453; next = clock + 2.6 + 3.4 * (r - Math.floor(r)) } u.hBlink.value = clock > next ? 1 : 0; return update(dt, ...more) };
  f.dispose = (...a) => { m.removeFromParent(); m.material.dispose(); return dispose?.(...a) };
  f.head = { mesh: m, u }; return f
 }
 return { on, LOOK, dress, paper, folder: 'heads/' }
})();
