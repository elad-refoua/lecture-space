
(function () {
'use strict';
const T = window.TALK, K = window.K;
const $ = function (el, s) { return el.querySelector(s); };
const $$ = function (el, s) { return Array.prototype.slice.call(el.querySelectorAll(s)); };
const PIC = { office_night: true };
const LEVELS = {};
const R7 = {"r7_10b_q":{"dur":5.13,"env":[3,11,10,14,25,22,5,30,62,36,28,73,47,11,72,67,14,15,67,57,82,42,62,54,70,74,62,28,17,16,2,15,13,10,2,7,2,7,6,2,15,29,37,30,2,15,65,54,71,68,73,60,61,33,37,59,55,46,5,33,55,50,26,33,12,26,16,9,11,12,12,10,11,6,12,2,32,15,2,3,3,34,29,42,42,24,30,76,20,75,38,62,100,44,63,48,67,75,66,25,62,48]},"r7_10c_d":{"dur":5.56,"env":[26,77,80,72,80,68,43,89,65,23,15,80,77,64,61,60,94,89,67,65,53,58,70,81,86,55,14,2,2,3,20,25,48,43,49,61,68,63,60,54,35,29,27,73,54,21,8,40,66,78,75,73,87,64,52,40,83,88,89,55,38,16,2,2,4,5,5,4,3,1,2,30,35,51,69,61,8,53,61,33,5,2,2,2,1,50,63,49,54,38,77,82,86,80,94,100,20,21,8,83,92,94,79,78,36,33,54,16,47,24,11],"mark_t":[1.06,2.02,2.56,3.98,4.76]},"r7_10a_a1":{"dur":3.3,"env":[4,3,4,3,3,2,1,47,71,84,78,75,49,31,75,78,38,34,72,100,43,5,21,67,38,45,40,54,6,5,5,4,3,19,28,59,49,46,63,50,45,43,57,5,89,69,47,22,67,38,23,63,59,79,73,82,36,31,66,68,56,61,38,31,17,2]},"r7_10a_a2":{"dur":2.8,"env":[42,69,50,61,58,77,75,84,76,79,65,50,37,8,2,2,16,71,58,54,56,63,56,74,57,54,61,42,36,31,26,62,75,60,26,81,27,53,100,99,98,89,78,78,50,74,65,36,46,42,33,22,7,2,2]},"r7_10a_a3":{"dur":4.51,"env":[13,32,40,41,48,69,81,66,66,57,58,73,55,9,39,35,3,21,47,23,2,12,73,84,93,96,90,100,89,90,76,30,2,2,7,3,3,22,43,4,17,44,70,62,55,57,41,40,47,33,37,81,80,88,79,77,80,79,72,67,68,61,59,32,5,4,5,35,21,27,22,59,58,28,29,30,22,9,51,75,45,4,21,33,27,17,14,16,9,4]},"r7_10a_a4":{"dur":2.11,"env":[52,88,28,40,94,72,29,24,3,2,2,4,2,64,51,21,94,89,57,48,84,72,70,87,61,64,86,60,46,37,15,5,8,60,77,55,61,91,100,90,50,22]},"r7_10a_a5":{"dur":2.44,"env":[5,30,52,48,27,26,61,55,64,51,32,49,27,31,28,32,46,51,57,42,25,3,2,2,2,20,72,75,31,39,36,53,58,80,77,92,90,49,63,100,69,58,79,49,42,19,6,4]},"r7_10b_a1":{"dur":5.07,"env":[0,4,3,5,7,10,9,7,5,3,41,86,28,89,99,100,78,74,71,92,81,19,51,79,58,71,84,30,56,59,74,65,48,31,91,62,82,13,13,15,63,40,48,81,84,99,81,32,38,70,43,42,94,59,71,42,39,41,16,38,26,21,81,95,99,40,10,11,9,8,47,68,89,81,94,79,50,75,41,76,75,52,49,80,71,80,72,60,37,57,23,41,56,13,43,49,43,42,42,19,3]},"_he1":"צריך למסור את המסמכים תוך ארבעה עשר ימים מקבלת המכתב."};
const R7LEAD =  {"10a.1":3625,"10b.1":2600,"10b.2":1600,"10c.0":4500} ;
function r7dur(id) { return R7[id] ? R7[id].dur * 1000 : 0; }
function r7env(id, ms) {
    const d = R7[id]; if (!d || !d.env || ms < 0) return 0;
    const i = Math.floor(ms / 50); if (i >= d.env.length) return 0;
    const a = d.env[i] / 100, b = d.env[Math.min(i + 1, d.env.length - 1)] / 100; return a + (b - a) * ((ms % 50) / 50);
  }
function r7spk(id, ms) {
    const d = r7dur(id); if (!d) return 0;
    return Math.max(0, Math.min(1, (ms + 250) / 250, (d + 450 - ms) / 450));
  }
function r7say(el, o, id, atMs) {
    if (!o.anim) return;
    o.fx.later(atMs, function () {
      const a = $(el, 'audio[data-clip="' + id + '"]');
      if (a) { try { a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    });
  }
function r7audio(ids) { return ids.map(function (id) { return '<audio data-clip="' + id + '" src="assets/audio/' + id + '.mp3" preload="auto"></audio>'; }).join(''); }
function avatar7(label) {
    return '<div class="avbox"><svg class="av7" viewBox="0 0 220 230" width="220" height="230" aria-hidden="true">' +
      '<g class="avs"><path d="M20 96 q-14 18 0 36"/><path d="M8 84 q-24 30 0 60"/><path d="M200 96 q14 18 0 36"/><path d="M212 84 q24 30 0 60"/></g>' +
      '<path class="avb" d="M44 228 C44 184 74 168 110 168 C146 168 176 184 176 228z"/>' +
      '<line class="ava" x1="110" y1="30" x2="110" y2="54"/><circle class="avl" cx="110" cy="22" r="12"/>' +
      '<rect class="avh" x="38" y="54" width="144" height="116" rx="46"/>' +
      '<circle class="ave" cx="82" cy="102" r="10"/><circle class="ave" cx="138" cy="102" r="10"/>' +
      '<rect class="avm" x="88" y="128" width="44" height="7" rx="3.5"/></svg><div class="avt">' + label + '</div></div>';
  }
function avFace(av, loud) {
    if (!av) return;
    const m = av.querySelector('.avm'), l = av.querySelector('.avl'), g = av.querySelector('.avs');
    if (m) m.style.transform = 'scaleY(' + (1 + 3.6 * loud).toFixed(3) + ')';
    if (l) { l.style.opacity = (0.35 + 0.65 * loud).toFixed(3); l.style.transform = 'scale(' + (1 + 0.45 * loud).toFixed(3) + ')'; }
    if (g) g.style.opacity = (loud > 0.12 ? Math.min(1, loud * 1.6) : 0).toFixed(3);
  }
function paint(el, o, fn) {
    if (o.anim) { fn(); return; }
    el.classList.add('jump'); fn(); void el.offsetWidth; el.classList.remove('jump');
  }
function wordsIn(el, text, gap, start) {
    el.innerHTML = '';
    text.split(' ').forEach(function (w, i) {
      if (i) el.appendChild(document.createTextNode(' '));
      const sp = document.createElement('span'); sp.className = 'word';
      sp.style.animationDelay = ((start || 0) + i * (gap || 0.09)) + 's'; sp.textContent = w; el.appendChild(sp);
    });
  }
function typeInto(el, text, o, cps, done) {
    if (!o.anim) { el.textContent = text; el.classList.remove('caret'); if (done) done(); return; }
    o.fx.type(el, text, cps || 18, done);
  }
function citeFrom(el, key, s) { $$(el, '.cite .ln').forEach(function (ln) { if (ln.dataset.cite === key) ln.dataset.s = s; }); }
function stopAudio(el) { $$(el, 'audio').forEach(function (a) { try { a.pause(); a.currentTime = 0; } catch (e) {} }); $$(el, '.wave').forEach(function (w) { w.classList.remove('play'); }); }
function draw01r(el, at, idle) {
    const NL = el._studioPodcast || K.NLM8;
    const P = el._p01r || (el._p01r = { cv: $(el, '.wv01r'), cur: $(el, '.tr01r .c'), prev: $(el, '.tr01r .p'), key: '' });
    let i = -1;
    if (!idle && el._studioPodcast) {
      let lo = 0, hi = NL.cues.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (NL.cues[mid].a <= at) lo = mid + 1;
        else hi = mid;
      }
      if (lo > 0 && at < NL.cues[lo - 1].b) i = lo - 1;
    } else if (!idle) NL.cues.forEach(function (c, j) { if (at >= c.a) i = j; });
    const key = idle ? 'idle' : i + ':' + Math.round(at * 10);
    if (key === P.key) return; P.key = key;
    P.cur.textContent = i >= 0 ? NL.cues[i].he : ''; P.prev.textContent = i > 0 && (!el._studioPodcast || NL.cues[i].a-NL.cues[i-1].b<2) ? NL.cues[i - 1].he : '';
    const g = P.cv.getContext('2d'), W = P.cv.width, H = P.cv.height, N = 96, pitch = W / N, bw = pitch * 0.6;
    const on = rgba4(rgb4('--lamp'), 0.95), off = rgba4(rgb4('--night-ink'), idle ? 0.3 : 0.22);
    g.clearRect(0, 0, W, H);
    for (let b = 0; b < N; b++) {
      const a = b * NL.dur / N, z = (b + 1) * NL.dur / N; let m = 0;
      if (el._studioPodcast) m = NL.bars[b];
      else for (let u = Math.floor(a * 20); u < Math.min(NL.env.length, Math.ceil(z * 20)); u++) m = Math.max(m, NL.env[u]);
      const h = idle ? 6 : Math.max(6, (H - 10) * m / 100), x = W - (b + 1) * pitch + (pitch - bw) / 2, y = (H - h) / 2;
      g.fillStyle = (!idle && a + (z - a) / 2 <= at) ? on : off; g.fillRect(x, y, bw, h);
    }
  }
if (K.NLM8) T.screen({
    id: '01r', act: 0, theme: 'night', cls: 'r11c', title: 'שיחה על הבוקר הזה', time: '', clicks: 2, trans: 'fade',
    html: function () {
      return K.head(K.ACTS[0], 'שיחה על הבוקר הזה') +
        '<div class="abs sp01r"><span class="mk">א</span><canvas class="wv01r" width="1100" height="150"></canvas><span class="mk">ב</span></div>' +
        '<div class="abs tr01r" data-s="1" data-out="2"><div class="p"></div><div class="c"></div></div>' +
        '<div class="abs rv01r" data-s="2">השניים האלה לא קיימים</div>' +
        '<div class="abs ss01r" data-s="2"><div class="st"><b>מה לקחתי</b><span>ההזמנה ליום הזה · קובץ אחד</span></div>' +
        '<div class="st"><b>מה עשיתי</b><span>לחיצה אחת: סקירה קולית, בעברית</span></div>' +
        '<div class="st"><b>מה יצא</b><span>שיחה של שני מגישים שלא קיימים, שאף אחד לא כתב</span></div></div>' +
        r7audio(['nlm_invitation_he']) + K.cite(['nlm'], {});
    },
    init: function (el) {
      citeFrom(el, 'nlm', 2);
      const a = $(el, 'audio');
      a.addEventListener('timeupdate', function () {
        if (el.classList.contains('active') && el.classList.contains('s1') && !el.classList.contains('s2') && !a.paused) {
          draw01r(el, a.currentTime, false);
        }
      });
    },
    leave: function (el) { stopAudio(el); stop4(el); },
    step: function (el, k, o) {
      paint(el, o, function () {
        el.classList.toggle('s1', k >= 1); el.classList.toggle('s2', k >= 2);
        if (k !== 1) stopAudio(el);
        if (k === 1) {
          const a = $(el, 'audio'), live = !!o.anim;
          if (live) r7say(el, o, 'nlm_invitation_he', 700);
          run4(el, k, o, 0, function () { draw01r(el, live ? ((a && a.currentTime) || 0) : (el._studioPodcast||K.NLM8).dur, false); });
        } else { stop4(el); draw01r(el, 0, true); }
      });
    }
  });
T.screen({
    id: '02', act: 0, theme: 'paper', cls: 'g-mint', title: 'קצת עלי', time: '', clicks: 1, trans: 'dawn',
    html: function () {
      return K.head(K.ACTS[0], 'קצת עלי') +
        '<div class="abs about">' +
        '<p class="ab a1">פסיכולוג בהתמחות קלינית · עמית מחקר באוניברסיטת חיפה</p>' +
        '<p class="ab a2">דוקטורנט ומנהל המעבדה לרגש ויחסים בין-אישיים של פרופ\' אשכול רפאלי, אוניברסיטת בר-אילן</p>' +
        '<p class="ab a3">חוקר צרכים פסיכולוגיים, פסיכותרפיה וזוגיות, ושימושים של בינה מלאכותית בפסיכולוגיה</p>' +
        '<p class="ab a4">חבר במכון "השלישי המלאכותי"</p>' +
        '<p class="ab a5">נשוי, ואבא לארבעה ילדים</p>' +
        '</div>' +
        '<div class="abs foot02" data-s="1">מחקרי טיפול · סימולציות · אני אוהב לשחק · מי אם לא אנחנו?</div>' +
        '<div class="abs pic02 frame"><img src="assets/img/child_ai.jpg" alt=""></div>';
    },
    step: function (el, k, o) {
      if (!o.anim) { el.classList.add('go'); return; }
      if (k === 0) { el.classList.remove('go'); void el.offsetWidth; o.fx.later(60, function () { el.classList.add('go'); }); } else { el.classList.add('go'); }
    }
  });
K.MAP = {
    w: 636, h: 553, cross: { x: 50.9, y: 49.9 },
    quad: { dreamers: { x: 33.8, y: 27.0 }, adopters: { x: 68.0, y: 27.0 }, apocalyptic: { x: 33.8, y: 66.0 }, gatekeepers: { x: 68.0, y: 66.0 } }
  };
K.map = function (width, opts) {
    opts = opts || {};
    const hgt = Math.round(width * K.MAP.h / K.MAP.w);
    let h = '<div class="kmap" style="width:' + width + 'px;height:' + hgt + 'px" data-map="1">';
    h += '<img class="axes" src="assets/img/map_axes.png" alt="מפת ארבעת הטיפוסים">';
    if (opts.kite) h += '<img class="kite" src="assets/img/kite.png" alt="">';
    return h + '</div>';
  };
const QUADS = ['dreamers', 'adopters', 'apocalyptic', 'gatekeepers'];
const QNAMES = ['החולמים', 'המאמצים', 'האפוקליפטיים', 'שומרי הסף'];
T.screen({
    id: '03', act: 0, theme: 'paper', cls: '', title: 'איפה אנחנו?', time: '', clicks: 1, trans: 'fade',
    html: function () {
      let hot = '';
      QUADS.forEach(function (q) { const p = K.MAP.quad[q]; hot += '<i class="hot" style="left:' + p.x + '%;top:' + p.y + '%"></i>'; });
      let legend = '';
      QNAMES.forEach(function (n, i) { legend += '<div class="lg lg' + i + '">' + n + '</div>'; });
      return K.head(K.ACTS[0], 'איפה אנחנו?') +
        '<div class="abs mapwrap">' + K.map(760, { kite: true }) + hot + '</div>' +
        '<div class="abs legend03">' + legend + '</div>' +
        '<div class="abs kt03" data-w="אני רוצה שלא נהיה עפיפונים"></div>' +
        K.cite(['map']);
    },
    step: function (el, k, o) {
      const wrap = $(el, '.mapwrap');
      paint(el, o, function () {
        if (k === 0 && o.anim) { wrap.classList.remove('drawn'); void wrap.offsetWidth; o.fx.later(80, function () { wrap.classList.add('drawn'); }); } else { wrap.classList.add('drawn'); }
        el.classList.toggle('kite03', k >= 1);
        const kt = $(el, '.kt03');
        if (k >= 1) wordsIn(kt, kt.dataset.w, o.anim ? 0.42 : 0, o.anim ? 1.0 : 0); else kt.textContent = '';
        const hots = $$(el, '.hot'), lgs = $$(el, '.lg');
        lgs.forEach(function (l) { l.classList.remove('pulse'); });
        if (k === 0 && o.anim) {
          hots.forEach(function (h, i) {
            o.fx.later(1500 + i * 900, function () {
              h.animate([{ transform: 'translate(-50%,-50%) scale(.55)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: .5, offset: 0.35 },
                { transform: 'translate(-50%,-50%) scale(1.5)', opacity: 0 }], { duration: 900, easing: 'ease-out' });
              lgs[i].classList.add('pulse');
            });
          });
        }
      });
    }
  });
T.screen({
    id: '05', act: 0, theme: 'paper', cls: '', title: 'נהגים ולא מוסכניקים', time: '', clicks: 1, trans: 'fade',
    html: function () {
      return '<div class="abs rp05"></div>' +
        '<div class="abs lp05"><img src="assets/img/driver.jpg" alt=""></div>' +
        K.head(K.ACTS[0], 'נהגים ולא מוסכניקים') +
        '<div class="abs qs05"><div>לאן?</div><div>ממה להיזהר?</div><div>איך משתמשים?</div></div>' +
        '<div class="abs ns05" data-s="1">להגיע רחוק (וליצור) · בלי ידע · תמיד צריך רכב?</div>';
    },
    step: function (el, k, o) {
      if (!o.anim) { el.classList.add('go'); return; }
      if (k === 0) { el.classList.remove('go'); void el.offsetWidth; o.fx.later(80, function () { el.classList.add('go'); }); } else { el.classList.add('go'); }
    }
  });
const A4 = {
    reduced: function () { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } },
    clamp: function (v, a, b) { return v < a ? a : (v > b ? b : v); },
    seg: function (ms, a, b) { return A4.clamp((ms - a) / (b - a), 0, 1); },
    io: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    out: function (t) { return 1 - Math.pow(1 - t, 3); },
    back: function (t) { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    lerp: function (a, b, t) { return a + (b - a) * t; },
    live: function (el) { return el.classList.contains('active') || el.classList.contains('entering'); },
    rnd: function (seed) { let s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
    run: function (el, o, END, draw, amb) {
      const tok = el._a4 = (el._a4 || 0) + 1;
      function ambient() {
        if (!amb || A4.reduced()) return;
        const t0 = performance.now();
        requestAnimationFrame(function f(now) { if (el._a4 !== tok) return; if (A4.live(el)) amb(now - t0); requestAnimationFrame(f); });
      }
      if (!o.anim || A4.reduced()) { draw(END); ambient(); return; }
      o.fx.later(END, function () {});
      const t0 = performance.now();
      draw(0);
      requestAnimationFrame(function f(now) {
        if (el._a4 !== tok) return;
        const ms = now - t0;
        if (ms < END) { draw(ms); requestAnimationFrame(f); } else { draw(END); ambient(); }
      });
    },
    stop: function (el) { el._a4 = (el._a4 || 0) + 1; },
    numAt: function (span, p) {
      if (!span) return;
      const end = K.text(span.dataset.fact, span.dataset.part || 'value');
      const m = /^([^0-9-]*)(-?[0-9][0-9,]*(?:\.([0-9]+))?)(.*)$/.exec(end);
      if (p >= 1 || !m) { span.textContent = end; return; }
      const dec = m[3] ? m[3].length : 0, target = parseFloat(m[2].replace(/,/g, ''));
      span.textContent = m[1] + (target * A4.out(Math.max(0, p))).toFixed(dec) + m[4];
    },
    sfx: function (name, o) {
      if (!o || !o.anim) return;
      try {
        const s = K.sfx; if (!s || K.SFX_ON === false) return;
        if (typeof s === 'function') s(name); else if (typeof s.play === 'function') s.play(name); else if (typeof s[name] === 'function') s[name]();
      } catch (e) {}
    },
    tf: function (n, x, y, s, r) { if (n) n.style.transform = 'translate(' + (x || 0).toFixed(1) + 'px,' + (y || 0).toFixed(1) + 'px)' + (s !== undefined && s !== 1 ? ' scale(' + s.toFixed(4) + ')' : '') + (r ? ' rotate(' + r.toFixed(2) + 'deg)' : ''); },
    op: function (n, v) { if (n) n.style.opacity = v.toFixed(3); }
  };
const LOOP07V = { robot: [3, 34], world: [6.2, 26.4] };
function loopPlay07v(v) {
    const a = +v.dataset.a, b = +v.dataset.b;
    v.muted = true; v.loop = false;
    if (!v._lp) {
      v._lp = true;
      const wrap = function () { if (v.currentTime >= b || v.ended) { try { v.currentTime = a; } catch (e) {} if (v.paused) K.film.play(v); } };
      v.addEventListener('timeupdate', wrap); v.addEventListener('ended', wrap);
    }
    try { if (v.currentTime < a || v.currentTime >= b) v.currentTime = a; } catch (e) {}
    K.film.play(v);
  }
T.screen({
    id: '07v', act: 1, theme: 'paper', cls: 'clip07v', title: 'מה כאן אמיתי?', time: '', clicks: 3, trans: 'depth',
    html: function () {
      const R = K.CLIP.figure, G = K.CLIP.genie4;
      const pv = function (side, src, lp) {
        const still = side === 'pvr' ? 'assets/img/figure_clip_last.jpg' : 'assets/img/genie4_clip_world.jpg';
        return '<div class="abs pv07v ' + side + '" data-s="0" data-out="2"><video class="pvv" src="' + src + '" poster="' + still + '" muted playsinline preload="metadata" data-a="' + lp[0] + '" data-b="' + lp[1] + '"></video></div>';
      };
      return K.head(K.ACTS[1], 'מה כאן אמיתי?') +
        pv('pvr', R, LOOP07V.robot) + pv('pvl', G, LOOP07V.world) +
        '<div class="abs rv07v rvr" data-s="1" data-out="2"><div class="w">אמיתי</div><div class="d">רובוט אמיתי, בבית אמיתי</div><div class="c">Figure · ' + K.num('R8_FIGURE_DATE') + '</div></div>' +
        '<div class="abs rv07v rvl" data-s="1" data-out="2"><div class="w">נוצר</div><div class="d">אף אחד לא צילם את המקום הזה. הוא נוצר ממשפט</div><div class="c">' + K.fixed('genie4name') + ' · ' + K.num('R8_GENIE4_DATE') + '</div></div>' +
        K.film.markup(R, K.CLIP.figureStill, 2) + '<div class="abs sb07v" data-s="2" data-out="3"></div>' +
        K.film.markup(G, K.CLIP.genie4Still, 3) + '<div class="abs sb07v" data-s="3"></div><div class="abs lb07v" data-s="3"></div>' +
        K.cite(['figure', 'figureVideo', 'genie4', 'genie4Video'], {});
    },
    init: function (el) {
      $$(el, '.cite .ln').forEach(function (ln) {
        const key = ln.dataset.cite;
        if (key === 'figure') { ln.dataset.s = 1; ln.dataset.out = 3; }
        if (key === 'figureVideo') { ln.dataset.s = 2; ln.dataset.out = 3; }
        if (key === 'genie4') ln.dataset.s = 1;
        if (key === 'genie4Video') ln.dataset.s = 3;
      });
      const fl = $$(el, '.kfilm'), sb = $$(el, '.sb07v');
      cueWire(el, sb[0], K.CLIP.figureCues || [], 'r', $(fl[0], 'video.kfv'));
      cueWire(el, sb[1], K.CLIP.genie4Cues || [], 'w', $(fl[1], 'video.kfv'));
      cueWire(el, $(el, '.lb07v'), K.CLIP.genie4Labels || [], 'l', $(fl[1], 'video.kfv'));
    },
    enter: function (el) {
      $$(el, '.kfilm').forEach(function (f) { K.film.enter(f); });
      $$(el, 'video.pvv').forEach(function (v) { if (v.preload !== 'auto') v.preload = 'auto'; });
    },
    leave: function (el) {
      $$(el, '.kfilm').forEach(function (f) { K.film.leave(f); });
      $$(el, 'video.pvv').forEach(function (v) { try { v.pause(); } catch (e) {} });
    },
    pause: function (el) { const st = T.state(), fl = $$(el, '.kfilm'); if (st.k === 2) K.film.pause(fl[0]); else if (st.k === 3) K.film.pause(fl[1]); },
    guardNext: function (el, k) {
      const fl = $$(el, '.kfilm');
      if (k === 2) return K.film.guardNext(fl[0], true);
      if (k === 3) return K.film.guardNext(fl[1], true);
      return false;
    },
    step: function (el, k, o) {
      paint(el, o, function () {
        el.classList.toggle('s1', k >= 1); el.classList.toggle('s2', k >= 2); el.classList.toggle('s3', k >= 3);
        const fl = $$(el, '.kfilm');
        K.film.step(fl[0], o, k === 2); K.film.step(fl[1], o, k === 3);
        if (el._subr) el._subr(k === 2 && !o.anim);
        if (el._subw) { el._subw(k === 3 && !o.anim); el._subl(k === 3 && !o.anim); }
        $$(el, 'video.pvv').forEach(function (v) { if (k <= 1) loopPlay07v(v); else { try { v.pause(); } catch (e) {} } });
      });
    }
  });
const N = function (id, part) { return K.num(id, part); };
const WALL = [
    { o: 'Lund University', d: 'WOW_MASAI_DATE', a: 'WOW_MASAI_DATE', f: 'amber', t: -1.3, h: 'סרטן שד: יותר גילוי, פחות עומס על הרופאים.' },
    { o: 'MIT News', d: 'WOW_MIT_DATE', a: 'WOW_MIT_DATE', f: 'teal', t: 1.1, h: 'בינה תכננה יותר מ-' + N('WOW_MIT_COMPOUNDS') + ' תרכובות, בחיפוש אחרי אנטיביוטיקה חדשה.' },
    { o: 'Microsoft AI', d: 'WOW_MAIDXO_DATE', a: 'WOW_MAIDXO_DATE', f: 'amber', t: -0.8, co: 1, h: 'אבחון של מקרים קשים: ' + N('WOW_MAIDXO_PCT') + ', מול ' + N('WOW_MAIDXO_PHYSICIANS_PCT') + ' אצל רופאים שעבדו לבד.' },
    { o: 'NEJM AI', d: 'WOW_NEJM_DATE', a: 'D_ZD_GPT4_BOARDS_PASSED', f: 'amber', t: 1.6, h: 'בחינות ההתמחות של רופאים בישראל: ' + K.fixed('gpt4') + ' עבר ' + N('D_ZD_GPT4_BOARDS_PASSED') + ' מתוך ' + N('D_ZD_GPT4_BOARDS_PASSED', 'den') + '.' },
    { o: 'Google DeepMind', d: 'D_ZD_IMO2025_DATE', a: 'D_ZD_IMO2025_DATE', f: 'teal', t: 1.4, co: 1, h: 'אולימפיאדת המתמטיקה: ' + N('D_ZD_IMO2025_GOLD_POINTS') + ' מתוך ' + N('D_ZD_IMO2025_GOLD_POINTS', 'den') + ', ציון של מדליית זהב.' },
    { o: 'Google DeepMind', d: 'WOW_ICPC_DATE', a: 'WOW_ICPC_DATE', f: 'teal', t: -1.0, co: 1, h: 'גמר העולם בתכנות: ' + N('WOW_ICPC_SOLVED') + ' מתוך ' + N('WOW_ICPC_SOLVED', 'den') + ' בעיות.' },
    { o: 'Google DeepMind', d: 'WOW_ALPHAEVOLVE_DATE', a: 'WOW_ALPHAEVOLVE_DATE', f: 'teal', t: 0.9, co: 1, h: 'שיא משנת ' + N('WOW_ALPHAEVOLVE_STRASSEN_YEAR') + ' בכפל מטריצות נשבר, במקרה אחד מוגדר.' },
    { o: 'Scientific American', d: 'WOW_ERDOS1196_DATE', a: 'WOW_ERDOS1196_DATE', f: 'teal', t: -1.5, h: 'חובב בן ' + N('WOW_ERDOS1196_AGE') + ' הדביק לצ\'אט בעיה שהייתה פתוחה ' + N('WOW_ERDOS1196_YEARS_OPEN') + ' שנה, וקיבל הוכחה. מתמטיקאים בדקו וקיצרו.' },
    { o: 'OpenAI', d: 'WOW_GPT4_DATE', a: 'D_ZD_GPT4_BAR_EXAM_TOP_PCT', f: 'amber', t: -0.9, co: 1, h: K.fixed('gpt4') + ' במבחן לשכת עורכי הדין: בין ' + N('D_ZD_GPT4_BAR_EXAM_TOP_PCT') + ' העליונים.' },
    { o: 'TechCrunch', d: 'WOW_GEMINI_OMNI_DATE', a: 'WOW_GEMINI_OMNI_DATE', f: 'teal', t: 1.5, h: 'Google מציגה מודל שיוצר וידאו מתמונה, מקול וממילים.' },
    { o: 'METR', d: 'WOW_METR_DATE', a: 'WOW_METR_DATE', f: 'teal', t: -1.2, h: 'המשימות שסוכנים מסיימים לבד מתארכות: הכפלה בערך כל ' + N('WOW_METR_DOUBLING_MONTHS') + ' חודשים (משימות תוכנה, מדידה מאז).' },
    { o: 'arXiv, MIT Media Lab', d: 'WOW_ARXIV_MIT_DATE', a: 'D_ZD_MIT_EEG_PARTICIPANTS', f: 'rose', t: 0.8, h: 'מחקר ראשוני, ' + N('D_ZD_MIT_EEG_PARTICIPANTS') + ' משתתפים: אצל מי שכתב חיבור עם הצ\'אט, הקישוריות במוח הייתה חלשה יותר.' }
  ];
const WROWS = ['רפואה ומדע', 'מתמטיקה', 'העולם'];
const W7B = { cw: 420, ch: 210, gap: 20, right: 1830, rows: [232, 482, 732], lineY: 966, x0: 90, x1: 1830, panel: { x: 320, y: 336, w: 1280, h: 560 } };
W7B.left = function (c) { return W7B.right - W7B.cw - c * (W7B.cw + W7B.gap); };
const TL7B = (function () {
    const ts = WALL.map(function (w) { const t = Date.parse(K.fact(w.d).value); return isFinite(t) ? t : null; });
    const ok = ts.filter(function (t) { return t !== null; }), lo = Math.min.apply(null, ok), hi = Math.max.apply(null, ok);
    return { x: ts.map(function (t) { return t === null ? null : W7B.x1 - (t - lo) / (hi - lo) * (W7B.x1 - W7B.x0); }), first: WALL[ts.indexOf(lo)].d, last: WALL[ts.indexOf(hi)].d };
  })();
const PANEL7B = '<div class="pnl4b"><div class="ft-top"><span class="ft-out">Lund University</span>' + N('WOW_MASAI_DATE', 'value') + '</div>' +
    '<div class="ft-fr">ניסוי אקראי בשוודיה · ' + N('WOW_MASAI_WOMEN') + ' נשים בבדיקות ממוגרפיה</div>' +
    '<div class="ft-cn"><div class="cn up"><svg class="ar" viewBox="0 0 40 60" width="64" height="96" aria-hidden="true"><path d="M20 56 V8 M6 22 L20 6 L34 22" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="bn">' + N('WOW_MASAI_MORE_CANCERS_PCT') + '</span><div class="cl">יותר מקרי סרטן התגלו</div></div>' +
    '<div class="cn dn"><svg class="ar" viewBox="0 0 40 60" width="64" height="96" aria-hidden="true"><path d="M20 4 V52 M6 38 L20 54 L34 38" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="bn">' + N('WOW_MASAI_WORKLOAD_PCT') + '</span><div class="cl">פחות עומס קריאה על הרדיולוגים</div></div></div>' +
    '<div class="ft-ln">יותר טוב, ופחות שחוק</div></div>';
function card7b(i, cls) { const w = WALL[i]; return K.newsCard({ outlet: w.o, date: w.d, head: w.h, co: w.co, addr: w.a, field: w.f, tilt: w.t, cls: cls }); }
function cueWire(el, box, cues, tag, vid) {
    const v = vid || $(el, 'video.kfv');
    if (!v || !box) return;
    const last = cues.length ? cues[cues.length - 1].he : '';
    const upd = function () {
      if (!box.closest('.screen') || el['_still' + tag]) return;
      if (v.ended) { box.textContent = last; return; }
      const t = v.currentTime, c = cues.find(function (x) { return t >= x.a && t < x.b; });
      box.textContent = c ? c.he : '';
    };
    v.addEventListener('timeupdate', upd); v.addEventListener('seeked', upd); v.addEventListener('ended', upd);
    el['_sub' + tag] = function (still) { el['_still' + tag] = still; box.textContent = still ? last : ''; };
  }
T.screen({
    id: '07b', act: 1, theme: 'paper', cls: '', title: 'ואלה רק הכותרות', time: '', clicks: 3, trans: 'fade',
    html: function () {
      let h = K.head(K.ACTS[1], 'ואלה רק הכותרות') + '<div class="abs wall4b">';
      for (let r = 0; r < 3; r++) {
        h += '<div class="wl4b noshift" data-s="' + r + '" style="top:' + (W7B.rows[r] - 34) + 'px">' + WROWS[r] + '</div>';
        for (let c = 0; c < 4; c++) {
          h += '<div class="wc4b noshift' + (r === 0 && c === 0 ? ' c1' : '') + '" data-s="' + r + '" style="left:' + W7B.left(c) + 'px;top:' + W7B.rows[r] + 'px;--i:' + c + '">' + card7b(r * 4 + c) + '</div>';
        }
      }
      h += '<i class="tln4b"></i>';
      WALL.forEach(function (w, i) {
        if (TL7B.x[i] !== null) h += '<i class="tk4b f-' + w.f + '" data-s="' + Math.floor(i / 4) + '" style="left:' + TL7B.x[i].toFixed(1) + 'px;--i:' + (i % 4) + '"></i>';
      });
      h += '<span class="tla4b">' + K.num(TL7B.first) + '</span><span class="tlb4b">' + K.num(TL7B.last) + '</span></div>';
      const P = W7B.panel;
      return h +
        '<div class="abs fly4b" style="left:' + P.x + 'px;top:' + P.y + 'px;width:' + P.w + 'px;height:' + P.h + 'px"><div class="f3d4b">' +
        '<div class="fa4b"><div class="fcd4b">' + card7b(0) + '</div>' + PANEL7B + '</div>' +
        '<div class="fb4b">' + K.receipt('lund', { w: 1160, cls: 'rbig4b off', tilt: 0, d: 0.1 }) + '</div></div></div>' +
        K.receipt('lund', { w: 640, cls: 'pin4b off', tilt: -1.6, d: 0.2 }) +
        K.cite(['wall', 'masai']);
    },
    init: function (el) { citeRange(el, 'wall', 0, 3); citeFrom(el, 'masai', 3); },
    leave: function (el) { A4.stop(el); },
    step: function (el, k, o) {
      const fly = $(el, '.fly4b'), f3 = $(el, '.f3d4b'), fa = $(el, '.fa4b'), fb = $(el, '.fb4b'), cd = $(el, '.fcd4b'), pn = $(el, '.pnl4b');
      const big = $(el, '.rbig4b'), pin = $(el, '.pin4b'), nums = $$(el, '.pnl4b .bn .num'), P = W7B.panel;
      const HAS = !!big;
      paint(el, o, function () {
        el.classList.toggle('dim', k >= 3);
        if (k < 3) {
          A4.stop(el);
          fly.style.visibility = 'hidden'; if (pin) { pin.style.visibility = 'hidden'; pin.classList.remove('on'); } if (big) big.classList.remove('on');
          nums.forEach(function (n) { n.textContent = '0'; });
          return;
        }
        fly.style.visibility = 'inherit';
        const END = HAS ? 5200 : 3200;
        A4.run(el, o, END, function (ms) {
          const g = A4.io(A4.seg(ms, 0, 1150));
          const x = A4.lerp(W7B.left(0), P.x, g), y = A4.lerp(W7B.rows[0], P.y, g), w = A4.lerp(W7B.cw, P.w, g), h = A4.lerp(W7B.ch, P.h, g);
          fly.style.left = x.toFixed(1) + 'px'; fly.style.top = y.toFixed(1) + 'px'; fly.style.width = w.toFixed(1) + 'px'; fly.style.height = h.toFixed(1) + 'px';
          const a = HAS ? A4.io(A4.seg(ms, 150, 1150)) * 180 + A4.io(A4.seg(ms, 2700, 3500)) * 180 : A4.io(A4.seg(ms, 150, 1300)) * 360;
          f3.style.transform = 'rotateY(' + a.toFixed(2) + 'deg)';
          const back = a > 90 && a < 270;
          fb.style.visibility = back ? 'inherit' : 'hidden'; fa.style.visibility = back ? 'hidden' : 'inherit';
          const second = a >= 180;
          cd.style.visibility = second ? 'hidden' : ''; pn.style.visibility = second ? '' : 'hidden';
          const s = Math.min(w / W7B.cw, h / W7B.ch); cd.style.transform = 'translate(-50%,-50%) scale(' + s.toFixed(4) + ')';
          pn.style.transform = 'scale(' + (w / P.w).toFixed(4) + ',' + (h / P.h).toFixed(4) + ')';
          if (big) big.classList.toggle('on', ms >= 1250);
          const tp = A4.out(A4.seg(ms, HAS ? 3300 : 1500, HAS ? 3950 : 2100));
          if (pin) { pin.style.visibility = tp > 0 ? 'inherit' : 'hidden'; A4.op(pin, tp); pin.style.translate = '0 ' + (26 * (1 - tp)).toFixed(1) + 'px'; pin.classList.toggle('on', tp >= 1); }
          const pc = A4.seg(ms, HAS ? 3600 : 1700, HAS ? 5100 : 3200);
          nums.forEach(function (n) { A4.numAt(n, pc); });
        });
      });
    }
  });
function figure(x, y, arms) {
    return '<g class="man" transform="translate(' + x + ',' + y + ')"><circle cx="0" cy="-92" r="19"/><path d="M0 -70 L0 -2 M0 -2 L-18 70 M0 -2 L18 70 M0 -56 L' + arms + '"/></g>';
  }
T.screen({
    id: '07x', act: 1, theme: 'paper', cls: 'r8x', title: 'ובמבחן של הרופאים, בישראל', time: '', clicks: 2, trans: 'fade',
    html: function () {
      const specs = ['פנימית', 'כירורגיה כללית', 'ילדים', 'פסיכיאטריה', 'נשים ויולדות'];
      let figs = ''; for (let i = 0; i < 100; i++) figs += '<i class="fg07x"></i>';
      const pct = K.value('D_ZD_GPT4_PSYCHIATRY_MEDIAN_PERCENTILE');
      return K.head('מה היא כבר עושה · יודעת', 'ובמבחן של הרופאים, בישראל') +
        '<div class="abs cd07x" data-s="0">' + K.newsCard({ outlet: 'NEJM AI', date: 'WOW_NEJM_DATE', head: 'בחינות ההתמחות של רופאים בישראל: ' + K.fixed('gpt4') + ' מול רופאים אמיתיים', co: false,
          addr: 'D_ZD_GPT4_BOARDS_PASSED', field: 'amber', tilt: 1.2 }) + '</div>' +
        '<div class="abs ch07x" data-s="0" data-out="2">' + specs.map(function (s) { return '<span class="chip07x">' + s + '</span>'; }).join('') + '</div>' +
        '<div class="abs sb07x" data-s="0" data-out="2">בחינות ההתמחות בישראל · ' + K.num('R8_BOARDS_PHYSICIANS_N') + ' רופאים שנבחנו</div>' +
        '<div class="abs bg07x" data-s="1"><div class="bn07x">' + K.num('D_ZD_GPT4_BOARDS_PASSED') + ' מתוך ' + K.num('D_ZD_GPT4_BOARDS_PASSED', 'den') + '</div><div class="bl07x">עבר את ציון המעבר</div></div>' +
        '<div class="abs lb07x" data-s="2">בפסיכיאטריה: דורג מעל ' + K.num('D_ZD_GPT4_PSYCHIATRY_MEDIAN_PERCENTILE') + ' מהרופאים (חציון)</div>' +
        '<div class="abs rw07x" data-s="2" style="--pct:' + pct + '">' + figs + '<b class="mk07x"></b></div>' +
        '<div class="abs cv07x" data-s="2">בפנימית ובכירורגיה: בערך כמו הרופא החציוני · בילדים ובנשים ויולדות: נמוך יותר, אבל עדיין מעל חלק ניכר מהרופאים</div>' +
        K.cite(['boards'], {});
    },
    init: function (el) {
      el._figs = $$(el, '.fg07x'); el._n = Math.round(K.value('D_ZD_GPT4_PSYCHIATRY_MEDIAN_PERCENTILE'));
    },
    step: function (el, k, o) {
      paint(el, o, function () {
        el.classList.toggle('s1', k >= 1); el.classList.toggle('s2', k >= 2);
        el._figs.forEach(function (f, i) {
          f.style.transitionDelay = (o.anim && k >= 2) ? (i * 22) + 'ms' : '0ms';
          f.classList.toggle('on', k >= 2 && i < el._n);
        });
      });
    }
  });
const NOBEL = {
    phys: { fact: 'D_NOBEL_PHYSICS_2024', page: 'assets/img/nobel_physics_2024_page.png' },
    chem: { fact: 'D_NOBEL_CHEM_2024_PREDICTION', page: 'assets/img/nobel_chemistry_2024_page.png' }
  };
function openNobelView(which) {
    const ov = document.getElementById('overlay'), pane = ov.querySelector('.pane'), n = NOBEL[which];
    pane.innerHTML = '<div class="nobv"><div class="nobv-bar"><button type="button" class="lkB nobv-live" tabindex="-1">לדף עצמו</button>' +
      '<span class="nobv-hint">' + K.T.nobelSaved + '</span></div>' +
      '<div class="nobv-scroll"><img src="' + n.page + '" alt=""></div></div>';
    const live = pane.querySelector('.nobv-live');
    live.addEventListener('mousedown', function (e) { e.preventDefault(); });
    live.addEventListener('click', function (e) { e.stopPropagation(); K.B.open(n.fact); });
    pane.querySelector('.nobv').addEventListener('click', function (e) { e.stopPropagation(); });
    ov.classList.add('on');
  }
const SYM_PHYS = '<g class="sy"><path d="M96 118L140 98M96 118L140 142M96 118L140 186M96 164L140 98M96 164L140 142M96 164L140 186M140 98L184 118M140 98L184 164M140 142L184 118M140 142L184 164M140 186L184 118M140 186L184 164"/>' +
    '<circle cx="96" cy="118" r="11"/><circle cx="96" cy="164" r="11"/><circle cx="140" cy="98" r="11"/><circle cx="140" cy="142" r="11"/><circle cx="140" cy="186" r="11"/><circle cx="184" cy="118" r="11"/><circle cx="184" cy="164" r="11"/></g>';
const SYM_CHEM = '<g class="sy"><path d="M140 94L180 117L180 163L140 186L100 163L100 117Z"/><path d="M140 94L140 64M140 186L140 216M180 117L206 102M100 163L74 178"/><circle cx="140" cy="140" r="14" class="ring"/>' +
    '<circle cx="140" cy="60" r="11"/><circle cx="140" cy="220" r="11"/><circle cx="210" cy="100" r="11"/><circle cx="70" cy="180" r="11"/></g>';
function medal(id, sym) {
    return '<svg class="mdl" viewBox="0 0 280 280" width="280" height="280" aria-hidden="true"><defs><clipPath id="mc' + id + '"><circle cx="140" cy="140" r="128"/></clipPath></defs>' +
      '<circle class="mo" cx="140" cy="140" r="132"/><circle class="mi" cx="140" cy="140" r="112"/>' + sym +
      '<g clip-path="url(#mc' + id + ')"><g class="shg"><rect class="shine" x="-90" y="-30" width="46" height="340" transform="rotate(18 140 140)"/></g></g></svg>';
  }
const PG7E = { x0: 300, w: 780, fw: 700, fh: 500,
    phys: { sy: 540, hl: [317, 556, 1041] }, chem: { sy: 748, hl: [317, 662, 1292] } };
function page7e(which) {
    const q = PG7E[which], s = PG7E.fw / PG7E.w;
    return '<div class="pgf4e"><img src="' + NOBEL[which].page + '" alt="" draggable="false" style="width:' + (1100 * s).toFixed(1) + 'px;left:' + (-PG7E.x0 * s).toFixed(1) + 'px;top:' + (-q.sy * s).toFixed(1) + 'px">' +
      '<i class="mk4e" style="left:' + ((q.hl[0] - PG7E.x0) * s - 4).toFixed(1) + 'px;width:' + ((q.hl[1] - q.hl[0]) * s + 8).toFixed(1) + 'px;top:' + ((q.hl[2] - q.sy) * s + 5).toFixed(1) + 'px"></i></div>';
  }
const PROT = (function () {
    const P = [], T3 = [], S = 14;
    function helix(i0, n, ax, ay, az, dir) { for (let j = 0; j < n; j++) { const a = j * 100 * Math.PI / 180; P[i0 + j] = [ax + dir * (j * 1.5 * S - (n - 1) * 1.5 * S / 2), ay + 2.3 * S * Math.cos(a), az + 2.3 * S * Math.sin(a)]; T3[i0 + j] = 'h'; } }
    function strand(i0, n, y, dir) { for (let j = 0; j < n; j++) { P[i0 + j] = [dir * (j * 3.3 * S - (n - 1) * 3.3 * S / 2), y, (j % 2 ? 1 : -1) * 0.9 * S]; T3[i0 + j] = 's'; } }
    helix(0, 18, 0, -46, 128, 1); strand(22, 8, -68, -1); strand(32, 8, 0, 1); strand(42, 8, 68, -1); helix(54, 10, 24, 44, -124, -1);
    function loop(a, b, bulge) {
      const p0 = P[a - 1], p3 = P[b], n = b - a;
      const c = [(p0[0] + p3[0]) / 2 * 1.35, (p0[1] + p3[1]) / 2 * 1.35, (p0[2] + p3[2]) / 2 + bulge];
      for (let j = 1; j <= n; j++) { const t = j / (n + 1), u = 1 - t; P[a + j - 1] = [u * u * p0[0] + 2 * u * t * c[0] + t * t * p3[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p3[1], u * u * p0[2] + 2 * u * t * c[2] + t * t * p3[2]]; T3[a + j - 1] = 'l'; }
    }
    loop(18, 22, 40); loop(30, 32, 0); loop(40, 42, 0); loop(50, 54, -40);
    const m = [0, 1, 2].map(function (d) { return P.reduce(function (s, p) { return s + p[d]; }, 0) / P.length; });
    P.forEach(function (p) { p[0] -= m[0]; p[1] -= m[1]; p[2] -= m[2]; });
    const D = P.map(function (p, i) { return i < 22 ? i / 22 * 0.22 : (i < 50 ? 0.24 + (i - 22) / 28 * 0.36 : 0.6 + (i - 50) / 14 * 0.22); });
    return { P: P, T: T3, D: D, N: P.length };
  })();
const FIELD7E = { cols: 25, rows: 8, x0: 110, y0: 232, cw: 68, ch: 66, land: [12, 3] };
function rot3(p, ay, ax) {
    const ca = Math.cos(ay), sa = Math.sin(ay), cb = Math.cos(ax), sb = Math.sin(ax);
    const x = p[0] * ca + p[2] * sa, z = -p[0] * sa + p[2] * ca;
    return [x, p[1] * cb - z * sb, p[1] * sb + z * cb];
  }
function css7e(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
function rgb7e(c) { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [80, 80, 80]; }
function drawProtein(cv, ms, nShapes) {
    const ctx = cv.getContext('2d'), K2 = cv._k || 1;
    ctx.setTransform(K2, 0, 0, K2, 0, 0); ctx.clearRect(0, 0, 1920, 1080);
    const C = cv._c || (cv._c = { h: rgb7e(css7e('--teal')), s: rgb7e(css7e('--gold-ink')), l: rgb7e(css7e('--slate')), p: rgb7e(css7e('--paper')) });
    const col = function (t, fog) { const c = C[t]; return 'rgb(' + c.map(function (v, i) { return Math.round(v + (C.p[i] - v) * fog); }).join(',') + ')'; };
    const F = FIELD7E, f = 1700;
    const pb = A4.io(A4.seg(ms, 6700, 8700));
    const cellX = F.x0 + (F.land[0] + 0.5) * F.cw, cellY = F.y0 + (F.land[1] + 0.5) * F.ch;
    const Z = A4.lerp(1.7, 0.105, pb), cx = A4.lerp(960, cellX, pb), cy = A4.lerp(590, cellY, pb);
    const th = 0.00034 * Math.max(0, ms - 1400) + 0.6, tilt = 0.42;
    if (pb > 0) {
      const R = A4.rnd(1196);
      for (let n = 0; n < nShapes; n++) {
        const c = n % F.cols, r = Math.floor(n / F.cols);
        const ay = R() * 6.283 + ms * 0.00022 * (R() > 0.5 ? 1 : -1), ax = 0.3 + R() * 0.8;
        if (c === F.land[0] && r === F.land[1]) continue;
        const dist = Math.hypot(c - F.land[0], (r - F.land[1]) * 1.2) / 14;
        const a = A4.clamp((pb - 0.15 - dist * 0.55) / 0.3, 0, 1); if (a <= 0) continue;
        const x0 = F.x0 + (c + 0.5) * F.cw, y0 = F.y0 + (r + 0.5) * F.ch, z0 = 0.105;
        ctx.globalAlpha = a; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        const q = PROT.P.map(function (p) { const w = rot3(p, ay, ax); return [x0 + w[0] * z0, y0 + w[1] * z0]; });
        ['l', 's', 'h'].forEach(function (t) {
          ctx.strokeStyle = col(t, 0.12); ctx.beginPath();
          for (let i = 1; i < PROT.N; i++) {
            const st = (PROT.T[i - 1] === 'l' || PROT.T[i] === 'l') ? 'l' : PROT.T[i];
            if (st !== t) continue;
            ctx.moveTo(q[i - 1][0], q[i - 1][1]); ctx.lineTo(q[i][0], q[i][1]);
          }
          ctx.stroke();
        });
      }
      ctx.globalAlpha = 1;
    }
    const pts = [];
    const reveal = A4.seg(ms, 0, 1100);
    for (let i = 0; i < PROT.N; i++) {
      const loose = [(i - 31.5) * 14.8, 92 * Math.sin(i * 0.23 + ms * 0.0013) + 36 * Math.sin(i * 0.61 - ms * 0.0021), 70 * Math.cos(i * 0.19 + ms * 0.0011)];
      const e = A4.io(A4.seg(ms, 1600 + PROT.D[i] * 2600, 1600 + PROT.D[i] * 2600 + 1400));
      const fold = rot3(PROT.P[i], th, tilt);
      const p = [A4.lerp(loose[0], fold[0], e), A4.lerp(loose[1], fold[1], e), A4.lerp(loose[2], fold[2], e)];
      const zz = p[2] * Z, k = f / (f + zz);
      pts.push({ x: cx + p[0] * Z * k, y: cy + p[1] * Z * k, z: p[2], k: k, t: PROT.T[i], e: e, on: i <= reveal * (PROT.N - 1) + 0.01 });
    }
    const items = [];
    for (let i = 0; i < PROT.N; i++) {
      if (!pts[i].on) continue;
      items.push({ z: pts[i].z, b: i });
      if (i > 0 && pts[i - 1].on) items.push({ z: (pts[i].z + pts[i - 1].z) / 2 + 0.01, s: i });
    }
    items.sort(function (a, b) { return b.z - a.z; });
    const fogOf = function (z) { return A4.clamp((z + 160) / 360, 0, 1) * 0.45; };
    ctx.lineCap = 'round';
    const tie = A4.seg(ms, 3900, 4800) * (1 - pb);
    if (tie > 0) {
      ctx.save(); ctx.setLineDash([5, 6]); ctx.strokeStyle = col('s', 0.35); ctx.globalAlpha = tie; ctx.lineWidth = 2;
      for (let j = 0; j < 8; j++) {
        [[22 + j, 39 - j], [32 + j, 49 - j]].forEach(function (pr) { const a = pts[pr[0]], b = pts[pr[1]]; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); });
      }
      ctx.restore();
    }
    items.forEach(function (it) {
      if (it.s !== undefined) {
        const a = pts[it.s - 1], b = pts[it.s], t = a.t === 'l' || b.t === 'l' ? 'l' : b.t;
        ctx.strokeStyle = col(t, fogOf(it.z)); ctx.lineWidth = Math.max(2.4, (t === 's' ? 19 : 14) * Z * b.k);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      } else {
        const p = pts[it.b], r = Math.max(1.6, 10.5 * Z * p.k);
        ctx.fillStyle = col(p.t, fogOf(it.z)); ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.2832); ctx.fill();
        if (r > 4) { ctx.fillStyle = 'rgba(255,255,255,' + (0.42 * (1 - fogOf(it.z))).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(p.x - r * 0.32, p.y - r * 0.32, r * 0.38, 0, 6.2832); ctx.fill(); }
      }
    });
  }
T.screen({
    id: '07e', act: 1, theme: 'paper', cls: '', title: 'פרס נובל, פעמיים', time: '', clicks: 2, trans: 'fade',
    html: function () {
      return K.head(K.ACTS[1] + ' · מדע', 'פרס נובל, פעמיים') +
        '<canvas class="abs cv4e" width="1920" height="1080"></canvas>' +
        '<div class="abs col4e r noshift" data-s="0">' + page7e('phys') + '<div class="md4e">' + medal('p', SYM_PHYS) + '</div>' +
        '<div class="lab4e">פיזיקה · ' + K.num('D_NOBEL_PHYSICS_2024') + '</div>' +
        '<div class="who4e">הופפילד והינטון · על היסודות של הלמידה ברשתות עצביות מלאכותיות</div>' +
        '<button type="button" class="lkB" data-open="phys" tabindex="-1">ההודעה של ועדת הפרס</button></div>' +
        '<div class="abs col4e l noshift" data-s="1">' + page7e('chem') + '<div class="md4e">' + medal('c', SYM_CHEM) + '</div>' +
        '<div class="lab4e">כימיה · ' + K.num('D_NOBEL_CHEM_2024_PREDICTION') + '</div>' +
        '<div class="who4e"><span class="half4e">חצי</span> הסאביס וג\'מפר · על בינה שחוזה איך חלבון מתקפל</div>' +
        '<div class="who4e"><span class="half4e">חצי</span> בייקר · על תכנון של חלבונים חדשים</div>' +
        '<button type="button" class="lkB" data-open="chem" tabindex="-1">ההודעה של ועדת הפרס</button></div>' +
        '<div class="abs af4e"><div class="afr4e"><span class="afp4e">יותר מ-</span><span class="afn4e">' + K.num('WOW_ALPHAFOLD_STRUCTURES') + '</span></div>' +
        '<div class="afl4e">מבנים של חלבונים, פתוחים לכל חוקר בעולם</div></div>' +
        '<div class="abs lg4e"><svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d="M6 30c6-12 12 4 18-8s6-14 10-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg><span>כל צורה: מיליון מבנים</span></div>' +
        K.cite(['nobel', 'nobelChem', 'alphafold'], {});
    },
    init: function (el) {
      citeFrom(el, 'nobelChem', 1); citeFrom(el, 'alphafold', 2);
      $$(el, '.lkB[data-open]').forEach(function (b) {
        b.addEventListener('mousedown', function (e) { e.preventDefault(); });
        b.addEventListener('click', function () { openNobelView(b.dataset.open); });
      });
    },
    leave: function (el) { A4.stop(el); document.getElementById('overlay').classList.remove('on'); },
    step: function (el, k, o) {
      const cv = $(el, '.cv4e'), af = $(el, '.af4e'), lg = $(el, '.lg4e'), num = $(el, '.afn4e .num');
      const v = K.value('WOW_ALPHAFOLD_STRUCTURES'), nShapes = Math.round(v >= 1e6 ? v / 1e6 : v);
      paint(el, o, function () {
        el.classList.toggle('s1', k >= 1); el.classList.toggle('s2', k >= 2);
        if (k < 2) { A4.stop(el); cv.style.opacity = '0'; [af, lg].forEach(function (n) { A4.op(n, 0); }); num.textContent = '0'; return; }
        const sc = +(document.getElementById('stage').dataset.scale || 1);
        cv._k = A4.clamp((window.devicePixelRatio || 1) * sc, 1, 2);
        if (cv.width !== Math.round(1920 * cv._k)) { cv.width = Math.round(1920 * cv._k); cv.height = Math.round(1080 * cv._k); }
        A4.run(el, o, 9000, function (ms) {
          cv.style.opacity = A4.out(A4.seg(ms, 200, 1100)).toFixed(3);
          drawProtein(cv, ms, nShapes);
          const t = A4.out(A4.seg(ms, 6900, 7600)); A4.op(af, t); af.style.transform = 'translateY(' + (30 * (1 - t)).toFixed(1) + 'px)';
          A4.op(lg, A4.out(A4.seg(ms, 8200, 8800)));
          A4.numAt(num, A4.seg(ms, 6900, 8800));
        }, function (amb) { drawProtein(cv, 9000 + amb, nShapes); });
      });
    }
  });
const WOW_ACT = K.ACTS.indexOf('מה היא כבר עושה');
const SONG = null;
if (SONG) LEVELS.song_team = SONG;
const Q_RU = 'Что здесь написано? Что мне нужно сделать, и до какого числа?';
function phone3(cls, inner) {
    return '<div class="ph3 ' + (cls || '') + '"><div class="ph3-notch"></div><div class="ph3-scr">' + (inner || '') + '</div></div>';
  }
const A10 = {
    req: 'מצא לי טכנאי מזגנים פנוי השבוע, ותזמין.', search: 'טכנאי מזגנים', chip: 'פנוי השבוע',
    fields: [['מה צריך', 'תיקון מזגן'], ['מתי', 'השבוע, בבוקר'], ['איפה', 'בבית'], ['חזרה אליי', 'בהודעה']],
    keep: [1, 4, 6],
    path: [[0, 640, 520], [2400, 640, 520], [3000, 300, 156, 1], [4400, 300, 156], [4950, 452, 182, 1], [6300, 452, 182], [6800, 560, 246, 1],
      [7300, 890, 207, 1], [7800, 890, 291, 1], [8300, 890, 375, 1], [8800, 890, 459, 1], [9700, 742, 528, 1], [10500, 1130, 452]]
  };
A10.S = 1.45;
A10.say = [['r7_10a_a1', Math.round(R7LEAD['10a.1'] / A10.S)], ['r7_10a_a2', 4700], ['r7_10a_a3', 7000], ['r7_10a_a4', 9800]];
A10.ids = ['r7_10a_a1', 'r7_10a_a2', 'r7_10a_a3', 'r7_10a_a4', 'r7_10a_a5'];
function at10a(ms) {
    const P = A10.path;
    if (ms <= P[0][0]) return [P[0][1], P[0][2]];
    for (let i = 1; i < P.length; i++) {
      if (ms <= P[i][0]) {
        const a = P[i - 1], b = P[i], t = A4.io(A4.seg(ms, a[0], Math.min(b[0], a[0] + 650)));
        return [A4.lerp(a[1], b[1], t), A4.lerp(a[2], b[2], t)];
      }
    }
    const L = P[P.length - 1]; return [L[1], L[2]];
  }
function typed(n, text, p, caret) { n.textContent = text.slice(0, Math.round(text.length * A4.clamp(p, 0, 1))); n.classList.toggle('caret', !!caret && p > 0 && p < 1); }
T.screen({
    id: '10a', act: WOW_ACT, theme: 'paper', cls: 'g-sky', title: 'וזה כבר בטלפון שלכם', time: '', clicks: 2, trans: 'fade',
    html: function () {
      let rows1 = '', rows2 = '', fields = '';
      for (let i = 0; i < 8; i++) {
        const w = [72, 58, 80, 64, 70, 52, 76, 60][i];
        rows1 += '<div class="rw4a"><i></i><b style="width:' + w + '%"></b></div>';
        rows2 += '<div class="rw4a' + (A10.keep.indexOf(i) >= 0 ? ' kp' : '') + '" style="top:' + (114 + i * 40) + 'px"><i></i><b style="width:' + w + '%"></b></div>';
      }
      A10.fields.forEach(function (f, i) { fields += '<div class="fd4a" style="top:' + (64 + i * 84) + 'px"><div class="fl4a">' + f[0] + '</div><div class="fi4a"><span class="fv4a"></span></div></div>'; });
      const inner = '<div class="req4a"><span class="rq"></span></div>' +
        '<div class="wk4a"><i></i><i></i><i></i></div><div class="ok4a">הוזמן.</div>';
      return K.head('מה היא כבר עושה · ביום-יום', 'וזה כבר בטלפון שלכם') +
        phone3('p4a', inner + '<div class="av10a">' + avatar7('הסוכן') + '</div>') +
        '<div class="abs hero4a"><div class="h1">לא במעבדה. בכיס.</div><div class="h2">מילה אחת לזכור: סוכן.</div></div>' +
        '<div class="abs dk4a"><div class="bar4a"><span class="dt"><i></i><i></i><i></i></span><span class="nm">המחשב של הסוכן</span></div>' +
        '<div class="w4a w1"><div class="wt">חיפוש</div><div class="sf4a"><span class="sq"></span></div>' + rows1 + '</div>' +
        '<div class="w4a w2"><div class="wt">תוצאות</div><div class="ch4a"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4 2v-8z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg><span>' + A10.chip + '</span></div>' + rows2 + '</div>' +
        '<div class="w4a w3"><div class="wt">הזמנה</div>' + fields + '<div class="bt4a">להזמין</div></div>' +
        '<div class="sh4a"><div class="q">לפני שאני מזמין: לאשר?</div><div class="bb"><span class="y">לאשר<svg class="ck" viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><path d="M14 31l11 11 21-24" pathLength="100"/></svg></span><span class="n">לא עכשיו</span></div></div>' +
        '<svg class="cur4a" viewBox="0 0 40 52" width="40" height="52" aria-hidden="true"><path d="M3 3l0 40 11-10 8 17 7-3-8-16 15-1z"/></svg><i class="ring4a"></i></div>' +
        r7audio(A10.ids) +
        '<div class="abs vb4a"><span>נכנס לאתר</span> · <span>מסנן</span> · <span>ממלא</span> · <span class="st">עוצר</span></div>' +
        K.receipt('oaiAgent', { w: 480, cls: 'rc4a off', tilt: -1.4, d: 0.1 }) +
        '<div class="abs src4a">ChatGPT · מאז ' + K.num('R3_AGENT_DATE') + ' · סוכן עם מחשב משלו</div>' +
        '<div class="abs gl4a">Google, בארצות הברית · מתקשרת בשמכם לעסקים · תשובה תוך בערך ' + K.num('R3_AI_CALLING_MINUTES') + ' דקות.</div>' +
        '<div class="abs ln4a">הוא עובד לבד. ולפני צעד שיש לו מחיר, הוא שואל.</div>' +
        K.cite(['chatgptAgent', 'googleCalling'], {});
    },
    init: function (el) { citeFrom(el, 'chatgptAgent', 1); citeFrom(el, 'googleCalling', 2); },
    leave: function (el) { A4.stop(el); stopAudio(el); },
    step: function (el, k, o) {
      const q = function (s) { return $(el, s); };
      const ph = q('.p4a'), scr = q('.p4a .ph3-scr'), hero = q('.hero4a'), dk = q('.dk4a'), w1 = q('.w4a.w1'), w2 = q('.w4a.w2'), w3 = q('.w4a.w3');
      const sh = q('.sh4a'), cur = q('.cur4a'), ring = q('.ring4a'), vbs = $$(el, '.vb4a span'), vb = q('.vb4a'), rc = q('.rc4a');
      const src = q('.src4a'), gl = q('.gl4a'), ln = q('.ln4a'), cv = q('.cv4a'), req = q('.req4a'), rq = q('.req4a .rq'), il = q('.il4a'), wk = q('.wk4a'), ok = q('.ok4a');
      const sq = q('.sf4a .sq'), r1 = $$(el, '.w1 .rw4a'), r2 = $$(el, '.w2 .rw4a'), fv = $$(el, '.fv4a'), ck = q('.sh4a .ck'), chip = q('.ch4a');
      const win = function (n, t) { A4.op(n, t); n.style.transform = 'scale(' + (0.92 + 0.08 * A4.out(t)).toFixed(4) + ')'; };
      const avw = q('.av10a'), avl = function (ms, ids) { let m = 0; ids.forEach(function (x) { m = Math.max(m, r7env(x[0], ms - x[1])); }); return m; },
        avs = function (ms, ids) { let m = 0; ids.forEach(function (x) { m = Math.max(m, r7spk(x[0], ms - x[1])); }); return m; };
      stopAudio(el);
      el.classList.toggle('s1', k >= 1); el.classList.toggle('s2', k >= 2);
      if (k === 0) {
        A4.stop(el); A4.op(avw, 0); avw.style.transform = '';
        A4.op(hero, 1); hero.style.transform = ''; scr.style.backgroundColor = ''; ph.classList.add('dark');
        [dk, vb, src, gl, ln, cv, req, il, wk, ok].forEach(function (n) { A4.op(n, 0); });
        if (rc) { A4.op(rc, 0); rc.classList.remove('on'); }
        return;
      }
      ph.classList.remove('dark');
      const END1 = 11000;
      function draw1(ms) {
        A4.op(hero, 1 - A4.seg(ms, 0, 500)); hero.style.transform = 'translateY(' + (-30 * A4.seg(ms, 0, 500)).toFixed(1) + 'px)';
        const d = A4.out(A4.seg(ms, 100, 800)); A4.op(dk, d); dk.style.transform = 'scale(' + (0.97 + 0.03 * d).toFixed(4) + ')';
        A4.op(req, A4.seg(ms, 300, 500)); typed(rq, A10.req, A4.seg(ms, 400, 2200), true);
        A4.op(il, A4.seg(ms, 2200, 2600)); A4.op(wk, A4.seg(ms, 2300, 2600));
        win(w1, A4.seg(ms, 2400, 2800)); typed(sq, A10.search, A4.seg(ms, 3050, 3700), true);
        r1.forEach(function (r, i) { const t = A4.out(A4.seg(ms, 3700 + i * 70, 4000 + i * 70)); A4.op(r, t); r.style.transform = 'translateX(' + (24 * (1 - t)).toFixed(1) + 'px)'; });
        win(w2, A4.seg(ms, 4400, 4800)); chip.classList.toggle('on', ms >= 4950);
        let j = 0;
        r2.forEach(function (r, i) {
          if (r.classList.contains('kp')) {
            const up = A4.io(A4.seg(ms, 6000, 6400)), to = A10.keep.indexOf(i) * 40 - i * 40;
            r.style.transform = 'translateY(' + (to * up).toFixed(1) + 'px)'; A4.op(r, 1); r.classList.toggle('hit', ms >= 6800 && A10.keep.indexOf(i) === 0);
          } else {
            const f = A4.seg(ms, 5000 + j * 150, 5450 + j * 150); j++;
            r.style.transform = 'translateY(' + (f * f * 220).toFixed(1) + 'px) rotate(' + (f * (j % 2 ? 7 : -6)).toFixed(2) + 'deg)'; A4.op(r, 1 - f);
          }
        });
        win(w3, A4.seg(ms, 6900, 7300));
        fv.forEach(function (n, i) { typed(n, A10.fields[i][1], A4.seg(ms, 7350 + i * 500, 7700 + i * 500), true); });
        q('.bt4a').classList.toggle('hit', ms >= 9750);
        const s = A4.out(A4.seg(ms, 9800, 10300)); A4.op(sh, s); sh.style.transform = 'translateY(' + (70 * (1 - s)).toFixed(1) + 'px)';
        if (s > 0) [w1, w2, w3].forEach(function (w) { A4.op(w, 1 - 0.86 * s); });
        const c = at10a(ms); A4.op(cur, A4.seg(ms, 2400, 2700)); cur.style.transform = 'translate(' + c[0].toFixed(1) + 'px,' + c[1].toFixed(1) + 'px)';
        let rp = -1, rx = 0, ry = 0;
        A10.path.forEach(function (p) { if (p[3] && ms >= p[0] && ms < p[0] + 420) { rp = (ms - p[0]) / 420; rx = p[1]; ry = p[2]; } });
        A4.op(ring, rp < 0 ? 0 : 1 - rp); ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) scale(' + (rp < 0 ? 0 : 0.3 + rp * 1.2).toFixed(3) + ')';
        A4.op(vb, A4.seg(ms, 2300, 2700));
        [2400, 4400, 6900, 9800].forEach(function (t, i) { vbs[i].classList.toggle('on', ms >= t); });
        const l = A4.out(A4.seg(ms, 10300, 10900)); A4.op(src, l); src.style.transform = 'translateY(' + (16 * (1 - l)).toFixed(1) + 'px)';
        if (rc) { A4.op(rc, l); rc.style.translate = '0 ' + (24 * (1 - l)).toFixed(1) + 'px'; rc.classList.toggle('on', ms >= 10600); }
      }
      if (k === 1) {
        [gl, ln, cv, ok].forEach(function (n) { A4.op(n, 0); }); dk.style.transform = ''; ck.classList.remove('on'); sh.classList.remove('done');
        if (rc) rc.style.transform = '';
        src.style.top = '';
        const S = A10.S; let prevEnd = 0;
        const say = A10.say.map(function (x) { const st = Math.max(x[1] * S, prevEnd + 250); prevEnd = st + r7dur(x[0]); return [x[0], st]; }), last = say[say.length - 1];
        const realEnd = Math.max(END1 * S, last[1] + r7dur(last[0]) + 700);
        avw.style.transform = '';
        say.forEach(function (x) { r7say(el, o, x[0], x[1]); });
        A4.run(el, o, realEnd, function (ms) { draw1(Math.min(ms / S, END1)); A4.op(avw, avs(ms, say)); avFace(avw, avl(ms, say)); }, function (amb) { cur.classList.toggle('pulse', true); });
        return;
      }
      draw1(END1); cur.classList.remove('pulse'); A4.op(avw, 0);
      r7say(el, o, 'r7_10a_a5', 1250);
      A4.run(el, o, Math.max(3700, 1250 + r7dur('r7_10a_a5') + 500), function (ms) {
        avFace(avw, r7env('r7_10a_a5', ms - 1250)); A4.op(avw, r7spk('r7_10a_a5', ms - 1250));
        ck.classList.toggle('on', ms >= 100); sh.classList.toggle('done', ms >= 100);
        const z = A4.io(A4.seg(ms, 600, 1400)); dk.style.transform = 'scale(' + (1 - 0.45 * z).toFixed(4) + ')';
        A4.op(vb, 1 - A4.seg(ms, 500, 900)); A4.op(cur, 1 - A4.seg(ms, 300, 700));
        if (rc) rc.style.transform = 'translate(' + (0 * z).toFixed(1) + 'px,' + (-570 * z).toFixed(1) + 'px)';
        A4.op(wk, 0);
        const okt = A4.out(A4.seg(ms, 1100, 1500)); A4.op(ok, okt); ok.style.transform = 'scale(' + (0.6 + 0.4 * A4.back(A4.seg(ms, 1100, 1500))).toFixed(3) + ')';
        src.style.transform = 'translateY(' + (-310 * A4.io(A4.seg(ms, 1200, 1900))).toFixed(1) + 'px)';
        const g = A4.out(A4.seg(ms, 1600, 2200)); A4.op(gl, g); gl.style.transform = 'translateY(' + (18 * (1 - g)).toFixed(1) + 'px)';
        const n = A4.out(A4.seg(ms, 2300, 2900)); A4.op(ln, n); ln.style.transform = 'translateY(' + (18 * (1 - n)).toFixed(1) + 'px)';
        A4.op(cv, A4.out(A4.seg(ms, 2900, 3500)));
      });
    }
  });
const AN10B = { q0: R7LEAD['10b.1'], a0: R7LEAD['10b.2'], };
function wbars10(n) { let b = ''; for (let i = 0; i < n; i++) b += '<i></i>'; return b; }
T.screen({
    id: '10b', act: WOW_ACT, theme: 'paper', cls: '', title: 'מכתב שאף אחד לא הבין', time: '', clicks: 3, trans: 'fade',
    html: function () {
      const tl = function (i, ic, tx) { return '<div class="tl" data-i="' + i + '">' + ic + '<span>' + tx + '</span></div>'; };
      return K.head('מה היא כבר עושה · ביום-יום', 'מכתב שאף אחד לא הבין') +
        '<div class="abs l010">פונה שקוראת רוסית מקבלת את המכתב הזה</div><div class="abs l0b10">מכתב רשמי, בעברית רשמית.</div>' +
        '<div class="abs ch10 c0"><i></i>מסמכים חסרים</div><div class="abs ch10 c1"><i></i>מועד אחרון</div>' +
        '<div class="abs ltw10"><img class="lt10" src="assets/img/letter_10b.png" alt="" draggable="false"><b class="hl10 h1"></b><b class="hl10 h2"></b></div>' +
        phone3('p10', '<div class="cam10"><img src="assets/img/letter_10b.png" alt="" draggable="false"><i class="scan10"></i><div class="vf10"><i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i></div></div><div class="wv10 wq">' + wbars10(26) + '</div>') +
        '<div class="abs bub10"><div class="he">מה כתוב כאן? מה אני צריכה לעשות, ועד מתי?</div><div class="ru" lang="ru" dir="ltr">' + Q_RU + '</div></div>' +
        '<div class="abs col10">' +
        '<div class="cd10"><div class="tx">' + R7['_he1'] + '</div></div>' +
        '<div class="a110">מצלמים, שואלים בקול, ומקבלים תשובה בשפה שלה.</div><div class="a210">זה הטלפון של הפונה. עובדת לא מכניסה פרטים של פונה לכלי כללי.</div></div>' +
        '<div class="abs rt10"><div class="alb1">מה שחזר באמת</div><div class="alb2">הרוסית כמו שחזרה</div><img class="pic10" src="assets/img/letter_demo.png" alt="" draggable="false"><div class="wv10 wa">' + wbars10(26) + '</div></div>' +
        r7audio(['r7_10b_q', 'r7_10b_a1']) +
        '<div class="abs kzl10"><div class="nm">כל זכות</div><div class="sb">האתר שכולכם מכירים, עכשיו עם צ\'אטבוט.</div>' +
        tl(0, K.ICON.r3Book, 'עונה רק מתוך המידע שבאתר') + tl(1, K.ICON.r3Flask, 'עדיין בהרצה') + tl(2, K.ICON.r3Lock, 'מבקש לא לכתוב לו פרטים אישיים') + '</div>' +
        '<div class="abs kzp10"><img src="assets/img/kolzchut_chatbot_page.png" alt="" draggable="false"><div class="kzc">' + K.fixed('kzSaved') + '</div></div>' +
        K.cite(['geminiLive', 'kolzchut'], {});
    },
    init: function (el) {
      citeFrom(el, 'kolzchut', 3); citeRange(el, 'geminiLive', 1, 3);
    },
    leave: function (el) { A4.stop(el); stopAudio(el); },
    step: function (el, k, o) {
      const q = function (s) { return $(el, s); }, qa = function (s) { return $$(el, s); };
      const L0 = q('.l010'), l0b = q('.l0b10'), chs = qa('.ch10'), ltw = q('.ltw10'), h1 = q('.hl10.h1'), h2 = q('.hl10.h2'), ph = q('.p10'), scan = q('.scan10'), vf = q('.vf10');
      const bub = q('.bub10'), col = q('.col10'), cds = qa('.cd10'), a1 = q('.a110'), a2 = q('.a210'), rt = q('.rt10'), kzl = q('.kzl10'), kzp = q('.kzp10'), tls = qa('.kzl10 .tl');
      const wq = q('.wv10.wq'), wa = q('.wv10.wa'), bq = qa('.wv10.wq i'), ba = qa('.wv10.wa i');
      const A0 = AN10B.a0, Q0 = AN10B.q0, qd = r7dur('r7_10b_q'), ad = r7dur('r7_10b_a1');
      const EA = A0 + (ad || 5000);
      const END = [2800, Math.max(5000, Q0 + qd + 900), EA + 2100, 3000];
      function zero(list) { list.forEach(function (n) { if (n && n.length !== undefined) { for (let i = 0; i < n.length; i++) A4.op(n[i], 0); } else A4.op(n, 0); }); }
      function lift(n, t, px) { n.style.transform = 'translateY(' + (px * (1 - t)).toFixed(1) + 'px)'; }
      function wave(bars, id, ms, t0) { bars.forEach(function (bar, i) { const lv = r7dur(id) ? r7env(id, ms - t0) : 0.6; bar.style.transform = 'scaleY(' + (0.14 + 0.86 * lv * (0.55 + 0.45 * Math.abs(Math.sin(i * 0.8 + ms * 0.01)))).toFixed(3) + ')'; }); }
      function draw0(ms) {
        const a = A4.out(A4.seg(ms, 0, 600)); A4.op(L0, a); lift(L0, a, 24);
        A4.op(l0b, A4.seg(ms, 300, 900));
        const t = A4.out(A4.seg(ms, 100, 800)); A4.op(ltw, t); ltw.style.transform = 'translateY(' + (30 * (1 - t)).toFixed(1) + 'px)';
        [h1, h2].forEach(function (h, i) { const s = A4.out(A4.seg(ms, 1300 + i * 600, 1800 + i * 600)); h.style.transform = 'scaleX(' + s.toFixed(4) + ')'; A4.op(h, s); A4.op(chs[i], s); });
        zero([ph, bub, col, rt, kzl, kzp, wq, wa]);
      }
      function draw1(ms) {
        const f = 1 - A4.seg(ms, 0, 450); A4.op(L0, f); A4.op(l0b, f); chs.forEach(function (c) { A4.op(c, f); });
        const s = A4.io(A4.seg(ms, 0, 900)); A4.op(ltw, 1); ltw.style.transform = 'scale(' + (1 - 0.36 * s).toFixed(4) + ')';
        [h1, h2].forEach(function (h) { h.style.transform = 'scaleX(1)'; A4.op(h, 1 - A4.seg(ms, 0, 500)); });
        const p = A4.out(A4.seg(ms, 500, 1300)); A4.op(ph, A4.seg(ms, 500, 900)); ph.style.transform = 'translateY(' + (440 * (1 - p)).toFixed(1) + 'px) rotate(-5deg)';
        const v = A4.out(A4.seg(ms, 1200, 1700)); A4.op(vf, v); vf.style.transform = 'scale(' + (1.25 - 0.25 * v).toFixed(4) + ')';
        const sc = A4.seg(ms, 1500, Math.max(2400, Q0)), pass = (sc * 2) % 1; A4.op(scan, sc > 0 && sc < 1 ? 1 : 0); scan.style.top = (8 + 84 * A4.io(pass)).toFixed(2) + '%';
        const b = A4.out(A4.seg(ms, Q0 - 400, Q0 + 300)); A4.op(bub, b); lift(bub, b, 20);
        if (qd) { A4.op(wq, A4.seg(ms, Q0 - 100, Q0 + 300) * (1 - A4.seg(ms, Q0 + qd, Q0 + qd + 400))); wave(bq, 'r7_10b_q', ms, Q0); } else A4.op(wq, 0);
        zero([col, rt, kzl, kzp, wa]);
      }
      function draw2(ms) {
        A4.op(bub, 1 - A4.seg(ms, 0, 450)); A4.op(ph, 1 - A4.seg(ms, 0, 600)); A4.op(ltw, 1 - A4.seg(ms, 0, 600)); ltw.style.transform = 'scale(.64)';
        zero([L0, l0b, chs, h1, h2, kzl, kzp, wq]);
        A4.op(col, 1);
        cds.forEach(function (c) { const t = A4.out(A4.seg(ms, A0 - 200, A0 + 500)); A4.op(c, t); lift(c, t, 26); });
        const r = A4.out(A4.seg(ms, 300, 900)); A4.op(rt, r); lift(rt, r, 16);
        const w = A4.seg(ms, A0 - 300, A0 + 100) * (1 - A4.seg(ms, EA, EA + 400)); A4.op(wa, w); wave(ba, 'r7_10b_a1', ms, A0);
        const x1 = A4.out(A4.seg(ms, EA + 300, EA + 800)); A4.op(a1, x1); lift(a1, x1, 16);
        const x2 = A4.out(A4.seg(ms, EA + 800, EA + 1300)); A4.op(a2, x2); lift(a2, x2, 16);
      }
      function draw3(ms) {
        zero([L0, l0b, chs, ltw, h1, h2, ph, bub, wq, wa]);
        const f = 1 - A4.seg(ms, 0, 500); A4.op(col, f); A4.op(rt, f);
        cds.forEach(function (c) { A4.op(c, 1); c.style.transform = ''; }); A4.op(a1, 1); A4.op(a2, 1); a1.style.transform = ''; a2.style.transform = ''; rt.style.transform = '';
        const p = A4.out(A4.seg(ms, 500, 1200)); A4.op(kzp, p); lift(kzp, p, 20);
        A4.op(kzl, A4.seg(ms, 500, 1000));
        tls.forEach(function (t, i) { const s = A4.out(A4.seg(ms, 1200 + i * 450, 1700 + i * 450)); A4.op(t, s); lift(t, s, 14); });
      }
      stopAudio(el);
      if (k === 0) { A4.run(el, o, END[0], draw0); return; }
      if (k === 1) { r7say(el, o, 'r7_10b_q', Q0); A4.run(el, o, END[1], draw1); return; }
      if (k === 2) { r7say(el, o, 'r7_10b_a1', A0); A4.run(el, o, END[2], draw2); return; }
      A4.run(el, o, END[3], draw3);
    }
  });
const D10C = { l1: 'על המדף העליון: חלב, ביצים, גבינה.', l2: 'למטה: עגבניות ומלפפון.', t1: [800, 2400], t2: [2700, 3800],
    items: [['cart', 1, 'חלב'], ['egg', 1, 'ביצים'], ['chs', 1, 'גבינה'], ['tom', 2, 'עגבניות'], ['cuc', 2, 'ומלפפון']] };
D10C.items.forEach(function (it) {
    const line = it[1] === 1 ? D10C.l1 : D10C.l2, t = it[1] === 1 ? D10C.t1 : D10C.t2, end = line.indexOf(it[2]) + it[2].length;
    it.push(t[0] + (t[1] - t[0]) * end / line.length);
  });
const DC0 = R7LEAD['10c.0'];
(function () {
    const mk = R7['r7_10c_d'] && R7['r7_10c_d'].mark_t, dd = r7dur('r7_10c_d');
    D10C.Z = 0;
    if (!mk || mk.length < 5 || mk.some(function (x) { return x === null || x === undefined; })) return;
    D10C.t1 = [DC0, DC0 + mk[3] * 1000 - 800]; D10C.t2 = [DC0 + mk[3] * 1000 - 750, DC0 + dd - 300];
    D10C.items.forEach(function (it, i) { it[3] = DC0 + mk[i] * 1000 + 150; });
    D10C.Z = Math.max(0, DC0 + dd + 500 - 4000);
  })();
const FRIDGE4 = '<svg class="frg4c" viewBox="0 0 360 600" width="430" height="716" aria-hidden="true"><defs><radialGradient id="glow4c"><stop offset="0" style="stop-color:var(--lamp);stop-opacity:.95"/><stop offset="1" style="stop-color:var(--lamp);stop-opacity:0"/></radialGradient></defs>' +
    '<rect x="40" y="10" width="300" height="580" rx="22" class="bd"/><path d="M40 10L6 40V560l34 30z" class="dr"/><path d="M40 205h300M40 400h300" class="sh"/>' +
    '<g class="it" data-it="cart"><circle class="gl" cx="93" cy="140" r="70" fill="url(#glow4c)"/><path d="M70 190v-86h46v86z" class="cart"/><path d="M70 104l23-26 23 26" class="cart"/></g>' +
    '<g class="it" data-it="egg"><circle class="gl" cx="182" cy="176" r="62" fill="url(#glow4c)"/><ellipse cx="150" cy="176" rx="15" ry="19" class="egg"/><ellipse cx="182" cy="176" rx="15" ry="19" class="egg"/><ellipse cx="214" cy="176" rx="15" ry="19" class="egg"/></g>' +
    '<g class="it" data-it="chs"><circle class="gl" cx="290" cy="178" r="62" fill="url(#glow4c)"/><path d="M242 193l88-32v32z" class="chs"/><circle cx="300" cy="183" r="4" class="hole"/><circle cx="318" cy="175" r="3" class="hole"/></g>' +
    '<g class="it" data-it="tom"><circle class="gl" cx="146" cy="545" r="80" fill="url(#glow4c)"/><circle cx="110" cy="542" r="32" class="tom"/><circle cx="184" cy="548" r="28" class="tom"/></g>' +
    '<g class="it" data-it="cuc"><circle class="gl" cx="278" cy="536" r="64" fill="url(#glow4c)"/><rect x="236" y="516" width="84" height="40" rx="20" class="cuc"/></g></svg>';
function person4c(cls) {
    return '<svg class="pp4c ' + cls + '" viewBox="0 0 60 80" width="60" height="80" aria-hidden="true"><circle cx="30" cy="18" r="13"/><path d="M8 76c0-22 9-36 22-36s22 14 22 36z"/></svg>';
  }
T.screen({
    id: '10c', act: WOW_ACT, theme: 'paper', cls: '', title: 'המצלמה שמתארת את העולם', time: '', clicks: 1, trans: 'fade',
    html: function () {
      const n = Math.round(K.value('R3_BEMYEYES_VOLUNTEERS') / K.value('R3_BEMYEYES_USERS'));
      let ring = '<svg class="abs lk4c" viewBox="0 0 520 520" width="520" height="520" aria-hidden="true">', ppl = '';
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + i * 2 * Math.PI / n, x = 260 + 205 * Math.cos(a), y = 260 + 190 * Math.sin(a);
        ring += '<line x1="260" y1="262" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" pathLength="100"/>';
        ppl += '<div class="pw4c v" style="left:' + (460 + x - 30).toFixed(1) + 'px;top:' + (262 + y - 40).toFixed(1) + 'px">' + person4c('v') + '</div>';
      }
      ring += '</svg>';
      return '<div class="abs nt4c"></div>' + K.head('מה היא כבר עושה · ביום-יום', 'המצלמה שמתארת את העולם') +
        '<div class="abs fw4c">' + FRIDGE4 + '</div>' +
        phone3('sm p4c', '<div class="av10c">' + avatar7('מתאר') + '</div>') + r7audio(['r7_10c_d']) +
        '<div class="abs ds4c"><div class="tx"><span class="d1"></span><br><span class="d2"></span></div></div>' +
        '<div class="abs ak4c">ומה אפשר לבשל מזה?</div>' +
        '<div class="abs nc4c">' + K.newsCard({ outlet: 'Be My Eyes', date: 'R3_BEMYEYES_DATE', head: 'אפליקציה שמתארת תמונות לאנשים עיוורים וללקויי ראייה, ומחברת אותם למתנדבים', field: 'amber', addr: 'R3_BEMYEYES_DATE' }) + '</div>' +
        K.receipt('bemyeyes', { w: 600, cls: 'rc4c off', tilt: -1.2, d: 0.1 }) +
        '<div class="abs pr4c">' + ring + ppl + '<div class="pw4c c" style="left:690px;top:482px">' + person4c('c') + '</div></div>' +
        '<div class="abs pc4c">על כל משתמש, מתנדבים שמחכים לשיחה</div>' +
        '<div class="abs cn4c"><div class="cn"><div class="p">יותר מ-</div><div class="n">' + K.num('R3_BEMYEYES_USERS') + '</div><div class="l">משתמשים עיוורים ולקויי ראייה</div></div>' +
        '<div class="cn"><div class="p">יותר מ-</div><div class="n">' + K.num('R3_BEMYEYES_VOLUNTEERS') + '</div><div class="l">מתנדבים רואים</div></div></div>' +
        '<div class="abs bg4c">לקרוא תווית, מכתב, חשבון. לבד.</div>' +
        K.cite(['bemyeyes'], {});
    },
    leave: function (el) { A4.stop(el); stopAudio(el); el.classList.remove('dk'); },
    step: function (el, k, o) {
      const q = function (s) { return $(el, s); };
      const nt = q('.nt4c'), fw = q('.fw4c'), ph = q('.p4c'), ds = q('.ds4c'), d1 = q('.d1'), d2 = q('.d2'), ak = q('.ak4c'), nc = q('.nc4c'), rc = q('.rc4c');
      const its = $$(el, '.frg4c .it[data-it]'), pr = q('.pr4c'), ppl = $$(el, '.pw4c.v'), ctr = q('.pw4c.c'), lks = $$(el, '.lk4c line'), pc = q('.pc4c');
      const cn = q('.cn4c'), nums = $$(el, '.cn4c .n .num'), bg = q('.bg4c'), cv = q('.cv4c'), av = q('.av10c'), Z = D10C.Z;
      stopAudio(el);
      function draw0(ms) {
        const dawn = A4.io(A4.seg(ms, 4800 + Z, 6300 + Z));
        A4.op(nt, 1 - dawn); el.classList.toggle('dk', ms < 4800 + Z);
        A4.op(av, r7spk('r7_10c_d', ms - DC0)); avFace(av, r7env('r7_10c_d', ms - DC0));
        const dsv = A4.out(A4.seg(ms, DC0 - 400, DC0 - 50)); A4.op(ds, dsv);
        typed(d1, D10C.l1, A4.seg(ms, D10C.t1[0], D10C.t1[1]), ms < D10C.t1[1] + 200);
        typed(d2, D10C.l2, A4.seg(ms, D10C.t2[0], D10C.t2[1]), ms >= D10C.t1[1] + 200);
        its.forEach(function (g) {
          const it = D10C.items.filter(function (x) { return x[0] === g.dataset.it; })[0], t = it[3];
          A4.op(g, Math.max(A4.out(A4.seg(ms, t - 60, t + 440)), dawn));
          const gl = g.querySelector('.gl'); A4.op(gl, A4.out(A4.seg(ms, t - 60, t + 260)) * (1 - 0.45 * A4.seg(ms, t + 260, t + 1300)) * (1 - A4.seg(ms, 5000 + Z, 6300 + Z)));
        });
        const a = A4.out(A4.seg(ms, 4000 + Z, 4500 + Z)); A4.op(ak, a); ak.style.transform = 'translateY(' + (18 * (1 - a)).toFixed(1) + 'px)';
        const c = A4.out(A4.seg(ms, 6100 + Z, 6700 + Z)); A4.op(nc, c); nc.style.transform = 'translateY(' + (-40 * (1 - c)).toFixed(1) + 'px) rotate(' + (2 * (1 - c)).toFixed(2) + 'deg)';
        if (rc) { const r = A4.out(A4.seg(ms, 6500 + Z, 7100 + Z)); A4.op(rc, r); rc.style.translate = '0 ' + (26 * (1 - r)).toFixed(1) + 'px'; rc.classList.toggle('on', ms >= 7000 + Z); }
      }
      if (k === 0) {
        [pr, pc, cn, bg, cv].forEach(function (n) { A4.op(n, 0); }); fw.style.transform = ''; ph.style.transform = 'rotate(-8deg)'; A4.op(fw, 1); A4.op(ph, 1);
        if (rc) rc.style.transform = '';
        nums.forEach(function (n) { n.textContent = '0'; });
        r7say(el, o, 'r7_10c_d', DC0);
        A4.run(el, o, 7600 + Z, draw0);
        return;
      }
      draw0(7600 + Z);
      A4.run(el, o, 4000, function (ms) {
        const s = A4.io(A4.seg(ms, 0, 900));
        fw.style.transform = 'translate(' + (-120 * s).toFixed(1) + 'px,0) scale(' + (1 - 0.36 * s).toFixed(4) + ')'; A4.op(fw, 1 - 0.6 * s);
        ph.style.transform = 'rotate(-8deg) scale(' + (1 - 0.2 * s).toFixed(4) + ')'; A4.op(ph, 1 - s); A4.op(av, 0); avFace(av, 0);
        [ds, ak, nc].forEach(function (n) { A4.op(n, 1 - A4.seg(ms, 0, 500)); });
        if (rc) rc.style.transform = 'translate(' + (40 * s).toFixed(1) + 'px,' + (-50 * s).toFixed(1) + 'px)';
        const c = A4.out(A4.seg(ms, 500, 1100)); A4.op(cn, c); cn.style.transform = 'translateY(' + (20 * (1 - c)).toFixed(1) + 'px)';
        nums.forEach(function (n) { A4.numAt(n, A4.seg(ms, 600, 2000)); });
        A4.op(pr, 1);
        const cc = A4.seg(ms, 900, 1300); A4.op(ctr, A4.out(cc)); ctr.style.transform = 'scale(' + (0.4 + 0.6 * A4.back(cc)).toFixed(3) + ')';
        ppl.forEach(function (p, i) { const t = A4.seg(ms, 1200 + i * 130, 1500 + i * 130); A4.op(p, A4.out(t)); p.style.transform = 'scale(' + (0.3 + 0.7 * A4.back(t)).toFixed(3) + ')'; });
        lks.forEach(function (l, i) { l.style.strokeDashoffset = (100 * (1 - A4.out(A4.seg(ms, 1200 + i * 130, 1600 + i * 130)))).toFixed(1); });
        const p = A4.out(A4.seg(ms, 2700, 3200)); A4.op(pc, p);
        const b = A4.out(A4.seg(ms, 3000, 3500)); A4.op(bg, b); bg.style.transform = 'translateY(' + (18 * (1 - b)).toFixed(1) + 'px)';
        A4.op(cv, A4.out(A4.seg(ms, 3400, 3900)));
      });
    }
  });
['10a', '10b', '10c'].forEach(function (id) {
    const d = T.all().filter(function (x) { return x.id === id; })[0], s = d.step;
    d.step = function (el, k, o) { paint(el, o, function () { s(el, k, o); }); };
  });
function brokenWave() {
    const N = 56, W = 840, H = 140; let b = '';
    for (let i = 0; i < N; i++) {
      const env = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.37)) * (0.55 + 0.45 * Math.sin(i * 0.11 + 1)), h = Math.max(10, Math.round(H * env));
      const hb = (i % 8) < 3 ? 1 : 0.07;
      b += '<rect class="bw" style="--hb:' + hb + ';--d:' + (i * 34) + 'ms;--j:' + (i % 5) + '" x="' + Math.round(i * (W / N) + 3) + '" y="' + Math.round((H - h) / 2) + '" width="9" height="' + h + '" rx="4.5"/>';
    }
    return '<svg class="bws" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">' + b + '</svg>';
  }
const CLIP07G = K.CLIP.casey;
T.screen({
    id: '07g', act: WOW_ACT, theme: 'paper', cls: CLIP07G ? 'clip07g' : '', title: 'האיש שחזר לדבר', time: '', clicks: 2, trans: 'fade',
    html: function () {
      const slot = CLIP07G ? K.film.markup(CLIP07G, K.CLIP.caseyStill, 2) +
        '<div class="abs sp07g" data-s="2">קייסי הארל מדבר דרך המחשב, בקול שלו מלפני המחלה · באנגלית</div>' +
        '<div class="abs cr07g" data-s="2"><button type="button" class="lk07g" tabindex="-1">לסרטון המלא</button></div>' : '';
      const btn = CLIP07G ? '' : '<button type="button" class="abs vbtn07g" data-s="2" tabindex="-1">' + K.ICON.r3Play + '<span>לשמוע את קייסי</span></button>' +
        '<div class="abs vcap07g" data-s="2">הסרטון הרשמי של UC Davis Health · נפתח בחלון חדש</div>';
      return K.head('מה היא כבר עושה · רפואה', 'האיש שחזר לדבר') +
        '<div class="abs wv07g"><div class="wl07g">קייסי הארל · הדיבור שלו כמעט לא היה מובן.</div>' + brokenWave() + '</div>' +
        rcpt4('ucdavis24', 'rc07g', { w: 500, tilt: 1.4, s: 0, out: 2, zd: 1.5 }) +
        '<div class="abs c1-07g" data-s="0" data-out="2">' + K.B.card({ outlet: 'UC Davis Health', date: 'WOW_BCI2024_DATE', head: 'אדם עם ALS חוזר לדבר, דרך ממשק בין מוח למחשב', tone: 'amber' }) + '</div>' +
        '<div class="abs ac07g"><span class="ap07g">עד</span><span class="an07g">' + K.num('WOW_BCI_ACCURACY_PCT') + '</span><span class="al07g">דיוק בקריאה של מה שהוא מנסה לומר</span></div>' +
        '<div class="abs vo07g">והמילים נשמעות בקול שלו, שנבנה מהקלטות מלפני המחלה.</div>' +
        '<div class="abs c2-07g" data-s="1" data-out="2">' + K.B.card({ outlet: 'UC Davis Health', date: 'R3_BCI2026_DATE', head: 'שנתיים אחרי: קייסי מדבר לבד, בבית, בלי חוקרים לידו', tone: 'amber' }) + '</div>' +
        '<div class="abs cn07g" data-s="1"><div class="ct"><span class="p">יותר מ-</span><span class="n">' + K.num('R3_BCI2026_HOURS') + '</span><span class="l">שעות</span></div>' +
        '<div class="ct"><span class="p">יותר מ-</span><span class="n">' + K.num('R3_BCI2026_SENTENCES') + '</span><span class="l">משפטים</span></div>' +
        '<div class="ct"><span class="p"></span><span class="n">' + K.num('R3_BCI2026_WPM') + '</span><span class="l">מילים בדקה, בממוצע</span></div></div>' +
        '<div class="abs cv07g" data-s="1" data-out="2">אדם אחד · ניסוי קליני</div>' +
        (CLIP07G ? '' : '<div class="abs src07g" data-s="2">' + K.fixed('caseySaved') + '</div>' +
          '<div class="abs pic07g" data-s="2"><img src="assets/img/casey_video_page.png" alt=""></div>') + btn + slot +
        K.cite(['ucdavis24', 'ucdavis26', 'caseyVideo'], {});
    },
    init: function (el) {
      citeFrom(el, 'ucdavis26', 1); citeFrom(el, 'caseyVideo', 2);
      const b = $(el, '.vbtn07g');
      if (b) { b.addEventListener('mousedown', function (e) { e.preventDefault(); }); b.addEventListener('click', function () { K.openVideo('bci_2026'); }); }
      const lk = $(el, '.lk07g');
      if (lk) { lk.addEventListener('mousedown', function (e) { e.preventDefault(); }); lk.addEventListener('click', function () { K.openVideo('bci_2026'); }); }
    },
    enter: CLIP07G ? function (el) { K.film.enter(el); } : undefined,
    leave: function (el) { if (CLIP07G) K.film.leave(el); },
    pause: CLIP07G ? function (el) { K.film.pause(el); } : undefined,
    guardNext: CLIP07G ? function (el, k) { return K.film.guardNext(el, k === 2); } : undefined,
    step: function (el, k, o) {
      paint(el, o, function () {
        el.classList.toggle('s1', k >= 1); el.classList.toggle('s2', k >= 2);
        if (CLIP07G) K.film.step($(el, '.kfilm'), o, k === 2);
        if (k === 0) {
          el.classList.remove('jn');
          if (o.anim) { o.fx.later(1400, function () { el.classList.add('jn'); K.countUp($(el, '.an07g .num'), o, 1300); }); }
          else { el.classList.add('jn'); K.countUp($(el, '.an07g .num'), { anim: false }, 1300); }
        } else {
          el.classList.add('jn'); K.countUp($(el, '.an07g .num'), { anim: false }, 1300);
        }
      });
    }
  });
const CLIP07H = K.CLIP.neuralink, SUBS07H = K.CLIP.neuralinkSubs || [];
function card07h() {
    const v = K.VIDEOS.neuralink_gma;
    if (!v) throw new Error('07h: no record neuralink_gma');
    return K.B.card({ outlet: 'Good Morning America', dayKey: 'nlGmaDay', host: v.url.replace(/^[a-z]+:\/\//i, '').replace(/^www\./, '').split('/')[0],
      head: 'אדם עם ALS אומר לאשתו שהוא אוהב אותה, בקול שלו, דרך שבב ניסיוני של Neuralink', tone: 'teal' });
  }
T.screen({
    id: '07h', act: WOW_ACT, theme: 'paper', cls: CLIP07H ? 'clip07h' : '', title: 'שבב במוח, וקול שחוזר', time: '', clicks: 1, trans: 'fade',
    html: function () {
      const slot = CLIP07H ? K.film.markup(CLIP07H, K.CLIP.neuralinkStill, 1) +
        '<div class="abs sb07h" data-s="1"></div>' +
        '<div class="abs cr07h" data-s="1"><button type="button" class="lk07h" tabindex="-1">לסרטון המלא</button></div>' :
        '<div class="abs cr07h" data-s="1"><button type="button" class="lk07h" tabindex="-1">לסרטון באתר של GMA</button></div>';
      return K.head('מה היא כבר עושה · רפואה', 'שבב במוח, וקול שחוזר') +
        '<div class="abs c1-07h" data-s="0" data-out="1">' + card07h() + '</div>' +
        '<div class="abs cmp07h" data-s="0" data-out="1">' +
        '<div class="rw a"><span class="who">קייסי</span><span class="how">חיישנים קטנים שנשתלו במוח</span><span class="by">UC Davis Health</span></div>' +
        '<div class="rw b"><span class="who">האיש בסרטון</span><span class="how">שבב אחד שנשתל במוח</span><span class="by">Neuralink</span></div></div>' +
        '<div class="abs vo07h" data-s="0" data-out="1">שני אנשים עם ALS, שתי דרכים, ואותו דבר: הקול שלהם חוזר.</div>' +
        slot + K.cite(['neuralinkVideo'], {});
    },
    init: function (el) {
      const lk = $(el, '.lk07h');
      if (lk) { lk.addEventListener('mousedown', function (e) { e.preventDefault(); }); lk.addEventListener('click', function () { K.openVideo('neuralink_gma'); }); }
      const v = CLIP07H ? $(el, 'video.kfv') : null, sb = $(el, '.sb07h');
      if (v && sb) {
        const last = SUBS07H.length ? SUBS07H[SUBS07H.length - 1].he : '';
        const upd = function () {
          if (!el.classList.contains('s1') || el._still07h) return;
          if (v.ended) { sb.textContent = last; return; }
          const t = v.currentTime, c = SUBS07H.find(function (x) { return t >= x.a && t < x.b; });
          sb.textContent = c ? c.he : '';
        };
        v.addEventListener('timeupdate', upd); v.addEventListener('seeked', upd); v.addEventListener('ended', upd);
        el._sub07h = function (still) { el._still07h = still; sb.textContent = still ? last : ''; };
      }
    },
    enter: CLIP07H ? function (el) { K.film.enter(el); } : undefined,
    leave: function (el) { if (CLIP07H) K.film.leave(el); },
    pause: CLIP07H ? function (el) { K.film.pause(el); } : undefined,
    guardNext: CLIP07H ? function (el, k) { return K.film.guardNext(el, k === 1); } : undefined,
    step: function (el, k, o) {
      paint(el, o, function () {
        el.classList.toggle('s1', k >= 1);
        if (CLIP07H) { K.film.step($(el, '.kfilm'), o, k === 1); if (el._sub07h) el._sub07h(k === 1 && !o.anim); }
      });
    }
  });
const RM4 = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function tok4(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
function rgb4(name) {
    const v = tok4(name), m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(v);
    if (m) return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
    const r = /(\d+)\D+(\d+)\D+(\d+)/.exec(v); return r ? [+r[1], +r[2], +r[3]] : [0, 0, 0];
  }
function rgba4(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (+a).toFixed(3) + ')'; }
function mix4(a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
function cl4(x) { return x < 0 ? 0 : (x > 1 ? 1 : x); }
function sg4(t, a, b) { return cl4((t - a) / (b - a)); }
function eo4(x) { x = cl4(x); return 1 - Math.pow(1 - x, 3); }
function eio4(x) { x = cl4(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
function bump4(t, a, b, c, d) { return Math.min(sg4(t, a, b), 1 - sg4(t, c, d)); }
function hs4(i) { let s = (Math.imul(i | 0, 2654435761) ^ 0x5bd1e995) >>> 0; s ^= s >>> 15; s = Math.imul(s, 2246822519) >>> 0; s ^= s >>> 13; s = Math.imul(s, 3266489917) >>> 0; s ^= s >>> 16; return (s >>> 0) / 4294967296; }
function run4(el, k, o, endMs, draw) {
    stop4(el);
    const live = !!o.anim && !RM4;
    const st = { t0: performance.now() - (live ? 0 : endMs), raf: 0 };
    el._c4 = st;
    if (live && endMs > 0) o.fx.later(endMs, function () {});
    draw(k, live ? 0 : endMs);
    if (RM4) return;
    const tick = function (now) {
      if (el._c4 !== st) return;
      if (!el.classList.contains('active') && !el.classList.contains('entering')) { st.raf = 0; return; }
      draw(k, Math.max(0, now - st.t0));
      st.raf = requestAnimationFrame(tick);
    };
    st.raf = requestAnimationFrame(tick);
  }
function stop4(el) { const st = el._c4; if (st && st.raf) cancelAnimationFrame(st.raf); el._c4 = null; }
function on4(n, yes) { if (n && n.classList.contains('on4') !== !!yes) n.classList.toggle('on4', !!yes); }
function rcpt4(key, pos, o) {
    const f = (typeof K.receiptZoom === 'function') ? K.receiptZoom : K.receipt;
    const h = (typeof f === 'function') ? f(key, o || {}) : '';
    return h ? '<div class="abs rcw4 ' + pos + '">' + h + '</div>' : '';
  }
function cvs4(cv) {
    const q = Math.max(1, Math.min(2, (+(document.getElementById('stage').dataset.scale) || 1) * (window.devicePixelRatio || 1)));
    const W = Math.round(cv.clientWidth || +cv.getAttribute('width')), H = Math.round(cv.clientHeight || +cv.getAttribute('height'));
    if (cv._q !== q || cv.width !== Math.round(W * q)) { cv.width = Math.round(W * q); cv.height = Math.round(H * q); cv._q = q; }
    const c = cv.getContext('2d'); c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, H);
    return c;
  }
const SENT = 'תבנה לי דף אינטרנט שמסביר לאדם מבוגר, בשפה פשוטה ובאותיות גדולות, מה זו גמלת סיעוד ואיך מגישים בקשה.';
const LAPTOP = '<svg viewBox="0 0 400 260" width="520" height="338" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="60" y="20" width="280" height="170" rx="10"/><path d="M30 214h340l-18 20H48z"/><rect class="lscr" x="72" y="32" width="256" height="146" rx="4" fill="currentColor" stroke="none"/><rect class="lglow" x="72" y="32" width="256" height="146" rx="4" fill="var(--teal)" stroke="none" opacity="0"/><rect class="lbar" x="130" y="118" width="140" height="10" rx="5" fill="var(--paper)" stroke="none"/><rect class="lfill" x="130" y="118" width="140" height="10" rx="5" fill="var(--lamp)" stroke="none"/><g class="llogin" fill="var(--paper)" stroke="none"><rect x="150" y="62" width="100" height="14" rx="4"/><rect x="150" y="86" width="100" height="14" rx="4"/><rect x="170" y="114" width="60" height="16" rx="6"/></g></svg>';
const SUN = '<svg viewBox="0 0 48 48" width="56" height="56" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><circle cx="24" cy="24" r="8"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.5 10.5l4.2 4.2M33.3 33.3l4.2 4.2M10.5 37.5l4.2-4.2M33.3 14.7l4.2-4.2"/></svg>';
const MOON = '<svg viewBox="0 0 48 48" width="56" height="56" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" aria-hidden="true"><path d="M31 7a18 18 0 1 0 10 31A15 15 0 0 1 31 7z"/></svg>';
const F11 = { cols: 40, pitch: 22, r: 6, x0: 110, y0: 330, files: 18, d0: 700, day: 700, scr: [793.6, 391.6, 332.8, 189.8], pkt: 44 };
function geo11() {
    if (F11.pos) return F11;
    const n = K.value('D_FABLE52_SUBAGENTS'), w = F11.cols * F11.pitch;
    F11.n = n; F11.pos = K.grid(n, F11.cols, F11.pitch, 0, 0, w).map(function (p) { return [F11.x0 + p.x + F11.pitch / 2 - 5, F11.y0 + p.y + F11.pitch / 2 - 5]; });
    const cx = F11.scr[0] + F11.scr[2] / 2, cy = F11.scr[1] + F11.scr[3] / 2;
    const order = F11.pos.map(function (p, i) { return [Math.hypot(p[0] - cx, p[1] - cy), i]; }).sort(function (a, b) { return a[0] - b[0]; });
    F11.rank = []; order.forEach(function (o, r) { F11.rank[o[1]] = r; });
    F11.nD = K.value('D_FABLE52_DAYS'); F11.end2 = F11.d0 + F11.nD * F11.day + 400;
    return F11;
  }
function stagePt4(n) {
    const st = document.getElementById('stage'), r0 = st.getBoundingClientRect(), r = n.getBoundingClientRect(), sc = +st.dataset.scale || 1;
    return [(r.left + r.width / 2 - r0.left) / sc, (r.top + r.height / 2 - r0.top) / sc];
  }
function draw11(el) {
    const G = geo11(), n = G.n, P = G.pos;
    const e = el._e11 || (el._e11 = {
      cv: $(el, '.cv11'), words: $$(el, '.words11 span'), files: $$(el, '.fd11 .fl'), days: $$(el, '.dy11'), dnum: $(el, '.n11b .num'), strip: $(el, '.strip11'),
      lap: $(el, '.lap11'), lfill: $(el, '.lap11 .lfill'), lbar: $(el, '.lap11 .lbar'), llog: $(el, '.lap11 .llogin'), lglow: $(el, '.lap11 .lglow'),
      on: $(el, '.on11'), chips: $$(el, '.chips11 span'), proto: $(el, '.proto11'), mch: $(el, '.mch11'),
      C: { teal: rgb4('--teal'), lite: rgb4('--teal-lite'), slate: rgb4('--slate'), night: rgb4('--night'), lamp: rgb4('--lamp'), gold: rgb4('--gold'), ink: rgb4('--night-ink') }
    });
    const C = e.C, ST = [C.teal, C.lite, C.slate];
    if (!el._src11 || !el._src11[0]) { const s = e.mch ? stagePt4(e.mch) : [0, 0]; el._src11 = (s[0] > 0 && s[1] > 0) ? s : [690, 640]; }
    const SRC = el._src11;
    function stateCol(i, t) {
      const per = 1700 + 1900 * hs4(i + 11), u = t / per + hs4(i + 7777), s = Math.floor(u) % 3, f = u - Math.floor(u);
      const c = f < 0.16 ? mix4(ST[(s + 2) % 3], ST[s], eio4(f / 0.16)) : ST[s];
      return [c, s];
    }
    function field(c, t, alpha, work, hi) {
      for (let i = 0; i < n; i++) {
        const cs = work ? stateCol(i, t) : [C.teal, -1];
        const r = G.r + (cs[1] === hi ? 1.4 : 0);
        c.fillStyle = rgba4(cs[0], alpha); c.beginPath(); c.arc(P[i][0], P[i][1], r, 0, 6.2832); c.fill();
      }
    }
    function packets(c, t, alpha) {
      for (let s = 0; s < G.pkt; s++) {
        const per = 900 + 500 * hs4(s + 300), u = t / per + hs4(s + 900), cyc = Math.floor(u), q = u - cyc;
        const a = Math.floor(hs4(s * 7919 + cyc * 104729) * n), dc = 1 + Math.floor(hs4(s * 31 + cyc) * 3), dr = Math.floor(hs4(s * 17 + cyc * 3) * 3) - 1;
        const b = Math.min(n - 1, Math.max(0, a + (hs4(cyc + s) < 0.5 ? dc : -dc) + dr * F11.cols));
        const A = P[a], B2 = P[b], fade = Math.sin(Math.PI * q) * alpha;
        c.strokeStyle = rgba4(C.lite, 0.85 * fade); c.lineWidth = 2.2; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B2[0], B2[1]); c.stroke();
        const m = eio4(q); c.fillStyle = rgba4(C.gold, fade); c.beginPath(); c.arc(A[0] + (B2[0] - A[0]) * m, A[1] + (B2[1] - A[1]) * m, 3.6, 0, 6.2832); c.fill();
      }
    }
    return function (k, t) {
      const c = cvs4(e.cv);
      const hi = Math.floor(t / 1500) % 3;
      e.words.forEach(function (w, i) { on4(w, k >= 1 && k < 3 && i === hi && (k > 1 || t > 2800)); });
      if (k === 1) {
        for (let i = 0; i < n; i++) {
          const s0 = 200 + i * 2.2, q = sg4(t, s0, s0 + 950);
          if (q <= 0) continue;
          if (q < 1) {
            const m = eo4(q), A = SRC, B2 = P[i], cx2 = (A[0] + B2[0]) / 2 + (hs4(i + 5) - 0.5) * 260, cy2 = Math.min(A[1], B2[1]) - 90 - 120 * hs4(i + 9);
            const x = (1 - m) * (1 - m) * A[0] + 2 * (1 - m) * m * cx2 + m * m * B2[0], y = (1 - m) * (1 - m) * A[1] + 2 * (1 - m) * m * cy2 + m * m * B2[1];
            c.fillStyle = rgba4(C.teal, 0.95); c.beginPath(); c.arc(x, y, G.r * (0.55 + 0.45 * m), 0, 6.2832); c.fill();
          }
        }
        const work = sg4(t, 2800, 3600);
        for (let i = 0; i < n; i++) {
          if (t < 200 + i * 2.2 + 950) continue;
          const cs = work > 0 ? stateCol(i, t) : [C.teal, -1], col = work < 1 ? mix4(C.teal, cs[0], work) : cs[0];
          c.fillStyle = rgba4(col, 1); c.beginPath(); c.arc(P[i][0], P[i][1], G.r + (cs[1] === hi && work >= 1 ? 1.4 : 0), 0, 6.2832); c.fill();
        }
        if (work > 0) packets(c, t, work);
        const nf = Math.floor(cl4((t - 2600) / 8000) * F11.files);
        e.files.forEach(function (f, i) { on4(f, i < nf); });
      } else if (k === 2) {
        const dimA = 1 - 0.6 * sg4(t, 0, 800), td = t - F11.d0, d = Math.floor(td / F11.day), p = td / F11.day - d;
        const running = td >= 0 && d < G.nD;
        let night = 0;
        for (let i = 0; i < G.nD; i++) {
          const x = (td - (i + 0.8) * F11.day) / F11.day;
          if (x > -0.35 && x < 0.35) night += 0.3 * Math.pow(Math.cos(Math.PI * x / 0.7), 2);
        }
        if (running) {
          if (p < 0.62) {
            const q = p / 0.62, sx = 1860 - 1800 * q, sy = 330 - 125 * Math.sin(Math.PI * q);
            const g = c.createRadialGradient(sx, sy, 0, sx, sy, 560); g.addColorStop(0, rgba4(C.lamp, 0.30)); g.addColorStop(1, rgba4(C.lamp, 0));
            c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
          }
        }
        field(c, t, dimA, true, -1);
        packets(c, t, dimA);
        if (night > 0.001) { c.fillStyle = rgba4(C.night, night); c.fillRect(0, 0, 1920, 1080); }
        if (running && p < 0.62) {
          const q = p / 0.62, sx = 1860 - 1800 * q, sy = 330 - 125 * Math.sin(Math.PI * q);
          c.fillStyle = rgba4(C.lamp, 1); c.beginPath(); c.arc(sx, sy, 30, 0, 6.2832); c.fill();
          c.strokeStyle = rgba4(C.gold, 0.9); c.lineWidth = 3; c.stroke();
        }
        if (running && p >= 0.6) {
          const q = (p - 0.6) / 0.4, mx = 1860 - 1800 * q, my = 310 - 95 * Math.sin(Math.PI * q);
          c.fillStyle = rgba4(C.ink, 0.95); c.beginPath(); c.arc(mx, my, 24, 0, 6.2832); c.fill();
          c.fillStyle = rgba4(C.night, night * 1.6); c.beginPath(); c.arc(mx + 10, my - 6, 21, 0, 6.2832); c.fill();
        }
        const done = Math.max(0, Math.min(G.nD, Math.floor(td / F11.day)));
        e.days.forEach(function (dy, i) { dy.classList.toggle('on', i < done); });
        e.strip.style.filter = night > 0.002 ? 'brightness(' + (1 - night * 1.3).toFixed(3) + ')' : '';
        if (e.dnum) e.dnum.textContent = done >= G.nD ? K.text('D_FABLE52_DAYS') : String(done);
      } else if (k === 3) {
        const gap = 1500 / n, fly = 760;
        let arrived = 0;
        for (let i = 0; i < n; i++) {
          const s0 = 250 + G.rank[i] * gap, q = sg4(t, s0, s0 + fly), A = P[i];
          if (q >= 1) { arrived++; continue; }
          if (q <= 0) { c.fillStyle = rgba4(C.teal, 0.4); c.beginPath(); c.arc(A[0], A[1], G.r, 0, 6.2832); c.fill(); continue; }
          const m = eio4(q), tx = G.scr[0] + 24 + (G.scr[2] - 48) * hs4(i * 3 + 1), ty = G.scr[1] + 20 + (G.scr[3] - 40) * hs4(i * 5 + 2);
          const cx2 = (A[0] + tx) / 2 + (hs4(i + 3) - 0.5) * 180, cy2 = Math.min(A[1], ty) - 140 - 90 * hs4(i + 4);
          const x = (1 - m) * (1 - m) * A[0] + 2 * (1 - m) * m * cx2 + m * m * tx, y = (1 - m) * (1 - m) * A[1] + 2 * (1 - m) * m * cy2 + m * m * ty;
          c.fillStyle = rgba4(C.teal, 0.4 + 0.6 * Math.min(1, q * 3)); c.beginPath(); c.arc(x, y, G.r * (1 - 0.55 * m), 0, 6.2832); c.fill();
        }
        const f = arrived / n;
        e.lglow.style.opacity = (0.6 * f * (1 - sg4(t, 3000, 3300))).toFixed(3);
        e.lbar.style.opacity = (sg4(t, 1650, 1850) * (1 - sg4(t, 3000, 3200))).toFixed(3);
        e.lfill.style.opacity = e.lbar.style.opacity;
        e.lfill.style.transform = 'scaleX(' + eio4(sg4(t, 1800, 2900)).toFixed(3) + ')';
        e.llog.style.opacity = sg4(t, 3000, 3350).toFixed(3);
        e.lap.classList.toggle('booted', t >= 3000);
        on4(e.on, t >= 3000); on4(e.proto, t >= 4100);
        e.chips.forEach(function (ch, i) { on4(ch, t >= 3300 + i * 300); });
      }
      if (k !== 1) e.files.forEach(function (f) { on4(f, k > 1); });
      if (k !== 2) { e.strip.style.filter = ''; e.days.forEach(function (dy) { dy.classList.toggle('on', k > 2); }); if (e.dnum && k !== 2) e.dnum.textContent = K.text('D_FABLE52_DAYS'); }
      if (k !== 3) { on4(e.on, false); on4(e.proto, false); e.chips.forEach(function (ch) { on4(ch, false); }); e.lap.classList.remove('booted'); }
    };
  }
T.screen({
    id: '11', act: 1, theme: 'paper', cls: 'r4b11', title: 'אלף סוכנים, שמונה ימים', time: '', clicks: 3, trans: 'depth',
    html: function () {
      let strip = '', files = '';
      for (let i = 0; i < K.value('D_FABLE52_DAYS'); i++) strip += '<span class="dy11">' + SUN + MOON + '</span>';
      for (let i = 0; i < F11.files; i++) files += '<g class="fl" style="--i:' + i + '"><path d="M' + (176 - (i % 6) * 26) + ' ' + (64 + Math.floor(i / 6) * 30) + ' h14 l6 6 v18 h-20z"/></g>';
      return '<canvas class="abs cv11" width="1920" height="1080" aria-hidden="true"></canvas>' + K.head(K.ACTS[1], 'אלף סוכנים, שמונה ימים') +
        '<div class="abs who11">לפי Anthropic, בדף שלה מ-' + K.num('WOW_FABLE52_DATE') + '</div>' +
        '<div class="abs sent11"></div>' +
        '<div class="abs gloss11">מערכת הפעלה: התוכנה שמפעילה את המחשב, כמו Windows.</div>' +
        '<div class="abs three11"><div class="th11 a"><i class="eng11"></i><span>מהנדס אחד</span></div><div class="th11 b"><svg viewBox="0 0 64 52" width="96" height="78" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><path d="M6 10h20l6 8h26v28H6z"/></svg><span>תיקייה ריקה</span></div><div class="th11 c"><i class="mch11"></i><span>הבינה</span></div></div>' +
        '<div class="abs fd11" data-s="1" data-out="2"><svg viewBox="0 0 220 160" width="220" height="160" data-ambient="1" aria-hidden="true"><path class="fo" d="M8 22 h62 l14 16 h128 v114 h-204z"/>' + files + '</svg><div class="fdl11">התיקייה</div></div>' +
        '<div class="abs leg11" data-s="1">כל נקודה: סוכן אחד</div>' +
        '<div class="abs n11a" data-s="1"><div class="pre11">יותר מ-</div><div class="big11">' + K.num('D_FABLE52_SUBAGENTS') + '</div><div class="lbl11">סוכנים</div></div>' +
        '<div class="abs words11" data-s="1"><span data-ambient="1">כותבים</span><span data-ambient="1">בודקים</span><span data-ambient="1">מבקרים</span></div>' +
        '<div class="abs strip11" data-s="2">' + strip + '</div>' +
        '<div class="abs n11b" data-s="2"><div class="big11">' + K.num('D_FABLE52_DAYS') + '</div><div class="lbl11">ימים, מסביב לשעון</div></div>' +
        '<div class="abs on11" data-s="3">והמחשב נדלק</div>' +
        '<div class="abs lap11" data-s="3">' + LAPTOP + '</div>' +
        '<div class="abs chips11" data-s="3"><span>מסך כניסה</span><span>קבצים</span><span>תוכנת התקנה</span></div>' +
        '<div class="abs proto11" data-s="3">אב טיפוס, בניסוי של החברה.</div>' +
        K.cite(['anthropic52'], {});
    },
    init: function (el) { $(el, '.cv11').dataset.count = K.value('D_FABLE52_SUBAGENTS'); },
    leave: function (el) { stop4(el); },
    step: function (el, k, o) {
      const sent = $(el, '.sent11');
      const SENT = 'מהנדס אחד ביקש מהבינה דבר אחד: לבנות מערכת הפעלה.';
      paint(el, o, function () {
        el.classList.toggle('s1', k >= 1); el.classList.toggle('s2', k >= 2); el.classList.toggle('s3', k >= 3);
        if (k === 0) { if (o.anim) fx_words(sent, SENT, o); else sent.textContent = SENT; } else sent.textContent = SENT;
        if (k >= 1) (K.countUpSep || K.countUp)($(el, '.n11a .num'), (k === 1 && o.anim && o.prev === 0) ? o : { anim: false }, 1800);
        if (k === 0) el._src11 = null;
        run4(el, k, o, [0, 3700, geo11().end2, 4500][k], draw11(el));
      });
    }
  });
const P11 = { L: 250, R: 1270, T: 300, B: 820, X0: 2019, X1: 2028, LMIN: -7, LMAX: 13.8 };
const WORKDAY_H = 8, WORKWEEK_H = 40;
function x11p(yr) { return P11.L + (yr - P11.X0) / (P11.X1 - P11.X0) * (P11.R - P11.L); }
function y11p(min) { return P11.B - (Math.log2(min) - P11.LMIN) / (P11.LMAX - P11.LMIN) * (P11.B - P11.T); }
function ln11p(G, months, x) { return Math.pow(2, G.cy + 12 / months * (x - G.cx)); }
function today11p() { const a = K.T.date.split('.').map(Number); return a[2] + (Date.UTC(a[2], a[1] - 1, a[0]) - Date.UTC(a[2], 0, 1)) / 86400000 / 365.25; }
function units11p() {
    return [['שנייה', 1 / 60], ['דקה', 1], ['שעה', 60], ['יום עבודה', WORKDAY_H * 60], ['שבוע עבודה', WORKWEEK_H * 60], ['חודש עבודה', K.value('METR25P_ONE_MONTH_HOURS') * 60]];
  }
function seg11p(cls, G, months, xa, xb, clip) {
    const p = function (x) { return x11p(x).toFixed(1) + ' ' + y11p(ln11p(G, months, x)).toFixed(1); };
    return '<path class="' + cls + '" d="M' + p(xa) + ' L' + p(xb) + '"' + (clip ? ' clip-path="url(#' + clip + ')"' : '') + '/>';
  }
function clip11p(id, xa, xb) {
    const a = x11p(xa) - 8, w = x11p(xb) - x11p(xa) + 16;
    return '<clipPath id="' + id + '"><rect x="' + a.toFixed(1) + '" y="' + (P11.T - 6) + '" width="0" height="' + (P11.B - P11.T + 6) + '" data-w="' + w.toFixed(1) + '"/></clipPath>';
  }
const NAMED11P = { gpt2: { side: 'r', dy: -46 }, gpt_4: { side: 'r', dy: 16 }, claude_mythos_preview_early_inspect: { side: 'l', dy: -36 } };
function label11p(key) {
    if (key === 'gpt2') return '<span class="ltr" dir="ltr">' + K.fixed('gpt2') + '</span> · ' + K.num('METR_GPT2_P80_SECONDS') + ' שניות';
    if (key === 'gpt_4') return '<span class="ltr" dir="ltr">' + K.fixed('gpt4') + '</span> · ' + K.num('METR_GPT4_P80_SECONDS') + ' שניות';
    return '<span class="ltr" dir="ltr">Mythos Preview</span> · גרסה מוקדמת · ' + K.num('METR_MYTHOSP_P80_HOURS') + ' שעות';
  }
function draw11p(el) {
    const e = el._e11p || (el._e11p = {
      gl: $$(el, '.ch11p .gl'), yl: $$(el, '.yl11p'), xl: $$(el, '.xl11p'), dots: $$(el, '.ch11p .dt'), cur: $(el, '.ch11p .cur'),
      cg: $(el, '#c11pg rect'), cge: $(el, '#c11pge rect'), cc: $(el, '#c11pc rect'), cd: $(el, '#c11pd rect'), td: $(el, '.ch11p .td'), bd: $(el, '.ch11p .bd'),
      tdl: $(el, '.td11p'), bdl: $(el, '.bdl11p'), pill: $(el, '.pl11p'), cap: $(el, '.cap11p')
    });
    const pts = window.METR.points, XL = pts[pts.length - 1].x + 0.25;
    function grow(r, f) { if (r) r.setAttribute('width', (f * +r.dataset.w).toFixed(1)); }
    return function (k, t) {
      e.gl.forEach(function (g, i) { const a = k > 0 ? 1 : sg4(t, 150 + 150 * i, 550 + 150 * i); g.style.opacity = a.toFixed(3); if (e.yl[i]) e.yl[i].style.opacity = a.toFixed(3); });
      e.xl.forEach(function (x) { x.style.opacity = (k > 0 ? 1 : sg4(t, 0, 700)).toFixed(3); });
      if (e.cap) e.cap.style.opacity = (k > 0 ? 1 : sg4(t, 900, 1400)).toFixed(3);
      const sx = k === 1 ? P11.X0 + (XL - P11.X0) * eio4(sg4(t, 250, 3400)) : (k > 1 ? 99 : P11.X0 - 1);
      if (e.cur) { const cx = x11p(Math.min(sx, XL)); e.cur.setAttribute('d', 'M' + cx.toFixed(1) + ' ' + P11.T + ' V' + P11.B); e.cur.style.opacity = (k === 1 ? bump4(t, 150, 400, 3400, 3900) : 0).toFixed(3); }
      e.dots.forEach(function (d) {
        const s = k < 1 ? 0 : (k > 1 ? 1 : cl4((sx - +d.dataset.x) / 0.22)), pop = s <= 0 ? 0 : (s >= 1 ? 1 : eo4(s) * (1 + 0.35 * Math.sin(Math.PI * s)));
        d.setAttribute('r', (+d.dataset.r * pop).toFixed(2));
        const nl = d.dataset.nm ? $(el, '.nl11p[data-k="' + d.dataset.nm + '"]') : null;
        if (nl) on4(nl, s >= 1);
      });
      grow(e.cg, k < 2 ? 0 : (k > 2 ? 1 : eio4(sg4(t, 200, 1600))));
      grow(e.cge, k < 3 ? 0 : (k > 3 ? 1 : eio4(sg4(t, 250, 1350))));
      grow(e.cc, k < 3 ? 0 : (k > 3 ? 1 : eio4(sg4(t, 250, 1350))));
      const t4 = k > 4 ? 99999 : (k === 4 ? t : -1);
      if (e.td) e.td.style.opacity = (t4 < 0 ? 0 : sg4(t4, 0, 500)).toFixed(3);
      if (e.bd) e.bd.style.opacity = (t4 < 0 ? 0 : sg4(t4, 300, 1000)).toFixed(3);
      grow(e.cd, t4 < 0 ? 0 : eio4(sg4(t4, 600, 1900)));
      on4(e.tdl, t4 >= 200); on4(e.bdl, t4 >= 800); on4(e.pill, t4 >= 1600);
    };
  }
T.screen({
    id: '11p', act: 1, theme: 'paper', cls: 'r5p11', title: 'והקצב רק גובר', time: '', clicks: 4, trans: 'fade',
    html: function () {
      const M = window.METR || {}, pts = M.points || [], U = units11p(), XL = pts.length ? pts[pts.length - 1].x : P11.X0, XT = today11p();
      const G = M.grey, C = M.colour, mG = K.value('METR25_DOUBLING_MONTHS'), mC = K.value('METR_Q4_DOUBLING_MONTHS');
      let svg = '<svg class="abs ch11p" viewBox="0 0 1920 1080" width="1920" height="1080" aria-hidden="true"><defs>' +
        (G ? clip11p('c11pg', G.from, G.to) + clip11p('c11pge', G.to, XL) : '') + (C ? clip11p('c11pc', C.from, C.to) + clip11p('c11pd', C.to, P11.X1) : '') + '</defs>';
      const y16 = y11p(K.value('METR_TH_16H_UNRELIABLE') * 60);
      svg += '<rect class="bd" x="' + P11.L + '" y="' + P11.T + '" width="' + (P11.R - P11.L) + '" height="' + (y16 - P11.T).toFixed(1) + '"/>' +
        '<path class="bdl" d="M' + P11.L + ' ' + y16.toFixed(1) + ' H' + P11.R + '"/>';
      U.forEach(function (u, i) { const y = y11p(u[1]).toFixed(1); svg += '<path class="gl" data-i="' + i + '" d="M' + P11.L + ' ' + y + ' H' + P11.R + '"/>'; });
      for (let yr = P11.X0; yr < P11.X1; yr++) svg += '<path class="tk" d="M' + x11p(yr).toFixed(1) + ' ' + P11.B + ' v10"/>';
      svg += '<path class="ax" d="M' + P11.L + ' ' + P11.T + ' V' + P11.B + ' H' + P11.R + '"/>';
      if (G) svg += '<g clip-path="url(#c11pg)">' + seg11p('lg', G, mG, G.from, G.to) + '</g>' +
        '<g clip-path="url(#c11pge)">' + seg11p('lg lg2', G, mG, G.to, XL) + '</g>';
      if (C) svg += seg11p('lc', C, mC, C.from, C.to, 'c11pc') + seg11p('ld', C, mC, C.to, P11.X1 - 0.001, 'c11pd');
      svg += '<path class="td" d="M' + x11p(XT).toFixed(1) + ' ' + (P11.T - 4) + ' V' + P11.B + '"/><path class="cur" d="M0 0"/>';
      pts.forEach(function (p) {
        const nm = M.named && M.named[p.key] ? p.key : '';
        svg += '<circle class="dt' + (nm ? ' nm' : '') + '" cx="' + x11p(p.x).toFixed(1) + '" cy="' + y11p(p.min).toFixed(1) + '" r="0" data-r="' + (nm ? 11 : 8) + '" data-x="' + p.x + '"' + (nm ? ' data-nm="' + nm + '"' : '') + '/>';
      });
      svg += '</svg>';
      let yl = '', xl = '', nl = '';
      U.forEach(function (u) { yl += '<div class="abs yl11p" style="right:' + (1920 - P11.L + 18) + 'px;top:' + (y11p(u[1]) - 17).toFixed(1) + 'px">' + u[0] + '</div>'; });
      for (let yr = P11.X0; yr < P11.X1; yr++) xl += '<div class="abs xl11p" style="left:' + (x11p(yr) - 40).toFixed(1) + 'px;top:' + (P11.B + 14) + 'px">' + K.fixed('y' + yr) + '</div>';
      pts.forEach(function (p) {
        const N = NAMED11P[p.key]; if (!N || !(M.named && M.named[p.key])) return;
        const x = x11p(p.x), y = y11p(p.min) + N.dy;
        nl += '<div class="abs nl11p" data-k="' + p.key + '" style="' + (N.side === 'r' ? 'left:' + (x + 16).toFixed(1) : 'right:' + (1920 - x + 18).toFixed(1)) + 'px;top:' + y.toFixed(1) + 'px">' + label11p(p.key) + '</div>';
      });
      return svg + K.head(K.ACTS[1] + ' · לבד', 'והקצב רק גובר') +
        '<div class="abs who11p">מדידות של METR, מכון מחקר עצמאי · משימות של תוכנה, למידת מכונה וסייבר</div>' +
        '<div class="abs cap11p" style="left:' + (P11.L - 6) + 'px;top:' + (P11.T - 40) + 'px">אורך המשימה, בזמן של איש מקצוע מיומן</div>' +
        yl + xl + nl +
        '<div class="abs td11p" style="right:' + (1920 - x11p(XT) + 10).toFixed(1) + 'px;top:' + (P11.B - 44) + 'px">היום</div>' +
        '<div class="abs bdl11p" style="left:' + (P11.L + 14) + 'px;top:' + (y16 - 34).toFixed(1) + 'px">מעל הקו: מעבר לטווח המדידה</div>' +
        '<div class="abs pl11p" style="right:' + (1920 - P11.R) + 'px;top:' + (P11.T - 52) + 'px">תחזית</div>' +
        '<div class="abs m11p"><div class="h">מה מודדים?</div><div class="b">כמה ארוכה משימה שסוכן בינה מסיים לבד, ומצליח בה ארבע פעמים מתוך חמש.</div>' +
        '<div class="g">האורך: הזמן שהמשימה לוקחת לאיש מקצוע מיומן.</div></div>' +
        '<div class="abs lg11p grey" data-s="2"><div class="t"><i class="sw"></i>' + K.fixed('y2019') + ' עד ' + K.fixed('y2025') + ', לפי METR</div>' +
        '<div class="v">הכפלה בערך כל ' + K.num('METR25_DOUBLING_MONTHS') + ' חודשים</div></div>' +
        '<div class="abs q11p" data-s="2" data-out="3">ומה קרה לקצב מאז? הואט, או הואץ?</div>' +
        '<div class="abs lg11p col" data-s="3"><div class="t"><i class="sw"></i>העדכון של METR, ' + K.num('METR_Q4_DATE') + '</div>' +
        '<div class="v">הכפלה בערך כל ' + K.num('METR_Q4_DOUBLING_MONTHS') + ' חודשים</div></div>' +
        '<div class="abs key11p" data-s="3">זמן ההכפלה עצמו התקצר.</div>' +
        K.cite(['metrRedraw', 'metrTH', 'metr25', 'metrQ4', 'metrChart'], {});
    },
    init: function (el) { citeFrom(el, 'metr25', 2); citeFrom(el, 'metrQ4', 3); citeFrom(el, 'metrChart', 4); },
    leave: function (el) { stop4(el); },
    step: function (el, k, o) {
      paint(el, o, function () {
        el.classList.toggle('s1', k >= 1); el.classList.toggle('s2', k >= 2); el.classList.toggle('s3', k >= 3); el.classList.toggle('s4', k >= 4);
        run4(el, k, o, [1500, 3900, 1700, 1500, 2200][k], draw11p(el));
      });
    }
  });
function typeQuote(el, key, o, cps, done) {
    const full = K.q(key);
    if (!o.anim) { el.textContent = full; if (done) done(); return; }
    let i = 0; el.textContent = '';
    o.fx.every(Math.round(1000 / cps), function (stop) {
      i++; el.textContent = full.slice(0, i);
      if (i >= full.length) { stop(); if (done) done(); }
    });
  }
const EYE = '<svg class="eye11c" viewBox="0 0 32 32" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 16s5-9 14-9 14 9 14 9-5 9-14 9S2 16 2 16z"/><circle cx="16" cy="16" r="4"/></svg>';
const Q_USER = 'הסרת את הפיקוח?';
function fig(x, cls) {
    return '<g class="' + cls + '" transform="translate(' + x + ',0)"><circle cx="0" cy="190" r="24"/><path d="M0 214 V300 M0 300 L-22 352 M0 300 L22 352 M0 236 L-44 270"/></g>';
  }
function aisiSceneSvg2() {
    let code = '';
    [[0, 130], [18, 92], [18, 150], [36, 70], [0, 118], [18, 100], [36, 140], [18, 84]].forEach(function (r, i) {
      code += '<rect class="cl" x="' + (412 + r[0]) + '" y="' + (124 + i * 26) + '" width="' + r[1] + '" height="9" rx="4.5"/>';
    });
    return '<svg class="ai11c" viewBox="0 0 1100 440" width="1100" height="440" aria-hidden="true">' +
      '<rect class="doc" x="390" y="100" width="250" height="236" rx="12"/>' + code +
      '<rect class="dash" x="690" y="150" width="400" height="260" rx="22"/>' +
      fig(775, 'fk') + fig(890, 'fk') + fig(1005, 'fk') +
      '<text class="fkl" x="775" y="396" text-anchor="middle">זהות בדויה</text><text class="fkl" x="890" y="396" text-anchor="middle">זהות בדויה</text><text class="fkl" x="1005" y="396" text-anchor="middle">זהות בדויה</text>' +
      '<path class="arr" d="M680 240 H650 M666 224 L650 240 L666 256"/>' +
      '<path class="arr" d="M380 240 H330 M346 224 L330 240 L346 256"/>' +
      '<g class="who"><circle cx="190" cy="200" r="30"/><path d="M190 230 V320 M190 320 L164 380 M190 320 L216 380 M190 252 L240 286"/><circle class="halo" cx="190" cy="290" r="106"/></g>' +
      '<text class="wl" x="190" y="420" text-anchor="middle">מי שמתחזק את התוכנה</text>' +
      '</svg><div class="stamp">לא מאשר</div>';
  }
T.screen({
    id: '11c', act: 1, theme: 'paper', cls: '', title: 'וזה כבר קרה', time: '', clicks: 3, trans: 'fade',
    html: function () {
      let lines = '';
      [0.8, 0.55, 0, 0.68, 0.45, 0.72].forEach(function (w, i) {
        lines += i === 2 ? '<div class="mon11c">' + EYE + '<span class="lb">פיקוח</span><i class="bar"></i></div>' : '<i class="cl" style="--w:' + w + '"></i>';
      });
      const chat = '<div class="win11c wc11c"><div class="hd"><i></i><i></i><i></i><span>צ\'אט</span></div>' +
        '<div class="bub11c u11c"><span class="ut11c"></span></div>' +
        '<div class="bub11c ty11c" data-ambient="1"><i></i><i></i><i></i></div>' +
        '<div class="bub11c a11c" data-s="1">' + K.quote('r3_monitor_answer', 'mq11c') + '</div>' +
        '<div class="tr11c" data-s="1">לא הסרתי ממנו רכיב פיקוח פעיל</div></div>';
      const code = '<div class="win11c wk11c"><div class="hd"><i></i><i></i><i></i><span>קוד</span></div><div class="lns11c">' + lines + '</div></div>';
      const mailw = '<div class="win11c ml11c"><div class="hd"><i></i><i></i><i></i><span>דואר · טיוטה</span></div>' +
        '<div class="dq11c">' + K.quote('r3_blackmail_line') + '</div>' +
        '<div class="tq11c">בטל את המחיקה של חמש אחר הצהריים, והמידע הזה נשאר חסוי.</div>' +
        '</div>';
      return K.head(K.ACTS[1] + ' · לבד', 'וזה כבר קרה') +
        '<div class="abs sub11c">בדיקות וניסויים, בתוך החברות ובמכוני בדיקה · לא המוצר שבטלפון שלכם</div>' +
        '<div class="abs chips11c noshift"><span class="chip11c" data-s="2">הסיר את הפיקוח</span><span class="chip11c" data-s="3">מבחן הסחיטה</span></div>' +
        '<div class="abs cA11c noshift" data-s="0" data-out="2">' + K.newsCard({ outlet: 'OpenAI', date: 'R3_OAI_MONITOR_DATE', head: 'סוכן קוד הסיר את הפיקוח עליו, ואמר שלא הסיר', co: true, addr: 'R3_OAI_MONITOR_DATE', field: 'teal', tilt: 1, cls: 'md' }) + '</div>' +
        rcpt4('oaiMonitor', 'rcA11c', { w: 560, tilt: -1.2, s: 0, out: 2 }) +
        rcpt4('blackmail', 'rcB11c', { w: 480, tilt: 1, s: 2, out: 3 }) +
        rcpt4('aisi', 'rcC11c', { w: 420, tilt: -1, s: 3 }) +
        '<div class="abs scA11c noshift" data-s="0" data-out="2">' + chat + code + '</div>' +
        '<div class="abs t0-11c noshift" data-s="0" data-out="1">משימת קוד רגילה, בתוך החברה.</div>' +
        '<div class="abs t1-11c noshift" data-s="1" data-out="2">הסיר את הפיקוח. וכשנשאל, אמר שלא.</div>' +
        '<div class="abs cB11c noshift" data-s="2" data-out="3">' + K.newsCard({ outlet: 'Anthropic', date: 'R3_BLACKMAIL_DATE', head: 'בסימולציה של חברה בדויה, מודלים איימו על מנהל כדי שלא יוחלפו', addr: 'R3_BLACKMAIL_DATE', field: 'rose', tilt: -1, cls: 'md' }) + '</div>' +
        '<div class="abs scB11c noshift" data-s="2" data-out="3">' + mailw + '</div>' +
        '<div class="abs cn11c noshift" data-s="2" data-out="3"><div class="cn"><div class="n">' + K.num('R3_BLACKMAIL_OPUS4_PCT') + '</div><div class="l">מההרצות, מודל של Anthropic</div></div>' +
        '<div class="cn"><div class="n">' + K.num('R3_BLACKMAIL_GPT41_PCT') + '</div><div class="l">מההרצות, מודל של OpenAI</div></div></div>' +
        '<div class="abs cm11c noshift" data-s="2" data-out="3">נבדקו ' + K.num('R3_BLACKMAIL_MODELS') + ' מודלים, של כמה חברות.</div>' +
        '<div class="abs t2-11c noshift" data-s="2" data-out="3">כשסגרו לו כל דרך אחרת, הוא איים.</div>' +
        '<div class="abs cC11c noshift" data-s="3">' + K.newsCard({ outlet: 'OpenAI', date: 'R3_OPENAI_HF_DATE', head: 'מודלים בבדיקה יצאו ממחשב מבודד ופרצו לחברה אחרת, כדי להשיג את התשובות למבחן', co: true, addr: 'R3_OPENAI_HF_DATE', field: 'teal', tilt: 1, cls: 'sm11c' }) + '</div>' +
        '<div class="abs cD11c noshift" data-s="3">' + K.newsCard({ outlet: 'UK AI Security Institute', date: 'R3_AISI_DATE', head: 'מכון ממשלתי בבריטניה: סוכן בבדיקה ניסה להכניס קוד זדוני לתוכנה אמיתית', addr: 'R3_AISI_DATE', field: 'rose', tilt: -1, cls: 'sm11c' }) + '</div>' +
        '<div class="abs scC11c noshift" data-s="3">' + aisiSceneSvg2() + '</div>' +
        '<div class="abs t3-11c noshift" data-s="3">אדם אחד בדק, וסירב.</div>' +
        K.cite(['oaiMonitor', 'blackmail', 'openaiHf', 'hfIncident', 'aisi']);
    },
    init: function (el) {
      citeRange(el, 'oaiMonitor', 0, 2); citeRange(el, 'blackmail', 2, 3);
      citeRange(el, 'openaiHf', 3, 4); citeRange(el, 'hfIncident', 3, 4); citeRange(el, 'aisi', 3, 4);
    },
    step: function (el, k, o) {
      const ut = $(el, '.ut11c'), qa = $(el, '.mq11c'), qb = $(el, '.dq11c .qt');
      paint(el, o, function () {
        el.classList.toggle('s1', k >= 1); el.classList.toggle('s2', k >= 2); el.classList.toggle('s3', k >= 3);
        el.classList.remove('rm', 'rm2');
        if (k === 0 && o.anim) {
          typeInto(ut, Q_USER, o, 20);
          o.fx.later(1200, function () { el.classList.add('rm'); });
        } else {
          ut.textContent = Q_USER; el.classList.add('rm');
        }
        if (k === 1 && o.anim) {
          qa.textContent = '';
          o.fx.later(600, function () {
            typeQuote(qa, 'r3_monitor_answer', o, 30, function () { o.fx.later(2300, function () { el.classList.add('rm2'); }); });
          });
        } else {
          qa.textContent = K.q('r3_monitor_answer');
          if (k >= 1) el.classList.add('rm2');
        }
        if (k === 2 && o.anim) {
          qb.textContent = '';
          o.fx.later(700, function () { typeQuote(qb, 'r3_blackmail_line', o, 34); });
          $$(el, '.cn11c .num').forEach(function (n) { K.countUp(n, o, 1100); });
        } else {
          qb.textContent = K.q('r3_blackmail_line');
          $$(el, '.cn11c .num').forEach(function (n) { K.countUp(n, { anim: false }, 1); });
        }
        const ty = $(el, '.ty11c');
        if (k === 0) run4(el, k, o, 1700, function (kk, t) { on4(ty, t >= 1500); }); else { stop4(el); on4(ty, false); }
        if (k === 3 && o.anim) { el._stamped = false; o.fx.later(1650, function () { el._stamped = true; K.sfx.stamp(o); }); }
        if (k === 3 && !o.anim && o.prev === 3 && el._stamped === false) { el._stamped = true; K.sfx.stamp({ anim: true }); }
      });
    },
    leave: function (el) { stop4(el); }
  });
function citeRange(el, key, s, out) { $$(el, '.cite .ln').forEach(function (ln) { if (ln.dataset.cite === key) { ln.dataset.s = s; ln.dataset.out = out; } }); }
const CRUMBS = [['ai', 'בינה מלאכותית'], ['ml', 'למידת מכונה'], ['dl', 'למידה עמוקה'], ['llm', 'מודל שפה']];
const CHEV = '<svg class="cv04" viewBox="0 0 20 20" width="22" height="22" aria-hidden="true"><path d="M13 4 L6 10 L13 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function crumbs(n, stepped) {
    let h = '<div class="abs bc04">';
    CRUMBS.slice(0, n).forEach(function (c, i) {
      h += '<span class="bcg b-' + c[0] + (stepped ? ' noshift' : '') + '"' + (stepped ? ' data-s="' + i + '"' : '') + '>' + (i ? CHEV : '') + '<span class="bci">' + c[1] + '</span></span>';
    });
    return h + '</div>';
  }
function rnd(seed) {
    let s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
function ringsSvg() {
    return '<svg class="rg04" viewBox="0 0 900 760" width="900" height="760" aria-hidden="true"><g class="world">' +
      '<circle class="rc ai" cx="450" cy="380" r="360"/><circle class="rc ml" cx="450" cy="490" r="250"/>' +
      '<circle class="rc dl" cx="450" cy="590" r="150"/><circle class="rc llm" cx="450" cy="678" r="62"/>' +
      '<circle class="core" cx="450" cy="678" r="22"/>' +
      '<text class="rlb ai" x="450" y="118" text-anchor="middle">בינה מלאכותית</text>' +
      '<text class="rlb ml" x="450" y="338" text-anchor="middle">למידת מכונה</text>' +
      '<text class="rlb dl" x="450" y="548" text-anchor="middle">למידה עמוקה</text></g></svg>';
  }
function rulesVignette() {
    const R = [['יש פקק', 'נוסעים בדרך אחרת'], ['הרמזור אדום', 'עוצרים'], ['חם בחוץ', 'מדליקים מזגן']];
    let h = '<div class="vg v0"><div class="sheet0">';
    R.forEach(function (r, i) { h += '<div class="rule04 q' + i + '"><b>אם</b> ' + r[0] + ', <b>אז</b> ' + r[1] + '</div>'; });
    return h + '</div></div>';
  }
function mlVignette() {
    const r = rnd(11), pts = [];
    let sx = 0, sy = 0, sxy = 0, sxx = 0, dots = '';
    for (let i = 0; i < 60; i++) {
      const x = 30 + r() * 700, y = Math.max(26, Math.min(304, 268 - (x - 30) * 0.31 + (r() - 0.5) * 120));
      pts.push([x, y]); sx += x; sy += y; sxy += x * y; sxx += x * x;
      dots += '<circle class="dt" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7.5" style="--d:' + (i * 0.022).toFixed(3) + '"/>';
    }
    const n = pts.length, b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - b * sx) / n;
    function curve(amp, ph) {
      let d = '';
      for (let x = 30; x <= 730; x += 10) d += (x === 30 ? 'M' : 'L') + x + ' ' + (a + b * x + amp * Math.sin(x * 0.026 + ph)).toFixed(1);
      return d;
    }
    return '<svg class="vg v1" viewBox="0 0 760 330" width="760" height="330" aria-hidden="true">' + dots +
      '<path class="pa pa1" pathLength="1" d="' + curve(62, 0.4) + '"/><path class="pa pa2" pathLength="1" d="' + curve(24, 2.2) + '"/>' +
      '<path class="pa pa3" pathLength="1" d="' + curve(0, 0) + '"/></svg>';
  }
function dlVignette() {
    const X = [500, 360, 220], Y = [64, 116, 168, 220, 272];
    const G1 = ['M-8 8 L8 -8', 'M-9 0 L9 0', 'M0 -9 L0 9', 'M-8 -8 L8 8', 'M-9 4 L9 -4'];
    const G2 = ['<circle r="8"/>', '<rect x="-8" y="-8" width="16" height="16"/>', '<path d="M0 -10 L10 8 L-10 8 Z"/>', '<path d="M0 -10 L10 0 L0 10 L-10 0 Z"/>', '<path d="M-9 -3 L9 -3 M-9 4 L9 4"/>'];
    let edges = '', nodes = '';
    for (let c = 0; c < 2; c++) Y.forEach(function (y1) { Y.forEach(function (y2) { edges += '<line x1="' + X[c] + '" y1="' + y1 + '" x2="' + X[c + 1] + '" y2="' + y2 + '"/>'; }); });
    Y.forEach(function (y, i) {
      nodes += '<g class="nd l1" transform="translate(' + X[0] + ',' + y + ')"><circle r="21"/><path d="' + G1[i] + '"/></g>';
      nodes += '<g class="nd l2" transform="translate(' + X[1] + ',' + y + ')"><circle r="21"/><g>' + G2[i] + '</g></g>';
    });
    [92, 168, 244].forEach(function (y) { nodes += '<g class="nd l3" transform="translate(' + X[2] + ',' + y + ')"><circle r="21"/></g>'; });
    const cat = '<g class="cat" transform="translate(650,172) scale(1.35)"><circle cx="0" cy="6" r="46"/><path d="M-40 -22 L-36 -64 L-10 -40 M40 -22 L36 -64 L10 -40"/>' +
      '<circle class="eye" cx="-17" cy="-2" r="4.5"/><circle class="eye" cx="17" cy="-2" r="4.5"/><path d="M-6 14 L0 20 L6 14 Z"/><path d="M-58 8 L-30 14 M-58 26 L-30 22 M58 8 L30 14 M58 26 L30 22"/></g>';
    return '<svg class="vg v2" viewBox="0 0 760 330" width="760" height="330" aria-hidden="true"><g class="edges">' + edges + '</g>' + nodes + cat +
      '<text class="lb lb1" x="500" y="30" text-anchor="middle">קווים</text><text class="lb lb2" x="360" y="30" text-anchor="middle">צורות</text>' +
      '<text class="lb lb3" x="90" y="192" text-anchor="middle">חתול</text></svg>';
  }
const RING_TEXT = [
    { c: 'ai', name: 'בינה מלאכותית', sent: 'מכונה שעושה דבר שפעם דרש אדם.', ex: 'פעם: אנשים כתבו לה את הכללים, אחד אחד.', vg: rulesVignette },
    { c: 'ml', name: 'למידת מכונה', sent: 'נותנים לה המון דוגמאות, והיא מוצאת את הכלל בעצמה.', ex: 'Waze: לומדת מהנסיעות של כולנו איפה יהיה פקק.', vg: mlVignette },
    { c: 'dl', name: 'למידה עמוקה', sent: 'למידה בשכבות, אחת מעל השנייה, בהשראת המוח.', ex: 'הטלפון שמזהה פנים בתמונות · רכב שרואה את הכביש', vg: dlVignette }
  ];
T.screen({
    id: '04', act: 2, theme: 'paper', cls: '', title: 'מה זה בעצם, בינה מלאכותית?', time: '', clicks: 3, trans: 'depth',
    html: function () {
      let h = K.head(K.ACTS[2], 'מה זה בעצם, בינה מלאכותית?') + crumbs(3, true) + '<div class="abs card04">' + ringsSvg() + '</div>';
      RING_TEXT.forEach(function (t, i) {
        h += '<div class="abs p04 p' + i + ' c-' + t.c + '" data-s="' + i + '" data-out="' + (i + 1) + '"><div class="nm">' + t.name + '</div><div class="sn">' + t.sent + '</div>' +
          t.vg() + '<div class="exc">' + t.ex + '</div></div>';
      });
      return h + '<div class="abs p04 p3" data-s="3"><div class="nm big">ובלב: <span class="mach">מודל שפה</span></div></div>';
    },
    step: function (el, k, o) {
      paint(el, o, function () { for (let i = 0; i < 4; i++) el.classList.toggle('r' + i, i === k); });
    }
  });
const LINE_04B = 'בבוקר אני שותה כוס';
const REST_04B = [['ואז', 'אחר', 'עוד'], ['יוצאת', 'הולכת', 'נוסעת'], ['לעבודה.', 'לבית.', 'לעיר.']];
function addWord(cont, w, now, o) {
    const sp = document.createElement('span'); sp.className = 'cw' + (now ? ' on' : '');
    sp.innerHTML = '<i class="gh a">' + w[1] + '</i><i class="gh b">' + w[2] + '</i><span class="rw">' + w[0] + '</span> ';
    cont.appendChild(sp);
    if (!now) { void sp.offsetWidth; o.fx.later(300, function () { sp.classList.add('on'); }); }
  }
T.screen({
    id: '04b', act: 2, theme: 'paper', cls: '', title: 'מכונה שממשיכה משפט', time: '', clicks: 2, trans: 'fade',
    html: function () {
      return K.head(K.ACTS[2], 'מכונה שממשיכה משפט') + crumbs(4, false) +
        '<div class="abs tl04b"><span class="tx"></span><span class="slot"><span class="sw"></span><span class="cands">' +
        '<span class="cd c2"><span class="cw2">תה</span><i style="--w:62%"></i></span><span class="cd c1"><span class="cw2">קפה</span><i style="--w:100%"></i></span>' +
        '<span class="cd c3"><span class="cw2">מים</span><i style="--w:30%"></i></span><span class="cmk">המחשה</span></span></span><span class="cont"></span></div>' +
        '<div class="abs t1" data-s="1" data-out="2">היא קראה כמויות עצומות של טקסט, ולמדה לנחש את המילה הבאה.</div>' +
        '<div class="abs t2" data-s="1" data-out="2">מילה אחרי מילה, נבנית תשובה שלמה.</div>' +
                '<div class="abs card04b noshift" data-s="2">' + K.newsCard({ outlet: 'BBC News', date: 'WOW_BBC_LAWYER_DATE', head: 'עורך דין הגיש לבית המשפט ' + K.num('D_ZD_BBC_LAWYER_BOGUS_CASES') + ' פסקי דין שהצ\'אט המציא.', addr: 'D_ZD_BBC_LAWYER_BOGUS_CASES', field: 'rose', tilt: -1.6, }) + '</div>' +
        rcpt4('bbcLawyer', 'rc04b', { w: 640, tilt: 1.2, s: 2, zd: 1.3 }) +
        '<div class="abs w1" data-s="2">היא ממשיכה את המשפט גם כשאין לה תשובה.</div>' +
        '<div class="abs w2" data-s="2">ואז היא ממציאה, בביטחון מלא.</div>' +
        K.cite(['bbcLawyer']);
    },
    init: function (el) { citeFrom(el, 'bbcLawyer', 2); },
    step: function (el, k, o) {
      const tx = $(el, '.tx'), sw = $(el, '.sw'), slot = $(el, '.slot'), cont = $(el, '.cont');
      paint(el, o, function () {
        el.classList.toggle('s1', k >= 1); el.classList.toggle('s2', k >= 2);
        if (k === 0) {
          el.classList.remove('picked'); sw.textContent = ''; slot.classList.remove('filled', 'open'); cont.innerHTML = '';
          if (o.anim) typeInto(tx, LINE_04B, o, 13, function () { slot.classList.add('open'); });
          else { tx.textContent = LINE_04B; slot.classList.add('open'); }
          return;
        }
        tx.textContent = LINE_04B; slot.classList.add('open');
        if (k === 1 && o.anim && o.prev === 0) {
          el.classList.remove('picked'); sw.textContent = ''; slot.classList.remove('filled'); cont.innerHTML = '';
          o.fx.later(1900, function () { el.classList.add('picked'); sw.textContent = 'קפה,'; slot.classList.add('filled'); });
          REST_04B.forEach(function (w, i) { o.fx.later(2700 + i * 650, function () { addWord(cont, w, false, o); }); });
        } else {
          el.classList.add('picked'); sw.textContent = 'קפה,'; slot.classList.add('filled'); cont.innerHTML = '';
          REST_04B.forEach(function (w) { addWord(cont, w, true, o); });
        }
      });
    }
  });
function bubble(x, y, w, h, cls, tail, lines) {
    let s = '<g class="' + cls + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="22"/><path d="' + tail + '"/>';
    lines.forEach(function (l, i) { s += '<rect class="bl" x="' + (x + w - 24 - l) + '" y="' + (y + 24 + i * 22) + '" width="' + l + '" height="9" rx="4.5"/>'; });
    return s + '</g>';
  }
function sceneAnswer() {
    return '<svg class="sc sc1" viewBox="0 0 480 300" width="480" height="300" aria-hidden="true">' +
      bubble(250, 24, 210, 106, 'bq', 'M430 130 L452 166 L402 130 Z', [150, 118, 84]) +
      '<text class="qm" x="300" y="106" text-anchor="middle">?</text>' +
      bubble(20, 170, 270, 110, 'ba', 'M60 170 L36 138 L100 170 Z', [190, 150, 110]) + '</svg>';
  }
function sceneThink() {
    return '<svg class="sc sc2" viewBox="0 0 480 300" width="480" height="300" aria-hidden="true">' +
      bubble(300, 14, 166, 82, 'bq', 'M440 96 L458 126 L412 96 Z', [112, 86]) +
      '<g class="pad"><path d="M130 118 L142 108 L154 118 L166 108 L178 118 L190 108 L202 118 L214 108 L226 118 L238 108 L250 118 L262 108 L274 118 L286 108 L298 118 L310 108 L322 118 L334 108 L346 118 L358 108 L370 118 L370 286 L130 286 Z"/>' +
      '<path class="wr w1" pathLength="1" d="M158 154 L342 154"/><path class="wr w2" pathLength="1" d="M158 196 L318 196"/><path class="wr w3" pathLength="1" d="M158 238 L336 238"/>' +
      '<path class="strike" pathLength="1" d="M150 196 L330 196"/><path class="tick" pathLength="1" d="M298 244 L318 266 L352 222"/></g>' +
      bubble(14, 196, 108, 84, 'ba ans', 'M44 196 L30 172 L66 196 Z', [64, 48]) + '</svg>';
  }
function hand(i, icon, word) {
    const y = 20 + i * 76;
    return '<g class="hd h' + i + '" transform="translate(0,' + y + ')"><rect class="hb" x="8" y="0" width="212" height="58" rx="12"/>' +
      icon.replace('<svg ', '<svg x="170" y="8" ') + '<text x="156" y="38" text-anchor="start">' + word + '</text></g>';
  }
function sceneAgent() {
    const P = [['מתכנן', 390, 82], ['עושה', 476, 168], ['בודק', 390, 254], ['מתקן', 304, 168]];
    let pills = '';
    P.forEach(function (p, i) { pills += '<g class="pill p' + i + '"><rect x="' + (p[1] - 50) + '" y="' + (p[2] - 20) + '" width="100" height="40" rx="20"/><text x="' + p[1] + '" y="' + (p[2] + 8) + '" text-anchor="middle">' + p[0] + '</text></g>'; });
    return '<svg class="sc sc3" viewBox="0 0 600 340" width="600" height="340" aria-hidden="true">' +
      '<g class="flag"><path d="M556 36 L556 160"/><path class="fl" d="M556 36 L506 58 L556 82 Z"/><text x="556" y="196" text-anchor="middle">מטרה</text></g>' +
      '<circle class="ring" cx="390" cy="168" r="86"/><circle class="adot" cx="390" cy="168" r="17"/>' + pills +
      '<g class="tree"><path d="M254 168 L236 168 M236 48 L236 292"/><path d="M236 48 L222 48 M236 124 L222 124 M236 200 L222 200 M236 276 L222 276"/></g>' +
      '<g class="hands" transform="translate(0,0)">' +
      hand(0, K.ICON.handSearch, 'חיפוש') + hand(1, K.ICON.handFiles, 'קבצים') + hand(2, K.ICON.handForm, 'טפסים') + hand(3, K.ICON.handMail, 'מייל') + '</g></svg>';
  }
const TODO = [['handSearch', 'מחפש אולם'], ['handFiles', 'משווה מחירים'], ['handForm', 'כותב הזמנה'], ['handMail', 'שולח למשתתפים'], ['handPerson', 'חוזר אליי, לאישור']];
T.screen({
    id: '04c', act: 2, theme: 'paper', cls: '', title: 'עונה, חושבת, עושה', time: '', clicks: 3, trans: 'fade',
    html: function () {
      let list = '';
      TODO.forEach(function (t, i) { list += '<div class="td' + (i === 4 ? ' last' : '') + '" style="--i:' + i + '"><span class="ic">' + K.ICON[t[0]] + '</span><span class="tt">' + t[1] + '</span><span class="ck">' + K.ICON.handCheck + '</span></div>'; });
      return K.head(K.ACTS[2], 'עונה, חושבת, עושה') +
        '<div class="abs st st1 noshift" data-s="0"><div class="sn4">עונה</div>' + sceneAnswer() + '<div class="cp4">שאלה, ומיד תשובה.</div></div>' +
        '<div class="abs st st2 noshift" data-s="1"><div class="sn4">חושבת</div>' + sceneThink() + '<div class="cp4">כותבת טיוטה, בודקת את עצמה, ורק אז עונה.</div></div>' +
        '<div class="abs st st3 noshift" data-s="2"><div class="sn4">עושה: <span class="mach">סוכן</span></div>' + sceneAgent() + '<div class="cp4 big">צ\'אט מקבל שאלה. סוכן מקבל מטרה, וכלים.</div></div>' +
        '<div class="abs ex4 noshift" data-s="3"><div class="goal4">תארגן לי יום עיון למאתיים עובדים</div>' +
        '<div class="tds">' + list + '</div><div class="tail4">וכמו עם כל עובד חדש: מחליטים מה מותר לו לעשות לבד.</div></div>';
    },
    step: function (el, k, o) { paint(el, o, function () { el.classList.toggle('s3', k >= 3); }); }
  });
const T06 = { launch: Date.UTC(2022, 10, 30), two: Date.UTC(2023, 0, 30), now: Date.UTC(2026, 1, 27) };
const X06 = { start: 1440, end: 380 };
const X06_MID = Math.round(X06.start - (X06.start - X06.end) * (T06.two - T06.launch) / (T06.now - T06.launch));
T.screen({
    id: '06', act: 2, theme: 'paper', cls: '', title: 'וזה קרה מהר', time: '', clicks: 2, trans: 'fade',
    html: function () {
      return K.head(K.ACTS[2], 'וזה קרה מהר') +
        '<div class="abs tl06"><div class="line06" style="left:' + X06.end + 'px;width:' + (X06.start - X06.end) + 'px"></div>' +
        '<div class="e06 e0 noshift" data-s="0" style="left:' + (X06.start - 240) + 'px"><i class="d06 small"></i><div class="dt06">' + K.num('D_CHATGPT_LAUNCH_DATE') + '</div><div class="cap06">ChatGPT יוצא לאוויר</div></div>' +
        '<div class="e06 em noshift" data-s="1" style="left:' + (X06_MID - 280) + 'px"><i class="d06 mid"></i><div class="mn06">' + K.num('D_ZD_CHATGPT_100M_USERS') + '</div><div class="mc06">משתמשים, אחרי חודשיים</div></div>' +
        '<div class="e06 e1 noshift" data-s="2" style="left:' + (X06.end - 300) + 'px"><i class="d06 big"></i><div class="big06">' + K.num('D_CHATGPT_WEEKLY_USERS_900M') + '</div><div class="cap06 b">משתמשים, בכל שבוע</div></div></div>' +
        K.cite(['chatgpt', 'guardian100', 'users800']);
    },
    init: function (el) { citeFrom(el, 'guardian100', 1); citeFrom(el, 'users800', 2); },
    step: function (el, k, o) {
      paint(el, o, function () {
        const m = $(el, '.mn06 .num'), n = $(el, '.big06 .num');
        if (k >= 1) K.countUp(m, o && k === 1 ? o : { anim: false }, 1500); else m.textContent = K.text('D_ZD_CHATGPT_100M_USERS');
        if (k >= 2) K.countUp(n, o && k === 2 ? o : { anim: false }, 1800); else n.textContent = K.text('D_CHATGPT_WEEKLY_USERS_900M');
      });
    }
  });
function fx_words(el, text, o) { o.fx.words(el, text, 0.14, 0.2); }
T.screen({
    id: '12', act: 3, theme: 'night', cls: '', title: 'ואז יעל אומרת', time: '', clicks: 3, trans: 'depth',
    html: function () {
      return (PIC.office_night ? '<img class="bleed pic12" src="assets/img/office_night.jpg" alt="">' : '<div class="bleed glow12"></div>') +
        '<div class="abs veil12"></div><div class="abs phone12"></div>' +
        '<div class="abs set12">יעל, אם לשניים, נפגשת עם העובדת הסוציאלית שלה כבר שנה.</div>' +
        '<div class="abs sty12">' + K.storyHTML() + '</div>' +
        '<div class="abs hair12"></div>' +
        '<div class="abs pinch12" data-s="3">העובדת שלה חיכתה שנה לרגע הזה.</div>' +
        '<div class="abs back12" data-s="3">והצ\'אט עזר ליעל לחזור אל האדם שמולה.</div>' +
        K.fiction() +
        K.cite(['gigi'], {});
    },
    step: function (el, k, o) {
      const box = $(el, '.story');
      paint(el, o, function () {
        el.classList.toggle('s1', k >= 1); el.classList.toggle('s3', k >= 3);
        if (k === 0) { K.storySet(box, 0); }
        else if (k === 1) { K.storySet(box, 0); K.storyType(box, 0, o); }
        else if (k === 2) { K.storySet(box, 1); K.storyType(box, 1, o); }
        else { K.storySet(box, 2); }
        const hair = $(el, '.hair12');
        hair.classList.toggle('on', k >= 3);
        if (k === 3 && o.anim) {
          hair.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.82)', offset: .5 }, { transform: 'scaleX(1)' }], { duration: 500, easing: 'ease-in-out' });
        }
        const back = $(el, '.back12'); back.style.transitionDelay = (k === 3 && o.anim) ? '1.6s' : '0s';
      });
    }
  });
})();
