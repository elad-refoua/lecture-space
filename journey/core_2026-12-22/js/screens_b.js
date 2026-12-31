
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
function cell21(cls, name, ex) {
    return '<div class="c ' + cls + '" data-s="1"><div class="nm21">' + K.quote(name) + '</div><div class="ex21">' + K.quote(ex) + '</div></div>';
  }
T.screen({
    id: '21', act: 4, theme: 'paper', cls: '', title: 'ומה קורה בנו?', time: '', clicks: 3, trans: 'fade',
    html: function () {
      return K.head('ומה קורה בנו', 'ומה קורה בנו?') +
        '<div class="abs hd21"><span class="kq">' + K.quote('karni_title') + '</span><span class="cr">המפה, השמות והדוגמאות: ד"ר קרני גיגי, מתוך ההרצאה מרחב ב(פ)טוח</span></div>' +
        '<div class="mxw"><div class="mx">' +
        '<svg class="axsvg" viewBox="0 0 1100 560" aria-hidden="true"><line class="ax" pathLength="1" x1="550" y1="0" x2="550" y2="560"/><line class="ax" pathLength="1" x1="1100" y1="280" x2="0" y2="280"/></svg>' +
        cell21('c-tr', 'karni_colleague_name', 'karni_colleague') + cell21('c-tl', 'karni_rival_name', 'karni_rival') +
        cell21('c-br', 'karni_helper_name', 'karni_helper') + cell21('c-bl', 'karni_threat_name', 'karni_threat_fear') +
        '<div class="who21" data-s="2">העובדת של יעל, ברגע הצביטה</div>' +
        '<div class="al al-top">הערצה</div><div class="al al-bot">זלזול</div>' +
        '<div class="al al-right">משאב</div><div class="al al-left">איום</div></div></div>' +
        '<div class="abs prop21" data-s="3">להשהות את העלבון, ולהפוך את הרגע הזה לחומר לעבודה.</div>' +
        K.cite(['gigi'], {});
    },
    step: function (el, k, o) {
      paint(el, o, function () {
        stepClasses(el, k, 3);
        if (k === 0 && o.anim) { el.classList.remove('drawn'); void el.offsetWidth; o.fx.later(80, function () { el.classList.add('drawn'); }); } else el.classList.add('drawn');
        $$(el, '.c').forEach(function (c, i) { c.style.transitionDelay = (k === 1 && o.anim) ? (i * 0.5) + 's' : '0s'; });
      });
    }
  });
const LAD = [
    { L: 'S', W: 'אימון', line: 'בלי פונה: אימון ולמידה', ex: 'תרגול שיחה קשה מול דמות בדויה' },
    { L: 'M', W: 'חניכה', line: 'חושבת איתי על מקרה; אני השופט', ex: 'עין שנייה על תוכנית התערבות' },
    { L: 'A', W: 'סיוע', line: 'עם הפונה, בין הפגישות', ex: 'תזכורות ומעקב אחרי משימות' },
    { L: 'R', W: 'התבוננות', line: 'מתמללת ומסכמת, בלי להתערב', ex: 'סיכום של פגישה, בהסכמה, במערכת שהארגון הטמיע' },
    { L: 'T', W: 'שינוי', line: 'שותפה פעילה בתוך הפגישה, בהובלה שלנו', ex: '' }
  ];
const TREAD = function (i) { return { left: 600 - 150 * i, top: 528 - 118 * i }; };
function ladderHTML() {
    let h = '<div class="ladder" data-ladder="1">';
    LAD.forEach(function (s, i) { const p = TREAD(i); h += '<div class="tread" data-step="' + i + '" style="left:' + p.left + 'px;top:' + p.top + 'px"><span class="L">' + s.L + '</span><span class="W">' + s.W + '</span></div>'; });
    const t = TREAD(4);
    h += '<div class="patient" style="left:' + t.left + 'px;top:' + (t.top - 74) + 'px;width:300px">' + IC.person + '<br>הפונה</div>';
    return h + '</div>';
  }
function setTreads(el, fn) { $$(el, '.tread').forEach(function (t, i) { const c = fn(i); t.className = 'tread' + (c ? ' ' + c : ''); }); }
T.screen({
    id: '23', act: 4, theme: 'paper', cls: 'smart', title: 'איפה השימוש יושב', time: '', clicks: 6, trans: 'fade',
    html: function () {
      return crumbHead('שתי מפות · SMART', 'לאן?', 'איפה השימוש יושב') + ladderHTML() +
        '<div class="abs tag23">הדוגמאות: שלנו</div>' +
        '<div class="abs wq" data-s="0" data-out="6">איפה שימוש מסוים שייך בעבודה עם האדם.</div>' +
        '<div class="abs wq2" data-s="0" data-out="6">נכתב לטיפול · מתאים גם לעבודה הטיפולית ברווחה.</div>' +
        '<div class="abs pn23" data-s="6"><div class="ph">בכל שימוש, שלוש שאלות</div><div class="pq">מי נשאר בשליטה?</div><div class="pq">כמה תלוי בתוצר?</div><div class="pq">כמה יעלה כישלון?</div></div>' +
        '<div class="abs rk23" data-s="6">גם בחניכה, מחוץ לפגישה: לסמוך על המכונה יותר מדי, ולחשוף פרטים של פונה.</div>' +
        '<div class="brk" aria-hidden="true"></div>' +
        '<div class="abs sec" data-s="2"><span class="s1">עם פונה אמיתי:</span><span class="s2">רק בכלי ייעודי שהארגון אישר.</span></div>' +
        LAD.map(function (s, i) {
          const p = TREAD(i);
          return '<div class="abs tline" data-s="' + (i + 1) + '" style="right:' + (1920 - (700 + p.left - 30)) + 'px;top:' + (250 + p.top) + 'px"><span class="tl">' + s.line + '</span>' +
            (s.ex ? '<span class="tex"><b>למשל:</b> ' + s.ex + '</span>' : '') + '</div>';
        }).join('') + K.cite(['smart', 'smartRev']);
    },
    step: function (el, k, o) {
      paint(el, o, function () {
        el.dataset.k = k;
        setTreads(el, function (i) { return k > i ? 'solid' + (k === i + 1 ? ' now' : '') : ''; });
      });
    }
  });
const CARE = [
    ['C', 'assets/img/care_c.jpg', 'Capturing narratives', 'לקלוט את הסיפור'],
    ['A', 'assets/img/care_a.jpg', 'Arranging patterns', 'לארגן דפוסים'],
    ['R', 'assets/img/care_r.jpg', 'Resonating emotions', 'להדהד רגשית'],
    ['E', 'assets/img/care_e.jpg', 'Embodied attunement', 'כיוונון גופני']
  ];
T.screen({
    id: '25', act: 4, theme: 'paper', cls: 'care', title: 'ומה נשאר שלנו', time: '', clicks: 3, trans: 'fade',
    html: function () {
      const cards = CARE.map(function (c) {
        return '<div class="cd cd' + c[0] + '"><div class="pc"><img src="' + c[1] + '" alt=""></div><div class="lt">' + c[0] + '</div><div class="en" dir="ltr">' + c[2] + '</div><div class="he">' + c[3] + '</div></div>';
      }).join('');
      return crumbHead('שתי מפות · AI CARE', 'ממה להיזהר?', 'ומה נשאר שלנו') + '<div class="sub small">המודל נבנה על עדות של טראומה</div>' +
        '<div class="cards">' + cards + '<div class="sweep"></div></div>' +
        '<div class="here" data-s="1"><i></i>כאן אנחנו</div>' +
        '<div class="abs cs" data-s="1" data-out="3">המכונה חזקה בקליטה ובארגון, ומוגבלת בהדהוד ובגוף.</div>' +
        '<div class="abs ce" data-s="2" data-out="3">ביצוע של אמפתיה, בלי מפגש אמיתי בין שני אנשים.</div>' +
        K.storyHTML('small y25') +
        K.cite(['care'], {});
    },
    init: function (el) { K.storySet($(el, '.y25'), 0); },
    step: function (el, k, o) {
      const y = $(el, '.y25');
      paint(el, o, function () {
        if (k === 1 && o.anim) { el.classList.remove('swept', 'nosweep'); void el.offsetWidth; o.fx.later(60, function () { el.classList.add('swept'); }); }
        else { el.classList.toggle('swept', k >= 1); if (!o.anim) el.classList.add('nosweep'); }
        el.dataset.k = k;
        K.storySet(y, k >= 3 ? 1 : 0);
        if (k >= 3 && o.anim) { el.classList.remove('settled'); o.fx.later(2600, function () { el.classList.add('settled'); }); } else el.classList.toggle('settled', k >= 3);
      });
    }
  });
function citeWindow(el, map) {
    $$(el, '.cite .ln, .cite .disc').forEach(function (n) {
      const key = n.dataset.cite || n.dataset.disc, w = map[key];
      if (w) { n.classList.add('fade'); n.dataset.s = String(w[0]); if (w[1] !== undefined) n.dataset.out = String(w[1]); }
    });
  }
function crumbHead(eyebrow, crumb, title, tail) {
    return '<div class="eyebrow">' + T.esc(eyebrow) + ' · <img class="wheel" src="assets/img/wheel.svg" alt="">' + T.esc(crumb) + (tail ? ' · ' + T.esc(tail) : '') + '</div>' +
      '<h1 class="title">' + T.esc(title) + '</h1><div class="titlerule"></div>';
  }
const GLYPH_Q = '<svg class="abs glyphq" viewBox="0 0 360 80" aria-hidden="true"><circle cx="322" cy="40" r="16" fill="var(--amber)"/><circle cx="38" cy="40" r="16" fill="var(--teal)"/>' +
    '<path d="M300 40 L180 40 M146 40 L60 40" stroke="var(--gold-ink)" stroke-width="3" stroke-dasharray="9 9" fill="none" stroke-linecap="round"/>' +
    '<text x="163" y="52" text-anchor="middle" font-family="Assistant, sans-serif" font-size="44" fill="var(--gold-ink)">?</text></svg>';
const Y25 = { heard: ['NL_YIN_HEARD_AI_BELIEVED_HUMAN', 'NL_YIN_HEARD_AI_LABELLED'], conn: ['NL_YIN_CONNECTION_AI_BELIEVED_HUMAN', 'NL_YIN_CONNECTION_AI_LABELLED'] };
const LANES = [['t', 'צ\'אטבוט תומך'], ['a', 'סטודנט אקראי'], ['w', 'יומן']];
function pair25b(cls, title, ids) {
    const one = function (id, lab, n) {
      return '<div class="bw b' + n + '"><div class="val">' + K.num(id) + '</div><div class="bar" style="--h:' + Math.round(K.value(id) / 7 * 300) + 'px"></div><div class="lab">' + lab + '</div></div>';
    };
    return '<div class="abs pair25b ' + cls + '"><div class="pt">' + title + '</div><div class="bars">' + one(ids[0], 'חשבו שכתב אדם', 1) + one(ids[1], 'אמרו להם: בינה', 2) + '</div></div>';
  }
T.screen({
    id: '25b', act: 5, theme: 'paper', cls: 'g-sky q25b', title: 'אפשר קשר עם בינה?', time: '', clicks: 2, trans: 'depth',
    html: function () {
      const days = K.value('NL_LI_WEEKS') * 7;
      const lanes = LANES.map(function (l, i) {
        let marks = ''; for (let d = 0; d < days; d++) marks += '<i></i>';
        return '<div class="abs lane25b l' + l[0] + ' li' + i + '"><div class="lh"><b></b>' + l[1] + '</div><div class="lm">' + marks + '</div></div>';
      }).join('');
      return K.head('עבודה סוציאלית', 'אפשר קשר עם בינה?') +
        '<div class="abs sub25b">השאלה שאנחנו, הפסיכולוגים, עסוקים בה.</div>' +
        '<div class="fill0 noshift q0" data-s="0" data-out="1">' + GLYPH_Q + '<div class="abs qq">היא מבינה אותי?<br>אכפת לה ממני?</div></div>' +
        '<div class="fill0 noshift g25b" data-s="1">' + pair25b('pa', 'שמעו אותי', Y25.heard) + pair25b('pb', 'הרגשתי קשר', Y25.conn) + '</div>' +
        '<div class="abs same25b" data-s="1" data-out="2">אותו כותב: בינה. רק התווית השתנתה.</div>' +
        '<div class="abs more25b" data-s="1" data-out="2">וכך גם ב-' + K.num('NL_RUBIN_STUDIES') + ' ניסויים נוספים, ' + K.num('NL_RUBIN_N') + ' משתתפים.</div>' +
        '<div class="fill0 noshift lanes" data-s="2">' + lanes + '</div>' +
        '<div class="abs fr25b" data-s="2">' + K.num('NL_LI_N') + ' סטודנטים בשנה הראשונה · ' + K.num('NL_LI_WEEKS') + ' שבועות, כל יום.</div>' +
        '<div class="abs ln25b" data-s="2">צ\'אטבוט שנבנה להיות תומך ככל האפשר לא נתן להם את מה שנתן סטודנט אקראי.</div>' +
        '<div class="abs ft25b" data-s="2">בקשר, קודם כל בן אדם.</div>' +
        K.cite(['yin', 'rubin', 'li']);
    },
    init: function (el) { citeWindow(el, { yin: [1, 2], rubin: [1, 2], li: [2] }); },
    step: function (el, k, o) {
      paint(el, o, function () {
        stepClasses(el, k, 2);
        count(el, '.g25b .val .num', k === 1, o, 1300);
        if (k === 2 && o.anim) { el.classList.remove('lit'); void el.offsetWidth; o.fx.later(1600, function () { el.classList.add('lit'); }); } else el.classList.toggle('lit', k >= 2);
      });
    }
  });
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
const SVG25 = function (d) { return '<svg viewBox="0 0 64 64" width="84" height="84" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
const JOBS = [
    ['תיעוד', 'סיכום של פגישה, מסודר לפי נושאים', SVG25('<rect x="14" y="8" width="36" height="48" rx="4"/><path d="M22 22h20M22 31h20M22 40h12"/>')],
    ['זכויות', 'הסבר על זכות, בשפה שאדם מבין', SVG25('<path d="M32 6 52 14v16c0 14-9 24-20 28C21 54 12 44 12 30V14z"/><path d="M23 31l6 6 12-13"/>')],
    ['תיאום', 'זימונים ומכתבים שגרתיים', SVG25('<rect x="10" y="14" width="44" height="40" rx="5"/><path d="M10 26h44M22 8v10M42 8v10M20 36h6M30 36h6M40 36h4M20 45h6M30 45h6"/>')],
    ['שפה', 'אותו הסבר בערבית, ברוסית או באמהרית', SVG25('<path d="M8 10h30v20H20l-8 7v-7H8z"/><path d="M26 28h30v20H48l-8 7v-7H26z"/>')],
    ['מכתבים', 'מכתב ברור, בגובה העיניים', SVG25('<rect x="8" y="16" width="48" height="34" rx="4"/><path d="M8 20l24 18 24-18"/>')],
    ['הכנה לביקור בית', 'רשימת שאלות, לפני שיוצאים', SVG25('<path d="M8 30 32 10l24 20"/><path d="M14 28v26h36V28"/><path d="M26 54V40h12v14"/>')]
  ];
const SENT25 = 'תבנה לי דף אינטרנט שמסביר לאדם מבוגר, בשפה פשוטה ובאותיות גדולות, מה זו גמלת סיעוד ואיך מגישים בקשה.';
T.screen({
    id: '25f', act: 5, theme: 'paper', cls: 'jobs25f', title: 'הרבה מעבר לחדר הטיפול', time: '', clicks: 2, trans: 'fade',
    html: function () {
      return crumbHead('עבודה סוציאלית', 'איך משתמשים?', 'הרבה מעבר לחדר הטיפול') +
        '<div class="abs cards25f">' + JOBS.map(function (j, i) {
          return '<div class="jc jc' + i + '" style="--i:' + i + '"><div class="ji">' + j[2] + '</div><div class="jn">' + j[0] + '</div><div class="jl">' + j[1] + '</div></div>';
        }).join('') + '</div>' +
        '<div class="abs open25f" data-s="1" data-out="2"><div class="oh"><span class="mach"></span></div>' +
        '<div class="ob"><div class="pgw"><div class="pg"><img src="assets/img/one_sentence_page.png" alt=""></div><div class="o1">הדף שחזר מהמשפט, בלי עריכה.</div></div>' +
        '<div class="o2">וכל מה שכתוב בו על זכות נבדק מול המקור הרשמי, לפני שהוא מגיע לאדם אחד.</div></div></div>' +
        '<div class="abs six25f" data-s="2"><div class="s1">שש עבודות של כל יום.</div><div class="s2">ולכל אחת מהן יש אצלכם צבע.</div></div>' +
        '<div class="abs mini25f" data-s="2" aria-hidden="true"><i></i><i></i><i></i></div>';
    },
    step: function (el, k, o) {
      const m = $(el, '.mach'), op = $(el, '.open25f');
      paint(el, o, function () {
        stepClasses(el, k, 2);
        if (k === 0 && o.anim) { el.classList.remove('go'); void el.offsetWidth; o.fx.later(60, function () { el.classList.add('go'); }); } else el.classList.add('go');
        if (k === 1 && o.anim) { op.classList.remove('done'); o.fx.type(m, SENT25, 18, function () { op.classList.add('done'); }); }
        else { m.textContent = k === 1 ? SENT25 : ''; m.classList.remove('caret'); op.classList.toggle('done', k === 1); }
      });
    }
  });
const PAIRS25G = [
    ['ארגון משימות', 'דוח עד חמישי, להתקשר למשפחה לגבי הסיוע, לחדש רישיון, לעדכן רשימת ביקורי בית, להזמין חדר, אישור הכנסות לתיק',
      ['<b>היום:</b> הדוח (עד חמישי) · הטלפון למשפחה', '<b>מחר:</b> אישור הכנסות לתיק · רשימת ביקורי בית', '<b>השבוע:</b> חידוש רישיון · הזמנת חדר']],
    ['סיכום ישיבת צוות', 'פתקים מישיבת צוות: העומס בקבלה, ויכוח על סדר ההפניות, הצעה ליום קבוע לתיקים פתוחים (רכזת הצוות תארגן, עד סוף החודש), הטופס החדש',
      ['<b>הוחלט:</b> יום קבוע לתיקים פתוחים', '<b>מי:</b> רכזת הצוות · <b>עד מתי:</b> סוף החודש', '<b>נשאר פתוח:</b> סדר ההפניות, הטופס החדש']],
    ['טיוטה למענה', 'מייל מאדם: ״שלחתי טופס לפני חודש ועדיין אין תשובה. מה קורה?״',
      ['שלום רב, תודה על הפנייה.', 'הטופס התקבל ונמצא בבדיקה.', 'נחזור אליך עד [תאריך] עם עדכון.']],
    ['סידור שבוע', 'ארבעה עובדים: ל׳, מ׳, נ׳, ר׳. נ׳ לא פנויה בשלישי. ר׳ בביקורי בית בשני. תמיד שניים בקבלה',
      ['<b>ראשון:</b> ל׳ מ׳ · <b>שני:</b> מ׳ נ׳', '<b>שלישי:</b> ל׳ ר׳ · <b>רביעי:</b> נ׳ ר׳', '<b>חמישי:</b> ל׳ מ׳']],
    ['תקציר של חוזר', 'חוזר מהמשרד: ארבעה עשר עמודים, סעיפים, נספחים',
      ['<b>מה השתנה:</b> טופס הבקשה החדש', '<b>מה עושים:</b> עוברים אליו מתחילת החודש הבא', '<b>מה בודקים בחוזר עצמו:</b> התאריך והנספח']],
    ['הכנת פעילות קבוצתית', 'פעילות של ארבעים וחמש דקות לקבוצת בני נוער, חדר קטן, רק כיסאות',
      ['<b>חמש דקות:</b> היכרות', '<b>חמש עשרה דקות:</b> משחק שיתוף', '<b>חמש עשרה דקות:</b> שיחה בזוגות', '<b>עשר דקות:</b> סיכום']]
  ];
T.screen({
    id: '25g', act: 5, theme: 'paper', cls: 'more25g', title: 'ועוד כמה, כל יום', time: '', clicks: 2, trans: 'fade',
    html: function () {
      return crumbHead('עבודה סוציאלית', 'איך משתמשים?', 'ועוד כמה, כל יום') +
        [0, 1, 2].map(function (g) {
          return '<div class="abs grp25g" data-s="' + g + '"' + (g < 2 ? ' data-out="' + (g + 1) + '"' : '') + '>' + PAIRS25G.slice(g * 2, g * 2 + 2).map(function (p) {
            return '<div class="pr25g"><div class="bf"><div class="pn">' + p[0] + '</div><div class="pt">' + p[1] + '</div></div>' +
              '<div class="ar" aria-hidden="true">&#8592;</div>' +
              '<div class="af"><div class="pl">' + p[2].map(function (l) { return '<div>' + l + '</div>'; }).join('') + '</div></div></div>';
          }).join('') + '</div>';
        }).join('');
    },
    step: function (el, k, o) { paint(el, o, function () { stepClasses(el, k, 2); }); }
  });
const CASE26 = [
    ['C', 'Connect', 'קליטה', '', 'רשימת שאלות לשיחה ראשונה, ומבנה לרישום הפנייה.', 'השיחה עצמה, וההחלטה אם המצב דחוף.'],
    ['A', 'Assess', 'הערכה ותכנון', '', 'תחומים שכדאי לבדוק, ומבנה להצגת מקרה בצוות.', 'ההערכה, הערכת הסיכון וההמלצה.'],
    ['S', 'Secure', 'חיבור לשירותים', 'הפניה · תיאום · זכויות', 'הסבר על זכות בשפה פשוטה, מתוך הטקסט הרשמי, וסדר יום לישיבה.', 'הבדיקה מול המקור, והקשר עם הגורמים.'],
    ['E', 'Evaluate', 'מעקב', '', 'נקודות ביקורת, ושאלות לכל אחת.', 'ההחלטה אם התוכנית עובדת.']
  ];
T.screen({
    id: '26c', act: 5, theme: 'paper', cls: 'case26c', title: 'CASE: ארבע תחנות של תיק', time: '', clicks: 4, trans: 'fade',
    html: function () {
      const cards = CASE26.map(function (c, i) {
        return '<div class="st st' + i + '"><div class="sh"><span class="sl">' + c[0] + '</span><span class="sn"><span class="se" dir="ltr">' + c[1] + '</span><span class="sw">' + c[2] + '</span>' +
          (c[3] ? '<span class="ss">' + c[3] + '</span>' : '') + '</span></div>' +
          '<div class="zm"><div class="zt">המכונה מכינה</div><div class="zl">' + c[4] + '</div></div>' +
          '<div class="zh"><div class="zt">נשאר אצלכם</div><div class="zl">' + c[5] + '</div></div></div>';
      }).join('');
      return crumbHead('עבודה סוציאלית', 'איך משתמשים?', 'CASE: ארבע תחנות של תיק') +
        '<div class="abs road26c"><svg viewBox="0 0 1920 60" aria-hidden="true"><path class="r1" d="M70 20 H1850"/><path class="r2" d="M70 40 H1850"/>' +
        [0, 1, 2, 3].map(function (i) { return '<circle class="rs rs' + i + '" cx="' + (310 + i * 433) + '" cy="30" r="16"/>'; }).join('') + '</svg><i class="runner"></i></div>' +
        '<div class="abs hd26c">הדרך של תיק אחד, מהדלת ועד המעקב.</div>' +
        '<div class="abs stations">' + cards + '</div>' +
        '<div class="abs ft26c" data-s="4"><div class="f1">המכונה מכינה. האדם מכריע.</div><div class="f2">עם פרטים של אדם אמיתי: רק לפי הרמזור.</div></div>' +
        K.cite(['case']);
    },
    step: function (el, k, o) {
      paint(el, o, function () {
        stepClasses(el, k, 4);
        $$(el, '.st').forEach(function (c, i) { c.classList.toggle('on', k > i); c.classList.toggle('now', k === i + 1); });
        $$(el, '.rs').forEach(function (c, i) { c.classList.toggle('on', k > i); });
        if (k === 4 && o.anim) { el.classList.remove('run'); void el.offsetWidth; o.fx.later(300, function () { el.classList.add('run'); }); } else el.classList.toggle('run', k >= 4);
      });
    }
  });
const ICON26 = {
    clock: '<svg viewBox="0 0 64 64" width="96" height="96" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="22"/><path d="M32 18v15l10 6"/></svg>',
    hands: '<svg viewBox="0 0 64 64" width="96" height="96" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 34V16a4 4 0 0 1 8 0v14M28 28V10a4 4 0 0 1 8 0v18M36 28V14a4 4 0 0 1 8 0v18M44 30V22a4 4 0 0 1 8 0v20c0 12-8 18-18 18h-4c-8 0-12-5-16-12l-6-10a4 4 0 0 1 7-4l5 6"/></svg>',
    person: '<svg viewBox="0 0 64 64" width="96" height="96" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><circle cx="32" cy="20" r="11"/><path d="M10 56c0-13 9-21 22-21s22 8 22 21"/></svg>'
  };
T.screen({
    id: '26d', act: 5, theme: 'paper', cls: 'g-warm titlepage words26d', title: 'במילים שלי', time: '', clicks: 1, trans: 'fade',
    html: function () {
      return '<div class="fill0 noshift dark26d"></div>' +
        '<div class="abs let26d" dir="ltr"><span>C</span><span>A</span><span>S</span><span>E</span></div>' +
        '<div class="abs hold26d"><div class="l1"></div><div class="l2"></div></div>' +
        '<div class="abs three26d" data-s="1">' + [['clock', 'הזמן'], ['hands', 'הידיים'], ['person', 'האדם']].map(function (w, i) {
          return '<div class="w" style="--i:' + i + '">' + ICON26[w[0]] + '<span>' + w[1] + '</span></div>';
        }).join('') + '</div>' + K.cite([], {});
    },
    step: function (el, k, o) {
      const l1 = $(el, '.l1'), l2 = $(el, '.l2'), T1 = 'המכונה מחזיקה את התיק.', T2 = 'אתם מחזיקים את האדם.';
      paint(el, o, function () {
        stepClasses(el, k, 1);
        if (k === 0 && o.anim) { wordsIn(l1, T1, 0.32, 0.2); wordsIn(l2, T2, 0.32, 1.9); }
        else if (!o.anim || !l1.textContent) { l1.textContent = T1; l2.textContent = T2; }
      });
    }
  });
T.screen({
    id: '28', act: 7, theme: 'paper', cls: 'g-sky thanks28', title: 'תודה, ושאלות', time: '', clicks: 0, trans: 'dawn',
    html: function () {
      return '<div class="abs thx">תודה</div><div class="abs nm28">אלעד רפואה</div><div class="abs q28">שאלות והערות</div>' +
        '<div class="abs w28">איפה אתם עכשיו על המפה?</div><img class="abs map28" src="assets/img/map_axes.png" alt="">' +
        '<div class="abs qrw28"><img src="assets/img/qr_site.png" alt=""></div><div class="abs cap28">הלומדה</div>' +
        '<div class="abs addr28 ltr">' + K.fixed('site') + '</div>' +
        K.cite(['map']);
    },
    step: function () { }
  });
T.screen({
    id: '29', act: 8, theme: 'night', cls: 'live29', title: 'ועכשיו, בלייב', time: '', clicks: 1, trans: 'depth',
    html: function () {
      const opt = function (go, a, b) {
        return '<button type="button" class="opt29" data-go="' + go + '"><span class="o1">' + a + '</span><span class="o2">' + b + '</span></button>';
      };
      return '<div class="glow29"></div><div class="abs t29"><div class="big29">ועכשיו, בלייב</div><div class="sub29" data-s="0" data-out="1">סימולציה: שיחה עם דמות בדויה, כאן, מולכם. מי שמתנדב משחק תפקיד, בלי פרטים אישיים.</div></div>' +
        '<div class="abs opts29" data-s="1" style="left:560px;right:560px">' + opt('29l', 'תרגול לייב', 'שיחה מול הדמות, עכשיו') + '</div>' +
        K.cite([], { fiction: true });
    },
    init: function (el) {
      el.addEventListener('click', function (e) {
        const b = e.target.closest('[data-go]');
        if (!b || !el.classList.contains('s1')) return;
        e.stopPropagation(); b.blur(); T.go(b.getAttribute('data-go'), 0, true);
      });
    },
    step: function (el, k, o) {
      paint(el, o, function () { el.classList.toggle('s1', k >= 1); });
    }
  });
})();
