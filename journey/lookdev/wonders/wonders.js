
(function () {
'use strict';
const root = window.JourneyLookdev = window.JourneyLookdev || {};
const TAU = Math.PI * 2, N_L = 18;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const ease = k => { k = clamp(k, 0, 1); return k * k * k * (k * (6 * k - 15) + 10); };
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = (x, z) => { let h = Math.imul(x, 374761393) + Math.imul(z, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967295; };
const vnoise = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let f = x - i, g = z - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j), hash(i + 1, j), f), lerp(hash(i, j + 1), hash(i + 1, j + 1), f), g); };
const fbm = (x, z, o = 4) => { let a = .5, s = 0, n = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x, z); n += a; a *= .5; x = x * 2.03 + 17.1; z = z * 2.03 + 9.7; } return s / n; };
const STATIONS = [
  { id: '07v', title: 'מה כאן אמיתי?', at: [18.5, 60.5], tone: '#ffc27a', level: 5, strip: [[-1.6, -4], [1.6, -4], .62] },
  { id: '07b', title: 'ואלה רק הכותרות', at: [30, 47], tone: '#ffcf96' },
  { id: '07x', title: 'ובמבחן של הרופאים, בישראל', at: [26, 31], tone: '#ffc480', strip: [[-.8, -1.62], [2.2, -1.62], .5, .14] },
  { id: '07e', title: 'פרס נובל, פעמיים', at: [12, 23], tone: '#ffb862' },
  { id: '10a', title: 'וזה כבר בטלפון שלכם', at: [-4, 23.5], tone: '#ffcb90' },
  { id: '10b', title: 'מכתב שאף אחד לא הבין', at: [-19, 29], tone: '#ffbc72' },
  { id: '10c', title: 'המצלמה שמתארת את העולם', at: [-34, 23], tone: '#ffd0a0' },
  { id: '07g', title: 'האיש שחזר לדבר', at: [-39, 8], tone: '#ffb468' },
  { id: '07h', title: 'שבב במוח, וקול שחוזר', at: [-32, -6], tone: '#ffc890' },
  { id: '08', title: '', at: [-17, -12], tone: '#ffc078' },
  { id: '10s', title: '', at: [-1, -10], tone: '#ffae5c' },
  { id: '09', title: '', at: [14, -15], tone: '#ffb26a' },
  { id: '11', title: 'אלף סוכנים, שמונה ימים', at: [20.5, -30], tone: '#ffc884' },
  { id: '11p', title: 'והקצב רק גובר', at: [10, -43], tone: '#ffc27c', level: 5.2, strip: [[.34, -.9], [-.92, -4.75], .55] },
  { id: '11c', title: 'וזה כבר קרה', at: [-5, -47], tone: '#ffb870' },
  { id: 'lookout', title: 'מבט לאחור', at: [-21, -54], tone: '#ffc88c', reserve: true }
];
const MORE = [
  { id: 'pen', title: '', at: [5, 42], tone: '#ffc88a' },
  { id: 'pulse', title: '', at: [-9, 37], tone: '#ffbe78' },
  { id: 'double', title: '', at: [-3, 73], face: -96, from: 'gate', leave: 12, tone: '#ffcf96' },
  { id: 'step-inside', title: '', at: [38, 66], face: 106, from: '07v', tone: '#ffc27a' },
  { id: 'margin', title: '', at: [47, 52], face: 106, from: '07b', tone: '#ffcb90' },
  { id: 'pancreas', title: '', at: [44, 31], face: 106, from: '07x', tone: '#ffd0a0' },
  { id: 'coscientist', title: '', at: [43, 14], face: 81, from: '07e', via: [[30, 19.5]], tone: '#ffc480' },
  { id: 'venom', title: '', at: [27, 8], face: 55, from: '07e', tone: '#ffb862' },
  { id: 'shreds', title: '', at: [-5, 56], face: 155, from: 'pulse', tone: '#ffc078' },
  { id: 'skydive', title: '', at: [-31, 43], face: -152, from: '10b', tone: '#ffbc72' },
  { id: 'hall-film', title: '', at: [-46, 41], face: -152, from: '10c', tone: '#ffcf96' },
  { id: 'taxis', title: '', at: [-57, 18], face: -97, from: '10c', via: [[-46, 19]], tone: '#ffb468' },
  { id: 'brain-sentence', title: '', at: [-52, -1], face: -81, from: '07h', via: [[-42, -3]], tone: '#ffc890' },
  { id: 'flat-bed', title: '', at: [-37, -51], face: -117, from: 'lookout', leave: -4, tone: '#ffc88c' }
];
const LOOPS = [{ stops: ['pen', 'pulse'], from: '07e', leave: 9.5, to: '10a', back: -9 }];
const N_MAIN = STATIONS.length, N_ST = N_MAIN + MORE.length, N_WAY = 1 + LOOPS.length + MORE.filter(m => m.from).length;
const GATE = [9, 88];
const EYE = 1.62;
function makeLayout(THREE) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const pts = [V(10, 0, 99), V(9, 0, 88), V(13, 0, 75)];
  STATIONS.forEach((s, i) => {
    pts.push(V(s.at[0], 0, s.at[1]));
    const n = STATIONS[i + 1];
    if (n) pts.push(V(lerp(s.at[0], n.at[0], .34), 0, lerp(s.at[1], n.at[1], .34)));
  });
  pts.push(V(-29, 0, -60));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  curve.arcLengthDivisions = 1500;
  const length = curve.getLength(), STEP = .5, n = Math.ceil(length / STEP) + 1;
  const P = []; for (let i = 0; i < n; i++) P.push(curve.getPointAt(Math.min(1, i * STEP / length)));
  const nearestU = (x, z) => { let b = 0, bd = 1e9; P.forEach((p, i) => { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; b = i; } }); return b * STEP; };
  const gauss = (x, z, cx, cz, s) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * s * s));
  const lakeE = (x, z) => { const a = (x + 7) / 24, b = (z + 9) / 26; return Math.sqrt(a * a + b * b) + (fbm(x * .06 + 4, z * .06, 3) - .5) * .5; };
  function base(x, z) {
    const s = lakeE(x, z) - 1;
    let h = s < 0 ? Math.max(-2, s * 5) : 1.3 * (1 - Math.exp(-s * 2.6));
    h += (fbm(x * .045 + 30, z * .045 + 7, 4) - .5) * 3.4 * sm(.1, .9, s);
    const r = Math.hypot(x + 2, z - 5);
    h += Math.pow(Math.max(0, r - 52) / 40, 1.5) * 5 * (.55 + fbm(x * .02, z * .02, 3));
    h += 9.5 * gauss(x, z, 9, 97, 15) + 6 * gauss(x, z, -26, -58, 12);
    return h;
  }
  const raw = P.map(p => Math.max(.42, base(p.x, p.z)));
  P.forEach((p, i) => { let s = 0, w = 0; for (let k = -10; k <= 10; k++) { const j = clamp(i + k, 0, n - 1), g = Math.exp(-k * k / 40); s += raw[j] * g; w += g; } p.y = s / w; });
  const flat = STATIONS.map(s => nearestU(s.at[0], s.at[1])); { const y0 = P.map(p => p.y), sum = y0.map(() => 0), w = y0.map(() => 0); flat.forEach(u => { const i0 = Math.round(u / STEP), c = y0[clamp(i0 + 4, 0, n - 1)]; for (let i = i0 - 10; i <= i0 + 24; i++) { if (i < 0 || i >= n) continue; const k = sm(-10, -3, i - i0) * (1 - sm(12, 24, i - i0)); sum[i] += c * k; w[i] += k; } }); P.forEach((p, i) => { const k = Math.min(1, w[i]); if (w[i] > 0) p.y = lerp(y0[i], sum[i] / w[i], k); }); }
  const at = u => { const f = clamp(u / STEP, 0, n - 1.001), i = Math.floor(f); return P[i].clone().lerp(P[i + 1], f - i); };
  const G = 260, O = -130, dist = new Float32Array(G * G).fill(99), py = new Float32Array(G * G), pu = new Float32Array(G * G);
  const last = nearestU(STATIONS[N_MAIN - 1].at[0], STATIONS[N_MAIN - 1].at[1]) + 5.5;
  P.forEach((p, i) => {
    if (i * STEP > last) return;
    const ci = Math.round(p.x - O), cj = Math.round(p.z - O);
    for (let j = cj - 10; j <= cj + 10; j++) for (let k = ci - 10; k <= ci + 10; k++) {
      if (j < 0 || k < 0 || j >= G || k >= G) continue;
      const d = Math.hypot(k + O - p.x, j + O - p.z), q = j * G + k;
      if (d < dist[q]) { dist[q] = d; py[q] = p.y; pu[q] = i * STEP; }
    }
  });
  const grid = (a, x, z) => { const fx = clamp(x - O, 0, G - 1.01), fz = clamp(z - O, 0, G - 1.01), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, q = j * G + i; return lerp(lerp(a[q], a[q + 1], u), lerp(a[q + G], a[q + G + 1], u), v); };
  const bearing = (a, b) => Math.atan2(b.x - a.x, -(b.z - a.z));
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const off = (o, az, d) => V(o.x + Math.sin(az) * d, 0, o.z - Math.cos(az) * d);
  const discs = [];
  const stations = STATIONS.map((s, i) => {
    const u = nearestU(s.at[0], s.at[1]), o = at(u);
    const nx = STATIONS[i + 1] ? V(STATIONS[i + 1].at[0], 0, STATIONS[i + 1].at[1]) : V(-31, 0, -61);
    let right = -9; const ref = bearing(o, nx);
    for (let d = 2.5; d < 7.5; d += .5) right = Math.max(right, wrap(bearing(o, at(u + d)) - ref));
    const objAz = ref + right + Math.asin(1.5 / 4.9);
    const view = objAz + .14, sheetAz = objAz + .345;
    const obj = off(o, objAz, 5.6), sh = off(o, sheetAz, 5.9);
    discs.push({ x: (obj.x * .4 + sh.x * .6), z: (obj.z * .4 + sh.z * .6), y: (at(u + 3).y + at(u + 6).y) / 2, a: s.level || 2.8, b: (s.level || 2.8) + 3.2 });
    return { i, id: s.id, title: s.title, reserve: !!s.reserve, u, o, view, objAz, sheetAz, obj, sh, nextOff: wrap(ref - view) * 180 / Math.PI, tone: s.tone };
  });
  const ways = [], xdiscs = [], more = [], wdist = new Float32Array(G * G).fill(99), wy = new Float32Array(G * G), wid = new Uint8Array(G * G);
  const home = id => id === 'gate' ? { u: nearestU(GATE[0], GATE[1]), way: 0 } : { u: (stations.find(s => s.id === id) || more.find(s => s.id === id)).u, way: (more.find(s => s.id === id) || { way: 0 }).way };
  const onWay = (w, u) => w ? ways[w - 1].at(u) : at(u);
  function lay(from, leave, stops, to, back) {
    const a = home(from), index = ways.length + 1, u0 = Math.max(0, a.u + (leave || 0)), s = onWay(a.way, u0), q = [s], b = to && home(to), e = b && at(b.u + back);
    stops.forEach((m, i) => { (m.via || []).forEach(v => q.push(V(v[0], 0, v[1]))); const p = V(m.at[0], 0, m.at[1]), n = stops[i + 1] ? V(stops[i + 1].at[0], 0, stops[i + 1].at[1]) : e; q.push(p); if (n) q.push(p.clone().lerp(n, .34).setY(0)); else { const d = p.clone().sub(q[q.length - 2]).setY(0).normalize(), f = V(Math.sin(m.face * Math.PI / 180), 0, -Math.cos(m.face * Math.PI / 180)); q.push(p.clone().addScaledVector(d.add(f).normalize(), 2.4)); } });
    if (e) q.push(e);
    const c = new THREE.CatmullRomCurve3(q.map(p => V(p.x, 0, p.z)), false, 'centripetal'); c.arcLengthDivisions = 600;
    const len = c.getLength(), m = Math.ceil(len / STEP) + 1, W = []; for (let i = 0; i < m; i++) W.push(c.getPointAt(Math.min(1, i * STEP / len)));
    const r = W.map(p => Math.max(.42, base(p.x, p.z))), y = W.map((_, i) => { let t = 0, w = 0; for (let k = -10; k <= 10; k++) { const j = clamp(i + k, 0, m - 1), g = Math.exp(-k * k / 40); t += r[j] * g; w += g; } return t / w; });
    const near = p => { let b = 0, bd = 1e9; W.forEach((o, i) => { const d = (o.x - p[0]) ** 2 + (o.z - p[1]) ** 2; if (d < bd) { bd = d; b = i; } }); return b; }, idx = stops.map(o => near(o.at));
    const y1 = y.map((v, i) => { let t = 0, w = 0; idx.forEach(i0 => { const k = sm(-14, -5, i - i0) * (1 - sm(12, 24, i - i0)); t += y[clamp(i0 + 2, 0, m - 1)] * k; w += k; }); return w > 0 ? lerp(v, t / w, Math.min(1, w)) : v; });
    W.forEach((p, i) => { p.y = lerp(s.y, y1[i], sm(1, 13, i)); if (e) p.y = lerp(e.y, p.y, sm(1, 13, m - 1 - i)); });
    const way = { index, id: stops.map(o => o.id).join('+'), P: W, length: len, from: { way: a.way, u: u0 }, to: e && { way: 0, u: b.u + back }, stops: stops.map(o => o.id), at: u => { const f = clamp(u / STEP, 0, m - 1.001), i = Math.floor(f); return W[i].clone().lerp(W[i + 1], f - i); } };
    ways.push(way);
    W.forEach(p => { const ci = Math.round(p.x - O), cj = Math.round(p.z - O); for (let j = cj - 10; j <= cj + 10; j++) for (let k = ci - 10; k <= ci + 10; k++) { if (j < 0 || k < 0 || j >= G || k >= G) continue; const d = Math.hypot(k + O - p.x, j + O - p.z), g = j * G + k; if (d < wdist[g]) { wdist[g] = d; wy[g] = p.y; wid[g] = index; } } });
    stops.forEach((m1, i) => {
      const u = idx[i] * STEP, o = way.at(u); let objAz;
      if (m1.face !== undefined) objAz = m1.face * Math.PI / 180 - .14;
      else { const n = stops[i + 1] ? V(stops[i + 1].at[0], 0, stops[i + 1].at[1]) : V(e.x, 0, e.z), ref = bearing(o, n); let right = -9; for (let d = 2.5; d < 7.5; d += .5) right = Math.max(right, wrap(bearing(o, way.at(u + d)) - ref)); objAz = ref + right + Math.asin(1.5 / 4.9); }
      const sheetAz = objAz + .345, obj = off(o, objAz, 5.6), sh = off(o, sheetAz, 5.9);
      xdiscs.push({ x: obj.x * .4 + sh.x * .6, z: obj.z * .4 + sh.z * .6, y: o.y, a: 2.8, b: 6 });
      more.push({ i: N_MAIN + MORE.indexOf(m1), id: m1.id, title: m1.title, reserve: false, row: 2, way: index, u, o, view: objAz + .14, objAz, sheetAz, obj, sh, nextOff: 0, tone: m1.tone });
    });
  }
  LOOPS.forEach(l => lay(l.from, l.leave, l.stops.map(id => MORE.find(m => m.id === id)), l.to, l.back));
  MORE.filter(m => m.from).forEach(m => lay(m.from, m.leave, [m]));
  more.sort((a, b) => a.i - b.i);
  function height(x, z, first) {
    let h = base(x, z);
    if (!first) {
      const e = grid(wdist, x, z);
      if (e < 9) h = lerp(grid(wy, x, z), h, sm(1.7, 5.4, e));
      for (const c of xdiscs) { const q = Math.hypot(x - c.x, z - c.z); if (q < c.b) h = lerp(c.y - .02, h, Math.max(sm(c.a, c.b, q), 1 - sm(1.3, 3.4, e))); }
    }
    const d = grid(dist, x, z);
    if (d < 9) h = lerp(grid(py, x, z), h, sm(1.7, 5.4, d));
    for (const c of discs) { const q = Math.hypot(x - c.x, z - c.z); if (q < c.b) h = lerp(c.y - .02, h, Math.max(sm(c.a, c.b, q), 1 - sm(1.3, 3.4, d))); }
    return h;
  }
  return { P, STEP, last, length, at, height, base, lakeE, grid, dist, pu, G, O, stations: [...stations, ...more], discs, nearestU, ways, wdist, wid, onWay };
}
const GL_COMMON = `
uniform float uT; uniform vec3 uLP[${N_L}]; uniform vec3 uLC[${N_L}];
uniform sampler2D uNoise, uMap, uAO; uniform float uProg, uLen, uRun, uWay[${N_WAY}]; uniform vec4 uDim;   // uDim: curtains, the light of the path, sky, stars
vec3 stationLight(vec3 p, vec3 n, float wrap){
  vec3 s=vec3(0.);
  for(int i=0;i<${N_L};i++){ vec3 d=uLP[i]-p; float d2=dot(d,d); if(d2>420.) continue;
    float a=1./(1.+d2*.32); a*=1.-smoothstep(120.,420.,d2); a+=.085*exp(-d2*.0085);
    s+=uLC[i]*a*max((dot(n,d)/sqrt(d2+.001)+wrap)/(1.+wrap),0.); }
  return s; }
vec3 nightLight(vec3 n){
  return uDim.z*(mix(vec3(.014,.020,.036),vec3(.050,.088,.180),n.y*.5+.5)+vec3(.095,.140,.235)*max(dot(n,normalize(vec3(.45,.75,-.35))),0.)); }
vec4 pathAt(vec3 p){ return texture2D(uMap,(p.xz+130.5)/260.); }
vec3 pathLight(vec4 m){ float lit=smoothstep(uProg+1.,uProg-3.,m.g*uLen); return vec3(1.,.56,.22)*.55*uDim.y*max(m.r*m.r*lit,m.b*m.b*uWay[int(m.a*16.+.5)]); }
vec3 horizonCol(vec3 d){
  float az=max(dot(normalize(d.xz+1e-5),normalize(vec2(-.42,-1.))),0.);
  return uDim.z*(vec3(.026,.058,.118)+vec3(.100,.046,.016)*pow(az,9.)+vec3(.010,.018,.026)*pow(1.-abs(d.x),2.)); }
vec3 air(vec3 c, vec3 p){ vec3 v=p-cameraPosition; float d=length(v);
  float f=1.-exp(-pow(d*.0037,1.6)); float low=exp(-max(p.y,0.)*.16); f=clamp(f*(.80+.25*low),0.,1.);
  return mix(c,horizonCol(v/d)*.92,f); }
`;
const GL_END = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
const GL_N3 = `
float h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float f3(vec3 p){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*n3(p); p=p*2.03+vec3(3.1,1.7,5.3); a*=.5; } return s; }
`;
function Press(THREE) {
  const pos = [], nor = [], col = [], dat = [], spi = [], idx = [];
  const M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3(), c = new THREE.Color();
  const api = {
    frame: new THREE.Matrix4(), st: 0,
    add(g, m, color, o = {}) {
      M.multiplyMatrices(api.frame, m); N.getNormalMatrix(M);
      const p = g.attributes.position, q = g.attributes.normal, b = pos.length / 3, uv = g.attributes.uv; c.set(color);
      let sx = 0, sz = 0; if (o.spin) { v.set(...(o.pivot || [0, 0, 0])).applyMatrix4(api.frame); sx = v.x; sz = v.z; }
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(M); pos.push(v.x, v.y, v.z);
        v.fromBufferAttribute(q, i).applyMatrix3(N).normalize(); nor.push(v.x, v.y, v.z);
        const j = o.jit ? 1 + (hash(b + i, 7) - .5) * o.jit : 1; col.push(c.r * j, c.g * j, c.b * j);
        dat.push(o.glow || 0, o.st ?? api.st, o.flow ? .01 + uv.getX(i) * o.flow : 0, o.sway || 0); spi.push(sx, sz, o.spin || 0);
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(b + g.index.getX(i)); else for (let i = 0; i < p.count; i++) idx.push(b + i);
      return api;
    },
    build() {
      const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
      g.setAttribute('position', f(pos, 3)); g.setAttribute('normal', f(nor, 3)); g.setAttribute('color', f(col, 3));
      g.setAttribute('aData', f(dat, 4)); g.setAttribute('aSpin', f(spi, 3)); g.setIndex(idx); return g;
    }
  };
  api.stone = (w, h, d, x, y, z, color, o = {}) => {
    const g = new THREE.SphereGeometry(1, 10, 8), p = g.attributes.position, e = o.round || .42, f = a => Math.sign(a) * Math.pow(Math.abs(a), e), q = x * 7.3 + y * 3.1 + z;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = .86 + .28 * vnoise(a * 1.7 + q, b * 1.7 + c * 2.3 + q); p.setXYZ(i, f(a) * w / 2 * k, f(b) * h / 2 * k, f(c) * d / 2 * k); }
    g.computeVertexNormals(); return api.add(g, mat(x, y, z, o), color, o);
  };
  const E = new THREE.Euler(), Q = new THREE.Quaternion();
  const mat = (x, y, z, o = {}) => { E.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E).clone(), new THREE.Vector3(o.sx || 1, o.sy || 1, o.sz || 1)); };
  api.box = (w, h, d, x, y, z, color, o = {}) => {
    const b = Math.min(o.bevel ?? .008, w * .3, h * .3, d * .3), s = new THREE.Shape(), a = w / 2 - b, e = h / 2 - b;
    s.moveTo(-a, -e); s.lineTo(a, -e); s.lineTo(a, e); s.lineTo(-a, e); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 1, steps: 1 }); g.translate(0, 0, -(d - 2 * b) / 2);
    return api.add(g, mat(x, y, z, o), color, o);
  };
  api.cyl = (r0, r1, h, x, y, z, color, o = {}) => api.add(new THREE.CylinderGeometry(r0, r1, h, o.seg || 14), mat(x, y, z, o), color, o);
  api.sph = (r, x, y, z, color, o = {}) => api.add(new THREE.SphereGeometry(r, o.seg || 16, (o.seg || 16) * .7 | 0), mat(x, y, z, o), color, o);
  api.tor = (r, t, x, y, z, color, o = {}) => api.add(new THREE.TorusGeometry(r, t, o.ts || 6, o.seg || 40, o.arc || TAU), mat(x, y, z, o), color, o);
  api.lathe = (p, x, y, z, color, o = {}) => api.add(new THREE.LatheGeometry(p.map(a => new THREE.Vector2(...a)), o.seg || 28), mat(x, y, z, o), color, o);
  api.tube = (p, r, color, o = {}) => api.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(a => new THREE.Vector3(...a))), o.seg || 24, r, o.ts || 5), mat(0, 0, 0), color, o);
  api.mat = mat;
  return api;
}
const WOOD = '#5a4330', DARK = '#2a211b', BRASS = '#a08249', PAPER = '#e9dcc2', INK = '#1d1a18', STEEL = '#59616b', STONE = '#8b8375';
function table(b, w, d, h, color = WOOD) {
  b.box(w, .045, d, 0, h - .022, 0, color, { bevel: .012 });
  b.box(w - .16, .07, d - .16, 0, h - .08, 0, color);
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.cyl(.026, .017, h - .05, x * (w / 2 - .08), (h - .05) / 2, z * (d / 2 - .08), color, { seg: 8, rz: x * .05, rx: -z * .05 });
}
function lamp(b, x, y, z, s = 1) {
  b.cyl(.075 * s, .085 * s, .03 * s, x, y + .015 * s, z, BRASS); b.cyl(.05 * s, .06 * s, .16 * s, x, y + .115 * s, z, '#ffc07c', { glow: 1.05, seg: 24 });
  b.lathe([[.07 * s, 0], [.06 * s, .02 * s], [.03 * s, .05 * s], [.012 * s, .06 * s]], x, y + .2 * s, z, BRASS, { seg: 24 });
  for (let i = 0; i < 4; i++) b.cyl(.004 * s, .004 * s, .18 * s, x + Math.cos(i * TAU / 4) * .064 * s, y + .115 * s, z + Math.sin(i * TAU / 4) * .064 * s, DARK, { seg: 4 });
  b.tor(.07 * s, .004 * s, x, y + .25 * s, z, DARK, { seg: 16, ts: 4 });
}
const PROPS = {
  '07v'(b) {
    for (const s of [-1, 1]) {
      const x = s * .5, z = s * .12, ry = -s * .22, W = .84, H = 1.62, y = .22 + H / 2;
      const put = (w, h, d, dx, dy, dz, c, o = {}) => b.box(w, h, d, x + Math.cos(ry) * dx + Math.sin(ry) * dz, y + dy, z - Math.sin(ry) * dx + Math.cos(ry) * dz, c, { ry, ...o });
      put(W, .07, .1, 0, H / 2, 0, WOOD); put(W + .1, .05, .18, 0, -H / 2, .02, WOOD);
      put(.065, H, .1, -W / 2 + .03, 0, 0, WOOD); put(.065, H, .1, W / 2 - .03, 0, 0, WOOD);
      put(.03, H, .05, 0, 0, 0, WOOD); put(W, .03, .05, 0, .22, 0, WOOD);
      put(W - .1, H - .08, .008, 0, 0, -.02, s < 0 ? '#ffb765' : '#7fb8c9', { glow: s < 0 ? .36 : .30 });
      put(.05, .22, .05, -W / 2 + .05, -H / 2 - .12, 0, WOOD); put(.05, .22, .05, W / 2 - .05, -H / 2 - .12, 0, WOOD);
      if (s < 0) { put(.006, .34, .006, .2, .6, -.008, '#3a2412'); b.cyl(.02, .1, .1, x + Math.cos(ry) * .2, y + .4, z - Math.sin(ry) * .2 - .005, '#4a2c14', { seg: 14, sz: .2 }); put(W - .12, .035, .006, 0, -.36, -.008, '#3a2412'); put(.03, .34, .006, -.26, -.54, -.008, '#3a2412'); put(.03, .34, .006, .28, -.54, -.008, '#3a2412'); put(.07, .1, .006, -.18, -.29, -.008, '#4a2c14'); put(.1, .06, .006, .14, -.31, -.008, '#4a2c14'); }
      else { b.cyl(.085, .085, .006, x + Math.cos(ry) * .18, y + .46, z - Math.sin(ry) * .18 - .008, '#f3f0d8', { rx: Math.PI / 2, ry, seg: 26, glow: .8 }); for (const [n0, a, c, dz] of [[0, .62, '#3f7480', -.010], [3, .40, '#1f4650', -.007]]) for (let i = 0; i < 64; i++) { const q = i / 2.9, h = a + .17 * Math.sin(q * .42 + n0) + .05 * Math.sin(q * 1.1 + n0); put(.0124, h, .004, -.37 + i * .0119, -H / 2 + .04 + h / 2, dz, c, { glow: .12, bevel: .0005 }); } }
    }
  },
  '07b'(b) {
    for (const x of [-.55, .55]) { b.box(.07, .42, .4, x, .21, 0, DARK); }
    for (let i = 0; i < 4; i++) b.box(1.4, .035, .1, 0, .44, -.17 + i * .115, WOOD);
    for (let i = 0; i < 9; i++) b.box(.42, .022, .3, -.28 + .012 * Math.sin(i * 3), .47 + i * .024, .01 * Math.cos(i * 5), i % 3 ? PAPER : '#d6c7aa', { ry: .06 * Math.sin(i * 7), bevel: .004 });
    b.box(.4, .004, .27, -.28, .685, .0, '#f5ead2', { ry: .06, glow: .10 });
    for (let k = 0; k < 6; k++) b.box(k ? .15 : .34, k ? .004 : .004, k ? .012 : .05, -.28 + (k ? (k % 2 ? -.09 : .09) : 0), .689, k ? -.03 + (k >> 1) * .05 : -.09, INK, { bevel: .001 });
    b.tor(.215, .004, -.28, .575, 0, '#8a6a3c', { seg: 4, ry: Math.PI / 2, sx: .72, sy: .55, rz: .78 });
    lamp(b, .38, .46, 0, 1.25);
  },
  '07x'(b) {
    table(b, 1.05, .58, .74); b.box(.42, .045, .4, .1, .45, -.62, WOOD); b.box(.42, .34, .03, .1, .82, -.8, WOOD, { rx: -.1 });
    for (const x of [-.08, .28]) for (const z of [-.45, -.78]) b.cyl(.014, .014, .45, x, .225, z, DARK, { seg: 6 });
    for (let i = 0; i < 3; i++) b.box(.24, .004, .33, -.14 + i * .012, .744 + i * .004, .02, PAPER, { ry: .12 - i * .07, bevel: .001, glow: i == 2 ? .12 : 0 });
    for (let i = 0; i < 9; i++) b.box(.15 - (i % 3) * .02, .002, .006, -.12, .757, -.1 + i * .028, INK, { ry: -.02, bevel: .0005 });
    b.cyl(.005, .005, .17, .06, .755, .1, '#c98a2e', { rz: Math.PI / 2, ry: .6, seg: 6 });
    b.tube([[.2, .756, -.16], [.16, .756, 0], [.24, .756, .14], [.36, .756, .16], [.44, .756, .04], [.38, .756, -.12], [.26, .756, -.1], [.27, .757, .04]], .007, INK, { seg: 40, ts: 6 });
    b.cyl(.028, .028, .012, .27, .762, .05, STEEL); lamp(b, .42, .74, -.2, 1.1);
  },
  '07e'(b) {
    b.cyl(.2, .24, .05, 0, .025, 0, DARK); b.tube([[0, .03, 0], [0, .9, 0], [0, 1.5, 0], [0, 1.72, 0]], .017, BRASS, { ts: 8 });
    b.tube([[-.42, 1.6, 0], [-.2, 1.73, 0], [0, 1.76, 0], [.2, 1.73, 0], [.42, 1.6, 0]], .013, BRASS, { ts: 8 });
    for (const s of [-1, 1]) {
      const o = { spin: s * .45, pivot: [s * .42, 0, 0] };
      b.box(.05, .3, .006, s * .42 - .035, 1.45, 0, '#23406e', { rz: -.2, ...o }); b.box(.05, .3, .006, s * .42 + .035, 1.45, 0, '#23406e', { rz: .2, ...o });
      b.cyl(.155, .155, .02, s * .42, 1.17, 0, '#e0a63e', { rx: Math.PI / 2, seg: 40, glow: .16, ...o }); b.tor(.15, .011, s * .42, 1.17, 0, '#f0c062', { ...o, glow: .2 });
      b.sph(.06, s * .42, 1.185, .006, '#f3c875', { sz: .3, glow: .18, ...o }); b.sph(.06, s * .42, 1.185, -.006, '#f3c875', { sz: .3, glow: .18, ...o });
    }
    lamp(b, .34, 0, .3, 1.3);
  },
  '10a'(b) {
    b.cyl(.34, .34, .03, 0, .73, 0, '#cdbfa6', { seg: 36 }); b.cyl(.02, .02, .7, 0, .37, 0, DARK); b.cyl(.2, .23, .025, 0, .012, 0, DARK, { seg: 24 });
    b.box(.105, .2, .012, -.02, .86, .03, '#15171b', { rx: -.24 }); b.box(.094, .185, .004, -.02, .861, .0375, '#ffe2b4', { rx: -.24, glow: 1.9 });
    b.box(.07, .024, .004, -.02, .885, .036, '#3c7f74', { rx: -.24, glow: 1.2 }); b.box(.055, .022, .004, -.02, .815, .052, '#c4672e', { rx: -.24, glow: 1.2 });
    b.box(.08, .05, .03, -.02, .77, .0, WOOD);
    for (const [x, z] of [[-.2, .06], [.17, -.1]]) { b.lathe([[.0, 0], [.028, 0], [.04, .03], [.043, .07], [.038, .07], [.034, .02], [0, .012]], x, .75, z, '#e8dcc8'); b.cyl(.065, .05, .01, x, .75, z, '#e8dcc8'); }
    b.box(.4, .03, .38, .62, .45, -.2, WOOD, { ry: -.5 }); b.box(.03, .42, .36, .8, .7, -.1, WOOD, { ry: -.5, rz: -.1 }); for (const a of [0, 1, 2, 3]) b.cyl(.012, .012, .45, .62 + Math.cos(a * TAU / 4 + .3) * .2, .225, -.2 + Math.sin(a * TAU / 4 + .3) * .2, DARK, { seg: 6 });
  },
  '10b'(b) {
    table(b, .95, .6, .74, '#7a5334');
    b.box(.3, .004, .21, -.22, .744, .08, '#d2bf9c', { ry: .25, bevel: .001 }); b.box(.3, .003, .11, -.255, .79, -.05, '#d2bf9c', { ry: .25, rx: 1.0, bevel: .001 });
    b.box(.21, .003, .3, .1, .85, .02, '#fff2d8', { ry: -.12, rx: .82, bevel: .001, glow: .5 });
    for (let i = 0; i < 8; i++) b.box(.15 - (i % 3) * .025, .002, .006, .1, .945 - i * .0235, -.062 + i * .0225, INK, { ry: -.12, rx: .82, bevel: .0005 });
    b.cyl(.02, .02, .004, .16, .775, .11, '#9c2f24', { rx: .82, ry: -.12 });
    b.tor(.026, .003, .3, .752, .17, BRASS, { rx: Math.PI / 2, seg: 18, ts: 4 }); b.tor(.026, .003, .36, .752, .155, BRASS, { rx: Math.PI / 2, seg: 18, ts: 4 });
    lamp(b, -.33, .74, -.2, 1.25);
    b.box(.42, .04, .4, -.1, .45, -.62, WOOD); b.box(.42, .4, .03, -.1, .85, -.8, WOOD, { rx: -.1 }); for (const x of [-.27, .07]) for (const z of [-.46, -.78]) b.cyl(.014, .014, .45, x, .225, z, DARK, { seg: 6 });
  },
  '10c'(b) {
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5; b.tube([[0, 1.22, 0], [Math.cos(a) * .2, .65, Math.sin(a) * .2], [Math.cos(a) * .4, 0, Math.sin(a) * .4]], .015, WOOD, { ts: 6 }); }
    b.cyl(.06, .06, .05, 0, 1.24, 0, BRASS); b.box(.3, .25, .2, 0, 1.39, 0, WOOD, { ry: -.35 }); b.box(.24, .2, .12, -.05, 1.39, .14, DARK, { ry: -.35 });
    b.cyl(.075, .085, .1, -.085, 1.39, .24, BRASS, { rx: Math.PI / 2, ry: -.35, seg: 28 }); b.sph(.062, -.1, 1.39, .285, '#ffd79a', { ry: -.35, sz: .4, glow: 1.6 }); b.tor(.066, .008, -.1, 1.39, .292, BRASS, { ry: -.35 });
    b.tube([[.55, 0, .12], [.36, .65, .05], [.17, 1.3, -.02]], .011, '#efe9dc', { glow: .1 }); b.tube([[.55, 0, .12], [.515, .12, .108]], .0125, '#b4382c', { seg: 4 });
  },
  '07g'(b) {
    b.box(.46, .05, .44, .3, .46, -.12, WOOD); b.box(.46, .1, .03, .3, .92, -.33, WOOD, { rx: -.1 }); b.box(.46, .08, .03, .3, .74, -.315, WOOD, { rx: -.1 });
    for (const x of [.1, .5]) { b.cyl(.017, .013, .46, x, .23, .07, WOOD, { seg: 8 }); b.cyl(.017, .015, .98, x, .49, -.32, WOOD, { seg: 8, rx: -.05 }); }
    b.cyl(.13, .15, .025, -.36, .0125, .2, DARK, { seg: 24 }); b.cyl(.009, .009, 1.3, -.36, .65, .2, STEEL); b.sph(.05, -.36, 1.37, .2, '#a9a294', { sy: 1.35 }); b.tor(.05, .006, -.36, 1.36, .2, BRASS, { rx: Math.PI / 2 }); b.cyl(.02, .014, .1, -.36, 1.28, .2, DARK);
    const r = rng(4); for (let i = 0; i < 26; i++) { const a = r() * TAU, q = .06 + r() * .13, h = 1.42 + r() * .5; b.tube([[.3 + Math.cos(a) * q, 1.28 + Math.sin(a) * q * .8, -.16 + (r() - .5) * .16], [.12, h, -.05 + r() * .1], [-.16, h - .06 * r(), .1], [-.36, 1.40, .2]], .0022, '#ffc67c', { glow: 1.5, flow: 1 + r(), seg: 18, ts: 3 }); }
  },
  '07h'(b) {
    table(b, .52, .52, .63);
    b.cyl(.17, .18, .03, 0, .645, 0, DARK, { seg: 32 }); b.cyl(.032, .032, .009, 0, .84, 0, '#d9c39a', { seg: 28, glow: .7, rx: .5 }); b.cyl(.018, .018, .011, 0, .841, .001, '#2f6d74', { seg: 20, glow: .9, rx: .5 });
    const r = rng(9); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, q = .09 + r() * .05; b.tube([[Math.cos(a) * .026, .835, Math.sin(a) * .026], [Math.cos(a) * q * .7, .79 - r() * .03, Math.sin(a) * q * .7], [Math.cos(a) * q, .66, Math.sin(a) * q]], .0011, '#ffcf8e', { glow: 1.5, flow: 1 + r(), seg: 10, ts: 3 }); }
    for (let i = 0; i < 3; i++) b.tor(.152, .0016, 0, .68 + i * .1, 0, '#cfe3e8', { rx: Math.PI / 2, glow: .25, ts: 3 }); for (let i = 0; i < 3; i++) b.tor(.152, .0016, 0, .88, 0, '#cfe3e8', { ry: i * 1.05 + .3, arc: Math.PI, glow: .28, ts: 3 }); b.sph(.012, 0, 1.045, 0, BRASS);
  },
  '08'(b) {
    const o = { spin: .16, pivot: [0, 0, 0] };
    b.cyl(.2, .26, .04, 0, .02, 0, DARK, { seg: 24 }); b.lathe([[.03, 0], [.05, .1], [.025, .25], [.022, .5], [.05, .62], [.02, .68]], 0, .03, 0, WOOD);
    b.sph(.4, 0, 1.17, 0, '#1f4a56', { seg: 40, glow: .10, ...o }); b.tor(.445, .012, 0, 1.17, 0, BRASS, { ts: 8, seg: 60 }); b.cyl(.011, .011, .95, 0, 1.17, 0, BRASS);
    const r = rng(21);
    for (let i = 0; i < 620; i++) { const la = Math.asin(r() * 1.8 - .9), lo = r() * TAU, q = vnoise(lo * 1.6 + 3, la * 2.4 + 8) + .35 * vnoise(lo * 4, la * 5 + 3); if (q < .74) continue; const x = Math.cos(la) * Math.cos(lo), y = Math.sin(la), z = Math.cos(la) * Math.sin(lo); b.sph(.031, x * .381, 1.17 + y * .381, z * .381, '#a88450', { seg: 5, glow: .08, ...o }); }
    for (let i = 0; i < 13; i++) { const a = r() * TAU, c = a + 1 + r() * 1.8, p = r() * 1.2 - .5, q = r() * 1.2 - .5, S = (l, t, k) => [Math.cos(t) * Math.cos(l) * k, 1.17 + Math.sin(t) * k, Math.cos(t) * Math.sin(l) * k]; b.tube([S(a, p, .4), S(lerp(a, c, .3), lerp(p, q, .3), .5), S(lerp(a, c, .7), lerp(p, q, .7), .5), S(c, q, .4)], .003, '#ffc98a', { glow: 1.6, flow: 1 + r(), seg: 20, ts: 3, ...o }); }
  },
  '10s'(b) {
    table(b, .62, .52, .62); b.box(.46, .15, .42, 0, .695, 0, '#7b4b2a', { bevel: .015 });
    const o = { spin: 2.2, pivot: [0, 0, .02] }; b.cyl(.185, .185, .008, 0, .782, .02, '#141210', { seg: 44, ...o }); for (const q of [.09, .115, .14, .165]) b.tor(q, .0012, 0, .787, .02, '#4a443c', { rx: Math.PI / 2, ts: 3, ...o }); b.cyl(.055, .055, .01, 0, .783, .02, '#c4672e', { seg: 28, glow: .2, ...o }); b.box(.05, .003, .008, .028, .789, .02, PAPER, o);
    b.tube([[.2, .77, -.17], [.21, .9, -.18], [.19, .93, -.1], [.1, .82, .05]], .012, BRASS);
    b.tube([[.2, .8, -.18], [.22, 1.0, -.22], [.12, 1.15, -.22], [-.02, 1.2, -.1]], .022, BRASS, { ts: 9 });
    const pr = []; for (let i = 0; i <= 14; i++) { const k = i / 14; pr.push([.022 + .30 * Math.pow(k, 2.6), k * .52]); }
    b.lathe(pr, -.02, 1.2, -.12, '#cf9746', { rx: .95, ry: -.35, seg: 36, glow: .05 }); b.lathe(pr.map(p => [p[0] - .006, p[1]]).reverse(), -.02, 1.2, -.12, '#e6b468', { rx: .95, ry: -.35, seg: 36, glow: .22 });
  },
  '09'(b) {
    table(b, .55, .46, .62); b.box(.46, .16, .37, 0, .5, 0, WOOD); b.sph(.014, 0, .5, .195, BRASS);
    b.lathe([[0, 0], [.13, 0], [.125, .04], [.07, .1], [.045, .115], [0, .115]], .06, .62, .04, '#1c1b1d', { seg: 28 }); b.cyl(.056, .056, .012, .06, .69, .115, PAPER, { rx: 1.05, seg: 28, glow: .4 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.cyl(.0085, .0085, .006, .06 + Math.cos(a) * .04, .697 + Math.sin(a) * .036, .121 - Math.sin(a) * .02, INK, { rx: 1.05, seg: 8 }); }
    b.tube([[-.05, .765, .03], [-.02, .79, .03], [.06, .797, .03], [.14, .79, .03], [.17, .765, .03]], .017, '#1c1b1d', { ts: 9 }); b.sph(.033, -.055, .757, .03, '#1c1b1d'); b.sph(.033, .175, .757, .03, '#1c1b1d');
    b.cyl(.05, .06, .02, -.17, .63, -.09, BRASS); b.cyl(.008, .008, .26, -.17, .76, -.09, BRASS); b.cyl(.065, .13, .17, -.17, .95, -.09, '#ffd7a2', { seg: 28, glow: 1.7 });
  },
  '11'(b) {
    b.box(.7, .03, .5, 0, .05, 0, WOOD); for (const s of [-1, 1]) { b.box(.7, .2, .025, 0, .15, s * .24, WOOD); b.box(.025, .2, .5, s * .34, .15, 0, WOOD); } b.box(.12, .02, .03, 0, .17, .27, BRASS); b.box(.6, .004, .42, 0, .07, 0, '#ffce8a', { glow: .55 });
  },
  '11p'(b) {
    for (let i = 0; i < 8; i++) { const h = .0145 * 2 ** i, x = .68 - i * .195, z = -.12 + .02 * i; b.cyl(.024, .024, h, x, h / 2, z, '#ffc988', { seg: 12, glow: .55 + i * .07 }); b.cyl(.026, .026, .012, x, h + .006, z, BRASS, { seg: 12 }); b.cyl(.05, .055, .02, x, .01, z, STONE, { seg: 10 }); }
  },
  '11c'(b) {
    table(b, .5, .5, .55); const y = .56; b.cyl(.235, .24, .03, 0, y + .015, 0, BRASS, { seg: 32 });
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; if (i > 3 && i < 8) continue; const c = Math.cos(a), s = Math.sin(a); b.tube([[c * .225, y + .03, s * .225], [c * .225, y + .38, s * .225], [c * .19, y + .53, s * .19], [0, y + .64, 0]], .0035, BRASS, { seg: 12, ts: 4 }); }
    for (let i = 4; i < 8; i++) { const a = i / 22 * TAU, c = Math.cos(a), s = Math.sin(a); b.tube([[c * .225, y + .38, s * .225], [c * .19, y + .53, s * .19], [0, y + .64, 0]], .0035, BRASS, { seg: 8, ts: 4 }); }
    b.tor(.225, .005, 0, y + .38, 0, BRASS, { rx: Math.PI / 2 }); b.tor(.225, .004, 0, y + .2, 0, BRASS, { rx: Math.PI / 2, arc: TAU * .8, rz: 0 }); b.tor(.04, .005, 0, y + .69, 0, BRASS, { seg: 18 });
    for (let i = 0; i < 5; i++) b.cyl(.0035, .0035, .34, -.12 - i * .035, y + .2, .25 + i * .04, BRASS, { seg: 4 }); b.box(.2, .008, .008, -.19, y + .37, .33, BRASS, { ry: -.85 }); b.box(.2, .008, .008, -.19, y + .035, .33, BRASS, { ry: -.85 });
    b.cyl(.006, .006, .24, 0, y + .3, 0, WOOD, { rz: Math.PI / 2, seg: 6 }); lamp(b, .19, 0, .32, 1.3);
  },
  'lookout'(b) {
    b.box(1.5, .11, .44, 0, .46, 0, STONE, { bevel: .03, jit: .12 }); for (const x of [-.52, .52]) b.box(.2, .42, .36, x, .2, 0, STONE, { bevel: .03, jit: .12 }); lamp(b, .95, 0, .1, 1.5);
  }
};
function create(THREE, opts = {}) {
  const quality = opts.quality || 1, api = { fast: false };
  const L = makeLayout(THREE), group = new THREE.Group(); group.name = 'wonders';
  const V = (x, y, z) => new THREE.Vector3(x, y, z), bin = new Set(), keep = x => (bin.add(x), x);
  let trails = null; const mesh = (g, m, name, order = 0) => { const o = new THREE.Mesh(keep(g), keep(m)); o.name = name; o.renderOrder = order; group.add(o); return o; };
  const noReflect = [];
  const NS = 256, nd = new Uint8Array(NS * NS * 4), tile = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const h = (a, b) => hash((a % p + p) % p + s, (b % p + p) % p + s * 3); return lerp(lerp(h(i, j), h(i + 1, j), f), lerp(h(i, j + 1), h(i + 1, j + 1), f), g); };
  for (let j = 0; j < NS; j++) for (let i = 0; i < NS; i++) for (let c = 0; c < 4; c++) { let a = .5, s = 0, p = [6, 11, 24, 48][c]; for (let o = 0; o < 4; o++) { s += a * tile(i / NS * p, j / NS * p, p, c * 31 + o * 7 + 1); a *= .5; p *= 2; } nd[(j * NS + i) * 4 + c] = clamp(s / .9375, 0, 1) * 255; }
  const noise = keep(new THREE.DataTexture(nd, NS, NS)); noise.wrapS = noise.wrapT = THREE.RepeatWrapping; noise.magFilter = THREE.LinearFilter; noise.minFilter = THREE.LinearMipmapLinearFilter; noise.generateMipmaps = true; noise.anisotropy = 4; noise.needsUpdate = true;
  const md = new Uint16Array(L.G * L.G * 4), hf = THREE.DataUtils.toHalfFloat;
  for (let q = 0; q < L.G * L.G; q++) { md[q * 4] = hf(clamp(1 - L.dist[q] / 5.5, 0, 1)); md[q * 4 + 1] = hf(L.pu[q] / L.length); md[q * 4 + 2] = hf(clamp(1 - L.wdist[q] / 5.5, 0, 1)); md[q * 4 + 3] = hf(L.wid[q] / 16); }
  const map = keep(new THREE.DataTexture(md, L.G, L.G, THREE.RGBAFormat, THREE.HalfFloatType)); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  const aoC = document.createElement('canvas'); aoC.width = aoC.height = 2048; const ao = aoC.getContext('2d'); ao.fillStyle = '#fff'; ao.fillRect(0, 0, 2048, 2048);
  const shade = (x, z, r, k = .6, sx = 1, rot = 0) => { ao.save(); ao.translate((x + 80) * 12.8, (z + 60) * 12.8); ao.rotate(rot); ao.scale(sx, 1); const g = ao.createRadialGradient(0, 0, 0, 0, 0, r * 12.8); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(.45, `rgba(0,0,0,${k * .6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ao.fillStyle = g; ao.beginPath(); ao.arc(0, 0, r * 12.8, 0, TAU); ao.fill(); ao.restore(); };
  const aoT = keep(new THREE.CanvasTexture(aoC)); aoT.flipY = false; aoT.anisotropy = 4;
  const arr3 = () => Array.from({ length: N_L }, () => new THREE.Vector3(0, -99, 0));
  const U = { uT: { value: 0 }, uLP: { value: arr3() }, uLC: { value: arr3() }, uNoise: { value: noise }, uMap: { value: map }, uAO: { value: aoT }, uProg: { value: -5 }, uRun: { value: 0 }, uLen: { value: L.length }, uOn: { value: new Array(N_ST).fill(.5) }, uHal: { value: new Array(N_ST).fill(.5) }, uWay: { value: new Array(N_WAY).fill(0) }, uOpen: { value: new Array(N_WAY).fill(0) }, uDim: { value: new THREE.Vector4(1, 1, 1, 1) }, uShow: { value: new Array(N_ST).fill(1) }, uPx: { value: 1 } };
  const mat = (o) => new THREE.ShaderMaterial({ ...o, uniforms: { ...U, ...(o.uniforms || {}) } });
  const A = new THREE.Vector3(-.5, .02, -1).normalize(), B = new THREE.Vector3(.62, .85, -.35).normalize(), bandN = new THREE.Vector3().crossVectors(A, B).normalize();
  const skyRT = keep(new THREE.WebGLRenderTarget(4096, 1024, { type: THREE.HalfFloatType, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping }));
  const skyDirs = `const float EL0=-.12; vec3 dirOf(vec2 uv){ float el=mix(EL0,1.5708,uv.y),az=uv.x*6.28318; return vec3(cos(el)*sin(az),sin(el),-cos(el)*cos(az)); }`;
  const bakeMat = keep(mat({ depthTest: false, depthWrite: false, uniforms: { uBN: { value: bandN }, uBA: { value: A }, uDim: { value: new THREE.Vector4(1, 1, 1, 1) } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: GL_COMMON + GL_N3 + skyDirs + `
    varying vec2 vUv; uniform vec3 uBN,uBA;
    void main(){ vec3 d=dirOf(vUv); float e=max(d.y,0.);
      vec3 c=mix(vec3(.016,.040,.112),vec3(.0040,.0085,.034),smoothstep(.0,.7,e));
      c=mix(horizonCol(d),c,1.-exp(-e*6.5));
      c+=vec3(.085,.032,.012)*pow(max(dot(normalize(d.xz+1e-5),normalize(vec2(-.42,-1.))),0.),6.)*exp(-e*9.);
      vec3 w=vec3(f3(d*2.6),f3(d*2.6+7.),f3(d*2.6+13.))-.5; vec3 q=normalize(d+w*.20);
      float lat=dot(q,uBN), lon=dot(q,uBA);
      float cloud=f3(d*7.+w*2.), fine=f3(d*22.+w*3.);
      float core=exp(-lat*lat*62.), wide=exp(-lat*lat*13.);
      float bulge=.55+.75*exp(-pow((lon-.62)*2.4,2.));
      float lane=smoothstep(.40,.66,f3(d*5.2+vec3(2.,9.,4.)+w*2.4)*.72+.30*exp(-pow((lat-.012)*17.,2.)));
      float dust=1.-.88*lane*exp(-lat*lat*48.);
      float ext=smoothstep(.02,.34,e);
      vec3 mw=wide*vec3(.030,.044,.085)*(.30+.8*cloud)+core*dust*bulge*(.10+1.9*cloud*cloud*(.35+1.3*fine)+.3*fine)*mix(vec3(.120,.125,.170),vec3(.215,.165,.125),exp(-lat*lat*160.)*bulge*.8);
      mw+=core*dust*vec3(.10,.025,.05)*smoothstep(.58,.74,f3(d*9.+31.));
      c+=mw*ext*1.18;
      gl_FragColor=vec4(c,1.); }` }));
  const INF = k => `mat4 vm=viewMatrix; vm[3]=vec4(0.,0.,0.,1.); vec4 cp=projectionMatrix*vm*vec4(P,1.); cp.z=cp.w*${k}; gl_Position=cp;`;
  let baked = false;
  const bake = r => {
    if (baked) return; baked = true;
    if (!bake.s) { const q = new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2)), bakeMat); q.frustumCulled = false; bake.s = new THREE.Scene(); bake.s.add(q); bake.c = new THREE.Camera(); }
    const t = r.getRenderTarget(), a = r.autoClear, was = r.late?.n; r.setRenderTarget(skyRT); r.render(bake.s, bake.c); r.setRenderTarget(t); r.autoClear = a;
    if (r.late && r.late.n !== was) baked = false;
  };
  const dome = mesh(new THREE.SphereGeometry(1, 48, 32), mat({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uSky: { value: skyRT.texture } }, vertexShader: `varying vec3 vD; void main(){ vD=position; vec3 P=position; ${INF('.99995')} }`, fragmentShader: GL_COMMON + `
    varying vec3 vD; uniform sampler2D uSky; void main(){ vec3 d=normalize(vD); float el=asin(clamp(d.y,-1.,1.)),az=atan(d.x,-d.z);
      vec3 c=textureLod(uSky,vec2(fract(az/6.28318),(max(el,-.119)+.12)/1.6908),0.).rgb*uDim.z;
      c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.0035; gl_FragColor=vec4(c,1.); ${GL_END} }` }), 'sky', -100);
  dome.frustumCulled = false;
  {
    const r = rng(77), n = 21000, p = new Float32Array(n * 3), s = new Float32Array(n * 4), c = new Float32Array(n * 3), d = V(0, 0, 0), e1 = A.clone(), e2 = new THREE.Vector3().crossVectors(bandN, A).normalize();
    for (let i = 0; i < n; i++) {
      do { if (i % 5 < 3) { const a = r() * TAU, w = (r() + r() + r() - 1.5) * .26; d.copy(e1).multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)).addScaledVector(bandN, w).normalize(); } else d.set(r() * 2 - 1, r(), r() * 2 - 1); } while (d.y < .012 || d.lengthSq() > 1.0001 || d.lengthSq() < .1); d.normalize(); p.set([d.x, d.y, d.z], i * 3);
      const m = Math.pow(r(), 22), t = r(), dim = r(); s.set([.45 + m * 3.9, .05 + m * 2.6 + dim * dim * dim * .55, r() * 100, .5 + r() * 2.2], i * 4);
      const cc = t < .2 ? [1.25, .92, .68] : t < .6 ? [1.05, 1, .95] : [.78, .9, 1.25]; c.set(cc, i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 4)); g.setAttribute('aC', new THREE.BufferAttribute(c, 3));
    const st = new THREE.Points(keep(g), keep(mat({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec4 aS; attribute vec3 aC; uniform float uT,uPx; uniform vec4 uDim; varying vec4 vC; varying float vR;
      void main(){ vec3 P=position; ${INF('.99994')} float low=1.-smoothstep(0.,.5,position.y); float tw=1.+(.16+.5*low)*sin(uT*aS.w*2.+aS.z)*sin(uT*aS.w*.73+aS.z*3.);
      gl_PointSize=max(1.3,(aS.x+.75)*uPx*1.15); vR=aS.x; vC=vec4(aC,uDim.w*aS.y*tw*smoothstep(0.,.16,position.y)); }`, fragmentShader: `varying vec4 vC; varying float vR; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; float a=vR>2.6?exp(-r*16.)*1.3+exp(-r*3.5)*.16:exp(-r*3.2); gl_FragColor=vec4(vC.rgb*vC.a*a,1.); ${GL_END} }` })));
    st.name = 'stars'; st.frustumCulled = false; st.renderOrder = -90; group.add(st);
    st.onBeforeRender = (rr) => { const v = rr.getCurrentViewport(new THREE.Vector4()); U.uPx.value = v.w / 1080; };
  }
  {
    const pos = [], uvs = [], idx = []; const curt = [[-1.9, 2.0, .10, .34, 0], [-.75, 1.5, .16, .50, 1], [.55, 1.9, .09, .30, 2]], S = 150;
    curt.forEach(([a0, w, e0, e1, k]) => { const b = pos.length / 3; for (let i = 0; i <= S; i++) for (let j = 0; j < 5; j++) { pos.push(a0 + w * i / S, lerp(e0, e1, j / 4), k); uvs.push(i / S, j / 4); } for (let i = 0; i < S; i++) for (let j = 0; j < 4; j++) { const q = b + i * 5 + j; idx.push(q, q + 5, q + 1, q + 1, q + 5, q + 6); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx);
    const a = mesh(g, mat({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: `uniform float uT; varying vec3 vU;
      void main(){ float k=position.z, u=uv.x; float az=position.x+.085*sin(u*9.+uT*.05+k*2.)+.016*sin(u*21.-uT*.08+k), el=position.y+.05*sin(u*6.+uT*.04+k*4.)+.018*sin(u*17.+uT*.09); vU=vec3(uv,k);
      vec3 P=vec3(cos(el)*sin(az),sin(el),-cos(el)*cos(az)); ${INF('.99993')} }`, fragmentShader: `uniform sampler2D uNoise; uniform float uT; uniform vec4 uDim; varying vec3 vU; void main(){ float u=vU.x,v=vU.y,k=vU.z;
      float ray=texture2D(uNoise,vec2(u*2.1+uT*.0022+k*.31,.13+k*.2+uT*.0012)).b; float body=texture2D(uNoise,vec2(u*.55-uT*.0016+k*.17,.71+uT*.0009)).r;
      ray=smoothstep(.30,.78,ray); body=smoothstep(.36,.68,body);
      float a=smoothstep(0.,.22,v)*pow(max(0.,1.-v),1.5)*(.28+ray)*body*smoothstep(0.,.34,u)*smoothstep(1.,.66,u);
      vec3 c=mix(vec3(.13,.40,.22),vec3(.20,.13,.34),smoothstep(.05,.62,v)); gl_FragColor=vec4(c*a*.20*uDim.x,1.); ${GL_END} }` }), 'aurora', -80); a.frustumCulled = false;
  }
  {
    const pos = [], lay = [], idx = [], S = 220;
    for (let k = 0; k < 3; k++) { const b = pos.length / 3; for (let i = 0; i <= S; i++) { const a = i / S * TAU, x = Math.cos(a) * 3, z = Math.sin(a) * 3; const city = Math.exp(-Math.pow(Math.atan2(Math.sin(a + 1.97), Math.cos(a + 1.97)) * 2.2, 2)); const h = [.052, .036, .020][k] * (.35 + 1.5 * fbm(x * (1.2 + k * .8) + k * 9 + 20, z * (1.2 + k * .8) + 20, 5)) * (1 - .55 * city); pos.push(Math.cos(a), h, Math.sin(a), Math.cos(a), -.35, Math.sin(a)); lay.push(k, k); } for (let i = 0; i < S; i++) { const q = b + i * 2; idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(lay, 1)); g.setIndex(idx);
    const m = mesh(g, mat({ side: THREE.DoubleSide, vertexShader: `attribute float aK; varying float vK; varying vec3 vD; void main(){ vK=aK; vD=position; vec3 P=position; vec4 cp; mat4 vm=viewMatrix; vm[3]=vec4(0.,0.,0.,1.); cp=projectionMatrix*vm*vec4(P,1.); cp.z=cp.w*(.99990-aK*.00002); gl_Position=cp; }`, fragmentShader: GL_COMMON + `varying float vK; varying vec3 vD; void main(){ vec3 d=normalize(vD); vec3 h=horizonCol(d); vec3 c=mix(h*.80,h*.40,vK*.5); c=mix(c,h*.86,exp(-max(d.y,0.)*70.)*.6); gl_FragColor=vec4(c,1.); ${GL_END} }` }), 'ridges', -70); m.frustumCulled = false;
    const r = rng(5), n = 1100, p = [], s = []; for (let i = 0; i < n; i++) { const cl = r() < .8, a = -.40 + (cl ? (r() + r() + r() - 1.5) * .42 : (r() - .5) * 3.4), e = .0035 + Math.pow(r(), 2.4) * (cl ? .017 : .006); p.push(Math.sin(a), e, -Math.cos(a)); s.push(r(), r() * 50); }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); cg.setAttribute('aS', new THREE.Float32BufferAttribute(s, 2));
    const city = new THREE.Points(keep(cg), keep(mat({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec2 aS; uniform float uT,uPx; uniform vec4 uDim; varying vec3 vC; void main(){ vec3 P=position; mat4 vm=viewMatrix; vm[3]=vec4(0.,0.,0.,1.); vec4 cp=projectionMatrix*vm*vec4(P,1.); cp.z=cp.w*.99984; gl_Position=cp; gl_PointSize=max(1.4,(1.1+pow(aS.x,6.)*2.6)*uPx); vC=mix(vec3(1.,.52,.2),vec3(1.,.82,.6),fract(aS.y))*(.10+.75*pow(aS.x,4.))*(1.+.2*sin(uT*1.7+aS.y*9.))*uDim.z; }`, fragmentShader: `varying vec3 vC; void main(){ vec2 q=gl_PointCoord*2.-1.; gl_FragColor=vec4(vC*exp(-dot(q,q)*2.6),1.); ${GL_END} }` }))); city.frustumCulled = false; city.name = 'city'; city.renderOrder = -60; group.add(city);
  }
  const falling = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0], 3)); g.setIndex([0, 2, 1, 1, 2, 3]); const m = mesh(g, mat({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uA: { value: V(0, 1, 0) }, uB: { value: V(0, 1, 0) } }, vertexShader: `uniform vec3 uA,uB; uniform float uK; varying vec2 vQ; void main(){ vQ=position.xy; float k=clamp(uK-(1.-position.x)*.22,0.,1.); vec3 s=normalize(cross(uA,uB)); vec3 P=normalize(mix(uA,uB,k))+s*position.y*.0013*position.x; ${INF('.99992')} }`, fragmentShader: `uniform float uK; varying vec2 vQ; void main(){ gl_FragColor=vec4(vec3(1.,.95,.85)*pow(vQ.x,2.5)*(1.-vQ.y*vQ.y)*sin(clamp(uK,0.,1.)*3.1416)*1.6,1.); ${GL_END} }` }), 'falling star', -75); m.frustumCulled = false; m.visible = false; return m; })();
  const stations = L.stations.map(s => {
    const g = L.height, eye = V(s.o.x, s.o.y + EYE, s.o.z);
    const sy = g(s.sh.x, s.sh.z), oy = g(s.obj.x, s.obj.z);
    const face = Math.atan2(eye.x - s.sh.x, eye.z - s.sh.z), of = Math.atan2(eye.x - s.obj.x, eye.z - s.obj.z);
    const sheetC = V(s.sh.x, sy + .78 + .9, s.sh.z);
    const look = V(eye.x + Math.sin(s.view) * 8, eye.y + .42, eye.z - Math.cos(s.view) * 8);
    const toSheet = sheetC.clone().sub(eye).setY(0).normalize();
    return { index: s.i, id: s.id, title: s.title, reserve: s.reserve, tone: s.tone, u: s.u, position: s.o.clone(), facing: of,
      shot: { position: eye, target: look, fov: 45 }, reading: { position: sheetC.clone().addScaledVector(toSheet, -3.15).setY(sheetC.y), target: sheetC.clone(), fov: 40 },
      sheet: { position: sheetC, rotationY: face, width: 3.2, height: 1.8, mesh: null }, objectSpot: { position: V(s.obj.x, oy, s.obj.z), rotationY: of, radius: .95, maxHeight: 2.2 }, layout: s };
  });
  stations.forEach(s => { const o = s.objectSpot, d = { back: 0, right: 0, turn: 0, ...(opts.spots?.[s.id] || {}) }, away = o.position.clone().sub(s.position).setY(0).normalize(), p = o.position.clone().addScaledVector(away, d.back).add(V(-away.z, 0, away.x).multiplyScalar(d.right)); p.y = L.height(p.x, p.z); s.stand = { position: p, rotationY: Math.atan2(s.position.x - p.x, s.position.z - p.z) + d.turn }; });
  const mown = [...STATIONS, ...MORE].flatMap((d, i) => { if (!d.strip) return []; const m = new THREE.Matrix4().makeRotationY(stations[i].stand.rotationY).setPosition(stations[i].stand.position), [a, b, r, most = 0] = d.strip; return [{ a: V(a[0], 0, a[1]).applyMatrix4(m), b: V(b[0], 0, b[1]).applyMatrix4(m), r, most }]; });
  const tallest = (x, z) => { let h = 9; for (const s of mown) { const dx = s.b.x - s.a.x, dz = s.b.z - s.a.z, k = clamp(((x - s.a.x) * dx + (z - s.a.z) * dz) / (dx * dx + dz * dz), 0, 1); if (Math.hypot(x - s.a.x - dx * k, z - s.a.z - dz * k) < s.r) h = Math.min(h, s.most / 1.25); } return h; };
  {
    const N = Math.round(142 * Math.sqrt(quality)), pos = new Float32Array((N + 1) ** 2 * 3), nor = new Float32Array((N + 1) ** 2 * 3), idx = [], f = i => { const u = i / N * 2 - 1; return 128 * (.62 * u + .38 * u * u * u); };
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = f(i) - 2, z = f(j) + 14, q = (j * (N + 1) + i) * 3, e = .5; pos.set([x, L.height(x, z), z], q); const nx = L.height(x - e, z) - L.height(x + e, z), nz = L.height(x, z - e) - L.height(x, z + e), l = Math.hypot(nx, 2 * e, nz); nor.set([nx / l, 2 * e / l, nz / l], q); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = j * (N + 1) + i; idx.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(idx);
    mesh(g, mat({ vertexShader: `varying vec3 vP,vN; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`, fragmentShader: GL_COMMON + `
      uniform float uOpen[${N_WAY}]; varying vec3 vP,vN; void main(){ vec3 n=normalize(vN); vec4 a=texture2D(uNoise,vP.xz*.021), b=texture2D(uNoise,vP.xz*vec2(.31,.23)), c=texture2D(uNoise,vP.zx*1.7);
        n=normalize(n+vec3(b.g-.5,0.,b.b-.5)*.9+vec3(c.g-.5,0.,c.r-.5)*.5);
        vec3 alb=mix(vec3(.120,.122,.066),vec3(.250,.215,.112),smoothstep(.35,.68,a.r*.7+b.r*.3)); alb*=.62+.75*b.a*c.a*1.6;
        float shore=smoothstep(.5,.02,vP.y); alb=mix(alb,vec3(.085,.075,.060),shore*.8);
        vec4 m=pathAt(vP); float near=smoothstep(.62,.86,max(m.r,m.b*(.86+.14*uOpen[int(m.a*16.+.5)]))); alb=mix(alb,vec3(.20,.165,.120)*(.7+.6*c.g),near*.85);
        float wind=texture2D(uNoise,vP.xz*.012+vec2(uT*.010,uT*.004)).g;
        vec3 li=nightLight(n)*(.86+.5*smoothstep(.45,.7,wind)*(1.-near))+stationLight(vP,n,.25)+pathLight(m);
        vec2 auv=(vP.xz+vec2(80.,60.))/160.; if(auv.x>0.&&auv.x<1.&&auv.y>0.&&auv.y<1.) li*=texture2D(uAO,auv).r;
        gl_FragColor=vec4(air(alb*li,vP),1.); ${GL_END} }` }), 'ground');
  }
  const mirrorOnly = []; let mirroring = false, rk = 0; const reeds = k => { const c = chunks.reeds; if (k < 1) rk = c.m.geometry.instanceCount; c.m.geometry.instanceCount = k < 1 ? Math.ceil(rk * k) : rk; };
  { const N = 60, pos = [], nor = [], idx = [], f = i => -72 + 140 * i / N, g2 = j => -86 + 190 * j / N; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = f(i), z = g2(j); pos.push(x, L.height(x, z), z); const nx = L.height(x - 1, z) - L.height(x + 1, z), nz = L.height(x, z - 1) - L.height(x, z + 1), l = Math.hypot(nx, 2, nz); nor.push(nx / l, 2 / l, nz / l); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = j * (N + 1) + i; idx.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); const fine = group.getObjectByName('ground'), m = new THREE.Mesh(keep(g), fine.material); m.name = 'ground in the mirror'; m.visible = false; m.frustumCulled = false; group.add(m); mirrorOnly.push(m); noReflect.push(fine); }
  const water = (() => {
    const S = 90, x0 = -40, z0 = -44, w = 68, d = 74, pos = [], dep = [], idx = [];
    for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++) { const x = x0 + w * i / S, z = z0 + d * j / S; pos.push(x, 0, z); dep.push(-L.height(x, z)); }
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const q = j * (S + 1) + i, k = [q, q + 1, q + S + 1, q + S + 2]; if (k.every(a => dep[a] < -.35)) continue; idx.push(q, q + S + 1, q + 1, q + 1, q + S + 1, q + S + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(dep, 1)); g.setIndex(idx);
    const rt = keep(new THREE.WebGLRenderTarget(960, 540, { type: THREE.HalfFloatType, samples: 0 })), TM = new THREE.Matrix4();
    const o = mesh(g, mat({ transparent: true, depthWrite: false, uniforms: { uRef: { value: rt.texture }, uTM: { value: TM } }, vertexShader: `attribute float aD; uniform mat4 uTM; varying vec4 vR; varying vec3 vP; varying float vD; void main(){ vD=aD; vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; vR=uTM*p; gl_Position=projectionMatrix*viewMatrix*p; }`, fragmentShader: GL_COMMON + `
      uniform sampler2D uRef; varying vec4 vR; varying vec3 vP; varying float vD;
      void main(){ if(vD<-.12) discard; vec3 v=cameraPosition-vP; float d=length(v); v/=d;
        vec2 a=texture2D(uNoise,vP.xz*.055+vec2(uT*.006,uT*.004)).rg-.5, b=texture2D(uNoise,vP.zx*.21-vec2(uT*.013,uT*.009)).gb-.5;
        float calm=smoothstep(.35,.62,texture2D(uNoise,vP.xz*.013+uT*.0015).r); vec2 n=(a*.55+b*.6)*mix(.25,1.,calm);
        vec2 uv=vR.xy/vR.w; float k=.055/(1.+d*.02); vec3 r=vec3(0.); float s=0.;
        for(int i=0;i<5;i++){ float t=float(i)-2.; float w=1.-abs(t)*.28; r+=w*texture2D(uRef,clamp(uv+vec2(n.x*k*.55,n.y*k+t*.0035*(1.+3.*calm)),.002,.998)).rgb; s+=w; } r/=s;
        float f=.10+.90*pow(1.-max(v.y+n.y*.05,0.),3.2); vec3 deep=vec3(.006,.020,.034);
        vec3 c=mix(deep,r*vec3(.88,.95,1.),clamp(f,0.,1.)); float al=smoothstep(-.06,.16,vD);
        gl_FragColor=vec4(air(c,vP+vec3(0.,4.,0.)),al); ${GL_END} }` }), 'water', 1);
    const cam = new THREE.PerspectiveCamera(), pl = new THREE.Plane(), v4 = new THREE.Vector4(), q4 = new THREE.Vector4(), wp = V(0, 0, 0), dir = V(0, 0, 0), up = V(0, 1, 0), M = new THREE.Matrix4(); let busy = false, turn = 0, seenFrom = null;
    o.onBeforeRender = (r, scene, camera) => {
      if (busy || (api.fast && seenFrom && turn++ % 2)) return; busy = true; seenFrom = true;
      const y = o.getWorldPosition(wp).y; wp.setFromMatrixPosition(camera.matrixWorld);
      if (wp.y <= y + .02) { busy = false; return; }
      dir.set(0, 0, -1).transformDirection(camera.matrixWorld); up.set(0, 1, 0).transformDirection(camera.matrixWorld);
      cam.position.set(wp.x, 2 * y - wp.y, wp.z); cam.up.set(-up.x, up.y, -up.z).negate(); cam.up.set(up.x, -up.y, up.z).negate();
      cam.up.set(-up.x, up.y, -up.z); cam.lookAt(wp.x + dir.x, 2 * y - wp.y - dir.y, wp.z + dir.z); cam.updateMatrixWorld(); cam.projectionMatrix.copy(camera.projectionMatrix);
      TM.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      pl.setFromNormalAndCoplanarPoint(V(0, 1, 0), V(0, y - .02, 0)).applyMatrix4(cam.matrixWorldInverse); v4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
      const e = cam.projectionMatrix.elements; q4.set((Math.sign(v4.x) + e[8]) / e[0], (Math.sign(v4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); v4.multiplyScalar(2 / v4.dot(q4)); e[2] = v4.x; e[6] = v4.y; e[10] = v4.z + 1; e[14] = v4.w; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      const was = noReflect.map(a => a.visible); noReflect.forEach(a => a.visible = false); mirrorOnly.forEach(a => a.visible = true); mirroring = true; reeds(.35); o.visible = false;
      const t = r.getRenderTarget(), au = r.shadowMap.autoUpdate, ar = r.info.autoReset; r.info.autoReset = false; r.shadowMap.autoUpdate = false; r.setRenderTarget(rt); r.state.buffers.depth.setMask(true); if (!r.autoClear) r.clear(); r.render(group, cam);
      r.setRenderTarget(t); r.shadowMap.autoUpdate = au; r.info.autoReset = ar; noReflect.forEach((a, i) => a.visible = was[i]); mirrorOnly.forEach(a => a.visible = false); mirroring = false; reeds(1); o.visible = true; busy = false;
    };
    return o;
  })();
  {
    const pos = [], uv = [], idx = [], n = Math.floor(L.last / L.STEP) + 1, T = V(0, 0, 0), W = .92;
    for (let i = 0; i < n; i++) { const p = L.P[i], a = L.P[Math.max(0, i - 1)], b = L.P[Math.min(n - 1, i + 1)]; T.set(b.x - a.x, 0, b.z - a.z).normalize(); for (const s of [-1, 0, 1]) { const x = p.x - T.z * s * W, z = p.z + T.x * s * W; pos.push(x, Math.max(L.height(x, z), p.y, L.height(x + .4, z), L.height(x - .4, z), L.height(x, z + .4), L.height(x, z - .4)) + .06, z); uv.push(i * L.STEP, s * W); } if (i < n - 1) { const q = i * 3; idx.push(q, q + 3, q + 1, q + 1, q + 3, q + 4, q + 1, q + 4, q + 2, q + 2, q + 4, q + 5); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const stoneMat = trail => mat({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: trail ? `attribute float aW; uniform float uWay[${N_WAY}],uOpen[${N_WAY}]; varying float vL; varying vec2 vU; varying vec3 vP; void main(){ vU=uv; vP=(modelMatrix*vec4(position,1.)).xyz; int w=int(aW+.5); vL=uWay[w]; gl_Position=uOpen[w]<.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(vP,1.); }` : `varying vec2 vU; varying vec3 vP; void main(){ vU=uv; vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`, fragmentShader: GL_COMMON + (trail ? 'varying float vL;' : '') + `
      varying vec2 vU; varying vec3 vP; vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
      void main(){ vec2 p=vU/vec2(.50,.44)+(texture2D(uNoise,vP.xz*.35).gb-.5)*.55, ip=floor(p), fp=fract(p); float d1=9.,d2=9.; vec2 id=vec2(0.);
        for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)); vec2 o=h2(ip+g)*.72+.14; float d=length(g+o-fp); if(d<d1){ d2=d1; d1=d; id=ip+g; } else if(d<d2) d2=d; }
        vec2 h=h2(id+3.); float px=max(fwidth(vU.x),fwidth(vU.y)); float gap=d2-d1; float joint=1.-smoothstep(.02,.02+.11+px*2.,gap);
        float inside=step(abs(id.y+.5)*.44,.78); float far=smoothstep(.10,.45,px);
        float edge=smoothstep(.90,.74,abs(vU.y)+(h.x-.5)*.34);
        float u=vU.x+(h.y-.5)*2.4; float lit=${trail ? 'vL*uDim.y' : 'smoothstep(uProg+.2,uProg-1.4,u)*uDim.y'}; float front=${trail ? '0.' : 'exp(-pow((u-uProg+1.2)*.9,2.))*step(0.,uProg)*uRun*uDim.y'};
        vec3 n=normalize(vec3((h.x-.5)*.16,1.,(h.y-.5)*.16)); vec4 t=texture2D(uNoise,vP.xz*.9);
        vec3 st=vec3(.30,.275,.235)*(.72+.42*h.x)*(.75+.5*t.b); vec3 li=nightLight(n)*1.05+stationLight(vP,n,.2);
        vec3 c=st*li*(1.-joint*.75); vec3 warm=vec3(1.,.50,.17);
        float seam=joint*(.8+.2*sin(uT*.7+h.x*6.)); c+=warm*lit*(mix(seam*1.05,.42,far)+.035+.20*exp(-gap*6.)*(1.-far)); c+=vec3(1.,.66,.32)*front*(.10+joint*1.1);
        gl_FragColor=vec4(air(c,vP),edge*mix(max(1.-joint*.35,lit),1.,far)); ${GL_END} }` });
    mesh(g, stoneMat(false), 'path', 2);
    {
      const pos = [], uv = [], idx = [], id = [], W = .62;
      L.ways.forEach(w => { const n = w.P.length, q0 = pos.length / 3; for (let i = 0; i < n; i++) { const p = w.P[i], a = w.P[Math.max(0, i - 1)], b = w.P[Math.min(n - 1, i + 1)]; T.set(b.x - a.x, 0, b.z - a.z).normalize(); for (const s of [-1, 0, 1]) { const x = p.x - T.z * s * W, z = p.z + T.x * s * W; pos.push(x, Math.max(L.height(x, z), p.y, L.height(x + .4, z), L.height(x - .4, z), L.height(x, z + .4), L.height(x, z - .4)) + .055, z); uv.push(i * L.STEP + w.index * 37, s * .92); id.push(w.index); } if (i < n - 1) { const q = q0 + i * 3; idx.push(q, q + 3, q + 1, q + 1, q + 3, q + 4, q + 1, q + 4, q + 2, q + 2, q + 4, q + 5); } } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aW', new THREE.Float32BufferAttribute(id, 1)); g.setIndex(idx);
      trails = mesh(g, stoneMat(true), 'trails', 2); trails.frustumCulled = false; trails.visible = false;
    }
  }
  let b = Press(THREE); const halos = [], lamps = [];
  stations.forEach((s, i) => {
    const f = new THREE.Matrix4().makeRotationY(s.objectSpot.rotationY).setPosition(s.objectSpot.position); b.frame.copy(f); b.st = i;
    if (opts.standIns !== false) PROPS[s.id]?.(b); if (i < N_MAIN) shade(s.stand.position.x, s.stand.position.z, .95, opts.standIns === false ? .45 : .75);
    b.frame.makeRotationY(s.sheet.rotationY).setPosition(s.sheet.position.x, L.height(s.sheet.position.x, s.sheet.position.z), s.sheet.position.z);
    const stay = { st: 40 + i };
    for (const x of [-1.69, 1.69]) { b.cyl(.013, .019, 2.74, x, 1.31, 0, DARK, { seg: 7, ...stay }); }
    b.cyl(.011, .011, 3.5, 0, 2.63, 0, DARK, { rz: Math.PI / 2, seg: 7, ...stay });
    if (i < N_MAIN) shade(s.sheet.position.x, s.sheet.position.z, .9, .5, 2.1, -s.sheet.rotationY);
    const c = new THREE.Color(s.tone).lerp(new THREE.Color(1, .9, .74), .42), lp = s.objectSpot.position.clone().lerp(s.sheet.position, .45); lp.y = s.objectSpot.position.y + 1.75; lp.add(V(Math.sin(s.objectSpot.rotationY) * .75, 0, Math.cos(s.objectSpot.rotationY) * .75));
    s.light = { position: lp, color: c }; lamps.push({ p: lp, c, i });
    const hc = new THREE.Color(s.tone); halos.push({ p: s.sheet.position.clone(), r: 4.6, c: hc, a: .15, st: i, z: -1.9 }, { p: s.objectSpot.position.clone().add(V(0, .95, 0)), r: 2.7, c: hc, a: .30, st: i });
  });
  const near = b.build(); b = Press(THREE);
  const R = rng(1234), free = { st: 99 };
  {
    const gx = GATE[0], gz = GATE[1], y = L.height(gx, gz); b.frame.identity();
    for (const s of [-1, 1]) {
      const x = gx + s * 2.35, h0 = L.height(x, gz); let h = h0 - .15;
      for (let k = 0; k < 7; k++) { const hh = .24 + R() * .09; b.stone(.74 + (R() - .5) * .09, hh * 1.08, .74 + (R() - .5) * .09, x + (R() - .5) * .03, h + hh / 2, gz + (R() - .5) * .03, STONE, { ry: (R() - .5) * .12, ...free }); h += hh; }
      b.stone(.94, .15, .94, x, h + .04, gz, '#8d8474', { round: .3, ...free }); lamp(b, x, h + .1, gz, 1.75); lamps.push({ p: V(x, h + .62, gz), c: new THREE.Color(1.15, .78, .42), i: -1 }); halos.push({ p: V(x, h + .32, gz), r: 2.2, c: new THREE.Color('#ffbe74'), a: .5, st: 99 }); shade(x, gz, 1.1, .7);
      for (let k = 0; k < 74; k++) { const t = .5 + R() * 11, wx = x + s * t, wz = gz + t * t * .035 + (R() - .5) * .3, lv = R() * .9 * (1 - t * .03); b.stone(.32 + R() * .34, .2 + R() * .12, .3 + R() * .18, wx, L.height(wx, wz) + lv, wz, R() < .5 ? STONE : '#79715f', { ry: (R() - .5) * .8, rz: (R() - .5) * .16, ...free }); }
    }
  }
  const leaf = keep(new THREE.BufferGeometry()); leaf.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -.16, .5, 0, .16, .5, .03, 0, 1, 0], 3)); leaf.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, -.4, 0, 1, .4, 0, 1, 0, 0, 1], 3)); leaf.setIndex([0, 2, 1, 1, 2, 3]);
  const tq = new THREE.Quaternion(), tm = new THREE.Matrix4(), te = new THREE.Euler();
  const leaves = (n, at, size, colors) => { for (let i = 0; i < n; i++) { const [x, y, z, up] = at(i); te.set((R() - .5) * 2.6 * (1 - up), R() * TAU, (R() - .5) * 2.6 * (1 - up)); const s = size * (.7 + R() * .6); tm.compose(V(x, y, z), tq.setFromEuler(te), V(s, s, s)); b.add(leaf, tm, colors[R() * colors.length | 0], { sway: .6 + R(), ...free }); } };
  function olive(x, z, s, n) {
    const y = L.height(x, z); b.frame.makeRotationY(x * 3).setPosition(x, y, z); const tips = [];
    b.tube([[0, -.2, 0], [.1 * s, .5 * s, .05], [-.08 * s, 1.1 * s, 0], [.05 * s, 1.6 * s, .05 * s]], .2 * s, '#4d443a', { seg: 9, ts: 9, jit: .3, ...free }); b.lathe([[.5 * s, -.1], [.33 * s, .15 * s], [.2 * s, .55 * s]], .02, 0, 0, '#4d443a', { seg: 9, jit: .35, ...free });
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + R(), l = (1.1 + R() * .8) * s, h = (2.2 + R() * 1.1) * s, e = [Math.cos(a) * l, h, Math.sin(a) * l]; b.tube([[.03, 1.4 * s, .03], [e[0] * .4, (1.8 + R() * .3) * s, e[2] * .4], e], .055 * s, '#4d443a', { seg: 7, ts: 5, ...free }); tips.push(e, [e[0] * .55, h + .4 * s, e[2] * .55], [e[0] * .75, h + .1 * s, e[2] * .75]); }
    leaves(n, () => { const t = tips[R() * tips.length | 0], a = R() * TAU, q = Math.pow(R(), .5) * .85 * s, k = (R() - .5) * 1.1 * s; return [t[0] + Math.cos(a) * q, t[1] + k, t[2] + Math.sin(a) * q, .1]; }, .15 * Math.sqrt(s), ['#4f5b43', '#3e4a37', '#6a7358', '#333f31']);
    shade(x, z, 2.2 * s, .55);
  }
  olive(1.4, 88.6, 1.3, 3600); olive(18.5, 82, 1.05, 1400); olive(-26, 47, 1.1, 1500); olive(38, 20, 1.15, 1500); olive(33, -47, 1.0, 1400); olive(-50, 24, 1.1, 1400);
  function cypress(x, z, h) { const y = L.height(x, z); b.frame.identity().setPosition(x, y, z); const w = h * .105, prof = k => w * Math.pow(Math.sin(Math.PI * Math.pow(clamp(k, .001, 1), .62)), .8); b.lathe([...Array(9)].map((_, i) => [prof(i / 8) * .62 + .02, .25 + i / 8 * h * .96]), 0, 0, 0, '#1b2a1f', { seg: 8, sway: .02, jit: .5, ...free }); leaves(400, () => { const k = Math.pow(R(), .8), a = R() * TAU, r = prof(k) * (.55 + .35 * R()); return [Math.cos(a) * r, .2 + k * h * .93, Math.sin(a) * r, .9]; }, h * .048, ['#2a3f2f', '#1f3226', '#34493a']); shade(x, z, w * 2.4, .6); }
  [[-9, 66, 8], [-12, 63, 9.5], [-14.5, 66.5, 7], [44, 60, 8.5], [46.5, 57, 10], [43, 38, 7], [-52, 40, 9], [-54, 36, 7.5], [-55, -6, 9.5], [-52, -10, 8], [-54, -13, 10.5], [38, -20, 8.5], [40.5, -23, 10], [31, -58, 9], [28, -60, 7.5], [4, -64, 9.5], [1, -66, 11], [-2.5, -65, 8.5], [-40, -44, 9], [-43, -41, 7.5]].forEach(a => cypress(...a));
  for (let i = 0; i < 150; i++) {
    const x = -62 + R() * 116, z = -72 + R() * 150, h = L.height(x, z, true), d = L.grid(L.dist, x, z); if (d < 1.7 || h < -.25 || (h > .5 && R() < .55)) continue; if (stations.slice(0, N_MAIN).some(s => Math.hypot(s.objectSpot.position.x - x, s.objectSpot.position.z - z) < 1.7 || Math.hypot(s.sheet.position.x - x, s.sheet.position.z - z) < 2.2)) continue;
    const s = .14 + Math.pow(R(), 3) * .42, sc = R() < .5 ? '#6d675a' : '#57544f', sr = R() * 6; if (L.grid(L.wdist, x, z) < 1.7 || stations.slice(N_MAIN).some(s => Math.hypot(s.objectSpot.position.x - x, s.objectSpot.position.z - z) < 1.9 || Math.hypot(s.sheet.position.x - x, s.sheet.position.z - z) < 2.2)) continue;
    b.frame.identity(); b.stone(s * 2.4, s * 1.35, s * 1.9, x, L.height(x, z) + s * .08, z, sc, { ry: sr, round: .62, ...free }); shade(x, z, s * 1.8, .6);
  }
  const PR_V = `attribute vec4 aData; attribute vec3 aSpin; uniform float uOn[${N_ST}], uShow[${N_ST}]; varying vec3 vP,vN,vC; varying vec3 vG;
    void main(){ vec3 p=position,n=normal; int s=int(aData.y+.5); float on=1.,sh=1.; if(s<${N_ST}){ on=uOn[s]; sh=uShow[s]; } else if(s>=40&&s<40+${N_ST}) sh=step(.59,uOn[s-40]);
      if(aSpin.z!=0.){ float a=uT*aSpin.z, c=cos(a), d=sin(a); p.xz-=aSpin.xy; p.xz=mat2(c,-d,d,c)*p.xz; n.xz=mat2(c,-d,d,c)*n.xz; p.xz+=aSpin.xy; }
      if(aData.w>0.){ float w=texture2D(uNoise,p.xz*.02+vec2(uT*.018,uT*.007)).r-.45; p.xz+=vec2(1.,.4)*w*.16*aData.w+.012*sin(uT*2.2+p.yx*7.)*aData.w; }
      vP=(modelMatrix*vec4(p,1.)).xyz; vN=mat3(modelMatrix)*n; vC=color; vG=vec3(aData.x*(.35+.65*on),aData.z,aData.w); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); if(sh<.5) gl_Position=vec4(2.,2.,2.,1.); }`;
  const solidMat = mat({ vertexColors: true, side: THREE.DoubleSide, vertexShader: GL_COMMON + PR_V, fragmentShader: GL_COMMON + `
    varying vec3 vP,vN,vC,vG; void main(){ vec3 n=normalize(vN); vec3 v=normalize(cameraPosition-vP); if(dot(n,v)<0.) n=-n;
      vec4 t=texture2D(uNoise,vP.xy*vec2(.9,.35)+vP.zz*.37); vec3 alb=vC*(.78+.44*t.b); float leafy=step(.01,vG.z);
      vec3 L=stationLight(vP,n,mix(.15,.8,leafy)); vec3 li=nightLight(n)+L; vec3 r=reflect(-v,n);
      vec3 c=alb*li; float fr=pow(1.-max(dot(n,v),0.),4.); c+=(vec3(.05,.08,.13)*smoothstep(-.1,.6,r.y)*(.35+fr)+stationLight(vP,normalize(mix(n,r,.75)),0.)*alb*.35)*(1.-leafy);
      float g=vG.x; if(vG.y>0.) g*=.25+3.2*pow(.5+.5*sin(vG.y*5.-uT*1.8),7.); c+=vC*g*1.7; gl_FragColor=vec4(air(c,vP),1.); ${GL_END} }` });
  mesh(near, solidMat, 'islands').frustumCulled = false; const land = mesh(b.build(), solidMat, 'gate, stones, trees'); land.frustumCulled = false; noReflect.push(land);
  aoT.needsUpdate = true;
  const chunks = [];
  {
    const base = (() => { const r = rng(3), p = [], h = [], idx = [];
      for (let k = 0; k < 13; k++) { const tall = k < 4, a = r() * TAU, l = (tall ? .22 : .10) + r() * .26, hh = tall ? .66 + r() * .34 : .22 + r() * .34, e = tall ? .16 : .42, ox = (r() - .5) * 2 * e, oz = (r() - .5) * 2 * e, q = p.length / 3, cx = Math.cos(a), cz = Math.sin(a), w0 = tall ? .0062 : .0085;
        for (const [t, w] of tall ? [[0, w0], [.55, w0 * .8]] : [[0, w0]]) for (const s of [-1, 1]) { p.push(ox + cx * l * t * t - cz * w * s, t * hh, oz + cz * l * t * t + cx * w * s); h.push(-cz * w * s, cx * w * s); }
        p.push(ox + cx * l, hh, oz + cz * l); h.push(0, 0); if (tall) idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3, q + 2, q + 3, q + 4); else idx.push(q, q + 1, q + 2); }
      return { p, h, idx }; })();
    const gm = keep(mat({ side: THREE.DoubleSide, vertexShader: GL_COMMON + `attribute vec4 aO; attribute vec3 aR; attribute vec2 aW; varying vec3 vC,vP;
      void main(){ float c=cos(aO.w),s=sin(aO.w); vec3 w0=(modelMatrix*vec4(aO.xyz,1.)).xyz; float dist=distance(w0,cameraPosition); vec3 p=position; p.xz+=aW*min(dist*.13,4.);
        p.xz=mat2(c,-s,s,c)*p.xz; p*=vec3(aR.x*.6+.55,aR.x*1.25,aR.x*.6+.55); float k=position.y;
        vec2 g=texture2D(uNoise,w0.xz*.016+vec2(uT*.016,uT*.006)).rg-.45; p.xz+=(vec2(1.,.4)*g.x*1.1+vec2(.3,-1.)*(g.y)*.3+.02*sin(uT*2.6+aO.w*9.))*k*k*aR.x;
        vP=w0+p; vec3 up=normalize(vec3(g.x*.5,1.,g.y*.4));
        vec3 tip=mix(vec3(.42,.345,.180),vec3(.225,.245,.120),aR.y), root=vec3(.050,.050,.030); vec3 alb=mix(root,tip,smoothstep(-.05,.95,k))*(.7+.6*aR.z); alb=mix(alb,vec3(.150,.138,.074),smoothstep(12.,55.,dist)*.8);
        vec3 li=nightLight(up)*(.72+.75*smoothstep(-.02,.28,g.x))+stationLight(w0+vec3(0.,p.y,0.),up,1.1)*1.25+pathLight(pathAt(w0))*(1.4-.8*k); vC=alb*li;
        gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`, fragmentShader: GL_COMMON + `varying vec3 vC,vP; void main(){ gl_FragColor=vec4(air(vC,vP),1.); ${GL_END} }` }));
    const lists = Array.from({ length: N_ST + 5 + MORE.length }, () => []), r = rng(99);
    const calmAt = list => (x, z) => { let k = 1; for (const s of list) { const a = Math.hypot(s.objectSpot.position.x - x, s.objectSpot.position.z - z), q = Math.hypot(s.sheet.position.x - x, s.sheet.position.z - z); k = Math.min(k, sm(.45, 1.7, a) * .75 + .25, sm(.2, 2.6, q) * .55 + .45); } return k; }, calm = calmAt(stations.slice(0, N_MAIN)), calm2 = calmAt(stations.slice(N_MAIN));
    const put = (x, z, hh, green, li, r2 = r) => { const a = r2() * TAU, b = r2(), w = L.grid(L.wdist, x, z); const top = tallest(x, z); hh = Math.min(hh, top / Math.max(.2, calm2(x, z))); if (w > .72 && top > 0) lists[li].push(x, L.height(x, z) - .03, z, a, hh * calm2(x, z) * lerp(.45, 1, sm(.7, 2.4, w)), green, b); };
    const total = Math.round(9800 * quality);
    for (let i = 0, g = 0; i < total && g < total * 5; g++) { const u = r() * L.length, p = L.at(u), a = r() * TAU, d = .95 + Math.pow(r(), 1.7) * 11, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, pd = L.grid(L.dist, x, z), h = L.height(x, z, true); if (pd < 1.0 || h < .1) continue; const patch = fbm(x * .22, z * .22, 2); if (patch < .36 && r() < .7) continue; const k = calm(x, z); if (k < .45 && r() < .6) continue; let li = 0; for (let q = 0; q < N_MAIN; q++) if (u > stations[q].u - 7) li = q; put(x, z, (.26 + .44 * sm(1, 3.2, pd) * (.5 + r() * .7)) * k, sm(.4, .65, patch) * .7 + r() * .3, li); i++; }
    for (let i = 0, g = 0; i < 2900 * quality && g < 30000; g++) { const x = -66 + r() * 124, z = -74 + r() * 158, h = L.height(x, z, true), pd = L.grid(L.dist, x, z); if (h < .15 || pd < 6) continue; put(x, z, .5 + r() * .5, r() * .6, N_ST + (z > 20 ? 0 : 1) + (x > 0 ? 2 : 0)); i++; }
    for (let i = 0, g = 0; i < 1000 * quality && g < 90000; g++) { const x = -44 + r() * 74, z = -46 + r() * 74, h = L.height(x, z, true); if (h < -.32 || h > .16 || fbm(x * .16 + 9, z * .16, 2) < .5) continue; const pd = L.grid(L.dist, x, z); if (pd < 2.6) continue; put(x, z, (.75 + r() * .75) * lerp(.55, 1, sm(2.6, 7, pd)) * calm(x, z), .75 + r() * .25, N_ST + 4); i++; }
    stations.slice(N_MAIN).forEach((s, k) => { const r2 = rng(500 + k), w = L.ways[s.layout.way - 1], n = 430 * quality; for (let i = 0, g = 0; i < n && g < n * 6; g++) { const p = r2() < .45 ? w.at(r2() * w.length) : r2() < .5 ? s.objectSpot.position : s.sheet.position, a = r2() * TAU, d = .8 + Math.pow(r2(), 1.3) * 8, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, h = L.height(x, z), pd = L.grid(L.dist, x, z), wd = L.grid(L.wdist, x, z), patch = fbm(x * .22, z * .22, 2); if (h < .1 || pd < 1.4 || wd < .8 || patch < .36 && r2() < .7) continue; put(x, z, .26 + .44 * sm(.8, 3, wd) * (.5 + r2() * .7), sm(.4, .65, patch) * .7 + r2() * .3, N_ST + 5 + k, r2); i++; } });
    lists.forEach((l, i) => { if (!l.length) return; const n = l.length / 7, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(base.p, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(base.h, 2)); g.setIndex(base.idx); const o = new Float32Array(n * 4), q = new Float32Array(n * 3), bx = new THREE.Box3(); for (let k = 0; k < n; k++) { o.set(l.slice(k * 7, k * 7 + 4), k * 4); q.set(l.slice(k * 7 + 4, k * 7 + 7), k * 3); bx.expandByPoint(V(l[k * 7], l[k * 7 + 1], l[k * 7 + 2])); }
      g.setAttribute('aO', new THREE.InstancedBufferAttribute(o, 4)); g.setAttribute('aR', new THREE.InstancedBufferAttribute(q, 3)); g.instanceCount = n; g.boundingSphere = bx.expandByScalar(1).getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(keep(g), gm); m.name = 'grass ' + i; group.add(m); if (i !== N_ST + 4) noReflect.push(m); if (i === N_ST + 4) chunks.reeds = { m }; chunks.push({ m, n, c: g.boundingSphere, more: i >= N_ST + 5 ? i - N_ST - 5 + N_MAIN : -1 }); });
  }
  {
    const quad = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(quad, 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const p = [], c = []; halos.forEach(h => { p.push(h.p.x, h.p.y, h.p.z, h.r); c.push(h.c.r * h.a, h.c.g * h.a, h.c.b * h.a, h.st + (h.z ? 200 : 0)); }); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(p), 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(c), 4));
    mesh(g, mat({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec4 aP,aC; uniform float uHal[${N_ST}]; varying vec2 vQ; varying vec3 vC; void main(){ vQ=position.xy; float back=step(150.,aC.w); int s=int(aC.w-200.*back+.5); float on=1.; if(s<${N_ST}) on=uHal[s]; vec4 m=modelMatrix*vec4(aP.xyz,1.); float d=distance(m.xyz,cameraPosition); vC=aC.rgb*on*mix(smoothstep(4.,15.,d)*.93+.07,1.,back)*(1.+min(d*.032,2.2)); vec4 v=viewMatrix*m; if(back>.5) vC*=smoothstep(.57,1.,on)*1.25; v.xy+=position.xy*aP.w; v.z+=mix(.4,-1.9,back); gl_Position=projectionMatrix*v; }`, fragmentShader: `varying vec2 vQ; varying vec3 vC; void main(){ float r=length(vQ); float a=pow(max(1.-r,0.),2.6)*.95+.45*exp(-r*r*46.); a*=smoothstep(-.36,.06,vQ.y); gl_FragColor=vec4(vC*a,1.); ${GL_END} }` }), 'halos', 6).frustumCulled = false;
    const mg = new THREE.InstancedBufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(quad, 3)); mg.setIndex([0, 1, 2, 0, 2, 3]); const mp = [], r = rng(8); for (let i = 0; i < 13; i++) mp.push(-26 + r() * 40, .5 + r() * .5, -32 + r() * 46, 7 + r() * 8); mg.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(mp), 4));
    const mist = mesh(mg, mat({ transparent: true, depthWrite: false, vertexShader: `attribute vec4 aP; varying vec2 vQ; varying vec3 vP; varying float vF; void main(){ vQ=position.xy; vec3 c=aP.xyz; c.x+=sin(uT*.02+aP.w*9.)*4.; vec4 m=modelMatrix*vec4(c,1.); vec4 v=viewMatrix*m; vF=smoothstep(7.,22.,-v.z); v.xy+=position.xy*vec2(aP.w,1.05); vP=m.xyz; gl_Position=projectionMatrix*v; }`.replace('attribute', 'uniform float uT; attribute'), fragmentShader: GL_COMMON + `varying vec2 vQ; varying vec3 vP; varying float vF; void main(){ float n=texture2D(uNoise,vQ*vec2(.16,.07)+vP.xz*.03+uT*.002).r; float a=smoothstep(1.,.1,length(vQ))*smoothstep(.34,.75,n)*.34*vF; vec3 c=vec3(.10,.155,.235)+stationLight(vP+vec3(vQ.x*4.,.4,0.),vec3(0.,1.,0.),1.)*.25; gl_FragColor=vec4(c,a); ${GL_END} }` }), 'mist', 5); mist.frustumCulled = false; noReflect.push(mist);
  }
  const PW = 1280, PH = 720;
  function drawSheet(c, s, withTitle) {
    const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, '#fff6e4'); g.addColorStop(1, '#f7e6c8'); x.fillStyle = g; x.fillRect(0, 0, PW, PH);
    const r = rng(s.index + 40); x.globalAlpha = .05; x.strokeStyle = '#8a6234'; for (let i = 0; i < 260; i++) { const a = r() * PW, b2 = r() * PH, l = 10 + r() * 50, q = r() * TAU; x.beginPath(); x.moveTo(a, b2); x.quadraticCurveTo(a + Math.cos(q) * l * .5 + 6, b2 + Math.sin(q) * l * .5, a + Math.cos(q) * l, b2 + Math.sin(q) * l); x.stroke(); } x.globalAlpha = 1;
    if (!withTitle) return; x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#2b2119'; let fs = 104; do { x.font = `600 ${fs}px Assistant, "Segoe UI", Arial, sans-serif`; fs -= 4; } while (x.measureText(s.title).width > PW - 190); x.fillText(s.title, PW / 2, PH / 2 - 14); x.fillStyle = '#b5742c'; x.fillRect(PW / 2 - 46, PH / 2 + 74, 92, 5);
  }
  const sheetGeo = keep(new THREE.PlaneGeometry(3.2, 1.8));
  const blank = opts.titles === false && (() => { const c = document.createElement('canvas'); c.width = PW; c.height = PH; drawSheet(c, { index: 0 }, false); const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return { c, t }; })();
  stations.forEach((s, i) => {
    let c, t; if (blank) ({ c, t } = blank); else { c = document.createElement('canvas'); c.width = PW; c.height = PH; drawSheet(c, s, true); t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }
    const m = mesh(sheetGeo, mat({ side: THREE.DoubleSide, transparent: true, uniforms: { map: { value: t }, uI: { value: i }, uGain: { value: 1 } }, vertexShader: `varying vec2 vUv; varying vec3 vP; void main(){ vUv=uv; vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`, fragmentShader: GL_COMMON + `uniform sampler2D map; uniform float uOn[${N_ST}], uGain; uniform int uI; varying vec2 vUv; varying vec3 vP; void main(){ vec3 t=gl_FrontFacing?texture2D(map,vUv).rgb:vec3(1.,.90,.72); vec2 q=vUv-.5; float on=uOn[uI]; float v=1.-dot(q,q)*.55; vec3 c=t*mix(vec3(1.,.80,.56),vec3(1.,.95,.87),smoothstep(.4,1.,on))*(.05+.92*smoothstep(.56,.95,on))*v*uGain; if(!gl_FrontFacing) c*=vec3(.80,.62,.42); float seen=smoothstep(.585,.66,on); if(seen<.01) discard; gl_FragColor=vec4(air(c,vP),seen); ${GL_END} }` }), 'sheet ' + s.id, 3);
    m.position.copy(s.sheet.position); m.rotation.y = s.sheet.rotationY; s.sheet.mesh = m; s.sheet.canvas = c;
    s.sheet.setTexture = tex => { m.material.uniforms.map.value = tex || t; };
  });
  const redraw = title => blank ? 0 : stations.forEach(s => { drawSheet(s.sheet.canvas, s, title); s.sheet.mesh.material.uniforms.map.value.needsUpdate = true; });
  const swarm = opts.standIns === false ? {} : (() => {
    const n = 1000, r = rng(11), p = new Float32Array(n * 3), s = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p.set([r() * TAU, r(), Math.pow(r(), .6)], i * 3); s.set([r(), r() * TAU, .4 + r()], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 3));
    const st = stations.find(q => q.id === '11'), i = st.index, o = new THREE.Points(keep(g), keep(mat({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uI: { value: i } }, vertexShader: `attribute vec3 aS; uniform float uT,uPx,uOn[${N_ST}]; uniform int uI; varying float vA; void main(){ float on=uOn[uI]; float a=position.x+uT*.11*aS.z*(1.4-position.z), h=position.y; float r=(.16+1.05*smoothstep(0.,.8,h)*position.z); vec3 q=vec3(cos(a)*r,.15+h*2.35,sin(a)*r)+.09*vec3(sin(uT*aS.z+aS.y),cos(uT*.8*aS.z+aS.y*2.),sin(uT*.6*aS.z+aS.y*3.)); vec4 v=viewMatrix*modelMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; float b=.5+.5*sin(uT*(.6+aS.x)+aS.y*5.); vA=(.25+b*b)*(.3+.9*on); gl_PointSize=clamp(uPx*(16.+18.*aS.x)*2.2/-v.z,1.6,26.*uPx+2.); }`, fragmentShader: `varying float vA; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; gl_FragColor=vec4(vec3(1.,.72,.34)*(exp(-r*22.)*2.2+exp(-r*4.)*.22)*vA,1.); ${GL_END} }` }))); o.position.copy(st.objectSpot.position); o.frustumCulled = false; o.renderOrder = 7; o.name = 'swarm'; group.add(o); return o;
  })();
  const pages = opts.standIns === false ? {} : (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 340; const x = c.getContext('2d'); x.fillStyle = '#efe3ca'; x.fillRect(0, 0, 256, 340); x.fillStyle = '#2a241d'; x.fillRect(18, 18, 220, 8); x.fillRect(18, 38, 220, 30); x.fillRect(60, 76, 178, 18); for (let k = 0; k < 3; k++) for (let j = 0; j < 17; j++) { x.globalAlpha = .55; x.fillRect(18 + k * 76, 112 + j * 12.5, 66 - (j * 7 + k * 5) % 19, 3.5); } x.globalAlpha = .35; x.fillRect(94, 112, 142, 78);
    const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.PlaneGeometry(.3, .4, 3, 4), s = stations.find(q => q.id === '07b'), n = 15, r = rng(6), ig = new THREE.InstancedBufferGeometry(); ig.setAttribute('position', g.attributes.position); ig.setAttribute('uv', g.attributes.uv); ig.setIndex(g.index); const a = []; for (let i = 0; i < n; i++) a.push(r(), r(), r(), r()); ig.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(a), 4));
    const m = mesh(ig, mat({ side: THREE.DoubleSide, uniforms: { map: { value: t }, uI: { value: s.index } }, vertexShader: GL_COMMON + `attribute vec4 aS; varying vec2 vUv; varying vec3 vL; varying vec3 vP; mat3 rot(vec3 a){ vec3 s=sin(a),c=cos(a); return mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x)*mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y); }
      void main(){ vUv=uv; vec3 p=position; p.z+=.035*sin(p.y*9.+uT*1.7+aS.x*20.)+.05*p.x*p.x*8.; float k=fract(aS.x+uT*.018); float a=aS.y*6.28+k*3.4; float r=.35+k*1.7; vec3 c=vec3(cos(a)*r-.3,.75+pow(k,.8)*2.1+.08*sin(uT*.7+aS.z*9.),sin(a)*r*.7-.35); float f=smoothstep(0.,.1,k)*smoothstep(1.,.86,k);
        mat3 R=rot(vec3(-.5+sin(uT*.31+aS.z*20.)*.7,aS.w*6.+uT*.12,sin(uT*.23+aS.w*9.)*.5)); vec4 w=modelMatrix*vec4(c+R*p*f,1.); vP=w.xyz; vec3 n=R*vec3(0.,0.,1.); vL=nightLight(n)+stationLight(vP,n,1.)*1.1; gl_Position=projectionMatrix*viewMatrix*w; }`, fragmentShader: GL_COMMON + `uniform sampler2D map; varying vec2 vUv; varying vec3 vL,vP; void main(){ gl_FragColor=vec4(air(texture2D(map,vUv).rgb*vL,vP),1.); ${GL_END} }` }), 'loose pages'); m.position.copy(s.objectSpot.position); m.rotation.y = s.objectSpot.rotationY; m.frustumCulled = false; return m;
  })();
  const labels = new THREE.Group(); labels.visible = false; labels.name = 'labels'; group.add(labels); noReflect.push(labels);
  const drawLabel = (c, s) => { const x = c.getContext('2d'); x.clearRect(0, 0, 768, 128); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; let fs = 58; do { x.font = `600 ${fs}px Assistant, "Segoe UI", Arial, sans-serif`; fs -= 2; } while (x.measureText(s.title).width > 730); x.shadowColor = 'rgba(4,8,20,.95)'; x.shadowBlur = 14; x.fillStyle = '#fff0d6'; for (let i = 0; i < 3; i++) x.fillText(s.title, 384, 64); };
  stations.forEach(s => { const c = document.createElement('canvas'); c.width = 768; c.height = 128; drawLabel(c, s); const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const q = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false, toneMapped: false }))); q.scale.set(.2, .2 / 6, 1); q.position.copy(s.sheet.position).add(V(0, ({ '07g': 6, '10c': 3.4, '11': 5.4, '07h': 2.6 })[s.id] || 1.7, 0)); q.renderOrder = 50; q.userData = { c, s }; labels.add(q); });
  const rig = new THREE.Group(); rig.name = 'lights for guests'; const hemi = new THREE.HemisphereLight(0x5f86c4, 0x1b1c22, .75), key = new THREE.DirectionalLight(0x9fbbe8, .5), pA = new THREE.PointLight(0xffc27a, 0, 16, 1.6), pB = pA.clone(); key.position.set(45, 75, -35); rig.add(hemi, key, pA, pB); if (opts.lights !== false) group.add(rig);
  let current = -1, target = -5, front = -5; const on = new Array(N_ST).fill(0), goal = new Array(N_ST).fill(.5), open = stations.map((_, i) => i < N_MAIN), held = new Set();
  const indexOf = id => stations.findIndex(s => s.id === id), wayOn = new Array(N_WAY).fill(0), wayGoal = new Array(N_WAY).fill(0);
  let order = STATIONS.map((_, i) => i);
  function setRoute(ids) {
    const l = ids && ids.map(indexOf).filter(i => i >= 0); order = l && l.length ? l : STATIONS.map((_, i) => i); if (!order.includes(N_MAIN - 1)) order.push(N_MAIN - 1);
    open.fill(false); order.forEach(i => open[i] = true); const w = U.uOpen.value; w.fill(0); order.forEach(i => { for (let k = stations[i].layout.way || 0; k; k = L.ways[k - 1].from.way) w[k] = 1; }); trails.visible = w.some(x => x);
    chunks.forEach(c => { if (c.more >= 0) c.m.visible = open[c.more]; }); stations.forEach((_, i) => seen(i)); litUpTo(current, { instant: true });
  }
  const seen = i => { const m = stations[i].sheet.mesh; if (m) m.visible = open[i] && !held.has(i); };
  function litUpTo(i, o = {}) {
    current = clamp(Math.round(i), -1, N_ST - 1); const p = order.indexOf(current); let far = current >= 0 && current < N_MAIN ? stations[current].u + 6.5 : current < 0 ? stations[0].u + 4 : 0;
    order.forEach((k, q) => { if (q <= p && k < N_MAIN) far = Math.max(far, stations[k].u + 6.5); });
    if (current >= N_MAIN) { let k = stations[current].layout.way; while (L.ways[k - 1].from.way) k = L.ways[k - 1].from.way; far = Math.max(far, L.ways[k - 1].from.u + 1); }
    target = current === N_MAIN - 1 ? L.length + 6 : far;
    goal.forEach((_, k) => { const q = order.indexOf(k); goal[k] = !open[k] ? 0 : k === current ? 1 : q >= 0 && q < p ? .72 : q === p + 1 ? .56 : .5; });
    wayGoal.fill(0); order.forEach((k, q) => { if (q <= p) for (let w = stations[k].layout.way || 0; w; w = L.ways[w - 1].from.way) wayGoal[w] = 1; });
    if (o.all) { goal.forEach((_, k) => goal[k] = open[k] ? .78 : 0); target = L.length + 6; wayGoal.forEach((_, k) => wayGoal[k] = U.uOpen.value[k]); }
    if (target - front > 45) front = target - 14;
    if (o.instant) { front = target; goal.forEach((g, k) => on[k] = g); wayGoal.forEach((g, k) => wayOn[k] = g); }
    const s = stations[Math.max(0, current)], n = stations[Math.min(N_ST - 1, current + 1)]; pA.position.copy(s.light.position); pB.position.copy(n.light.position); pA.color.copy(s.light.color); pB.color.copy(n.light.color);
  }
  const DIM = ['lamp', 'field', 'path', 'sky', 'stars', 'curtains'], full = { lamp: 1, field: 1, path: 1, sky: 1, stars: 1, curtains: 1 }, dimNow = { ...full }, dimFrom = { ...full }; let dimTo = { ...full }, dimK = 1, dimMs = 900;
  function dim(d, instant) {
    const x = { ...full, ...(d || {}) }; if (d) { if (d.sky !== undefined) { if (d.stars === undefined) x.stars = d.sky; if (d.curtains === undefined) x.curtains = d.sky; if (d.field === undefined) x.field = d.sky; } else if (d.curtains === undefined && d.lamp < .5) x.curtains = .2; }
    if (DIM.every(k => x[k] === dimTo[k]) && !instant) return; Object.assign(dimFrom, dimNow); dimTo = Object.fromEntries(DIM.map(k => [k, +x[k]])); dimMs = Math.max(1, d?.ms ?? 1200); dimK = instant ? 1 : 0; if (instant) Object.assign(dimNow, dimTo);
  }
  const eff = new Array(N_ST).fill(0), D3 = V(0, 0, 0);
  function pick(x, y, z) {
    const list = lamps.filter(l => l.i < 0 || open[l.i]); let edge = Infinity;
    if (list.length > N_L) { D3.set(x, y, z); list.forEach(l => l.d = l.p.distanceTo(D3)); list.sort((a, b) => a.d - b.d); edge = list[N_L].d; list.length = N_L; }
    for (let k = 0; k < N_L; k++) { const l = list[k], p = U.uLP.value[k], c = U.uLC.value[k]; if (!l) { p.set(0, -99, 0); c.set(0, 0, 0); continue; } const q = (l.i < 0 ? dimNow.field : eff[l.i] * 1.55) * (edge < Infinity ? 1 - sm(edge * .82, edge, l.d) : 1); p.copy(l.p); c.set(l.c.r * q, l.c.g * q, l.c.b * q); }
  }
  function update(dt, t) {
    U.uT.value = t; const k = 1 - Math.exp(-dt * 1.8);
    if (dimK < 1) { dimK = Math.min(1, dimK + dt * 1000 / dimMs); const e = dimK * dimK * (3 - 2 * dimK); DIM.forEach(n => dimNow[n] = lerp(dimFrom[n], dimTo[n], e)); } U.uDim.value.set(dimNow.curtains, dimNow.path, dimNow.sky, dimNow.stars);
    on.forEach((v, i) => { on[i] = v + (goal[i] - v) * k; const f = 1 + .025 * Math.sin(t * 1.3 + i * 2.1) + .015 * Math.sin(t * 3.1 + i); U.uOn.value[i] = on[i] * f; U.uHal.value[i] = eff[i] = on[i] * f * (i === current ? dimNow.lamp : dimNow.field); });
    wayOn.forEach((v, i) => { wayOn[i] = v + (wayGoal[i] - v) * k; U.uWay.value[i] = wayOn[i]; });
    front = target > front ? Math.min(target, front + Math.max(2.2, (target - front) * 1.15) * dt) : target; U.uProg.value = front; U.uRun.value += ((target - front > .05 ? 1 : 0) - U.uRun.value) * (1 - Math.exp(-dt * 3));
    pA.intensity = 9 * on[Math.max(0, current)]; pB.intensity = 9 * on[Math.min(N_ST - 1, current + 1)]; tape.update(dt, t);
    const f = (t % 23) / 1.1, id = Math.floor(t / 23), m = falling.material.uniforms; falling.visible = f < 1 && id > 0 && dimNow.sky > .6; if (falling.visible) { const r = rng(id * 77 + 1), a = -1.2 + r() * 1.7; m.uK.value = f; m.uA.value.set(Math.sin(a), .62 + r() * .3, -Math.cos(a)).normalize(); m.uB.value.set(Math.sin(a - .35 - r() * .3), .28, -Math.cos(a - .4)).normalize(); }
  }
  const tape = (() => {
    const first = stations[indexOf('07g')], bells = stations[indexOf('07h')], METRES = 91.5;
    const line = [], S = .3, side = 1.13, f = new THREE.Matrix4().makeRotationY(first.stand.rotationY).setPosition(first.stand.position), out = (x, y, z) => V(x, y, z).applyMatrix4(f), r = rng(31);
    const edge = u => { const p = L.at(u), q = L.at(Math.min(L.length, u + .6)), d = q.clone().sub(p).setY(0).normalize(), w = side + .10 * Math.sin(u * .9) + .05 * Math.sin(u * 2.3), x = p.x - d.z * w, z = p.z + d.x * w; return V(x, Math.max(L.height(x, z), p.y) + .035, z); };
    const a = out(-.243, .752, .142), b = out(-.335, .668, .190), b2 = out(-.425, .632, .215), b3 = out(-.446, .54, .225), c = out(-.452, .06, .235), u1 = L.nearestU(c.x, c.z) + 2.6, e = edge(u1), way = new THREE.CatmullRomCurve3([a, b, b2, b3, c, ...[.3, .62].map(k => { const p = c.clone().lerp(e, k); p.y = L.height(p.x, p.z) + .05; return p; }), e], false, 'centripetal');
    for (const p of way.getSpacedPoints(80)) line.push(p); let len = way.getLength(); for (let u = u1 + S; len < METRES && u < L.length; u += S) { const p = edge(u); len += p.distanceTo(line[line.length - 1]); line.push(p); }
    const ribbon = (pts, wide, kind, k0 = 0) => { let s = 0; const pos = [], dat = [], idx = [], T = V(0, 0, 0); pts.forEach((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)]; if (i) s += p.distanceTo(o); T.copy(q).sub(o).normalize(); const tw = Math.sin(s * .8 + k0) * .5 + Math.sin(s * .31 + 2) * .35, n = V(-T.z, 0, T.x).normalize().multiplyScalar(Math.sin(tw)).add(V(0, Math.cos(tw), 0)).multiplyScalar(wide / 2); for (const g of [-1, 1]) { pos.push(p.x + n.x * g, p.y + n.y * g + wide * .32, p.z + n.z * g); dat.push(s, g, kind); } if (i) { const q0 = P0 + i * 2; idx.push(q0 - 2, q0, q0 - 1, q0 - 1, q0, q0 + 1); } }); P0 += pts.length * 2; return { pos, dat, idx, s }; };
    let P0 = 0; const main = ribbon(line, .030, 0), parts = [main];
    const bf = new THREE.Matrix4().makeRotationY(bells.stand.rotationY).setPosition(bells.stand.position), join = [];
    [[-.21, 1], [.21, 2]].forEach(([x, kind]) => { const s0 = V(x, .752, .0).applyMatrix4(bf), s1 = V(x * 1.9, .70, .20).applyMatrix4(bf), s2 = V(x * 1.9, .05, .24).applyMatrix4(bf); let best = null, bd = 1e9; line.forEach(p => { const d = p.distanceTo(s2) + (kind - 1) * .001; if (d < bd) { bd = d; best = p; } }); const k = line.indexOf(best) + (kind === 1 ? 0 : 5), t = line[Math.min(line.length - 1, k)], mid = [.35, .7].map(m => { const p = s2.clone().lerp(t, m); p.x += (r() - .5) * .3; p.z += (r() - .5) * .3; p.y = L.height(p.x, p.z) + .04; return p; }); join.push(ribbon(new THREE.CatmullRomCurve3([s0, s1, s2, ...mid, t], false, 'centripetal').getSpacedPoints(30), kind === 1 ? .020 : .012, kind)); });
    parts.push(...join); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(parts.flatMap(p => p.pos), 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(parts.flatMap(p => p.dat), 3)); g.setIndex(parts.flatMap(p => p.idx));
    const u = { uReach: { value: 0 }, uBlue: { value: 0 }, uThread: { value: new THREE.Vector2(0, 0) }, uLenS: { value: new THREE.Vector2(join[0].s, join[1].s) } };
    const m = mesh(g, mat({ side: THREE.DoubleSide, uniforms: u, vertexShader: 'attribute vec3 aT; varying vec3 vT,vP; void main(){ vT=aT; vP=(modelMatrix*vec4(position,1.)).xyz; vec4 v=viewMatrix*vec4(vP,1.); gl_Position=projectionMatrix*v; }', fragmentShader: GL_COMMON + `varying vec3 vT,vP; uniform float uReach,uBlue; uniform vec2 uThread;
      void main(){ int k=int(vT.z+.5); if(k==0&&vT.x>uReach) discard; if(k==1&&uThread.x<.01||k==2&&uThread.y<.01) discard;
        vec3 gold=vec3(1.,.60,.20), blue=vec3(.10,.36,.95); vec3 c=mix(gold,blue,uBlue); float a=.62; float run=0.;
        if(k==0){ a=mix(.55,.40,uBlue)+.16*sin(vT.x*2.1+sin(vT.x*.7)); run=exp(-pow(fract((vT.x-uT*1.1)/11.5)-.5,2.)*900.); a+=run*1.1; a*=smoothstep(uReach,uReach-.25,vT.x); }
        else { float lamps=pow(.5+.5*sin(vT.x*38.-uT*1.4),10.); a=.10+lamps*(k==1?1.5:1.1); a*=k==1?uThread.x:uThread.y; c=gold; }
        float rim=.72+.28*abs(vT.y); gl_FragColor=vec4(air(c*a*rim*mix(.45,1.,uDim.y),vP),1.); ${GL_END} }` }), 'tape'); m.frustumCulled = false; m.visible = false; noReflect.push(m);
    const now = { reach: 0, blue: 0, a: 0, b: 0 }, want = { ...now };
    return { mesh: m, metres: main.s, line, state: now, want,
      set(o, jump) { Object.assign(want, o); if (jump) Object.assign(now, want); },
      update(dt) { const go = (k, sec) => { const d = want[k] - now[k]; if (d) now[k] += Math.sign(d) * Math.min(Math.abs(d), dt / sec); }; go('reach', 2.6); go('blue', 1.6); go('a', 1.2); go('b', 1.6); u.uReach.value = (1 - Math.pow(1 - now.reach, 1.6)) * main.s; u.uBlue.value = now.blue; u.uThread.value.set(now.a, now.b); m.visible = now.reach > 0 || now.a > 0 || now.b > 0; } };
  })();
  const cp = new THREE.Vector3();
  function thin(camera) { cp.setFromMatrixPosition(camera.matrixWorld); pick(cp.x, cp.y, cp.z); for (const c of chunks) { const d = Math.max(0, cp.distanceTo(c.c.center) - c.c.radius * .8); c.m.geometry.instanceCount = Math.ceil(c.n * lerp(1, .24, sm(5, 42, d))); } }
  dome.onBeforeRender = (r, s, c) => { bake(r); if (!mirroring) thin(c); };
  const AU = 7.2, ay = L.at(AU), arrival = { position: V(ay.x, ay.y + 1.95, ay.z), target: V(ay.x - 1.2, ay.y + 1.3, ay.z - 40), fov: 50 };
  const end = stations[N_MAIN - 1], back = { position: V(-25, L.height(-25, -60) + 7.6, -63), target: V(9, .6, 14), fov: 46 };
  const q = (p, t) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(p, t, V(0, 1, 0)));
  const shotOf = i => i === 'arrival' || i < 0 ? { ...arrival, u: AU } : i === 'back' ? { ...back, u: L.last } : { ...stations[i].shot, u: stations[i].u, way: stations[i].layout.way || 0 };
  function over(a, z) {
    const N = [], put = (way, u) => { let i = N.findIndex(n => n.way === way && Math.abs(n.u - u) < 1e-6); if (i < 0) i = N.push({ way, u, d: Infinity, from: -1, by: 0 }) - 1; return i; }, joins = [];
    const A = put(a.way || 0, a.u), Z = put(z.way || 0, z.u); L.ways.forEach(w => { joins.push([put(w.index, 0), put(w.from.way, w.from.u)]); if (w.to) joins.push([put(w.index, w.length), put(w.to.way, w.to.u)]); });
    N[A].d = 0; const todo = new Set(N.keys());
    while (todo.size) { let i = -1; for (const k of todo) if (i < 0 || N[k].d < N[i].d) i = k; todo.delete(i); if (i === Z || N[i].d === Infinity) break; for (const k of todo) if (N[k].way === N[i].way) { const d = N[i].d + Math.abs(N[k].u - N[i].u); if (d < N[k].d) Object.assign(N[k], { d, from: i }); } for (const [p, q] of joins) { const k = p === i ? q : q === i ? p : -1; if (k >= 0 && todo.has(k) && N[i].d < N[k].d) Object.assign(N[k], { d: N[i].d, from: i }); } }
    const legs = []; for (let k = Z; N[k].from >= 0; k = N[k].from) { const f = N[N[k].from]; if (f.way === N[k].way) legs.unshift([f.way, f.u, N[k].u]); }
    const length = legs.reduce((s, l) => s + Math.abs(l[2] - l[1]), 0), raw = s => { s = clamp(s, 0, length); for (const l of legs) { const n = Math.abs(l[2] - l[1]); if (s <= n || l === legs[legs.length - 1]) return L.onWay(l[0], l[1] + Math.sign(l[2] - l[1]) * Math.min(s, n)); s -= n; } return L.onWay(a.way || 0, a.u); };
    const at = s => { const r = Math.min(2.2, s, length - s); if (r < .05) return raw(s); const p = V(0, 0, 0); for (let i = -3; i <= 3; i++) p.add(raw(s + r * i / 3)); return p.multiplyScalar(1 / 7); };
    const dir = (p, t) => { const x = t.x - p.x, y = t.y - p.y, k = t.z - p.z; return { yaw: Math.atan2(x, -k), pitch: Math.atan2(y, Math.hypot(x, k)) }; }, short = d => Math.atan2(Math.sin(d), Math.cos(d)), turn = (m, n, k) => ({ yaw: m.yaw + short(n.yaw - m.yaw) * k, pitch: lerp(m.pitch, n.pitch, k) });
    return { length, at, legs, walk(a, z, da, dz) {
      const out = { position: V(0, 0, 0), quaternion: new THREE.Quaternion(), fov: 40, u: a.u, way: a.way || 0 }, d0 = dir(a.position, a.target), d1 = dir(z.position, z.target), aim = V(0, 0, 0);
      return { seconds: clamp(length / 4.1, 3, 5.2), length, at(k) {
        const e = ease(k), s = e * length; out.position.copy(at(s)).add(da.clone().lerp(dz, sm(0, 1, e))); const n = at(Math.min(length, s + 7)), rest = Math.hypot(n.x - out.position.x, n.z - out.position.z); n.y += EYE - .1;
        let d = rest < 1.5 ? d1 : turn(dir(out.position, n), d1, 1 - sm(1.5, 5, rest)); d = turn(turn(d0, d, sm(0, .42, k)), d1, sm(.45, 1, k));
        aim.set(out.position.x + Math.sin(d.yaw) * Math.cos(d.pitch) * 8, out.position.y + Math.sin(d.pitch) * 8, out.position.z - Math.cos(d.yaw) * Math.cos(d.pitch) * 8); out.quaternion.copy(q(out.position, aim)); out.fov = lerp(a.fov, z.fov, e) + Math.sin(Math.PI * e) * 4; return out; } };
    } };
  }
  function travel(from, to) {
    const a = shotOf(from), z = shotOf(to), qa = q(a.position, a.target), qz = q(z.position, z.target), pa = L.onWay(a.way || 0, a.u), pz = L.onWay(z.way || 0, z.u), da = a.position.clone().sub(pa), dz = z.position.clone().sub(pz), net = a.way || z.way ? over(a, z) : null, len = net ? net.length : Math.abs(z.u - a.u), dir = Math.sign(z.u - a.u) || 1;
    if (len > 75) {
      const pa0 = a.position, pz0 = to === 'arrival' ? z.position.clone().add(V(0, .1, 0)) : z.position, away = V(pz0.x - pa0.x, 0, pz0.z - pa0.z), far = away.length(); away.normalize();
      const top = 13 + Math.min(12, far * .09), g = (k, up) => { const p = pa0.clone().lerp(pz0, k); p.y = Math.max(pa0.y, pz0.y) * .5 + up; return p; };
      const c = new THREE.CatmullRomCurve3([pa0, pa0.clone().addScaledVector(away, -3).add(V(0, .7, 0)), g(.07, top * .28), g(.26, top * .8), g(.5, top), g(.8, top * .72), pz0], false, 'centripetal');
      const qe = to === 'arrival' ? q(z.position, z.position.clone().add(V(-.5, -.4, 8))) : qz, aim = V(0, 0, 0), qm = new THREE.Quaternion(), o = { position: V(0, 0, 0), quaternion: new THREE.Quaternion(), fov: 45, u: a.u };
      return { seconds: clamp(len / 26, 6.5, 9.5), length: len, at(k) {
        const e = ease(k); o.position.copy(c.getPoint(e)); o.u = lerp(a.u, z.u, e);
        aim.copy(away).multiplyScalar(30).add(o.position); aim.y -= 30 * clamp((o.position.y - 4) / Math.max(30, Math.hypot(pz0.x - o.position.x, pz0.z - o.position.z)), .03, .27); qm.copy(q(o.position, aim));
        o.quaternion.copy(qa).slerp(qm, sm(.02, .34, k)).slerp(qe, sm(.66, .97, k)); o.fov = lerp(a.fov, z.fov, e) + Math.sin(Math.PI * e) * 10; return o; } };
    }
    if (net) return net.walk(a, z, da, dz);
    const out = { position: V(0, 0, 0), quaternion: new THREE.Quaternion(), fov: 40, u: a.u }, qm = new THREE.Quaternion(), ahead = V(0, 0, 0);
    return { seconds: clamp(len / 4.1, 3, 5.2), length: len, at(k) {
      const e = ease(k), u = lerp(a.u, z.u, e), p = L.at(u); out.u = u; out.position.copy(p).add(da.clone().lerp(dz, sm(0, 1, e))); ahead.copy(L.at(clamp(u + dir * 8, 0, L.length))); ahead.y += EYE - .1; if (ahead.distanceToSquared(out.position) < 4) ahead.copy(z.target); qm.copy(q(out.position, ahead));
      out.quaternion.copy(qa).slerp(qm, sm(0, .42, k)).slerp(qz, sm(.40, 1, k)); out.fov = lerp(a.fov, z.fov, e) + Math.sin(Math.PI * e) * 4; return out; } };
  }
  setRoute(null); litUpTo(-1, { instant: true }); update(0, 0); pick(GATE[0], 4, GATE[1]);
  return Object.assign(api, {
    group, stations, update, litUpTo, travel, shots: { arrival, back }, layout: L, height: L.height,
    path: { length: L.length, at: L.at }, tape, dim, dimmed: dimNow, setRoute, isOpen: i => open[i], ways: L.ways, indexOf,
    occupy(i, v) { if (v) held.add(i); else held.delete(i); seen(i); }, get progress() { return front; }, setProgress(u) { front = target = u; U.uProg.value = u; },
    setLabels(v) { labels.visible = !!v; }, setSheetTitles(v) { redraw(!!v); }, refreshText() { redraw(true); labels.children.forEach(s => { drawLabel(s.userData.c, s.userData.s); s.material.map.needsUpdate = true; }); },
    setStandIn(i, v) { U.uShow.value[i] = v ? 1 : 0; if (stations[i].id === '11') swarm.visible = v; if (stations[i].id === '07b') pages.visible = v; },
    dispose() { bin.forEach(x => x.dispose && x.dispose()); bin.clear(); group.removeFromParent(); }
  });
}
root.wonders = { create, STATIONS, MORE, LOOPS, _layout: makeLayout };
})();
