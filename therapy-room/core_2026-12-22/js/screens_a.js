
(function () {
'use strict';
const T = window.TALK, K = window.K;
const $ = function (el, s) { return el.querySelector(s); };
const $$ = function (el, s) { return Array.prototype.slice.call(el.querySelectorAll(s)); };
const LEVELS = {};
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
const N = function (id, part) { return K.num(id, part); };
function figure(x, y, arms) {
    return '<g class="man" transform="translate(' + x + ',' + y + ')"><circle cx="0" cy="-92" r="19"/><path d="M0 -70 L0 -2 M0 -2 L-18 70 M0 -2 L18 70 M0 -56 L' + arms + '"/></g>';
  }
const SONG = null;
if (SONG) LEVELS.song_team = SONG;
[].forEach(function (id) {
    const d = T.all().filter(function (x) { return x.id === id; })[0], s = d.step;
    d.step = function (el, k, o) { paint(el, o, function () { s(el, k, o); }); };
  });
function rcpt4(key, pos, o) {
    const f = (typeof K.receiptZoom === 'function') ? K.receiptZoom : K.receipt;
    const h = (typeof f === 'function') ? f(key, o || {}) : '';
    return h ? '<div class="abs rcw4 ' + pos + '">' + h + '</div>' : '';
  }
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
})();
