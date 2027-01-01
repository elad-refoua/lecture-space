
window.JourneyWalkers = (() => {
 'use strict';
 const here = (document.currentScript?.src || '').split('?')[0].replace(/walkers\.js$/, '') || 'engine/figures/';
 const K = window.JourneyKit, { T, V, clamp } = K, P = window.JourneyPlaces, C = window.JourneyCompany, Y = V(0, 1, 0), J = () => window.JOURNEY, F = () => window.JourneyLookdev.figure;
 const asked = new URLSearchParams(location.search).get('walkers'), on = () => asked !== null ? asked === '1' : (typeof S !== 'undefined' && S.d || null)?.journey?.walkers === true;
 const IDS = ['zohar-elyoseph', 'dorit-hadar-shoval', 'yuval-haber', 'karen-yirmiya', 'peter-fonagy', 'eshkol-rafaeli', 'gunther-meinlschmidt', 'hadar-dery', 'david-piterman', 'ziv-ben-zion', 'yuval-holzman', 'tal-elyoseph'];
 const LIFE = {}; let GROUND = {}, ready = false, asking = null, cast = IDS;
 const living = id => Object.values(window.JourneyLife || {}).some(w => Object.values(w).some(q => q.people?.[id])) || (S.d?.slides || []).some(a => !a.hidden && a.stage?.walkers?.some(q => q.cast === id && q.do !== 'away'));
 function ask() {
  if (asking || !on()) return; const heads = window.JourneyHeads?.on(), get = f => K.load(here + f), missing = () => cast.filter(id => !window.JourneyFigureW?.[id]);
  asking = Promise.all([get('walking/life.js'), get('walking/ground.js'), ...heads ? [get('heads/far.js')] : []]).then(() => { cast = IDS.filter(living); return Promise.all(heads ? cast.map(id => get('heads/' + id + '.w.js')) : []) }).then(() => Promise.all(missing().map(id => get('walking/' + id + '.w.js')))).then(() => {
   for (const [w, l] of Object.entries(window.JourneyLife || {})) { LIFE[w] = {}; for (const [n, q] of Object.entries(l)) if (typeof q !== 'string') LIFE[w][n] = Object.assign(q, { name: n }); for (const [n, q] of Object.entries(l)) if (typeof q === 'string') LIFE[w][n] = LIFE[w][q] }
   GROUND = window.JourneyWalkFloors || {}; ready = !missing().length; if (!ready) return console.warn('walkers: no body for ' + missing().join(', '));
   try { const item = current(); if (item && S.show && S.d?.spatial && !S.busy && J().init()) { coming = item.uid; come(J().stop(item), true) } } catch (e) { console.warn('walkers: ' + e.message) }
  })
 }
 const live = () => on() && (ready || (ask(), false));
 const wants = window.JourneyPainted.wants; window.JourneyPainted.wants = c => !(c && on() && IDS.includes(c.id)) && wants(c);
 function material(place) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0, side: T.DoubleSide, shadowSide: T.DoubleSide, flatShading: true });
  m.name = 'journey-walker'; m.customProgramCacheKey = () => 'journey-walker';
  m.onBeforeCompile = s => {
   Object.assign(s.uniforms, place);
   s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aAux;\nvarying vec3 vBind;\nvarying vec2 vAux;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBind=position;vAux=aAux;');
   s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBind;varying vec2 vAux;uniform vec3 plA,plAd,plB,plBd,plUp;uniform float plLow;uniform vec4 plHaze;')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vAux.x<.5?.96:vAux.x<1.5?.74:vAux.x<2.5?.78:.56;')
    .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=vAux.y;reflectedLight.directSpecular*=vAux.y*vAux.y;reflectedLight.indirectSpecular*=vAux.y;
  {vec3 wn=inverseTransformDirection(normal,viewMatrix);float up=max(vBind.y-.7,0.);
   vec3 pl=plA*exp(-up*plLow)*(.34+.66*max(dot(wn,plAd)*.7+.3,0.))+plB*max(dot(wn,plBd)*.8+.2,0.)+plUp*(.5-.5*wn.y)*exp(-vBind.y*1.25);
   reflectedLight.indirectDiffuse+=diffuseColor.rgb*pl*vAux.y;}`)
    .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,plHaze.rgb,plHaze.a);\n#include <opaque_fragment>')
  };
  return m
 }
 const people = new Map(), GAIT = { 'dorit-hadar-shoval': { stride: .80, sway: 1.1, arms: .8, stance: .036 }, 'karen-yirmiya': { stride: .92, sway: 1.1, arms: .85, stance: .040 }, 'peter-fonagy': { stride: .92, bounce: .8, sway: .8, arms: .75 } };
 function person(id) {
  let p = people.get(id); if (p) return p;
  const file = window.JourneyFigureW[id], e = F().dress({ ...file.look, look: { ...file.look.look, gait: GAIT[id] || {} } }), b = file.body, all = window.JourneyFigureBaked = window.JourneyFigureBaked || {};
  b.S = b.S || window.JourneyFigureBody.skeleton(e);
  if (b.joints.some((q, i) => q.some((v, k) => Math.abs(v - b.S.P[i][k]) > .002))) console.warn('walkers: ' + id + ' was made for other joints: run bind_walk.py');
  for (const l of ['near', 'mid', 'far']) all[F().bakeKey(e, F().LOD[l])] = b;
  const f = F().create(T, e, { lod: 'near', label: false, receiveShadow: true }), old = f.mesh.material; f.mesh.material = material(f.place); old.dispose(); if (b.head) window.JourneyHeads.dress(T, f, { id, mesh: f.mesh, place: f.place, head: b.head });
  const parts = [simpler(f.mesh, 'body', id), f.head && simpler(f.head.mesh, 'head', id)].filter(Boolean), show = { value: 1 };
  for (const m of [f.mesh.material, f.head?.mesh.material]) if (m) softly(m, show);
  const root = new T.Group(); root.name = 'walker:' + id; root.userData.person = id; root.add(f.group);
  p = { id, f, e, root, w: null, on: false, scene: null, way: null, at: 0, walking: false, eyes: { local: V() }, slot: -1, next: null, level: 0, show, detail(n) { if (n !== p.level) { p.level = n; for (const q of parts) q(n) } } };
  Object.defineProperty(root, 'visible', { configurable: true, get: () => p.on && !!p.w?.root.visible, set() { } });
  people.set(id, p); J().scene.add(root); return p
 }
 function softly(m, show) {
  const own = m.onBeforeCompile, key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + '-soft';
  m.onBeforeCompile = s => { own(s); s.uniforms.pShow = show; s.fragmentShader = 'uniform float pShow;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(pShow<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=pShow)discard;') }
 }
 function simpler(mesh, part, id) {
  const q = window.JourneyFigureFar?.[id]?.[part], g = mesh.geometry, ix = g.index; if (!q) return null;
  if (g.attributes.position.count !== q[0] || ix.count !== q[1] * 3) { console.warn('walkers: far.js was made for another ' + part + ' of ' + id + ': run far.py'); return null }
  const [mid, far] = [q[2], q[3]].map(s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Uint16Array(u.buffer) }), n = ix.count, all = new ix.array.constructor(n + mid.length + far.length);
  all.set(ix.array); all.set(mid, n); all.set(far, n + mid.length); g.setIndex(new T.BufferAttribute(all, 1));
  const part3 = [[0, n], [n, mid.length], [n + mid.length, far.length]]; let now = 0; g.setDrawRange(0, n);
  mesh.onBeforeShadow = () => g.setDrawRange(...part3[Math.max(1, now)]); mesh.onAfterShadow = () => g.setDrawRange(...part3[now]);
  return n => { now = n; g.setDrawRange(...part3[n]) }
 }
 const turnOf = w => Math.atan2(w.matrix.elements[8], w.matrix.elements[10]), out = (w, q, y) => V(q[0], y, q.at(-1)).applyMatrix4(w.matrix);
 const ways = new Map(), hypot = Math.hypot, length = l => l.reduce((a, q, i) => i ? a + hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) : 0, 0);
 const grids = new Map(), nameOf = (w, sc) => w.id + '/' + sc.name, slidesOf = (w, sc) => (S.d?.slides || []).filter(q => !q.hidden && q.stage?.world === w.id && LIFE[w.id]?.[q.stage.station] === sc);
 const inWorld = (w, q, p) => { const s = w.raw.stations[q.stage.station], a = s?.at || [0, 0, 0], c = Math.cos(s?.yaw || 0), k = Math.sin(s?.yaw || 0); return [a[0] + c * p[0] + k * p[1], a[2] - k * p[0] + c * p[1]] };
 const plates = (w, sc) => slidesOf(w, sc).filter(q => q.stage.plate).map(q => [...inWorld(w, q, [q.stage.plate[0], q.stage.plate[2]]), .3]);
 function solidOf(w, sc) {
  if (grids.has(sc)) return grids.get(sc);
  if (w.id === 'garden') { const land = C.land(w).solid, more = [...plates(w, sc), ...(sc.avoid || [])], solid = (x, z) => land(x, z) || more.some(([a, b, q]) => hypot(x - a, z - b) < q + P.GAP); solid.box = [-14, -14, 28, 28]; grids.set(sc, solid); return solid }
  let g = GROUND[nameOf(w, sc)]; if (sc.room) { const [a, b, c, d] = sc.room; g = { x0: a, z0: b, D: .5, N: Math.floor((c - a) / .5), H: Math.floor((d - b) / .5), shut: new Uint8Array(9999) } } else if (g) { const r = atob(g.shut); g = { ...g, shut: Uint8Array.from(r, q => q.charCodeAt(0)) } } else g = ground(w, sc);
  const { x0, z0, N, H, D, shut } = g, round = [...plates(w, sc), ...(sc.avoid || [])];
  const [b0, b1, b2, b3] = sc.bounds || [-99, -99, 99, 99], solid = (x, z) => { if (x < b0 || x > b2 || z < b1 || z > b3) return true; const i = Math.floor((x - x0) / D), j = Math.floor((z - z0) / D); return i < 0 || j < 0 || i >= N || j >= H || !!(shut[(j * N + i) >> 3] >> ((j * N + i) & 7) & 1) || round.some(([a, b, q]) => hypot(x - a, z - b) < q + P.GAP) }; solid.box = [x0, z0, N * D, H * D]; grids.set(sc, solid); return solid
 }
 function ground(w, sc) {
  const pts = Object.values(sc.people).flatMap(q => q.loop.map(s => s.at)), M = 5, D = .12, x0 = Math.min(...pts.map(q => q[0])) - M, z0 = Math.min(...pts.map(q => q[1])) - M, N = Math.ceil((Math.max(...pts.map(q => q[0])) + M - x0) / D), H = Math.ceil((Math.max(...pts.map(q => q[1])) + M - z0) / D), raw = new Uint8Array(N * H), shut = new Uint8Array(N * H), lo = (sc.y || 0) + .22, hi = (sc.y || 0) + 1.65, back = (w.root.updateWorldMatrix(true, true), w.root.matrixWorld.clone().invert()), m = new T.Matrix4(), one = new T.Matrix4(), a = V(), b = V(), c = V();
  const mark = (x, y, z) => { if (y < lo || y > hi) return; const i = Math.floor((x - x0) / D), j = Math.floor((z - z0) / D); if (i >= 0 && j >= 0 && i < N && j < H) raw[j * N + i] = 1 };
  const mesh = (g, m) => { const p = g.attributes.position, ix = g.index, n = (ix || p).count; for (let k = 0; k < n; k += 3) {
   const q = i => ix ? ix.getX(k + i) : k + i; a.fromBufferAttribute(p, q(0)).applyMatrix4(m); b.fromBufferAttribute(p, q(1)).applyMatrix4(m); c.fromBufferAttribute(p, q(2)).applyMatrix4(m);
   if (Math.max(a.y, b.y, c.y) < lo || Math.min(a.y, b.y, c.y) > hi || Math.max(a.x, b.x, c.x) < x0 || Math.min(a.x, b.x, c.x) > x0 + N * D || Math.max(a.z, b.z, c.z) < z0 || Math.min(a.z, b.z, c.z) > z0 + H * D) continue;
   const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z, ny = Math.abs(uz * vx - ux * vz), nl = Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx); if (nl > 4 && ny > .8 * nl) continue;
   const l = Math.min(90, Math.max(1, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / .1))); for (let i = 0; i <= l; i++) for (let j = 0; j <= l - i; j++) { const u = i / l, v = j / l, t = 1 - u - v; mark(a.x * t + b.x * u + c.x * v, a.y * t + b.y * u + c.y * v, a.z * t + b.z * u + c.z * v) } } };
  const look = o => { if (!o.visible && o !== w.root || o.name?.startsWith('scan')) return; const g = o.geometry; if (o.isMesh && g?.attributes?.position && !o.isSkinnedMesh && ![].concat(o.material)[0].transparent && (g.index || g.attributes.position).count < 600000) { o.updateWorldMatrix(true, false); if (o.isInstancedMesh) { if (o.count * (g.index || g.attributes.position).count < 3e6) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, one); m.multiplyMatrices(back, o.matrixWorld).multiply(one); mesh(g, m) } } else { m.multiplyMatrices(back, o.matrixWorld); mesh(g, m) } } for (const k of o.children) look(k) };
  w.root.updateWorldMatrix(true, true); look(w.root); for (const q of new Set(slidesOf(w, sc).map(q => J().stop(q, 0).object?.raw.root).filter(Boolean))) { const was = q.visible; q.visible = true; q.updateWorldMatrix(true, true); look(q); q.visible = was } const r = Math.round(.3 / D);
  for (let j = 0; j < H; j++) for (let i = 0; i < N; i++) if (raw[j * N + i]) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 1 && i + x >= 0 && j + y >= 0 && i + x < N && j + y < H) shut[(j + y) * N + i + x] = 1;
  const bits = new Uint8Array(Math.ceil(N * H / 8)); shut.forEach((q, i) => { if (q) bits[i >> 3] |= 1 << (i & 7) }); return { x0, z0, N, H, D, shut: bits }
 }
 function round(w, sc, id) {
  const key = nameOf(w, sc) + '/' + id; if (ways.has(key)) return ways.get(key);
  const q = sc.people[id], solid = solidOf(w, sc), n = q.loop.length;
  const r = q.loop.map((s, i) => { const from = q.loop[(i + n - 1) % n], line = n > 1 ? P.soften(P.route(from.at, s.at, solid), solid) : [s.at, s.at], L = length(line), v = q.speed || .95, t0 = from.until; return { ...s, line, L, leave: t0, come: t0 + L / v + (L > .3 ? .9 : 0), v } });
  ways.set(key, r); return r
 }
 const along = (l, d) => { for (let i = 1; i < l.length; i++) { const s = hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (d <= s || i === l.length - 1) { const k = clamp(d / (s || 1)); return { at: [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * k, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * k], rest: l.slice(i) } } d -= s } };
 const mod = (a, b) => (a % b + b) % b;
 function when(r, t, cycle) {
  for (let i = 0; i < r.length; i++) { const s = r[i], a = mod(t - s.leave, cycle), stay = mod(s.until - s.leave, cycle) || cycle; if (a < stay || r.length === 1) return a < s.come - s.leave && r.length > 1 ? { i, k: a / (s.come - s.leave) } : { i } }
  return { i: 0 }
 }
 let clock = 0, quiet = false, now = null, stopNow = null, riding = false, seen = -1;
 const headOf = p => { const s = p.f.state; return V(s.x, s.y + .93 * p.e.height, s.z) };
 function aim(p, to) {
  if (quiet && stopNow) return stopNow.sheet.at.clone();
  if (to === 'sheet') return stopNow ? stopNow.sheet.at.clone() : null;
  if (Array.isArray(to)) return V(...to).applyMatrix4(p.w.matrix);
  const o = people.get(to); return o?.on && o.w === p.w ? headOf(o) : null
 }
 const plannedYaw = (p, s) => {
  let v = null; if (Array.isArray(s.to)) v = [s.to[0], s.to[2]]; else if (s.to === 'sheet' && stopNow) v = C.into(p.w, stopNow.sheet.at); else { const o = now?.people[s.to]; if (o) { const m = o.loop.filter(q => q.to === p.id); v = (m.length ? m : o.loop).map(q => q.at).sort((a, b) => hypot(a[0] - s.at[0], a[1] - s.at[1]) - hypot(b[0] - s.at[0], b[1] - s.at[1]))[0] } }
  return v ? Math.atan2(v[0] - s.at[0], v[1] - s.at[1]) + turnOf(p.w) : p.f.state.yaw
 };
 const toSheet = p => { const s = p.f.state, q = stopNow.sheet.at; return Math.atan2(q.x - s.x, q.z - s.z) };
 function stay(p) { p.walking = false; p.slot = -1; if (quiet && stopNow) p.f.standAt(null, toSheet(p)) }
 function walk(p, i, line) { p.at = i; p.walking = true; const s = p.way[i]; p.f.walkTo(line.map(q => out(p.w, q, p.scene.y || 0)), s.v, { facing: quiet && stopNow ? undefined : plannedYaw(p, s), onArrive() { stay(p) } }) }
 function put(p, w, name, t) {
  const sc = LIFE[w.id]?.[name]; p.next = null; p.out = null; p.w = w; p.scene = sc; p.on = !!sc?.people[p.id]; if (!p.on) return;
  const r = p.way = round(w, sc, p.id), q = when(r, t, sc.cycle), s = r[q.i], y = sc.y || 0; p.at = q.i;
  if (q.k === undefined) { p.f.standAt(out(w, s.at, y), plannedYaw(p, s)); stay(p) }
  else { const a = along(s.line, q.k * s.L), b = a.rest[0]; p.f.standAt(out(w, a.at, y), Math.atan2(b[0] - a.at[0], b[1] - a.at[1]) + turnOf(w)); walk(p, q.i, a.rest) }
  p.f.update(0, seen); shine(p)
 }
 function stand(p, s) {
  p.next = null; p.out = null; p.scene = null; p.way = null; p.walking = false; p.w = s.world; const c = (S.d.journey.cast || []).find(q => q.id === p.id), named = c && s.plan.walkers.some(q => q.cast === p.id && q.do !== 'away'), g = named && C.goal({ id: p.id, entry: c, f: p.f, e: p.e }, s); p.on = !!g && !g.away; if (!p.on) return;
  const q = out(s.world, g.at, C.land(s.world).height(g.at[0], g.at[1])), v = s.object ? V().setFromMatrixPosition(s.object.matrix) : s.sheet.at; p.f.standAt(q, Math.atan2(v.x - q.x, v.z - q.z)); p.look0 = V(v.x, 1.5 + q.y, v.z); p.f.update(0, seen); shine(p)
 }
 const life = s => LIFE[s.world.id]?.[s.station], posOf = p => { const s = p.f.state; return V(s.x, s.y, s.z) }, log = [];
 const target = (p, s) => {
  const sc = life(s); if (sc) { if (!sc.people[p.id]) return null; const r = round(s.world, sc, p.id), q = when(r, clock, sc.cycle), k = r[q.i]; return out(s.world, q.k === undefined ? k.at : along(k.line, q.k * k.L).at, sc.y || 0) }
  const c = (S.d.journey.cast || []).find(q => q.id === p.id), g = c && s.plan.walkers.some(q => q.cast === p.id && q.do !== 'away') && C.goal({ id: p.id, entry: c, f: p.f, e: p.e }, s); return g && !g.away ? out(s.world, g.at, C.land(s.world).height(g.at[0], g.at[1])) : null
 };
 const farOff = (p, cam) => { if (p.on && C.sees(p.w, posOf(p))) return false; const v = target(p, stopNow); return !!v && v.distanceTo(cam) * J().cam.fov / 42 > 7.5 };
 const hidden = (p, s) => { if (p.on && C.sees(p.w, posOf(p))) return false; const v = target(p, s); return !v || !C.sees(s.world, v) };
 function come(s, hard) {
  if (!stopNow) for (const p of people.values()) { p.on = false; p.w = null; p.f.mesh.frustumCulled = true }
  const sc = life(s), same = !!now && now === sc; stopNow = s; fresh = !same; if (same) return; now = sc || null; if (sc) clock = sc.enter || 0;
  for (const id of cast) { const p = person(id), go = () => sc ? put(p, s.world, s.station, clock) : stand(p, s); if (hard || hidden(p, s)) go(); else p.next = go }
 }
 const inRest = (s, w, q, y) => { const b = box(s, w, q, y); return !!b && over(b.o, [-.03, -.05, 1.03, 1.05]) > 0 };
 function onFoot(p, s, flying) {
  const sc = life(s), go = p.next, v = target(p, s), w = s.world, y = sc?.y || 0, here = p.on && p.w === w && C.sees(w, posOf(p)); if (!p.on && !v) return go();
  if (flying && (here || !sc || !v)) return;
  const say = how => log.push([current()?.id, p.id, how]); if (!sc && !(p.on && !v && p.scene)) { say('cut'); return go() }
  const solid = solidOf(w, sc || p.scene || {}), flat = q => C.into(w, q), way = (a, b) => P.soften(P.route(a, b, solid), solid);
  const aside = (from, solid, y) => { for (let r = 2; r < 12; r += .75) for (let i = 0; i < 20; i++) { const q = [from[0] + Math.cos(i * Math.PI / 10) * r, from[1] + Math.sin(i * Math.PI / 10) * r]; if (!solid(...q) && !inRest(s, w, q, y) && !C.sees(w, out(w, q, y)) && length(way(from, q)) < r * 1.6 + 1) return q } return null };
  const old = p.scene || sc || {}, was = () => { const solid = solidOf(w, old), a = flat(posOf(p)), b = aside(a, solid, old.y || 0); return b && P.soften(P.route(a, b, solid), solid).map(q => out(w, q, old.y || 0)) };
  if (!v) { const b = here && was(); if (!b) return; p.next = null; p.way = null; p.walking = true; p.slot = -1; p.out = go; say('walks off'); p.f.walkTo(b, .95, { onArrive() { p.walking = false; go() } }); return }
  const r = round(w, sc, p.id), i = when(r, clock, sc.cycle).i, to = r[i].at; let a = here && Math.abs(p.f.state.y - y) < .1 ? flat(posOf(p)) : null; if (a && length(way(a, to)) > 16) a = null;
  if (here && !a) { const b = was(); if (!b) return; p.way = null; p.walking = true; p.slot = -1; say('walks off, then comes from the side'); p.f.walkTo(b, .95, { onArrive() { p.walking = false } }); return }
  if (!a) { a = aside(to, solid, y); if (!a) { if (flying) return; say('cut'); return go() } p.f.standAt(out(w, a, y), 0) }
  const line = way(a, to), L = length(line); p.next = null; p.out = null; p.w = w; p.scene = sc; p.on = true; p.way = r; say(L.toFixed(1) + ' m on foot' + (flying ? ', from the side' : '')); walk(p, i, line)
 }
 const start = window.atriumTour.start; let coming = null, fresh = false, flight = false;
 window.atriumTour.start = function (from, item, commit, kind) {
  try { if (live() && S.d?.spatial && item && J().init()) { const s = J().stop(item, 0); coming = item.uid; riding = true; quiet = false; come(s, !from) } } catch (e) { console.warn('walkers: ' + e.message) }
  flight = true; let went; try { went = start(from, item, commit, kind) } finally { flight = false }
  if (went && live() && fresh && now) { const ms = J().trips.at(-1)?.ms || window.atriumTour.inspect()?.ms || 0; clock = (now.enter || 0) - Math.min(ms, 12000) / 1000 }
  return went
 };
 const rest = J().rest;
 J().rest = function () {
  try { const item = current(); if (live() && item && (S.show || J().trial) && S.d?.spatial && !S.busy && J().init()) { const s = J().stop(item); come(s, coming !== item.uid); coming = item.uid; stopNow = s; for (const p of people.values()) if (p.next) onFoot(p, s); riding = false } } catch (e) { console.warn('walkers: ' + e.message) }
  return rest()
 };
 const open = () => { const p = stopNow?.plan; return !riding && !!p && (p.content === 'full' || p.shot === 'near') };
 function tick(dt, t) {
  if (t === seen || !live()) return; seen = t;
  try { const item = current(); if (item && coming === item.uid && !riding && (S.show || J().trial)) stopNow = J().stop(item) } catch { }
  const q = open(); if (q !== quiet) { quiet = q; for (const p of people.values()) if (p.on && !p.walking) { p.slot = -1; p.f.standAt(null, q ? toSheet(p) : p.way ? plannedYaw(p, p.way[p.at]) : p.f.state.yaw) } }
  if (!quiet) clock += dt;
  const cam = J().cam.position;
  for (const p of people.values()) {
   if (p.next && hidden(p, stopNow)) p.next(); else if (p.next && riding && farOff(p, cam)) { p.next(); if (p.on) p.show.value = 0; log.push([current()?.id, p.id, 'comes up softly, far off']) } else if (p.next && riding && clock > (now?.enter || 0) - 3) onFoot(p, stopNow, true); else if (p.next && !riding && !p.walking && !(t < p.asked)) { p.asked = t + 1; onFoot(p, stopNow) } else if (p.out && !C.sees(p.w, posOf(p))) p.out();
   if (!p.on || !p.w.near) continue; if (p.show.value < 1) p.show.value = Math.min(1, p.show.value + dt / .9);
   const d = posOf(p).distanceTo(cam) * J().cam.fov / 42; p.detail(d > (p.level === 2 ? 8.6 : 9.2) ? 2 : d > (p.level ? 5 : 5.5) ? 1 : 0);
   if (p.way && !quiet && !p.walking && p.way.length > 1) { const c = p.scene.cycle, w = when(p.way, clock, c); if (w.i !== p.at && (w.i === (p.at + 1) % p.way.length)) walk(p, w.i, p.way[w.i].line.slice(1)) }
   act(p); p.f.update(dt, t); if (p.walking || ((t * 8 | 0) !== p.lit)) { p.lit = t * 8 | 0; shine(p) }
  }
 }
 function act(p) {
  const s = p.way?.[p.at], to = p.walking ? null : p.way ? aim(p, s.to) : p.look0 && (quiet ? aim(p) : p.look0);
  if (to) p.eyes.local.copy(to); if (!!to !== p.has) { p.has = !!to; p.f.lookAt(to ? p.eyes : null, { turnBody: false }) }
  if (!s || p.walking || quiet) return; const n = Math.floor(clock / 4.4); if (n === p.slot) return; const first = p.slot === -1; p.slot = n; if (first) return;
  if (s.do === 'talk') { if ((n + (p.id < s.to ? 0 : 1)) % 2) p.f.gesture(n % 6 < 4 ? 'talk' : 'welcome', { duration: 3.3 }); else p.f.gesture('nod', { duration: 2.2 }) }
  else if (s.do === 'point' && n % 2 && to) p.f.gesture('point', { duration: 2.8, target: { local: to } });
  else if (s.do === 'read' && n % 3 === 0) p.f.gesture('think', { duration: 3.8 })
 }
 const dir = V(), sun = V();
 function shine(p) {
  const w = p.w, s = p.f.state, l = C.land(w), v = V(s.x, s.y, s.z), cam = J().cam.position, [x, z] = C.into(w, v); l.light(x, z, v.distanceTo(cam), p.f.place);
  const box = w.env.shadow || {}, r = (box.r || 11) * .96; J().cam.getWorldDirection(dir).setY(0).normalize(); const c = box.at ? V(...box.at).applyMatrix4(w.matrix) : cam.clone().addScaledVector(dir, 4.5), real = l.shadows && hypot(v.x - c.x, v.z - c.z) < r;
  p.f.setShadows(real, l.shadows); if (l.shadows) sun.copy(w.env.sun.dir); else sun.copy(p.f.place.plAd.value).setY(Math.max(.35, p.f.place.plAd.value.y)).applyAxisAngle(Y, turnOf(w)); p.f.setSun(sun);
  p.f.setShade({ long: real ? 0 : l.shadows ? .75 : .8, amount: (l.shadows ? .9 : .85) * p.show.value, lift: l.shadows ? .006 : .02, normal: Y })
 }
 function warm(raw, id) {
  const w = LIFE[id] && [...J()?.worlds?.values() || []].find(q => q.raw === raw); if (!w || !J().scene || !live()) return;
  try { cast.forEach((n, i) => { const p = person(n); p.detail(0); p.w = w; p.on = true; p.f.mesh.frustumCulled = false; p.f.standAt(out(w, [i - 2, 2], 0), 0); p.f.update(0, 0) }) } catch (e) { console.warn('walkers: ' + e.message) }
 }
 const shorter = (id, raw) => { const own = raw.travel; if (!own) return; raw.travel = (from, to, ...more) => { const o = own.call(raw, from, to, ...more), sc = live() && LIFE[id]?.[to]; if (!o?.at || !sc?.land) return o; const k = sc.land, at = o.at; return { ...o, at: q => at.call(o, q * k) } } };
 const listen = (raw, id) => { shorter(id, raw); const own = raw.update; raw.update = (dt, t, info) => { own(dt, t, info); if (!stopNow) warm(raw, id); tick(dt, t) }; return raw }, world = window.JourneyAdapt.world;
 { const theirs = C.people, there = p => { const v = p.next && stopNow && target(p, stopNow); return v || (p.on && !p.next ? posOf(p) : null) };
   Object.defineProperty(C, 'people', { configurable: true, get() { if (!live() || !flight) return theirs; const all = new Map(theirs); for (const p of people.values()) { const v = there(p); if (v) all.set('walker:' + p.id, { f: { state: v }, on: true, goal: null, next: null, road: null }) } return all } }) }
 window.JourneyAdapt.world = (w, id) => (ask(), listen(world(w, id), id)); for (const w of J()?.worlds?.values() || []) listen(w.raw, w.id);
 function box(s, w, q, y, low = 0, high = 1.86, half = .27) {
  const r = s.rest(), f = r.aim.clone().sub(r.eye).normalize(), x = V().crossVectors(f, Y).normalize(), u = V().crossVectors(x, f), k = 1 / Math.tan(r.fov * Math.PI / 360), at = out(w, q, y), o = [9, 9, -9, -9]; let d = 0;
  for (const h of [low, high]) for (const e of [-half, half]) { const v = at.clone().addScaledVector(x, e).setY(at.y + h).sub(r.eye); d = v.dot(f); if (d < .3) return null; const a = .5 + v.dot(x) / d * k * 9 / 32, b = .5 - v.dot(u) / d * k / 2; o[0] = Math.min(o[0], a); o[1] = Math.min(o[1], b); o[2] = Math.max(o[2], a); o[3] = Math.max(o[3], b) }
  return { o, d }
 }
 function sheetBox(s) { const r = s.rest(), f = r.aim.clone().sub(r.eye).normalize(), x = V().crossVectors(f, Y).normalize(), u = V().crossVectors(x, f), k = 1 / Math.tan(r.fov * Math.PI / 360), c = Math.cos(s.sheet.yaw), n = Math.sin(s.sheet.yaw), o = [9, 9, -9, -9]; let d = 9e9; for (const i of [-1, 1]) for (const j of [-1, 1]) { const v = s.sheet.at.clone().add(V(c * i * s.sheet.width / 2, j * s.sheet.width * 9 / 32, -n * i * s.sheet.width / 2)).sub(r.eye), z = v.dot(f), a = .5 + v.dot(x) / z * k * 9 / 32, b = .5 - v.dot(u) / z * k / 2; d = Math.min(d, z); o[0] = Math.min(o[0], a); o[1] = Math.min(o[1], b); o[2] = Math.max(o[2], a); o[3] = Math.max(o[3], b) } return { o, d } }
 const over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
 function check(id, name) {
  const w = J().world(id), sc = LIFE[id][name], solid = solidOf(w, sc), ids = Object.keys(sc.people), r = ids.map(i => round(w, sc, i)), bad = [], close = {}, words = {}, seen = {}; let least = 9;
  const stops = slidesOf(w, sc).map(q => ({ q, s: J().stop(q, 0) })).filter(e => e.s.plan.content !== 'full').map(e => ({ ...e, sheet: e.s.wantsSheet ? sheetBox(e.s) : null, plate: e.q.stage.plate && box(e.s, w, inWorld(w, e.q, [e.q.stage.plate[0], e.q.stage.plate[2]]), (w.raw.stations[e.q.stage.station].at[1] || 0) + e.q.stage.plate[1], 0, .5, .22) }));
  ids.forEach((i, n) => r[n].forEach((s, k) => { const stay = mod(s.until - s.leave, sc.cycle) || sc.cycle; if (r[n].length > 1 && s.come - s.leave > stay - 1) bad.push(`${i}: no time at point ${k} (way ${s.L.toFixed(1)} m, ${(s.come - s.leave).toFixed(1)} of ${stay} s)`); if (solid(...s.at)) bad.push(`${i}: point ${k} is in a thing`) }));
  for (let t = 0; t < sc.cycle; t += .1) {
   const at = r.map(q => { const a = when(q, t, sc.cycle), s = q[a.i]; return a.k === undefined ? s.at : along(s.line, a.k * s.L).at });
   at.forEach((a, i) => { if (solid(...a)) { const k = ids[i] + ' in a thing near ' + a.map(v => v.toFixed(1)); if (!bad.some(b => b.startsWith(ids[i] + ' in a thing'))) bad.push(k + ' at ' + t.toFixed(1)) } for (let j = i + 1; j < at.length; j++) { const d = hypot(a[0] - at[j][0], a[1] - at[j][1]); least = Math.min(least, d); if (d < .62) (close[ids[i] + '+' + ids[j]] ||= []).push(+t.toFixed(1)) }
    for (const e of stops) { const b = box(e.s, w, a, sc.y || 0), eye = C.into(w, e.s.rest().eye), k = e.q.id + ' ' + ids[i]; if (hypot(a[0] - eye[0], a[1] - eye[1]) < 1.5) (words[ids[i] + ' at the eye of ' + e.q.id] ||= []).push(+t.toFixed(1)); if (!b) continue; if (e.sheet && b.d < e.sheet.d && over(b.o, e.sheet.o) > .0004) (words[ids[i] + ' before the words of ' + e.q.id] ||= []).push(+t.toFixed(1)); if (e.plate && b.d < e.plate.d && over(b.o, e.plate.o) > .0003) (words[ids[i] + ' before the plate of ' + e.q.id] ||= []).push(+t.toFixed(1));
     const inn = over(b.o, [0, 0, 1, 1]) - (e.sheet && b.d > e.sheet.d ? over(b.o, e.sheet.o) : 0), all = (b.o[2] - b.o[0]) * (b.o[3] - b.o[1]); if (mod(t - (sc.enter || 0), sc.cycle) < 20 && inn > .5 * all) { const g = seen[k] ||= [0, 0]; g[0] += .5; g[1] = Math.max(g[1], +(b.o[3] - b.o[1]).toFixed(2)) } } })
  }
  for (const l of [close, words]) for (const [k, t] of Object.entries(l)) bad.push(l === close ? `${k} closer than 62 cm at ${t[0]} to ${t.at(-1)} s` : `${k}: ${t[0]} to ${t.at(-1)} s (${(t.length / 10).toFixed(1)})`);
  return { place: id + '/' + name, least: +least.toFixed(2), walking: ids.map((i, n) => i + ' ' + r[n].reduce((a, s) => a + s.L, 0).toFixed(1) + ' m'), seen: Object.fromEntries(Object.entries(seen).map(([k, [n, h]]) => [k, Math.round(n) + '% ' + h])), bad }
 }
 const who = o => { for (; o; o = o.parent) if (o.userData?.person) return o.userData.person; return null };
 ask();
 return { get on() { return on() }, get ready() { return ready }, IDS, LIFE, people, person, who, log, check, ground: (id, name) => { const g = ground(J().world(id), LIFE[id][name]); return { ...g, shut: btoa(String.fromCharCode(...g.shut)) } }, solid: (id, name) => solidOf(J().world(id), LIFE[id][name]), forget() { grids.clear(); ways.clear() }, get clock() { return clock }, get quiet() { return quiet }, get now() { return now } }
})();
