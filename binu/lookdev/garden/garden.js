
(function () {
'use strict';
const TAU = Math.PI * 2, R_GATE = 15.9, R_WALL = 16.9;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mixn = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const GATES = [
  { key: 'booth',       name: { he: 'האולפן', en: 'The studio' },       color: 0xffa24a, glow: 1.0 },
  { key: 'wonders',     name: { he: 'שדה הפלאים', en: 'The field of wonders' },   color: 0x6d86ff, glow: 1.0 },
  { key: 'workshop',    name: { he: 'הסדנה', en: 'The workshop' },        color: 0xe4f1ff, glow: 0.8 },
  { key: 'meeting',     name: { he: 'חדר השיחה', en: 'The meeting room' },    color: 0xff8248, glow: 0.95 },
  { key: 'library',     name: { he: 'הספרייה', en: 'The library' },      color: 0xf0c25e, glow: 1.0 },
  { key: 'practice',    name: { he: 'בעבודה', en: 'At work' },     color: 0xffe2bd, glow: 0.85 },
  { key: 'observatory', name: { he: 'מצפה הצרכים', en: 'The needs observatory' },  color: 0x2f7dff, glow: 1.1 }
];
const gatePhi = i => (135 - 45 * i) * Math.PI / 180;
const MOUTHS = { study: { a: 287, w: 1.6 }, hosting: { a: 73, w: 1.1 } };
const ROAD = [[0, 17.4], [0, 21], [-4, 31], [-1.5, 40.5], [5.4, 53], [2, 66], [-4, 78], [-8, 90], [-10.87, 103.43], [-12, 116]];
const FOOT = [[-4, 31], [-8, 44], [-6, 57], [2, 70], [12, 86], [20.5, 98], [22.45, 105.64], [23.4, 116]];
const VALLEY = [[17, -.35], [19, -1.0], [21, -1.62], [24, -2.25], [31, -3.3], [40.5, -4.5], [53, -5.7], [66, -6.3], [78, -6.1], [88, -4.0], [97, -1.7], [105, -2.4], [120, -6.5], [150, -14], [190, -24]];
const valleyY = r => { let i = 1; while (i < VALLEY.length - 1 && r > VALLEY[i][0]) i++; const p = VALLEY, a = p[i - 1], b = p[i], z = p[Math.max(0, i - 2)], c = p[Math.min(p.length - 1, i + 1)], h = b[0] - a[0], t = clamp((r - a[0]) / h, 0, 1), m0 = (b[1] - z[1]) / (b[0] - z[0]) * h, m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * m1; };
const hillY = (x, z) => { const r = Math.hypot(x, z), wave = 1.6 * Math.sin(x * .07 + 1) * Math.cos(z * .06) * sstep(22, 50, r), old = -.35 - 26 * sstep(17, 105, r) - 3 * sstep(17.2, 24, r) + wave, w = 1 - sstep(.62, 1.35, Math.abs(Math.atan2(x, z))); return w <= 0 ? old : mixn(old, valleyY(r) + wave * .22, w); };
const TIMES = [
  { k: 0.00, zen: 0x0c2148, mid: 0x2f5c86, hor: 0x8a8d92, glow: 0xff9440, gs: 0.95, ga: -30, sun: 0xffa35e, si: 4.6, sa: -30, se: 13, hs: 0x7593c8, hg: 0x55463c, hi: 0.72, star: 0.05, cloud: 0xe8905c, cs: 0.42, lan: 0.80, fly: 0.55 },
  { k: 0.20, zen: 0x071230, mid: 0x1c3767, hor: 0x4b5478, glow: 0xf07a3a, gs: 0.62, ga: -34, sun: 0xffa070, si: 0.0, sa: -34, se: 9,  hs: 0x5c7cc0, hg: 0x35323c, hi: 0.62, star: 0.62, cloud: 0x7c4c5c, cs: 0.30, lan: 1.0, fly: 1.0 },
  { k: 0.50, zen: 0x040919, mid: 0x0c1b3c, hor: 0x1d2f52, glow: 0x2a4a80, gs: 0.22, ga: 0,   sun: 0x9db8ff, si: 1.0, sa: 70, se: 48, hs: 0x4a66a8, hg: 0x20242f, hi: 0.52, star: 1.0, cloud: 0x2b3c60, cs: 0.22, lan: 1.0, fly: 1.0 },
  { k: 0.80, zen: 0x122a55, mid: 0x3d619a, hor: 0x8a8ca8, glow: 0xff9a78, gs: 0.6, ga: 38,  sun: 0xffb08a, si: 0.0, sa: 38, se: 10, hs: 0x7f9bd0, hg: 0x51474a, hi: 0.85, star: 0.35, cloud: 0xe08f8a, cs: 0.40, lan: 0.6, fly: 0.4 },
  { k: 1.00, zen: 0x2f69ae, mid: 0x7daad2, hor: 0xdccdc0, glow: 0xffbe68, gs: 1.6, ga: 38, sun: 0xffcf96, si: 4.7, sa: 38, se: 17, hs: 0xa4c2ea, hg: 0x7d6a54, hi: 1.05, star: 0.0, cloud: 0xffd0a8, cs: 0.42, lan: 0.15, fly: 0.0 }
];
const GLSL_COMMON = `
uniform float uT,uGust,uLan,uStar,uGlowS,uCloudS,uFly;
uniform vec3 uZen,uMid,uHor,uGlow,uGlowDir,uCloud,uWindDir,uKeyDir,uKeyCol;
uniform sampler2D uNoise,uPool;
uniform vec4 uGate[8];   // rgb light of the world behind it, a strength
uniform float uPath[8];  // 0..1 how much of its light the path remembers
float h11(float n){return fract(sin(n*127.1)*43758.5453);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 skyBase(vec3 d){
  float h=max(d.y,0.);
  vec3 c=mix(uHor,uMid,smoothstep(0.,.30,h));
  c=mix(c,uZen,smoothstep(.12,.80,h));
  float az=dot(normalize(d.xz+1e-5),normalize(uGlowDir.xz))*.5+.5;
  c=mix(c,uGlow*(.55+.6*uGlowS),clamp(uGlowS*pow(az,6.)*exp(-h*6.5)*.80,0.,.92));
  c+=uGlow*vec3(1.,.86,.7)*uGlowS*pow(max(dot(d,uGlowDir),0.),30.)*.6;
  return c;
}
`;
const GLSL_WIND = `
vec3 sway(vec3 p){
  float k=smoothstep(1.7,6.6,p.y)*.55+smoothstep(1.,4.2,length(p.xz))*.45*smoothstep(1.6,2.8,p.y);
  float g=texture2D(uNoise,p.xz*.021-uWindDir.xz*uT*.045).r*uGust;
  vec3 o=uWindDir*(.02+.16*g)*k;
  o+=vec3(sin(uT*1.27+p.x*.8+p.y*.6),.6*sin(uT*1.61+p.z*1.1),cos(uT*1.09+p.z*.7))*(.012+.028*g)*k;
  return o;
}`;
const GLSL_LIGHT = `
uniform vec4 uPatch;
vec3 gateDir(float s){float a=s*.78539816;return vec3(sin(a),0.,-cos(a));}
int gateIndex(float s){return int(mod(3.-s+8.,8.));}
vec4 poolAt(vec3 g){vec4 q=texture2D(uPool,g.xz/44.+.5);q.rgb*=q.rgb*3.2;return q;}
vec3 placeLight(vec3 g,vec3 n){
  vec3 c=poolAt(g).rgb*uLan*exp(-max(g.y-.7,0.)*.62)*(.65+.35*abs(n.y));
  if(uPatch.w>0.)c+=vec3(1.,.50,.17)*uPatch.w*(1.-smoothstep(uPatch.z*.35,uPatch.z,length(g.xz-uPatch.xy)))*exp(-max(g.y-.9,0.)*1.2);
  float s=floor(atan(g.x,-g.z)/.78539816+.5);
  vec4 w=uGate[gateIndex(s)];
  vec3 v=gateDir(s)*${R_GATE.toFixed(1)}+vec3(0.,1.5,0.)-g;
  float d2=dot(v,v);
  c+=w.rgb*w.a*max(dot(n,v)/sqrt(d2)*.8+.2,0.)*3.2/(1.+d2*.85);
  return c;
}`;
function noiseTexture(T, size, rnd) {
  const data = new Uint16Array(size * size * 4), hf = T.DataUtils.toHalfFloat;
  const field = (period, oct, gain, ridge) => {
    const out = new Float32Array(size * size); let amp = 1, sum = 0;
    for (let o = 0; o < oct; o++, period *= 2, amp *= gain) {
      const lat = new Float32Array(period * period); for (let i = 0; i < lat.length; i++) lat[i] = rnd();
      sum += amp;
      for (let y = 0; y < size; y++) {
        const fy = y / size * period, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), a = y0 * period, b = ((y0 + 1) % period) * period;
        for (let x = 0; x < size; x++) {
          const fx = x / size * period, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % period;
          let v = mixn(mixn(lat[a + x0], lat[a + x1], sx), mixn(lat[b + x0], lat[b + x1], sx), sy);
          if (ridge) v = 1 - Math.abs(v * 2 - 1);
          out[y * size + x] += v * amp;
        }
      }
    }
    let lo = 1e9, hi = -1e9; for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; }
    for (let i = 0; i < out.length; i++) out[i] = (out[i] - lo) / (hi - lo);
    return out;
  };
  const f = [field(4, 6, .55), field(5, 6, .5), field(64, 3, .7), field(6, 5, .55, true)];
  for (let i = 0; i < size * size; i++) for (let c = 0; c < 4; c++) data[i * 4 + c] = hf(f[c][i]);
  const t = new T.DataTexture(data, size, size, T.RGBAFormat, T.HalfFloatType);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return t;
}
function create(T, opts) {
  opts = Object.assign({ seed: 5731, time: 0, sprigs: 2950, shadowSize: 2048, shadowEvery: 3, gates: null, lang: 'he', rtl: null }, opts || {});
  let seed = opts.seed >>> 0;
  const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rr = (a, b) => a + (b - a) * rnd();
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const C = h => new T.Color(h);
  const group = new T.Group(); group.name = 'Garden';
  const trash = [];
  const own = o => (trash.push(o), o);
  const rtl = opts.rtl === null ? opts.lang === 'he' : opts.rtl, say = n => typeof n === 'string' ? n : n[opts.lang] || n.he;
  const defs = GATES.map((g, i) => Object.assign({}, g, (opts.gates || [])[i])).map(d => Object.assign(d, { name: say(d.name) }));
  let s2 = 917; const own2 = () => { s2 = (s2 * 16807) % 2147483647; return s2 / 2147483647; };
  const U = {
    uT: { value: 0 }, uGust: { value: .6 }, uLan: { value: 1 }, uStar: { value: 0 }, uGlowS: { value: 1 }, uCloudS: { value: .5 }, uFly: { value: 1 },
    uZen: { value: C(0) }, uMid: { value: C(0) }, uHor: { value: C(0) }, uGlow: { value: C(0) }, uCloud: { value: C(0) },
    uGlowDir: { value: V(0, 0, -1) }, uWindDir: { value: V(.74, 0, -.67).normalize() }, uKeyDir: { value: V(0, 1, 0) }, uKeyCol: { value: C(0) },
    uNoise: { value: own(noiseTexture(T, 512, rnd)) }, uPool: { value: null },
    uGate: { value: Array.from({ length: 8 }, (_, i) => { const d = defs[i]; if (!d) return new T.Vector4(0, 0, 0, 0); const c = C(d.color); return new T.Vector4(c.r, c.g, c.b, d.glow); }) },
    uPath: { value: new Array(8).fill(0) },
    uPatch: { value: new T.Vector4(0, 0, 1, 0) },
    uRoad: { value: null }, uRoadLit: { value: V(0, 0, 0) }, uFoot: { value: 0 }, uCar: { value: new T.Vector4(0, 0, 0, 1) }, uCarOn: { value: 0 }, uRoadPx: { value: 1080 }
  };
  function patch(mat, o = {}) {
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U, o.uniforms || {});
      const move = o.wind ? 'gp.xyz+=sway(gp.xyz);' : '';
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\n' + GLSL_COMMON + GLSL_WIND + '\nvarying vec3 vG;varying vec3 vGN;varying vec3 gVP;\n' + (o.vdecl || ''))
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.vnormal || ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vert || ''))
        .replace('#include <project_vertex>', `
          vec4 gp=vec4(transformed,1.);vec3 gn=vec3(0.,1.,0.);
          #ifndef IS_DEPTH
          gn=objectNormal;
          #endif
          #ifdef USE_INSTANCING
          gp=instanceMatrix*gp;gn=mat3(instanceMatrix)*gn;
          #endif
          ${move}${o.vafter || ''}
          ${o.world ? 'vG=(modelMatrix*gp).xyz;vGN=normalize(mat3(modelMatrix)*gn);' : 'vG=gp.xyz;vGN=normalize(gn);'}
          vec4 mvPosition=modelViewMatrix*gp;gVP=-mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;`)
        .replace('#include <worldpos_vertex>', `
          #if defined(USE_SHADOWMAP)||defined(USE_ENVMAP)||defined(DISTANCE)
          vec4 worldPosition=modelMatrix*gp;
          #endif`);
      if (o.depth) return;
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\n' + GLSL_COMMON + GLSL_LIGHT + `
          varying vec3 vG;varying vec3 vGN;varying vec3 gVP;
          vec3 bumpN(vec3 N,float h){
            vec3 p=-gVP;vec3 sx=dFdx(p),sy=dFdy(p);vec3 r1=cross(sy,N),r2=cross(N,sx);
            float det=dot(sx,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);float gl=length(g),gm=abs(det)*.75;g*=min(1.,gm/max(gl,1e-9))*smoothstep(.22,.75,abs(dot(N,normalize(gVP))));
            return normalize(abs(det)*N-g);
          }
          float tri(vec3 p,vec3 n,int ch){
            vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;
            vec4 a=texture2D(uNoise,p.zy)*w.x+texture2D(uNoise,p.xz)*w.y+texture2D(uNoise,p.xy)*w.z;
            return ch==0?a.r:ch==1?a.g:ch==2?a.b:a.a;
          }
          ` + (o.fdecl || ''))
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat gAo=1.;float gH=0.;float gGloss=0.;\n' + (o.albedo || ''))
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rough || ''))
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.normal !== undefined ? o.normal : 'normal=bumpN(normal,gH);'))
        .replace('#include <aomap_fragment>', `
          reflectedLight.indirectDiffuse*=gAo;reflectedLight.directDiffuse*=mix(1.,gAo,.45);
          ${o.noPlace ? '' : 'reflectedLight.indirectDiffuse+=diffuseColor.rgb*placeLight(vG,normalize(vGN))*mix(1.,gAo,.6);'}
          ${o.lit || ''}`)
        .replace('#include <opaque_fragment>', `
          {vec3 vdir=normalize((inverse(viewMatrix)*vec4(-gVP,0.)).xyz);
          ${o.last || ''}
          float dist=length(gVP);
          outgoingLight=mix(outgoingLight,mix(mix(uHor*.40+uMid*.14,uMid*.26+uZen*.55,smoothstep(0.,.35,uFly)),skyBase(normalize(vec3(vdir.x,.02,vdir.z)))*.8,smoothstep(-.40,-.02,vdir.y)),1.-exp(-max(dist-12.,0.)*${(o.haze || .0052).toFixed(4)}));}
          #include <opaque_fragment>`)
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb+=(h21(gl_FragCoord.xy)-.5)/255.;');
    };
    mat.customProgramCacheKey = () => 'garden-' + (o.key || 'plain') + (o.world ? '-w' : '') + (o.depth ? '-d' : '');
    return own(mat);
  }
  const depthOf = o => { const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); m.defines = { IS_DEPTH: '' }; return patch(m, Object.assign({}, o, { depth: true })); };
  function builder() {
    const pos = [], nor = [], col = [], low = [];
    const a = V(), b = V(), n = V(), m = V();
    function poly(pts, c, centre, plain = true) {
      a.subVectors(pts[1], pts[0]); b.subVectors(pts[2], pts[0]); n.crossVectors(a, b); if (n.lengthSq() < 1e-14 && pts[3]) { b.subVectors(pts[3], pts[0]); n.crossVectors(a, b); }
      n.normalize(); m.set(0, 0, 0); pts.forEach(p => m.add(p)); m.multiplyScalar(1 / pts.length);
      if (centre && n.dot(m.sub(centre)) < 0) { pts = pts.slice().reverse(); n.negate(); }
      for (let i = 1; i < pts.length - 1; i++) for (const p of [pts[0], pts[i], pts[i + 1]]) { if (plain) low.push(p.x, p.y, p.z); if (plain === 2) continue; pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); col.push(c.r, c.g, c.b); }
    }
    function block(map, hx, hy, hz, ch, c) {
      const h = [hx, hy, hz], e = h.map(v => 1 - Math.min(.8, ch / v)), centre = map(0, 0, 0);
      const P = (ax, s, u, v) => { const q = [0, 0, 0]; q[ax] = s; q[(ax + 1) % 3] = u * e[(ax + 1) % 3]; q[(ax + 2) % 3] = v * e[(ax + 2) % 3]; return map(q[0], q[1], q[2]); };
      for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) poly([P(ax, s, -1, -1), P(ax, s, 1, -1), P(ax, s, 1, 1), P(ax, s, -1, 1)], c, centre, ch <= 0);
      if (ch <= 0) return;
      for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) poly([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const q = [0, 0, 0]; q[ax] = s; q[(ax + 1) % 3] = u; q[(ax + 2) % 3] = v; return map(q[0], q[1], q[2]); }), c, centre, 2);
      const at = (ax, sg) => { const u = sg[(ax + 1) % 3], v = sg[(ax + 2) % 3]; return P(ax, sg[ax], u, v); };
      for (let ax = 0; ax < 3; ax++) { const b1 = (ax + 1) % 3, c1 = (ax + 2) % 3; for (const s of [-1, 1]) for (const t of [-1, 1]) { const g0 = [0, 0, 0], g1 = [0, 0, 0]; g0[ax] = -1; g1[ax] = 1; g0[b1] = g1[b1] = s; g0[c1] = g1[c1] = t; poly([at(b1, g0), at(b1, g1), at(c1, g1), at(c1, g0)], c, centre, false); } }
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) poly([at(0, [x, y, z]), at(1, [x, y, z]), at(2, [x, y, z])], c, centre, false);
    }
    const box = (M, x, y, z, w, h, d, c, ch = .02, tilt = 0) => { const q = V(), rot = new T.Matrix4().makeRotationY(tilt); block((u, v, s) => q.set(u * w / 2, v * h / 2, s * d / 2).applyMatrix4(rot).add(V(x, y, z)).applyMatrix4(M).clone(), w / 2, h / 2, d / 2, ch, c); };
    function bar(M, pts, r, sides, c) {
      for (let i = 0; i < pts.length - 1; i++) {
        const d = pts[i + 1].clone().sub(pts[i]).normalize(), u = Math.abs(d.y) > .9 ? V(1, 0, 0) : V(0, 1, 0), s = V().crossVectors(d, u).normalize(), w = V().crossVectors(s, d);
        const ring = (p, k) => p.clone().addScaledVector(s, Math.cos(k * TAU / sides) * r).addScaledVector(w, Math.sin(k * TAU / sides) * r).applyMatrix4(M);
        const mid = pts[i].clone().lerp(pts[i + 1], .5).applyMatrix4(M);
        for (let k = 0; k < sides; k++) poly([ring(pts[i], k), ring(pts[i], k + 1), ring(pts[i + 1], k + 1), ring(pts[i + 1], k)], c, mid);
      }
    }
    function geometry() {
      const g = own(new T.BufferGeometry());
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      return g;
    }
    function parts() {
      const full = Array.from({ length: 9 }, () => [[], [], []]), plain = Array.from({ length: 9 }, () => []);
      const which = (q, i) => { const x = (q[i] + q[i + 3] + q[i + 6]) / 3, z = (q[i + 2] + q[i + 5] + q[i + 8]) / 3; return Math.hypot(x, z) < 4.3 ? 8 : (Math.floor(Math.atan2(x, -z) / (TAU / 8) + .5) + 8) % 8; };
      for (let i = 0; i < pos.length; i += 9) { const f = full[which(pos, i)]; for (let k = i; k < i + 9; k++) { f[0].push(pos[k]); f[1].push(nor[k]); f[2].push(col[k]); } }
      for (let i = 0; i < low.length; i += 9) { const f = plain[which(low, i)]; for (let k = i; k < i + 9; k++) f.push(low[k]); }
      return full.map((f, i) => { if (!f[0].length) return null; const g = own(new T.BufferGeometry()), n0 = f[0].length / 3, n1 = plain[i].length / 3, zero = new Array(n1 * 3).fill(0); g.setAttribute('position', new T.Float32BufferAttribute(f[0].concat(plain[i]), 3)); g.setAttribute('normal', new T.Float32BufferAttribute(f[1].concat(zero), 3)); g.setAttribute('color', new T.Float32BufferAttribute(f[2].concat(zero), 3)); g.setDrawRange(0, n0); g.userData = { n0, n1 }; return g; }).filter(Boolean);
    }
    return { poly, block, box, bar, geometry, parts, get count() { return pos.length / 9; } };
  }
  const shade = (hex, v = .12) => { const c = C(hex), k = 1 + rr(-v, v); c.r *= k * (1 + rr(-.03, .03)); c.g *= k; c.b *= k * (1 + rr(-.05, .05)); return c; };
  const spread = (geo, mat, items, name, receive = false) => { const by = new Map(), p = V(); items.forEach(q => { if (!q) return; p.setFromMatrixPosition(q[0]); const k = Math.hypot(p.x, p.z) < 4 ? 8 : (Math.floor(Math.atan2(p.x, -p.z) / (TAU / 8) + .5) + 8) % 8; by.has(k) ? by.get(k).push(q) : by.set(k, [q]); }); for (const list of by.values()) { const m = new T.InstancedMesh(geo, mat, list.length); list.forEach(([M, c], i) => { m.setMatrixAt(i, M); m.setColorAt(i, c); }); m.computeBoundingSphere(); m.boundingSphere.radius += .4; m.castShadow = false; m.receiveShadow = receive; m.name = name; group.add(m); } };
  const add = (geo, mat, cast = true, receive = true, name = '') => { const m = new T.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = receive; m.name = name; group.add(m); return m; };
  const stone = builder(), wood = builder(), metal = builder();
  const LIME = 0xcdb48e, LIME2 = 0xb99f7b, WALNUT = 0x5a3822, OAK = 0x8a6038, BRASS = 0xb98a3c, IRON = 0x24262a;
  const tree = buildTree();
  function buildTree() {
    const strands = [];
    const lean = y => V(.20 * Math.sin(y * 1.1) - .05 * y, 0, .10 * Math.sin(y * 1.7 + 1));
    const limbs = [
      { a: 200, reach: 2.55, top: 3.7, r: .285 }, { a: 268, reach: 2.2, top: 4.4, r: .25 }, { a: 342, reach: 2.75, top: 3.55, r: .30 },
      { a: 50, reach: 2.3, top: 4.1, r: .27 }, { a: 118, reach: 2.5, top: 3.75, r: .26 }, { a: 300, reach: .75, top: 5.0, r: .23 }
    ];
    const spin = 1.55;
    const curveOf = (pts, n) => new T.CatmullRomCurve3(pts.map(p => p.p), false, 'centripetal').getPoints(n).map((p, i) => { const q = i / n * (pts.length - 1), k = Math.min(pts.length - 2, q | 0); return { p, r: mixn(pts[k].r, pts[k + 1].r, q - k) }; });
    const limbPaths = [];
    for (const L of limbs) {
      const a1 = L.a * Math.PI / 180, pts = [];
      const at = (y, off, da, r) => { const a = a1 - spin + da; const p = V(Math.cos(a) * off, y, -Math.sin(a) * off).add(lean(y)); pts.push({ p, r }); };
      at(-.25, .70, 0, L.r * 1.3); at(.18, .56, .28, L.r * 1.12); at(.62, .44, .66, L.r * 1.0); at(1.05, .41, 1.02, L.r * .95); at(1.42, .50, 1.32, L.r * .86);
      const n = 5;
      for (let i = 1; i <= n; i++) { const t = i / n, w = (1 - t * .3); at(1.42 + (L.top - 1.42) * Math.pow(t, .82) + rr(-.2, .2) * w, .50 + (L.reach - .50) * Math.pow(t, 1.12), spin + rr(-.27, .27) * w, L.r * mixn(.76, .13, Math.pow(t, .8))); }
      const c = curveOf(pts, 34); strands.push(c); limbPaths.push(c);
    }
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + .35, pts = [], h = rr(1.1, 1.9);
      for (let j = 0; j <= 5; j++) { const t = j / 5, y = -.25 + t * h, aa = a + t * spin * 1.05; pts.push({ p: V(Math.cos(aa) * mixn(.82, .46, Math.pow(t, .5)), y, -Math.sin(aa) * mixn(.82, .46, Math.pow(t, .5))).add(lean(y)), r: mixn(.22, .07, t) }); }
      strands.push(curveOf(pts, 14));
    }
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * TAU + rr(-.2, .2), L = rr(1.2, 2.15), b = rr(-.5, .5), pts = [];
      for (let j = 0; j <= 6; j++) { const t = j / 6, r = .55 + L * t * .92, aa = a + b * t * t + .22 * Math.sin(t * 5 + i); pts.push({ p: V(Math.cos(aa) * r, .52 * Math.pow(1 - t, 2.3) + .24 - .34 * t * t + .05 * Math.sin(t * 8 + i * 2), -Math.sin(aa) * r), r: mixn(.18, .035, Math.pow(t, .7)) }); }
      strands.push(curveOf(pts, 14));
    }
    const burls = []; for (let i = 0; i < 9; i++) { const L = limbPaths[i % 6], q = L[3 + (rnd() * 13 | 0)]; const a = rnd() * TAU; burls.push([{ p: q.p.clone().add(V(Math.cos(a), rr(-.3, .3), Math.sin(a)).multiplyScalar(q.r * .75)), r: q.r * rr(.34, .55) }]); }
    burls.forEach(b => { b.push({ p: b[0].p.clone().add(V(0, .03, 0)), r: b[0].r }); strands.push(b); });
    const S = []; strands.forEach((st, id) => {
      let N = V(1, 0, 0), s = id * 3.7;
      for (let i = 0; i < st.length - 1; i++) {
        const A = st[i], B = st[i + 1], d = B.p.clone().sub(A.p), l = d.length(); d.multiplyScalar(1 / Math.max(l, 1e-6));
        N = N.clone().addScaledVector(d, -N.dot(d)); if (N.lengthSq() < 1e-4) N.set(0, 0, 1); N.normalize().applyAxisAngle(d, .9 * l);
        S.push({ id, ax: A.p.x, ay: A.p.y, az: A.p.z, dx: B.p.x - A.p.x, dy: B.p.y - A.p.y, dz: B.p.z - A.p.z, l2: l * l || 1e-9, ra: A.r, rb: B.r, s, l, N, B: V().crossVectors(d, N) }); s += l;
      }
    });
    let hitSeg = null, hitT = 0;
    function field(x, y, z, list) {
      let d = 9, cur = 9, id = -1, best = 9; const K = .11;
      const fold = () => { if (id < 0) return; if (d === 9) { d = cur; return; } const h = Math.max(K - Math.abs(d - cur), 0) / K; d = Math.min(d, cur) - h * h * K * .25; };
      for (let i = 0; i < list.length; i++) {
        const q = list[i]; if (q.id !== id) { fold(); id = q.id; cur = 9; }
        const px = x - q.ax, py = y - q.ay, pz = z - q.az; let t = (px * q.dx + py * q.dy + pz * q.dz) / q.l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = px - q.dx * t, ey = py - q.dy * t, ez = pz - q.dz * t, e = Math.sqrt(ex * ex + ey * ey + ez * ez) - (q.ra + (q.rb - q.ra) * t);
        if (e < cur) cur = e; if (e < best) { best = e; hitSeg = q; hitT = t; }
      }
      fold();
      const hx = (x + .10 - (y - .85) * .34 - .035 * Math.sin(y * 11)) / (.135 + .03 * Math.sin(y * 7 + 2)), hy = (y - .90) / .58, hz = (z - .80) / .56, hl = Math.sqrt(hx * hx + hy * hy + hz * hz), hd = -(hl - 1) * .19;
      const h = Math.max(.09 - Math.abs(d - hd), 0) / .09; return Math.max(d, hd) + h * h * .0225;
    }
    const h = .054, lo = V(-3.05, -.32, -3.05), nx = 116, ny = 102, nz = 116, BL = 8, I = (i, j, k) => i + nx * (j + ny * k);
    const F = new Float32Array(nx * ny * nz).fill(1), half = BL * h / 2, diag = half * 1.7321, active = [];
    for (let k = 0; k < nz; k += BL) for (let j = 0; j < ny; j += BL) for (let i = 0; i < nx; i += BL) {
      const x = lo.x + i * h + half, y = lo.y + j * h + half, z = lo.z + k * h + half, d = field(x, y, z, S);
      if (Math.abs(d) > diag + .07) { if (d < 0) for (let c = k; c < Math.min(k + BL, nz); c++) for (let b = j; b < Math.min(j + BL, ny); b++) for (let a = i; a < Math.min(i + BL, nx); a++) F[I(a, b, c)] = -1; continue; }
      const near = S.filter(q => { const px = x - q.ax, py = y - q.ay, pz = z - q.az, t = clamp((px * q.dx + py * q.dy + pz * q.dz) / q.l2, 0, 1); return Math.hypot(px - q.dx * t, py - q.dy * t, pz - q.dz * t) - Math.max(q.ra, q.rb) < Math.max(d, 0) + diag * 2 + .14; });
      active.push([i, j, k]);
      for (let c = k; c < Math.min(k + BL, nz); c++) for (let b = j; b < Math.min(j + BL, ny); b++) for (let a = i; a < Math.min(i + BL, nx); a++) F[I(a, b, c)] = near.length ? field(lo.x + a * h, lo.y + b * h, lo.z + c * h, near) : 1;
    }
    const vid = new Int32Array(nx * ny * nz).fill(-1), P = [], idx = [];
    const ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    const cells = [];
    for (const [i0, j0, k0] of active) for (let k = k0; k < Math.min(k0 + BL, nz - 1); k++) for (let j = j0; j < Math.min(j0 + BL, ny - 1); j++) for (let i = i0; i < Math.min(i0 + BL, nx - 1); i++) {
      const v = []; let neg = 0; for (let c = 0; c < 8; c++) { const f = F[I(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; v.push(f); if (f < 0) neg++; }
      if (!neg || neg === 8) continue;
      let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of ED) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += mixn(a & 1, b & 1, t); y += mixn(a >> 1 & 1, b >> 1 & 1, t); z += mixn(a >> 2, b >> 2, t); n++; }
      vid[I(i, j, k)] = P.length / 3; P.push(lo.x + (i + x / n) * h, lo.y + (j + y / n) * h, lo.z + (k + z / n) * h); cells.push([i, j, k]);
    }
    for (const [i, j, k] of cells) { const f = F[I(i, j, k)] < 0; if (!i || !j || !k) continue;
      const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
      const g = vid[I(i, j, k)];
      if (f !== F[I(i + 1, j, k)] < 0) quad(g, vid[I(i, j - 1, k)], vid[I(i, j - 1, k - 1)], vid[I(i, j, k - 1)], !f ? true : false);
      if (f !== F[I(i, j + 1, k)] < 0) quad(g, vid[I(i, j, k - 1)], vid[I(i - 1, j, k - 1)], vid[I(i - 1, j, k)], !f ? true : false);
      if (f !== F[I(i, j, k + 1)] < 0) quad(g, vid[I(i - 1, j, k)], vid[I(i - 1, j - 1, k)], vid[I(i, j - 1, k)], !f ? true : false);
    }
    const trunk = new T.BufferGeometry(); trunk.setAttribute('position', new T.Float32BufferAttribute(P, 3)); trunk.setIndex(idx); trunk.computeVertexNormals();
    { const n = trunk.attributes.normal; let s = 0; for (let i = 0; i < n.count; i += 37) { s += field(P[i * 3] + n.getX(i) * .03, P[i * 3 + 1] + n.getY(i) * .03, P[i * 3 + 2] + n.getZ(i) * .03, S) > 0 ? 1 : -1; } if (s < 0) { idx.reverse(); trunk.setIndex(idx); trunk.computeVertexNormals(); } }
    const W = { p: [], n: [], g: [], ao: [], i: [] };
    { const n = trunk.attributes.normal;
      for (let i = 0; i < n.count; i++) {
        const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = n.getX(i), b = n.getY(i), c = n.getZ(i);
        let ao = 0; for (const [q, w] of [[.07, .4], [.18, .35], [.42, .25]]) ao += w * clamp(field(x + a * q, y + b * q, z + c * q, S) / q, 0, 1);
        field(x, y, z, S); const q = hitSeg, ex = x - q.ax - q.dx * hitT, ey = y - q.ay - q.dy * hitT, ez = z - q.az - q.dz * hitT;
        W.p.push(x, y, z); W.n.push(a, b, c); W.g.push(ex * q.N.x + ey * q.N.y + ez * q.N.z, ex * q.B.x + ey * q.B.y + ez * q.B.z, q.s + q.l * hitT); const hq = Math.hypot((x + .10 - (y - .85) * .34 - .035 * Math.sin(y * 11)) / (.135 + .03 * Math.sin(y * 7 + 2)), (y - .90) / .58, (z - .80) / .56); W.ao.push(clamp(.12 + ao * .95, 0, 1) * sstep(-.1, .5, y + .25) * mixn(.10, 1, sstep(.86, 1.16, hq)));
      } W.i = idx.slice(); trunk.dispose();
    }
    const heartTris = idx.length / 3;
    const pads = [[-2.65, 3.75, .75, 1.15], [-2.2, 4.75, -.7, 1.1], [-.9, 5.75, -.35, 1.15], [-.1, 6.2, .5, .92], [2.55, 3.7, -.85, 1.2], [2.75, 4.7, .3, 1.0], [1.25, 5.6, -1.0, 1.1], [-1.05, 4.25, 2.4, .95], [1.85, 3.7, 2.1, .9], [.5, 4.7, -2.4, 1.15], [-1.35, 3.8, -2.2, 1.05], [3.35, 4.2, .1, .8], [-3.35, 4.5, -.1, .8], [-1.6, 5.0, 1.35, .95], [1.95, 3.2, 1.35, .75]];
    const attr = []; pads.forEach((q, pi) => { for (let i = 0; i < 118; i++) { const a = rnd() * TAU, u = rr(-.75, 1), r = Math.pow(rr(.25, 1), .5), s = Math.sqrt(1 - u * u); attr.push({ p: V(q[0] + Math.cos(a) * s * r * q[3], q[1] + u * r * q[3] * .62, q[2] + Math.sin(a) * s * r * q[3]), pi, best: null, d: 1e9 }); } });
    const nodes = []; const push = (p, parent, limbR) => { const o = { p, parent, kids: [], limbR, r: 0 }; if (parent) parent.kids.push(o); nodes.push(o); for (const t of attr) { const d = t.p.distanceToSquared(p); if (d < t.d) { t.d = d; t.best = o; } } return o; };
    for (const L of limbPaths) { let prev = null; for (let i = 17; i < L.length; i += 2) prev = push(L[i].p.clone(), prev, L[i].r); }
    for (let it = 0; it < 90 && attr.length; it++) {
      const pull = new Map(); for (const t of attr) { let e = pull.get(t.best); if (!e) pull.set(t.best, e = V()); e.add(t.p.clone().sub(t.best.p).normalize()); }
      let grew = 0; for (const [n, d] of pull) { d.normalize().add(V(rr(-.3, .3), rr(-.22, .3), rr(-.3, .3))).normalize(); const p = n.p.clone().addScaledVector(d, .135); if (n.kids.some(k => k.p.distanceToSquared(p) < .004)) { d.add(V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).multiplyScalar(.6)).normalize(); p.copy(n.p).addScaledVector(d, .135); } push(p, n); grew++; }
      for (let i = attr.length - 1; i >= 0; i--) if (attr[i].d < .034) attr.splice(i, 1);
      if (!grew || nodes.length > 4200) break;
    }
    for (let i = nodes.length - 1; i >= 0; i--) { const n = nodes[i]; if (n.limbR) { n.r = n.limbR; continue; } n.r = n.kids.length ? Math.pow(n.kids.reduce((s, k) => s + Math.pow(k.r, 2.25), 0), 1 / 2.25) + .00025 : .0055; }
    nodes.forEach(n => { if (!n.limbR && n.parent) n.r = Math.min(n.r, n.parent.r * .92); });
    const chains0 = W.i.length;
    let s0 = 40;
    const chain = (from, first) => {
      const c = [from, first]; let n = first; const later = [];
      while (n.kids.length) { const k = n.kids.slice().sort((a, b) => b.r - a.r); k.slice(1).forEach(q => later.push([n, q])); n = k[0]; c.push(n); }
      const rs = c.map((n, i) => i ? (from.limbR && !from.kids.some(k => k.limbR) ? Math.max(n.r, from.r * Math.pow(.86, i)) : n.r) : Math.min(from.r * .95, first.r * (from.limbR ? 2.2 : 1.35))), sides = rs[1] > .045 ? 8 : rs[1] > .018 ? 5 : 3;
      const pts = c.map(n => n.p), cur = pts.length > 2 ? new T.CatmullRomCurve3(pts, false, 'centripetal') : null, steps = cur && sides > 3 ? (pts.length - 1) * 2 : pts.length - 1;
      let N = V(.31, .9, .2), len = s0; s0 += 2.3; const base = W.p.length / 3; let prev = null;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, p = cur ? cur.getPoint(t) : pts[i], q = t * (pts.length - 1), k = Math.min(pts.length - 2, q | 0), r = mixn(rs[k], rs[k + 1], q - k) * (sides > 3 ? 1 + .13 * Math.sin(i * 2.1 + s0) : 1);
        const d = (cur ? cur.getTangent(t) : pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)])).normalize(); N = N.clone().addScaledVector(d, -N.dot(d)).normalize(); const B = V().crossVectors(d, N); if (prev) len += p.distanceTo(prev); prev = p.clone();
        for (let j = 0; j < sides; j++) { const a = j / sides * TAU, u = Math.cos(a), v = Math.sin(a); W.p.push(p.x + (N.x * u + B.x * v) * r, p.y + (N.y * u + B.y * v) * r, p.z + (N.z * u + B.z * v) * r); W.n.push(N.x * u + B.x * v, N.y * u + B.y * v, N.z * u + B.z * v); W.g.push(u * r, v * r, len); W.ao.push(.55); if (i && true) { const a0 = base + (i - 1) * sides + j, a1 = base + (i - 1) * sides + (j + 1) % sides; W.i.push(a0, a1, a0 + sides, a1, a1 + sides, a0 + sides); } }
      }
      later.forEach(([a, b]) => chain(a, b));
    };
    nodes.forEach(n => { if (n.limbR) n.kids.forEach(k => { if (!k.limbR) chain(n, k); }); });
    const chains1 = W.i.length;
    for (const st of strands) { if (st.length < 3) continue; const N = V(), B = V(), d = V(), n = 6; for (let i = 0; i < st.length; i++) { d.subVectors(st[Math.min(i + 1, st.length - 1)].p, st[Math.max(i - 1, 0)].p).normalize(); N.set(.31, .2, .9).addScaledVector(d, -(.31 * d.x + .2 * d.y + .9 * d.z)).normalize(); B.crossVectors(d, N); const base = W.p.length / 3, q = st[i]; for (let j = 0; j < n; j++) { const a = j / n * TAU, u = Math.cos(a) * q.r * .92, v = Math.sin(a) * q.r * .92; W.p.push(q.p.x + N.x * u + B.x * v, q.p.y + N.y * u + B.y * v, q.p.z + N.z * u + B.z * v); W.n.push(0, 1, 0); W.g.push(0, 0, 0); W.ao.push(1); if (i) { const o = base - n, k = (j + 1) % n; W.i.push(o + j, o + k, base + j, o + k, base + k, base + j); } } } }
    const wg = own(new T.BufferGeometry()); wg.setAttribute('position', new T.Float32BufferAttribute(W.p, 3)); wg.setAttribute('normal', new T.Float32BufferAttribute(W.n, 3)); wg.setAttribute('aGrain', new T.Float32BufferAttribute(W.g, 3)); wg.setAttribute('aAo', new T.Float32BufferAttribute(W.ao, 1)); wg.setIndex(W.i);
    const bark = patch(new T.MeshStandardMaterial({ color: 0xffffff, roughness: .92 }), {
      key: 'bark', wind: true, vdecl: 'attribute vec3 aGrain;attribute float aAo;varying vec3 vGr;varying float vAo;', vert: 'vGr=aGrain;vAo=aAo;', fdecl: 'varying vec3 vGr;varying float vAo;',
      albedo: `
        float wx=abs(vGr.x),wy=abs(vGr.y);float w=smoothstep(.25,.75,wx/(wx+wy+1e-4));
        vec4 n1=mix(texture2D(uNoise,vec2(vGr.x*1.9,vGr.z*.22)),texture2D(uNoise,vec2(vGr.y*1.9+.37,vGr.z*.22)),w);
        vec4 n2=mix(texture2D(uNoise,vec2(vGr.x*5.2,vGr.z*.8)),texture2D(uNoise,vec2(vGr.y*5.2+.7,vGr.z*.8)),w);
        float big=texture2D(uNoise,vG.xy*.23+vG.z*.17).g;
        vec3 bn=normalize(vGN);float low=smoothstep(2.1,1.35,vG.y)*step(length(vG.xz),2.4);n1=mix(n1,vec4(tri(vG*vec3(1.7,.26,1.7),bn,0),tri(vG*vec3(1.3,.3,1.3)+.4,bn,1),n1.b,tri(vG*vec3(1.5,.20,1.5)+vec3(0.,.3,0.),bn,3)),low);n2=mix(n2,vec4(tri(vG*vec3(4.3,.7,4.3),bn,0),tri(vG*vec3(5.1,.9,5.1),bn,1),n2.b,tri(vG*vec3(3.9,.55,3.9),bn,3)),low);float ridge=n1.a*.62+n2.a*.38;float fis=smoothstep(.55,.90,ridge);
        vec3 c=mix(vec3(.215,.165,.125),vec3(.46,.385,.305),smoothstep(.25,.75,n1.r*.6+n2.g*.4));
        c=mix(c,vec3(.50,.47,.40),smoothstep(.55,.8,big)*.55);
        c=mix(c,vec3(.17,.19,.085),smoothstep(.52,.75,n2.r*.5+big*.5)*smoothstep(1.3,.1,vG.y)*.75);
        c*=(1.-fis*.72)*mix(.35,1.,smoothstep(.1,.45,vAo));diffuseColor.rgb=c;gAo=vAo*(1.-fis*.35);float px=length(fwidth(vG));gH=(-smoothstep(.45,.98,ridge)*.022+n2.r*.008*smoothstep(.02,.004,px)+n1.r*.020)*max(low,smoothstep(.02,.12,length(vGr.xy)));`
    });
    const wm = add(wg, bark, true, true, 'Olive wood'); wm.customDepthMaterial = depthOf({ wind: true, key: 'bark' }); wg.setDrawRange(0, chains1); wm.onBeforeShadow = () => wg.setDrawRange(chains0, W.i.length - chains0); wm.onAfterShadow = () => wg.setDrawRange(0, chains1);
    const lp = [], ln = [], la = [], hiI = [], loI = []; const pairs = 8;
    for (let i = 0; i < pairs; i++) for (const sd of [0, 1]) {
      const t = (i + .35) / pairs, a = (i % 2) * 1.5708 + sd * Math.PI + rr(-.35, .35), ax = V(1, 0, 0), rad = V(0, Math.cos(a), Math.sin(a)), d = ax.clone().multiplyScalar(rr(.55, .95)).add(rad.clone().multiplyScalar(1)).normalize(), L = rr(.105, .14) * (1 - .3 * t), w = L * rr(.10, .13), side = V().crossVectors(d, rad.clone().sub(ax)).normalize(), n = V().crossVectors(side, d).normalize(); if (n.dot(ax) < 0) n.negate();
      const b = V(t * .42, 0, 0).addScaledVector(rad, .004), ph = rnd() * 6.28, base = lp.length / 3;
      const put = (f, s, z) => { const p = b.clone().addScaledVector(d, L * f).addScaledVector(side, w * s).addScaledVector(n, z * L); lp.push(p.x, p.y, p.z); const m = n.clone().addScaledVector(side, s * .45).normalize(); ln.push(m.x, m.y, m.z); la.push(f, ph); };
      put(0, 0, 0); put(.36, -1, .035); put(.36, 1, .035); put(.72, -.78, .02); put(.72, .78, .02); put(1, 0, -.05);
      hiI.push(base, base + 2, base + 1, base + 1, base + 2, base + 4, base + 1, base + 4, base + 3, base + 3, base + 4, base + 5); loI.push(base, base + 2, base + 1, base + 1, base + 2, base + 5);
    }
    const lg = own(new T.InstancedBufferGeometry()); lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); lg.setAttribute('normal', new T.Float32BufferAttribute(ln, 3)); lg.setAttribute('aLf', new T.Float32BufferAttribute(la, 2)); lg.setIndex(hiI.concat(loI)); lg.setDrawRange(0, hiI.length);
    const twigs = nodes.filter(n => !n.limbR && n.r < .0125 && n.parent); const count = opts.sprigs, M = [], pd = [], cl = [];
    const o3 = new T.Object3D(), cTop = C(0x4f624a), cPale = C(0x85957c), cGold = C(0x9c9450);
    for (let i = 0; i < count; i++) {
      const n = twigs[i < twigs.length ? i : (rnd() * twigs.length) | 0]; const dir = n.p.clone().sub(n.parent.p).normalize();
      let best = 1e9, pad = pads[0]; for (const q of pads) { const d = Math.hypot(n.p.x - q[0], (n.p.y - q[1]) * 1.5, n.p.z - q[2]) / q[3]; if (d < best) { best = d; pad = q; } }
      const out = V(n.p.x - pad[0], (n.p.y - pad[1]) * 1.9 + .25, n.p.z - pad[2]).normalize();
      dir.multiplyScalar(.7).addScaledVector(out, .55).add(V(rr(-.75, .75), rr(-.55, .7), rr(-.75, .75))).normalize();
      o3.position.copy(n.p).addScaledVector(dir, -.05); o3.quaternion.setFromUnitVectors(V(1, 0, 0), dir); o3.rotateX(rnd() * TAU); o3.scale.setScalar(rr(.62, 1.02)); o3.updateMatrix(); M.push(...o3.matrix.elements);
      const ao = clamp(.38 + .62 * sstep(.25, 1.0, best) * (0.55 + .45 * sstep(-.6, .7, out.y)), 0, 1); pd.push(out.x, out.y, out.z, ao);
      const c = cTop.clone().lerp(cPale, rnd() * .75); if (rnd() < .05) c.lerp(cGold, .7); cl.push(c.r, c.g, c.b);
    }
    lg.setAttribute('aPad', new T.InstancedBufferAttribute(new Float32Array(pd), 4));
    const flutter = `
      float ph=aLf.y+instanceMatrix[3].x*3.1+instanceMatrix[3].z*2.3;
      float gu=texture2D(uNoise,instanceMatrix[3].xz*.035+instanceMatrix[3].y*.02-uWindDir.xz*uT*.085).r;gu=smoothstep(.38,.72,gu)*uGust;
      float fl=(sin(uT*(5.+2.*fract(ph))+ph)*.6+sin(uT*9.7+ph*1.7)*.4)*(.10+.55*gu);
      transformed+=normal*fl*aLf.x*.045;`;
    const leafMat = patch(new T.MeshLambertMaterial({ color: 0xffffff, side: T.DoubleSide }), {
      key: 'leaf', noPlace: true, wind: true, vdecl: 'attribute vec2 aLf;attribute vec4 aPad;varying float vAo;varying float vFl;varying float vTip;', vert: flutter + 'vAo=aPad.w;vFl=fl;vTip=aLf.x;',
      vafter: `{vec3 ln=normalize(gn);ln=normalize(ln+vec3(0.,1.,0.)*fl*.8);vNormal=normalize(normalMatrix*normalize(mix(ln,aPad.xyz,.5)));}`,
      fdecl: 'varying float vAo;varying float vFl;varying float vTip;',
      albedo: `float under=gl_FrontFacing?0.:1.;diffuseColor.rgb=mix(diffuseColor.rgb*(.75+.35*vTip),vec3(.36,.43,.375)*(.8+.4*vAo),clamp(under*.7+abs(vFl)*.55,0.,1.));gAo=vAo;`,
      normal: 'normal=normalize(vNormal);',
      lit: `
        #if NUM_DIR_LIGHTS>0
        reflectedLight.indirectDiffuse+=vec3(.62,.74,.70)*(uMid*.30+uHor*.16)*vAo*vAo*(.30+.70*abs(vGN.y))*(1.+smoothstep(16.,40.,length(gVP))*1.6);
        {vec3 L=directionalLights[0].direction;float back=pow(max(dot(-L,geometryViewDir),0.),4.);
        reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(1.0,1.06,.50)*(.02+back*.26)*smoothstep(.35,1.,vAo);}
        #endif`
    });
    const lm = new T.InstancedMesh(lg, leafMat, count); lm.instanceMatrix.array.set(M); lm.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cl), 3); lm.name = 'Olive leaves'; lm.castShadow = lm.receiveShadow = true; lm.frustumCulled = false;
    lm.customDepthMaterial = depthOf({ wind: true, key: 'leaf', vdecl: 'attribute vec2 aLf;attribute vec4 aPad;', vert: flutter.replace('transformed+=normal*', 'transformed.y+=') });
    lm.onBeforeShadow = () => { lg.setDrawRange(hiI.length, loI.length); lm.count = count * .5 | 0; }; lm.onAfterShadow = () => { lg.setDrawRange(0, hiI.length); lm.count = count; };
    const lp3 = V(); lm.onBeforeRender = (r0, s0, cam) => { cam.getWorldPosition(lp3); group.worldToLocal(lp3); lp3.y -= 4.5; const far = lp3.length(); far > 4.2 ? lg.setDrawRange(hiI.length, loI.length) : lg.setDrawRange(0, hiI.length); lm.count = far > 26 ? count * .58 | 0 : count; };
    group.add(lm);
    const near = (x, y, z) => nodes.reduce((b, n) => { const d = Math.hypot(n.p.x - x, n.p.y - y, n.p.z - z); return d < b.d ? { d, p: n.p } : b; }, { d: 1e9, p: null }).p.clone();
    return { near, heartTris, nodes: nodes.length, woodTris: chains1 / 3, shadowWood: (W.i.length - chains0) / 3, leafTris: count * hiI.length / 3 };
  }
  const stoneOf = {
    key: 'stone', albedo: `
      vec3 gn0=normalize(vGN);float a1=tri(vG*.42,gn0,0),a2=tri(vG*1.9,gn0,1),a3=tri(vG*5.3,gn0,2),pit=tri(vG*2.7,gn0,3);
      diffuseColor.rgb*=.62+.5*a1+.22*(a2-.5);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.52,.5),smoothstep(.8,.97,pit)*.7);
      float moss=smoothstep(.56,.72,a1*.55+a2*.45+max(gn0.y,0.)*.05)*smoothstep(1.3,.0,vG.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.22,.095)*(.6+.8*a3),moss*.62);
      float pl=smoothstep(.70,.77,vColor.r);diffuseColor.rgb=mix(diffuseColor.rgb,vColor*(.86+.14*a1),pl*.85);gAo=mix(.45,1.,smoothstep(0.,.45,vG.y+.02));gH=(a2*.012+a3*.0022-smoothstep(.8,.97,pit)*.006+moss*.008*a3)*(1.-.7*pl);`
  };
  const woodOf = {
    key: 'wood', albedo: `vec3 gn0=normalize(vGN);float g1=tri(vG*vec3(2.6,.35,2.6),gn0,3),g2=tri(vG*vec3(9.,.9,9.),gn0,0);diffuseColor.rgb*=.62+.45*g2+.25*(1.-g1);gH=g2*.003-g1*.003;gAo=mix(.6,1.,smoothstep(0.,.5,vG.y));`
  };
  const metalOf = {
    key: 'metal', last: 'outgoingLight+=diffuseColor.rgb*skyBase(reflect(vdir,normalize(vGN)))*.55;'
  };
  const MATTER = { stone: [stoneOf, { roughness: .86 }], wood: [woodOf, { roughness: .62 }], metal: [metalOf, { roughness: .38, metalness: .55 }], linen: [{ key: 'cloth', albedo: 'vec3 gn0=normalize(vGN);diffuseColor.rgb*=.9+.16*(tri(vG*7.,gn0,2)-.5)+.1*(tri(vG*.8,gn0,0)-.5);' }, { roughness: .95, side: T.DoubleSide }] };
  function material(kind, more = {}, props = {}) {
    const [o, p] = MATTER[kind], m = Object.assign({}, o, more, { world: true, key: o.key + (more.key ? '-' + more.key : '') });
    for (const k of ['albedo', 'last', 'lit', 'vafter', 'fdecl', 'vdecl']) m[k] = (o[k] || '') + (more[k] || '');
    return patch(new T.MeshStandardMaterial(Object.assign({ vertexColors: true }, p, props)), m);
  }
  const stoneMat = patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .86 }), stoneOf), woodMat = patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .62 }), woodOf), metalMat = patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .55 }), metalOf);
  const I4 = new T.Matrix4();
  function ringBlock(B, phi0, phi1, r0, r1, y0, y1, c, ch = .03, j = .012) {
    const jr = rr(-j, j), jy = rr(-j, j) * .6; const rm = (r0 + r1) / 2;
    B.block((u, v, w) => { const a = mixn(phi0, phi1, (u + 1) / 2), r = mixn(r0, r1, (w + 1) / 2) + jr; return V(Math.sin(a) * r, mixn(y0, y1, (v + 1) / 2) + (v > 0 ? jy : 0), -Math.cos(a) * r); }, (phi1 - phi0) * rm / 2, (y1 - y0) / 2, (r1 - r0) / 2, ch, c);
    return { a0: phi0, a1: phi1, r0: r0 + jr, r1: r1 + jr, y: y1 + jy };
  }
  const caps = [], bedCaps = [], turn = a => ((a % TAU) + TAU) % TAU;
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, g = .006; ringBlock(stone, a + g, a + TAU / 24 - g, 2.72, 3.14, -.05, .33, shade(LIME2, .16)); }
  for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + .1, g = .005; bedCaps.push(ringBlock(stone, a + g, a + TAU / 17 - g, 2.62, 3.24, .33, .455, shade(LIME, .1), .022, .014)); }
  const halfGate = [2.35, 2.75, 2.2, 2.45, 1.95, 2.55, 2.35, 2.1];
  const mouths = {}; for (const k in MOUTHS) mouths[k] = { angle: MOUTHS[k].a * Math.PI / 180, half: MOUTHS[k].w / 2 / R_WALL, width: MOUTHS[k].w, stones: builder(), fill: [], open: false };
  const mouthAt = a => { for (const k in mouths) { const d = Math.abs(((a - mouths[k].angle) % TAU + TAU * 1.5) % TAU - Math.PI); if (d < mouths[k].half) return mouths[k].stones; } return stone; };
  for (let s = 0; s < 8; s++) {
    const i0 = s, i1 = (s + 1) % 8, a0 = gatePhi(i0) - halfGate[i0] / R_WALL, a1 = gatePhi(i0) - Math.PI / 4 + halfGate[i1] / R_WALL, span = a0 - a1;
    const ruin = [null, null, null, null, null, null, .86, null][s] ?? rr(0, 1); if (s === 6) rnd();
    for (let c = 0; c < 4; c++) { const len = c === 3 ? .92 : rr(.55, .72), n = Math.round(span * R_WALL / len); for (let j = 0; j < n; j++) { const f = (j + (c % 2 && j ? -.5 : 0)) / n, f1 = (j + 1 - (c % 2 && j < n - 1 ? .5 : 0)) / n; if (c === 3 && Math.abs((j / n) - ruin) < .09) continue; const p0 = a1 + span * f + .0005, p1 = a1 + span * f1 - .0005, wob = c === 3 ? .04 : 0; const q = ringBlock(mouthAt((p0 + p1) / 2), p0, p1, R_WALL - .22 - wob + rr(-.02, .02), R_WALL + .24 + wob, c * .235 - (c ? 0 : .1), c === 3 ? .83 : (c + 1) * .235 - .008, shade(c === 3 ? LIME : LIME2, .2), .028, .016); if (c > 1) caps.push(q); } }
  }
  const tint = (hex, v = .1) => { const c = C(hex), k = 1 + (own2() * 2 - 1) * v; c.r *= k; c.g *= k; c.b *= k * .98; return c; };
  for (const k in mouths) { const q = mouths[k]; for (const s of [-1, 1]) { const a = q.angle + s * (q.half + .17 / R_WALL); stone.box(new T.Matrix4().makeRotationY(-a).setPosition(Math.sin(a) * R_WALL, 0, -Math.cos(a) * R_WALL), 0, .44, 0, .34, 1.12, .60, tint(LIME, .05), .045, s * .03); } }
  stone.box(I4, 2.62, -.40, 17.95, 1.5, .24, 1.15, tint(LIME2), .03); stone.box(I4, 3.02, -.12, 18.36, .72, .34, .30, tint(LIME), .04, .06); stone.box(I4, 3.28, -.72, 18.75, .9, .24, .5, tint(LIME2), .03);
  for (let i = 0; i < 9; i++) stone.box(I4, 0, -.12 - i * .17, 17.2 + i * .44, 3.6 + i * .06, .24, .52, shade(LIME2, .12), .03);
  for (const s of [-1, 1]) { stone.box(I4, s * 2.05, .55, 16.95, .62, 1.3, .62, shade(LIME, .06), .05); stone.box(I4, s * 2.05, 1.26, 16.95, .76, .14, .76, shade(LIME, .06), .03); }
  const gates = [], portals = [], lamps = [], signRects = [];
  const gateM = i => { const p = gatePhi(i), out = V(Math.sin(p), 0, -Math.cos(p)); return new T.Matrix4().makeBasis(V(Math.cos(p), 0, Math.sin(p)), V(0, 1, 0), out.clone().negate()).setPosition(out.multiplyScalar(R_GATE)); };
  const arch = (M, B, n, th0, th1, cx, cy, r0, r1, z0, z1, col, ch = .025) => { for (let i = 0; i < n; i++) { const a = mixn(th0, th1, i / n), b = mixn(th0, th1, (i + 1) / n), g = .004, k = shade(col, .13), out = rr(-.015, .03); B.block((u, v, w) => { const t = mixn(a + g, b - g, (u + 1) / 2), r = mixn(r0, r1 + out, (v + 1) / 2); return V(cx + Math.cos(t) * r, cy + Math.sin(t) * r, mixn(z0, z1, (w + 1) / 2)).applyMatrix4(M); }, Math.abs(b - a) * (r0 + r1) / 4, (r1 - r0) / 2, (z1 - z0) / 2, ch, k); } };
  const pier = (M, x, w, d, H, n, col) => { let y = -.08; for (let i = 0; i < n; i++) { const h = (H + .08) / n; stone.box(M, x + rr(-.012, .012), y + h / 2, 0, w + rr(-.03, .03), h - .008, d + rr(-.03, .03), shade(col, .13), .025); y += h; } };
  const shapes = {
    booth: s => { const w = 1.22, h = 2.95, r = .75; s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, 0); },
    wonders: s => { const r = 1.92, a = Math.asin(1.62 / r); s.absarc(0, 1.62, r, -a, Math.PI + a); },
    workshop: s => { s.moveTo(-1.85, 0); s.lineTo(1.85, 0); s.lineTo(1.85, 2.75); s.lineTo(0, 3.95); s.lineTo(-1.85, 2.75); },
    meeting: s => { s.moveTo(-1.3, 0); s.lineTo(1.3, 0); s.lineTo(1.3, 2.3); s.absarc(0, 2.3, 1.3, 0, Math.PI); s.lineTo(-1.3, 0); },
    library: s => { s.moveTo(-.88, 0); s.lineTo(.88, 0); s.lineTo(.88, 4.3); s.lineTo(-.88, 4.3); },
    practice: s => { s.moveTo(-1.15, 0); s.lineTo(1.15, 0); s.lineTo(1.15, 2.75); s.lineTo(-1.15, 2.75); },
    observatory: s => { s.moveTo(1.35, 0); for (let i = 0; i <= 24; i++) { const x = 1.35 - i / 24 * 2.7; s.lineTo(x, 3.75 * (1 - Math.pow(Math.abs(x) / 1.35, 2.6))); } }
  };
  const build = [
    M => {
      for (let k = 0; k < 5; k++) { const g = k * .13, w = 1.24 + g, h = 2.97 + g, r = .75 + g, z = .34 - k * .17, th = .15; const pts = []; pts.push([w, 0], [w, h - r]); for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI / 2; pts.push([w - r + Math.cos(a) * r, h - r + Math.sin(a) * r]); } pts.push(...pts.slice().reverse().map(p => [-p[0], p[1]])); const col = shade(k % 2 ? OAK : WALNUT, .05);
        for (let i = 0; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); if (L < .01) continue; const nx = dy / L, ny = -dx / L; wood.block((u, v, w1) => { const t = (u + 1) / 2, o = (v + 1) / 2 * th; return V(mixn(p[0], q[0], t) + nx * o, mixn(p[1], q[1], t) + ny * o, z - .14 + (w1 + 1) * .11).applyMatrix4(M); }, L / 2, th / 2, .11, .006, col); }
        if (k === 0) metal.bar(M, pts.map(p => V(p[0], p[1], z + .09)), .022, 5, C(BRASS)); }
    },
    M => { const r = 1.92, a = Math.asin(1.62 / r); arch(M, stone, 25, -a - .02, Math.PI + a + .02, 0, 1.62, r, 2.42, -.36, .36, LIME, .03); arch(M, stone, 31, -a + .1, Math.PI + a - .1, 0, 1.62, 2.43, 2.62, -.24, .24, LIME2, .02); stone.box(M, 0, -.02, 0, 2.6, .16, 1.0, shade(LIME, .05), .03); },
    M => { const c = C(IRON), b = (x0, y0, x1, y1, r = .035, z = 0) => metal.bar(M, [V(x0, y0, z), V(x1, y1, z)], r, 4, c); for (const z of [.12, -.5]) { for (const x of [-1.85, 1.85]) b(x, 0, x, 2.75, .055, z); b(-1.85, 2.75, 0, 3.95, .055, z); b(1.85, 2.75, 0, 3.95, .055, z); b(-1.85, 2.75, 1.85, 2.75, .04, z); }
      for (const x of [-1.85, 1.85]) metal.bar(M, [V(x, 2.75, .12), V(x, 2.75, -.5)], .04, 4, c); metal.bar(M, [V(0, 3.95, .12), V(0, 3.95, -.5)], .04, 4, c);
      for (const x of [-.85, .85]) b(x, 0, x, 3.4, .035, .12); for (const s of [-1, 1]) for (const y of [.62, 1.24, 1.86]) b(s * .85, y, s * 1.85, y, .018, .12); for (const s of [-1, 1]) b(s * 1.35, 0, s * 1.35, 3.07, .018, .12); b(0, 2.75, 0, 3.95, .018, .12); for (const s of [-1, 1]) stone.box(M, s * 1.35, .1, .1, 1.05, .3, .5, shade(LIME2, .1), .03); },
    M => { for (const s of [-1, 1]) { pier(M, s * 1.62, .62, .72, 2.3, 6, LIME); stone.box(M, s * 1.6, 2.33, 0, .76, .13, .84, shade(LIME, .05), .03); } arch(M, stone, 13, 0, Math.PI, 0, 2.4, 1.3, 1.86, -.34, .34, LIME, .03);
      for (const s of [-1, 1]) { const D = M.clone().multiply(new T.Matrix4().makeTranslation(s * 1.3, 0, -.25)).multiply(new T.Matrix4().makeRotationY(s * 1.95 + (s > 0 ? 0 : Math.PI))); for (let i = 0; i < 4; i++) wood.box(D, (i + .5) * .3 * 1, 1.22, 0, .29, 2.4, .06, shade(0x3f5a55, .1), .008); for (const y of [.4, 2.0]) metal.box(D, .6, y, .04, 1.1, .07, .02, C(IRON), .004); } },
    M => { for (const s of [-1, 1]) { let y = -.05; while (y < 4.28) { const h = rr(.075, .2), w = rr(.62, .84); stone.box(M, s * (.9 + w / 2), y + h / 2, rr(-.05, .05), w, h - .008, .78 + rr(-.08, .08), shade([LIME, LIME2, 0xa88e72, 0xd6c3a2][rnd() * 4 | 0], .1), .012, rr(-.03, .03)); y += h; } } stone.box(M, 0, 4.47, 0, 3.6, .3, .95, shade(LIME, .05), .04); stone.box(M, .05, 4.7, 0, 3.1, .13, .8, shade(LIME2, .05), .02); },
    M => { const c = 0xe9e0d0; for (const s of [-1, 1]) stone.box(M, s * 1.62, 1.6, 0, .92, 3.35, .46, shade(c, .02), .04); stone.box(M, 0, 3.02, 0, 2.33, .52, .46, shade(c, .02), .0); stone.box(M, 0, 3.32, 0, 4.4, .1, .62, shade(LIME, .03), .02); wood.bar(M, [V(-1.3, 2.7, .27), V(1.3, 2.7, .27)], .02, 6, C(OAK)); },
    M => { const prof = (a, h, x) => h * (1 - Math.pow(Math.abs(x) / a, 2.6)); for (let k = 0; k < 3; k++) { const a = 1.36 + k * .2, h = 3.78 + k * .24, z = .3 - k * .22, n = 30, col = [0x1d4a86, 0x27639f, 0x173a6e][k]; const pt = i => { const t = -Math.cos(i / n * Math.PI), x = a * t; return [x, i === 0 || i === n ? 0 : prof(a, h, x)]; };
        for (let i = 0; i < n; i++) { const p = pt(i), q = pt(i + 1), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; stone.block((u, v, w) => { const t = (u + 1) / 2, o = (v + 1) / 2 * .24; return V(mixn(p[0], q[0], t) + nx * o, mixn(p[1], q[1], t) + ny * o, z - .2 + (w + 1) * .12).applyMatrix4(M); }, L / 2, .12, .12, .008, shade(col, .16)); }
        metal.bar(M, Array.from({ length: n + 1 }, (_, i) => V(pt(i)[0], pt(i)[1], z + .05)), .02, 4, C(BRASS)); } }
  ];
  const portalV = `varying vec3 vL;varying vec3 vC;void main(){vL=position;vC=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const portalF = GLSL_COMMON + `
    varying vec3 vL;varying vec3 vC;uniform int uKind;uniform vec3 uCol;uniform float uOpen;uniform sampler2D uMap;uniform float uUseMap;uniform vec2 uRes;
    float hitRoom(vec3 P,vec3 D,float w,float h,float z,out vec3 H,out int f){
      vec3 t=vec3(((D.x>0.?w:-w)-P.x)/D.x,((D.y>0.?h:0.)-P.y)/D.y,(-z-P.z)/D.z);float m=min(t.x,min(t.y,t.z));f=m==t.z?2:(m==t.x?0:(D.y>0.?3:1));H=P+D*m;return m;}
    float stars(vec3 d,float s){vec2 p=d.xy/max(-d.z,.15)*s;vec2 c=floor(p);float h=h21(c);vec2 o=vec2(h21(c+7.),h21(c+13.))*.7+.15;return step(.72,h)*smoothstep(.10,.0,length(fract(p)-o))*(.4+.6*h);}
    void main(){
      vec3 P=vL,D=normalize(vL-vC),H,c=vec3(0.);int f;float m;
      if(D.z>0.){gl_FragColor=vec4(uCol*(.05+.30*exp(-vL.y*.9))*(.7+.6*texture2D(uNoise,vL.xy*.16+uT*.01).r)*min(uOpen,1.),1.);}
      else{
      if(uUseMap>=1.){}
      else if(uKind==0){m=hitRoom(P,D,1.9,3.1,5.,H,f);
        float sl=f==0?fract(H.z*3.2):fract(H.x*3.2);sl=smoothstep(.0,.09,sl)*smoothstep(1.,.86,sl);
        c=(f==1?vec3(.20,.10,.05):vec3(.42,.21,.09)*mix(.3,1.,sl));
        float l=exp(-length(H-vec3(0.,1.5,-3.6))*.62)*3.4;c*=.25+l;c+=vec3(1.,.55,.2)*exp(-length(H.xy-vec2(0.,1.55))*2.4)*(f==2?1.6:0.);}
      else if(uKind==1){
        if(D.y>0.||true){float y=max(D.y,0.);c=mix(vec3(.10,.12,.38),vec3(.012,.016,.075),smoothstep(0.,.5,y));c+=vec3(.30,.20,.55)*exp(-y*9.)*.8;
          c+=vec3(.85,.9,1.)*(stars(D,26.)+stars(D.yxz,15.)*1.4)*smoothstep(.02,.2,D.y);}
        if(D.y<0.){float t=(0.-P.y)/D.y;H=P+D*t;c=mix(vec3(.02,.025,.07),vec3(.28,.2,.52),1.-exp(-t*.02));
          vec2 g=floor(H.xz*.45);float h=h21(g);vec2 q=fract(H.xz*.45)-.5;c+=mix(vec3(1.,.75,.4),vec3(.5,.7,1.),step(.5,h21(g+3.)))*step(.72,h)*exp(-dot(q,q)*26.)*(1.2+.4*sin(uT+h*40.));}
        float mm=length(vec2(D.x+.17,D.y-.2));}
      else if(uKind==2){m=hitRoom(P,D,2.6,4.2,6.,H,f);
        if(f==2||f==3){vec2 g=abs(fract((f==2?H.xy:H.xz)*vec2(1.1,.95))-.5);float b=smoothstep(.45,.475,max(g.x,g.y));c=mix(mix(vec3(.82,.93,1.),vec3(.30,.55,.85),clamp((H.y+D.y*3.)*.22,0.,1.))*.95,vec3(.05,.06,.07),b);}
        else c=(f==1?vec3(.55,.52,.47):vec3(.50,.54,.56))*(.30+.6*exp(-(H.z+6.)*.55));
        if(D.z<0.){float t=(-3.2-P.z)/D.z;vec3 q=P+D*t;if(abs(q.x)<1.35&&q.y<1.&&q.y>.9||(abs(abs(q.x)-1.2)<.06&&q.y<.95&&q.y>0.))c=vec3(.18,.12,.08);}}
      else if(uKind==3){m=hitRoom(P,D,2.1,3.,5.2,H,f);
        c=f==1?vec3(.30,.13,.07):f==2?vec3(.52,.26,.15):vec3(.46,.24,.15);float l=length(H-vec3(.95,1.75,-4.1));c*=.05+1.25*exp(-l*.85);
        float t=(-4.1-P.z)/D.z;vec3 q=P+D*t;q.x-=.95;float sh=step(abs(q.x),.24-.28*(q.y-1.8))*step(1.62,q.y)*step(q.y,1.98);c=mix(c,vec3(2.1,1.25,.55),sh);c=mix(c,vec3(.06,.03,.02),step(abs(q.x),.018)*step(q.y,1.62)*step(0.,q.y));
        c+=vec3(1.,.5,.2)*.16*exp(-length(q.xy-vec2(0.,1.8))*1.7);for(int i=0;i<2;i++){float sg=i==0?-1.:1.;float tt=(-3.0-P.z)/D.z;vec3 e=P+D*tt;e.x=(e.x-sg*.62)*sg;vec2 b1=abs(e.xy-vec2(.26,.62))-vec2(.07,.40);vec2 b2=abs(e.xy-vec2(-.02,.36))-vec2(.34,.13);vec2 b3=abs(e.xy-vec2(-.05,.57))-vec2(.27,.035);float dd=min(length(max(b1,0.))-.05,min(length(max(b2,0.))-.05,length(max(b3,0.))-.03));c=mix(c,mix(vec3(.34,.13,.07),vec3(.85,.42,.18),smoothstep(-.07,.0,dd)*.7)*(i==1?1.25:.8),smoothstep(.012,-.004,dd));}}
      else if(uKind==4){m=hitRoom(P,D,1.25,4.8,15.,H,f);
        if(f==0){vec2 q=vec2(H.z*9.,H.y*2.6);float row=floor(q.y);float b=h21(vec2(floor(q.x+h11(row)*5.),row));float gap=step(.09,fract(q.y))*step(fract(q.y),.62+b*.3);
          c=mix(vec3(.35,.11,.06),vec3(.10,.17,.16),step(.45,b));c=mix(c,vec3(.55,.42,.24),step(.78,b));c*=.35+.65*smoothstep(0.,.12,fract(q.x));c=mix(vec3(.06,.035,.02),c,gap);
          float bay=smoothstep(.05,.02,abs(fract(H.z*.5)-.5));c=mix(c,vec3(.16,.08,.04),bay);}
        else c=f==1?vec3(.24,.13,.07):f==2?vec3(1.5,1.05,.5):vec3(.12,.07,.04);
        float z=mod(H.z,3.)-1.5;c*=.25+1.7*exp(-(z*z*.7+(H.y-2.6)*(H.y-2.6)*.35));c=mix(c,vec3(1.1,.72,.32),1.-exp(-m*.045));}
      else if(uKind==5){m=hitRoom(P,D,2.3,3.1,4.6,H,f);
        c=f==1?vec3(.55,.42,.29):vec3(.86,.80,.70);c*=.55+.5*exp(-(H.z+4.6)*.4);
        if(f==2&&abs(H.x+.35)<.95&&H.y>.95&&H.y<2.55){vec2 g=abs(vec2(H.x+.35,H.y-1.75));float b=step(g.x,.03)+step(g.y,.025);c=mix(mix(vec3(1.5,1.15,.8),vec3(.75,1.,1.3),smoothstep(-.05,.35,D.y+.02)),vec3(.8,.75,.68),clamp(b,0.,1.));}
        if(f==1){vec2 q=H.xz-vec2(-.1,-2.6);c+=vec3(1.1,.75,.4)*step(abs(q.x+q.y*.25),.75)*step(abs(q.y),.85)*.55;}}
      else{float y=D.y;c=mix(vec3(.05,.16,.50),vec3(.008,.02,.11),smoothstep(-.05,.6,y));float r=length(vec2(D.x*1.0,D.y-.02)/max(-D.z,.2));
        for(int i=0;i<4;i++){float R=.16+float(i)*.13;c+=vec3(.95,.72,.36)*smoothstep(.007,.0,abs(r-R))*step(-.02,y)*(.75-.13*float(i));}
        c+=vec3(.4,.65,1.2)*exp(-r*5.)*1.1+vec3(.8,.9,1.)*stars(D,20.)*smoothstep(.0,.2,y);
        if(y<0.){float t=-P.y/D.y;H=P+D*t;c=mix(vec3(.02,.06,.2),vec3(.06,.18,.55),1.-exp(-t*.07));float q=length(H.xz-vec2(0.,-7.));c+=vec3(.9,.65,.3)*smoothstep(.05,.0,abs(fract(q*.55)-.5)*1.8)*exp(-q*.3)*.8;}}
      if(uUseMap<1.){
      float haze=.5+.5*texture2D(uNoise,vL.xy*.09+vec2(uT*.012,-uT*.02)).r;
      c=mix(c,uCol*.55,.10*haze+.22*exp(-vL.y*2.6)*haze);
      if(uKind!=1)c=pow(max(c,0.),vec3(1.5))*1.25;else c=pow(max(c,0.),vec3(1.2));}
      float hole=1.;if(uUseMap>0.){vec4 m=texture2D(uMap,gl_FragCoord.xy/uRes);c=mix(c,m.rgb,uUseMap);hole=mix(1.,m.a,uUseMap);} // a sheet in there is a hole here too: the live slide shows through the gate
      gl_FragColor=vec4(c*uOpen,hole);}
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(h21(gl_FragCoord.xy)-.5)/255.;
    }`;
  defs.forEach((d, i) => {
    const M = gateM(i); build[i](M);
    const s = new T.Shape(); shapes[d.key](s); const g = own(new T.ShapeGeometry(s, 24));
    const pu = { uKind: { value: i }, uCol: { value: C(d.color) }, uOpen: { value: 1 }, uMap: { value: null }, uUseMap: { value: 0 }, uRes: { value: new T.Vector2(1920, 1080) } };
    const pm = own(new T.ShaderMaterial({ vertexShader: portalV, fragmentShader: portalF, uniforms: Object.assign({}, U, pu), side: T.DoubleSide }));
    const m = new T.Mesh(g, pm); m.applyMatrix4(M.clone().multiply(new T.Matrix4().makeTranslation(0, 0, [.21, -.12, .02, -.12, -.12, -.12, .12][i]))); m.name = 'Threshold ' + d.key; group.add(m); portals.push(m);
    const sd = d.key === 'practice' ? -1 : 1, sx = sd * (halfGate[i] + 1.05), SM = M.clone().multiply(new T.Matrix4().makeTranslation(sx, 0, 1.05)).multiply(new T.Matrix4().makeRotationY(-.34 * sd));
    stone.box(SM, 0, .52, 0, 1.72, 1.2, .26, shade(LIME, .04), .05); stone.box(SM, 0, .03, .02, 1.95, .16, .5, shade(LIME2, .05), .03);
    signRects.push({ M: SM.clone().multiply(new T.Matrix4().makeTranslation(0, .66, .134)), name: d.name });
    for (const k of [-1, 1]) lamps.push({ p: V(k * (halfGate[i] - .12), 0, 1.0).applyMatrix4(M), s: 1.15 });
    const dir = V(-Math.sin(gatePhi(i)), 0, Math.cos(gatePhi(i)));
    gates.push({ name: d.name, key: d.key, index: i, position: V(0, 0, 0).applyMatrix4(M), direction: dir, color: C(d.color), portal: m,
        setLight(v) { U.uGate.value[i].w = v * d.glow; pu.uOpen.value = v; },
        setVisited(v) { U.uPath.value[i] = v; },
        setMap(tex, w, h, k = 1) { pu.uMap.value = tex; pu.uUseMap.value = tex ? k : 0; if (w) pu.uRes.value.set(w, h); } });
  });
  {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256 * 7; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height);
    x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    const pos = [], nor = [], uv = [], ix = [];
    signRects.forEach((s, i) => { let px = 190; do { x.font = `700 ${px}px "Frank Ruhl Libre","FrankRuehl","David","Times New Roman",serif`; px -= 6; } while (x.measureText(s.name).width > 930); x.fillText(s.name, 512, 256 * i + 134);
      const n = V(0, 0, 1).transformDirection(s.M), b = pos.length / 3; for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = V(a * .84, c * .23, 0).applyMatrix4(s.M); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push((a + 1) / 2, 1 - (i + (1 - c) / 2) / 7); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); });
    const g = own(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    const t = own(new T.CanvasTexture(cv)); t.anisotropy = 8;
    const m = own(new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: Object.assign({ uSign: { value: t } }, U), vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: GLSL_COMMON + 'uniform sampler2D uSign;varying vec2 vU;void main(){float a=texture2D(uSign,vU).r;float e=texture2D(uSign,vU+vec2(-.0025,.0011)).r;vec3 c=mix(vec3(.09,.055,.03),vec3(1.05,.60,.25),clamp(uLan*1.05-.1,0.,1.));c*=mix(.55,1.,e);gl_FragColor=vec4(c,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    const mesh = new T.Mesh(g, m); mesh.name = 'Names'; mesh.renderOrder = 2; group.add(mesh);
  }
  const benchM = new T.Matrix4().makeRotationY(-2.62 + Math.PI).setPosition(2.75, 0, 4.55);
  for (const s of [-1, 1]) stone.box(benchM, s * .78, .2, 0, .24, .44, .46, shade(LIME2, .06), .03);
  for (let i = 0; i < 4; i++) wood.box(benchM, rr(-.01, .01), .455, -.195 + i * .13, 2.15, .05, .118, shade(0x7d6247, .08), .008);
  const reel = V(.38, .555, .02).applyMatrix4(benchM); { const R = benchM.clone().multiply(new T.Matrix4().makeTranslation(.38, .555, .02)).multiply(new T.Matrix4().makeRotationY(.5)); wood.bar(R, [V(-.16, 0, 0), V(.16, 0, 0)], .017, 6, C(OAK)); for (const s of [-1, 1]) wood.bar(R, [V(s * .075, 0, 0), V(s * .092, 0, 0)], .07, 12, C(0x9c3a26)); wood.bar(R, [V(-.07, 0, 0), V(.07, 0, 0)], .046, 10, C(0xe8dcc0)); }
  const lay = (b, name) => b.parts().map(g => { const m = add(g, stoneMat, true, true, name), { n0, n1 } = g.userData; m.onBeforeShadow = () => g.setDrawRange(n0, n1); m.onAfterShadow = () => g.setDrawRange(0, n0); return m; });
  lay(stone, 'Stone'); for (const k in mouths) mouths[k].fill = lay(mouths[k].stones, 'Mouth ' + k); add(wood.geometry(), woodMat, true, true, 'Wood'); add(metal.geometry(), metalMat, true, true, 'Metal');
  for (let i = 0; i < 8; i++) { const a = gatePhi(i), s = i % 2 ? 1 : -1, r = 9.4; lamps.push({ p: V(Math.sin(a) * r + Math.cos(a) * s * 1.25, 0, -Math.cos(a) * r + Math.sin(a) * s * 1.25), s: .9 }); }
  [[-.75, 2.9], [1.15, 2.72], [3.35, .9], [-2.7, -1.2]].forEach(([x, z]) => { const l = Math.hypot(x, z); lamps.push({ p: V(x / l * 2.93, .455, z / l * 2.93), s: .8 }); });
  lamps.push({ p: V(-.72, .48, 0).applyMatrix4(benchM), s: .72 });
  const hung = [[-2.5, 3.1, 1.5], [2.45, 2.9, 1.1], [.2, 3.6, 2.6], [-1.6, 3.2, -1.7], [1.7, 3.5, -1.7], [-.6, 4.4, .6], [3.1, 3.6, -.4]].map(q => { const b = tree.near(...q); return { p: V(b.x, b.y - rr(.45, .8), b.z), s: .62, hang: b }; });
  const all = lamps.concat(hung);
  {
    const f = builder(), ir = C(IRON), w = .085; for (const x of [-1, 1]) for (const z of [-1, 1]) f.box(I4, x * w, .15, z * w, .014, .25, .014, ir, 0); f.box(I4, 0, .015, 0, .215, .03, .215, ir, .006); f.box(I4, 0, .285, 0, .215, .022, .215, ir, .006); f.box(I4, 0, .315, 0, .13, .05, .13, ir, .02); f.bar(I4, Array.from({ length: 7 }, (_, i) => V(Math.cos(i / 6 * Math.PI) * .05, .34 + Math.sin(i / 6 * Math.PI) * .06, 0)), .006, 4, ir);
    const core = builder(); core.box(I4, 0, .13, 0, .115, .2, .115, C(0xffffff), .02);
    const im = (g, m, n) => { const q = new T.InstancedMesh(g, m, all.length); all.forEach((l, i) => q.setMatrixAt(i, new T.Matrix4().makeRotationY(i * 1.3).scale(V(l.s, l.s, l.s).multiplyScalar(1.25)).setPosition(l.p))); q.name = n; q.frustumCulled = false; group.add(q); return q; };
    const lampMat = patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .4 }), { key: 'lamp', wind: true }); im(f.geometry(), lampMat, 'Lantern frames');
    const cords = builder(); hung.forEach(l => cords.bar(I4, [l.p.clone().add(V(0, .39 * l.s * 1.25, 0)), l.hang], .006, 3, C(0x4a3a28))); add(cords.geometry(), lampMat, false, false, 'Lantern cords');
    const swayV = GLSL_COMMON + GLSL_WIND;
    im(core.geometry(), own(new T.ShaderMaterial({ uniforms: U, vertexShader: swayV + 'varying float vY;varying float vI;void main(){vec4 g=instanceMatrix*vec4(position,1.);vY=position.y;vI=instanceMatrix[3].x*3.+instanceMatrix[3].z;g.xyz+=sway(g.xyz);gl_Position=projectionMatrix*modelViewMatrix*g;}', fragmentShader: GLSL_COMMON + 'varying float vY;varying float vI;void main(){float f=.88+.12*sin(uT*7.+vI)*sin(uT*4.3+vI*2.);vec3 c=mix(vec3(2.6,1.05,.26),vec3(3.6,2.3,1.),exp(-pow((vY-.1)*13.,2.)));gl_FragColor=vec4(c*f*(.12+uLan*.95),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })), 'Lantern flames');
    const q = own(new T.PlaneGeometry(1, 1)); const halo = im(q, own(new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: swayV + 'varying vec2 vU;varying float vI;void main(){vU=uv-.5;vec3 c=instanceMatrix[3].xyz;float s=length(instanceMatrix[0].xyz);c.y+=.13*s;c+=sway(c);vI=c.x*3.+c.z;vec4 m=modelViewMatrix*vec4(c,1.);m.z+=.16;m.xy+=position.xy*s*1.75;gl_Position=projectionMatrix*m;}', fragmentShader: GLSL_COMMON + 'varying vec2 vU;varying float vI;void main(){float d=length(vU)*2.;float a=pow(max(1.-d,0.),2.6);float f=.9+.1*sin(uT*7.+vI)*sin(uT*4.3+vI*2.);gl_FragColor=vec4(vec3(1.,.56,.20)*a*.50*uLan*f,1.);}' })), 'Lantern halos'); halo.renderOrder = 5;
  }
  {
    const n = 384, W = 44, e = new Float32Array(n * n * 3), ao = new Float32Array(n * n).fill(1), px = W / n;
    const each = (x, z, r, fn) => { const c0 = Math.max(0, ((x - r) / W + .5) * n | 0), c1 = Math.min(n - 1, ((x + r) / W + .5) * n | 0), r0 = Math.max(0, ((z - r) / W + .5) * n | 0), r1 = Math.min(n - 1, ((z + r) / W + .5) * n | 0); for (let j = r0; j <= r1; j++) for (let i = c0; i <= c1; i++) fn(j * n + i, Math.hypot((i + .5) * px - W / 2 - x, (j + .5) * px - W / 2 - z)); };
    for (const l of all) { const h = l.hang ? l.p.y : .22 + l.p.y, P = l.hang ? 1.5 : .62 * l.s; each(l.p.x, l.p.z, 6, (k, d) => { const f = P * h / Math.pow(d * d + h * h, 1.18) * sstep(6, 3, d); e[k * 3] += f; e[k * 3 + 1] += f * .47; e[k * 3 + 2] += f * .15; }); if (!l.hang) each(l.p.x, l.p.z, .5, (k, d) => { ao[k] *= mixn(.45, 1, sstep(.1, .4, d)); }); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) * px - W / 2, z = (j + .5) * px - W / 2, r = Math.hypot(x, z); let a = ao[j * n + i]; a *= mixn(.35, 1, sstep(3.1, 4.6, r)); a *= mixn(.4, 1, sstep(16.75, 15.4, r)) * (r > 16.9 ? 1 : 1); ao[j * n + i] = a; }
    each(2.75, 4.55, 1.3, (k, d) => { ao[k] *= mixn(.55, 1, sstep(.35, 1.2, d)); });
    const D = new Uint8Array(n * n * 4); for (let k = 0; k < n * n; k++) { for (let c = 0; c < 3; c++) D[k * 4 + c] = Math.min(255, Math.sqrt(e[k * 3 + c] / 3.2) * 255); D[k * 4 + 3] = ao[k] * 255; }
    const t = own(new T.DataTexture(D, n, n, T.RGBAFormat)); t.magFilter = T.LinearFilter; t.minFilter = T.LinearFilter; t.needsUpdate = true; U.uPool.value = t;
  }
  {
    const g = own(new T.CircleGeometry(17.15, 96)); g.rotateX(-Math.PI / 2);
    const m = patch(new T.MeshStandardMaterial({ color: 0xffffff, roughness: .74 }), {
      key: 'court', fdecl: `
        float gWater=0.;float gSeam=0.;int gI=7;
        void paving(vec2 p,out vec3 col,out float H,out float gloss,out float ao){
          float r=length(p),phi=atan(p.x,-p.y);
          vec4 lo=texture2D(uNoise,p*.045),md=texture2D(uNoise,p*.21),fi=texture2D(uNoise,p*1.35);
          float s=floor(phi/.78539816+.5);float da=phi-s*.78539816;float lat=r*sin(da),along=r*cos(da);gI=gateIndex(s);
          float path=step(abs(lat),r<4.04?.60:.92)*step(3.2,r);float hw=r<4.04?.60:.92;
          vec2 id;float jd;vec2 loc;
          vec2 wob=(vec2(md.r,md.g)-.5)*.10;
          if(path>.5){float row=floor((along+wob.x)/.78);float off=h11(row+s*7.)*.5-.25;float x=lat+wob.y*.6;float cell=step(off,x);
            loc=vec2(x-(cell>.5?(off+.92)*.5:(off-.92)*.5),fract((along+wob.x)/.78)*.78-.39);id=vec2(row*2.+cell,s+50.);
            jd=min(.39-abs(loc.y),min(abs(x-off),hw-abs(lat)));}
          else{float W=.74;float rr=r+wob.x;float k=floor(rr/W);float n=floor(6.2831853*(k+.5)*W/(.95+.35*h11(k)));float a=(phi/6.2831853+.5)*n+h11(k+3.)*.0;float c=floor(a);float arc=6.2831853*r/n;
            float sh=(h21(vec2(k,c))-.5)*.0;id=vec2(k,mod(c,n));loc=vec2((fract(a)-.5)*arc+wob.y,(fract(rr/W)-.5)*W);jd=min(W*.5-abs(loc.y),arc*.5-abs(loc.x));
            float split=step(.62,h21(id+9.))*step(1.0,arc);if(split>.5){float o=(h21(id+4.)-.5)*.3;jd=min(jd,abs(loc.x-o));id+=vec2(0.,.5*step(o,loc.x));}}
          float h=h21(id*1.7+.31),h2=h21(id*3.1+7.7);
          float worn=smoothstep(.35,.7,lo.r);
          float jw=.010+.030*smoothstep(.45,.8,lo.g)+.006*md.b;
          float fw=max(fwidth(p.x),fwidth(p.y))*.9;float joint=(1.-smoothstep(jw-fw,jw+.012+fw,jd))*clamp(.03/fw,.45,1.)*.9;
          vec3 base=mix(vec3(.47,.385,.285),vec3(.62,.53,.405),h);base=mix(base,vec3(.44,.40,.35),step(.8,h2)*.7);
          if(path>.5)base=mix(base,vec3(.66,.58,.46),.55);
          base*=.74+.34*md.r+.20*(fi.r-.5)+.1*(fi.b-.5);
          base*=1.-.35*smoothstep(.82,.98,md.a)*.8;
          float moss=smoothstep(.50,.66,lo.g*.55+md.g*.45+.10*smoothstep(6.5,3.5,r)+.10*smoothstep(13.,16.5,r)-(path>.5?.07:0.));
          float mj=max(joint*(.35+.65*smoothstep(.3,.6,lo.g+.15)),moss*smoothstep(.13,.0,jd-.05*fi.r));
          vec3 mc=mix(vec3(.06,.075,.022),vec3(.17,.20,.06),fi.r*fi.b+.25);
          col=mix(base,vec3(.10,.08,.055),joint);col=mix(col,mc,mj);
          float bev=smoothstep(0.,.055,jd);
          H=bev*.014+dot(loc,vec2(h-.5,h2-.5))*.028+md.r*.010+fi.r*.004-smoothstep(.8,.97,md.a)*.004+mj*(.006+.012*fi.b);
          gloss=(1.-mj)*(1.-joint)*(.35+.65*worn)*(.6+.4*fi.r);ao=1.-.5*joint;
          float ring=step(3.42,r)*step(r,3.98)*step(.60,abs(lat));
          gWater=ring;float sa=1.-smoothstep(.010,.018+fw*1.6,abs(abs(lat)-.92)),sb=1.-smoothstep(.010,.018+fw*1.6,abs(r-4.04));gSeam=(sa*step(4.,r)+sb)*step(r,15.6)*clamp(.022/(fw+.012),.25,1.);
          if(ring<.5&&abs(r-3.70)<.36&&abs(lat)>.57)col*=.6;
        }`,
      albedo: `
        vec3 pc;float gl,pa;paving(vG.xz,pc,gH,gl,pa);diffuseColor.rgb=pc;float ff=max(fwidth(vG.x),fwidth(vG.z));gH*=smoothstep(.05,.008,ff);gGloss=gl;gAo=pa*poolAt(vG).a;
        if(gWater>.5){diffuseColor.rgb=vec3(.012,.018,.016);gH=0.;}`,
      rough: 'roughnessFactor=mix(.92,.5,gGloss);', lit: 'reflectedLight.directSpecular*=.16;reflectedLight.directDiffuse*=.86;',
      last: `
        {vec3 N=normalize((inverse(viewMatrix)*vec4(normal,0.)).xyz);float r=length(vG.xz);
        if(gWater>.5){vec2 q=vG.xz;float a=texture2D(uNoise,q*.5+uT*.021).r-texture2D(uNoise,q*.5+vec2(.013,0.)+uT*.021).r;float b=texture2D(uNoise,q*.43-uT*.017).g-texture2D(uNoise,q*.43+vec2(0.,.013)-uT*.017).g;N=normalize(vec3(a*.35,1.,b*.35));}
        vec3 R=reflect(vdir,N);R.y=abs(R.y);float F=pow(1.-max(dot(-vdir,N),0.),5.);
        vec3 S=skyBase(R);
        // the tree stands between the stone and the sky
        vec3 o=(vG-vec3(0.,4.6,0.))/vec3(3.9,2.0,3.9),d=R/vec3(3.9,2.,3.9);float qa=dot(d,d),qb=dot(o,d),qc=dot(o,o)-1.;float disc=qb*qb-qa*qc;float occ=smoothstep(-.02,.05,disc)*step(0.,-qb);
        S=mix(S,vec3(.018,.02,.012)+S*.12,occ*(.72+.28*texture2D(uNoise,R.xz*1.7).r));
        if(gWater>.5){outgoingLight=outgoingLight*.4+S*(.10+.85*F)+vec3(1.,.5,.16)*uLan*.05*texture2D(uNoise,vG.xz*.8+uT*.03).r;}
        else outgoingLight+=S*(.02+.42*F)*gGloss*poolAt(vG).a;
        // the light of the world behind each gate falls on the stones in front of it
        float s=floor(atan(vG.x,-vG.z)/.78539816+.5);vec4 w=uGate[gI];vec3 gd=gateDir(s);float al=${R_GATE.toFixed(1)}-dot(vG,gd);float lt=length(vG-gd*dot(vG,gd));
        float wd=1.05+al*.36;float sp=smoothstep(wd,wd*.35,lt)*exp(-al*.34)*step(0.,al);
        outgoingLight+=diffuseColor.rgb*w.rgb*w.a*sp*1.5;
        float mem=uPath[gI];outgoingLight+=w.rgb*gSeam*(mem*1.6+.02*w.a*exp(-al*.3));
        outgoingLight+=diffuseColor.rgb*w.rgb*mem*.55*smoothstep(1.7,.6,lt)*step(4.,r);}`
    });
    add(g, m, false, true, 'Court');
  }
  {
    const g = own(new T.CircleGeometry(2.78, 40, 0, TAU)); g.rotateX(-Math.PI / 2); const g2 = own(new T.RingGeometry(.05, 2.78, 48, 9)); g2.rotateX(-Math.PI / 2); const p = g2.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, .30 + .07 * Math.pow(1 - r / 2.8, 1.4) + .03 * Math.sin(x * 4.1 + z * 2.3) * Math.sin(z * 3.7)); } g2.computeVertexNormals();
    add(g2, patch(new T.MeshLambertMaterial({ color: 0xffffff }), { key: 'earth', albedo: `vec4 a=texture2D(uNoise,vG.xz*.5),b=texture2D(uNoise,vG.xz*2.3);diffuseColor.rgb=mix(vec3(.12,.075,.045),vec3(.23,.155,.095),b.r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.125,.04)*(.6+b.b),smoothstep(.42,.62,a.g*.7+b.r*.3));gH=b.r*.03+b.b*.008;gAo=mix(.35,1.,smoothstep(.5,2.2,length(vG.xz)));` }), false, true, 'Earth');
  }
  const road = makeRoad();
  function makeRoad() {
    const X0 = -30, Z0 = 14, SX = 60, SZ = 104, nx = 192, nz = 333, data = new Uint16Array(nx * nz * 4), hf = T.DataUtils.toHalfFloat;
    const run = list => { const c = new T.CatmullRomCurve3(list.map(p => V(p[0], 0, p[1])), false, 'centripetal'), q = c.getSpacedPoints(220), l = [0]; for (let i = 1; i < q.length; i++) l.push(l[i - 1] + q[i].distanceTo(q[i - 1])); return { q, l, length: l[220] }; };
    const near = (R, x, z) => { let best = 1e9, s = 0; for (let i = 0; i < R.q.length - 1; i++) { const a = R.q[i], b = R.q[i + 1], dx = b.x - a.x, dz = b.z - a.z, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1), ex = x - a.x - dx * t, ez = z - a.z - dz * t, d = ex * ex + ez * ez; if (d < best) { best = d; s = mixn(R.l[i], R.l[i + 1], t); } } return [Math.sqrt(best), s]; };
    const A = run(ROAD), B = run(FOOT);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = X0 + (i + .5) / nx * SX, z = Z0 + (j + .5) / nz * SZ, a = near(A, x, z), b = near(B, x, z), k = (j * nx + i) * 4; data[k] = hf(Math.min(a[0], 20)); data[k + 1] = hf(a[1]); data[k + 2] = hf(Math.min(b[0], 20)); data[k + 3] = hf(b[1]); }
    const t = own(new T.DataTexture(data, nx, nz, T.RGBAFormat, T.HalfFloatType)); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; U.uRoad.value = t;
    const point = (R, k) => { const s = clamp(k, 0, 1) * 220, i = Math.min(219, s | 0), p = R.q[i].clone().lerp(R.q[i + 1], s - i), d = R.q[Math.min(220, i + 2)].clone().sub(R.q[Math.max(0, i - 1)]).normalize(); p.y = hillY(p.x, p.z); return { p, d }; };
    return { length: A.length, free: (x, z, m) => Math.min(near(A, x, z)[0], near(B, x, z)[0]) > m, at: k => point(A, k), foot: k => point(B, k) };
  }
  {
    const g = own(new T.RingGeometry(17.0, 190, 96, 30)); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); const r = Math.hypot(x, z), q = Math.max(0, (r - 17) / 173), r2 = 17 + 173 * Math.pow(q, 1.9); x *= r2 / r; z *= r2 / r; p.setXYZ(i, x, r2 < 17.2 ? -.02 : hillY(x, z), z); } g.computeVertexNormals();
    add(g, patch(new T.MeshLambertMaterial({ color: 0xffffff }), { key: 'hill', noPlace: true, haze: .0062, albedo: `mat2 t1=mat2(.8,.6,-.6,.8),t2=mat2(.28,.96,-.96,.28);vec4 a=texture2D(uNoise,vG.xz*.03),b=texture2D(uNoise,t1*vG.xz*.173),c=mix(texture2D(uNoise,t2*vG.xz*.61),texture2D(uNoise,t1*vG.xz*1.27),.5);c=mix(vec4(.5),c,1.15);
      float hr=length(vG.xz),south=smoothstep(.15,.6,vG.z/hr);diffuseColor.rgb=mix(vec3(.07,.08,.036),vec3(.19,.165,.095),smoothstep(.35,.7,a.r*.6+b.g*.4))*(.6+.7*c.r);float terr=smoothstep(.75,.98,texture2D(uNoise,vec2(vG.y*.11,.3)).a);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.29,.22),terr*.5);gH=b.r*.25+c.r*.05;
      vec2 ru=(vG.xz-vec2(-30.,14.))/vec2(60.,104.);vec4 rd=texture2D(uRoad,ru);float inr=step(0.,ru.x)*step(ru.x,1.)*step(0.,ru.y)*step(ru.y,.985);
      float fr=clamp(fwidth(rd.x),.02,1.2),ff=clamp(fwidth(rd.z),.02,1.2);
      float verge=inr*(1.-smoothstep(1.5,2.9+b.r*.6,rd.x)),rway=inr*(1.-smoothstep(1.55-fr*.6,1.62+fr*.6,rd.x));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.185,.125)*(.7+.6*c.r),verge*.75);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.36,.305)*(.72+.4*b.g+.16*(c.r-.5)-.16*smoothstep(.2,.0,abs(rd.x-.72))),rway);gH*=1.-rway*.9;
      vec2 fs=vec2(rd.z,(fract(rd.w/1.5)-.5)*1.5);float step1=inr*(1.-smoothstep(.34,.42+ff,length(fs*vec2(1.,.72))));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.37,.29),step1*.8*clamp(.5/ff,.25,1.));`,
      fdecl: 'uniform sampler2D uRoad;uniform vec3 uRoadLit;uniform float uFoot;uniform vec4 uCar;uniform float uCarOn;uniform float uRoadPx;',
      last: `{vec2 ru=(vG.xz-vec2(-30.,14.))/vec2(60.,104.);vec4 rd=texture2D(uRoad,ru);float inr=step(0.,ru.x)*step(ru.x,1.)*step(0.,ru.y)*step(ru.y,.985);
        // small lights along both edges, the light they lay on the road, and the same along the footpath
        float lit=dot(uRoadLit,vec3(smoothstep(66.,72.,rd.y),smoothstep(17.,23.,rd.y)*smoothstep(72.,66.,rd.y),smoothstep(23.,17.,rd.y)));
        float al=(fract(rd.y/4.6)-.5)*4.6,ac=rd.x-1.95;
        // a lamp is a round point in the picture, whatever the slant of the ground: its distance is measured in pixels
        mat2 jr=mat2(vec2(dFdx(rd.y),dFdx(rd.x)),vec2(dFdy(rd.y),dFdy(rd.x)));mat2 jf=mat2(vec2(dFdx(rd.w),dFdx(rd.z)),vec2(dFdy(rd.w),dFdy(rd.z)));
        float rs=clamp(uRoadPx*.055/max(length(gVP),1.),.8,9.);vec2 qa=abs(determinant(jr))>1e-9?inverse(jr)*vec2(al,ac):vec2(99.);float da=exp(-dot(qa,qa)/(rs*rs));
        vec3 warm=vec3(1.,.60,.26);
        outgoingLight+=inr*lit*warm*(4.5*da+diffuseColor.rgb*1.5*exp(-ac*ac*.55)*(.35+.65*exp(-al*al*.7)));
        float fa=(fract(rd.w/3.2)-.5)*3.2,fc=rd.z-.55;vec2 qf=abs(determinant(jf))>1e-9?inverse(jf)*vec2(fa,fc):vec2(99.);outgoingLight+=inr*uFoot*warm*(3.*exp(-dot(qf,qf)/(rs*rs*.6))+diffuseColor.rgb*1.2*exp(-rd.z*rd.z*.9));
        // what the car throws ahead of itself
        if(uCarOn>0.){vec2 q=vG.xz-uCar.xy;float fw=dot(q,uCar.zw),sd=dot(q,vec2(-uCar.w,uCar.z));outgoingLight+=diffuseColor.rgb*vec3(1.,.83,.56)*uCarOn*5.*smoothstep(1.4,3.6,fw)*exp(-fw*.085)*exp(-pow(sd/(.9+fw*.24),2.));}
        // evening mist that gathers where the valley is deepest
        float hr=length(vG.xz),mist=exp(-pow((hr-69.)/19.,2.))*smoothstep(.2,.75,vG.z/hr)*(.35+.9*texture2D(uNoise,vG.xz*.011+vec2(uT*.0012,0.)).r);outgoingLight=mix(outgoingLight,uHor*.62+uMid*.20,clamp(mist*.55,0.,.6));}` }), false, true, 'Hill');
    const P = [[-1.95, .42], [-2.0, .78], [-1.72, .95], [-1.18, 1.06], [-.62, 1.46], [.52, 1.48], [1.12, 1.02], [1.78, .90], [1.98, .66], [1.95, .40]], sh = new T.Shape(); P.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
    const cg = new T.ExtrudeGeometry(sh, { depth: 1.36, bevelEnabled: true, bevelThickness: .12, bevelSize: .06, bevelSegments: 1 }); cg.translate(0, 0, -.68); cg.rotateY(-Math.PI / 2);
    const list = [], put = (geo, hex) => { const q = geo.index ? geo.toNonIndexed() : geo, c = C(hex), n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); q.setAttribute('color', new T.BufferAttribute(a, 3)); list.push(q); };
    put(cg, 0x33404c); { const w = new T.BoxGeometry(1.24, .27, .02); w.rotateX(.52); w.translate(0, 1.26, -.98); put(w, 0x0b1016); } for (const x of [-.72, .72]) for (const z of [-1.22, 1.24]) { const w = new T.CylinderGeometry(.33, .33, .2, 14); w.rotateZ(Math.PI / 2); w.translate(x, .33, z); put(w, 0x101113); }
    const n = list.reduce((k, q) => k + q.attributes.position.count, 0), body = own(new T.BufferGeometry()); for (const key of ['position', 'normal', 'color']) { const a = new Float32Array(n * 3); let i = 0; for (const q of list) { a.set(q.attributes[key].array, i); i += q.attributes[key].array.length; } body.setAttribute(key, new T.BufferAttribute(a, 3)); }
    const car = new T.Group(); car.name = 'Car'; const cb = new T.Mesh(body, material('metal', { key: 'car', noPlace: true, haze: .0062 }, { roughness: .45, metalness: .2 })); car.add(cb);
    const lg = own(new T.BufferGeometry()), lp = [], lc = [], lu = []; for (const x of [-.62, .62]) for (const [z, y, r, c] of [[-2.12, .82, .34, [1.6, .10, .05]], [2.1, .72, .62, [1.9, 1.55, 1.05]]]) for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { lp.push(x, y, z); lu.push(u, v, r); lc.push(...c); }
    lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); lg.setAttribute('aU', new T.Float32BufferAttribute(lu, 3)); lg.setAttribute('color', new T.Float32BufferAttribute(lc, 3));
    const lm = new T.Mesh(lg, own(new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec3 aU;attribute vec3 color;varying vec2 vU;varying vec3 vC;void main(){vU=aU.xy;vC=color;vec4 m=modelViewMatrix*vec4(position,1.);float back=step(position.z,0.);vec3 f=normalize((modelViewMatrix*vec4(0.,0.,1.,0.)).xyz);float see=smoothstep(-.15,.35,dot(f,-normalize(m.xyz))*(1.-2.*back));m.xyz-=normalize(m.xyz)*.35;m.xy+=aU.xy*aU.z*see;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float uCarOn;varying vec2 vU;varying vec3 vC;void main(){float d=length(vU);float a=exp(-d*d*26.)*1.5+pow(max(1.-d,0.),3.)*.30;gl_FragColor=vec4(vC*a*uCarOn,1.);}' }))); lm.renderOrder = 6; lm.frustumCulled = false; car.add(lm);
    car.visible = false; group.add(car);
    road.setCar = (k, on = 1) => { car.visible = on > 0; U.uCarOn.value = on; const { p, d } = road.at(k); car.position.copy(p).setY(p.y + .02); car.rotation.set(0, Math.atan2(d.x, d.z), 0); U.uCar.value.set(p.x, p.z, d.x, d.z); };
    road.setLit = (far, bends, near) => U.uRoadLit.value.set(far, bends, near); road.setFoot = v => { U.uFoot.value = v; };
  }
  {
    const make = (h, prof, seg, rows, rag) => { const pos = [], ix = []; for (let j = 0; j <= rows; j++) { const t = j / rows, y = t * h, r = prof(t); for (let i = 0; i < seg; i++) { const a = (i + (j % 2) * .5) / seg * TAU, q = r * (1 + rag * (.9 * Math.sin(i * 4.3 + j * 2.7) * Math.sin(j * 1.3 + i) + rr(-.8, .8))); pos.push(Math.cos(a) * q, y + rr(-.35, .35) * h / rows * (j && j < rows ? 1 : 0), Math.sin(a) * q); if (j) { const b = (j - 1) * seg, c = j * seg, k = (i + 1) % seg; ix.push(b + i, c + i, b + k, b + k, c + i, c + k); } } } const g = own(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
    const mat = patch(new T.MeshLambertMaterial({ color: 0xffffff }), { key: 'far', noPlace: true, haze: .0062, albedo: 'vec3 gn0=normalize(vGN);float a=tri(vG*.55,gn0,2),b=tri(vG*.3,gn0,0);diffuseColor.rgb*=.35+a*.9;gH=(a*.05+b*.12)*clamp(1.5-length(gVP)*.03,0.,1.);' });
    const cy = [], ol = [], more = [];
    const grp = [[-62, 5], [-14, 4], [24, 3], [68, 5], [112, 4], [-112, 4], [158, 3], [-157, 2]];
    grp.forEach(([deg, n]) => { for (let i = 0; i < n; i++) { const a = (deg + rr(-7, 7)) * Math.PI / 180, r = rr(22, 33); cy.push([Math.sin(a) * r, -Math.cos(a) * r, rr(.75, 1.25)]); } });
    for (let i = 0; i < 130; i++) { const a = rnd() * TAU, r = 25 + 95 * Math.pow(rnd(), .8); if (Math.abs(Math.sin(a) * r) < 5 && Math.cos(a) < 0) continue; ol.push([Math.sin(a) * r, -Math.cos(a) * r, rr(.7, 1.35)]); }
    { const n0 = ol.length; for (let i = 0; i < 400 && ol.length < n0 + 34; i++) { const a = Math.PI + (own2() - .5) * 1.7, r = 27 + 82 * Math.pow(own2(), .8), x = Math.sin(a) * r, z = -Math.cos(a) * r; if (!road.free(x, z, 5.2) || ol.some(q => Math.hypot(q[0] - x, q[1] - z) < 4.5)) continue; more.push([x, z, .55 + .75 * own2()]); if (more.length > 33) break; } }
    const inst = (g, list, c, sy) => spread(g, mat, list.map(([x, z, s]) => { const M = new T.Matrix4().makeRotationY(rnd() * 6).scale(V(s, s * sy * rr(.9, 1.15), s)).setPosition(x, hillY(x, z) - .2, z), k = shade(c, .25); const deg = (Math.atan2(x, -z) * 180 / Math.PI + 360) % 360, over = sy === 1 && deg > 191 && deg < 212; return road.free(x, z, 4.4) && !over ? [M, k] : null; }).concat(sy === 1 ? [] : more.map(([x, z, s]) => [new T.Matrix4().makeRotationY(own2() * 6).scale(V(s, s * (.8 + .3 * own2()), s)).setPosition(x, hillY(x, z) - .2, z), tint(c, .25)])), 'Hillside trees');
    inst(make(8.4, t => t < .05 ? .16 : .92 * Math.pow(Math.sin(Math.PI * Math.pow(clamp((t - .04) / .96, 0, 1), .52)), .8) + .015, 13, 24, .13), cy, 0x33452c, 1);
    inst(make(3.5, t => t < .24 ? .13 : 1.75 * Math.pow(Math.sin(Math.PI * Math.pow((t - .235) / .765, .7)), .62) + .02, 11, 9, .15), ol, 0x5a6844, .95);
  }
  {
    const m = own(new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: GLSL_COMMON + `
      varying vec3 vD;
      float starLayer(vec3 d,float s,float cut){ // cube-face cells: no pole pinch
        vec3 a=abs(d);vec2 q;float f;if(a.y>=a.x&&a.y>=a.z){q=d.xz/a.y;f=1.;}else if(a.x>=a.z){q=d.zy/a.x;f=2.+step(0.,d.x);}else{q=d.xy/a.z;f=4.+step(0.,d.z);}
        q*=s;vec2 c=floor(q);float h=h21(c+f*17.3);if(h<cut)return 0.;vec2 o=vec2(h21(c+31.7+f),h21(c+71.3+f))*.7+.15;float b=(h-cut)/(1.-cut);float show=smoothstep(1.02-uStar*1.05,1.12-uStar*1.05,b);
        float w=length(fwidth(d))*s*.85+1e-4;float e=length(fract(q)-o)/w;return show*exp(-e*e*1.15)*(.08+pow(b,7.)*1.7)*mix(.45,1.,uStar)*(.78+.22*sin(uT*(1.+3.*b)+h*90.));}
      void main(){
        vec3 d=normalize(vD);vec3 c=skyBase(d);float up=max(d.y,0.);
        float az=dot(normalize(d.xz+1e-5),normalize(uGlowDir.xz))*.5+.5;
        // stars, and the river of them
        vec3 mw=normalize(vec3(.55,.35,.76));float band=exp(-pow(dot(d,mw)*3.4,2.));vec2 mq=vec2(dot(d,normalize(cross(mw,vec3(0.,1.,0.)))),d.y);float mn=texture2D(uNoise,mq*.55).r*texture2D(uNoise,mq*1.3+.4).g;
        float ext=smoothstep(.02,.42,up+(1.-az)*.10);
        float st=starLayer(d,46.,.93)+starLayer(d,95.,.90)*.5+0.;if(uStar>.25)st+=starLayer(d.zxy,150.,.84)*.25*(1.+2.*band);
        c+=(vec3(.92,.95,1.)*st*1.25+vec3(.16,.19,.32)*band*mn*.75*uStar)*ext*smoothstep(0.,.15,uStar);
        // thin high cloud, lit from under the horizon
        vec2 q=d.xz/(d.y+.16);vec2 cp=vec2(q.x*.92+q.y*.39,-q.x*.39+q.y*.92);
        float n=texture2D(uNoise,cp*vec2(.055,.17)+vec2(uT*.0011,0.)).r*.6+texture2D(uNoise,cp*vec2(.13,.46)+vec2(uT*.0017,.3)).g*.4;
        float cl=smoothstep(.50,.80,n)*smoothstep(.015,.12,up)*smoothstep(.85,.3,up);
        float cz=pow(az,3.)*exp(-up*1.5);vec3 lit=mix(uMid*.95+uHor*.22,uCloud*1.5,cz);c=mix(c,lit,cl*uCloudS*(.55+.6*cz));
        // low bars of cloud on the glow
        float bar=smoothstep(.56,.74,textureLod(uNoise,vec2(atan(d.x,-d.z)*.4774648,d.y*3.4+.12),0.).r)*smoothstep(.03,.07,up)*smoothstep(.24,.10,up);c=mix(c,mix(uMid*.75,uGlow*.9,pow(az,8.)*.35*uGlowS),bar*.42);
        // a young moon and the evening star follow the sun down
        vec3 md=normalize(vec3(-.17,.40,-.90));float mv=smoothstep(.32,.05,uCloudS*0.+uStar*.33);vec3 mx=normalize(cross(md,vec3(0.,1.,0.))),my=cross(mx,md);vec2 mp=vec2(dot(d,mx),dot(d,my))/.0125;
        if(dot(d,md)>0.){float dd=length(mp),pw=fwidth(dd);float disc=1.-smoothstep(1.-pw,1.+pw,dd);float cut=smoothstep(1.02-pw,1.02+pw*2.,length(mp-vec2(.42,.30)));c=mix(c,vec3(1.6,1.42,1.15),disc*cut*mv*step(uGlowDir.x,0.));c+=vec3(.5,.42,.3)*exp(-dd*.55)*.16*mv*step(uGlowDir.x,0.);
          vec2 vp=mp-vec2(7.5,-5.);c+=vec3(1.3,1.25,1.1)*exp(-dot(vp,vp)*22.)*2.*mv*step(uGlowDir.x,0.);}
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb+=(h21(gl_FragCoord.xy)+h21(gl_FragCoord.yx+3.)-1.)/255.;
      }` }));
    const s = new T.Mesh(own(new T.SphereGeometry(600, 32, 20)), m); s.frustumCulled = false; s.renderOrder = 10; s.name = 'Sky'; group.add(s);
    const pos = [], ly = [], ix = [], seg = 220, L = [[170, 7, 3.1], [240, 15, 2.2], [340, 29, 1.7], [480, 50, 1.3]];
    L.forEach(([r, h, f], k) => { const b = pos.length / 3; for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, y = -10 + h * (.55 + .28 * Math.sin(a * Math.round(f * 2) + k * 2) + .16 * Math.sin(a * Math.round(f * 5) + k) + .06 * Math.sin(a * Math.round(f * 13) + k * 5) + .025 * Math.sin(a * 41 + k)); pos.push(Math.sin(a) * r, -45, -Math.cos(a) * r, Math.sin(a) * r, y, -Math.cos(a) * r); ly.push(k, 0, k, 1); if (i) ix.push(b + i * 2 - 2, b + i * 2 - 1, b + i * 2, b + i * 2, b + i * 2 - 1, b + i * 2 + 1); } });
    const g = own(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aL', new T.Float32BufferAttribute(ly, 2)); g.setIndex(ix);
    const hm = own(new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: 'attribute vec2 aL;varying vec2 vL;varying vec3 vP;void main(){vL=aL;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: GLSL_COMMON + `varying vec2 vL;varying vec3 vP;void main(){
      vec3 d=normalize(vP);float down=smoothstep(-.42,-.03,normalize(vP-cameraPosition).y);vec3 hz=mix(uMid*.42+uZen*.7,skyBase(normalize(vec3(d.x,.015,d.z))),down);float k=vL.x;float a=atan(vP.x,-vP.z);
      float t=textureLod(uNoise,vec2(a*2.2281692,vP.y*.018),0.).r;vec3 c=mix(uZen*.45+vec3(.010,.012,.010),hz*.78,(.26+k*.19)*(.35+.65*down))*(.86+.2*t);
      float mist=smoothstep(8.,-22.,vP.y-k*3.);c=mix(c,hz*mix(.22,.62,down),mist*.7);
      vec2 q=vec2(a*(190.+k*60.),vP.y*(1.5-k*.3));q.x+=h11(floor(q.y))*7.;vec2 id=floor(q);float h=h21(id+k*9.);q+=(vec2(h21(id+1.7),h21(id+5.3))-.5)*.5;float cl=smoothstep(.52,.70,textureLod(uNoise,vec2(a*.9549297+k*.3,.2),0.).g);
      if(k<2.5&&vL.y>.3){float w=exp(-dot(q-id-.5,q-id-.5)*48.);c+=vec3(1.,.62,.28)*w*step(.86,h)*(.2+3.*pow(h21(id+11.),3.))*cl*(.35+uStar*.7)*step(.05,uLan-.25)*(.8+.2*sin(uT*2.+h*60.));}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(h21(gl_FragCoord.xy)-.5)/255.;}` }));
    const h = new T.Mesh(g, hm); h.frustumCulled = false; h.name = 'Far hills'; group.add(h);
  }
  {
    const tuft = (...q) => tuftOf(rnd, ...q);
    const tuftOf = (rnd, n, h, w, spread) => { const rr = (a, b) => a + (b - a) * rnd(), pos = [], t = [], ix = [], nr = []; for (let i = 0; i < n; i++) { const a = rnd() * TAU, l = rr(.55, 1) * h, lean = rr(.12, .62) * spread, x = Math.cos(a), z = Math.sin(a), bx = x * w * 2 * rnd(), bz = z * w * 2 * rnd(), b = pos.length / 3; for (let j = 0; j < 3; j++) { const u = j / 2, q = l * lean * u * u, ww = w * (1 - u * .85) * .5; for (const s of (j < 2 ? [-1, 1] : [0])) { pos.push(bx + x * q - z * s * ww, l * u, bz + z * q + x * s * ww); t.push(u, i / n); nr.push(x * .5, .85, z * .5); } } ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3, b + 2, b + 3, b + 4); } const g = own(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nr, 3)); g.setAttribute('aT', new T.Float32BufferAttribute(t, 2)); g.setIndex(ix); return g; };
    const mat = (key, tip) => patch(new T.MeshLambertMaterial({ color: 0xffffff, side: T.DoubleSide }), { key, vdecl: 'attribute vec2 aT;varying vec2 vT;', vert: 'vT=aT;', vafter: '{float g=texture2D(uNoise,gp.xz*.05-uWindDir.xz*uT*.09).r*uGust;gp.xyz+=(uWindDir*(.03+.22*g)+vec3(sin(uT*2.3+gp.x*3.),0.,cos(uT*2.+gp.z*3.))*.02)*aT.x*aT.x*.7;}', fdecl: 'varying vec2 vT;', albedo: `diffuseColor.rgb*=mix(.5,1.35,vT.x);${tip}gAo=mix(.55,1.,vT.x);`, normal: 'normal=normalize(vNormal);', lit: `
        #if NUM_DIR_LIGHTS>0
        {float back=pow(max(dot(-directionalLights[0].direction,geometryViewDir),0.),3.);reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*(.03+back*.16)*vT.x;}
        #endif` });
    const inst = (g, m, list, cols, name) => { spread(g, m, list.map(([x, y, z, s, sy]) => [new T.Matrix4().makeRotationY(rnd() * 6.28).scale(V(s, s * (sy || 1), s)).setPosition(x, y, z), C(cols[0]).lerp(C(cols[1]), rnd())]), name, true); };
    const gr = [], lv = [];
    for (let i = 0; i < 330; i++) { const a = rnd() * TAU, r = mixn(.95, 2.62, Math.sqrt(rnd())); gr.push([Math.cos(a) * r, .28 + .07 * Math.pow(1 - r / 2.8, 1.4), Math.sin(a) * r, rr(.6, 1.35)]); }
    for (let i = 0; i < 420; i++) { const a = rnd() * TAU, r = rnd() < .75 ? 16.62 - Math.abs(rr(0, 1) * rr(0, 1)) * 1.5 : 3.3 + rnd() * .08; const s = Math.round(a / (Math.PI / 4)); if (Math.abs(r * Math.sin(a - s * Math.PI / 4)) < (r > 10 ? 1.7 : 1.0)) continue; gr.push([Math.sin(a) * r, 0, -Math.cos(a) * r, rr(.45, 1.15)]); }
    for (let i = 0; i < 210; i++) { const r = 5 + 11 * Math.sqrt(rnd()), a = rnd() * TAU, k = Math.round(r / .74); const s = Math.round(a / (Math.PI / 4)); if (Math.abs(r * Math.sin(a - s * Math.PI / 4)) < 1.1) continue; gr.push([Math.sin(a) * k * .74, -.01, -Math.cos(a) * k * .74, rr(.18, .45)]); }
    for (let s = 0; s < 8; s++) { const mid = gatePhi(s) - Math.PI / 8; const n = 17; for (let i = 0; i < n; i++) { const a = mid + rr(-.155, .155), r = 16.25 + rr(-.45, .15); lv.push([Math.sin(a) * r, 0, -Math.cos(a) * r, rr(.8, 1.25)]); } }
    inst(tuft(9, .30, .016, 1), mat('grass', ''), gr, [0x59662c, 0x8a8a48], 'Grass');
    { const by = []; for (let i = 0; i < 900 && by.length < 190; i++) { const z = 22 + 46 * Math.pow(own2(), 1.25), x = (own2() - .5) * 34; if (!road.free(x, z, 2.35)) continue; const near = !road.free(x, z, 6); if (!near && own2() < .55) continue; by.push([new T.Matrix4().makeRotationY(own2() * 6.28).scale(V(1, 1, 1).multiplyScalar(1.5 + 2.3 * own2() * own2())).setPosition(x, hillY(x, z) - .04, z), C(0x59662c).lerp(C(0xa89a5c), own2())]); } spread(tuftOf(own2, 13, .30, .022, 1.15), mat('grass', ''), by, 'Dry grass'); }
    inst(tuft(38, .66, .012, 1.05), mat('lav', 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.25,.66),smoothstep(.68,.76,vT.x));'), lv, [0x7d8c6e, 0x9ba684], 'Lavender');
    const lf = own(new T.BufferGeometry()); lf.setAttribute('position', new T.Float32BufferAttribute([-.055, 0, 0, 0, .006, -.013, 0, .006, .013, .055, 0, 0], 3)); lf.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); lf.setIndex([0, 2, 1, 1, 2, 3]);
    const N = 1100, fm = new T.InstancedMesh(lf, patch(new T.MeshLambertMaterial({ color: 0xffffff, side: T.DoubleSide }), { key: 'fall', vdecl: 'attribute vec2 aK;', vafter: `
        if(aK.x>.5){float c=fract(uT*.055+aK.y);vec3 b=gp.xyz-instanceMatrix[3].xyz;float a=uT*2.6+aK.y*40.;b=vec3(b.x*cos(a)-b.y*sin(a),b.x*sin(a)+b.y*cos(a),b.z);vec3 o=instanceMatrix[3].xyz;o.y=mix(4.6,.02,c);o+=uWindDir*c*c*4.2+vec3(sin(uT*1.6+aK.y*20.),0.,cos(uT*1.3+aK.y*31.))*.28*(1.-c);gp.xyz=o+b*step(.02,c)*smoothstep(1.,.985,c);}
        else{float g=smoothstep(.62,.80,texture2D(uNoise,gp.xz*.03-uWindDir.xz*uT*.03).r)*uGust;gp.y+=g*.02*abs(sin(uT*5.+aK.y*50.));gp.xz+=uWindDir.xz*g*.05*sin(uT*1.7+aK.y*30.);}` }), N);
    const kk = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const fall = i < 34, a = rnd() * TAU, r = fall ? rr(1, 3.6) : i < 700 ? 1 + 7.5 * Math.pow(rnd(), .7) : 4 + 12 * Math.sqrt(rnd()), x = Math.cos(a) * r + (fall ? 0 : .8), z = Math.sin(a) * r - (fall ? 0 : 1.0), q = Math.hypot(x, z); kk[i * 2] = fall ? 1 : 0; kk[i * 2 + 1] = rnd(); const y = q < 2.6 ? .34 + .07 * Math.pow(1 - q / 2.8, 1.4) : q < 3.24 ? .468 : .014; fm.setMatrixAt(i, new T.Matrix4().makeRotationFromEuler(new T.Euler(rr(-.2, .2), rnd() * 6.28, rr(-.2, .2))).scale(V(1, 1, 1).multiplyScalar(rr(.8, 1.4))).setPosition(x, y, z)); fm.setColorAt(i, C([0x8b8a52, 0xa38a4a, 0x6d7a4e, 0x9aa283, 0x8f6b38][rnd() * 5 | 0])); }
    lf.setAttribute('aK', new T.InstancedBufferAttribute(kk, 2)); fm.receiveShadow = true; fm.frustumCulled = false; fm.name = 'Fallen leaves'; group.add(fm);
    const F = 130, fp = [], fs = []; for (let i = 0; i < F; i++) { const near = i < 80, a = rnd() * TAU, r = near ? rr(1.5, 6) : rr(8, 18); fp.push(Math.sin(a) * r, near ? rr(.4, 2.1) : rr(.3, 1.8), -Math.cos(a) * r); fs.push(rnd(), rnd()); }
    const g = own(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(fs, 2));
    const pm = own(new T.ShaderMaterial({ uniforms: Object.assign({ uPx: { value: 1080 } }, U), transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: GLSL_COMMON + 'attribute vec2 aS;varying float vB;uniform float uPx;void main(){vec3 p=position;float t=uT*(.18+.2*aS.x)+aS.y*50.;p+=vec3(sin(t)+.5*sin(t*2.3),.45*sin(t*1.7+aS.x*9.),cos(t*.9)+.5*cos(t*2.1))*.75;float b=sin(uT*(.7+aS.x)+aS.y*60.);vB=smoothstep(.05,.9,b)*uFly*step(aS.x,.15+uFly);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(.085*uPx/max(-m.z,.6),2.5,26.);}', fragmentShader: 'varying float vB;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*22.)*1.6+pow(max(1.-d,0.),3.)*.35;gl_FragColor=vec4(vec3(1.,.95,.42)*min(a,1.1)*vB,1.);}' }));
    const pts = new T.Points(g, pm); pts.frustumCulled = false; pts.name = 'Fireflies'; pts.renderOrder = 6; group.add(pts);
  }
  const kite = buildKite();
  function buildKite() {
    const H = 1.9, W = .80, cross = .32, root = new T.Group(); root.name = 'Kite'; group.add(root);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 640; const x = cv.getContext('2d');
    const X = u => 256 + u * 256, Y = v => v * 640, hw = v => v < cross ? v / cross : (1 - v) / (1 - cross);
    x.fillStyle = '#c8412c'; x.fillRect(0, 0, 512, 640); x.fillStyle = '#efdcb8'; x.fillRect(0, 0, 256, Y(cross)); x.fillStyle = '#a82a22'; x.fillRect(256, Y(cross), 256, 640); x.fillStyle = '#e0912f'; x.fillRect(256, 0, 256, Y(cross));
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${rnd() < .5 ? '255,240,210' : '50,10,0'},${rnd() * .05})`; x.fillRect(rnd() * 512, rnd() * 640, rr(2, 40), 1.2); }
    x.strokeStyle = 'rgba(60,20,10,.55)'; x.lineWidth = 7; x.beginPath(); x.moveTo(256, 0); x.lineTo(256, 640); x.moveTo(0, Y(cross)); x.lineTo(512, Y(cross)); x.stroke(); x.setLineDash([7, 6]); x.strokeStyle = 'rgba(255,235,200,.55)'; x.lineWidth = 2; for (const o of [-9, 9]) { x.beginPath(); x.moveTo(256 + o, 0); x.lineTo(256 + o, 640); x.moveTo(0, Y(cross) + o); x.lineTo(512, Y(cross) + o); x.stroke(); }
    x.setLineDash([]); x.save(); x.translate(150, 330); x.rotate(-.3); x.fillStyle = '#e9c98a'; x.fillRect(-34, -26, 68, 52); x.setLineDash([6, 5]); x.strokeStyle = '#5b2413'; x.lineWidth = 3; x.strokeRect(-29, -21, 58, 42); x.restore();
    const tex = own(new T.CanvasTexture(cv)); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    const nu = 14, nv = 20, pos = [], uv = [], fx = [], ix = []; for (let j = 0; j <= nv; j++) { const v = clamp(j / nv, .004, .996), w = hw(v); for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1; pos.push(u * w * W, (cross - v) * H, 0); uv.push((u + 1) / 2, 1 - v); fx.push(u, v, w); if (i && j) { const a = (j - 1) * (nu + 1) + i - 1, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, c, b, b, c, d); } } }
    const g = own(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(pos.length).map((_, i) => i % 3 === 2 ? 1 : 0), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aF', new T.Float32BufferAttribute(fx, 3)); g.setIndex(ix);
    const cloth = `float bow(vec3 f){float a=abs(f.x);float bay=sin(a*3.14159)*sin(clamp(f.y<.32?f.y/.32:(1.-f.y)/.68,0.,1.)*1.9);return -a*a*f.z*.17-bay*f.z*(.055+.035*uGust)-(sin(f.y*17.-uT*13.+f.x*3.)*.010+sin(f.x*11.+uT*17.)*.005)*bay*(.5+uGust);}`;
    const cm = own(new T.MeshStandardMaterial({ map: tex, roughness: .66, side: T.DoubleSide }));
    cm.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_COMMON + 'attribute vec3 aF;' + cloth).replace('#include <beginnormal_vertex>', 'float e=.02;vec3 objectNormal=normalize(vec3(-(bow(aF+vec3(e,0.,0.))-bow(aF-vec3(e,0.,0.)))/(2.*e*.74*max(aF.z,.2)),(bow(aF+vec3(0.,e,0.))-bow(aF-vec3(0.,e,0.)))/(2.*e*1.75),1.));').replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.z+=bow(aF);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_COMMON).replace('#include <aomap_fragment>', `
        #if NUM_DIR_LIGHTS>0
        {vec3 L=directionalLights[0].direction;float th=max(dot(-normal,L),0.);reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*(th*.30+.05);}
        #endif
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(uMid*.9+vec3(.9,.5,.25)*uLan*.10);`); };
    cm.customProgramCacheKey = () => 'garden-kite';
    const sail = new T.Mesh(g, cm); sail.castShadow = true; root.add(sail);
    const sp = builder(); sp.bar(I4, [V(0, cross * H + .03, -.012), V(0, -(1 - cross) * H - .02, -.012)], .009, 5, C(0x3c2415)); sp.bar(I4, Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return V(u * W * 1.03, 0, -u * u * .17 - .012); }), .008, 5, C(0x3c2415)); const spm = new T.Mesh(sp.geometry(), own(new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 }))); root.add(spm);
    const anchor = tree.near(1.25, 6.5, .3);
    const nMain = 26, nDown = 46, segs = nMain + 6 + nDown, lp = new Float32Array(segs * 2 * 3), ld = new Float32Array(segs * 2 * 3), lsd = new Float32Array(segs * 2), li = [];
    for (let i = 0; i < segs; i++) { lsd[i * 2] = -1; lsd[i * 2 + 1] = 1; }
    const run = (a, n) => { for (let i = a; i < a + n - 1; i++) li.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }; run(0, nMain); run(nMain, 3); run(nMain + 3, 3); run(nMain + 6, nDown);
    const lg = own(new T.BufferGeometry()), aP = new T.BufferAttribute(lp, 3).setUsage(T.DynamicDrawUsage), aD = new T.BufferAttribute(ld, 3).setUsage(T.DynamicDrawUsage); lg.setAttribute('position', aP); lg.setAttribute('aD', aD); lg.setAttribute('aS', new T.BufferAttribute(lsd, 1)); lg.setIndex(li);
    const cord = new T.Mesh(lg, own(new T.ShaderMaterial({ uniforms: Object.assign({ uPx: { value: 1080 } }, U), side: T.DoubleSide, transparent: true, depthWrite: false, vertexShader: GLSL_COMMON + 'attribute vec3 aD;attribute float aS;varying float vA;uniform float uPx;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vec3 d=normalize((modelViewMatrix*vec4(aD,0.)).xyz);vec3 s=normalize(cross(d,-m.xyz));float px=-m.z/(uPx*projectionMatrix[1][1]*.5);float w=max(.0035,px*.75);vA=clamp(.0045/(px*.75),.35,1.);m.xyz+=s*aS*w;gl_Position=projectionMatrix*m;}', fragmentShader: GLSL_COMMON + 'varying float vA;void main(){vec3 c=vec3(.80,.72,.58)*(uHor*.75+uMid*.35+uKeyCol*.05+vec3(.25,.13,.05)*uLan*.4);gl_FragColor=vec4(c,vA);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }))); cord.frustumCulled = false; cord.name = 'Cords'; cord.renderOrder = 3; group.add(cord);
    const setRun = (at, pts) => { for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)]; for (const s of [0, 1]) { const k = ((at + i) * 2 + s) * 3; lp[k] = p.x; lp[k + 1] = p.y; lp[k + 2] = p.z; ld[k] = q.x - o.x; ld[k + 1] = q.y - o.y; ld[k + 2] = q.z - o.z; } } };
    { const a = anchor, m1 = tree.near(1.6, 5.2, 1.6), m2 = tree.near(1.5, 3.9, 2.9).add(V(.05, .02, .1)), pts = []; const c1 = new T.CatmullRomCurve3([a, a.clone().lerp(m1, .5).add(V(.1, -.18, .1)), m1, m1.clone().lerp(m2, .5).add(V(0, -.2, 0)), m2]); for (let i = 0; i < 20; i++) pts.push(c1.getPoint(i / 19)); for (let i = 1; i <= nDown - 20; i++) { const t = i / (nDown - 20); const p = m2.clone().lerp(reel, t); p.y -= Math.sin(t * Math.PI) * .34 * (1 - .3 * t); pts.push(p); } setRun(nMain + 6, pts); }
    const nt = 34, gap = .115, tp = [], tq = []; const start = anchor.clone().add(V(1.4, 1.4, -1.6)); for (let i = 0; i < nt; i++) { tp.push(start.clone().add(V(i * .05, -i * gap * .8, 0))); tq.push(tp[i].clone()); }
    const bows = []; for (let i = 5; i < nt - 1; i += 5) bows.push(i);
    const tv = nt * 2 + bows.length * 6, tpA = new Float32Array(tv * 3), tn = new Float32Array(tv * 3), tc = new Float32Array(tv * 3), ti = []; const cA = C(0xe9d7b2), cB = [C(0xd8402a), C(0xe0912f), C(0xefdcb8)];
    for (let i = 0; i < nt; i++) { for (const s of [0, 1]) tc.set([cA.r, cA.g, cA.b], (i * 2 + s) * 3); if (i) { const a = i * 2 - 2; ti.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
    bows.forEach((b, k) => { const o = nt * 2 + k * 6, c = cB[k % 3]; for (let j = 0; j < 6; j++) tc.set([c.r, c.g, c.b], (o + j) * 3); ti.push(o, o + 1, o + 2, o + 3, o + 4, o + 5); });
    const tg = own(new T.BufferGeometry()); const tP = new T.BufferAttribute(tpA, 3).setUsage(T.DynamicDrawUsage), tN = new T.BufferAttribute(tn, 3).setUsage(T.DynamicDrawUsage); tg.setAttribute('position', tP); tg.setAttribute('normal', tN); tg.setAttribute('color', new T.BufferAttribute(tc, 3)); tg.setIndex(ti);
    const tm = own(new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0 })); tm.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', '#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*.09;\n#endif'); }; tm.customProgramCacheKey = () => 'garden-tail';
    const tail = new T.Mesh(tg, tm); tail.frustumCulled = false; tail.castShadow = true; tail.name = 'Kite tail'; group.add(tail);
    const wind = U.uWindDir.value, P0 = V(), f = V(), up = V(), rt = V(), m4 = new T.Matrix4(), tmp = V(), tie = V(), a1 = V(), a2 = V(); let tug = 0, ls = 0;
    const L = 3.1;
    function step(dt, t, g) {
      const yaw = .34 * Math.sin(t * .53) + .16 * Math.sin(t * 1.31 + 1) + .07 * Math.sin(t * 3.7) * g, lift = .80 + .30 * g + .07 * Math.sin(t * .87) + .03 * Math.sin(t * 4.9) * g;
      tug = Math.pow(Math.max(0, Math.sin(t * 2.2 + 1.7 * Math.sin(t * .6))), 8) * g;
      const c = Math.cos(yaw), s = Math.sin(yaw); f.set(wind.x * c - wind.z * s, 0, wind.x * s + wind.z * c); f.multiplyScalar(Math.cos(lift)).y = Math.sin(lift);
      const len = L * (1 - .025 * (1 - g) + .012 * tug); tie.copy(anchor).addScaledVector(f, len);
      const nrm = tmp.copy(f).negate().multiplyScalar(.55).addScaledVector(wind, -.75).normalize(); up.set(.30 * Math.sin(t * .53 + .5) + .1 * Math.sin(t * 2.9) * g, 1, 0).addScaledVector(nrm, -nrm.dot(up)).normalize(); rt.crossVectors(up, nrm).normalize(); up.crossVectors(nrm, rt);
      m4.makeBasis(rt, up, nrm); root.quaternion.setFromRotationMatrix(m4); root.position.copy(tie).addScaledVector(nrm, -.42); root.updateMatrix();
      const pts = []; for (let i = 0; i < nMain; i++) { const u = i / (nMain - 1), p = anchor.clone().lerp(tie, u); p.y -= Math.sin(u * Math.PI) * mixn(.13, .02, clamp(g + tug * .3, 0, 1)); p.addScaledVector(rt, Math.sin(u * 9 - t * 21) * .008 * g * Math.sin(u * Math.PI)); pts.push(p); } setRun(0, pts);
      a1.set(0, .30, -.01).applyQuaternion(root.quaternion).add(root.position); a2.set(0, -.62, -.01).applyQuaternion(root.quaternion).add(root.position); setRun(nMain, [tie, tie.clone().lerp(a1, .5), a1]); setRun(nMain + 3, [tie, tie.clone().lerp(a2, .5), a2]); aP.needsUpdate = aD.needsUpdate = true;
      const h = Math.min(dt, .033); P0.set(0, -(1 - cross) * H, 0).applyQuaternion(root.quaternion).add(root.position);
      for (let i = 1; i < nt; i++) { const p = tp[i], q = tq[i], vx = (p.x - q.x) * .955, vy = (p.y - q.y) * .955, vz = (p.z - q.z) * .955; q.copy(p); const w = 5.2 * (.35 + g) * (1 + .5 * Math.sin(t * 3.1 - i * .5)), side = Math.sin(t * 4.3 - i * .42) * 4.2 * (.3 + g); p.x += vx + (wind.x * w - wind.z * side) * h * h; p.y += vy + (-5.0 + Math.cos(t * 3.7 - i * .5) * 2.6 * g) * h * h; p.z += vz + (wind.z * w + wind.x * side) * h * h; }
      tp[0].copy(P0); for (let k = 0; k < 7; k++) for (let i = 1; i < nt; i++) { const a = tp[i - 1], b = tp[i]; tmp.subVectors(b, a); const l = tmp.length() || 1, e = (l - gap) / l; if (i === 1) b.addScaledVector(tmp, -e); else { a.addScaledVector(tmp, e * .5); b.addScaledVector(tmp, -e * .5); } }
      const d = V(), sd = V(), n = V(); for (let i = 0; i < nt; i++) { d.subVectors(tp[Math.min(i + 1, nt - 1)], tp[Math.max(i - 1, 0)]).normalize(); sd.crossVectors(d, wind).normalize().applyAxisAngle(d, .5 * Math.sin(i * .55 - t * 3)); n.crossVectors(sd, d); const w = .024 * (1 - i / nt * .4); for (const s of [0, 1]) { const k = (i * 2 + s) * 3, e = s ? w : -w; tpA[k] = tp[i].x + sd.x * e; tpA[k + 1] = tp[i].y + sd.y * e; tpA[k + 2] = tp[i].z + sd.z * e; tn[k] = n.x; tn[k + 1] = n.y; tn[k + 2] = n.z; }
        const b = bows.indexOf(i); if (b >= 0) { const o = nt * 2 + b * 6, z = .13; [[0, 0], [1, .5], [1, -.5], [0, 0], [-1, -.5], [-1, .5]].forEach(([u, v], j) => { const k = (o + j) * 3; tpA[k] = tp[i].x + (sd.x * u + d.x * v) * z; tpA[k + 1] = tp[i].y + (sd.y * u + d.y * v) * z; tpA[k + 2] = tp[i].z + (sd.z * u + d.z * v) * z; tn[k] = n.x; tn[k + 1] = n.y; tn[k + 2] = n.z; }); } }
      tP.needsUpdate = tN.needsUpdate = true;
    }
    for (let i = 0; i < 240; i++) step(1 / 60, -4 + i / 60, .6);
    return { root, anchor, step };
  }
  {
    const M = gateM(5), nu = 26, nv = 12, pos = [], a = [], ix = [], nr = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = V(-1.12 + u * .98, 2.68 - v * 2.6, .2).applyMatrix4(M); pos.push(p.x, p.y, p.z); const n = V(0, 0, 1).transformDirection(M); nr.push(n.x, n.y, n.z); a.push(u, v); if (i && j) { const q = (j - 1) * (nu + 1) + i - 1; ix.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); } }
    const g = own(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nr, 3)); g.setAttribute('aT', new T.Float32BufferAttribute(a, 2)); g.setIndex(ix);
    const m = patch(new T.MeshStandardMaterial({ color: 0xf0e4cf, roughness: .95, side: T.DoubleSide }), { key: 'linen', vdecl: 'attribute vec2 aT;varying float vF;', vafter: '{float f=sin(aT.x*38.+sin(aT.y*3.+uT*.8)*.6);vF=f;float b=aT.y*aT.y*(.10+.42*uGust)*(.6+.4*sin(uT*1.1+aT.x*2.));gp.xyz+=normalize(gn)*(f*.035+b);vNormal=normalize(normalMatrix*normalize(gn+cross(vec3(0.,1.,0.),gn)*cos(aT.x*38.)*.9));}', fdecl: 'varying float vF;', albedo: 'diffuseColor.rgb*=.72+.28*vF;', normal: 'normal=normalize(vNormal)*(gl_FrontFacing?1.:-1.);', lit: 'reflectedLight.indirectDiffuse+=vec3(1.,.82,.6)*.32*(.6+.4*vF)*uGate[5].a;' });
    add(g, m, false, true, 'Linen').frustumCulled = false;
  }
  const key = new T.DirectionalLight(0xffffff, 1); key.castShadow = true; key.shadow.mapSize.set(opts.shadowSize, opts.shadowSize); Object.assign(key.shadow.camera, { left: -19, right: 19, top: 15, bottom: -13, near: 1, far: 110 }); key.shadow.bias = -.0006; key.shadow.normalBias = .055; key.shadow.radius = 2.2; key.shadow.autoUpdate = false; key.shadow.needsUpdate = true; group.add(key, key.target);
  const hemi = new T.HemisphereLight(0xffffff, 0x888888, 1); group.add(hemi);
  const lampA = new T.PointLight(0xff9440, 1, 8, 1.7); lampA.position.set(.55, 1.15, 3.2); const lampB = new T.PointLight(0xff9a48, 1, 7.5, 1.6); lampB.position.set(-.1, 3.05, 1.1); group.add(lampA, lampB);
  let kNow = 0, frameNo = 0, dim = 1, lan = 1; const c1 = C(0);
  const sph = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return V(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };
  function setTime(k) {
    kNow = k = clamp(k, 0, 1); let i = 0; while (i < TIMES.length - 2 && k > TIMES[i + 1].k) i++; const A = TIMES[i], B = TIMES[i + 1], t = clamp((k - A.k) / (B.k - A.k), 0, 1), n = p => mixn(A[p], B[p], t), col = (p, o) => o.set(A[p]).lerp(c1.set(B[p]), t);
    col('zen', U.uZen.value); col('mid', U.uMid.value); col('hor', U.uHor.value); col('glow', U.uGlow.value); col('cloud', U.uCloud.value);
    U.uGlowS.value = n('gs'); U.uCloudS.value = n('cs'); U.uStar.value = n('star'); lan = n('lan'); U.uLan.value = lan * dim; U.uFly.value = n('fly');
    const ga = k < .35 ? A.ga === 0 ? -34 : mixn(A.ga, B.ga === 0 ? A.ga : B.ga, t) : 38; U.uGlowDir.value.copy(sph(ga, 1.5));
    key.shadow.needsUpdate = true; const src = k < .2 ? TIMES[0] : k < .8 ? TIMES[2] : TIMES[4]; const el = k < .2 ? mixn(13, 7, k / .2) : k < .8 ? src.se : mixn(8, src.se, (k - .8) / .2);
    U.uKeyDir.value.copy(sph(src.sa, el)); key.position.copy(U.uKeyDir.value).multiplyScalar(52); col('sun', key.color); if (k >= .2 && k < .8) key.color.set(src.sun); key.intensity = n('si'); U.uKeyCol.value.copy(key.color).multiplyScalar(key.intensity); key.castShadow = true;
    col('hs', hemi.color); col('hg', hemi.groundColor); hemi.intensity = n('hi');
  }
  const api = {
    group, gates, fogless: true,
    recommended: { toneMapping: 'ACESFilmicToneMapping', exposure: 1.0, shadowMap: 'PCFSoftShadowMap', near: .1, far: 900 },
    update(dt, t) {
      U.uT.value = t; if (frameNo++ % opts.shadowEvery === 0) key.shadow.needsUpdate = true; const g = clamp(.52 + .30 * Math.sin(t * .37) + .20 * Math.sin(t * .83 + 1.3) + .08 * Math.sin(t * 2.1), .12, 1); U.uGust.value = g;
      kite.step(dt, t, g); const f = .93 + .05 * Math.sin(t * 7.1) * Math.sin(t * 4.7) + .02 * Math.sin(t * 13); lampA.intensity = 7 * U.uLan.value * f; lampB.intensity = 2.6 * U.uLan.value * f;
    },
    setTime, get time() { return kNow; },
    resize(h) { U.uRoadPx.value = h; group.traverse(o => { const u = o.material && o.material.uniforms; if (u && u.uPx) u.uPx.value = h; }); },
    corners(key) { const g = gates.find(q => q.key === key); if (!g) return null; if (!g.box) { g.portal.geometry.computeBoundingBox(); g.portal.updateMatrix(); const b = g.portal.geometry.boundingBox; g.box = [0, 1, 2, 3, 4, 5, 6, 7].map(i => V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, 0).applyMatrix4(g.portal.matrix).toArray()); } return g.box; },
    kite, tree, shadowLight: key, reel, road, hillY, material, builder: () => builder(),
    lanterns(k) { dim = k; U.uLan.value = lan * dim; }, patch(x, z, radius, power) { U.uPatch.value.set(x, z, Math.max(.01, radius), power); },
    wallTop(deg, ring = 'wall') { const a = turn(deg * Math.PI / 180), hit = q => { const w = turn(q.a1 - q.a0), d = turn(a - q.a0); return d <= w + .006 || d > TAU - .006; }, list = (ring === 'bed' ? bedCaps : caps).filter(hit); if (!list.length) return null; const q = list.reduce((x, y) => y.y > x.y ? y : x); return { y: q.y, r0: q.r0, r1: q.r1, cap: ring === 'bed' || q.y > .76 }; },
    mouths, openMouth(k, on = true) { const m = mouths[k]; if (m) { m.open = on; m.fill.forEach(q => { q.visible = !on; }); } },
    stations: [
      { id: 'arrival', eye: V(0, 1.7, 12.6), target: V(0, 2.9, 0), fov: 50 }, { id: 'tree', eye: V(-2.4, 1.68, 8.2), target: V(.35, 3.3, 0), fov: 56 },
      { id: 'bench', eye: V(4.4, 1.3, 7.2), target: V(.6, 2.4, 0), fov: 48 }, { id: 'under', eye: V(-1.5, 1.6, 3.7), target: V(1.2, 6.6, -.6), fov: 60 }
    ],
    info: () => ({ nodes: tree.nodes, heart: tree.heartTris, wood: tree.woodTris, leaves: tree.leafTris, stone: stone.count, metal: metal.count, timber: wood.count }),
    dispose() { group.removeFromParent(); key.shadow.map && key.shadow.map.dispose(); group.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); new Set(trash).forEach(o => o.dispose && o.dispose()); }
  };
  gates.forEach(g => { const d = g.direction, side = V(d.z, 0, -d.x); api.stations.push({ id: 'gate-' + g.key, gate: g.key, eye: g.position.clone().addScaledVector(d, 6.6).addScaledVector(side, -.5).setY(1.66), target: g.position.clone().addScaledVector(side, 0).setY(1.75), fov: 50 }); });
  setTime(opts.time); api.update(0, 0);
  return api;
}
window.JourneyLookdev = window.JourneyLookdev || {};
window.JourneyLookdev.garden = { create, GATES, TIMES, MOUTHS };
})();
