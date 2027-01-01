
(() => {
  'use strict';
  const { min, max, abs, sin, cos, atan2, sqrt, PI, exp, round, floor, hypot, acos } = Math, TAU = PI * 2;
  const Body = window.JourneyFigureBody, { B, PARENT, A_SPREAD } = Body;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const damp = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
  const wrap = (a) => a - TAU * round(a / TAU);
  const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
  const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let sharedFrame = null;
  const placeLight = (THREE) => ({ plA: { value: new THREE.Color(0) }, plAd: { value: new THREE.Vector3(0, 1, 0) }, plB: { value: new THREE.Color(0) }, plBd: { value: new THREE.Vector3(0, 1, 0) }, plUp: { value: new THREE.Color(0) }, plLow: { value: 0 }, plHaze: { value: new THREE.Vector4(0, 0, 0, 0) } });
  function material(THREE, place) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: 0 });
    m.name = 'journey-figure'; m.customProgramCacheKey = () => 'journey-figure';
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, place);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aAux;\nvarying vec3 vBind;\nvarying vec2 vAux;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBind = position; vAux = aAux;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vBind; varying vec2 vAux;
uniform vec3 plA,plAd,plB,plBd,plUp; uniform float plLow; uniform vec4 plHaze;
float fh(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float fn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float isWood, isHair, isHard, isFelt;
// growth rings of a trunk whose heart runs a little beside the face
float rings(vec3 p){ vec3 q = p + .010*vec3(fn(p*17.),fn(p*13.+7.),fn(p*15.+3.)); vec2 a = vec2(.27, -.17) + (q.y-1.2)*vec2(.05,.03); return length(q.xz-a)*92.; }
float relief(vec3 p, float px){
  float h = 0.; if (px > .012) return h; // too far to see any relief
  if (isFelt > .5) { float k = 1.-smoothstep(.0011,.0034,px); if (k > 0.) h = (fn(p*vec3(430.,250.,430.))*.00050 + fn(p*170.)*.00055)*k; if (px < .012) h += fn(p*52.)*.0011*(1.-smoothstep(.004,.012,px)); }
  else if (isWood > .5) { float k = 1.-smoothstep(.0008,.0028,px); if (k > 0.) h = fn(p*vec3(420.,60.,420.))*.00010*k; if (px < .006) h += abs(fract(p.y*62.+p.x*16.+1.3*fn(p*24.))-.5)*.00105*fn(p*31.+5.); }
  else h = fn(p*vec3(300.,90.,300.))*.0002*(1.-smoothstep(.001,.003,px));
  return h; }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
  isFelt = step(vAux.x,.5); isWood = step(.5,vAux.x)*step(vAux.x,1.5); isHair = step(1.5,vAux.x)*step(vAux.x,2.5); isHard = step(2.5,vAux.x);
  float px = length(fwidth(vBind));
  if (isWood > .5) {
    float r = rings(vBind), w = fwidth(r), g = .5+.5*sin(r*6.2832*.5); g = mix(g*g*g, .31, smoothstep(.12,.5,w));
    diffuseColor.rgb *= mix(vec3(1.10,1.10,1.08), vec3(.62,.50,.39), g*.56);
    diffuseColor.rgb *= .93 + .14*fn(vBind*vec3(210.,34.,210.));
  } else if (isHair > .5) { diffuseColor.rgb *= .84 + .32*fn(vBind*vec3(200.,34.,200.)); }
  else if (isFelt > .5) { float a = px < .004 ? fn(vBind*620.) : .5, b = fn(vBind*34.); diffuseColor.rgb *= mix(1., .80+.40*a, 1.-smoothstep(.0012,.004,px)) * (.93+.14*b); }
  else diffuseColor.rgb *= .9 + .2*fn(vBind*85.);
  float cavity = vAux.y; diffuseColor.rgb *= mix(vec3(cavity), vec3(1.), .28 + .10*vec3(1.,.55,.2)*(1.-cavity));`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = isFelt*.96 + isWood*.52 + isHair*.60 + isHard*.58;')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { float hh = relief(vBind, px); vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
    float det = dot(sx, r1) * faceDirection; vec3 gr = sign(det)*(dFdx(hh)*r1 + dFdy(hh)*r2); normal = normalize(abs(det)*normal - gr); }
  { float fz = 1.-abs(dot(normalize(vViewPosition), normal)); diffuseColor.rgb *= 1. + isFelt*(.85*fz*fz*fz) ; }`)
        .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse *= vAux.y; reflectedLight.directSpecular *= vAux.y*vAux.y; reflectedLight.indirectSpecular *= vAux.y;
  { vec3 wn = inverseTransformDirection(normal, viewMatrix); float up = max(vBind.y-.7,0.);
    vec3 pl = plA*exp(-up*plLow)*(.34+.66*max(dot(wn,plAd)*.7+.3,0.)) + plB*max(dot(wn,plBd)*.8+.2,0.) + plUp*(.5-.5*wn.y)*exp(-vBind.y*1.25);
    reflectedLight.indirectDiffuse += diffuseColor.rgb*pl*vAux.y; }`)
        .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, plHaze.rgb, plHaze.a);\n#include <opaque_fragment>');
    };
    return m;
  }
  function shadowMaterial(THREE) {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      uniforms: { fL: { value: new THREE.Vector4() }, fR: { value: new THREE.Vector4() }, yaw: { value: new THREE.Vector2() }, body: { value: new THREE.Vector3() }, dir: { value: new THREE.Vector3(0, -1, .6) }, tint: { value: new THREE.Color(0x140f16) }, amount: { value: 1 }, longer: { value: 1 } },
      vertexShader: 'varying vec2 p; uniform vec3 body,dir; void main(){ vec2 n = dir.xy; float s = position.z+.5; p = body.xy + n*mix(-.62, max(dir.z+.45,.95), s) + vec2(-n.y,n.x)*position.x*1.36; gl_Position = projectionMatrix*modelViewMatrix*vec4(p.x,0.,p.y,1.); }', side: THREE.DoubleSide,
      fragmentShader: `varying vec2 p; uniform vec4 fL,fR; uniform vec2 yaw; uniform vec3 body,dir,tint; uniform float amount,longer;
float foot(vec4 f, float a){ vec2 q = p-f.xy; float c=cos(a), s=sin(a); q = vec2(c*q.x - s*q.y, s*q.x + c*q.y); q.y -= .045; float lift = f.z; float w = 1.+lift*9.; float d = length(q/vec2(.062*w,.150*w)); return exp(-d*d*1.1)*.80/(1.+lift*22.); }
void main(){ float a = 1.; a *= 1.-foot(fL,yaw.x); a *= 1.-foot(fR,yaw.y);
 vec2 b = p-body.xy; a *= 1.-.36*exp(-dot(b,b)/.085);
 vec2 e = dir.xy*dir.z; float L = length(e); vec2 n = e/max(L,1e-4); float t = clamp(dot(b,n)/max(L,1e-4),0.,1.); float r = mix(.085,.24,t); float k = length(b-e*t)/r;
 a *= 1.-.46*longer*exp(-k*k)*pow(1.-t,.75);
 gl_FragColor = vec4(tint, (1.-a)*amount); #include <colorspace_fragment>
}`.replace('; #include', ';\n#include') });
  }
  let T3, V, Q, _x, _y, _z, _m;
  function kit(THREE) { if (T3) return; T3 = THREE; V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); Q = () => new THREE.Quaternion(); _x = V(); _y = V(); _z = V(); _m = new THREE.Matrix4(); }
  const basis = (b, f, out) => { _y.copy(b).normalize(); _z.copy(f).addScaledVector(_y, -f.dot(_y)); if (_z.lengthSq() < 1e-8) _z.set(0, 0, 1).addScaledVector(_y, -_y.z); _z.normalize(); _x.crossVectors(_y, _z); return out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
  const euler = (x, y, z) => Q().setFromEuler(new T3.Euler(x, y, z, 'YXZ'));
  class Line {
    constructor(points, loop) {
      const p = points.map(q => q.isVector3 ? q.clone() : Array.isArray(q) ? V(q[0], q.length > 2 ? q[1] : 0, q[q.length - 1]) : V(q.x, q.y || 0, q.z));
      const c = p.length > 2 || loop ? new T3.CatmullRomCurve3(p, !!loop, 'centripetal') : null, n = c ? (p.length > 8 ? 14 : 80) * p.length : 1;
      this.p = []; this.s = [0]; this.loop = !!loop;
      for (let i = 0; i <= n; i++) { this.p.push(c ? c.getPoint(i / n) : p[i]); if (i) this.s.push(this.s[i - 1] + hypot(this.p[i].x - this.p[i - 1].x, this.p[i].z - this.p[i - 1].z)); }
      this.S = this.s[n];
    }
    at(d, out = V()) {
      if (this.loop) d = ((d % this.S) + this.S) % this.S; else d = clamp(d, 0, this.S);
      let a = 0, b = this.s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (this.s[m] <= d) a = m; else b = m; }
      return out.lerpVectors(this.p[a], this.p[b], (d - this.s[a]) / max(1e-6, this.s[b] - this.s[a]));
    }
    yaw(d, w = .22) { const a = this.at(this.loop ? d - w : max(0, min(d - w, this.S - 2 * w))), b = this.at(this.loop ? d + w : min(this.S, max(d + w, 2 * w))); return atan2(b.x - a.x, b.z - a.z); }
    offset(side) { const n = max(8, round(this.S / .5)), o = []; for (let i = 0; i < n + (this.loop ? 0 : 1); i++) { const d = this.S * i / n, y = this.yaw(d, .4), p = this.at(d); o.push(V(p.x + cos(y) * side, p.y, p.z - sin(y) * side)); } return o; }
  }
  function makeLabel(THREE, e, opts) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), he = opts.lang !== 'en', both = opts.lang === 'both';
    const main = he ? e.name_he : e.name_en, F = (s, w, f) => `${w} ${s}px ${f}`, fh = 'Assistant, "Segoe UI", Arial, sans-serif', fe = he ? fh : 'Fraunces, Georgia, serif';
    g.font = F(60, 600, he ? fh : fe); let w = g.measureText(main).width; if (both) { g.font = F(34, 400, fh); w = max(w, g.measureText(e.name_en).width); }
    const H = both ? 142 : 100, W = Math.ceil(w + 76); c.width = W + 24; c.height = H + 40;
    g.translate(12, 8); g.shadowColor = 'rgba(12,8,14,.45)'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.fillStyle = '#f1e7d3'; g.beginPath(); g.roundRect(0, 0, W, H, 7); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = '#' + new THREE.Color(e.palette.outer).getHexString(); g.fillRect(he ? W - 9 : 0, 7, 9, H - 14);
    g.fillStyle = '#2a211c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = he ? 'rtl' : 'ltr'; g.font = F(60, 600, he ? fh : fe); const cx = W / 2 + (he ? -4 : 4); g.fillText(main, cx, both ? 50 : 53);
    if (both) { g.direction = 'ltr'; g.font = F(34, 400, fh); g.fillStyle = '#6d5b4a'; g.fillText(e.name_en, cx, 107); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); s.center.set(.5, 0); s.renderOrder = 5;
    const k = .00078, a = V(), b = V(); s.userData.fade = 1; s.scale.set(c.width * k, c.height * k, 1);
    s.onBeforeRender = (r, sc, cam) => { const d = a.setFromMatrixPosition(s.matrixWorld).distanceTo(b.setFromMatrixPosition(cam.matrixWorld)); const f = k * clamp(d / 5.2, .62, 2.3); s.scale.set(c.width * f, c.height * f, 1); };
    return s;
  }
  function placeholder(THREE) {
    const c = document.createElement('canvas'); c.width = 384; c.height = 480; const g = c.getContext('2d');
    const q = g.createLinearGradient(0, 0, 0, 480); q.addColorStop(0, '#efe5d2'); q.addColorStop(1, '#dccfb7'); g.fillStyle = q; g.fillRect(0, 0, 384, 480);
    g.strokeStyle = 'rgba(94,74,50,.35)'; g.lineWidth = 2; g.strokeRect(34, 34, 316, 412);
    g.strokeStyle = '#6f7350'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(150, 330); g.bezierCurveTo(175, 270, 190, 210, 238, 128); g.stroke();
    for (let i = 0; i < 9; i++) { const t = i / 8.4, x = 155 + 80 * t * (.55 + .45 * t), y = 314 - 186 * t, s = i % 2 ? 1 : -1; g.save(); g.translate(x, y); g.rotate(s > 0 ? -.35 : -2.35); g.fillStyle = i % 3 ? '#7f845c' : '#98996f'; g.beginPath(); g.ellipse(31, 0, 31, 9, 0, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = '#5e4a32'; g.font = '500 27px Assistant, Arial'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('מקום לתצלום', 192, 404);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function makePortrait(THREE, src, stand) {
    const root = new THREE.Group(), W = .24, H = .30, t = .024, pos = [], nor = [], col = [], C = new THREE.Color();
    const put = (geo, color, x, y, z, rx = 0) => { geo = geo.toNonIndexed(); geo.rotateX(rx); geo.translate(x, y, z); C.set(color); pos.push(...geo.attributes.position.array); nor.push(...geo.attributes.normal.array); for (let i = 0; i < geo.attributes.position.count; i++) col.push(C.r, C.g, C.b); };
    const wood = 0x5b3a24, brass = 0xb08a4e;
    for (const s of [1, -1]) { put(new THREE.BoxGeometry(t, H + 2 * t, .024), wood, s * (W + t) / 2, 0, 0); put(new THREE.BoxGeometry(W, t, .024), wood, 0, s * (H + t) / 2, 0); put(new THREE.BoxGeometry(.004, H, .026), brass, s * (W / 2 - .002), 0, 0); put(new THREE.BoxGeometry(W, .004, .026), brass, 0, s * (H / 2 - .002), 0); }
    put(new THREE.BoxGeometry(W + t, H + t, .006), 0x3c281a, 0, 0, -.010);
    const y0 = 1.24;
    if (stand) { put(new THREE.CylinderGeometry(.0075, .0095, y0 - .14, 12), brass, 0, -(y0 - .14) / 2 - .17, -.018); put(new THREE.CylinderGeometry(.125, .135, .018, 40), wood, 0, -y0 + .009, -.018); put(new THREE.CylinderGeometry(.018, .022, .03, 16), brass, 0, -y0 + .032, -.018); put(new THREE.BoxGeometry(.16, .010, .036), brass, 0, -H / 2 - t - .004, 0); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    if (!sharedFrame) sharedFrame = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .12 });
    root.add(new THREE.Mesh(g, sharedFrame));
    const blank = placeholder(THREE), pm = new THREE.MeshStandardMaterial({ map: blank, roughness: .8 }), pic = new THREE.Mesh(new THREE.PlaneGeometry(W, H), pm); pic.position.z = .004; root.add(pic);
    if (src) { const im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = 480; c.height = 600; const x = c.getContext('2d'), k = max(480 / im.width, 600 / im.height); x.drawImage(im, 240 - im.width * k / 2, 300 - im.height * k / 2, im.width * k, im.height * k); x.getImageData(0, 0, 1, 1); const n = new THREE.CanvasTexture(c); n.colorSpace = THREE.SRGBColorSpace; n.anisotropy = 8; pm.map = n; pm.needsUpdate = true; blank.dispose(); } catch (err) { console.warn('portrait kept as placeholder:', err.message); } }; im.onerror = () => console.warn('portrait not found, placeholder kept'); im.src = src; }
    root.userData.height = y0; root.userData.dispose = () => { g.dispose(); pic.geometry.dispose(); pm.map.dispose(); pm.dispose(); };
    return root;
  }
  const cache = new Map();
  const LOD = { near: 1, mid: 1.75, far: 2.8 };
  const looks = (e, lod) => JSON.stringify([e.height, e.build, e.hair, e.glasses, e.beard, e.palette, e.outfit, e.attribute, lod].concat(e.jewels ? [e.jewels] : []).concat(e.headwear ? [e.headwear] : []));
  const bakeKey = (e, lod) => 'b' + hash(looks(e, lod)).toString(36) + hash('+' + looks(e, lod)).toString(36);
  function unpack(THREE, b) {
    const raw = atob(b.data), u8 = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
    const n = b.n, dv = u8.buffer; let at = 0; const cut = (T, count) => { const a = new T(dv, at, count); at += count * T.BYTES_PER_ELEMENT; at += (4 - at % 4) % 4; return a; };
    const q = cut(Uint16Array, n * 3), nr = cut(Int8Array, n * 3), cl = cut(Uint8Array, n * 3), ax = cut(Uint8Array, n * 2), si = cut(Uint8Array, n * 4), sw = cut(Uint8Array, n * 4), ix = cut(b.wide ? Uint32Array : Uint16Array, b.tri * 3);
    const pos = new Float32Array(n * 3), col = new Uint16Array(n * 3), aux = new Float32Array(n * 2);
    for (let i = 0; i < n * 3; i++) { pos[i] = b.lo[i % 3] + q[i] / 65535 * (b.hi[i % 3] - b.lo[i % 3]); const c = cl[i] / 255; col[i] = c * c * 65535; }
    for (let i = 0; i < n; i++) { aux[i * 2] = ax[i * 2]; aux[i * 2 + 1] = ax[i * 2 + 1] / 255; }
    const g = new THREE.BufferGeometry(), put = (name, a, size, norm) => g.setAttribute(name, new THREE.BufferAttribute(a, size, norm));
    put('position', pos, 3); put('normal', new Int8Array(nr), 3, true); put('color', col, 3, true); put('aAux', aux, 2); put('skinIndex', new Uint8Array(si), 4); put('skinWeight', new Uint8Array(sw), 4, true); g.setIndex(new THREE.BufferAttribute(ix.slice(), 1));
    return { geometry: g, S: b.S, hem: b.hem, parts: b.parts };
  }
  const bodyOf = (THREE, e, lod) => {
    const k = looks(e, lod); let v = cache.get(k);
    if (!v) { const t = performance.now(), b = (window.JourneyFigureBaked || {})[bakeKey(e, lod)]; v = b ? unpack(THREE, b) : Body.build(THREE, e, lod); v.baked = !!b; v.ms = performance.now() - t; v.users = 0; v.key = k; cache.set(k, v); }
    return v;
  };
  const GAIT = { speed: 1.25, stride: 1, bounce: 1, sway: 1, arms: 1, stance: .05, toeOut: .08, lean: .02, stoop: 0 };
  const LABEL_UP = { bun: .282, ringlets: .262, short: .250 };
  const BUSY = { notebook: 1, tote: 1, folder: 1, cane: -1 };
  function create(THREE, entry, opts = {}) {
    kit(THREE);
    const e = entry, near = bodyOf(THREE, e, LOD[opts.lod] || LOD.near), S = near.S, h = S.h, P = S.P, G = Object.assign({}, GAIT, e.gait), rnd = rng(hash(e.id)), seed = rnd() * 100;
    const held = { [LOD[opts.lod] ? opts.lod : 'near']: near }, place = placeLight(THREE); let level = LOD[opts.lod] ? opts.lod : 'near'; near.users++;
    const group = new THREE.Group(); group.name = 'figure:' + e.id;
    const bones = P.map((p, i) => { const b = new THREE.Bone(); b.name = Object.keys(B)[i]; return b; }), off = P.map((p, i) => { const q = PARENT[i] < 0 ? [0, 0, 0] : P[PARENT[i]]; return V(p[0] - q[0], p[1] - q[1], p[2] - q[2]); });
    const rig = new THREE.Group(); group.add(rig);
    bones.forEach((b, i) => { b.position.copy(off[i]); (PARENT[i] < 0 ? rig : bones[PARENT[i]]).add(b); });
    const mesh = new THREE.SkinnedMesh(near.geometry, material(THREE, place)); mesh.name = 'body:' + e.id; rig.add(mesh); group.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton(bones, P.map(p => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2]))), new THREE.Matrix4());
    mesh.boundingSphere = new THREE.Sphere(V(0, .9 * h, 0), 1.35 * h); mesh.castShadow = !!opts.castShadow; mesh.receiveShadow = !!opts.receiveShadow;
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), shadowMaterial(THREE)); shade.position.y = .004; shade.renderOrder = 1; shade.name = 'shadow'; shade.frustumCulled = false; group.add(shade);
    const label = makeLabel(THREE, e, { lang: opts.lang || 'he' }); label.visible = opts.label !== false; group.add(label);
    let labelW = label.visible ? 1 : 0, labelOn = label.visible;
    const st = { x: 0, y: 0, z: 0, yaw: 0, mode: 'stand', plan: null, u: 0, v: 0, W: 0, faceYaw: 0, sit: 0, sitTo: 0, seat: .45, queue: null, onArrive: null, yield: 1 };
    const feet = [{ s: 1 }, { s: -1 }], half0 = .088 * h;
    const footHome = (f, yaw = st.yaw, x = st.x, z = st.z) => { const a = f.s * half0; return { x: x + cos(yaw) * a, z: z - sin(yaw) * a, y: st.y, yaw: yaw + f.s * (G.toeOut + .07), pitch: 0, toe: 0 }; };
    const setFeet = () => feet.forEach(f => Object.assign(f, footHome(f), { step: null, ry: 0, rp: 0 })); setFeet();
    const look = { target: null, yaw: 0, pitch: 0, gy: 0, gp: 0, next: 1 + rnd() * 3, until: 0 }, gest = [], cane = { x: -.24 * h, z: .10 * h, y: 0 };
    let pose = null, shift = 0, clock = seed, carry = null, portrait = null, turnAllowed = true, share = 1, chatter = 0, sunDir = opts.sun || null;
    const Wq = bones.map(() => Q()), Wp = bones.map(() => V()), a0 = [V(sin(A_SPREAD), -cos(A_SPREAD), 0), V(-sin(A_SPREAD), -cos(A_SPREAD), 0)], Zf = V(0, 0, 1), Dn = V(0, -1, 0), armBind = a0.map(a => basis(a, Zf, Q()).invert()), legBind = basis(Dn, Zf, Q()).invert();
    const orient = (bindInv, b, f) => basis(b, f, Q()).multiply(bindInv);
    const A = .53, D = .71, SW = 2 - A - D;
    function plan(points, speed, o) {
      const line = new Line(points, o.loop), v = speed || G.speed, moving = st.mode === 'walk' && st.v > .4;
      let L = (.40 + .235 * v) * G.stride * (h * .5 + .5); const n = o.loop ? 2 * max(1, round(line.S / L / 2)) : max(1, round(line.S / L)); L = line.S / n;
      const c = cos(st.yaw), s = sin(st.yaw), along = feet.map(f => (f.x - st.x) * s + (f.z - st.z) * c + (f.air ? -1 : 0)), first = moving ? (along[0] < along[1] ? 0 : 1) : (o.lead !== undefined ? o.lead : (shift > 0 ? 1 : 0));
      return { line, v, L, n, loop: !!o.loop, first, start: feet.map(f => ({ x: f.x, y: st.y, z: f.z, yaw: f.yaw })), u0: moving ? 0 : -.6 * L, moving, end: o.loop ? Infinity : line.S + .48 * L, o, scale: o.scale || 1 };
    }
    const spot = (p, i, k, half) => {
      if (k <= 0 && half === undefined) return p.start[i];
      const d = p.loop ? k * p.L : min(k * p.L, p.line.S), last = !p.loop && k >= p.n, a = feet[i].s * (half !== undefined ? half : last ? half0 : G.stance * h), q = p.line.at(d), y = p.line.yaw(d);
      return { x: q.x + cos(y) * a, y: q.y, z: q.z - sin(y) * a, yaw: y + feet[i].s * (G.toeOut + (last ? .07 : 0)) };
    };
    const lastIdx = (p, i, u) => { const par = i === p.first ? 1 : 0; let k = floor(u / p.L + A); if (((k % 2) + 2) % 2 !== par) k--; return k; };
    const pivot = (f, o, pitch, ball) => {
      const cz = (ball ? .115 : -.052) * h, y = S.ank, c = cos(pitch), s = sin(pitch), z = cz + (y * s - cz * c), Y = y * c + cz * s;
      f.x = o.x + sin(o.yaw) * z; f.z = o.z + cos(o.yaw) * z; f.y = o.y + Y - S.ank; f.pitch = pitch; f.yaw = o.yaw; f.toe = ball ? -pitch * .92 : 0;
    };
    const HEEL = .62, STRIKE = -.30, tmpA = {}, tmpB = {};
    function walkFoot(p, i, u) {
      const f = feet[i], k = lastIdx(p, i, u), q = u / p.L, land = k - A, leave = k + D, ramp = p.moving ? 1 : sstep(p.u0, p.u0 + .45 * p.L, u), pw = clamp(p.v / 1.25, .55, 1.15), raiseEnd = (!p.loop && k >= p.n) ? 0 : HEEL * ramp * pw;
      if (q <= leave) {
        const t = (q - land) / (A + D), strike = (k <= 0 || (!p.loop && k >= p.n)) ? 0 : STRIKE * pw * (1 - sstep(0, .15, t)), up = raiseEnd * Math.pow(sstep(.50, 1.02, t), 1.15);
        pivot(f, spot(p, i, k), up > 0 ? up : strike, up > 0); f.air = false;
      } else {
        const t = clamp((q - leave) / SW, 0, 1), kn = k + 2; pivot(tmpA, spot(p, i, k), raiseEnd, true); pivot(tmpB, spot(p, i, kn), (!p.loop && kn >= p.n) ? 0 : STRIKE * pw, false);
        const m = mix(t, sstep(0, 1, t), .82), w = sin(PI * t);
        f.x = mix(tmpA.x, tmpB.x, m); f.z = mix(tmpA.z, tmpB.z, m); f.yaw = tmpA.yaw + wrap(tmpB.yaw - tmpA.yaw) * m;
        f.pitch = mix(raiseEnd * 1.12 * (1 - sstep(0, .55, t)) , tmpB.pitch, sstep(.35, .95, t)); f.toe = tmpA.toe * (1 - sstep(0, .35, t));
        f.y = mix(tmpA.y, tmpB.y, sstep(0, .75, t)) + w * w * .048 * h * pw + max(0, f.pitch) * .05 * w; f.air = true;
      }
      f.y += f.ry; f.pitch += f.rp;
    }
    function bodyAt(p, u) { const a = -p.u0, b = .48 * p.L; let d = u; if (!p.moving && u < a) d = (u + a) ** 2 / (4 * a); if (!p.loop) { const S1 = p.line.S; if (u > S1 - b) d = S1 - (S1 + b - min(u, S1 + b)) ** 2 / (4 * b); } return d; }
    function startPlan(points, speed, o) {
      const old = feet.map(f => ({ y: f.y - st.y, p: f.pitch })), wasV = st.v; st.plan = plan(points, speed, o); st.u = st.plan.u0; st.mode = 'walk'; st.v = st.plan.moving ? wasV : 0; feet.forEach(f => { f.step = null; f.ry = 0; f.rp = 0; });
      if (st.plan.moving) feet.forEach((f, i) => { walkFoot(st.plan, i, st.u); f.ry = st.y + old[i].y - f.y; f.rp = old[i].p - f.pitch; });
    }
    function update(dt, t) {
      dt = clamp(dt || 0, 0, .1); clock += dt; const n1 = (f, o = 0) => .6 * sin(clock * f + o + seed) + .4 * sin(clock * f * 1.71 + o * 2 + seed * 1.3);
      let ph = 0, vW = 0, latP = 0, curve = 0;
      if (st.sit > .02 && st.queue) st.sitTo = 0;
      if (st.queue && st.mode === 'stand' && st.sit < .02 && !gest.some(g => g.hold)) {
        const q = st.queue, l = new Line(q.points, q.o.loop), want = l.yaw(0, .4);
        if (abs(wrap(want - st.yaw)) > 1.15 && feet.every(f => !f.step)) st.faceYaw = want;
        if (abs(wrap(want - st.yaw)) <= 1.15) { st.queue = null; startPlan(q.points, q.speed, q.o); }
      }
      if (st.mode === 'walk') {
        const p = st.plan, remain = p.end - st.u, vt = min(p.v * p.scale * st.yield, sqrt(2 * 1.0 * max(0, remain)) + .10); st.v = st.v < vt ? min(vt, st.v + 1.5 * dt) : max(vt, st.v - 3 * dt); if (!p.moving) st.v = max(st.v, .22);
        st.u = min(p.end, st.u + st.v * dt); const d = bodyAt(p, st.u), q = p.line.at(d), y0 = p.line.yaw(d, .30);
        const speedNow = hypot(q.x - st.x, q.z - st.z) / max(dt, 1e-4); if (dt > 0) vW = clamp(speedNow / 1.25, 0, 1.2); else vW = st.W;
        st.x = q.x; st.z = q.z; st.y = q.y; curve = wrap(y0 - st.yaw) / max(dt, .008); st.yaw += wrap(y0 - st.yaw) * (1 - exp(-7 * dt)); st.faceYaw = st.yaw;
        feet.forEach(f => { f.ry *= exp(-9 * dt); f.rp *= exp(-9 * dt); }); feet.forEach((f, i) => walkFoot(p, i, st.u));
        ph = PI * st.u / p.L; latP = p.first === 1 ? 1 : -1;
        if (st.u >= p.end - 1e-3) { st.mode = 'stand'; st.v = 0; st.plan = null; feet.forEach(f => { f.air = false; f.step = null; }); if (p.o.facing !== undefined && p.o.facing !== null) face(p.o.facing); const cb = p.o.onArrive; if (cb) cb(api); }
      } else {
        if (look.target && turnAllowed && st.sit < .1 && !st.queue) { const w = targetLocal(); if (w) { const ab = atan2(w.x - st.x, w.z - st.z); if (abs(wrap(ab - st.faceYaw)) > 1.0) st.faceYaw = ab - .35 * Math.sign(wrap(ab - st.faceYaw)); } }
        const dy = wrap(st.faceYaw - st.yaw); st.turn = damp(st.turn || 0, clamp(dy * 3.2, -1.9, 1.9), 7, dt); st.yaw += st.turn * dt;
        if (st.sit < .05) {
          const err = feet.map(f => { const g = footHome(f, st.yaw + clamp(dy, -.45, .45)); return { g, e: abs(wrap(g.yaw - f.yaw)) / .30 + hypot(g.x - f.x, g.z - f.z) / .10 }; });
          if (!feet.some(f => f.step)) { const i = err[0].e > err[1].e ? 0 : 1; if (err[i].e > (abs(dy) > .06 ? 1 : 1.35)) { const f = feet[i]; f.step = { t: 0, a: { x: f.x, z: f.z, yaw: f.yaw }, i }; } }
          feet.forEach((f, i) => { const q = f.step; if (!q) { f.y = st.y; f.pitch = 0; f.toe = 0; f.air = false; return; } q.t = min(1, q.t + dt / .40); const m = sstep(0, 1, q.t), g = err[i].g; f.x = mix(q.a.x, g.x, m); f.z = mix(q.a.z, g.z, m); f.yaw = q.a.yaw + wrap(g.yaw - q.a.yaw) * m; const w = sin(PI * q.t); f.y = st.y + .045 * h * w; f.pitch = .28 * w * (1 - q.t); f.air = q.t < 1; if (q.t >= 1) f.step = null; });
        }
      }
      st.W = damp(st.W, vW, 8, dt); const W = st.W, W1 = min(1, W * 1.15); st.sit = clamp(st.sit + Math.sign(st.sitTo - st.sit) * min(abs(st.sitTo - st.sit), dt / 1.25), 0, 1); const sit = sstep(0, 1, st.sit);
      group.position.set(st.x, st.y, st.z); group.rotation.y = st.yaw;
      const c = cos(st.yaw), s = sin(st.yaw), loc = feet.map(f => { const X = f.x - st.x, Z = f.z - st.z; return { x: c * X - s * Z, z: s * X + c * Z, y: f.y - st.y + S.ank, yaw: wrap(f.yaw - st.yaw), pitch: f.pitch, toe: f.toe || 0 }; });
      const lat = latP * cos(ph), str = latP * sin(ph), stepping = feet.findIndex(f => f.step);
      const rest = stepping >= 0 ? -feet[stepping].s * .8 : (abs(st.faceYaw - st.yaw) < .1 ? clamp(sin(clock * .33 + seed) * 2.2 + .5 * sin(clock * .71 + seed), -1, 1) : 0); shift = damp(shift, rest * (1 - W1) * (1 - sit), stepping >= 0 ? 8 : 1.6, dt);
      const breath = sin(clock * TAU / 4.3), mid = .5 * (loc[0].x + loc[1].x), midz = .5 * (loc[0].z + loc[1].z) * (1 - W1);
      const px = lat * .021 * h * G.sway * W1 + shift * .040 * h + mid * (1 - W1), list = (lat * .055 * W1 + shift * .060) * G.sway, hipYaw = str * .115 * W1 * G.sway, sitArc = sin(PI * st.sit);
      const standH = S.hipY - .003 * h - .016 * h * W1 - abs(shift) * .012 * h; let hy = standH + .018 * h * G.bounce * W1 * cos(2 * ph) ;
      const pz = midz + .010 * W1 - sit * .37 * h;
      const hipQ = euler(.02 + sit * -.10 + sitArc * .55, hipYaw, list); const hipOff = [V(...P[13]).sub(V(...P[0])), V(...P[17]).sub(V(...P[0]))], reach = (S.th + S.sn) * .9988;
      const drop = P[0][1] - S.hipY;
      for (let i = 0; i < 2; i++) { const o = hipOff[i].clone().applyQuaternion(hipQ), dx = loc[i].x - px - o.x, dz = loc[i].z - pz - o.z; hy = smin(hy, loc[i].y + sqrt(max(.01, reach * reach - dx * dx - dz * dz)) - (o.y + drop), .012); }
      hy = mix(hy, st.seat + .088 * h, sit) ;
      Wp[0].set(px, hy + drop, pz); Wq[0].copy(hipQ);
      const lean = G.lean + .035 * W + G.stoop * .45 + sit * .05 + sitArc * .42, sway = clamp(curve * W * .018, -.06, .06);
      const chatN = chatter * .035, chestQ = euler(lean + .010 * breath + chatN * n1(2.1), -hipYaw * .85 + look.yaw * .16 * (1 - W1 * .6) + chatN * n1(1.3, 2), -list * .55 - sway + .012 * n1(.5, 1) * (1 - W1));
      if (pose) chestQ.multiply(euler(pose.lean || 0, pose.twist || 0, pose.side || 0));
      Wq[1].copy(hipQ).slerp(chestQ, .5); Wq[2].copy(chestQ);
      const chain = (i) => { Wp[i].copy(off[i]).applyQuaternion(Wq[PARENT[i]]).add(Wp[PARENT[i]]); return Wp[i]; };
      chain(1); chain(2); chain(3);
      if (look.target) { const w = targetLocal(); if (w) { const dx = w.x - st.x, dz = w.z - st.z, dh = hypot(dx, dz), hy2 = Wp[3].y + .17 * h + st.y; look.wy = clamp(wrap(atan2(dx, dz) - st.yaw), -1.15, 1.15); look.wp = clamp(-atan2(w.y - hy2, dh), -.5, .55); } if (clock > look.next) { look.next = clock + 2.5 + rnd() * 4; look.gy = (rnd() - .5) * .10; look.gp = (rnd() - .5) * .05; } }
      else { look.wy = clamp(st.mode === 'walk' ? wrap(st.plan ? st.plan.line.yaw(bodyAt(st.plan, st.u) + .9, .3) - st.yaw : 0) * .8 : 0, -.6, .6); look.wp = .05; if (clock > look.next) { if (look.gy) { look.gy = 0; look.gp = 0; look.next = clock + 2 + rnd() * 5; } else { look.gy = (rnd() - .5) * (W > .3 ? .7 : 1.1); look.gp = (rnd() - .35) * .16; look.next = clock + .9 + rnd() * 1.8; } } }
      look.yaw = damp(look.yaw, look.wy + look.gy, 4.6, dt); look.pitch = damp(look.pitch, look.wp + look.gp, 4.6, dt);
      for (let i = gest.length - 1; i >= 0; i--) { const g = gest[i]; g.t += dt; g.w = sstep(0, g.in, g.t) * (g.hold ? 1 : 1 - sstep(g.dur - g.out, g.dur, g.t)); if (g.release) { g.hold = false; g.dur = g.t + g.out; g.release = false; } if (!g.hold && g.t >= g.dur) gest.splice(i, 1); }
      let nod = 0, tilt = 0; chatter = 0; for (const g of gest) { if (g.name === 'nod') nod += .16 * g.w * (sin(g.t * 6.4) * .7 + .3); if (g.name === 'think') { nod += .10 * g.w; tilt += .10 * g.w; } if (g.name === 'talk') { chatter = max(chatter, g.w); nod += .035 * g.w * n1(3.1); } if (g.name === 'heart') nod += .10 * g.w; }
      const headQ = euler(look.pitch + nod + .012 * breath + .012 * W1 * cos(2 * ph + .6), look.yaw + .03 * n1(.8), tilt + .02 * n1(.43, 3) + look.yaw * -.05 - list * .15);
      if (pose && pose.head) { const q = pose.head; headQ.copy(euler((q.pitch || 0) + .010 * breath, q.yaw || 0, q.tilt || 0)); }
      Wq[3].copy(chestQ).multiply(euler(G.stoop * 1.4 + .05, 0, 0)).slerp(headQ, .42); chain(4); Wq[4].copy(headQ);
      for (let i = 0; i < 2; i++) {
        const sd = i ? -1 : 1, cl = i ? 9 : 5, ua = cl + 1, fa = cl + 2, ha = cl + 3, busy = e.attribute && BUSY[e.attribute.kind] === sd, tight = busy ? (e.attribute.kind === 'notebook' ? .38 : .1) : 1;
        const gw = gest.reduce((m, g) => max(m, g.name !== 'nod' && (g.both || g.side === sd) ? g.w : 0), 0);
        Wq[cl].copy(chestQ).multiply(euler(0, 0, sd * (.010 * breath + .05 * gw - .02 * abs(G.stoop) * 4 + sd * -.0))); chain(cl); chain(ua);
        const swing = -str * sd * .40 * G.arms * W1 * tight, fl = .17 + .20 * W1 + max(0, swing) * .75 + .03 * n1(.6, i * 3), al = .115 + (e.outfit && e.outfit.top === 'coat' ? .045 : 0) + (busy && e.attribute.kind === 'notebook' ? .06 : 0) + (sd < 0 && e.attribute && e.attribute.kind === 'satchel' ? .12 : 0) + (S.b.width - 1) * .55 + S.b.belly * 1.1 + .02 * n1(.47, 5 + i), phi = swing - .02 + .02 * n1(.52, i) - lean * .5, inn = .13;
        const ud = V(sd * sin(al), -cos(al) * cos(phi), cos(al) * sin(phi)), fd = V(sd * sin(al - inn), -cos(al - inn) * cos(phi + fl), cos(al - inn) * sin(phi + fl)), pol = V(sd * -.28, -cos(phi + fl + .9), sin(phi + fl + .9));
        for (const v of [ud, fd, pol]) v.applyQuaternion(chestQ);
        const qu = orient(armBind[i], ud, pol), qf = orient(armBind[i], fd, pol), qh = qf.clone().multiply(Q().setFromAxisAngle(V(0, 0, 1), -sd * (.10))).multiply(Q().setFromAxisAngle(V(1, 0, 0), -.10 - .12 * swing));
        const reachTo = (T, w, pole, hd, thumb) => {
          if (w < .002) return; const s0 = Wp[ua], D3 = T.clone().sub(s0), L1 = S.up, L2 = S.lo, dist = clamp(D3.length(), .12, (L1 + L2) * .994); D3.normalize(); const ca = (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), po = pole.clone().addScaledVector(D3, -pole.dot(D3)).normalize();
          const E = s0.clone().addScaledVector(D3, ca * L1).addScaledVector(po, sqrt(max(0, 1 - ca * ca)) * L1), H = s0.clone().addScaledVector(D3, dist), f = po.clone().negate(), u2 = E.clone().sub(s0).normalize(), f2 = H.clone().sub(E).normalize();
          qu.slerp(orient(armBind[i], u2, f), w); const th = thumb ? thumb.clone() : f; const qf2 = orient(armBind[i], f2, thumb ? f.clone().lerp(th, .55) : f); qf.slerp(qf2, w); qh.slerp(hd ? orient(armBind[i], hd, th) : qf2, w);
        };
        const inChest = (x, y, z) => V(x * h, y * h, z * h).applyQuaternion(chestQ).add(Wp[2]);
        const kind = busy && e.attribute.kind;
        if (kind === 'folder') reachTo(inChest(.030, -.105, .190 + S.b.belly * .4), 1, V(sd * .9, -.8, -.3), V(-.97, .20, .08).applyQuaternion(chestQ), V(.2, .95, .12));
        if (kind === 'tote') reachTo(inChest(.150, .085, .125), 1 - sit * .0, V(.55, -.9, -.2), V(.20, .72, -.52).applyQuaternion(chestQ), V(-.6, .5, .5));
        if (kind === 'cane') {
          const L = .84 * h; let tx, tz, ty = 0;
          if (st.plan && W > .05) { const p = st.plan, li = 0, q = {}; const k = lastIdx(p, li, st.u), qn = st.u / p.L, sp = (kk) => { const a = spot(p, li, kk, .0); return { x: a.x + sin(a.yaw) * .13 * h - cos(a.yaw) * .27 * h, z: a.z + cos(a.yaw) * .13 * h + sin(a.yaw) * .27 * h }; }; const a = sp(k); if (qn <= k + D) { q.x = a.x; q.z = a.z; } else { const tt = clamp((qn - k - D) / SW, 0, 1), b = sp(k + 2), m = sstep(0, 1, tt); q.x = mix(a.x, b.x, m); q.z = mix(a.z, b.z, m); ty = .07 * h * sin(PI * tt); } const X = q.x - st.x, Z = q.z - st.z; tx = c * X - s * Z; tz = s * X + c * Z; const wj = W1; tx = mix(-.25 * h, tx, wj); tz = mix(.12 * h, tz, wj); }
          else { tx = -.25 * h; tz = .12 * h + sit * .10 * h; }
          cane.x = tx; cane.z = damp(cane.z, tz, 30, dt); cane.y = damp(cane.y, ty, 30, dt);
          const hx = -.245 * h, hz = .06 * h + (cane.z - .06 * h) * .42, vy = sqrt(max(.1, L * L - (cane.x - hx) ** 2 - (cane.z - hz) ** 2)), top = V(hx, cane.y + vy, hz), ax = V(cane.x - hx, -vy, cane.z - hz).normalize();
          Wp[21].copy(top); Wq[21].copy(basis(ax.clone().negate(), Zf, Q()));
          reachTo(top.clone().add(V(-.004, .034 * h, -.052 * h)), 1, V(-.35, -.35, -1), V(.0, -.42, .90), V(.95, .1, .1));
        }
        if (carry) { const k = V(sd * .176, -.085 * h, .185 * h + S.b.belly * .5).applyQuaternion(chestQ).add(Wp[2]); reachTo(k, 1, V(sd * .8, -1, -.35), V(-sd * .13, -.05, .98).applyQuaternion(chestQ), V(-sd * .25, .95, 0)); }
        if (sit > .01 && !busy && !carry) { const kn = V(loc[i].x * .9, st.seat + .105 * h, pz + .33 * h); reachTo(kn, sit, V(sd * 1, -.3, -.7), V(-sd * .18, -.32, .92), V(-sd * .95, .1, .1)); }
        for (const g of gest) if (g.name !== 'nod' && (g.both || g.side === sd)) {
          const sh = Wp[ua].clone(), R = S.up + S.lo; let T, hd, th, pole = V(sd * .55, -1, -.35), tw = g.target && toLocal(g.target); const dir = tw ? tw.sub(sh).normalize() : V(sd * .45, -.18, .87); if (dir.z < .1) { dir.z = .1; dir.normalize(); }
          if (g.name === 'point') { T = sh.clone().addScaledVector(dir, R * .955); hd = dir; th = V(-sd * .5, .85, 0); }
          else if (g.name === 'present') { const d2 = dir.clone(); d2.y = clamp(d2.y, -.35, .18) - .20; d2.normalize(); T = sh.clone().addScaledVector(d2, R * .86); hd = d2.clone().add(V(sd * .1, .28, 0)).normalize(); th = V(sd * 1, .25, -.2); }
          else if (g.name === 'welcome') { T = sh.clone().add(V(sd * .17, -.25, .33).multiplyScalar(h)); hd = V(sd * .42, .12, .88); th = V(sd * .85, .45, -.3); }
          else if (g.name === 'wave') { const a = sin(g.t * 7.5) * .34; T = sh.clone().add(V(sd * (.17 + .02 * sin(g.t * 7.5)), .15, .20).multiplyScalar(h)); hd = V(sin(a) + sd * .08, cos(a), .10); th = V(-sd, 0, .15); pole = V(sd * .9, -.9, -.1); }
          else if (g.name === 'think') { T = Wp[4].clone().add(V(sd * .050, -.150, .150).multiplyScalar(h)); hd = V(-sd * .42, .86, -.10); th = V(-sd * .7, .2, -.7); pole = V(sd * .25, -1, .15); }
          else if (g.name === 'heart') { T = inChest(sd * .105, .045, .165); hd = V(-sd * .93, .34, -.02).applyQuaternion(chestQ); th = V(0, .95, .2); pole = V(sd * .9, -.8, -.1); }
          else { const q = g.phase + i * 1.9; T = sh.clone().add(V(sd * (.02 + .07 * n1(1.5, q)), -.275 + .055 * n1(2.3, q + 1), .27 + .05 * n1(1.9, q + 2)).multiplyScalar(h)); hd = V(-sd * (.12 + .3 * n1(1.2, q + 4)), .22 + .32 * n1(2.3, q + 1.3), .9); th = V(sd * (.35 + .5 * n1(.9, q)), .85, -.1); }
          if (T) reachTo(T, g.w, pole, hd, th);
        }
        const arm = pose && (sd > 0 ? pose.left : pose.right);
        if (arm) {
          const k = typeof arm === 'string' ? { kind: arm } : arm, at3 = (x, y, z) => V(x * h, y * h, z * h), wd = S.b.width; let T, pl, hd, th;
          if (k.kind === 'pocket') { T = V(sd * .158 * wd * h, Wp[0].y - .035 * h, .045 * h + pz); pl = V(sd * .75, -.2, -.8); hd = V(-sd * .10, -.96, .16); th = V(0, .1, 1); }
          else if (k.kind === 'clasp') { T = V(sd * .060 * h, Wp[0].y - .010 * h + (sd > 0 ? .012 * h : 0), .160 * h + pz + S.b.belly * .5 + (sd > 0 ? .022 * h : 0)); pl = V(sd * .9, -.5, -.35); hd = V(-sd * .80, -.52, .10); th = V(-sd * .2, .5, .8); }
          else if (k.kind === 'cross') { T = inChest(-sd * .070, -.060 + (sd > 0 ? .030 : 0), .165 + S.b.belly * .4 + (sd > 0 ? .030 : 0)); pl = V(sd * .85, -.9, .10); hd = V(-sd * .95, .16, -.16).applyQuaternion(chestQ); th = V(0, .9, .3); }
          else if (k.kind === 'behind') { T = V(sd * .035 * h, Wp[0].y + .020 * h, -.170 * h + pz); pl = V(sd * .85, -.1, -.6); hd = V(-sd * .75, -.6, -.05); th = V(0, .5, -.8); }
          else if (k.kind === 'hip') { T = V(sd * .185 * wd * h, Wp[0].y + .055 * h, .035 * h + pz); pl = V(sd * 1, -.05, -.35); hd = V(-sd * .62, -.35, .68); th = V(-sd * .2, .4, -.9); }
          else if ((k.kind === 'shoulder' || k.kind === 'back') && k.who) {
            const o = k.who, nb = o.bones, far = (toLocal(nb[B.armL]).x - toLocal(nb[B.armR]).x) * sd > 0 ? B.armL : B.armR, F1 = toLocal(nb[far]), C1 = toLocal(nb[B.neck]), hh = o.entry.height / 1.75;
            if (k.kind === 'back') { T = F1.clone().lerp(C1, .62).add(V(0, -.17 * hh, -.150 * hh)); pl = V(sd * .3, -.8, -.6); hd = V(sd * .92, .20, .16); th = V(0, .9, -.1); }
            else { T = F1.clone().lerp(C1, .30).add(V(0, .066 * hh, -.060 * hh)); pl = V(sd * .1, .10, -1); hd = V(sd * .72, -.42, .55); th = V(-sd * .3, .3, .9); }
          } else if (k.at) { T = at3(...k.at); pl = V(...(k.elbow || [sd * .6, -.7, -.4])); hd = k.hand ? V(...k.hand) : null; th = k.thumb ? V(...k.thumb) : null; }
          if (T) reachTo(T, 1, pl, hd && hd.normalize(), th);
        }
        Wq[ua].copy(qu); chain(fa); Wq[fa].copy(qf); chain(ha); Wq[ha].copy(qh);
      }
      if (e.attribute && e.attribute.kind === 'tote') { const w = V(...P[21]).sub(V(...P[2])).applyQuaternion(chestQ).add(Wp[2]); Wp[21].copy(w); Wq[21].copy(euler(.05 * W1 * sin(2 * ph - .9) + .012 * n1(.9), hipYaw * .3, -list * .3 + .02 * W1 * sin(ph))); }
      for (let i = 0; i < 2; i++) {
        const t0 = i ? 17 : 13, f = loc[i]; chain(t0); const A3 = V(f.x, f.y, f.z), D3 = A3.clone().sub(Wp[t0]), L1 = S.th, L2 = S.sn, dist = clamp(D3.length(), .2, (L1 + L2) * .9995); D3.normalize();
        const ca = (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), ky = f.yaw * .75 + hipYaw * .25, po = V(sin(ky), 0, cos(ky)); po.addScaledVector(D3, -po.dot(D3)).normalize();
        const K = Wp[t0].clone().addScaledVector(D3, ca * L1).addScaledVector(po, sqrt(max(0, 1 - ca * ca)) * L1), u1 = K.clone().sub(Wp[t0]).normalize(), u2 = A3.clone().sub(K).normalize();
        Wq[t0].copy(orient(legBind, u1, po)); chain(t0 + 1); Wq[t0 + 1].copy(orient(legBind, u2, po)); chain(t0 + 2); Wq[t0 + 2].copy(euler(f.pitch, f.yaw, 0)); chain(t0 + 3); Wq[t0 + 3].copy(euler(f.pitch + f.toe, f.yaw, 0));
      }
      for (let i = 0; i < bones.length; i++) { const p = PARENT[i]; if (p < 0) { bones[i].position.copy(Wp[i]); bones[i].quaternion.copy(Wq[i]); } else bones[i].quaternion.copy(Wq[p]).invert().multiply(Wq[i]); }
      if (portrait && portrait.mode === 'carry') { const o = V(0, -.035 * h, .285 * h + S.b.belly * .5).applyQuaternion(chestQ).add(Wp[2]); portrait.obj.position.copy(o); portrait.obj.quaternion.copy(chestQ).multiply(euler(-.12, 0, 0)); }
      const U = shade.material.uniforms; U.fL.value.set(loc[0].x, loc[0].z, max(0, loc[0].y - S.ank), 0); U.fR.value.set(loc[1].x, loc[1].z, max(0, loc[1].y - S.ank), 0); U.yaw.value.set(loc[0].yaw, loc[1].yaw); U.body.value.set(px, pz * .7, 0);
      if (sunDir) { const l = hypot(sunDir.x, sunDir.z) || 1, X = -sunDir.x / l, Z = -sunDir.z / l; U.dir.value.set(c * X - s * Z, s * X + c * Z, clamp(h * 1.5 * l / max(.2, sunDir.y), .3, 1.75) * (1 - sit * .35)); }
      labelW = damp(labelW, labelOn ? share : 0, 6, dt); label.visible = labelW > .02; label.material.opacity = labelW; label.position.set(Wp[4].x * .6, Wp[4].y + (LABEL_UP[e.hair && e.hair.style] || .240) * h, Wp[4].z * .6);
      if (opts.lod === 'auto' && opts.camera) { const d = opts.camera.position.distanceTo(group.getWorldPosition(_look)); api.setLod(d > (level === 'far' ? 11 : 12) ? 'far' : d > (level === 'near' ? 5.2 : 4.6) ? 'mid' : 'near'); }
      return api;
    }
    const _look = V(), _loc = V(), _up = V(0, 1, 0), _nv = V();
    function pointOf(t) { if (!t) return null; if (t.local) return _loc.copy(t.local); if (t.headWorld) return t.headWorld(_loc); if (t === 'camera') return opts.camera ? _loc.setFromMatrixPosition(opts.camera.matrixWorld) : null; if (t.isObject3D) return t.getWorldPosition(_loc); if (Array.isArray(t)) return _loc.set(t[0], t[1], t[2]); return _loc.copy(t); }
    function targetLocal() { const p = pointOf(look.target); if (!p) return null; const q = p.clone(); if (group.parent && !look.target.local) group.parent.worldToLocal(q); return q; }
    function toLocal(t) { const p = pointOf(t); if (!p) return null; const q = p.clone(); if (group.parent && !t.local) group.parent.worldToLocal(q); const X = q.x - st.x, Z = q.z - st.z, c = cos(st.yaw), s = sin(st.yaw); return V(c * X - s * Z, q.y - st.y, s * X + c * Z); }
    function face(f) { if (typeof f === 'number') st.faceYaw = f; else { const p = pointOf(f); if (!p) return; const q = p.clone(); if (group.parent && !f.local) group.parent.worldToLocal(q); st.faceYaw = atan2(q.x - st.x, q.z - st.z); } }
    const api = {
      id: e.id, entry: e, group, mesh, label, bones,
      update,
      walkTo(points, speed, o = {}) {
        let p = points; if (!o.loop && o.fromHere !== false) p = [V(st.x, st.y, st.z), ...points]; st.sitTo = 0;
        if (o.loop && o.fromHere !== false) { const q = new Line(points, true).at(0); if (hypot(q.x - st.x, q.z - st.z) > .3) return api.walkTo([q], speed, { onArrive: () => api.walkTo(points, speed, o) }); }
        const q0 = p[0].isVector3 ? p[0] : new Line(p, o.loop).at(0); if (o.fromHere === false) { st.x = q0.x; st.y = q0.y; st.z = q0.z; st.yaw = st.faceYaw = new Line(p, o.loop).yaw(0); st.mode = 'stand'; st.v = 0; setFeet(); }
        if (!o.loop && new Line(p).S < .35) { if (o.facing !== undefined) face(o.facing); if (o.onArrive) o.onArrive(api); return api; }
        if (st.mode === 'walk' && st.v > .4) startPlan(p, speed, o); else { st.queue = { points: p, speed, o }; if (st.mode === 'walk') { st.mode = 'stand'; st.plan = null; st.v = 0; } } return api;
      },
      standAt(position, facing) { if (position) { const p = position.isVector3 ? position : new Line([position, position]).p[0]; st.x = p.x; st.y = p.y; st.z = p.z; st.mode = 'stand'; st.plan = null; st.queue = null; st.v = 0; st.W = 0; st.sit = st.sitTo = 0; if (facing !== undefined) face(facing); st.yaw = st.faceYaw; st.turn = 0; setFeet(); update(0); } else if (facing !== undefined) face(facing); return api; },
      sit(o = {}) { if (o === false) return api.stand(); st.seat = o.height || .45; st.sitTo = 1; if (o.now) st.sit = 1; return api; },
      stand() { st.sitTo = 0; return api; },
      stop() { if (st.plan && st.mode === 'walk') { const p = st.plan, d = bodyAt(p, st.u), pts = [1, 2, 3].map(i => p.line.at(d + i * p.L * .5)); startPlan([V(st.x, st.y, st.z), ...pts], p.v, {}); } st.queue = null; return api; },
      lookAt(target, o = {}) { look.target = target || null; turnAllowed = o.turnBody !== false; look.gy = look.gp = 0; return api; },
      gesture(name, o = {}) { const busy = e.attribute && BUSY[e.attribute.kind] || 0; let side = o.hand ? (o.hand === 'left' ? 1 : -1) : 0; if (!side && o.target) { const q = toLocal(o.target); side = q && q.x > .15 ? 1 : -1; } if (!side) side = -1; if (busy === side && !o.hand) side = -busy; const dur = o.duration || { nod: 1.9, wave: 2.6, point: 3, present: 3.4, welcome: 3, think: 4.5, heart: 3.2, talk: 5 }[name] || 3; const both = name === 'welcome' && !busy; gest.push({ name, target: o.target, side, both: both || (name === 'talk' && !busy), hold: !!o.hold, dur, in: name === 'nod' ? .3 : .75, out: name === 'nod' ? .5 : .85, t: 0, w: 0, phase: rnd() * 9 }); return api; },
      setPose(p) { pose = p || null; return api; },
      endGestures() { gest.forEach(g => { g.release = true; }); return api; },
      setLabelVisible(b) { labelOn = !!b; return api; },
      setPortrait(src, mode = 'stand', o = {}) {
        if (portrait) { portrait.obj.removeFromParent(); portrait.obj.userData.dispose(); portrait = null; carry = null; } if (mode === 'none') return api;
        const obj = makePortrait(THREE, src, mode === 'stand'); portrait = { obj, mode }; group.add(obj); carry = mode === 'carry'; if (mode === 'stand') { const sd = o.side === 'left' ? 1 : -1; obj.position.set(sd * (o.distance || .52), obj.userData.height, .10); obj.rotation.y = -sd * .16; } return api;
      },
      setLod(l) { if (l !== level) { if (!held[l]) { held[l] = bodyOf(THREE, e, LOD[l]); held[l].users++; } mesh.geometry = held[l].geometry; level = l; } return api; },
      get lod() { return level; }, get triangles() { return mesh.geometry.index.count / 3; },
      place,
      setShadows(cast, receive) { mesh.castShadow = !!cast; if (mesh.receiveShadow !== !!receive) { mesh.receiveShadow = !!receive; mesh.material.needsUpdate = true; } return api; },
      setShade(o) { const U = shade.material.uniforms; if (o.long !== undefined) U.longer.value = o.long; if (o.amount !== undefined) U.amount.value = o.amount; if (o.tint !== undefined) U.tint.value.set(o.tint); if (o.lift !== undefined) shade.position.y = o.lift; if (o.normal) shade.quaternion.setFromUnitVectors(_up, _nv.copy(o.normal).applyAxisAngle(_up, -st.yaw)); return api; },
      setSun(v) { sunDir = v; return api; },
      setPace(k) { st.yield = k; return api; },
      headWorld(out = V()) { out.copy(Wp[4]); out.y += .10 * h; return rig.localToWorld(out); },
      get state() { return { mode: st.queue ? 'turning' : st.sit > .5 ? 'sit' : st.mode, x: st.x, y: st.y, z: st.z, yaw: st.yaw, speed: st.v, u: st.u, step: st.plan ? st.plan.L : 0, feet: feet.map(f => ({ x: f.x, y: f.y, z: f.z, yaw: f.yaw, pitch: f.pitch, air: !!f.air })) }; },
      setLabelShare(k) { share = k; return api; },
      stats: { parts: near.parts, triangles: near.geometry.index.count / 3, vertices: near.geometry.attributes.position.count, buildMs: near.ms },
      dispose() { group.removeFromParent(); mesh.material.dispose(); for (const b of Object.values(held)) if (--b.users <= 0) { b.geometry.dispose(); cache.delete(b.key); } mesh.skeleton.dispose(); shade.geometry.dispose(); shade.material.dispose(); label.material.map.dispose(); label.material.dispose(); if (portrait) portrait.obj.userData.dispose(); }
    };
    if (opts.position) api.standAt(opts.position, opts.facing || 0); else update(0);
    return api;
  }
  function walkGroup(figs, points, speed = 1.15, o = {}) {
    const T = T3; const base = new Line(points, o.loop), gap = o.gap || .86, lanes = o.lanes || figs.map((f, i) => { const row = floor(i / (o.abreast || 2)), a = min(o.abreast || 2, figs.length - row * (o.abreast || 2)), k = i % (o.abreast || 2); return { side: (k - (a - 1) / 2) * gap + (row % 2 ? .16 : -.08), back: row * 1.25 + (k % 2) * .28 }; });
    figs.forEach((f, i) => { const l = lanes[i], pts = base.offset(l.side), ln = new Line(pts, o.loop); let P = pts;
      if (o.loop) { const d = ((-l.back % ln.S) + ln.S) % ln.S, n = pts.length; P = Array.from({ length: n }, (_, j) => ln.at(d + ln.S * j / n)); }
      else { const y = ln.yaw(0), a = ln.at(0); P = [V(a.x - sin(y) * l.back, a.y, a.z - cos(y) * l.back), ...pts]; if (l.back) { const cut = o.keepOrder === false ? 0 : l.back; if (cut) { const L2 = new Line(P), m = max(6, round(L2.S / .5)); P = Array.from({ length: m + 1 }, (_, j) => L2.at((L2.S - cut) * j / m)); } } }
      const S1 = new Line(P, o.loop).S; f.walkTo(P, speed * S1 / base.S, { loop: o.loop, fromHere: false, facing: o.facing, onArrive: o.onArrive, lead: i % 2 }); });
    return figs;
  }
  function poseGroup(figs, data) {
    const by = Object.fromEntries(figs.map(f => [f.id, f])), arm = (a) => a && a.who && typeof a.who === 'string' ? { ...a, who: by[a.who] } : a;
    for (const [id, p] of Object.entries(data)) { const f = by[id]; if (!f) continue; f.standAt([p.at[0], 0, p.at[1]], p.turn || 0); f.setPose({ ...p, left: arm(p.left), right: arm(p.right) }); }
    for (let i = 0; i < 3; i++) figs.forEach(f => { f.update(0, 0); f.group.updateMatrixWorld(true); }); return figs;
  }
  function courtesy(figs, radius = .75) {
    const s = figs.map(f => f.state); s.forEach((a, i) => { let k = 1; if (a.mode === 'walk') s.forEach((b, j) => { if (i === j) return; const dx = b.x - a.x, dz = b.z - a.z, d = hypot(dx, dz), ahead = (dx * sin(a.yaw) + dz * cos(a.yaw)) / max(d, .01); const facing = cos(a.yaw - b.yaw); if (d < radius * 2 && ahead > .55 && (facing > .2 || i > j)) k = min(k, clamp((d - radius * .8) / (radius * .9), .12, 1)); }); figs[i].setPace(k); });
  }
  function tidyLabels(figs, camera) {
    const b = figs.filter(f => f.label.parent).map(f => { const p = f.label.getWorldPosition(V()), d = p.distanceTo(camera.position); p.project(camera); const k = 1 / (Math.tan(camera.fov * PI / 360) * d); return { f, d, x: p.x, y: p.y, w: f.label.scale.x * k / camera.aspect, h: f.label.scale.y * k, off: p.z > 1 }; }).sort((a, c) => a.d - c.d), kept = [];
    for (const q of b) { const hit = kept.some(r => abs(r.x - q.x) < (r.w + q.w) * .52 && q.y < r.y + r.h && r.y < q.y + q.h); q.f.setLabelShare(hit || q.off ? 0 : 1); if (!hit && !q.off) kept.push(q); }
  }
  function prepare(THREE, cast, onEach, lods = [1]) { kit(THREE); return cast.reduce((p, e, i) => p.then(() => new Promise(r => setTimeout(() => { lods.forEach(l => bodyOf(THREE, e, l)); if (onEach) onEach(i + 1, cast.length); r(); }, 0))), Promise.resolve()); }
  function dress(c) {
    const all = window.JourneyFigureCast.cast, base = all.find(p => p.id === (c.like || c.id)) || all[0], look = c.look || {}, e = { ...base, ...look, id: c.id, name_he: c.name || '', name_en: c.name_en || '' };
    for (const k of ['build', 'hair', 'glasses', 'beard', 'palette', 'outfit', 'gait']) if (base[k] && look[k]) e[k] = { ...(k === 'outfit' && look[k].top && look[k].top !== base[k].top ? {} : base[k]), ...look[k] };
    return e;
  }
  (window.JourneyLookdev = window.JourneyLookdev || {}).figure = { create, walkGroup, poseGroup, courtesy, tidyLabels, prepare, dress, bakeKey, LOD, cast: window.JourneyFigureCast.cast, WOOD: window.JourneyFigureCast.WOOD, placeLight, shadowMaterial, makeLabel: (THREE, e, o) => { kit(THREE); return makeLabel(THREE, e, o); } };
})();
