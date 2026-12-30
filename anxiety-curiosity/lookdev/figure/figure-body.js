
(() => {
  'use strict';
  const { min, max, abs, sqrt, sin, cos, atan2, exp, PI, floor, ceil, hypot } = Math;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
  const smax = (a, b, k) => -smin(-a, -b, k);
  const B = { hips: 0, spine: 1, chest: 2, neck: 3, head: 4,
    clavL: 5, armL: 6, foreL: 7, handL: 8, clavR: 9, armR: 10, foreR: 11, handR: 12,
    thighL: 13, shinL: 14, footL: 15, toeL: 16, thighR: 17, shinR: 18, footR: 19, toeR: 20, prop: 21 };
  const PARENT = [-1, 0, 1, 2, 3, 2, 5, 6, 7, 2, 9, 10, 11, 0, 13, 14, 15, 0, 17, 18, 19, -1];
  const A_SPREAD = .32;
  function skeleton(e) {
    const h = e.height / 1.75, b = Object.assign({ width: 1, shoulders: 1, belly: 0, chest: 1, hips: 1, head: 1, limbs: 1 }, e.build);
    const sh = .176 * h * b.shoulders, hx = .088 * h * b.hips, drop = (b.slope || 0) * .030;
    const up = .278 * h, lo = .250 * h, th = .435 * h, sn = .415 * h, ank = .078 * h;
    const P = [];
    const hipY = ank + th + sn;
    P[B.hips] = [0, hipY + .02 * h, 0];
    P[B.spine] = [0, 1.05 * h, -.004];
    P[B.chest] = [0, 1.21 * h, -.008];
    P[B.neck] = [0, 1.465 * h, -.014];
    P[B.head] = [0, 1.548 * h, -.004];
    for (const [s, c, a, f, n, t, k, o, q] of [[1, 5, 6, 7, 8, 13, 14, 15, 16], [-1, 9, 10, 11, 12, 17, 18, 19, 20]]) {
      P[c] = [s * .03 * h, 1.42 * h, -.008];
      P[a] = [s * sh, (1.380 - drop) * h, -.010];
      P[f] = [P[a][0] + s * sin(A_SPREAD) * up, P[a][1] - cos(A_SPREAD) * up, -.010];
      P[n] = [P[f][0] + s * sin(A_SPREAD) * lo, P[f][1] - cos(A_SPREAD) * lo, -.010];
      P[t] = [s * hx, hipY, 0];
      P[k] = [s * hx, ank + sn, 0];
      P[o] = [s * hx, ank, 0];
      P[q] = [s * hx, .022 * h, .118 * h];
    }
    P[B.prop] = [0, 1, 0];
    return { h, b, P, up, lo, th, sn, ank, hipY, sh, hx, drop, hs: Math.pow(h, .45) * b.head,
      headO: [0, 1.512 * h, .010] };
  }
  function loft(o, ax, ud, st, opt = {}) {
    const vd = opt.vd || [ax[1] * ud[2] - ax[2] * ud[1], ax[2] * ud[0] - ax[0] * ud[2], ax[0] * ud[1] - ax[1] * ud[0]];
    const N = 96, t0 = st[0][0], t1 = st[st.length - 1][0], tab = new Float32Array((N + 1) * 4);
    for (let i = 0; i <= N; i++) {
      const t = t0 + (t1 - t0) * i / N;
      let j = 0; while (j < st.length - 2 && t > st[j + 1][0]) j++;
      const a = st[max(0, j - 1)], b = st[j], c = st[j + 1], d = st[min(st.length - 1, j + 2)];
      const w = c[0] - b[0], u = (t - b[0]) / w;
      for (let q = 1; q < 5; q++) {
        const g = (k) => k[q] || 0;
        let m1 = (g(c) - g(a)) / max(1e-6, c[0] - a[0]) * w, m2 = (g(d) - g(b)) / max(1e-6, d[0] - b[0]) * w;
        const dl = g(c) - g(b);
        if (q < 3) { if (dl * m1 <= 0) m1 = 0; if (dl * m2 <= 0) m2 = 0; m1 = Math.sign(m1) * min(abs(m1), 3 * abs(dl)); m2 = Math.sign(m2) * min(abs(m2), 3 * abs(dl)); }
        const u2 = u * u, u3 = u2 * u;
        tab[i * 4 + q - 1] = (2 * u3 - 3 * u2 + 1) * g(b) + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * g(c) + (u3 - u2) * m2;
      }
    }
    const cap = opt.cap === undefined ? .012 : opt.cap, disp = opt.disp;
    const f = (x, y, z) => {
      const X = x - o[0], Y = y - o[1], Z = z - o[2];
      const t = X * ax[0] + Y * ax[1] + Z * ax[2];
      const s = clamp((t - t0) / (t1 - t0), 0, 1) * N, i = min(N - 1, s | 0), q = s - i, k = i * 4;
      const ru = tab[k] + (tab[k + 4] - tab[k]) * q, rv = tab[k + 1] + (tab[k + 5] - tab[k + 1]) * q;
      const u = X * ud[0] + Y * ud[1] + Z * ud[2] - tab[k + 2] - (tab[k + 6] - tab[k + 2]) * q;
      const v = X * vd[0] + Y * vd[1] + Z * vd[2] - tab[k + 3] - (tab[k + 7] - tab[k + 3]) * q;
      const a = u / ru, b = v / rv, k0 = sqrt(a * a + b * b), g = sqrt(a * a / (ru * ru) + b * b / (rv * rv));
      let d = g > 1e-5 ? k0 * (k0 - 1) / g : -min(ru, rv);
      if (disp) d -= disp(t, atan2(u, v), x, y, z);
      return smax(d, max(t0 - t, t - t1), cap);
    };
    let R = 0; for (const s of st) R = max(R, max(s[1], s[2]) + hypot(s[3] || 0, s[4] || 0));
    const bb = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (const t of [t0, t1]) for (let q = 0; q < 3; q++) {
      const c = o[q] + ax[q] * t, r = R * sqrt(max(0, 1 - ax[q] * ax[q])) + .012;
      bb[q] = min(bb[q], c - r); bb[q + 3] = max(bb[q + 3], c + r);
    }
    f.bb = bb; f.t = (x, y, z) => (x - o[0]) * ax[0] + (y - o[1]) * ax[1] + (z - o[2]) * ax[2];
    return f;
  }
  function ellipsoid(c, r, rot) {
    const cr = rot ? cos(rot) : 1, sr = rot ? sin(rot) : 0;
    const f = (x, y, z) => {
      const X = x - c[0], y0 = y - c[1], z0 = z - c[2], Y = y0 * cr + z0 * sr, Z = z0 * cr - y0 * sr;
      const a = X / r[0], b = Y / r[1], d = Z / r[2], k = sqrt(a * a + b * b + d * d);
      const g = sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (d / r[2]) ** 2);
      return g > 1e-4 ? k * (k - 1) / g : -min(r[0], r[1], r[2]);
    };
    const m = rot ? max(r[1], r[2]) : 0;
    f.bb = [c[0] - r[0], c[1] - max(r[1], m), c[2] - max(r[2], m), c[0] + r[0], c[1] + max(r[1], m), c[2] + max(r[2], m)];
    return f;
  }
  function cone(a, b, ra, rb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = dx * dx + dy * dy + dz * dz;
    const f = (x, y, z) => {
      const X = x - a[0], Y = y - a[1], Z = z - a[2], t = clamp((X * dx + Y * dy + Z * dz) / L, 0, 1);
      return hypot(X - dx * t, Y - dy * t, Z - dz * t) - ra - (rb - ra) * t;
    };
    const r = max(ra, rb);
    f.bb = [min(a[0], b[0]) - r, min(a[1], b[1]) - r, min(a[2], b[2]) - r, max(a[0], b[0]) + r, max(a[1], b[1]) + r, max(a[2], b[2]) + r];
    return f;
  }
  function box(c, s, r, M) {
    M = M || [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const f = (x, y, z) => {
      const X = x - c[0], Y = y - c[1], Z = z - c[2];
      const q = M.map((m, i) => abs(X * m[0] + Y * m[1] + Z * m[2]) - s[i] + r);
      return hypot(max(q[0], 0), max(q[1], 0), max(q[2], 0)) + min(0, max(q[0], q[1], q[2])) - r;
    };
    const R = [0, 1, 2].map(i => abs(M[0][i]) * s[0] + abs(M[1][i]) * s[1] + abs(M[2][i]) * s[2]);
    f.bb = [c[0] - R[0], c[1] - R[1], c[2] - R[2], c[0] + R[0], c[1] + R[1], c[2] + R[2]];
    return f;
  }
  const h3 = (i, j, k) => { let n = (i * 374761393 + j * 668265263 + k * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  function noise(x, y, z) {
    const i = floor(x), j = floor(y), k = floor(z); let u = x - i, v = y - j, w = z - k;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    const m = (a, b, t) => a + (b - a) * t;
    return m(m(m(h3(i, j, k), h3(i + 1, j, k), u), m(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v),
             m(m(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), m(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w) * 2 - 1;
  }
  function polygonise(f, bb, res) {
    const pad = res * 2.5, x0 = bb[0] - pad, y0 = bb[1] - pad, z0 = bb[2] - pad;
    const BL = 4, nx = ceil((bb[3] + pad - x0) / res / BL) * BL, ny = ceil((bb[4] + pad - y0) / res / BL) * BL, nz = ceil((bb[5] + pad - z0) / res / BL) * BL;
    const X = nx + 1, Y = ny + 1, Z = nz + 1, V = new Float32Array(X * Y * Z).fill(NaN);
    const id = (i, j, k) => i + X * (j + Y * k), lim = BL * res * 1.75, cells = [];
    for (let k = 0; k < nz; k += BL) for (let j = 0; j < ny; j += BL) for (let i = 0; i < nx; i += BL) {
      if (abs(f(x0 + (i + BL / 2) * res, y0 + (j + BL / 2) * res, z0 + (k + BL / 2) * res)) > lim) continue;
      cells.push(i, j, k);
      for (let c = 0; c <= BL; c++) for (let b = 0; b <= BL; b++) for (let a = 0; a <= BL; a++) {
        const q = id(i + a, j + b, k + c);
        if (V[q] !== V[q]) V[q] = f(x0 + (i + a) * res, y0 + (j + b) * res, z0 + (k + c) * res);
      }
    }
    const vid = new Int32Array(X * Y * Z).fill(-1), pos = [], tri = [];
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], g = new Float32Array(8);
    for (let n = 0; n < cells.length; n += 3) for (let c = 0; c < BL; c++) for (let b = 0; b < BL; b++) for (let a = 0; a < BL; a++) {
      const i = cells[n] + a, j = cells[n + 1] + b, k = cells[n + 2] + c;
      let neg = 0; for (let q = 0; q < 8; q++) { g[q] = V[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (g[q] < 0) neg++; }
      if (!neg || neg === 8) continue;
      let px = 0, py = 0, pz = 0, m = 0;
      for (const [p, q] of E) if ((g[p] < 0) !== (g[q] < 0)) {
        const t = g[p] / (g[p] - g[q]);
        px += (p & 1) + ((q & 1) - (p & 1)) * t; py += (p >> 1 & 1) + ((q >> 1 & 1) - (p >> 1 & 1)) * t; pz += (p >> 2) + ((q >> 2) - (p >> 2)) * t; m++;
      }
      vid[id(i, j, k)] = pos.length / 3; pos.push(x0 + (i + px / m) * res, y0 + (j + py / m) * res, z0 + (k + pz / m) * res);
    }
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? tri.push(a, c, b, a, d, c) : tri.push(a, b, c, a, c, d); };
    for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
      const v = V[id(i, j, k)]; if (v !== v) continue; const s = v < 0;
      let w = V[id(i + 1, j, k)]; if (w === w && (w < 0) !== s) quad(vid[id(i, j - 1, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i, j - 1, k)], !s);
      w = V[id(i, j + 1, k)]; if (w === w && (w < 0) !== s) quad(vid[id(i - 1, j, k - 1)], vid[id(i - 1, j, k)], vid[id(i, j, k)], vid[id(i, j, k - 1)], !s);
      w = V[id(i, j, k + 1)]; if (w === w && (w < 0) !== s) quad(vid[id(i - 1, j - 1, k)], vid[id(i, j - 1, k)], vid[id(i, j, k)], vid[id(i - 1, j, k)], !s);
    }
    const nrm = new Float32Array(pos.length), eps = min(.0025, res * .3);
    for (let n = 0; n < pos.length; n += 3) for (let it = 0; it < 3; it++) {
      const x = pos[n], y = pos[n + 1], z = pos[n + 2], e = it < 2 ? eps : max(eps, res * .42);
      let a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
      if (it < 2) { const d = clamp(f(x, y, z), -res * .5, res * .5) * .9; pos[n] -= a * d; pos[n + 1] -= b * d; pos[n + 2] -= c * d; }
      else { nrm[n] = a; nrm[n + 1] = b; nrm[n + 2] = c; }
    }
    return { pos, nrm, tri };
  }
  function headField(S) {
    const s = S.hs, [ox, oy, oz] = S.headO;
    const cran = ellipsoid([0, .146, -.014], [.0765, .088, .098]), jw = S.b.jaw || 1, jaw = ellipsoid([0, .092, .018], [.0650 * jw, .086 - (1 - jw) * .12, .070], .08);
    const chin = ellipsoid([0, .030 + (1 - jw) * .13, .046], [.036 * jw, .028, .030]);
    const quiet = 1 - (S.b.ridge === undefined ? 1 : S.b.ridge), nose = cone([0, .130 - .006 * quiet, .082 - .003 * quiet], [0, .083 + .004 * quiet, .0985 - .014 * quiet], .0058 - .0008 * quiet, .0112 - .0026 * quiet), foot = ellipsoid([0, .080 + .004 * quiet, .0885 - .008 * quiet], [.0125 - .003 * quiet, .0070, .0110 - .002 * quiet]);
    const browL = cone([.010, .132, .0835], [.052, .133, .0635], .0068, .0058), browR = cone([-.010, .132, .0835], [-.052, .133, .0635], .0068, .0058);
    const sockL = ellipsoid([.032, .112, .0975], [.026, .0150, .0160]), sockR = ellipsoid([-.032, .112, .0975], [.026, .0150, .0160]);
    const earL = ellipsoid([.0785, .112, -.010], [.0085, .030, .0185], -.18), earR = ellipsoid([-.0785, .112, -.010], [.0085, .030, .0185], -.18);
    const skull = (x, y, z) => smin(smin(cran(x, y, z), jaw(x, y, z), .035), chin(x, y, z), .045);
    const face = (x, y, z) => {
      let d = smax(skull(x, y, z), (z - .0835) * .985 + (y - .11) * -.10, .020);
      d = smin(d, min(browL(x, y, z), browR(x, y, z)) + .0022 * quiet, .014 + .008 * quiet);
      d = smax(d, -min(sockL(x, y, z), sockR(x, y, z)), .016);
      d = smin(d, smin(nose(x, y, z), foot(x, y, z), .012), .013 + .012 * quiet);
      return smin(d, min(earL(x, y, z), earR(x, y, z)), .006);
    };
    const L = (f) => (x, y, z) => f((x - ox) / s, (y - oy) / s, (z - oz) / s) * s;
    const bb = (a) => [ox + a[0] * s, oy + a[1] * s, oz + a[2] * s, ox + a[3] * s, oy + a[4] * s, oz + a[5] * s];
    return { skull, face, cran, L, bb };
  }
  function hairField(kind, H, q = {}) {
    const { cran, skull } = H; let f, bb = [-.12, -.02, -.17, .12, .30, .11];
    const line = (x, y, z, top = .176, front = .012, low = .062) => smin(top + .012 * exp(-(((abs(x) - .05) / .018) ** 2)) - y, max(z - front, low - y), .016);
    const fur = (p, a) => a * (1 - abs(sin(p)) * 1.6);
    if (kind === 'swept') {
      const mass = ellipsoid([.012, .224, .030], [.066, .026, .062], -.25);
      f = (x, y, z) => { let d = smin(cran(x, y, z) - .010 - .006 * sstep(.15, .23, y), mass(x, y, z), .03);
        d -= fur((x * .75 - z * .35 + noise(x * 18, y * 18, z * 18) * .006) * 175, .0021); return smax(d, line(x, y, z), .010); };
    } else if (kind === 'crop') {
      f = (x, y, z) => smax(cran(x, y, z) - .0065 - noise(x * 190, y * 190, z * 190) * .0011, line(x, y, z, .180, .014, .060), .006);
    } else if (kind === 'bun') {
      const bun = ellipsoid([0, .262, -.052], [.043, .036, .041]);
      f = (x, y, z) => { let d = cran(x, y, z) - .0095; d -= fur(atan2(x, y - .100) * 13 + noise(x * 14, y * 14, z * 14) * .5, .0021) * sstep(-.11, -.02, z + .03) * sstep(.03, .06, hypot(x, z + .05));
        d = smax(d, line(x, y, z, .180, .004, .066), .010);
        const b = bun(x, y, z) - fur(atan2(x, z + .052) * 2 + (y - .26) * 150, .0024); return smin(d, b, .010); };
    } else if (kind === 'bob') {
      const drop = ellipsoid([0, .105, -.020], [.103, .150, .104]);
      f = (x, y, z) => { const an = atan2(x, z + .02); let d = smin(cran(x, y, z) - .016, drop(x, y, z), .02);
        d -= fur(an * 12 + noise(x * 16, y * 9, z * 16) * .7, .0024) * sstep(.0, .05, hypot(x, z + .02));
        const open = smin(smin(.150 + .30 * sstep(-.05, .06, x) * .075 - y, z - .030 - .10 * (y - .06), .012), 9, .01);
        d = smax(d, open, .010); return smax(d, .030 + .12 * (z + .02) - y, .012); };
      bb = [-.125, -.01, -.15, .125, .27, .11];
    } else if (kind === 'curly') {
      const vol = ellipsoid([0, .172, -.030], [.128, .112, .122]), low = ellipsoid([0, .100, -.055], [.112, .085, .088]);
      f = (x, y, z) => { let d = smin(vol(x, y, z), low(x, y, z), .03); const q = 105, wx = x + noise(x * 22, y * 22, z * 22) * .012, wy = y + noise(z * 22, x * 22, y * 22) * .012;
        d -= .0075 * (sin(wx * q) * cos(wy * q) + sin(wy * q) * cos(z * q) + sin(z * q) * cos(wx * q));
        return smax(d, smin(.182 + .3 * abs(x) * 0 - y, z - .020, .02), .014); };
      bb = [-.15, -.01, -.17, .15, .31, .11];
    } else if (kind === 'receding') {
      f = (x, y, z) => { let d = cran(x, y, z) - .0125; d -= fur((y * .8 + z * .5) * 170 + noise(x * 20, y * 20, z * 20), .0019);
        return smax(smax(d, max(z - .014, .056 - y), .008), y - .176 + .30 * max(0, z + .05), .010); };
    } else if (kind === 'short') {
      const o = Object.assign({ top: .014, sides: .0085, hairline: .180, temple: .010, fringe: 0, jag: 0, lift: 0, part: null, tousle: 0, nape: .058, ear: 0 }, q);
      const mass = ellipsoid([.004, .219 + o.lift * .35, .036], [.063, .018 + o.lift, .046], -.22);
      f = (x, y, z) => {
        const n = noise(x * 26, y * 26, z * 26);
        let d = cran(x, y, z) - o.sides - (o.top - o.sides) * sstep(.135, .215, y) - o.ear * .008 * sstep(.05, .09, y) * sstep(.0, -.04, z);
        if (o.lift) d = smin(d, mass(x, y, z), .030);
        if (o.part !== null) d += .0045 * exp(-(((x - o.part) / .0045) ** 2)) * sstep(.17, .21, y) * sstep(-.07, -.01, z);
        const dir = o.part === null ? x * .9 - z * .30 : (x - o.part) * .30 + z * .95;
        d -= fur((dir + n * .007 * (1 + 2 * o.tousle)) * (o.tousle ? 135 : 175), .0021 + .0016 * o.tousle);
        if (o.tousle) d -= o.tousle * .0062 * noise(x * 44 + 3, y * 44, z * 44) * sstep(.13, .19, y);
        const lock = o.jag * (abs(((x * 47 + 5.3 + n * .22) % 1) - .5) * 2 - .5) * .022;
        const edge = o.hairline + o.temple * exp(-(((abs(x) - .050) / .020) ** 2)) - o.fringe * sstep(.074, .050, abs(x)) + lock * sstep(.078, .05, abs(x));
        const open = smin(edge - y, max(z - .012 - o.ear * .004, o.nape + .030 * sstep(-.03, .01, z) * (1 - o.ear) - y), .012);
        d = smax(d, open, .008);
        return d; };
      bb = [-.115, .0, -.15, .115, .30, .13];
    } else if (kind === 'crown') {
      const o = Object.assign({ sides: .0125, back: .5, nape: .056, veil: .0045 }, q);
      f = (x, y, z) => {
        const a = abs(x), t = sstep(.160, .222, y);
        let d = cran(x, y, z) - (o.sides + (o.veil - o.sides) * t) - fur((y * .8 + z * .5) * 170 + noise(x * 20, y * 20, z * 20), .0018 * (1 - .7 * t));
        const start = .042 - o.back * .090 - (y - .19) * .55 + sstep(.034, .070, a) * (.030 + .045 * o.back);
        const zf = .017 + (max(start, -.09) - .017) * sstep(.132, .186, y); d = smax(d, z - zf, .006);
        return smax(d, max(o.nape + .026 * sstep(-.03, .01, z) - y, -9), .008); };
      bb = [-.11, .02, -.14, .11, .27, .11];
    } else if (kind === 'tied') {
      const o = Object.assign({ knot: 'mid', size: 1, volume: .004, hairline: .183, side: 0, arch: 0 }, q), k = { low: [.070, -.108], mid: [.150, -.128], back: [.222, -.098], high: [.238, -.086] }[o.knot], r = .034 * o.size;
      const knot = ellipsoid([0, k[0], k[1]], [r * 1.12, r, r * .95]);
      f = (x, y, z) => {
        const back = sstep(.078, .020, z); let d = cran(x, y, z) - .0040 - .0050 * back - o.volume * sstep(.17, .23, y) * back - o.side * back * .009 * sstep(.085, .125, y) * sstep(.03, .065, abs(x));
        const yy = y - k[0], an = atan2(x, y - .105);
        d -= fur(an * 15 + noise(x * 15, y * 15, z * 9) * .9 + .5 * sin(an * 5 + z * 22), .0025) * sstep(.02, .05, hypot(x, y - .105));
        d = smax(d, smin(o.hairline + .006 * (1 - o.side) * exp(-(((abs(x) - .046) / .02) ** 2)) - o.side * (o.arch ? 1.05 * o.arch * max(0, abs(x - .010) - .008) : .60 * max(0, abs(x) - .040)) - y, max(z - .006 - o.side * .026 * sstep(.085, .15, y), .064 + o.side * .022 * sstep(.0, -.02, z) - y), .016 + .010 * o.side), .009);
        const c = knot(x, y, z) - fur(atan2(x, yy) * 2.5 + hypot(x, yy) * 190, .0026) - .0030 * noise(x * 60, y * 60, z * 60); d = smin(d, c, .010);
        if (o.loose) { const X = abs(x), s = cone([.0775, .170, .030], [.0790, .118, .026], .0046, .0016)(X, y, z); d = smin(d, s, .008); } return d; };
      bb = [-.115, .02, -.19, .115, .30, .11];
    } else return null;
    return { f, bb };
  }
  function fallField(S, H, q, cloth) {
    const o = Object.assign({ length: .6, part: 0, frame: 1, volume: 0, front: 1, curl: 0 }, q), { h, hs: s } = S, [ox, oy, oz] = S.headO, { cran } = H;
    const end = (1.505 - o.length * .245) * h, cu = o.curl, V = o.volume;
    const vol = ellipsoid([0, .158, -.022], [.086 + V * .050, .090 + V * .024, .104 + V * .022]), low = ellipsoid([0, .058, -.030], [.088 + V * .068, .125, .092 + V * .024]);
    const fur = (p, a) => a * (1 - abs(sin(p)) * 1.6);
    const f = (X, Y, Z) => {
      const x = (X - ox) / s, y = (Y - oy) / s, z = (Z - oz) / s, ax = abs(X), an = atan2(x, z + .022);
      let d = smin(cran(x, y, z) - .011, vol(x, y, z), .02);
      const R = .086 + V * .052 * sstep(-.14, .02, y), rz = .092 + V * .022;
      const col = max((hypot(x / R, (z + .022) / rz) - 1) * min(R, rz), y - .150);
      d = smin(d, col, .03); if (V) d = smin(d, low(x, y, z), .04); d *= s;
      const g = cloth(X, Y, Z), inF = (.030 + .014 * cu) * h, outF = (.124 - .026 * cu + .020 * V * cu) * h;
      const lock = max(g - (.015 + .007 * cu), inF - ax, ax - outF, Y - 1.50 * h, -.030 - Z), sheet = max(g - (.013 + .008 * cu), ax - outF, Z - .024, Y - 1.50 * h);
      d = smin(d, o.front ? min(lock, sheet) : sheet, .030);
      const nn = noise(X * 34, Y * 9, Z * 34), e = end + (Z < 0 ? -.012 * h : 0) + (.010 + .020 * cu) * (nn + .5 * sin(an * 17)) + max(0, ax - .070 * h) * .30;
      d = smax(d, e - Y, .005 + .017 * cu);
      if (Y < 1.47 * h) d = smax(d, -g - .003, .003);
      const up = clamp((.189 - y) / .075, 0, 1), w = (.0665 * o.frame) * Math.pow(up, .55) * (y < .02 ? 1 - .22 * sstep(.02, -.07, y) : 1);
      const px = (x - o.part * sstep(.10, .19, y)), hole = smax(abs(px) - w, (.004 - .010 * cu) - z, .014) * s; if (y < .195) d = smax(d, -hole, .010);
      if (cu) {
        const j = floor(an * 4.4 + .5 * noise(an * 2.1, y * 5, 1)), wind = sin(y * 108 + j * 2.4 + noise(x * 9, y * 9, z * 9) * 2.2), rope = abs(sin(an * 11 + wind * .62 + noise(x * 13, y * 7, z * 13) * 1.3));
        const top = sstep(.235, .195, y), lump = sin((x + noise(x * 21, y * 21, z * 21) * .013) * 96) * cos(y * 92 + 1) + sin(y * 96 + wind) * cos(z * 94);
        d -= cu * (.0100 * (rope * 1.3 - .85) * top + .0040 * lump + .0032 * wind * top);
      } else { const low2 = sstep(1.49 * h, 1.43 * h, Y); d -= (fur(an * 19 + noise(x * 13, y * 3, z * 13) * 1.1, .0019) + .0016 * sin(an * 7 + 1.7)) * sstep(0, .05, hypot(x, z + .022)) * (1 - low2) + fur(X * 215 + noise(X * 13, Y * 4, Z * 13) * 1.5, .0026) * low2; }
      if (o.part !== null && y > .15) d += .0040 * exp(-(((x - o.part) / .0042) ** 2)) * sstep(-.09, -.02, z);
      return d;
    };
    const wx = (.128 + V * .09) * s + .02; f.bb = [-max(wx, .135 * h), end - .06, -.215 * h, max(wx, .135 * h), oy + (.262 + V * .035) * s, .195 * h];
    const W = (x, y, z) => { const a = sstep(1.545 * h, 1.455 * h, y), b2 = sstep(1.490 * h, 1.415 * h, y); return [[4, 1 - a], [3, a * (1 - b2)], [2, a * b2]]; };
    return { f, W };
  }
  function toneOf(THREE, S, q, base, kind) {
    const mk = (c) => new THREE.Color(c), A = mk(base), R = q.root !== undefined ? mk(q.root) : null, T = q.tip !== undefined ? mk(q.tip) : null, G = mk(q.greyColor === undefined ? 0xc9c3b8 : q.greyColor), N = q.chin !== undefined ? mk(q.chin) : null, gr = q.grey || 0;
    if (!R && !T && !gr && !N) return base;
    const [ox, oy, oz] = S.headO, s = S.hs, out = mk(0);
    return (X, Y, Z) => {
      const x = (X - ox) / s, y = (Y - oy) / s, z = (Z - oz) / s, r = hypot(x / .0765, (y - .146) / .088, (z + .014) / .098) - 1; out.copy(A);
      if (R) out.lerp(R, sstep(.175, .225, y) * sstep(.42, .16, r));
      if (T) out.lerp(T, clamp(sstep(.10, .85, r) * .60 + sstep(.12, -.10, y) * .45 + .30 * noise(x * 60, y * 22, z * 60), 0, 1));
      if (N) out.lerp(N, sstep(.050, .010, y + .10 * abs(x)) * (.62 + .38 * noise(x * 90, y * 40, z * 90)));
      if (gr) out.lerp(G, clamp(gr * (.75 + .85 * noise(x * 120, y * 34, z * 120) + (kind === 'hair' ? .35 * sstep(.05, .08, abs(x)) : 0)), 0, .95));
      return out;
    };
  }
  function beardField(kind, H, q = {}) {
    if (!kind || kind === 'stubble') return null; const { skull } = H, L = q.length === undefined ? (kind === 'full' ? 1 : 0) : clamp(q.length, 0, 1), full = L > .3, mid = (a, b) => a + (b - a) * L;
    const given = q.length !== undefined, wd = q.wide || 0, drop = given ? ellipsoid([0, mid(.028, .002), mid(.050, .056)], [mid(.030, .045) + .014 * wd, mid(.026, .044), mid(.026, .034)]) : ellipsoid([0, .002, .056], full ? [.045, .044, .034] : [.028, .020, .024]), th = given ? mid(.0032, .0115) + .003 * wd : full ? .0115 : .0052;
    const lipL = cone([.004, .066, .094], [.030, .054, .080], .0075, .0045), lipR = cone([-.004, .066, .094], [-.030, .054, .080], .0075, .0045);
    const fill = ellipsoid([0, .054, .084], [.024, .017, .0155]);
    const f = (x, y, z) => {
      let d = smax(smin(skull(x, y, z) - th, drop(x, y, z), .02), y - .052 - 1.25 * max(0, .072 - z), .010);
      d = smax(d, -z - .002 + (y < .04 ? .0 : 0), .010);
      d = smin(d, min(lipL(x, y, z), lipR(x, y, z)), .006); if (given) d = smin(d, fill(x, y, z), .008);
      if (full) d -= .0021 * L * (1 - abs(sin((x * (1 + 4 * max(0, .06 - y)) + noise(x * 24, y * 12, z * 24) * .004) * 230)) * 1.6);
      return smax(d, y - .125, .006);
    };
    return { f, bb: given ? [-.095, -.055, -.02, .095, .135, .125] : [-.09, -.055, -.02, .09, .135, .125] };
  }
  function shadeJaw(THREE, S, e, skin) {
    const q = e.beard; if (!q || q.style !== 'stubble') return skin; const A = new THREE.Color(skin), K = new THREE.Color(q.color), out = new THREE.Color(), [ox, oy, oz] = S.headO, s = S.hs, am = q.amount === undefined ? .55 : q.amount;
    return (X, Y, Z) => { const x = (X - ox) / s, y = (Y - oy) / s, z = (Z - oz) / s, a = abs(x), line = .046 + 1.25 * max(0, .072 - z), jaw = sstep(line + .010, line - .008, y) * sstep(-.012, .008, z) * sstep(-.030, -.006, y);
      const lip = exp(-(((y - .064 + a * .22) / .0065) ** 2)) * sstep(.036, .026, a) * sstep(.05, .07, z); const shut = q.closed ? sstep(.050, .036, a) * sstep(.072 - a * .22, .064 - a * .22, y) * sstep(.030, .038, y) * sstep(.05, .07, z) : 0;
      return out.copy(A).lerp(K, am * clamp(max(jaw, lip, shut) * (.86 + .3 * noise(x * 130, y * 130, z * 130)), 0, 1)); };
  }
  function build(THREE, e, lod = 1) {
    const S = skeleton(e), { h, b, P } = S, o = Object.assign({ top: 'jacket', bottom: 'trousers' }, e.outfit), c = e.palette;
    const layers = [], Yax = [0, 1, 0], Xax = [1, 0, 0], Zv = [0, 0, 1], w = b.width, bel = b.belly;
    const add = (name, prims, opt) => { layers.push(Object.assign({ name, prims, mat: 0, res: .0180, k: .02 }, opt)); return layers[layers.length - 1]; };
    const lerpW = (a, ba, bb) => [[ba, 1 - a], [bb, a]];
    const trunkW = (x, y) => {
      const a = sstep(P[0][1] - .02 * h, P[1][1] + .04 * h, y), d = sstep(P[1][1] + .03 * h, P[2][1] + .07 * h, y), n = sstep(P[3][1] - .015 * h, P[3][1] + .045 * h, y);
      return [[0, (1 - a)], [1, a * (1 - d)], [2, a * d * (1 - n)], [3, a * d * n]];
    };
    const skirtW = (reach, shin, band = .080) => (x, y, z) => {
      if (y > S.hipY + .05 * h) return trunkW(x, y);
      const side = sstep(-band * h, band * h, x), t = sstep(S.hipY + .05 * h, S.hipY - .17 * h, y) * reach * (.86 + .14 * sstep(-.09 * h, .09 * h, z));
      const k = shin * sstep(P[14][1] + .10 * h, P[14][1] - .20 * h, y);
      const kl = t * k * max(0, 2 * side - 1), kr = t * k * max(0, 1 - 2 * side);
      return [[0, 1 - t], [13, t * side - kl], [17, t * (1 - side) - kr], [14, kl], [18, kr]];
    };
    const wst = b.waist || 1, nk = b.neck || 1;
    const trunk = (g, y0, y1, flare = 0, low = null) => {
      const st = [[.86, .150, .104, 0, -.004], [.95, .163 * b.hips, .112, 0, -.006], [1.03, .148 + bel * .22, .104 + bel * .62, 0, bel * .42], [1.10, .140 * wst + bel * .24, .102 * (.5 + .5 * wst) + bel * .62, 0, bel * .45], [1.20, .153 * (.45 + .55 * wst) + bel * .14, .110 + bel * .32, 0, bel * .24],
        [1.31, .172 * b.chest, .118 * b.chest, 0, -.002], [1.380, .166 * b.shoulders, .100, 0, -.010], [1.420, .134 * b.shoulders, .080, 0, -.014], [1.458, .086, .069, 0, -.016], [1.50, .064, .063, 0, -.012]]
        .map(q => [q[0] * h, (q[1] * w + g) * h, (q[2] * (.4 + .6 * w) + g) * h, 0, q[4] * h]);
      let r = st.filter(q => q[0] < y1 * h - .004);
      const at = (y) => { let i = 0; while (i < st.length - 2 && y > st[i + 1][0]) i++; const a = st[i], z = st[i + 1], t = clamp((y - a[0]) / (z[0] - a[0]), 0, 1); return a.map((v, q) => v + (z[q] - v) * t); };
      r.push(Object.assign(at(y1 * h), { 0: y1 * h }));
      if (y0 < .95) { r = r.filter(q => q[0] > .99 * h); const a = at(.95 * h), B0 = at(1.03 * h);
        r.unshift([y0 * h, B0[1] * .5 + a[1] * .5 + flare * h, B0[2] * .5 + a[2] * .5 + flare * h * .9, 0, B0[4] * .6], [(y0 + .97) / 2 * h, (B0[1] + a[1]) / 2 + flare * .5 * h + .004, (B0[2] + a[2]) / 2 + flare * .48 * h, 0, B0[4] * .8]); }
      else r = [Object.assign(at(y0 * h), { 0: y0 * h }), ...r.filter(q => q[0] > y0 * h + .004)];
      return r;
    };
    const hang = (y0, amp, n) => (t, an) => { const q = sstep(1.02 * h, y0 * h, t); return amp * q * (sin(an * n + sin(an * 2 + 1.3) * 1.4) * .7 + .3 * sin(an * (n * 2 - 1) + 2)); };
    const DR = o.tailored ? .30 : 1, drape = (x, y, z) => o.tailored ? DR * (.0032 * noise(x * 8, y * 10, z * 8) + .0013 * noise(x * 26 + y * 14, y * 20, z * 26)) : .0032 * noise(x * 8, y * 10, z * 8) + .0013 * noise(x * 26 + y * 14, y * 20, z * 26);
    const sleeve = (s, g, end, loose = 0) => {
      const a = s > 0 ? 6 : 10, O = P[a], ax = [s * sin(A_SPREAD), -cos(A_SPREAD), 0], el = S.up, L = S.up + S.lo, lm = b.limbs, ud = [cos(A_SPREAD) * s, sin(A_SPREAD), 0];
      const f = loft(O, ax, ud, [[-.014 * h, .036 * h * lm + g * .5, .044 * h * lm + g * .6], [.045 * h, .049 * h * lm + g * .8, .058 * h * lm + g * .9], [el * .55, (.044 * lm + loose * .3) * h + g, (.050 * lm + loose * .3) * h + g], [el, (.040 * lm + loose * .5) * h + g, (.044 * lm + loose * .5) * h + g], [el + S.lo * .45, (.037 * lm + loose * .8) * h + g, (.041 * lm + loose * .8) * h + g], [L * end, (.029 * lm + loose) * h + g, (.033 * lm + loose) * h + g]],
        { vd: Zv, cap: .020, disp: (t, an, x, y, z) => .0042 * sin((t - el) * 125 + sin(an + 1) * 2.1) * exp(-(((t - el) / (.055 * h)) ** 2)) + .0022 * sin((t - L * end) * 120 + cos(an) * 1.6) * exp(-(((t - L * end + .055) / .035) ** 2)) + .0028 * noise(x * 24, y * 24, z * 24) });
      const W = (x, y, z) => { const t = f.t(x, y, z), q = sstep(-.075 * h, .035 * h, t), k = sstep(el - .035 * h, el + .035 * h, t); return [[2, (1 - q) * .55], [a - 1, (1 - q) * .45], [a, q * (1 - k)], [a + 1, q * k]]; };
      return { f, W };
    };
    const armR = (t, lm) => { const k = [[-.014, .036, .044], [.045, .049, .058], [S.up / h * .55, .044, .050], [S.up / h, .040, .044], [(S.up + S.lo * .45) / h, .037, .041], [(S.up + S.lo) / h, .029, .033]]; let i = 0; while (i < 4 && t > k[i + 1][0]) i++; const a = k[i], b2 = k[i + 1], u = clamp((t - a[0]) / (b2[0] - a[0]), 0, 1); return [(a[1] + (b2[1] - a[1]) * u) * lm, (a[2] + (b2[2] - a[2]) * u) * lm]; };
    const armLoft = (s, g, from, end, loose, skin) => {
      const a = s > 0 ? 6 : 10, ax = [s * sin(A_SPREAD), -cos(A_SPREAD), 0], el = S.up, L = S.up + S.lo, lm = b.limbs, ud = [cos(A_SPREAD) * s, sin(A_SPREAD), 0], st = [], n = 7;
      for (let i = 0; i <= n; i++) { const t = (from + (L * end / h - from) * i / n), r = armR(t, lm), k = i / n, sk = skin ? [.80 - .02 * k, .80 - .03 * k] : [1, 1]; const cap0 = !skin && !i ? .62 : 1; r[0] *= cap0; r[1] *= cap0; st.push([t * h, (r[0] * sk[0] + loose * k * k) * h + g * cap0, (r[1] * sk[1] + loose * k * k) * h + g]); }
      const f = loft(P[a], ax, ud, st, { vd: Zv, cap: skin ? .012 : .005, disp: skin ? null : (t, an, x, y, z) => .0022 * noise(x * 24, y * 24, z * 24) + .0024 * sstep(L * end - .024, L * end - .020, t) + .0030 * sin((t - el * .5) * 90 + cos(an) * 2) * exp(-(((t - el * .55) / .06) ** 2)) });
      const W = (x, y, z) => { const t = f.t(x, y, z), q = sstep(-.075 * h, .035 * h, t), k = sstep(el - .035 * h, el + .035 * h, t); return [[2, (1 - q) * .55], [a - 1, (1 - q) * .45], [a, q * (1 - k)], [a + 1, q * k]]; };
      return { f, W };
    };
    const arms = (g, end, loose) => [1, -1].map(s => end < .9 ? armLoft(s, g, -.034, end, loose, false) : sleeve(s, g, end, loose));
    const yoke = (g) => [1, -1].map(s => ({ f: cone([s * .040 * h, 1.436 * h, -.014 * h], [s * (S.sh - .030 * h), (1.386 - S.drop) * h, -.012 * h], .044 * h + g * h, .047 * h + g * h * .8), W: (x, y) => { const q = sstep(.05 * h, S.sh, abs(x)); return [[2, 1 - q * .6], [s > 0 ? 5 : 9, q * .6]]; } }));
    const legLoft = (s, wide, end) => {
      const t = s > 0 ? 13 : 17, O = P[t], L = S.th + S.sn, kn = S.th, m = (b.limbs + b.hips) / 2;
      const f = loft([O[0], O[1], O[2]], [0, -1, 0], Xax, [[-.05 * h, .070 * m * h, .088 * m * h, -s * .004, -.008], [.05 * h, .080 * m * h, .092 * m * h, 0, -.006], [kn * .55, (.069 * m + wide * .4) * h, (.078 * m + wide * .4) * h, 0, 0], [kn, (.056 * m + wide * .7) * h, (.062 * m + wide * .7) * h, 0, .004], [kn + S.sn * .45, (.053 * m + wide * .9) * h, (.060 * m + wide * .9) * h, 0, -.008], [L * end, (.045 * m + wide) * h, (.055 * m + wide) * h, 0, .004]],
        { vd: Zv, cap: .008, disp: (q, an, x, y, z) => .0042 * sin((q - kn) * 105 + cos(an) * 2) * exp(-(((q - kn) / .06) ** 2)) + .0055 * sin((q - L * end) * 88 + sin(an) * 1.7) * exp(-(((q - L * end + .05) / .055) ** 2)) + .0034 * noise(x * 20, y * 12, z * 20) + .003 * exp(-((sin(an) / .16) ** 2)) * (cos(an) > 0 ? 1 : 0) });
      const W = (x, y, z) => { const q = f.t(x, y, z), a = sstep(-.06 * h, .09 * h, q), k = sstep(kn - .045 * h, kn + .045 * h, q), n = sstep(L - .05 * h, L + .03 * h, q) * .7; return [[0, 1 - a], [t, a * (1 - k)], [t + 1, a * k * (1 - n)], [t + 2, a * k * n]]; };
      return { f, W };
    };
    const vee = (yb, wTop, lap, depth = .017, gap = 0) => (d, x, y, z) => {
      if (z < 0 || y < yb * h - .02) return d;
      const t = (y / h - yb) / (1.47 - yb), v = (gap + t * wTop) * h, X = abs(x);
      const m = sstep(-.02, .05, t);
      return m > 0 ? smax(d, min((v - X) * .95, d + depth), depth > .017 || LIGHT ? .011 : .005) : d;
    };
    const VEE = () => { const q = { jacket: [1.10, .064], cardigan: [1.04, .064], overshirt: [.80, .080] }[o.top]; return [o.open || q[0], o.openWidth || q[1]]; };
    const placket = (yb, y0) => (d, x, y, z) => (z > 0 && y < yb * h && y > y0 * h) ? d + .0045 * exp(-(((x - .012) / .0045) ** 2)) - .0022 * sstep(.012, .016, x) * (1 - sstep(.05, .09, x)) : d;
    let hem = .86, outer = null, extraTop = 0;
    const gT = { coat: .024, jacket: .018, cardigan: .016, overshirt: .018, sweater: .014, [o.cloth === 'leather' ? 'jacket' : '-']: .011, dress: .010, shirt: .012, polo: .012, tshirt: .012 }[o.top];
    const LIGHT = o.top === 'shirt' || o.top === 'polo' || o.top === 'tshirt', OPENED = o.top === 'jacket' || o.top === 'cardigan' || o.top === 'overshirt', leather = o.cloth === 'leather' ? 3 : 0;
    const armEnd = o.sleeve || (LIGHT ? (o.top === 'shirt' ? .955 : .40) : 0), bare = o.neck || (LIGHT || (o.top === 'dress' && o.open) ? (o.top === 'tshirt' ? 'crew' : 'open') : null);
    const NECK = { crew: [.080, .088], scoop: [.094, .116], open: [.074, .080] }[bare === 'high' ? null : bare], neckE = (x, y, z) => (hypot(x / (NECK[0] * h), (z + .012 * h) / ((z < -.012 * h ? .066 : NECK[1]) * h)) - 1) * (z < -.012 * h ? .066 : min(NECK[0], NECK[1])) * h;
    const neckCut = (d, x, y, z, deep = .020) => !NECK || y < 1.30 * h ? d : smax(d, min(-neckE(x, y, z), d + deep), .012);
    const cord = (name, field, cut, color, W, y0, r = .0062) => { const f = (x, y, z) => hypot(field(x, y, z) + r * .55, cut(x, y, z)) - r; f.bb = [-.16 * h, y0 * h, -.14 * h, .16 * h, 1.52 * h, .22 * h + bel]; add(name, [{ f, W }], { color, mat: leather, res: .0058, hide: .012, post: (d, x, y) => smax(d, y0 * h + .004 - y, .004) }); };
    const under0 = (l) => (x, y, z) => { let d = l.prims[0].f(x, y, z); for (let i = 1; i < l.prims.length; i++) d = smin(d, l.prims[i].f(x, y, z), l.k); return d - drape(x, y, z); };
    const cuff = o.top === 'sweater' ? .93 : .955;
    if (o.top === 'coat') {
      hem = o.hem || .47;
      const fl = o.flare || .035, v = vee(o.open || 1.13, o.openWidth || .066, .070, NECK || o.gap ? .034 : .017, o.gap || 0), pl = o.gap ? (d) => d : placket(o.open || 1.13, hem);
      const f = loft([0, 0, 0], Yax, Xax, trunk(gT, hem, 1.478, fl), { vd: Zv, cap: .010, disp: hang(hem, .012, 7) });
      const slv = [1, -1].map(s => sleeve(s, .013 * h, cuff, .004)), sk = skirtW(.80, .24, hem < .42 ? .150 : .085);
      outer = add('coat', [{ f, W: sk }, ...slv, ...yoke(gT - .012)], { color: c.outer, k: .055 * h, closed: (d, x, y, z) => d - drape(x, y, z), post: (d, x, y, z) => neckCut(pl(v(d - drape(x, y, z), x, y, z), x, y, z), x, y, z, .040) + (o.belt ? .010 * exp(-(((y - 1.065 * h) / .020) ** 2)) : 0) });
      if (o.belt) add('belt', [{ f: loft([0, 0, 0], Yax, Xax, [[1.043 * h, .164 * w * h, .124 * h, 0, 0], [1.065 * h, .160 * w * h, .121 * h, 0, 0], [1.087 * h, .163 * w * h, .124 * h, 0, 0]], { vd: Zv, cap: .006 }), W: trunkW }, { f: box([.012, 1.066 * h, .128 * h], [.024, .026, .012], .006), W: trunkW }], { color: c.trim, res: .010, k: .008 });
    } else if (OPENED) {
      hem = o.hem || .83;
      const yb = VEE()[0], v = vee(yb, VEE()[1], 0, NECK ? .032 : .017, o.gap || (o.top === 'overshirt' ? .020 : 0)), pl = o.top === 'overshirt' || o.gap ? (d) => d : placket(yb, hem);
      const f = loft([0, 0, 0], Yax, Xax, trunk(gT, hem, 1.474, .006), { vd: Zv, cap: .010 });
      outer = add('jacket', [{ f, W: skirtW(.62, 0) }, ...yoke(gT - .010), ...arms(.010 * h, o.sleeve || cuff, .002)], { color: c.outer, mat: leather, k: .050 * h, res: o.top === 'overshirt' || leather ? .0145 : .0180, closed: (d, x, y, z) => d - drape(x, y, z), post: (d, x, y, z) => { d = pl(v(d - drape(x, y, z), x, y, z), x, y, z); if (NECK) d = neckCut(d, x, y, z, .040);
        if (o.tailored && z > 0) for (const s of [1, -1]) { const X = (s * x - .100 * h) / (.046 * h), Y = (y - (.968 - .010 * X) * h) / (.013 * h), q = max(abs(X), abs(Y)); d -= .0032 * (1 - sstep(.90, 1.06, q)); }
        if (o.top !== 'overshirt' && !leather && !o.tailored) for (const s of [1, -1]) if (z > 0) { const X = (s * x - .098 * h) / (.052 * h), Y = (y - .935 * h) / (.070 * h), q = max(abs(X), abs(Y)); d -= .005 * (1 - sstep(.93, 1.05, q)); }
        return d; } });
    } else if (o.top === 'dress') {
      hem = o.hem || .30;
      const f = loft([0, 0, 0], Yax, Xax, trunk(gT, hem, 1.470, o.flare || .055), { vd: Zv, cap: .010, disp: hang(hem, .017, 9) });
      outer = add('dress', [{ f, W: skirtW(1, .55, .135) }, ...yoke(gT - .008), ...((o.sleeve || .80) < .6 ? arms(.008 * h, o.sleeve, .008) : [1, -1].map(s => sleeve(s, .006 * h, o.sleeve || .80, .006)))], { color: c.outer, k: .045 * h, closed: o.open ? (d, x, y, z) => d - drape(x, y, z) * .7 : null,
        post: (d, x, y, z) => { d = d - drape(x, y, z) * .7 + .006 * exp(-(((y - 1.085 * h) / .014) ** 2)); if (o.open) d = placket(o.open, 1.09)(vee(o.open, o.openWidth || .056)(d, x, y, z), x, y, z); return neckCut(d, x, y, z); } });
    } else if (LIGHT) {
      hem = o.hem || (o.top === 'shirt' ? .84 : .87);
      const f = loft([0, 0, 0], Yax, Xax, trunk(gT, hem, 1.466, o.flare || .012), { vd: Zv, cap: .006 }), yb = o.open || 1.375, v = o.top === 'tshirt' ? (d) => d : vee(yb, o.openWidth || .050), pl = o.top === 'tshirt' ? (d) => d : placket(yb, o.top === 'polo' ? 1.24 : hem);
      outer = add('top', [{ f, W: skirtW(.72, 0) }, ...yoke(gT - .008), ...arms(.009 * h, armEnd, armEnd < .9 ? .006 : .004)], { color: c.outer, k: .045 * h, res: .0145, closed: (d, x, y, z) => d - drape(x, y, z), post: (d, x, y, z) => neckCut(pl(v(d - drape(x, y, z), x, y, z), x, y, z), x, y, z) });
    } else {
      hem = o.hem || .885;
      const f = loft([0, 0, 0], Yax, Xax, trunk(gT, hem, 1.482, .004), { vd: Zv, cap: .012 });
      const rib = (y) => (1 - sstep((hem + .035) * h, (hem + .05) * h, y));
      outer = add('sweater', [{ f, W: skirtW(.30, 0) }, ...yoke(gT - .008), ...[1, -1].map(s => sleeve(s, .011 * h, cuff, .006))], { color: c.outer, k: .055 * h, post: (d, x, y, z) => d - drape(x, y, z) * 1.3 - rib(y) * (.0018 * sin(atan2(x, z) * 62) - .003) });
    }
    const printed = (base, q) => { const A = new THREE.Color(base), Bc = new THREE.Color(q.color), out = new THREE.Color(), s = q.size || .03, md = (v) => ((v % 1) + 1) % 1;
      return (x, y, z) => { const u = (x + z * .35) / s, v = y / s; let t = 0;
        if (q.kind === 'stripes') t = md(u) < .42 ? 1 : 0; else if (q.kind === 'check') t = ((md(u) < .5 ? 1 : 0) + (md(v) < .5 ? 1 : 0)) / 2;
        else { const j = floor(v), i = floor(u + (j & 1) * .5), a = md(u + (j & 1) * .5) - .5 + (h3(i, j, 3) - .5) * .30, b2 = md(v) - .5 + (h3(i, j, 7) - .5) * .30; t = hypot(a, b2 * .8) < .29 ? 1 : 0; }
        return out.copy(A).lerp(Bc, t); }; };
    if (o.pattern && outer) { outer.color = printed(c.outer, o.pattern); outer.res = min(outer.res, o.pattern.kind === 'spots' ? .0058 : .0075); }
    if (OPENED || o.top === 'coat') {
      const A1 = new THREE.Color(c.inner), A2 = o.stripes && new THREE.Color(c.stripe || 0x22242a), band = o.stripes || .056;
      if (NECK) add('shirt', [{ f: loft([0, 0, 0], Yax, Xax, trunk(gT - .0125, o.gap ? o.innerHem || .84 : o.top === 'overshirt' ? .84 : .98, 1.468), { vd: Zv, cap: .008 }), W: o.top === 'overshirt' || o.gap ? skirtW(.55, 0) : trunkW }, ...yoke(gT - .0245)], { color: A2 ? (x, y, z) => { const t = ((y / h + z * .02) / band) % 1; return t < .45 ? A2 : A1; } : c.inner, k: .045 * h, res: o.stripes ? .0085 : .013, hide: .010, post: (d, x, y, z) => neckCut(smax(d - .4 * drape(x, y, z), .02 - z - .10 * sstep(1.40 * h, 1.44 * h, y), .01), x, y, z) });
      else add('shirt', [{ f: loft([0, 0, 0], Yax, Xax, trunk(gT - .0125, o.gap ? o.innerHem || .86 : .98, 1.480), { vd: Zv, cap: .01 }), W: o.gap ? skirtW(.55, 0) : trunkW }], { color: c.inner, res: .013, post: (d, x, y, z) => smax(smax(d + (z > 0 ? .002 * exp(-((x / .004) ** 2)) : 0), .02 - z, .01), abs(x) - .098 * h, .01) });
    }
    if (o.belt && LIGHT) { const S0 = new THREE.Color(c.trim), S1 = new THREE.Color(0xb9bcc2), y0 = hem + .004; add('belt', [{ f: loft([0, 0, 0], Yax, Xax, trunk(gT + .009, y0, y0 + .030), { vd: Zv, cap: .004 }), W: trunkW }], { color: (x, y, z) => z > 0 && abs(x) < .026 && (abs(x) > .016 || abs(y - (y0 + .015) * h) > .010) ? S1 : S0, mat: 3, res: .0062, k: .008 }); }
    if (o.underHem) { const q = o.underHem; add('skirt', [{ f: loft([0, 0, 0], Yax, Xax, trunk(gT - .004, q.to, hem + .035, .016), { vd: Zv, cap: .006 }), W: skirtW(.72, 0) }], { color: q.pattern ? printed(q.color, q.pattern) : q.color, res: .0090 }); }
    { const l = outer && layers.find(q => q.name === 'shirt'); if (l) outer.under = (x, y, z) => l.d(x, y, z); }
    if (o.innerPattern) { const l = layers.find(q => q.name === 'shirt'); if (l) { l.color = printed(c.inner, o.innerPattern); l.res = min(l.res, .0085); } }
    const wornG = gT - (OPENED || o.top === 'coat' ? .0125 : 0), throat = (g) => loft([0, 1.40 * h, -.016 * h], [0, .990, .14], Xax, [[0, .062 * h + g, .060 * h + g], [.07 * h, .053 * nk * h + g, .056 * nk * h + g], [.12 * h, .050 * nk * h + g, .054 * nk * h + g]], { cap: .012 });
    if (NECK) add('bust', [{ f: loft([0, 0, 0], Yax, Xax, trunk(wornG - .0095, bare === 'scoop' ? 1.29 : bare === 'crew' ? 1.35 : max(1.17, (o.open || 1.375) - .04), 1.462), { vd: Zv, cap: .012 }), W: trunkW }, ...yoke(wornG - .0175), { f: throat(.0006), W: (x, y) => lerpW(sstep(1.43 * h, 1.50 * h, y), 2, 3) }], { color: c.skin, mat: 1, res: .0115, k: .030 * h, hide: .0062, post: (d, x, y, z) => { const X = abs(x) / h, cl = 1.418 + X * .12; return z > 0 ? d - .0022 * exp(-(((y / h - cl) / .008) ** 2)) * sstep(.014, .030, X) * sstep(.105, .08, X) : d; } });
    const sleeveEnd = LIGHT || OPENED ? armEnd : o.top === 'dress' ? (o.sleeve || .80) : 1;
    if (sleeveEnd && sleeveEnd < .9 && (LIGHT || OPENED || sleeveEnd < .6)) add('arm', [1, -1].map(s => armLoft(s, 0, max(.05, (S.up + S.lo) / h * sleeveEnd - .085), .995, 0, true)), { color: c.skin, mat: 1, res: .0125, k: .004, hide: .010 });
    if (o.cuffs && (OPENED || o.top === 'coat')) add('cuff', [1, -1].map(s => armLoft(s, .0075 * h, .485, .985, 0, false)), { color: c.inner, res: .0078, k: .004, hide: .006 });
    const inside = o.collar === 'inner';
    if (o.collar === 'shirt' || o.collar === 'stand' || inside) {
      const base = inside ? layers.find(l => l.name === 'shirt') : outer, rise = loft([0, 1.440 * h, -.013 * h], [0, .985, .17], Xax, [[0, .080 * h, .078 * h], [.030 * h, .068 * h, .069 * h], [.058 * h, .0640 * h, .0655 * h]], { cap: .004 });
      const under = (x, y, z) => { let d = base.prims[0].f(x, y, z); for (let i = 1; i < base.prims.length; i++) d = smin(d, base.prims[i].f(x, y, z), base.k); return smin(d - drape(x, y, z), rise(x, y, z), .016 * h); };
      const wide = o.collarSize || 1, VQ = o.tie !== undefined ? [1.440, .012] : inside ? [1.405, .034] : OPENED ? VEE() : [o.open || 1.375, o.openWidth || (o.top === 'dress' ? .056 : .050)], xi = (y) => max(.008, (o.top === 'overshirt' ? .020 : 0) + (y / h - VQ[0]) / (1.47 - VQ[0]) * VQ[1] - .001) * h + max(0, 1.458 * h - y) * .52, CO = new THREE.Color(c.collar || (inside ? c.inner : c.outer)).multiplyScalar(c.collar ? 1 : 1.06).getHex();
      if (o.collar !== 'stand') { const f = (x, y, z) => { const X = abs(x), rh = hypot(x, z + .013 * h), s1 = hypot(max(0, rh - .066 * h), 1.490 * h - y), a = atan2(X, z + .013 * h), reach = (.050 + .036 * wide * sstep(.95, .42, a)) * h; let d = under(x, y, z) - .0062; d = smax(d, s1 - reach, .004); if (z > 0) d = smax(d, (xi(y) - X) * .9, .004); if (inside) d = smax(d, -.012 * h - z, .004); return smax(d, y - (1.490 - .018 * sstep(-.02, .06, z)) * h, .006); };
        f.bb = [-.16 * h, 1.375 * h, -.13 * h, .16 * h, 1.51 * h, .17 * h]; add('collar', [{ f, W: (x, y) => lerpW(.35 * sstep(1.44 * h, 1.50 * h, y), 2, 3) }], { color: CO, mat: inside ? 0 : leather, res: .0066 }); }
      else { const ring = loft([0, 1.432 * h, -.014 * h], [0, .985, .17], Xax, [[0, .098 * h, .096 * h], [.030 * h, .082 * h, .084 * h], [(.030 + .044 * wide) * h, .080 * h, .084 * h]], { cap: .004 }), f = (x, y, z) => { let d = abs(ring(x, y, z) + .005) - .005; if (z > 0) d = smax(d, (.030 * h + max(0, y - 1.44 * h) * .45 - abs(x)) * .9, .004); return d; };
        f.bb = [-.12 * h, 1.42 * h, -.14 * h, .12 * h, 1.53 * h, .12 * h]; add('collar', [{ f, W: (x, y) => lerpW(.25 * sstep(1.46 * h, 1.51 * h, y), 2, 3) }], { color: CO, mat: leather, res: .0066 }); }
    }
    if (NECK && bare !== 'open') { const l = OPENED || o.top === 'coat' ? layers.find(q => q.name === 'shirt') : outer; cord('rib', under0(l), (x, y, z) => neckE(x, y, z) - .0045, o.stripes ? (c.stripe || 0x22242a) : new THREE.Color(l === outer ? c.outer : c.inner).multiplyScalar(.94).getHex(), trunkW, 1.30, .0078); }
    if (o.zip && OPENED) { const q = VEE(); cord('rib', under0(outer), (x, y, z) => z < .02 ? .05 : (abs(x) - max(.003, (y / h - q[0]) / (1.47 - q[0]) * q[1]) * h) * .95 - .003, 0x9a9da2, trunkW, q[0] - .01, .0056); }
    if (o.top === 'overshirt' || ((LIGHT || o.top === 'dress') && bare === 'open' && o.top !== 'tshirt')) {
      const q = o.top === 'overshirt' ? VEE() : [o.open || 1.375, o.openWidth || (o.top === 'dress' ? .056 : .050)], gap = o.top === 'overshirt' ? .020 : 0, y0 = o.top === 'overshirt' ? hem + .01 : q[0] - .004;
      cord('rib', under0(outer), (x, y, z) => z < .02 ? .05 : (abs(x) - (gap + (y / h - q[0]) / (1.47 - q[0]) * q[1]) * h) * .95 - .0035, c.outer, o.top === 'overshirt' ? skirtW(.62, 0) : trunkW, y0, .0070); }
    if (o.collar === 'roll') add('collar', [{ f: loft([0, 1.455 * h, -.012 * h], [0, .992, .122], Xax, [[0, .080 * h, .076 * h], [.022 * h, .071 * h, .070 * h], [.044 * h, .065 * h, .065 * h], [.066 * h, .062 * h, .062 * h]], { cap: .018, disp: (t, a) => .0016 * sin(a * 40) }), W: (x, y) => lerpW(.45 + .4 * sstep(1.47 * h, 1.53 * h, y), 2, 3) }], { color: c.collar || c.outer, res: .0115 });
    else if (o.top !== 'dress' && !NECK && o.collar !== 'shirt' && o.collar !== 'stand' && o.collar !== 'inner') add('collar', [{ f: loft([0, 1.452 * h, -.014 * h], [0, .985, .17], Xax, [[0, .080 * h, .078 * h], [.030 * h, .064 * h, .066 * h], [.056 * h, .0605 * h, .062 * h]], { cap: .005 }), W: (x, y) => lerpW(.5, 2, 3) }], { color: c.inner, res: .0080 });
    if (o.scarf) {
      const tw = (t, a) => .0050 * sin(a * 3 + t * 70) + .0022 * sin(a * 7 - t * 160);
      const tail = loft([.046 * h, 1.455 * h, .116 * h], [.10, -.985, .14], Xax, [[-.05, .022, .016, 0, -.040], [-.005, .032, .016, 0, -.010], [.09, .038, .015, 0, .014], [.20, .042, .014, 0, .006], [.33, .046, .013, 0, -.018]], { cap: .006, disp: (t, a, x, y) => .0022 * sin(x * 260) - (t > .30 ? .004 * (sin(x * 420) > 0 ? 1 : 0) : 0) });
      add('scarf', [{ f: loft([0, 1.440 * h, -.010 * h], [0, .975, .22], Xax, [[0, .094 * h, .092 * h], [.028 * h, .099 * h, .098 * h], [.060 * h, .088 * h, .088 * h], [.086 * h, .072 * h, .074 * h]], { cap: .022, disp: tw }), W: (x, y) => lerpW(.35, 2, 3) }, { f: tail, W: () => [[2, 1]] }], { color: c.accent, res: .0125, k: .02 });
    }
    if (o.bottom === 'skirt') { const sh2 = o.skirt || .42; add('skirt', [{ f: loft([0, 0, 0], Yax, Xax, trunk(.002, sh2, 1.06, o.skirtFlare || .050), { vd: Zv, cap: .008, disp: hang(sh2, .012, 8) }), W: skirtW(1, .50, .135) }], { color: c.bottom, res: .0185, keepBelow: hem * h + .06, post: (d, x, y, z) => d - drape(x, y, z) * .6 }); }
    const soles = [];
    if (o.bottom === 'skirtless' || o.bottom === 'skirt') {
      const lh = o.bottom === 'skirt' ? (o.skirt || .42) : hem;
      for (const s of [1, -1]) { const q = legLoft(s, -.020, .97); add('leg', [q], { post: (d, x, y) => smax(d, y - lh * h - .20, .01), color: c.legs || c.bottom, keepBelow: lh * h + .12, res: .0180 }); }
    } else {
      const wide = o.legWide !== undefined ? o.legWide : o.bottom === 'wide' ? .024 : .006, Q = [1, -1].map(s => legLoft(s, wide, o.crop || 1.012));
      const seat = { f: loft([0, 0, 0], Yax, Xax, trunk(.004, .872, 1.05), { vd: Zv, cap: .03 }), W: (x, y, z) => skirtW(.45, 0)(x, y, z) };
      const tucked = LIGHT || o.top === 'overshirt' || leather;
      add('trousers', [seat, ...Q], { color: c.bottom, k: .016, hide: tucked ? .003 : .019, keepBelow: hem * h + (tucked ? .045 : .12), res: .0190, post: (d, x, y) => y < S.hipY - .05 * h ? smax(d, .007 - abs(x), .006) : d });
    }
    for (const s of [1, -1]) {
      const a = s > 0 ? 15 : 19, X = P[a][0], q = (v) => v * h, bx = X + s * .006;
      const heel = ellipsoid([X, q(.040), q(-.012)], [q(.037), q(.050), q(.050)]), mid = ellipsoid([bx, q(.034), q(.065)], [q(.042), q(.044), q(.085)]), toe = ellipsoid([bx + s * .004, q(.026), q(.135)], [q(.046), q(.034), q(.066)]);
      const shaft = loft([X, q(.03), -.004], Yax, Xax, [[0, q(.034), q(.044)], [q(.05), q(.034), q(.040)], [q(o.boot ? .17 : .085), q(o.boot ? .048 : .040), q(o.boot ? .055 : .046)]], { vd: Zv, cap: .006 });
      const W = (x, y, z) => { const t = sstep(q(.095), q(.140), z), n = sstep(q(.09), q(.15), y) * .8; return [[a, (1 - t) * (1 - n)], [a + 1, t], [a - 1, n * (1 - t)]]; };
      const up = (x, y, z) => smin(smin(smin(heel(x, y, z), mid(x, y, z), .035), toe(x, y, z), .04), shaft(x, y, z), .02); up.bb = [X - q(.06), 0, q(-.07), X + q(.06), q(o.boot ? .21 : .125), q(.205)];
      add('shoe', [{ f: up, W }], { color: c.shoes, mat: 3, res: .0130, post: (d, x, y) => smax(d, q(.014) - y, .004) });
      soles.push([bx, W]);
    }
    const H = headField(S), hw = () => [[4, 1]];
    const neck = loft([0, 1.40 * h, -.016 * h], [0, .990, .14], Xax, [[0, .062 * h, .060 * h], [.07 * h, .053 * nk * h, .056 * nk * h], [.12 * h, .050 * nk * h, .054 * nk * h], [.185 * h, .048 * nk * h, .054 * nk * h]], { cap: .02 });
    const hf = H.L(H.face); hf.bb = H.bb([-.095, -.01, -.12, .095, .245, .125]);
    add('head', [{ f: hf, W: hw }, { f: neck, W: (x, y, z) => { const t = sstep(1.47 * h, 1.56 * h, y), u = sstep(1.43 * h, 1.49 * h, y); return [[2, 1 - u], [3, u * (1 - t)], [4, u * t]]; } }], { color: shadeJaw(THREE, S, e, c.skin), mat: 1, res: .0076, k: .022 });
    const hs = e.hair && e.hair.style, tone = e.hair && toneOf(THREE, S, e.hair, e.hair.color, 'hair');
    if (hs === 'long' || hs === 'ringlets') { const cloth = (x, y, z) => (outer.dc || outer.d)(x, y, z), q = Object.assign(hs === 'ringlets' ? { curl: 1, volume: 1, length: .8, frame: 1.02 } : {}, e.hair); add('hair', [fallField(S, H, q, cloth)], { color: tone, mat: 2, one: true, res: hs === 'ringlets' ? .0088 : .0086 }); }
    const hair = hairField(hs, H, e.hair);
    if (hair) { const f = H.L(hair.f); f.bb = H.bb(hair.bb); add('hair', [{ f, W: hw }], { color: tone, mat: 2, res: e.hair.style === 'curly' ? .0092 : .0080 }); }
    const hat = e.headwear;
    if (hat && hat.kind === 'kippah') {
      const tl = hat.tilt === undefined ? .62 : hat.tilt, off = hat.lift === undefined ? .0185 : hat.lift, R = .060 * (hat.size || 1), py = .146 + (.088 + off) * cos(tl), pz = -.014 - (.098 + off) * sin(tl), far = (x, y, z) => hypot(x, y - py, z - pz);
      const f = H.L((x, y, z) => smax(smax(H.cran(x, y, z) - off, -(H.cran(x, y, z) - off + .016), .002), far(x, y, z) - R, .0035)); f.bb = H.bb([-.085, .10, -.16, .085, .29, .07]);
      const K0 = new THREE.Color(hat.color), K1 = new THREE.Color(hat.band === undefined ? hat.color : hat.band), K2 = new THREE.Color(hat.band2 === undefined ? hat.color : hat.band2), [ox, oy, oz] = S.headO, s = S.hs;
      add('cap', [{ f, W: hw }], { color: (X, Y, Z) => { const r = far((X - ox) / s, (Y - oy) / s, (Z - oz) / s) / R; return r > .74 && r < .81 ? K1 : r >= .81 && r < .89 ? K2 : K0; }, res: .0034 });
    }
    const brd = beardField(e.beard && e.beard.style, H, e.beard || {});
    if (brd) { const f = H.L(brd.f); f.bb = H.bb(brd.bb); add('beard', [{ f, W: hw }], { color: toneOf(THREE, S, e.beard, e.beard.color || e.hair.color, 'beard'), mat: 2, res: .0068 }); }
    const frames = {};
    for (const s of [1, -1]) {
      const n = s > 0 ? 8 : 12, O = P[n], a = [s * sin(A_SPREAD), -cos(A_SPREAD), 0], z = [0, 0, 1], m = [-s * cos(A_SPREAD), -sin(A_SPREAD), 0];
      const at = (u, v, t) => [0, 1, 2].map(i => O[i] + (a[i] * u + z[i] * v + m[i] * t) * h * .98);
      const curl = (e.attribute && e.attribute.grip === (s > 0 ? 'left' : 'right')) ? 1 : .34;
      const pr = [box(at(.046, 0, .002), [.046 * h, .038 * h, .0145 * h], .0135 * h, [a, z, m])];
      [[.029, .064, .0092], [.0095, .073, .0096], [-.010, .068, .0092], [-.028, .054, .0082]].forEach(([v, l, r]) => {
        const c1 = curl * 1.25, c2 = c1 + curl * 1.35, p0 = [.084, v, .001], p1 = [p0[0] + cos(c1) * l * .5, v * .98, .001 + sin(c1) * l * .5], p2 = [p1[0] + cos(c2) * l * .5, v * .95, p1[2] + sin(c2) * l * .5];
        pr.push(cone(at(...p0), at(...p1), r * h, r * .95 * h), cone(at(...p1), at(...p2), r * .95 * h, r * .78 * h));
      });
      pr.push(cone(at(.022, .030, .004), at(.055, .052, .012 + curl * .008), .0125 * h, .0105 * h), cone(at(.055, .052, .012 + curl * .008), at(.084, .055 - curl * .012, .018 + curl * .018), .0105 * h, .0082 * h));
      const wr = cone(at(-.075, 0, 0), at(.012, 0, 0), .0235 * h, .0225 * h), all = [...pr];
      const f = (x, y, zz) => { let d = 9; for (const g of all) d = smin(d, g(x, y, zz), .0055); return smin(d, wr(x, y, zz), .022); };
      f.bb = wr.bb.map((v, i) => i < 3 ? min(v, ...pr.map(g => g.bb[i])) : max(v, ...pr.map(g => g.bb[i])));
      add('hand', [{ f, W: (x, y, zz) => { const t = (x - O[0]) * a[0] + (y - O[1]) * a[1], k = sstep(-.03, .012, t); return [[n - 1, 1 - k], [n, k]]; } }], { color: c.skin, mat: 1, res: .0086 });
      frames[n] = { O, a, z, m, at };
    }
    const boxes = []; attribute(e, S, add, frames, boxes);
    for (const l of layers) {
      const ps = l.prims, k = l.k, n = ps.length, post = l.post;
      l.d = (x, y, z) => { let d = ps[0].f(x, y, z); for (let i = 1; i < n; i++) d = smin(d, ps[i].f(x, y, z), k); return post ? post(d, x, y, z) : d; };
      const b0 = [9, 9, 9, -9, -9, -9]; for (const p of ps) for (let i = 0; i < 3; i++) { b0[i] = min(b0[i], p.f.bb[i]); b0[i + 3] = max(b0[i + 3], p.f.bb[i + 3]); }
      l.bb = b0; if (l.closed) { const cl = l.closed; l.dc = (x, y, z) => { let d = ps[0].f(x, y, z); for (let i = 1; i < n; i++) d = smin(d, ps[i].f(x, y, z), k); return cl(d, x, y, z); }; } else l.dc = l.d;
    }
    const biggest = (m) => { const n = m.pos.length / 3, up = new Int32Array(n).map((_, i) => i), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let i = 0; i < m.tri.length; i += 3) { const a = top(m.tri[i]); up[top(m.tri[i + 1])] = a; up[top(m.tri[i + 2])] = a; } const c = new Map(); for (let i = 0; i < n; i++) { const r = top(i); c.set(r, (c.get(r) || 0) + 1); } let best = 0, w = -1; for (const [r, k] of c) if (k > best) { best = k; w = r; } const t = []; for (let i = 0; i < m.tri.length; i += 3) if (top(m.tri[i]) === w) t.push(m.tri[i], m.tri[i + 1], m.tri[i + 2]); m.tri = t; return m; };
    const loose = (l) => /tote|cane|book|pages|hand/.test(l.name); let self = null;
    const sceneD = (x, y, z) => { let d = 1; for (const l of layers) { if (l !== self && (loose(l) || loose(self))) continue; const q = l.bb; if (x < q[0] - d || y < q[1] - d || z < q[2] - d || x > q[3] + d || y > q[4] + d || z > q[5] + d) continue; const v = l.d(x, y, z); if (v < d) d = v; } return d; };
    const parts = {}, pos = [], nrm = [], col = [], aux = [], si = [], sw = [], idx = [], C = new THREE.Color();
    for (const l of layers) {
      self = l; const soft = l.name === 'head' ? .30 : .42, m = (l.one ? biggest : (q) => q)(polygonise(l.d, l.bb, l.res * lod)), base = pos.length / 3, nv = m.pos.length / 3, hid = new Uint8Array(nv);
      for (let i = 0; i < nv; i++) {
        const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], nx = m.nrm[i * 3], ny = m.nrm[i * 3 + 1], nz = m.nrm[i * 3 + 2];
        if (/shirt|trousers|leg|head|hair|beard|collar|scarf|belt|bust|arm|skirt|rib|cuff/.test(l.name)) for (const o2 of layers) if (o2 !== l && !hid[i] && !/tote|cane|book|pages|folder|papers|satchel|pack|shoe|hand/.test(o2.name)) { const q = o2.bb; if (x < q[0] || y < q[1] || z < q[2] || x > q[3] || y > q[4] || z > q[5]) continue; if (l.keepBelow && y < l.keepBelow) continue; if (o2.d(x, y, z) < -(l.hide || .019)) hid[i] = 1; }
        let ao = 0; if (!hid[i]) for (const [r, q] of [[.012, 1.1], [.03, .9], [.065, .62], [.12, .36]]) ao += q * max(0, r - max(0, sceneD(x + nx * r, y + ny * r, z + nz * r))) / r;
        ao = clamp(1 - ao * soft, .16, 1);
        C.set(typeof l.color === 'function' ? l.color(x, y, z) : l.color);
        pos.push(x, y, z); nrm.push(nx, ny, nz); col.push(C.r, C.g, C.b); aux.push(l.mat, ao);
        const acc = {}; let dm = 9; const ds = l.prims.map(p => { const d = p.f(x, y, z); dm = min(dm, d); return d; });
        l.prims.forEach((p, j) => { const g = exp(-(ds[j] - dm) / (.022 * h)); if (g < .02) return; for (const [bn, v] of p.W(x, y, z)) if (v > 0) acc[bn] = (acc[bn] || 0) + v * g; });
        const top = Object.entries(acc).sort((p, q) => q[1] - p[1]).slice(0, 4); while (top.length < 4) top.push([0, 0]);
        const sum = top.reduce((p, q) => p + q[1], 0);
        for (const [bn, v] of top) { si.push(+bn); sw.push(v / sum); }
      }
      for (let i = 0; i < m.tri.length; i += 3) { const a = m.tri[i], q = m.tri[i + 1], r = m.tri[i + 2]; if (hid[a] && hid[q] && hid[r]) continue; idx.push(base + a, base + q, base + r); parts[l.name] = (parts[l.name] || 0) + 1; }
    }
    const hard = (geo, bone, color, mat = 3) => {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, q = g.attributes.normal, base = pos.length / 3; C.set(color);
      for (let i = 0; i < p.count; i++) {
        pos.push(p.getX(i), p.getY(i), p.getZ(i)); nrm.push(q.getX(i), q.getY(i), q.getZ(i)); col.push(C.r, C.g, C.b); aux.push(mat, .92);
        const W = typeof bone === 'function' ? bone(p.getX(i), p.getY(i), p.getZ(i)) : [[bone, 1]]; const t = W.slice().sort((a, b) => b[1] - a[1]).slice(0, 4); while (t.length < 4) t.push([0, 0]); const s = t.reduce((a, b) => a + b[1], 0);
        for (const [bn, v] of t) { si.push(bn); sw.push(v / s); } idx.push(base + i);
      }
    };
    for (const [bx, W] of soles) { const g = new THREE.CylinderGeometry(1, 1, .017 * h, lod > 1.5 ? 14 : 30); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setX(i, p.getX(i) * (.0405 + .0050 * z) * h); p.setZ(i, z * .1285 * h); } g.computeVertexNormals(); g.translate(bx, .0085 * h, .066 * h); hard(g, W, c.sole === undefined ? 0x2a211c : c.sole); }
    for (const [o2, s2, M, bn, cl] of boxes) { const g = new THREE.BoxGeometry(2 * s2[0], 2 * s2[1], 2 * s2[2]), X2 = new THREE.Vector3(...M[0]), Y2 = new THREE.Vector3(...M[1]).addScaledVector(X2, -X2.dot(new THREE.Vector3(...M[1]))).normalize(); X2.normalize(); g.applyMatrix4(new THREE.Matrix4().makeBasis(X2, Y2, new THREE.Vector3().crossVectors(X2, Y2)).setPosition(...o2)); hard(g, bn, cl); }
    glasses(THREE, e, S, hard, lod); jewels(THREE, e, S, hard, layers, lod); wisps(THREE, e, S, hard, lod); smallThings(THREE, e, S, hard, layers, frames, hem, lod); strapwork(THREE, e, S, hard, outer, lod);
    const map = new Int32Array(pos.length / 3).fill(-1), use = []; for (let i = 0; i < idx.length; i++) { const v = idx[i]; if (map[v] < 0) { map[v] = use.length; use.push(v); } idx[i] = map[v]; }
    const pick = (src, n, T) => { const out = new T(use.length * n); for (let i = 0; i < use.length; i++) for (let j = 0; j < n; j++) out[i * n + j] = src[use[i] * n + j]; return out; };
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pick(pos, 3, Float32Array), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(pick(nrm, 3, Float32Array), 3));
    g.setAttribute('color', new THREE.BufferAttribute(pick(col, 3, Float32Array), 3));
    g.setAttribute('aAux', new THREE.BufferAttribute(pick(aux, 2, Float32Array), 2));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(pick(si, 4, Uint16Array), 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(pick(sw, 4, Float32Array), 4));
    g.setIndex(new THREE.BufferAttribute(use.length > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
    return { geometry: g, S, hem, parts };
  }
  function attribute(e, S, add, frames, boxes) {
    const at = e.attribute; if (!at) return; const { h, P } = S, c = at.color || 0x6b4630, X = [1, 0, 0];
    if (at.kind === 'notebook') {
      const F = frames[8], o = F.at(.055, .012, .031), M = [F.a, F.z, F.m];
      boxes.push([o, [.112, .080, .0125], M, 8, c]);
      boxes.push([[o[0], o[1], o[2] + .004], [.1095, .0785, .0095], M, 8, 0xe9dfc8], [[o[0] - F.a[0] * .001, o[1] - F.a[1] * .001, o[2]], [.1135, .0045, .0132], M, 8, 0xc7a468]);
    } else if (at.kind === 'folder') {
      const M = [[.96, .28, 0], [-.28, .95, .13], [.036, -.125, .99]], o = [-.012, 1.222 * h, .162 * h + S.b.belly * .4];
      boxes.push([o, [.108, .148, .0045], M, 2, c], [[o[0] - M[2][0] * .018, o[1] - M[2][1] * .018, o[2] - M[2][2] * .018], [.108, .148, .0030], M, 2, c]);
      boxes.push([[o[0] - M[2][0] * .010 + M[1][0] * .008, o[1] - M[2][1] * .010 + M[1][1] * .008, o[2] - M[2][2] * .010], [.101, .148, .0050], M, 2, 0xece3cf]);
    } else if (at.kind === 'satchel') {
      const o = [-(.205 * S.b.width + .024) * h, .850 * h, -.055];
      add('satchel', [{ f: box(o, [.042, .105, .150], .024, [[.99, .12, 0], [-.12, .99, 0], [0, 0, 1]]), W: () => [[0, 1]] }], { color: c, mat: 3, res: .0105, post: (d, x, y, z) => { const v = o[1] + .012 - .032 * Math.cos((z - o[2]) * 9); return d - (x < o[0] ? .0055 * sstep(v - .003, v + .003, y) : 0); } });
    } else if (at.kind === 'backpack') {
      const o = [0, 1.215 * h, -.200 * h];
      add('pack', [{ f: box(o, [.128, .175, .070], .055), W: () => [[2, 1]] }, { f: box([0, 1.135 * h, -.262 * h], [.100, .075, .034], .026), W: () => [[2, 1]] }], { color: c, mat: 0, res: .0125, k: .010, post: (d, x, y, z) => d + .004 * exp(-(((y - 1.305 * h) / .005) ** 2)) - .003 * noise(x * 12, y * 12, z * 12) });
    } else if (at.kind === 'tote') {
      const o = [(.232 * S.b.shoulders + .012) * h, .985 * h, -.012]; P[21] = [o[0] - .035, 1.44 * h, -.012];
      add('tote', [{ f: loft([o[0], o[1] - .16, o[2]], [0, 1, 0], X, [[0, .030, .125], [.05, .044, .150], [.17, .038, .156], [.285, .020, .158]], { vd: [0, 0, 1], cap: .012, disp: (t, a, x, y, z) => .004 * noise(z * 16, y * 14, 3) }), W: () => [[21, 1]] }], { color: c, res: .0115 });
    } else if (at.kind === 'cane') {
      P[21] = [0, 1, .9]; const L = .84 * h;
      add('cane', [{ f: cone([0, 1, .9], [0, 1 - L, .9], .0118, .0088), W: () => [[21, 1]] }, { f: cone([0, 1.004, .845], [0, 1.008, .950], .0135, .0125), W: () => [[21, 1]] }], { color: c, mat: 1, res: .0072, k: .016 });
    }
  }
  function strapwork(THREE, e, S, hard, outer, lod) {
    const at = e.attribute || {}, { h, P } = S, c = at.strap || at.color || 0x5b3a26, out = e.outfit || {};
    const band = (pts, width, W, lift = .004, free = () => 0, o = {}) => {
      const on = o.on || outer.dc;
      const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), n = o.n || (lod > 1.5 ? 16 : 30), pp = [], nn = [];
      for (let i = 0; i <= n; i++) {
        const p = cv.getPoint(i / n), q = new THREE.Vector3(); const f = free(i / n);
        for (let k = 0; k < 6; k++) { const E = .004, d = on(p.x, p.y, p.z); q.set(on(p.x + E, p.y, p.z) - on(p.x - E, p.y, p.z), on(p.x, p.y + E, p.z) - on(p.x, p.y - E, p.z), on(p.x, p.y, p.z + E) - on(p.x, p.y, p.z - E)).normalize(); if (!f || d < lift) p.addScaledVector(q, (lift - d) * .9); }
        pp.push(p); nn.push(q);
      }
      const V = [], t = new THREE.Vector3(), th = o.thick || .0035, wd = typeof width === 'function' ? width : () => width;
      for (let i = 0; i <= n; i++) {
        t.copy(pp[min(n, i + 1)]).sub(pp[max(0, i - 1)]).normalize(); const s = new THREE.Vector3().crossVectors(t, nn[i]).normalize(), H = wd(i / n) / 2, u = nn[i];
        const pt = (k, l) => { const p = pp[i].clone().addScaledVector(s, k * H); if (o.hug) { const E = .004, d = on(p.x, p.y, p.z); p.addScaledVector(u, lift - d); } return p.addScaledVector(u, l); };
        V.push({ q: [pt(1, -th * 2), pt(1, th * .6), pt(.72, th * 1.3), pt(0, th * 1.45), pt(-.72, th * 1.3), pt(-1, th * .6), pt(-1, -th * 2)], m: [s, s.clone().add(u).normalize(), u, u, u, u.clone().sub(s).normalize(), s.clone().negate()] });
      }
      const P3 = [], N3 = [], e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
      const triOut = (a, b, c) => { e1.copy(b[0]).sub(a[0]); e2.copy(c[0]).sub(a[0]); e1.cross(e2); const L = e1.dot(a[1]) + e1.dot(b[1]) + e1.dot(c[1]) < 0 ? [a, c, b] : [a, b, c]; for (const [v, m] of L) { P3.push(v.x, v.y, v.z); N3.push(m.x, m.y, m.z); } };
      for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const g = (r, k) => [V[r].q[k], V[r].m[k]]; triOut(g(i, j), g(i, j + 1), g(i + 1, j + 1)); triOut(g(i, j), g(i + 1, j + 1), g(i + 1, j)); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N3, 3)); hard(g, W, o.color === undefined ? c : o.color, o.mat === undefined ? 3 : o.mat);
    };
    const cloth = (x, y, z) => { const a = sstep(P[0][1], P[1][1] + .04 * h, y), d = sstep(P[1][1] + .03 * h, P[2][1] + .07 * h, y); return [[0, 1 - a], [1, a * (1 - d)], [2, a * d]]; };
    const w = S.b.width, B0 = S.b.belly;
    if (out.tie !== undefined && outer) {
      const y0 = 1.428, y1 = out.tieEnd || 1.02, srf = outer.under || outer.dc, zOn = (y) => { let z = .24 * h; for (let i = 0; i < 40; i++) { const d = srf(0, y * h, z); if (d < .002) break; z -= max(.0015, d * .8); } return z; };
      band([0, .2, .4, .6, .8, 1].map(t => { const y = y0 + .026 + (y1 - y0 - .026) * t; return [0, y * h, .17 * h + B0 * .4]; }), (q) => h * (q > .93 ? .080 * (1 - (q - .93) / .07 * .96) : .034 + .046 * q / .93), cloth, .0050, () => 0, { n: lod > 1.5 ? 18 : 36, hug: true, color: out.tie, mat: 0, thick: .0030, on: srf });
      const k = new THREE.CylinderGeometry(.021 * h, .0135 * h, .036 * h, 10, 1); k.scale(1, 1, .62); k.rotateX(-.20); k.translate(0, y0 * h, zOn(y0) + .006 * h); hard(k, cloth, out.tie, 0);
    }
    const lapels = ['coat', 'jacket', 'cardigan', undefined].includes(out.top) && out.collar !== 'stand' && out.collar !== 'shirt';
    if (lapels) {
      const yb = { coat: out.open || 1.13, jacket: out.gap ? out.open : 1.10, cardigan: 1.04 }[out.top || 'jacket'], wt = out.top === 'coat' ? out.openWidth || .066 : out.gap ? out.openWidth : .064, gp = out.gap || 0, notch = out.top === 'cardigan' ? .017 : .052, col = new THREE.Color(e.palette.outer).multiplyScalar(out.top === 'cardigan' ? .78 : 1.10).getHex();
      for (const s of [1, -1]) {
        const at2 = (t, k) => { const y = yb + (1.47 - yb) * t; return [s * ((gp + t * wt) * h + k * h), y * h, .16 * h + B0 * .4]; };
        const wd = out.lapel === 'notch' ? (q) => q < .50 ? .014 + .064 * Math.pow(q / .50, .80) : q < .535 ? .078 - .046 * (q - .50) / .035 : q < .60 ? .032 + .020 * (q - .535) / .065 : .052 : (q) => notch * (.10 + .95 * Math.pow(sin(min(1, q * 1.30) * PI * .80), .9)) + .020, ky = [out.gap ? .035 : -.03, .10, .28, .48, .68, .86];
        band([...ky.map((t, i) => at2(t, wd(i / 8.2) * .5 - .011 - .007 * sstep(.4, .9, t))), [s * .086 * h, 1.455 * h, .024 * h], [s * .066 * h, 1.474 * h, -.052 * h], [s * .001, 1.480 * h, -.084 * h]], (q) => h * wd(q), cloth, .0035, () => 0, { n: lod > 1.5 ? 18 : out.lapel === 'notch' ? 72 : 40, hug: true, color: col, mat: 0, thick: .0042 });
      }
    }
    if (at.kind === 'satchel') {
      band([[-(.205 * w + .020) * h, .935 * h, -.01], [-.15 * h, 1.08 * h, .12 * h + B0 * .4], [0, 1.24 * h, .16 * h + B0 * .2], [.095 * h, 1.38 * h, .10 * h], [.112 * h, 1.445 * h, -.01], [.095 * h, 1.36 * h, -.12 * h], [0, 1.22 * h, -.14 * h], [-.14 * h, 1.07 * h, -.12 * h], [-(.205 * w + .020) * h, .935 * h, -.10]], .034, cloth, .013, (t) => t < .05 || t > .95, { n: lod > 1.5 ? 32 : 60 });
    } else if (at.kind === 'backpack') for (const s of [1, -1])
      band([[s * .09 * h, 1.36 * h, -.13 * h], [s * .098 * h, 1.445 * h, -.02], [s * .105 * h, 1.37 * h, .11 * h], [s * .125 * h, 1.24 * h, .13 * h], [s * .165 * h, 1.12 * h, .03], [s * .12 * h, 1.08 * h, -.12 * h]], .040, cloth, .005);
    else if (at.kind === 'tote') {
      const x = (.232 * S.b.shoulders + .012) * h, wt = (X, y) => { const t = sstep(1.18 * h, 1.42 * h, y); return [[21, 1 - t], [2, t]]; };
      const up = .148 * h * S.b.shoulders, side = (z) => [[x, 1.10 * h, z], [x - .002, 1.22 * h, z * .90], [x - .012, 1.34 * h, z * .70]];
      band([...side(.075), [up + .010, 1.418 * h, .034], [up - .006, 1.440 * h, -.012], [up + .010, 1.418 * h, -.060], ...side(-.095).reverse()], .024, wt, .006, (t) => t < .36 || t > .64, { n: 44 });
    }
  }
  function glasses(THREE, e, S, hard, lod) {
    const g = e.glasses; if (!g) return; const s = S.hs, [ox, oy, oz] = S.headO, r = .0021 * s, seg = lod > 1.5 ? 4 : 7;
    const T = (x, y, z) => new THREE.Vector3(ox + x * s, oy + y * s, oz + z * s);
    const tube = (pts, closed, n) => hard(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), lod > 1.5 ? n >> 1 : n, r, seg, closed), 4, g.color || 0x2b2320, 3);
    const F = { rect: [.0268, .0172, 5.5, 5.5], panto: [.0268, .0238, 3.4, 2], oval: [.0265, .0185, 2.3, 2.3] }[g.style];
    if (F) {
      const k0 = g.size || 1, rx = F[0] * k0, ry = F[1] * k0, cx = rx + .0062, cy = .1115, th = r * (g.thick || 1), rod = (pts, closed, n, rad, col) => hard(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), lod > 1.5 ? n >> 1 : n, rad, seg, closed), 4, col, 3), C0 = g.color || 0x2b2320;
      for (const q of [1, -1]) {
        const at = (a) => { const ca = cos(a), sa = sin(a), p = sa > 0 ? F[2] : F[3], k = Math.pow(Math.pow(abs(ca), p) + Math.pow(abs(sa), p), -1 / p), x = q * cx + ca * k * rx; return T(x, cy + sa * k * ry * (g.style === 'panto' && sa > 0 ? .84 : 1), .1020 - max(0, abs(x) - .024) * .26); }, pts = [], up = [];
        for (let i = 0; i < 32; i++) pts.push(at(i / 32 * 2 * PI)); rod(pts, true, 56, th, C0);
        if (g.brow !== undefined) { for (let i = 0; i <= 12; i++) up.push(at(PI * (.04 + .92 * i / 12))); rod(up, false, 24, th * 1.75, g.brow); }
        const X = cx + rx; rod([T(q * X, cy + ry * .42, .1020 - (X - .024) * .26), T(q * max(.075, X + .003), cy + ry * .42, .068), T(q * .0820, .1190, .030), T(q * .0838, .121, -.004), T(q * .0815, .108, -.026)], false, 18, th, g.brow !== undefined ? g.brow : C0);
      }
      rod([T(.0085, cy + ry * .34, .1035), T(0, cy + ry * .50, .1060), T(-.0085, cy + ry * .34, .1035)], false, 6, th, g.brow !== undefined ? g.brow : C0); return;
    }
    for (const q of [1, -1]) {
      const pts = [], rx = g.style === 'round' ? .0215 : .0250, ry = g.style === 'round' ? .0215 : .0165, p = g.style === 'round' ? 2 : 4.2, M = 28;
      for (let i = 0; i < M; i++) { const a = i / M * 2 * PI, ca = cos(a), sa = sin(a), k = Math.pow(Math.pow(abs(ca), p) + Math.pow(abs(sa), p), -1 / p); const x = ca * k * rx; pts.push(T(q * .0315 + x, .1115 + sa * k * ry, .1010 - max(0, q * x + .008) * .28)); }
      tube(pts, true, 48);
      tube([T(q * (.0315 + rx), .117, .0935), T(q * .070, .1185, .074), T(q * .0815, .1185, .030), T(q * .0835, .121, -.004), T(q * .0815, .108, -.026)], false, 18);
    }
    tube([T(.0105, .1145, .1030), T(0, .1185, .1050), T(-.0105, .1145, .1030)], false, 6);
  }
  function wisps(THREE, e, S, hard, lod) {
    const n0 = e.hair && e.hair.loose; if (!n0) return; const s = S.hs, [ox, oy, oz] = S.headO, len = n0 === true ? 1 : n0, n = lod > 1.5 ? 9 : 20, seg = lod > 1.5 ? 4 : 6;
    for (const q of [1, -1]) for (const [dx, dz, L, r] of [[0, 0, 1, .0058], [.0012, .0052, .82, .0046], [.0022, -.0050, .90, .0046]]) {
      const end = .150 - .128 * L * len, cv = new THREE.CatmullRomCurve3([[.0660, .186, .030], [.0745 + dx * .5, .160, .042 + dz * .5], [.0770 + dx, .125, .041 + dz], [.0765 + dx * 1.5, (.125 + end) / 2, .040 + dz * 1.1], [.0665 + dx, end, .050 + dz * 1.3]].map(p => new THREE.Vector3(ox + q * p[0] * s, oy + p[1] * s, oz + p[2] * s)), false, 'centripetal');
      const g = new THREE.TubeGeometry(cv, n, r * s, seg, false), a = g.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i <= n; i++) { const c = cv.getPointAt(i / n), k = .12 + .88 * Math.pow(sin(PI * min(1, .28 + .74 * i / n)), .7); for (let j = 0; j <= seg; j++) { const m = i * (seg + 1) + j; v.fromBufferAttribute(a, m).sub(c).multiplyScalar(k).add(c); a.setXYZ(m, v.x, v.y, v.z); } }
      hard(g, 4, e.hair.color, 2);
    }
  }
  function smallThings(THREE, e, S, hard, layers, frames, hem, lod) {
    const o = e.outfit || {}, { h, P } = S, far = lod > 1.5, L = (re) => layers.filter(l => re.test(l.name)), tube = (pts, r, bone, col, n = 14) => hard(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), far ? n >> 1 : n, r, far ? 3 : 5, false), bone, col, 0);
    const front = (ls, x, y, sg) => { let z = sg * .30 * h; for (let i = 0; i < 60; i++) { let d = 9; for (const l of ls) d = min(d, l.d(x, y, z)); if (d < .0015) break; z -= sg * max(.0012, d * .8); } return z; };
    if (o.tzitzit) {
      const q = o.tzitzit, legs = L(/^trousers$|^leg$|^skirt$/), y0 = (hem + .03) * h, y1 = (q.end || .585) * h, col = q.color === undefined ? 0xf1ece0 : q.color;
      for (const s of [1, -1]) for (const sg of [1, -1]) {
        const x0 = s * (sg > 0 ? .104 : .118) * h * ((S.b.hips + S.b.width) / 2), W = (x, y, z) => { const ps = legs.flatMap(l => l.prims), ds = ps.map(p => p.f(x, y, z)), m = min(...ds), acc = {}; ps.forEach((p, j) => { const g = exp(-(ds[j] - m) / (.022 * h)); if (g < .02) return; for (const [bn, v] of p.W(x, y, z)) if (v > 0) acc[bn] = (acc[bn] || 0) + v * g; }); return Object.entries(acc).map(([bn, v]) => [+bn, v]); };
        for (let k = 0; k < 4; k++) {
          const pts = [], sp = (k - 1.5), len = y1 - .012 * h * ((k * 7 + (s > 0 ? 1 : 3)) % 4);
          for (let i = 0; i <= 8; i++) { const t = i / 8, y = y0 + (len - y0) * t, loose = sstep(.42, 1, t), x = x0 + sp * (.0016 + .0058 * loose) * h + s * .006 * h * sin(t * 2.4) * loose; pts.push(new THREE.Vector3(x, y, front(legs, x, min(y, (hem - .01) * h), sg) + sg * (.0078 + (k % 2) * .0018))); }
          tube(pts, .0027, W, col, 20);
        }
        for (const t of [.20, .27, .34, .41]) { const y = y0 + (y1 - y0) * t, g = new THREE.SphereGeometry(.0066, far ? 5 : 8, far ? 4 : 6); g.scale(1, .8, .9); g.translate(x0, y, front(legs, x0, min(y, (hem - .01) * h), sg) + sg * .0088); hard(g, W, col, 0); }
      }
    }
    if (o.buttons) { const ls = L(/^jacket$|^top$|^coat$/); for (const y of o.buttons.at) { const g = new THREE.CylinderGeometry(.0085, .0085, .0045, far ? 8 : 14); g.rotateX(PI / 2); g.translate(.012 * h, y * h, front(ls, .012 * h, y * h, 1) + .0022); hard(g, y < 1.03 ? (x, yy) => { const t = sstep(1.04 * h, .92 * h, yy); return [[0, t], [1, 1 - t]]; } : [[1, .5], [2, .5]].length ? () => [[1, .6], [2, .4]] : 2, o.buttons.color === undefined ? 0x2a2622 : o.buttons.color, 3); } }
    if (o.laces !== undefined) L(/^shoe$/).forEach((l, i) => { const a = i ? 19 : 15, X = P[a][0], top = (x, z) => { let y = .16 * h; for (let k = 0; k < 60; k++) { const d = l.d(x, y, z); if (d < .001) break; y -= max(.001, d * .8); } return y; };
      for (let k = 0; k < 4; k++) { const z = (.052 + k * .017) * h, w = (.017 - k * .0012) * h, pts = [-1, -.4, .4, 1].map(t => new THREE.Vector3(X + t * w, top(X + t * w, z + t * .004) + .0020, z + t * .004)); tube(pts, .0019, a, o.laces, 6); } });
    for (const j of e.jewels || []) if (j.kind === 'ring') { const n = j.side === 'right' ? 12 : 8, f = frames[n]; if (!f) continue; const c = f.at(.098, -.0100, .004), g = new THREE.TorusGeometry(.0102 * h, .0015, 6, far ? 10 : 20); g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(...f.z), new THREE.Vector3(...f.m), new THREE.Vector3(...f.a)).setPosition(...c)); hard(g, n, j.color || 0xd9c27a, 3); }
  }
  function jewels(THREE, e, S, hard, layers, lod) {
    if (!e.jewels) return; const { h, hs: s } = S, [ox, oy, oz] = S.headO, bare = layers.filter(l => l.name === 'bust'), skin = bare.length ? bare : layers.filter(l => /top|dress|sweater|shirt|jacket/.test(l.name));
    const D = (p) => { let d = 9; for (const l of skin) d = min(d, l.d(p.x, p.y, p.z)); return d; };
    for (const j of e.jewels) {
      const col = j.color || 0xc9a24a;
      if (j.kind === 'chain') {
        const drop = (j.drop === undefined ? .4 : j.drop) * .13, pts = [], n = 26;
        for (let i = 0; i <= n; i++) { const a = -PI + 2 * PI * i / n, fr = (1 + cos(a)) / 2, w = (.070 - .022 * fr * fr) * h; const p = new THREE.Vector3(sin(a) * w, (1.462 - (.032 + drop) * Math.pow(fr, 1.8)) * h, cos(a) * (.074 + .05 * fr) * h - .014 * h);
          for (let k = 0; k < 7; k++) { const E = .003, d = D(p), g = new THREE.Vector3(D(new THREE.Vector3(p.x + E, p.y, p.z)) - d, D(new THREE.Vector3(p.x, p.y + E, p.z)) - d, D(new THREE.Vector3(p.x, p.y, p.z + E)) - d).normalize(); p.addScaledVector(g, (.0022 - d) * .8); } pts.push(p); }
        hard(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), lod > 1.5 ? 30 : 70, j.thick || .0016, lod > 1.5 ? 4 : 6, false), 2, col, 3);
        if (j.bead) { const g = new THREE.SphereGeometry(j.bead, 12, 9), p = pts[n / 2]; g.translate(p.x, p.y, p.z + j.bead * .6); hard(g, 2, j.beadColor || col, 3); }
      } else if (j.kind !== 'ring') for (const q of j.side === 'both' ? [1, -1] : [j.side === 'right' ? -1 : 1]) {
        const g = j.kind === 'hoop' ? new THREE.TorusGeometry(.0072, .0014, 6, 18) : new THREE.SphereGeometry(.0034, 10, 8); g.rotateY(q * .5 + PI / 2); g.scale(s, s, s); g.translate(ox + q * .0800 * s, oy + (j.kind === 'hoop' ? .0785 : .084) * s, oz + -.004 * s); hard(g, 4, col, 3);
      }
    }
  }
  window.JourneyFigureBody = { B, PARENT, A_SPREAD, skeleton, build };
})();
