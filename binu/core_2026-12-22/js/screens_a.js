
(function () {
'use strict';
const T = window.TALK, K = window.K;
const $ = function (el, s) { return el.querySelector(s); };
const $$ = function (el, s) { return Array.prototype.slice.call(el.querySelectorAll(s)); };
const LEVELS = {};
const R7 = {"r7_10c_d":{"dur":5.56,"env":[26,77,80,72,80,68,43,89,65,23,15,80,77,64,61,60,94,89,67,65,53,58,70,81,86,55,14,2,2,3,20,25,48,43,49,61,68,63,60,54,35,29,27,73,54,21,8,40,66,78,75,73,87,64,52,40,83,88,89,55,38,16,2,2,4,5,5,4,3,1,2,30,35,51,69,61,8,53,61,33,5,2,2,2,1,50,63,49,54,38,77,82,86,80,94,100,20,21,8,83,92,94,79,78,36,33,54,16,47,24,11],"mark_t":[1.06,2.02,2.56,3.98,4.76]},"r7_10a_a1":{"dur":3.3,"env":[4,3,4,3,3,2,1,47,71,84,78,75,49,31,75,78,38,34,72,100,43,5,21,67,38,45,40,54,6,5,5,4,3,19,28,59,49,46,63,50,45,43,57,5,89,69,47,22,67,38,23,63,59,79,73,82,36,31,66,68,56,61,38,31,17,2]},"r7_10a_a2":{"dur":2.8,"env":[42,69,50,61,58,77,75,84,76,79,65,50,37,8,2,2,16,71,58,54,56,63,56,74,57,54,61,42,36,31,26,62,75,60,26,81,27,53,100,99,98,89,78,78,50,74,65,36,46,42,33,22,7,2,2]},"r7_10a_a3":{"dur":4.51,"env":[13,32,40,41,48,69,81,66,66,57,58,73,55,9,39,35,3,21,47,23,2,12,73,84,93,96,90,100,89,90,76,30,2,2,7,3,3,22,43,4,17,44,70,62,55,57,41,40,47,33,37,81,80,88,79,77,80,79,72,67,68,61,59,32,5,4,5,35,21,27,22,59,58,28,29,30,22,9,51,75,45,4,21,33,27,17,14,16,9,4]},"r7_10a_a4":{"dur":2.11,"env":[52,88,28,40,94,72,29,24,3,2,2,4,2,64,51,21,94,89,57,48,84,72,70,87,61,64,86,60,46,37,15,5,8,60,77,55,61,91,100,90,50,22]},"r7_10a_a5":{"dur":2.44,"env":[5,30,52,48,27,26,61,55,64,51,32,49,27,31,28,32,46,51,57,42,25,3,2,2,2,20,72,75,31,39,36,53,58,80,77,92,90,49,63,100,69,58,79,49,42,19,6,4]}};
const R7LEAD =  {"10a.1":3625,"10c.0":4500} ;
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
        '<audio data-clip="nlm_invitation_he"></audio>' + K.cite(['nlm'], {});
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
    { o: 'METR', d: 'WOW_METR_DATE', a: 'WOW_METR_DATE', f: 'teal', t: -1.2, h: 'המשימות שסוכנים מסיימים לבד מתארכות:  ' + N('WOW_METR_DOUBLING_MONTHS') + ' חודשים (משימות תוכנה, מדידה מאז).' },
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
['10a', '10c'].forEach(function (id) {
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
const RM4 = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function tok4(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
function rgb4(name) {
    const v = tok4(name), m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(v);
    if (m) return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
    const r = /(\d+)\D+(\d+)\D+(\d+)/.exec(v); return r ? [+r[1], +r[2], +r[3]] : [0, 0, 0];
  }
function rgba4(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (+a).toFixed(3) + ')'; }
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
function rcpt4(key, pos, o) {
    const f = (typeof K.receiptZoom === 'function') ? K.receiptZoom : K.receipt;
    const h = (typeof f === 'function') ? f(key, o || {}) : '';
    return h ? '<div class="abs rcw4 ' + pos + '">' + h + '</div>' : '';
  }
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
function bubble(x, y, w, h, cls, tail, lines) {
    let s = '<g class="' + cls + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="22"/><path d="' + tail + '"/>';
    lines.forEach(function (l, i) { s += '<rect class="bl" x="' + (x + w - 24 - l) + '" y="' + (y + 24 + i * 22) + '" width="' + l + '" height="9" rx="4.5"/>'; });
    return s + '</g>';
  }
})();
