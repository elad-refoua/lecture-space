
(() => {
  'use strict';
  const J = window.JourneyLookdev = window.JourneyLookdev || {};
  J.objects = J.objects || {};
  let cached = null;
  J.kit = function (T) {
    if (cached && cached.T === T) return cached;
    const { PI } = Math, TAU = PI * 2;
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
    const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
    const mix = (a, b, x) => a + (b - a) * x;
    const V = (x, y, z) => new T.Vector3(x, y, z);
    function rng(seed) {
      let s = seed >>> 0;
      return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    }
    function noiseField(seed, cells, rows = cells) {
      const r = rng(seed), g = new Float32Array(cells * rows).map(() => r());
      return (x, y) => {
        x = ((x % 1) + 1) % 1 * cells; y = ((y % 1) + 1) % 1 * rows;
        const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
        const i1 = (i + 1) % cells, j1 = (j + 1) % rows, a = i % cells, b = j % rows;
        return (g[b * cells + a] * (1 - u) + g[b * cells + i1] * u) * (1 - v) + (g[j1 * cells + a] * (1 - u) + g[j1 * cells + i1] * u) * v;
      };
    }
    function canvas(w, h, draw, o = {}) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: !!o.cpu });
      draw(g, w, h);
      const t = new T.CanvasTexture(c);
      t.colorSpace = o.data ? T.NoColorSpace : T.SRGBColorSpace;
      t.anisotropy = o.aniso || 8;
      if (o.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
      return t;
    }
    const woods = {};
    function wood(name, light, dark, seed = 3) {
      if (woods[name]) return woods[name];
      const W = 1024, H = 512, n1 = noiseField(seed, 3, 7), n2 = noiseField(seed + 1, 9, 40), f1 = noiseField(seed + 2, 14, 300), f2 = noiseField(seed + 3, 46, 512), n4 = noiseField(seed + 4, 5, 5);
      const a = new T.Color(light).convertLinearToSRGB(), b = new T.Color(dark).convertLinearToSRGB();
      const vals = new Float32Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const u = x / W, v = y / H;
        const bend = n1(u, v) * .62 + n2(u, v) * .045;
        let ring = (v * 11 + bend * 5) % 1; ring = ring < .80 ? Math.pow(ring / .80, 1.7) : (1 - ring) / .20;
        const fibre = f1(u, v) * .6 + f2(u, v) * .4, pore = f2(u + .31, v + .17) > .80 ? .20 : 0;
        vals[y * W + x] = clamp(.10 + ring * .30 + fibre * .46 + pore + (n4(u, v) - .5) * .30);
      }
      const paint = data => (g, w, h) => {
        const im = g.createImageData(w, h);
        for (let i = 0; i < vals.length; i++) {
          const k = vals[i];
          if (data) im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255 * (1 - k * .8);
          else { im.data[i * 4] = 255 * mix(a.r, b.r, k); im.data[i * 4 + 1] = 255 * mix(a.g, b.g, k); im.data[i * 4 + 2] = 255 * mix(a.b, b.b, k); }
          im.data[i * 4 + 3] = 255;
        }
        g.putImageData(im, 0, 0);
      };
      return woods[name] = { map: canvas(W, H, paint(false), { repeat: [1, 2] }), bump: canvas(W, H, paint(true), { repeat: [1, 2], data: true }) };
    }
    const mats = {};
    const mat = (key, make) => mats[key] || (mats[key] = make());
    const M = {
      walnut: () => mat('walnut', () => { const w = wood('walnut', 0x9a6a45, 0x3f2616, 5); return new T.MeshPhysicalMaterial({ map: w.map, bumpMap: w.bump, bumpScale: .5, roughness: .46, clearcoat: .35, clearcoatRoughness: .32 }); }),
      oak: () => mat('oak', () => { const w = wood('oak', 0xb98f5e, 0x77502f, 17); return new T.MeshStandardMaterial({ map: w.map, bumpMap: w.bump, bumpScale: .7, roughness: .58 }); }),
      brass: () => mat('brass', () => new T.MeshStandardMaterial({ color: 0xc89a4e, metalness: 1, roughness: .27 })),
      brassDull: () => mat('brassDull', () => new T.MeshStandardMaterial({ color: 0x9a7440, metalness: 1, roughness: .46 })),
      steel: () => mat('steel', () => new T.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 1, roughness: .24 })),
      black: () => mat('black', () => new T.MeshPhysicalMaterial({ color: 0x0b0c0e, roughness: .38, clearcoat: .5, clearcoatRoughness: .2 })),
      felt: () => mat('felt', () => new T.MeshStandardMaterial({ color: 0x15171a, roughness: .96 }))
    };
    function slab(w, h, d, r = .01, bevel = Math.min(.004, h * .3), seg = 5) {
      bevel = Math.min(bevel, h * .45);
      const x = w / 2 - bevel, z = d / 2 - bevel; r = Math.max(.0005, Math.min(r - bevel * .2, x, z));
      const s = new T.Shape();
      s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.absarc(x - r, -z + r, r, -PI / 2, 0); s.lineTo(x, z - r); s.absarc(x - r, z - r, r, 0, PI / 2);
      s.lineTo(-x + r, z); s.absarc(-x + r, z - r, r, PI / 2, PI); s.lineTo(-x, -z + r); s.absarc(-x + r, -z + r, r, PI, PI * 1.5);
      const g = new T.ExtrudeGeometry(s, { depth: h - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: seg });
      g.rotateX(-PI / 2); g.translate(0, bevel, 0);
      return g;
    }
    const lathe = (rows, seg = 48) => new T.LatheGeometry(rows.map(p => new T.Vector2(p[0], p[1])), seg);
    const cyl = (r0, r1, h, seg = 32) => { const g = new T.CylinderGeometry(r1, r0, h, seg); g.translate(0, h / 2, 0); return g; };
    const tube = (pts, r, seg = 32, rad = 10) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => Array.isArray(p) ? V(...p) : p)), seg, r, rad, false);
    const at = (g, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) => { g.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), V(1, 1, 1))); return g; };
    function woodUV(g, along = 'x', off = 0, plane = -1) {
      if (g.index) g = g.toNonIndexed();
      const p = g.attributes.position, uv = new Float32Array(p.count * 2), A = { x: 0, y: 1, z: 2 }[along];
      const a = V(), b = V(), c = V();
      for (let i = 0; i < p.count; i += 3) {
        a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
        const n = b.clone().sub(a).cross(c.clone().sub(a)), m = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)];
        let N = plane >= 0 ? plane : m[0] > m[1] ? (m[0] > m[2] ? 0 : 2) : (m[1] > m[2] ? 1 : 2);
        let U = A, W = 3 - A - N;
        if (N === A) { U = (A + 1) % 3; W = (A + 2) % 3; }
        [a, b, c].forEach((q, k) => { uv[(i + k) * 2] = q.getComponent(U) + off * 1.37; uv[(i + k) * 2 + 1] = q.getComponent(W) + off; });
      }
      g.setAttribute('uv', new T.BufferAttribute(uv, 2));
      return g;
    }
    class Batch {
      constructor() { this.bins = new Map(); }
      add(g, m) { if (!this.bins.has(m)) this.bins.set(m, []); this.bins.get(m).push(g.index ? g.toNonIndexed() : g); return this; }
      build(group, o = {}) {
        const out = [];
        for (const [m, list] of this.bins) {
          let n = 0; list.forEach(g => n += g.attributes.position.count);
          const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let k = 0;
          for (const g of list) {
            pos.set(g.attributes.position.array, k * 3); nor.set(g.attributes.normal.array, k * 3);
            if (g.attributes.uv) uv.set(g.attributes.uv.array.subarray(0, g.attributes.position.count * 2), k * 2);
            k += g.attributes.position.count; g.dispose();
          }
          const q = new T.BufferGeometry();
          q.setAttribute('position', new T.BufferAttribute(pos, 3)); q.setAttribute('normal', new T.BufferAttribute(nor, 3)); q.setAttribute('uv', new T.BufferAttribute(uv, 2));
          const mesh = new T.Mesh(q, m); mesh.castShadow = o.cast !== false; mesh.receiveShadow = true; group.add(mesh); out.push(mesh);
        }
        return out;
      }
    }
    const glowTexture = () => mat('glowTex', () => canvas(128, 128, (g, w) => {
      const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.08, 'rgba(255,255,255,.8)'); r.addColorStop(.22, 'rgba(255,255,255,.26)'); r.addColorStop(.5, 'rgba(255,255,255,.06)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, w, w);
    }));
    function glow(color, size) {
      const s = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color, blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
      s.scale.setScalar(size); return s;
    }
    function contact(w, d, strength = .6, round = false) {
      const m = new T.ShaderMaterial({
        transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
        uniforms: { k: { value: strength }, round: { value: round ? 1 : 0 } },
        vertexShader: 'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'uniform float k,round; varying vec2 q; void main(){ vec2 a=smoothstep(vec2(1.),vec2(.35),abs(q)); float s=mix(a.x*a.y, smoothstep(1.,.3,length(q)), round); gl_FragColor=vec4(0.,0.,.004,s*k); }'
      });
      const mesh = new T.Mesh(new T.PlaneGeometry(w, d), m); mesh.rotation.x = -PI / 2; mesh.position.y = .002; mesh.renderOrder = -2; return mesh;
    }
    function environment(renderer) {
      const s = new T.Scene();
      const box = (w, h, d, x, y, z, c, k) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
      s.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.ShaderMaterial({
        side: T.BackSide, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'varying vec3 p; void main(){ vec3 c=mix(vec3(.030,.024,.022),vec3(.030,.045,.078),smoothstep(-.1,.7,p.y)); c+=vec3(.16,.075,.03)*exp(-pow(p.y*5.,2.)); gl_FragColor=vec4(c,1.); }'
      })));
      box(5, 3, .1, 7, 6, 5, 0xffc98a, 9); box(2.4, 6, .1, -9, 3.5, 2, 0x8fb6e6, 4); box(7, 1, .1, 0, 8, -7, 0xffe0b8, 3.2); box(1, 4, .1, 4, 2, -9, 0xffa866, 3);
      const p = new T.PMREMGenerator(renderer), rt = p.fromScene(s, .02); p.dispose();
      s.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } });
      return rt.texture;
    }
    const viewport = new T.Vector4();
    const pointScale = u => renderer => { renderer.getCurrentViewport(viewport); u.value = viewport.w; };
    const shared = () => new Set([...Object.values(mats), ...Object.values(woods).flatMap(w => [w.map, w.bump])]);
    function dispose(group) {
      const keep = shared(), done = new Set();
      group.traverse(o => {
        if (o.geometry) done.add(o.geometry);
        (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
          if (!m || keep.has(m)) return; done.add(m);
          Object.values(m).forEach(v => v && v.isTexture && !keep.has(v) && done.add(v));
          if (m.uniforms) Object.values(m.uniforms).forEach(u => u.value && u.value.isTexture && !keep.has(u.value) && done.add(u.value));
        });
      });
      done.forEach(x => x.dispose()); group.removeFromParent();
    }
    const NOISE = `
      float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float vnoise(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float fbm(vec3 p){ return vnoise(p)*.56+vnoise(p*2.03+7.1)*.29+vnoise(p*4.1+3.7)*.15; }
`;
    return cached = { T, PI, TAU, V, clamp, ease, damp, mix, rng, noiseField, canvas, M, mat, wood, slab, lathe, cyl, tube, at, woodUV, Batch, glow, glowTexture, contact, environment, pointScale, dispose, NOISE };
  };
})();
