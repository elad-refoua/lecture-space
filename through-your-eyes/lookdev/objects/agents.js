
(() => {
  'use strict';
  const J = window.JourneyLookdev;
  J.objects.agents = {
    title: 'אלף סוכנים', slide: '11',
    create(THREE, opts = {}) {
      const K = J.kit(THREE), { V, PI, TAU, clamp, ease, damp, mix, M } = K, T = THREE;
      const group = new T.Group(); group.name = 'living-agents';
      const TOP = .72, N = opts.count || 1000, rnd = K.rng(2611);
      if (opts.contact !== false) group.add(K.contact(2.0, 1.15, .6));
      const B = new K.Batch(), oak = M.oak(), brass = M.brass();
      const box = (w, h, d, x, y, z, along, off, m = oak, r = .006) => B.add(K.woodUV(K.at(K.slab(w, h, d, r, .003, 3), x, y, z), along, off), m);
      box(1.70, .034, .86, 0, TOP - .034, 0, 'x', .22, oak, .014); box(1.46, .070, .020, 0, TOP - .106, .33, 'x', .71); box(1.46, .070, .020, 0, TOP - .106, -.33, 'x', .35);
      for (const s of [-1, 1]) { box(.020, .070, .64, s * .735, TOP - .106, 0, 'z', .5); for (const z of [-1, 1]) { const g = K.slab(.052, TOP - .034, .052, .010, .003, 3); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .62 + .38 * p.getY(i) / (TOP - .034); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); g.translate(s * .735, 0, z * .33); B.add(K.woodUV(g, 'y', .3 * s + z), oak); } }
      for (let i = 0; i < 8; i++) { const g = K.cyl(.0105, .0105, .004, 28); g.rotateX(PI / 2); g.translate((3.5 - i) * .075, TOP - .017, .428); B.add(g, brass); }
      B.build(group);
      const tally = new T.InstancedMesh(new T.CircleGeometry(.0068, 24), new T.MeshBasicMaterial({ toneMapped: false }), 8); { const m = new T.Matrix4(); for (let i = 0; i < 8; i++) { m.makeTranslation((3.5 - i) * .075, TOP - .017, .4326); tally.setMatrixAt(i, m); tally.setColorAt(i, new T.Color(0x1a120a)); } } group.add(tally);
      const kraft = K.canvas(1024, 512, (g, w, h) => { g.fillStyle = '#d6b06f'; g.fillRect(0, 0, w, h); const q = K.rng(8); for (let i = 0; i < 9000; i++) { g.fillStyle = q() > .5 ? 'rgba(255,236,190,.10)' : 'rgba(110,70,30,.10)'; g.fillRect(q() * w, q() * h, 1 + q() * 7, 1); }
        const s = g.createLinearGradient(w / 2 - 46, 0, w / 2 + 46, 0); s.addColorStop(0, 'rgba(90,55,20,0)'); s.addColorStop(.46, 'rgba(80,46,16,.42)'); s.addColorStop(.54, 'rgba(255,235,190,.25)'); s.addColorStop(1, 'rgba(90,55,20,0)'); g.fillStyle = s; g.fillRect(w / 2 - 46, 0, 92, h); });
      const folder = new T.Group(); folder.position.set(0, TOP + .001, .02); group.add(folder);
      { const FW = .98, FD = .62, seg = 40, g = new T.PlaneGeometry(FW, FD, seg, 6); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), a = Math.abs(x) / (FW / 2); p.setY(i, .0070 + .010 * Math.exp(-Math.pow((a - .10) / .10, 2)) - .003 * Math.exp(-Math.pow(a / .02, 2)) + .022 * Math.pow(a, 5) * (x > 0 ? 1 : .55)); } g.computeVertexNormals();
        const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: kraft, roughness: .86, side: T.DoubleSide })); m.receiveShadow = true; folder.add(m);
        const tab = new T.Mesh(K.at(K.slab(.17, .0015, .05, .012, .0005, 4), .30, .010, -FD / 2 - .014), new T.MeshStandardMaterial({ color: 0xcfa663, roughness: .86 })); folder.add(tab);
        const lab = K.canvas(512, 128, (g, w, h) => { g.fillStyle = '#f4ead2'; g.fillRect(0, 0, w, h); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3b2a1a'; g.font = '700 78px "David","Arial"'; g.fillText('תיקייה ריקה', w / 2, h / 2 + 4); });
        const lm = new T.Mesh(new T.PlaneGeometry(.30, .075), new T.MeshStandardMaterial({ map: lab, roughness: .8 })); lm.rotation.set(-PI / 2, 0, 0); lm.position.set(-.27, .0160, FD / 2 - .060); folder.add(lm);
        const c = K.contact(1.06, .72, .5); c.position.y = .0004; c.material.polygonOffset = false; folder.add(c); }
      const Y = TOP + .012, Z = -.02;
      const PARTS = [
        [2, 0, Y + .045, Z, .80, .090, .50], [3, 0, Y + .135, Z, .80, .090, .50],
        [4, 0, Y + .018, Z + .365, .62, .034, .19],
        [5, 0, Y + .200, Z - .02, .34, .040, .28], [5, 0, Y + .475, Z - .165, .56, .42, .17],
        [6, 0, Y + .490, Z + .035, .76, .54, .23]
      ];
      const pos = [], nor = [], day = [], kind = [];
      const put = (d, x, y, z, a, b, c, k) => { pos.push(x, y, z); nor.push(a, b, c); day.push(d); kind.push(k); };
      const lattice = (d, c, s, step, k = 0, skip) => { const h = s.map(v => v / 2);
        for (const [ax, sg] of [[2, 1], [0, 1], [0, -1], [1, 1], [2, -1]]) { const u = (ax + 1) % 3, v = (ax + 2) % 3, nu = Math.max(1, Math.round(s[u] / step)), nv = Math.max(1, Math.round(s[v] / step)); if (ax === 2 && sg < 0 && step < .02) continue;
          for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = [0, 0, 0], n = [0, 0, 0]; q[ax] = c[ax] + sg * h[ax]; q[u] = c[u] + (i / nu - .5) * s[u]; q[v] = c[v] + (j / nv - .5) * s[v]; n[ax] = sg; if (skip && skip(q, ax, sg)) continue; const edge = i === 0 || j === 0 || i === nu || j === nv; put(d, ...q, ...n, edge ? 1 : k); } } };
      { const y = Y + .002, seg = (x0, z0, x1, z1, k = 0) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / .0085)); for (let i = 0; i <= n; i++) put(1, x0 + (x1 - x0) * i / n, y, Z + z0 + (z1 - z0) * i / n, 0, 1, 0, k); };
        seg(-.4, -.25, .4, -.25, 1); seg(.4, -.25, .4, .25, 1); seg(.4, .25, -.4, .25, 1); seg(-.4, .25, -.4, -.25, 1); seg(-.31, .27, .31, .27, 1); seg(.31, .27, .31, .46, 1); seg(.31, .46, -.31, .46, 1); seg(-.31, .46, -.31, .27, 1);
        for (const [x, z, w, h] of [[-.10, -.05, .16, .16], [.17, -.12, .10, .07], [.17, .06, .10, .12], [-.29, .08, .08, .20], [-.27, -.14, .12, .06]]) { seg(x - w / 2, z - h / 2, x + w / 2, z - h / 2); seg(x + w / 2, z - h / 2, x + w / 2, z + h / 2); seg(x + w / 2, z + h / 2, x - w / 2, z + h / 2); seg(x - w / 2, z + h / 2, x - w / 2, z - h / 2); for (let i = 1; i < 6; i++) seg(x - w / 2, z - h / 2 + h * i / 6, x + w / 2, z - h / 2 + h * i / 6, 2); }
        for (let i = 0; i < 7; i++) { const z = -.105 + i * .018; seg(-.02, z, .06 + i * .006, z); seg(.06 + i * .006, z, .06 + i * .006, .20 - i * .012); seg(.06 + i * .006, .20 - i * .012, .36, .20 - i * .012); } for (let i = 0; i < 5; i++) seg(-.18 + i * .03, .04, -.18 + i * .03, .22); }
      const face = Z + .25, mon = Z + .15;
      lattice(2, [0, Y + .045, Z], [.80, .090, .50], .0165); lattice(3, [0, Y + .135, Z], [.80, .090, .50], .0165);
      for (let i = 0; i < 44; i++) { put(3, .08 + i * .006, Y + .148, face + .003, 0, 0, 1, 1); put(3, .08 + i * .006, Y + .108, face + .003, 0, 0, 1, 1); } for (let i = 0; i < 11; i++) for (let j = 0; j < 7; j++) put(3, -.34 + i * .016, Y + .06 + j * .018, face + .003, 0, 0, 1, 2);
      lattice(4, [0, Y + .018, Z + .365], [.62, .034, .19], .0165); for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) for (let q = 0; q < 4; q++) put(4, -.285 + c * .0395 + (q % 2) * .017 + (r % 2) * .008, Y + .044, Z + .292 + r * .034 + (q >> 1) * .015, 0, 1, 0, 2);
      lattice(5, [0, Y + .200, Z - .02], [.34, .040, .28], .017); lattice(5, [0, Y + .475, Z - .165], [.56, .42, .17], .019);
      const inScreen = q => Math.abs(q[0]) < .315 && Math.abs(q[1] - (Y + .505)) < .205;
      lattice(6, [0, Y + .490, Z + .035], [.76, .54, .23], .0155, 0, (q, ax, sg) => ax === 2 && (sg < 0 || inScreen(q)));
      const SX = .30, SY = .19, SC = Y + .505; for (let i = 0; i <= 46; i++) for (let j = 0; j <= 29; j++) { const u = i / 46 * 2 - 1, v = j / 29 * 2 - 1; put(7, u * SX, SC + v * SY, mon + .001 + .016 * (1 - u * u * .6 - v * v * .4), 0, 0, 1, 3); }
      for (let i = 0; i <= 60; i++) for (const s of [-1, 1]) { put(7, (i / 60 * 2 - 1) * .316, SC + s * .206, mon + .003, 0, 0, 1, 1); if (i % 2) put(7, s * .316, SC + (i / 60 * 2 - 1) * .206, mon + .003, 0, 0, 1, 1); }
      { const z = mon + .018, dot = (x, y, k) => put(8, x, SC + y, z, 0, 0, 1, k), rect = (x0, y0, x1, y1, k) => { const a = Math.round(Math.abs(x1 - x0) / .0075), b = Math.round(Math.abs(y1 - y0) / .0075); for (let i = 0; i <= a; i++) { dot(x0 + (x1 - x0) * i / a, y0, k); dot(x0 + (x1 - x0) * i / a, y1, k); } for (let j = 1; j < b; j++) { dot(x0, y0 + (y1 - y0) * j / b, k); dot(x1, y0 + (y1 - y0) * j / b, k); } };
        for (let i = 0; i <= 74; i++) { dot(-.28 + i * .56 / 74, .163, 4); dot(-.28 + i * .56 / 74, .156, 4); } rect(-.20, -.12, .08, .11, 5); for (let i = 0; i <= 36; i++) dot(-.20 + i * .28 / 36, .094, 5); for (let r = 0; r < 7; r++) for (let i = 0; i < 28 - (r * 7) % 13; i++) dot(.062 - i * .0085, .070 - r * .025, 6);
        rect(-.02, -.155, .20, .02, 4); for (let i = 0; i <= 28; i++) dot(-.02 + i * .22 / 28, .006, 4); for (let i = 0; i < 24; i++) dot(-.005 + i * .0082, -.105 + .042 * Math.sin(i * .5) + i * .0012, 5); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) dot(.234 + (i % 3) * .011, .115 - r * .062 + Math.floor(i / 3) * .011, r % 2 ? 5 : 4); }
      const D = day.length, order = [...Array(D).keys()]; const span = {}; for (let i = 0; i < D; i++) { const s = span[day[i]] || (span[day[i]] = [9, -9]); s[0] = Math.min(s[0], pos[i * 3 + 1]); s[1] = Math.max(s[1], pos[i * 3 + 1]); }
      const key = order.map(i => { const s = span[day[i]], h = (pos[i * 3 + 1] - s[0]) / Math.max(.02, s[1] - s[0]); return day[i] + clamp((day[i] === 1 ? rnd() : h * .62 + rnd() * .38), 0, .999); }); order.sort((a, b) => key[a] - key[b]);
      const start = new Float32Array(10), count = new Float32Array(10); order.forEach((i, k) => { if (!count[day[i]]) start[day[i]] = k; count[day[i]]++; });
      const TW = 128, TH = Math.ceil(D / TW), tex = new Float32Array(TW * TH * 4), dp = new Float32Array(D * 3), dn = new Float32Array(D * 3), da = new Float32Array(D * 3);
      order.forEach((i, k) => { for (let c = 0; c < 3; c++) { dp[k * 3 + c] = tex[k * 4 + c] = pos[i * 3 + c]; dn[k * 3 + c] = nor[i * 3 + c]; } da[k * 3] = day[i] - 1 + (k - start[day[i]]) / count[day[i]]; da[k * 3 + 1] = kind[i]; da[k * 3 + 2] = rnd(); });
      const depT = new T.DataTexture(tex, TW, TH, T.RGBAFormat, T.FloatType); depT.needsUpdate = true;
      const U = { uT: { value: 0 }, uWork: { value: 0 }, uDone: { value: 0 }, uDay: { value: 0 }, uVH: { value: 1080 }, uDep: { value: depT }, uStart: { value: Array.from(start) }, uCount: { value: Array.from(count) }, uD: { value: D }, uFlow: { value: 0 }, uHum: { value: 0 }, uBorn: { value: 1 }, uSeed: { value: V(-.50, 1.06, .10) }, uRole: { value: -1 }, uRoles: { value: 0 } };
      const bodyU = { uDay: U.uDay, uDone: U.uDone, uHum: U.uHum };
      const bodyM = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .48, clearcoat: .25, clearcoatRoughness: .4 }); const parts = []; let bodyMesh;
      PARTS.forEach(([d, x, y, z, w, h, dd]) => parts.push([K.at(K.slab(w - .006, h - (d === 2 || d === 3 ? .002 : .006), dd - .006, d === 5 ? .03 : .014, .006, 5), x, y - h / 2 + .003, z), d]));
      {
        for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) { if (r === 4 && c > 3 && c < 11) { if (c === 4) parts.push([K.at(K.slab(.26, .010, .025, .004, .002, 2), -.268 + 7 * .0383, Y + .032, Z + .298 + r * .034), 4.5]); continue; } parts.push([K.at(K.slab(.031, .010, .026, .004, .002, 2), -.268 + c * .0383, Y + .032, Z + .298 + r * .034), 4.5]); }
        parts.push([K.at(new T.BoxGeometry(.27, .010, .004), .212, Y + .148, face), 3.6]); parts.push([K.at(new T.BoxGeometry(.27, .003, .004), .212, Y + .108, face), 3.6]); for (let i = 0; i < 11; i++) parts.push([K.at(new T.BoxGeometry(.004, .11, .003), -.34 + i * .016, Y + .114, face - .001), 3.6]);
        const sh = new T.Shape(), hole = new T.Path(), rr = (p, w, h, r) => { p.moveTo(-w + r, -h); p.lineTo(w - r, -h); p.quadraticCurveTo(w, -h, w, -h + r); p.lineTo(w, h - r); p.quadraticCurveTo(w, h, w - r, h); p.lineTo(-w + r, h); p.quadraticCurveTo(-w, h, -w, h - r); p.lineTo(-w, -h + r); p.quadraticCurveTo(-w, -h, -w + r, -h); }; rr(sh, .336, .226, .03); rr(hole, .306, .196, .032); sh.holes.push(hole); parts.push([K.at(new T.ExtrudeGeometry(sh, { depth: .010, bevelThickness: .003, bevelSize: .003, bevelSegments: 2, curveSegments: 6 }), 0, SC, mon - .004), 6.5]); }
      { let n = 0; parts.forEach(p => { if (p[0].index) p[0] = p[0].toNonIndexed(); n += p[0].attributes.position.count; }); const p3 = new Float32Array(n * 3), n3 = new Float32Array(n * 3), t1 = new Float32Array(n); let k = 0; for (const [g, d] of parts) { p3.set(g.attributes.position.array, k * 3); n3.set(g.attributes.normal.array, k * 3); t1.fill(d, k, k + g.attributes.position.count); k += g.attributes.position.count; g.dispose(); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p3, 3)); g.setAttribute('normal', new T.BufferAttribute(n3, 3)); g.setAttribute('aDay', new T.BufferAttribute(t1, 1));
        bodyM.onBeforeCompile = s => { Object.assign(s.uniforms, bodyU); s.vertexShader = 'attribute float aDay; varying float vD; varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vD=aDay; vO=position;');
          s.fragmentShader = 'uniform float uDay,uDone,uHum; varying float vD; varying vec3 vO;' + K.NOISE + '\n' + s.fragmentShader.replace('#include <map_fragment>', `float dd=floor(vD), dark=step(.55,fract(vD)), key=step(.45,fract(vD))*(1.-dark); if(uDay<dd-.45) discard; float k=smoothstep(dd-.5,dd+.05,uDay); if(h31(floor(vO*420.))>k*1.02) discard;
            float warm=smoothstep(.15,.9,uDone+(vnoise(vO*9.)-.5)*.3); vec3 ivory=mix(vec3(.70,.60,.45),vec3(.40,.33,.26),dark*.0+key*.55); ivory=mix(ivory,vec3(.035,.032,.03),dark); if(vD>6.2) ivory=vec3(.17,.145,.12); diffuseColor.rgb=mix(vec3(.013,.016,.021),ivory,warm);`); };
        bodyMesh = new T.Mesh(g, bodyM); bodyMesh.receiveShadow = true; group.add(bodyMesh); }
      const ui = K.canvas(1024, 660, (g, w, h) => { const s = g.createLinearGradient(0, 0, w, h); s.addColorStop(0, '#f0b27a'); s.addColorStop(.5, '#c9776a'); s.addColorStop(1, '#4c5a86'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,240,214,.30)'; g.beginPath(); g.arc(300, 520, 260, 0, TAU); g.fill();
        g.fillStyle = '#fff4e0'; g.fillRect(0, 0, w, 46); g.fillStyle = '#5a4436'; g.beginPath(); g.arc(w - 34, 23, 10, 0, TAU); g.fill(); for (let i = 0; i < 4; i++) g.fillRect(w - 130 - i * 92, 17, 60, 11);
        const win = (x, y, a, b, c) => { g.fillStyle = 'rgba(50,24,20,.28)'; g.beginPath(); g.roundRect(x + 8, y + 12, a, b, 12); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(x, y, a, b, 12); g.fill(); g.fillStyle = c; g.beginPath(); g.roundRect(x, y, a, 38, [12, 12, 0, 0]); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + a - 22 - i * 24, y + 19, 7, 0, TAU); g.fill(); } };
        win(140, 104, 500, 400, '#d98a55'); g.fillStyle = '#8b7767'; [380, 430, 300, 410, 350, 250, 390, 180].forEach((l, i) => g.fillRect(610 - l, 172 + i * 38, l, 13)); win(470, 290, 400, 290, '#4f7f8c'); g.strokeStyle = '#4f7f8c'; g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= 40; i++) g.lineTo(500 + i * 8.5, 470 - Math.sin(i * .5) * 44 - i * 1.4); g.stroke();
        for (let i = 0; i < 4; i++) { const y = 90 + i * 118; g.fillStyle = i % 2 ? '#7fb0b0' : '#f3d08d'; g.beginPath(); g.roundRect(912, y, 76, 56, 8); g.fill(); g.beginPath(); g.roundRect(950, y - 12, 38, 20, 6); g.fill(); g.fillStyle = 'rgba(255,248,235,.8)'; g.fillRect(922, y + 70, 56, 8); } });
      const scrU = { uDay: U.uDay, uDone: U.uDone, uT: U.uT, map: { value: ui } };
      { const g = new T.PlaneGeometry(.622, .402, 24, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / .311, v = p.getY(i) / .201; p.setZ(i, .014 * (1 - u * u * .6 - v * v * .4)); }
        const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: scrU, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
          fragmentShader: `uniform float uDay,uDone,uT; uniform sampler2D map; varying vec2 q; ${K.NOISE} void main(){ float k=smoothstep(6.4,7.,uDay); if(h31(vec3(floor(q*vec2(160.,100.)),1.))>k*1.02) discard; float w=smoothstep(.45,1.,uDone); float open=smoothstep(0.,.02,w*.52-abs(q.y-.5)); vec3 c=vec3(.006,.010,.016)+vec3(.02,.03,.045)*pow(q.y,3.); vec3 s=texture2D(map,q).rgb*(.96+.04*sin(q.y*640.)); float vg=smoothstep(.75,.25,length(q-.5)); c=mix(c,s*(.75+.35*vg),open*smoothstep(0.,.12,w)); c+=vec3(1.,.9,.75)*exp(-pow((abs(q.y-.5)-w*.52)*60.,2.))*step(.001,w)*(1.-smoothstep(.8,1.,w)); gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); m.position.set(0, SC, mon - .001); group.add(m); }
      const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3)); dg.setAttribute('normal', new T.BufferAttribute(dn, 3)); dg.setAttribute('a', new T.BufferAttribute(da, 3));
      const setVH = K.pointScale(U.uVH);
      const dep = new T.Points(dg, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: `attribute vec3 a; uniform float uT,uDay,uVH,uDone,uWork,uHum; varying vec3 c; varying float o; void main(){ float age=uDay-a.x; vec3 p=position; float born=step(0.,age); vec4 m=modelViewMatrix*vec4(p+normal*.0015,1.); vec3 n=normalize(normalMatrix*normal); float f=dot(n,normalize(-m.xyz));
          float fresh=exp(-age*9.); float k=a.y; vec3 base=k<.5?vec3(.62,.36,.17):k<1.5?vec3(1.,.70,.40):k<2.5?vec3(.85,.52,.26):k<3.5?vec3(.13,.17,.22):k<4.5?vec3(.55,.92,.95):k<5.5?vec3(1.,.80,.46):vec3(.85,.80,.74);
          float light=.30+.70*max(0.,dot(normalize(normal+.001),normalize(vec3(.5,.55,.68)))); float tw=.85+.15*sin(uT*(1.+a.z*2.)+a.z*40.); float pulse=1.+.35*sin(uT*2.2-position.y*9.)*uHum;
          c=base*light*tw*pulse*.62+vec3(1.,.66,.32)*fresh*1.1; o=born*smoothstep(-.05,.25,f)*(1.-uDone*(k>3.5?1.:k>.5&&k<1.5?.975:.99)); float size=(k>3.5?.0072:.0062)*(1.+fresh*1.3); gl_PointSize=max(1.2,size*projectionMatrix[1][1]*uVH*.5/-m.z); gl_Position=projectionMatrix*m; if(born<.5) gl_Position=vec4(2.,2.,2.,1.); }`,
        fragmentShader: `varying vec3 c; varying float o; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.35,r)*o; if(a<.01) discard; gl_FragColor=vec4(c*a,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); dep.frustumCulled = false; dep.onBeforeRender = setVH; dep.renderOrder = 2; group.add(dep);
      const TAIL = 11, n = N * TAIL, seed = new Float32Array(n * 4), lag = new Float32Array(n), dummy = new Float32Array(n * 3);
      for (let i = 0; i < N; i++) { const s = [rnd(), rnd(), rnd(), rnd()]; for (let k = 0; k < TAIL; k++) { seed.set(s, (i * TAIL + k) * 4); lag[i * TAIL + k] = k / (TAIL - 1); } }
      const ag = new T.BufferGeometry(), idx = [], heads = []; for (let i = 0; i < N; i++) { heads.push(i * TAIL); for (let k = 0; k < TAIL - 1; k++) idx.push(i * TAIL + k, i * TAIL + k + 1); } ag.setAttribute('position', new T.BufferAttribute(dummy, 3)); ag.setAttribute('s', new T.BufferAttribute(seed, 4)); ag.setAttribute('lag', new T.BufferAttribute(lag, 1));
      const LANES = 9;
      ag.setIndex(heads); const tg = new T.BufferGeometry(); for (const k in ag.attributes) tg.setAttribute(k, ag.attributes[k]); tg.setIndex(idx);
      const agentM = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: `attribute vec4 s; attribute float lag; uniform float uT,uWork,uDone,uDay,uVH,uD,uFlow,uBorn,uRole,uRoles; uniform vec3 uSeed; uniform sampler2D uDep; uniform float uStart[10]; uniform float uCount[10]; varying vec3 c; varying float o,trail;
          float h1(float x){ return fract(sin(x*127.1)*43758.5453); }
          vec3 dep(float i){ i=clamp(floor(i),0.,uD-1.); return texelFetch(uDep,ivec2(int(mod(i,${TW}.)),int(i/${TW}.)),0).xyz; }
          /* wandering: slow, personal, curious about the folder */
          vec3 wander(float t){ float a=s.x*6.2832+t*(.05+.10*s.y)*(s.w>.5?1.:-1.), r=.34+.92*sqrt(s.z), e=t*(.22+.25*s.w)+s.y*40.; vec3 p=vec3(cos(a)*r*1.18,0.,sin(a)*r*.80); p.y=.80+.95*s.y*s.y+.34*s.w; p+=vec3(sin(e*1.7+s.x*9.),sin(e*2.3+s.z*17.)*.8,cos(e*1.9+s.y*13.))*.085+vec3(sin(e*5.1+s.w*31.),cos(e*4.3+s.x*23.),sin(e*4.7+s.z*7.))*.022;
            float visit=smoothstep(.86,1.,sin(t*(.16+.1*s.x)+s.z*60.)); return mix(p,vec3((s.x-.5)*.80,.755+.05*s.w,(s.z-.5)*.5),visit*.9); }
          vec3 herm(vec3 a,vec3 ta,vec3 b,vec3 tb,float u){ float u2=u*u,u3=u2*u; return a*(2.*u3-3.*u2+1.)+ta*(u3-2.*u2+u)+b*(-2.*u3+3.*u2)+tb*(u3-u2); }
          /* a stream: gather, run the shared line, drop to a place that still waits for a point, leave by the back */
          vec3 stream(float t){ float T=2.7+.9*s.y, f=t/T+s.x*7., cyc=floor(f), u=fract(f); float L=floor(s.z*${LANES}.); float A=(L+.5)/${LANES}.*6.2832+.35;
            vec3 G=vec3(cos(A)*1.26,1.02+.42*h1(L+3.),sin(A)*.86), H=vec3(cos(A+.95)*.52,1.74+.16*h1(L+7.),sin(A+.95)*.36), vG=(H-G)*2.0+vec3(-sin(A)*1.5,1.2,cos(A)*1.5), vH=vec3(-cos(A+.95)*2.0,-.9,-sin(A+.95)*1.3); vec3 off=(vec3(h1(s.x*31.),h1(s.y*37.),h1(s.w*41.))-.5)*.060; G+=off; H+=off*.6;
            float d=min(floor(uDay)+1.,8.); int k=int(d); float tgt=uStart[k]+clamp(fract(uDay)+.10*h1(cyc+s.w*99.)-.03,0.,.999)*uCount[k]; if(uDay>=7.99) tgt=h1(cyc*1.7+s.w*99.)*uD; vec3 P=dep(tgt)+vec3(0.,.004,.004); vec3 W=vec3(cos(A-.9+s.y*.7)*(1.28+.22*s.w),.80+.55*s.w,sin(A-.9+s.y*.7)*(.90+.16*s.w));
            /* one speed along the whole line: every tangent is a velocity times the length of its leg */
            if(u<.22) return herm(W,(G-W)*.8,G,vG*.22,u/.22); if(u<.60) return herm(G,vG*.38,H,vH*.38,(u-.22)/.38); if(u<.80) return herm(H,vH*.20,P,vec3(0.,-.35,-.05),(u-.60)/.20); if(u<.84) return P; return herm(P,vec3(0.,.8,.25),W,(G-W)*.5,(u-.84)/.16); }
          void main(){ float t=uT-lag*mix(.10,.26,uWork); float w=smoothstep(0.,1.,clamp(uWork*1.8-s.w*.8,0.,1.)); vec3 a=wander(t); vec3 p=w>0.?mix(a,stream(t),w):a;
            float dn=smoothstep(0.,1.,clamp(uDone*2.2-s.y*1.2,0.,1.)); /* nobody sits on the screen: it has to be read */ vec3 home=dep(s.x*uStart[7]); /* a few never quite land: they keep the machine company */ float free=step(.80,s.z); vec3 orbit=vec3(cos(uT*.16*(.6+s.y)+s.x*6.283)*(.62+.34*s.w),1.02+.34*sin(uT*.23+s.y*30.)+.22*(s.w-.5),sin(uT*.16*(.6+s.y)+s.x*6.283)*(.46+.22*s.w)); home=mix(home,orbit,free); p=mix(p,home+vec3(sin(uT*3.+s.y*50.),cos(uT*2.6+s.z*50.),0.)*.0018,dn);
            /* born: each leaves the one light on its own arc, one after the other */
            float bq=clamp(uBorn*3.4-s.w*2.35,0.,1.), be=1.-pow(1.-bq,3.); vec3 way=vec3(sin(s.x*40.)*.35,.38+.5*s.y,cos(s.z*40.)*.30)*4.*be*(1.-be); p=mix(uSeed,p,be)+way;
            float blink=.35+.65*pow(.5+.5*sin(uT*(1.1+2.2*s.z)+s.x*70.),2.2); blink=mix(blink,.85,w); vec4 m=modelViewMatrix*vec4(p,1.);
            vec3 warm=mix(vec3(1.,.42,.09),vec3(1.,.64,.26),s.y); vec3 cool=vec3(.56,.86,.92); c=mix(warm,cool,step(.86,s.z*.5+s.w*.5)); float role=floor(fract(s.x*7.31+s.w*3.17)*2.9999); vec3 rc=role<.5?vec3(1.,.60,.20):role<1.5?vec3(.40,.88,1.):vec3(.80,.62,1.); c=mix(c,rc,uRoles); float hot=uRoles*step(abs(role-uRole),.5); o=blink*(1.-dn*.62*(1.-free))*(1.+dn*(1.-free)*1.3*pow(.5+.5*sin(uT*1.9-home.y*7.+home.x*3.),6.)); trail=pow(1.-lag,1.7)*(.10+.30*w)*(1.-dn*(1.-free)); o*=smoothstep(0.,.08,bq)*mix(1.,mix(.55,1.7,hot),uRoles); trail*=step(.999,bq)*mix(1.,mix(.6,1.5,hot),uRoles);
            float size=(.030+.020*s.w)*(1.-dn*.45)*(1.+.45*hot); gl_PointSize=max(1.5,size*projectionMatrix[1][1]*uVH*.5/-m.z); gl_Position=projectionMatrix*m; }`,
        fragmentShader: `varying vec3 c; varying float o; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; float g=exp(-r*r*46.)*1.25+exp(-r*4.2)*.16*(1.-r); vec3 k=mix(c,vec3(1.,.96,.88),exp(-r*r*60.)*.8); gl_FragColor=vec4(k*g*o,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }); const agents = new T.Points(ag, agentM); agents.frustumCulled = false; agents.onBeforeRender = setVH; agents.renderOrder = 4; group.add(agents);
      const trailM = agentM.clone(); trailM.uniforms = U; trailM.fragmentShader = `varying vec3 c; varying float o,trail; void main(){ gl_FragColor=vec4(c*trail*min(o,1.),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`; const trails = new T.LineSegments(tg, trailM); trails.frustumCulled = false; trails.renderOrder = 3; group.add(trails);
      const first = K.glow(0x7fe3e6, .4); first.position.copy(U.uSeed.value); first.renderOrder = 5; group.add(first);
      const lamp = new T.PointLight(0xffb066, .5, 3.2, 2); lamp.position.set(-.1, 1.45, .62); if (opts.lights !== false) group.add(lamp);
      const poolM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 }, c: { value: new T.Color(1, .62, .30) } }, vertexShader: 'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float k; uniform vec3 c; varying vec2 q; void main(){ gl_FragColor=vec4(c*k*pow(max(0.,1.-length(q)),2.),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }); const pool = new T.Mesh(new T.PlaneGeometry(5, 4), poolM); pool.rotation.x = -PI / 2; pool.position.y = .004; group.add(pool);
      let time = 0, clock = null, born = 1, bornTo = 1, roles = 0, role = -1, mode = 'rest', work = 0, dayV = 0, dayTo = 0, done = 0, auto = false; const col = new T.Color();
      const api = {
        group,
        footprint: { w: 2.9, d: 2.0, h: 2.2 },
        defaultShot: { eye: [.68, 1.52, 3.38], target: [0, 1.04, 0], fov: 38 },
        shots: { close: { eye: [.42, 1.36, 1.55], target: [0, 1.08, 0], fov: 38 }, wide: { eye: [1.5, 1.7, 4.4], target: [0, 1.0, 0], fov: 38 } },
        cues: ['seed', 'born', 'work', 'day', 'clock', 'role', 'done', 'whole', 'reset'], agents: N, deposits: D,
        get state() { return { mode, day: dayV, done, agents: N, deposits: D }; },
        cue(name, value) {
          if (name === 'work') { mode = 'work'; clock = null; auto = true; dayTo = 8; return true; }
          if (name === 'day') { mode = 'work'; auto = false; dayTo = clamp(+value || 0, 0, 8); clock = null; return true; }
          if (name === 'clock') { mode = 'work'; auto = false; clock = clamp(+value || 0, 0, 8); return true; }
          if (name === 'seed') { mode = 'rest'; clock = null; dayTo = 0; bornTo = 0; if (value === 'now') { born = 0; dayV = 0; work = 0; done = 0; } return true; }
          if (name === 'born') { bornTo = 1; if (value === 'now') born = 1; return true; }
          if (name === 'role') { role = +value; return true; }
          if (name === 'whole') { mode = 'done'; clock = null; born = bornTo = 1; dayV = dayTo = 8; done = 1; work = 0; return true; }
          if (name === 'done') { mode = 'done'; clock = null; auto = false; dayTo = 8; return true; }
          if (name === 'reset' || name === 'stop') { mode = 'rest'; clock = null; dayTo = 0; role = -1; return true; }
          return false;
        },
        update(dt, t) {
          dt = Math.min(dt, .1); time += dt; U.uT.value = time;
          work = clamp(work + (mode === 'work' || (mode === 'done' && dayV < 7.95) ? dt / 2.0 : -dt / 2.4)); U.uWork.value = ease(work);
          born = clamp(born + (bornTo > born ? dt / 2.9 : -dt / .8)); if (bornTo === 0) born = Math.max(0, born); U.uBorn.value = born; first.material.opacity = (1 - ease((born - .55) / .35)) * (.72 + .12 * Math.sin(time * 1.7)); first.visible = first.material.opacity > .01; first.scale.setScalar(.34 + .05 * Math.sin(time * 1.7) + .5 * Math.sin(PI * clamp(born * 1.4)));
          roles = damp(roles, role >= 0 ? 1 : 0, 3, dt); U.uRoles.value = roles; if (role >= 0) U.uRole.value = role;
          if (clock !== null) dayTo = dayV = clock;
          const rate = mode === 'rest' ? 5 : auto ? .34 : Math.max(.55, Math.abs(dayTo - dayV) * .9); if (work > .45 || mode !== 'work') dayV = dayV < dayTo ? Math.min(dayTo, dayV + dt * rate) : Math.max(dayTo, dayV - dt * rate); U.uDay.value = dayV;
          const d = mode === 'done' && dayV > 7.95; done = clamp(done + (d ? dt / 3.4 : -dt / 1.4)); U.uDone.value = ease(done); U.uHum.value = ease((done - .7) / .3);
          bodyMesh.visible = dayV > 1; bodyMesh.castShadow = dayV > 5.6;
          for (let i = 0; i < 8; i++) { const k = clamp(dayV - i), now = dayV > i && dayV < i + 1 ? .5 + .5 * Math.sin(time * 6) : 0; col.setRGB(mix(.035, 1, k), mix(.020, .36, k), mix(.010, .07, k)).multiplyScalar(.6 + .3 * k + .4 * now); tally.setColorAt(i, col); } tally.instanceColor.needsUpdate = true;
          lamp.intensity = .42 + .55 * U.uWork.value + U.uHum.value * (1.35 + .08 * Math.sin(time * 2.2)); lamp.color.setRGB(1, .69 + .06 * U.uHum.value, .40 + .16 * U.uHum.value); poolM.uniforms.k.value = .022 + .034 * U.uWork.value + .016 * U.uHum.value + .005 * Math.sin(time * .7);
        },
        dispose() { K.dispose(group); depT.dispose(); ui.dispose(); }
      };
      api.update(0, 0); return api;
    }
  };
})();
