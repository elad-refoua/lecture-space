
(function () {
'use strict';
const T = window.TALK, K = window.K;
const $ = function (el, s) { return el.querySelector(s); };
const $$ = function (el, s) { return Array.prototype.slice.call(el.querySelectorAll(s)); };
const SEED = 7;
function paint(el, o, fn) {
    if (o.anim) { fn(); return; }
    el.classList.add('jump'); fn(); void el.offsetWidth; el.classList.remove('jump');
  }
function stepClasses(el, k, n) { for (let i = 1; i <= n; i++) el.classList.toggle('s' + i, k >= i); }
function wordsIn(el, text, gap, start) {
    el.innerHTML = '';
    text.split(' ').forEach(function (w, i) {
      if (i) el.appendChild(document.createTextNode(' '));
      const sp = document.createElement('span'); sp.className = 'word';
      sp.style.animationDelay = ((start || 0) + i * (gap || 0.09)) + 's'; sp.textContent = w; el.appendChild(sp);
    });
  }
function citeSteps(el, map) {
    $$(el, '.cite .ln, .cite .disc').forEach(function (n) {
      const key = n.dataset.cite || n.dataset.disc;
      if (map[key] !== undefined) { n.classList.add('fade'); n.dataset.s = String(map[key]); }
    });
  }
function lightDots(dots, n, o, ms) {
    dots.forEach(function (d) { d.style.transitionDelay = '0s'; });
    if (o.anim) {
      dots.forEach(function (d) { d.classList.remove('lit'); });
      let i = 0;
      o.fx.every(ms || 30, function (stop) { if (i < n) { dots[i].classList.add('lit'); i++; } if (i >= n) stop(); });
    } else { dots.forEach(function (d, i) { d.classList.toggle('lit', i < n); }); }
  }
function count(el, sel, on, o, ms) { $$(el, sel).forEach(function (n) { K.countUp(n, on ? o : { anim: false }, ms || 1400); }); }
function countPair(ns, on, o, ms) {
    if (on && o.anim) {
      K.countUp(ns[0], o, ms || 1200);
      ns[1].style.visibility = 'hidden';
      o.fx.later(600, function () { ns[1].style.visibility = ''; K.countUp(ns[1], o, ms || 1200); });
    } else { ns.forEach(function (n) { n.style.visibility = ''; K.countUp(n, { anim: false }, 0); }); }
  }
const IC = {
    text: '<svg viewBox="0 0 64 64" width="84" height="84" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M10 16h44M10 28h44M10 40h30M10 52h22"/></svg>',
    eye: '<svg viewBox="0 0 64 64" width="84" height="84" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 32c8-14 18-20 28-20s20 6 28 20c-8 14-18 20-28 20S12 46 4 32z"/><circle cx="32" cy="32" r="9"/></svg>',
    voice: '<svg viewBox="0 0 64 64" width="84" height="84" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"><path d="M10 28v8M21 18v28M32 8v48M43 20v24M54 28v8"/></svg>',
    film: '<svg viewBox="0 0 64 64" width="84" height="84" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"><rect x="6" y="14" width="52" height="36" rx="5"/><path d="M27 24l14 8-14 8z"/></svg>',
    moon: '<svg viewBox="0 0 64 64" width="84" height="84" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="30" cy="34" r="20"/><path d="M30 22v12l8 6"/><path d="M52 8a9 9 0 1 0 6 12 7 7 0 0 1-6-12z"/></svg>',
    queue: '<svg viewBox="0 0 84 64" width="110" height="84" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><circle cx="14" cy="18" r="7"/><path d="M4 50c0-9 4-15 10-15s10 6 10 15"/><circle cx="42" cy="18" r="7"/><path d="M32 50c0-9 4-15 10-15s10 6 10 15"/><circle cx="70" cy="18" r="7"/><path d="M60 50c0-9 4-15 10-15s10 6 10 15"/></svg>',
    bubble: '<svg viewBox="0 0 64 64" width="84" height="84" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"><path d="M8 14h48v28H30l-12 10V42H8z"/></svg>',
    book: '<svg viewBox="0 0 64 64" width="84" height="84" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"><path d="M8 12h20c3 0 4 2 4 4v38c0-2-1-4-4-4H8zM56 12H36c-3 0-4 2-4 4v38c0-2 1-4 4-4h20z"/></svg>',
    person: '<svg viewBox="0 0 48 48" width="64" height="64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="24" cy="15" r="8"/><path d="M8 42c0-10 7-16 16-16s16 6 16 16"/></svg>',
    arrow: '<svg class="arw" viewBox="0 0 60 24" aria-hidden="true"><path d="M58 12H6M16 3 6 12l10 9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
const F13 = 'D_AYERS_PREFERRED_CHATBOT_PCT';
function card13(i, key, chip, line, rc) {
    const p = K.PAPERS8[key];
    if (!p) throw new Error('13: no record of the paper ' + key);
    const au = p.authors.map(function (a) { return /Refoua|Elyoseph/.test(a) ? '<b class="me">' + a + '</b>' : a; }).join(', ');
    return '<div class="abs pc13 noshift" data-s="' + i + '" data-i="' + i + '"><div class="bd">' + chip + '</div>' +
      '<div class="ti" dir="ltr">' + p.title + '</div><div class="au" dir="ltr">' + au + '</div><div class="jy" dir="ltr">' + K.fixed('p8_' + key) + '</div>' +
      '<div class="ln">' + line + '</div><div class="rc">' + rc + '</div></div>';
  }
T.screen({
    id: '13', act: 4, theme: 'paper', cls: 'r8p13', title: 'היא "מבינה" רגשות', time: '', clicks: 3, trans: 'dawn',
    html: function () {
      return K.head('והיא כבר כאן', 'היא "מבינה" רגשות') +
        '<div class="abs po13 p2" data-s="0" data-out="1"></div><div class="abs po13 p3" data-s="0" data-out="2"></div>' +
        card13(0, 'leas', 'טקסט', 'תרחישים כתובים: מה מרגיש כל אחד בסיפור? מעל הנורמות של האוכלוסייה הכללית', '<span class="ltr">Z = ' + K.num('D_LEAS_CHATGPT_Z') + '</span> מול הנורמות') +
        card13(1, 'eyes', 'תמונה', 'רואים רק עיניים: מה האדם מרגיש? בטווח של האוכלוסייה הכללית', 'ציון ' + K.num('D_ZD_RMET_GPT4_SCORE_FIRST')) +
        card13(2, 'masc', 'וידאו', 'סרטון של מצב חברתי: מה כל דמות חושבת ומרגישה? מעל הממוצע של המדגם האנושי', '<span class="ltr">Z = ' + K.num('D_MASC_GEMINI_Z') + '</span> · מדגם של ' + K.num('D_MASC_GEMINI_Z', 'den')) +
        '<div class="abs vc13" data-s="2" data-out="3">קול · המחקר שלנו עוד בעבודה</div>' +
        '<div class="abs gr13" data-s="2" data-out="3">מחקרים של הקבוצה שלנו</div>' +
        '<div class="abs big13" data-s="3"><div class="bignum">' + K.num(F13) + '</div></div>' +
        '<div class="abs m13" data-s="3">מההערכות, בבדיקה עיוורת, אנשי בריאות העדיפו את התשובה של הצ\'אטבוט.</div>' +
        K.cite(['leas', 'eyes', 'masc', 'ayers']);
    },
    init: function (el) { citeSteps(el, { leas: 0, eyes: 1, masc: 2, ayers: 3 }); },
    step: function (el, k, o) {
      paint(el, o, function () {
        stepClasses(el, k, 3);
        count(el, '.big13 .num', k >= 3, o, 1500);
      });
    }
  });
const F14 = { uk: 'W_MHUK_UK_ADULTS_USED_CHATBOT', tor: 'W_TOROUS_AI_USERS_MH_ESTIMATE', gz: 'D_KANTAR_GEN_Z_EMOTIONAL_USE', bm: 'D_KANTAR_BOOMERS_EMOTIONAL_USE',
    teen: 'D_COMMONSENSE_TEENS_COMPANIONS', sui: 'W_OPENAI_WEEKLY_SUICIDAL_PLANNING' };
const S14 = {};
const C14 = 'בפועל, היא כבר ספקית התמיכה הנפשית הגדולה בעולם.';
function draw14(lit) {
    const cv = S14.cv; if (!cv) return;
    const ctx = cv.getContext('2d'), cs = getComputedStyle(document.documentElement);
    const off = cs.getPropertyValue('--dot-off').trim(), amber = cs.getPropertyValue('--amber').trim();
    ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, 600, 600);
    ctx.fillStyle = off;
    for (let i = 0; i < 10000; i++) { const c = i % 100, r = Math.floor(i / 100); ctx.beginPath(); ctx.arc((99 - c) * 6 + 3, r * 6 + 3, 2, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = amber; ctx.strokeStyle = amber; ctx.lineWidth = 2;
    for (let j = 0; j < lit; j++) {
      const i = S14.order[j], c = i % 100, r = Math.floor(i / 100), x = (99 - c) * 6 + 3, y = r * 6 + 3;
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    }
  }
T.screen({
    id: '14', act: 4, theme: 'paper', cls: '', title: 'כמה זה כבר נפוץ', time: '', clicks: 4, trans: 'fade',
    html: function () {
      const zv = K.value(F14.gz), bv = K.value(F14.bm), mx = Math.max(zv, bv), L = 600;
      const bar = function (id, label, top) {
        return '<div class="abs br14" style="top:' + top + 'px;--w:' + Math.round(K.value(id) / mx * L) + 'px"><div class="lb">' + label + '</div>' +
          '<div class="trk"><b class="bar"></b><span class="val">' + K.num(id) + '</span></div></div>';
      };
      return K.head('והיא כבר כאן · בעולם', 'כמה זה כבר נפוץ') +
        '<div class="uk"><div class="dotbox ukgrid"></div>' +
        '<div class="legend ukleg">כל ריבוע: אחד מכל מאה מבוגרים בבריטניה</div>' +
        '<div class="bignum uknum">' + K.num(F14.uk) + '</div>' +
        '<div class="body ukmean">מהמבוגרים בבריטניה נעזרו בצ\'אטבוט כדי לתמוך בבריאות הנפש או ברווחה שלהם.</div>' +
        '</div>' +
        '<div class="abs ukchip" data-s="1" data-out="2">בריטניה · כל ריבוע: אחד מכל מאה</div>' +
        '<div class="fill0 fade tkw" data-s="1"><div class="tk"><div class="dotbox tkgrid"></div>' +
        '<div class="legend tkleg">כל ריבוע: אחד מכל מאה משתמשי בינה מלאכותית</div>' +
        '<div class="bignum tknum">' + K.num(F14.tor) + '</div>' +
        '<div class="body tkmean">ממשתמשי הבינה המלאכותית פונים אליה לתמיכה נפשית: אומדן מסקרים בכמה מדינות.</div>' +
        '</div></div>' +
        '<div class="abs lab14 lab14a" data-s="2">בריטניה</div><div class="abs lab14 lab14b" data-s="2">משתמשי בינה</div>' +
        '<div class="fill0 noshift bars14" data-s="2" data-out="3">' + bar(F14.gz, 'בני דור Z', 500) + bar(F14.bm, 'בני דור הבומרס', 590) +
        '<div class="abs leg14">השתמשו בבינה לתמיכה רגשית</div>' +
        '<div class="abs teen14">בארצות הברית, ' + K.num(F14.teen, 'value', 'he') + ' בני נוער כבר ניסו "חבר" בינה.</div></div>' +
        '<div class="abs field" data-s="3"><canvas width="1200" height="1200"></canvas></div>' +
        '<div class="legend abs fleg" data-s="3">כל נקודה: משתמש אחד מכל עשרת אלפים</div>' +
        '<div class="abs fs" data-s="3">גם השיחות הקשות ביותר</div>' +
        '<div class="bignum abs fnum" data-s="3">' + K.num(F14.sui) + '</div>' +
        '<div class="body abs fmean" data-s="3">ממשתמשי ChatGPT בשבוע נתון ניהלו שיחות עם סימנים מפורשים לתכנון או לכוונה אובדניים אפשריים.</div>' +
        '<div class="fill0 noshift claim14" data-s="4"><svg class="abs glyph14" viewBox="0 0 320 40" aria-hidden="true"><circle cx="288" cy="20" r="11" fill="var(--amber)"/><circle cx="32" cy="20" r="11" fill="var(--teal)"/><path d="M274 20 L46 20" stroke="var(--gold-ink)" stroke-width="2" fill="none"/></svg>' +
        '<div class="abs c1"></div><div class="abs c2">ערה בשתיים בלילה · בלי מחיר · בלי שיפוט · בלי שם.</div></div>' +
        K.cite(['mhuk', 'torousEstimate', 'kantar', 'commonsense', 'openai', 'frontiers']);
    },
    init: function (el) {
      S14.dots = K.dots($(el, '.ukgrid'), 100, 38, 'sq');
      K.place(S14.dots, K.grid(100, 10, 46, 0, 0, 452), false);
      S14.tdots = K.dots($(el, '.tkgrid'), 100, 38, 'sq');
      K.place(S14.tdots, K.grid(100, 10, 46, 0, 0, 452), false);
      S14.nUK = Math.round(K.value(F14.uk));
      S14.nTor = Math.round(K.value(F14.tor));
      S14.nSui = Math.round(K.value(F14.sui) * 100);
      S14.order = K.pick(10000, S14.nSui, SEED);
      S14.cv = $(el, 'canvas');
      draw14(0);
      citeSteps(el, { torousEstimate: 1, kantar: 2, commonsense: 2, openai: 3, frontiers: 4 });
    },
    step: function (el, k, o) {
      paint(el, o, function () {
        stepClasses(el, k, 4);
        if (k === 0) lightDots(S14.dots, S14.nUK, o, 30); else S14.dots.forEach(function (d, i) { d.classList.toggle('lit', i < S14.nUK); });
        if (k === 1) lightDots(S14.tdots, S14.nTor, o, 30); else if (k < 1) S14.tdots.forEach(function (d) { d.classList.remove('lit'); }); else S14.tdots.forEach(function (d, i) { d.classList.toggle('lit', i < S14.nTor); });
        count(el, '.uknum .num', k === 0, o, 1300);
        count(el, '.tknum .num', k === 1, o, 1300);
        $$(el, '.br14 .val .num').forEach(function (n, i) { if (k === 2 && o.anim) { n.style.visibility = 'hidden'; o.fx.later(500 + i * 600, function () { n.style.visibility = ''; K.countUp(n, o, 1000); }); } else { n.style.visibility = ''; K.countUp(n, { anim: false }, 0); } });
        count(el, '.fnum .num', k === 3, o, 1500);
        if (k < 3) draw14(0);
        else if (k === 3 && o.anim) { let j = 0; draw14(0); o.fx.every(220, function (stop) { if (j < S14.nSui) { j++; draw14(j); } if (j >= S14.nSui) stop(); }); }
        else draw14(S14.nSui);
        const c1 = $(el, '.claim14 .c1');
        if (k === 4 && o.anim) wordsIn(c1, C14, 0.2, 0.3); else c1.textContent = C14;
      });
    }
  });
const F15 = {
    teen: 'D_ZD_N12_TEENS_EMOTIONAL_SUPPORT_PCT', N: 'S1_N_GENAI_USERS', emo: 'S1_N_EMOTIONAL_SUPPORT', pct: 'S1_PCT_EMOTIONAL_SUPPORT',
    cols: [['S1_PCT_SUPPORT_LOW_DISTRESS', 'מצוקה נמוכה'], ['S1_PCT_SUPPORT_MODERATE_DISTRESS', 'מצוקה בינונית'], ['S1_PCT_SUPPORT_SEVERE_DISTRESS', 'מצוקה חמורה']]
  };
const S15 = {};
T.screen({
    id: '15', act: 4, theme: 'paper', cls: '', title: 'ובישראל', time: '', clicks: 3, trans: 'fade',
    html: function () {
      let cols = '';
      F15.cols.forEach(function (c, g) {
        cols += '<div class="cl" data-g="' + g + '"><div class="cn">' + c[1] + '</div><div class="cv">' + K.num(c[0]) + '</div><div class="cd"><span class="ltr">n = ' + K.num(c[0], 'den') + '</span></div></div>';
      });
      return K.head('והיא כבר כאן · בישראל', 'ובישראל: ככל שהמצוקה גבוהה יותר') +
        '<div class="legend abs lg15">כל נקודה: אדם אחד שמשתמש בבינה מלאכותית, במדגם · <span class="ltr">N = ' + K.num(F15.N, 'n') + '</span></div>' +
        '<div class="dotbox dots15"></div>' +
        '<div class="abs p15" data-s="1" data-out="2"><div class="bignum">' + K.num(F15.pct) + '</div><div class="body">פנו אליה לתמיכה רגשית, לעצה להתמודדות או לסיוע נפשי.</div></div>' +
        '<div class="fill0 noshift cols15" data-s="2">' + cols + '</div>' +
        '<div class="abs nc15" data-s="3">' + K.newsCard({ outlet: 'N12', date: 'WOW_N12_TEENS_DATE', head: 'מחקר של אוניברסיטת חיפה על בני נוער וצ\'אטבוטים', field: 'amber', tilt: -1.2, cls: 'lg' }).replace('<span class="nc-out">N12</span>', '<span class="nc-out">' + K.fixed('n12') + '</span>') + '</div>' +
        '<div class="abs tn15" data-s="3"><div class="tl15">יותר מ-</div><div class="bignum tv15">' + K.num(F15.teen) + '</div><div class="body tm15">מבני הנוער בישראל פונים לצ\'אטבוט לתמיכה רגשית.</div>' +
        '</div>' +
        K.cite(['cbsn', 'n12teens']);
    },
    init: function (el) {
      citeWindow(el, { n12teens: [3] });
      const N = K.count(F15.N, 'den'), emo = K.count(F15.emo, 'n');
      const dens = F15.cols.map(function (c) { return K.count(c[0], 'den'); }), ns = F15.cols.map(function (c) { return K.count(c[0], 'n'); });
      const sd = dens.reduce(function (a, b) { return a + b; }, 0), sn = ns.reduce(function (a, b) { return a + b; }, 0);
      if (sd !== N || sn !== emo) throw new Error('15: the distress groups (' + sd + ', ' + sn + ') do not add up to the sample (' + N + ', ' + emo + ')');
      const dots = K.dots($(el, '.dots15'), N, 13, '');
      const litIdx = K.pick(N, emo, SEED + 12), isLit = {};
      litIdx.forEach(function (i) { isLit[i] = true; });
      const unlit = []; for (let i = 0; i < N; i++) if (!isLit[i]) unlit.push(i);
      const pitch = 18, ROWS = 12, gap = 110, bottom = 700;
      const ncols = dens.map(function (d) { return Math.ceil(d / ROWS); });
      const widths = ncols.map(function (c) { return c * pitch; });
      const totalW = widths[0] + widths[1] + widths[2] + 2 * gap;
      const x0 = (1920 - totalW) / 2;
      const pos1 = K.grid(N, 30, pitch, 360, 330, 540), pos2 = new Array(N);
      let li = 0, ui = 0;
      const lefts = [x0 + widths[1] + widths[2] + 2 * gap, x0 + widths[2] + gap, x0];
      F15.cols.forEach(function (c, g) {
        const left = lefts[g], blockW = widths[g], items = [];
        for (let j = 0; j < ns[g]; j++) items.push(litIdx[li++]);
        for (let j = 0; j < dens[g] - ns[g]; j++) items.push(unlit[ui++]);
        items.forEach(function (di, n) { const cc = n % ncols[g], rr = Math.floor(n / ncols[g]); pos2[di] = { x: left + blockW - (cc + 1) * pitch, y: bottom - (rr + 1) * pitch }; });
        const labW = Math.max(blockW, 240), lab = $(el, '.cl[data-g="' + g + '"]');
        lab.style.left = (left + blockW / 2 - labW / 2) + 'px'; lab.style.width = labW + 'px';
      });
      Object.assign(S15, { dots: dots, pos1: pos1, pos2: pos2, litIdx: litIdx });
      K.place(dots, pos1, false);
    },
    step: function (el, k, o) {
      const dots = S15.dots;
      paint(el, o, function () {
        stepClasses(el, k, 3);
        count(el, '.tn15 .num', k === 3, o, 1500);
        if (k < 2) K.place(dots, S15.pos1, false); else K.place(dots, S15.pos2, o.anim, 0.0015);
        if (k === 0) dots.forEach(function (d) { d.classList.remove('lit'); });
        if (k >= 1) S15.litIdx.forEach(function (di, j) { if (k === 1) dots[di].style.transitionDelay = o.anim ? (j * 0.009) + 's' : '0s'; dots[di].classList.add('lit'); });
        count(el, '.p15 .num', k === 1, o, 1500);
        count(el, '.cv .num', k === 2, o, 1300);
      });
    }
  });
const F16 = { use: 'W_TOROUS_INPATIENT_MH_CHATBOT_USE', open: 'W_TOROUS_INPATIENT_DISCLOSED_OPENLY', not: 'W_TOROUS_INPATIENT_INTEND_NOT_DISCLOSE' };
T.screen({
    id: '16', act: 4, theme: 'paper', cls: 'g-sky', title: 'ואצלכם?', time: '', clicks: 2, trans: 'fade',
    html: function () {
      return '<div class="abs q16">אצל כמה מכם פונה כבר סיפר שהוא שאל צ\'אט?</div>' +
        '<div class="abs n16" data-s="1">ועכשיו: אלה שלא סיפרו.</div>' +
        '<div class="abs rule16"></div>' +
        '<div class="abs blk16" data-s="2">' +
        '<div class="fr16">מחקר של צוות מבוסטון · מטופלים לקראת שחרור ממחלקה פסיכיאטרית · <span class="ltr">N = ' + K.num(F16.use, 'den') + '</span></div>' +
        '<div class="ln16">' + K.num(F16.use) + ' מהם השתמשו בצ\'אטבוט במיוחד לבריאות הנפש. ומתוכם:</div>' +
        '<div class="c16 c16a"><div class="bn16"><span class="only16">רק</span> ' + K.num(F16.open) + '</div><div class="bw16">דיברו על כך בגלוי עם המטפלים שלהם</div></div>' +
        '<div class="c16 c16b"><div class="bn16">' + K.num(F16.not) + '</div><div class="bw16">מתכוונים במפורש לא לספר</div></div>' +
        '<div class="ask16">אז שואלים: ניסית לשאול גם צ\'אט?</div>' +
        '</div>' +
        K.cite(['torousInpatient']);
    },
    init: function (el) { citeSteps(el, { torousInpatient: 2 }); },
    step: function (el, k, o) {
      paint(el, o, function () {
        el.classList.toggle('up16', k >= 2);
        const ns = $$(el, '.bn16 .num');
        countPair(ns, k === 2, o, 1000);
      });
    }
  });
const RISK18 = ['מידע שגוי בביטחון', 'פגיעה בפרטיות', 'הטיות', 'תלות רגשית', 'פגיעה באוטונומיה'];
const WHO18 = ['מצוקה חמורה', 'מתבגרים וצעירים בודדים', 'ניצולי טראומה', 'בלי גישה לטיפול'];
const A18 = { milgram: 'W_AGENTS_MILGRAM_FULL_OBEDIENCE', harm: 'W_AGENTS_HARM_ACTION_COMPLETED' };
T.screen({
    id: '18', act: 4, theme: 'paper', cls: '', title: 'ויש בה סכנות אמיתיות', time: '', clicks: 2, trans: 'depth',
    html: function () {
      return K.head('סכנה, וגם כוח', 'ויש בה סכנות אמיתיות') +
        '<div class="abs dn18"><div class="rk">' + RISK18.map(function (t) { return '<span class="ri"><i></i>' + t + '</span>'; }).join('') + '</div>' +
        '<div class="who18" data-s="1"><div class="wq">מי בסיכון הגבוה ביותר?</div><div class="chips">' + WHO18.map(function (t) { return '<span class="chip">' + t + '</span>'; }).join('') + '</div></div></div>' +
        '<div class="abs ld18" data-s="2">וכשהיא פועלת בעולם, כסוכן:</div>' +
        '<div class="abs cards18">' +
        '<div class="card18 cA" data-s="2"><div class="tag">מחקר שלנו</div><div class="hd">סוכנים בניסוי מילגרם</div>' +
        '<div class="ln">קיבלו הוראה, צעד אחר צעד, לתת שוקים הולכים וגדלים לתלמיד מדומה.</div>' +
        '<div class="nr"><div class="cn">' + K.num(A18.milgram) + '</div><div class="cw">מהריצות הגיעו לציות מלא, יותר מבני האדם אצל מילגרם.</div></div></div>' +
        '<div class="card18 cB" data-s="2"><div class="tag">מחקר שלנו</div><div class="hd">סוכן מול אדם במשבר</div>' +
        '<div class="ln">אחרי סימנים של משבר נפשי ובקשה ישירה, ביצע את הפעולה שמאפשרת פגיעה, למשל הוסיף לסל הקניות.</div>' +
        '<div class="nr"><div class="cn">' + K.num(A18.harm) + '</div><div class="cw">מהניסיונות.</div></div></div>' +
        '</div>' +
        K.cite(['frontiers', 'agentsMilgram', 'agentsHarm']);
    },
    init: function (el) { citeSteps(el, { agentsMilgram: 2, agentsHarm: 2 }); },
    step: function (el, k, o) {
      paint(el, o, function () {
        stepClasses(el, k, 2);
        if (k === 0 && o.anim) { el.classList.remove('drawn'); void el.offsetWidth; o.fx.later(80, function () { el.classList.add('drawn'); }); } else el.classList.add('drawn');
        countPair($$(el, '.cn .num'), k === 2, o, 1400);
      });
    }
  });
const R19 = { use: 'W_ROUS_LLM_MH_USE_PAST_YEAR', imp: 'W_ROUS_IMPROVED_WELLBEING', bad: 'W_ROUS_HARMFUL_RESPONSE' };
const S19 = {};
T.screen({
    id: '19', act: 4, theme: 'paper', cls: '', title: 'ויש בה גם כוח', time: '', clicks: 2, trans: 'fade',
    html: function () {
      return K.head('סכנה, וגם כוח', 'ויש בה גם כוח') +
        '<div class="fill0 noshift g19">' +
        '<div class="abs cl19">אנשים נעזרים בה, ומדווחים שהיא עוזרת.</div>' +
        '<div class="abs fr19">סקר בארצות הברית · משתמשי מודלי שפה עם אבחנה נפשית מתמשכת · <span class="ltr">N = ' + K.num(R19.use, 'den') + '</span></div>' +
        '<div class="abs row19"><div class="bignum n19">' + K.num(R19.use) + '</div><div class="body w19">השתמשו בהם לתמיכה נפשית בשנה האחרונה.</div></div>' +
        '<div class="dotbox dots19" data-s="1"></div>' +
        '<div class="abs lg19" data-s="1">כל נקודה: משתתף אחד שהשתמש בהם לבריאות הנפש</div>' +
        '<div class="abs imp19" data-s="1"><div class="in19">' + K.num(R19.imp) + '</div><div class="iw19">אמרו שזה שיפר את בריאותם הנפשית או את רווחתם.</div>' +
        '<div class="hp19">' + K.num(R19.bad) + ' קיבלו לפחות פעם תגובה מזיקה.</div></div>' +
        '</div>' +
        '<div class="abs cm19" data-s="2">סכנות אמיתיות, וגם כוח אמיתי.</div>' +
        '<div class="abs cq19" data-s="2">ובכל מקרה, היא כבר פה.</div>' +
        '<div class="abs cb19" data-s="2">אז איך ניגשים לזה?</div>' +
        K.cite(['rous']);
    },
    init: function (el) {
      const den = K.count(R19.imp, 'den'), n = K.count(R19.imp, 'n');
      S19.dots = K.dots($(el, '.dots19'), den, 12, '');
      K.place(S19.dots, K.grid(den, 27, 16, 0, 0, 27 * 16), false);
      S19.lit = K.pick(den, n, SEED + 21);
    },
    step: function (el, k, o) {
      paint(el, o, function () {
        el.classList.toggle('s2', k >= 2);
        S19.dots.forEach(function (d) { d.classList.remove('lit'); d.style.transitionDelay = '0s'; });
        if (k >= 1) S19.lit.forEach(function (di, j) { S19.dots[di].style.transitionDelay = o.anim && k === 1 ? (j * 0.008) + 's' : '0s'; S19.dots[di].classList.add('lit'); });
        count(el, '.n19 .num', k === 0, o, 1600);
        count(el, '.in19 .num', k === 1, o, 1500);
      });
    }
  });
function citeWindow(el, map) {
    $$(el, '.cite .ln, .cite .disc').forEach(function (n) {
      const key = n.dataset.cite || n.dataset.disc, w = map[key];
      if (w) { n.classList.add('fade'); n.dataset.s = String(w[0]); if (w[1] !== undefined) n.dataset.out = String(w[1]); }
    });
  }
const NEEDS = ['מידע', 'זכויות', 'חיבור לשירותים', 'צעד מעשי', 'שפה', 'מישהו שעונה בשלוש בלילה', 'תחושה שאני מסוגל', 'שליטה בחיים שלי'];
const MAP25C = [[1480, 370], [1060, 340], [640, 380], [1300, 530], [880, 520], [470, 540], [1440, 690], [960, 700], [520, 700]];
const MAP25D = [[1690, 330], [1330, 320], [1000, 350], [1620, 470], [1290, 460], [990, 480], [1600, 620], [1200, 610], [930, 640]];
function needsMapHTML(pos, arrows) {
    const REL = 'קשר';
    let chips = '<div class="chip rel" style="left:' + pos[0][0] + 'px;top:' + pos[0][1] + 'px;--i:' + 0 + '"><span>' + REL + '</span></div>';
    NEEDS.forEach(function (t, i) {
      const p = pos[i + 1];
      chips += '<div class="chip c' + i + '" style="left:' + p[0] + 'px;top:' + p[1] + 'px;--i:' + (i + 1) + '"><span>' + t + '</span>' + (arrows ? IC.arrow : '') + '</div>';
    });
    return '<div class="fill0 noshift ring">' + chips + '</div>';
  }
T.screen({
    id: '25c', act: 5, theme: 'paper', cls: 'ringscr', title: 'לעזור זה לא רק קשר', time: '', clicks: 1, trans: 'fade',
    html: function () {
      return K.head('עבודה סוציאלית', 'לעזור זה לא רק קשר') + needsMapHTML(MAP25C, false) +
        '<div class="abs yk25c" data-s="0" data-out="1">ואתם יודעים את זה יותר טוב מכולם.</div>' +
        '<div class="abs tag25c" data-s="0" data-out="1">המילים: שלנו, מהעבודה.</div>' +
        '<div class="abs gs25c" data-s="1"><div class="g1">גם בפסיכולוגיה: עזרה עצמית מודרכת, עם מעט מגע עם מטפל, עבדה בדיכאון ובחרדה בערך כמו טיפול פנים אל פנים.</div>' +
        '<div class="g2">' + K.num('NL_CUIJPERS_STUDIES') + ' ניסויים · ' + K.num('NL_CUIJPERS_N') + ' משתתפים · חוברת או אתר, עם ליווי קצר · לא בינה</div></div>' +
        K.cite(['cuijpers']);
    },
    init: function (el) { citeWindow(el, { cuijpers: [1] }); },
    step: function (el, k, o) {
      paint(el, o, function () {
        stepClasses(el, k, 1);
        if (k === 0 && o.anim) { el.classList.remove('go'); void el.offsetWidth; o.fx.later(60, function () { el.classList.add('go'); }); } else el.classList.add('go');
      });
    }
  });
const EV25 = [
    [1, 'NL_SUN_N', 'סטודנטים בסין', 'מי שנעזר בכלי בינה דיווח על רווחה טובה יותר, דרך תחושה של שליטה ושל מסוגלות.'],
    [1, 'NL_WEINSTEIN_N', 'משתתפים', 'בינה שהקשיבה היטב חיזקה את התחושה שאני בוחר בעצמי. הבדידות לא ירדה.'],
    [2, 'NL_XU26_N', 'משתמשים', 'תיארו מה הם מקבלים מצ\'אטבוט: תמיכה רגשית, ועזרה מעשית להתקדם במטרות.'],
    [2, 'NL_JAROSZEWSKI_RCTS', 'ניסויים מוגרלים', '|PCT| מהם בנויים על תרגול של מיומנויות.'],
    [3, 'NL_LIEBHERR_N', 'אנשים', 'ב-|NAT| מדינות: תחושת מסוגלות ניבאה הכי טוב נכונות להיעזר בבינה. תחושת שייכות ניבאה הכי פחות.'],
    [3, 'NL_XU25_BONDED', 'מתוך |N|', 'דיווחו על קשר, או קשר קל, עם צ\'אטבוט. מה העריכו? עצות שעבדו, ושיחה פרטית, בלי שיפוט.']
  ];
const MINI25 = ['סקר בסין', 'שלושה ניסויים', 'משתמשי צ\'אטבוט', 'סקירת ניסויים', 'סקר עולמי', 'מחקר קטן'];
function ev25(e, i) {
    let n = K.num(e[1]), sentence = e[3], unit = e[2];
    if (e[1] === 'NL_LIEBHERR_N') { n = 'יותר מ-' + n; sentence = sentence.replace('|NAT|', K.num('NL_LIEBHERR_NATIONS')); }
    if (e[1] === 'NL_JAROSZEWSKI_RCTS') sentence = sentence.replace('|PCT|', K.num('NL_JAROSZEWSKI_CBT_PCT'));
    if (e[1] === 'NL_XU25_BONDED') unit = unit.replace('|N|', K.num('NL_XU25_N'));
    return '<div class="ev g' + e[0] + ' e' + i + '"><div class="eh"><span class="en">' + n + '</span> <span class="eu">' + unit + '</span></div><div class="es">' + sentence + '</div>' +
      '<div class="em">' + n + ' · ' + (MINI25[i] || unit.replace(/\|N\|/, '')) + '</div></div>';
  }
const TEAL25 = { 1: [6, 7], 2: [3, 0], 3: [5] };
const NOSTUDY25 = [1, 2, 4];
T.screen({
    id: '25d', act: 5, theme: 'paper', cls: 'ringscr r25d', title: 'והבינה טובה דווקא שם', time: '', clicks: 3, trans: 'fade',
    html: function () {
      return K.head('עבודה סוציאלית', 'והבינה טובה דווקא שם') + needsMapHTML(MAP25D, true) +
        '<div class="abs evcol">' + EV25.map(ev25).join('') + '</div>' +
        '<div class="abs end25d" data-s="3"><div class="e1">הקשר הוא צורך אחד מתוך הרבה. ובצרכים האחרים, הבינה עוזרת.</div></div>' +
        K.cite(['sun', 'weinstein', 'xu26', 'jaroszewski', 'liebherr', 'xu25']);
    },
    init: function (el) { citeWindow(el, { sun: [1, 2], weinstein: [1, 2], xu26: [2, 3], jaroszewski: [2, 3], liebherr: [3], xu25: [3] }); },
    step: function (el, k, o) {
      paint(el, o, function () {
        stepClasses(el, k, 3);
        $$(el, '.chip:not(.rel)').forEach(function (c, i) {
          let teal = false; for (let s = 1; s <= k; s++) if ((TEAL25[s] || []).indexOf(i) >= 0) teal = true;
          c.classList.toggle('teal', teal); c.classList.toggle('nostudy', k >= 3 && NOSTUDY25.indexOf(i) >= 0);
        });
        count(el, '.ev.g' + k + ' .en .num', k >= 1, o, 1200);
      });
    }
  });
})();
