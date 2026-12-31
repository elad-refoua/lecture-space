
(function () {
'use strict';
const T = window.TALK;
const F = window.FACTS || {};
const Q = window.QUOTES || {};
const esc = T.esc;
const K = { esc: esc };
K.ACTS = ['פתיחה', 'מה היא כבר עושה', 'מהי בינה מלאכותית', 'סיפור אחד', 'טיפול', 'עבודה סוציאלית', 'הסרט', 'שאלות', 'הדגמה בלייב'];
T.acts(K.ACTS);
K.T = {
    date: '14.12.2026',
    site: 'eladrefoua.com/jerusalem-welfare-2026-12-14/',
    ai20: '20 שניות על מהי בינה מלאכותית',
    nobelSaved: 'הדף של ועדת פרס נובל · צולם ב-2.12.2026'
  };
K.fixed = function (key, cls) { return '<span class="' + (cls || '') + '" data-fixed="' + key + '">' + esc(K.T[key]) + '</span>'; };
function fact(id) { const f = F[id]; if (!f) throw new Error('K: unknown fact ' + id); return f; }
K.fact = fact;
const PART = { value: 'display', n: 'n_display', den: 'den_display', min: 'scale_min_display', max: 'scale_max_display' };
K.text = function (id, part) {
    const f = fact(id), key = PART[part || 'value'];
    if (!key) throw new Error('K: unknown part ' + part);
    const t = f[key];
    if (t === null || t === undefined || t === '') throw new Error('K: fact ' + id + ' has no ' + (part || 'value'));
    return String(t);
  };
K.num = function (id, part, cls) {
    return '<span class="num' + (/[\u0590-\u05FF]/.test(K.text(id, part)) ? ' heb' : '') + (cls ? ' ' + cls : '') + '" data-fact="' + id + '" data-part="' + (part || 'value') + '">' + esc(K.text(id, part)) + '</span>';
  };
K.count = function (id, part) {
    const f = fact(id), v = (part === 'den') ? f.den : (part === 'n' ? f.n : null);
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('K: fact ' + id + ' has no numeric ' + part);
    return v;
  };
K.value = function (id) { const v = Number(fact(id).value); if (!isFinite(v)) throw new Error('K: fact ' + id + ' value is not numeric'); return v; };
K.countUp = function (span, o, ms) {
    if (!span) return;
    const id = span.dataset.fact, part = span.dataset.part || 'value', end = K.text(id, part);
    const m = /^([^0-9-]*)(-?[0-9][0-9,]*(?:\.([0-9]+))?)(.*)$/.exec(end);
    if (!o || !o.anim || !m) { span.textContent = end; return; }
    const pre = m[1], post = m[4], dec = m[3] ? m[3].length : 0, target = parseFloat(m[2].replace(/,/g, ''));
    const t0 = Date.now(); ms = ms || 1400;
    span.textContent = pre + (0).toFixed(dec) + post;
    const iv = o.fx.every(30, function () {
      const p = Math.min(1, (Date.now() - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      if (p >= 1) { span.textContent = end; clearInterval(iv); return; }
      span.textContent = pre + (target * e).toFixed(dec) + post;
    });
  };
K.q = function (key) { const q = Q[key]; if (!q) throw new Error('K: unknown quote ' + key); return q.text; };
K.quote = function (key, cls) {
    const q = Q[key]; if (!q) throw new Error('K: unknown quote ' + key);
    const lang = q.lang === 'en' ? 'en' : 'he';
    return '<span class="qt ' + (lang === 'en' ? 'en-q' : 'he-q') + (cls ? ' ' + cls : '') + '" data-q="' + key + '" lang="' + lang + '" dir="' + (lang === 'en' ? 'ltr' : 'rtl') + '">' + esc(q.text) + '</span>';
  };
K.CITE = {};
K.CITE.map = 'התרשים פותח על ידי יובל הבר, יפתח צפריר, טל אנגרט ואלעד רפואה. הציר האנכי: גוברין (2017).';
K.CITE.chatgpt = fact('D_CHATGPT_LAUNCH_DATE').citation;
K.CITE.users800 = fact('D_CHATGPT_WEEKLY_USERS_900M').citation;
K.CITE.nobel = fact('D_NOBEL_PHYSICS_2024').citation;
K.CITE.nobelChem = fact('D_NOBEL_CHEM_2024_PREDICTION').citation;
K.CITE.anthropic52 = fact('D_FABLE52_DEVICES_DESIGNED').citation;
K.CITE.gigi = '';
K.CITE.leas = fact('D_LEAS_CHATGPT_Z').citation;
K.CITE.eyes = 'Elyoseph, Refoua, et al. (2024). JMIR Mental Health';
K.CITE.masc = fact('D_MASC_GEMINI_Z').citation;
K.CITE.ayers = fact('D_AYERS_PREFERRED_CHATBOT_PCT').citation;
K.CITE.mhuk = fact('W_MHUK_UK_ADULTS_USED_CHATBOT').citation;
K.CITE.torousEstimate = fact('W_TOROUS_AI_USERS_MH_ESTIMATE').citation;
K.CITE.kantar = fact('D_KANTAR_GEN_Z_EMOTIONAL_USE').citation;
K.CITE.commonsense = fact('D_COMMONSENSE_TEENS_COMPANIONS').citation;
K.CITE.openai = fact('W_OPENAI_WEEKLY_SUICIDAL_PLANNING').citation;
K.CITE.cbsn = fact('S1_N_GENAI_USERS').citation;
K.CITE.torousInpatient = fact('W_TOROUS_INPATIENT_MH_CHATBOT_USE').citation;
K.CITE.agentsMilgram = fact('W_AGENTS_MILGRAM_FULL_OBEDIENCE').citation;
K.CITE.agentsHarm = fact('W_AGENTS_HARM_ACTION_COMPLETED').citation;
K.CITE.rous = fact('W_ROUS_LLM_MH_USE_PAST_YEAR').citation;
K.CITE.frontiers = 'Refoua, Gigi, Levkovich, Hadar Shoval, Elyoseph, Tsafrir, Pen, Angert, & Haber (2026). Generative AI as a de facto mental health provider. Frontiers in Digital Health, 8, 1708806. https://doi.org/10.3389/fdgth.2026.1708806';
K.CITE.smart = 'Haber, Refoua, et al. (2026). SMART [Preprint]. https://doi.org/10.2196/preprints.110192';
K.CITE.smartRev = 'Haber*, Refoua*, et al. (2026). SMART, accepted, JMIR Mental Health: Figure 1 and Multimedia Appendices 1 and 3';
K.CITE.care = 'Hadar-Shoval, Haber, Refoua, Elyoseph, Yirmiya, & Yinon (2026). Algorithmic Witnessing. Trauma, Violence, & Abuse, pp. 1, 7. https://doi.org/10.1177/15248380261425937';
K.CITE.film = 'ידיים פנויות, סרט קצר (2026)';
K.CITE.alphafold = fact('WOW_ALPHAFOLD_STRUCTURES').citation;
K.CITE.ucdavis24 = fact('WOW_BCI_ACCURACY_PCT').citation;
K.B = {
    link: function (id) { const u = fact(id).url; if (!u) throw new Error('K.B.link: fact ' + id + ' has no url'); return u; },
    addr: function (id) { return K.B.link(id).replace(/^[a-z]+:\/\//i, '').replace(/^www\./, '').split('/')[0]; },
    card: function (o) {
      return '<div class="ncB ' + (o.tone || 'teal') + '"><div class="ncB-top"><span class="ncB-out">' + esc(o.outlet) + '</span><span class="ncB-date">' + (o.dayKey ? K.fixed(o.dayKey, 'ncB-date') : K.num(o.date)) + '</span></div>' +
        '<div class="ncB-head">' + esc(o.head) + '</div>' + (o.note ? '<div class="ncB-note">' + esc(o.note) + '</div>' : '') +
        '<div class="ncB-addr" data-fixed="addr" dir="ltr">' + esc(o.host || K.B.addr(o.src || o.date)) + '</div></div>';
    },
    open: function (id) { try { window.open(K.B.link(id), '_blank', 'noopener'); } catch (e) {} }
  };
K.CITE.yin = fact('NL_YIN_HEARD_AI_LABELLED').citation;
K.CITE.rubin = fact('NL_RUBIN_STUDIES').citation;
K.CITE.li = fact('NL_LI_N').citation;
K.CITE.cuijpers = fact('NL_CUIJPERS_STUDIES').citation;
K.CITE.sun = fact('NL_SUN_N').citation;
K.CITE.weinstein = fact('NL_WEINSTEIN_N').citation;
K.CITE.xu26 = fact('NL_XU26_N').citation;
K.CITE.jaroszewski = fact('NL_JAROSZEWSKI_RCTS').citation;
K.CITE.liebherr = fact('NL_LIEBHERR_N').citation;
K.CITE.xu25 = fact('NL_XU25_BONDED').citation;
K.CITE.n12teens = fact('D_ZD_N12_TEENS_EMOTIONAL_SUPPORT_PCT').citation;
K.T.n12 = 'N12';
K.CITE.case = 'מודל CASE נבנה לקראת היום האזורי; האתר המלווה, עמוד CASE';
K.FICTION = 'סיפור בדוי';
K.citeText = function (item) {
    const key = Array.isArray(item) ? item[0] : item, v = K.CITE[key];
    if (v === undefined) throw new Error('K: unknown citation ' + key);
    return typeof v === 'function' ? v(item[1]) : v;
  };
K.cite = function (items, opts) {
    if (!items || !items.length) return '';
    let h = '<div class="cite">';
    (items || []).forEach(function (it) {
      const t = K.citeText(it), key = Array.isArray(it) ? it.join(':') : it;
      const en = /^[A-Za-z]/.test(t) && !/[֐-׿]/.test(t);
      h += '<span class="ln' + (en ? ' en' : '') + '" data-cite="' + key + '"' + (en ? ' dir="ltr"' : '') + '>' + esc(t) + '</span>';
    });
    return h + '</div>';
  };
K.prelim = function (id, cls) {
    const f = fact(id);
    if (f.status !== 'unpublished_preliminary') throw new Error('K.prelim: ' + id + ' is ' + f.status + ', not preliminary');
    return '<div class="prelim' + (cls ? ' ' + cls : '') + '" data-prelim="' + id + '">נתונים ראשוניים, טרם פורסמו · <span class="ltr">N = ' + K.num(id, 'den') + '</span></div>';
  };
K.fiction = function (cls) { return '<div class="fiction' + (cls ? ' ' + cls : '') + '" data-fiction="1">' + esc(K.FICTION) + '</div>'; };
K.STORY = ["דיברתי על זה קודם עם הצ'אט.", 'הוא עזר לי להחליט לספר לך.'];
K.storyHTML = function (cls) {
    let h = '<div class="story' + (cls ? ' ' + cls : '') + '" data-story="1">';
    K.STORY.forEach(function (s, i) { h += (i ? '<br>' : '') + '<span class="y' + (i + 1) + '"></span>'; });
    return h + '</div>';
  };
K.storyType = function (box, i, o, done, cps) {
    const sp = box.querySelector('.y' + (i + 1));
    if (!o || !o.anim) { sp.textContent = K.STORY[i]; sp.classList.remove('caret'); if (done) done(); return; }
    o.fx.type(sp, K.STORY[i], cps || 16, done);
  };
K.storySet = function (box, upto) {
    K.STORY.forEach(function (s, i) { box.querySelector('.y' + (i + 1)).textContent = upto > i ? s : ''; });
  };
K.head = function (eyebrow, title) {
    const fk = Object.keys(K.T).find(function (k) { return K.T[k] === title; });
    const t = fk ? K.fixed(fk) : esc(title);
    return (eyebrow ? '<div class="eyebrow">' + esc(eyebrow) + '</div>' : '') + '<h1 class="title">' + t + '</h1><div class="titlerule"></div>';
  };
K.film = {
    GUARD_MS: 3500,
    markup: function (src, still, step) {
      const s = step === undefined ? 1 : step;
      return '<div class="kfilm fill0 noshift" data-s="' + s + '" data-out="' + (s + 1) + '"><video class="kfv" src="' + src + '" preload="none" playsinline></video>' +
        '<div class="kfstill"><img src="' + still + '" alt=""></div><div class="kfhint">הסרט רץ · לחיצה נוספת מדלגת</div></div>';
    },
    vid: function (el) { return el.querySelector('video.kfv'); },
    play: function (v, onFail) { try { const p = v.play(); if (p && p.catch) p.catch(function () { if (onFail) onFail(); }); } catch (e) { if (onFail) onFail(); } },
    stop: function (v, toStart) { try { v.pause(); if (toStart) v.currentTime = 0; } catch (e) {} },
    enter: function (el) { const v = K.film.vid(el); if (v && v.preload !== 'auto') v.preload = 'auto'; },
    leave: function (el) { const v = K.film.vid(el); if (v) K.film.stop(v); },
    pause: function (el) { const v = K.film.vid(el); if (!v) return; if (v.paused) K.film.play(v); else K.film.stop(v); },
    step: function (el, o, playing) {
      const v = K.film.vid(el), still = el.querySelector('.kfstill'), hint = el.querySelector('.kfhint');
      hint.style.display = 'none'; still.classList.remove('on'); el._kf = { last: 0 };
      if (!playing) { K.film.stop(v); v.classList.remove('in'); return; }
      v.classList.remove('in');
      if (!o.anim) { K.film.stop(v); still.classList.add('on'); return; }
      try { if (v.currentTime > 0.3) v.currentTime = 0; v.muted = false; v.volume = 1; } catch (e) {}
      K.film.play(v, function () { still.classList.add('on'); });
      v.onended = function () { still.classList.add('on'); };
      o.fx.later(600, function () { v.classList.add('in'); });
      o.fx.later(2600, function () { if (v.currentTime < 0.2 && !v.ended) still.classList.add('on'); });
    },
    guardNext: function (el, atPlayStep) {
      const v = K.film.vid(el);
      if (atPlayStep && !v.paused && !v.ended) {
        const now = Date.now(), st = el._kf || (el._kf = { last: 0 });
        if (now - st.last < K.film.GUARD_MS) { K.film.stop(v); return false; }
        st.last = now; const h = el.querySelector('.kfhint'); h.style.display = 'block'; setTimeout(function () { h.style.display = 'none'; }, K.film.GUARD_MS); return true;
      }
      return false;
    }
  };
K.dots = function (box, count, size, cls) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const d = document.createElement('i');
      d.style.width = size + 'px'; d.style.height = size + 'px';
      if (cls) d.className = cls;
      box.appendChild(d); out.push(d);
    }
    box.dataset.count = count;
    return out;
  };
K.grid = function (n, cols, pitch, x0, y0, width) {
    const pos = [], w = width !== undefined ? width : cols * pitch;
    for (let i = 0; i < n; i++) { const c = i % cols, r = Math.floor(i / cols); pos.push({ x: (x0 || 0) + w - (c + 1) * pitch, y: (y0 || 0) + r * pitch }); }
    return pos;
  };
K.place = function (dots, pos, anim, stagger) {
    dots.forEach(function (d, i) {
      d.style.transition = anim ? '' : 'none';
      d.style.transitionDelay = anim && stagger ? (i * stagger) + 's' : '0s';
      d.style.transform = 'translate(' + pos[i].x + 'px,' + pos[i].y + 'px)';
      if (!anim) { void d.offsetWidth; d.style.transition = ''; }
    });
  };
K.pick = function (n, k, seed) {
    let s = (seed || 1) >>> 0;
    function rnd() { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    const idx = []; for (let i = 0; i < n; i++) idx.push(i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    return idx.slice(0, k);
  };
K.ICON = {
    pin: '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s-6-6.1-6-11a6 6 0 0 1 12 0c0 4.9-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>',
    warn: '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3 2.5 20h19z"/><path d="M12 9.5v5"/><circle cx="12" cy="17.3" r=".6" fill="currentColor"/></svg>',
    compass: '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
    chair: '<svg viewBox="0 0 64 48" width="64" height="48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M14 30V14a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v16"/><path d="M8 24a5 5 0 0 1 10 0v6h28v-6a5 5 0 0 1 10 0v10H8z"/><path d="M13 34v8M51 34v8"/></svg>'
  };
K.T.gpt4 = 'GPT-4';
K.CITE.bbcLawyer =fact('D_ZD_BBC_LAWYER_BOGUS_CASES').citation;
K.CITE.guardian100 = fact('D_ZD_CHATGPT_100M_USERS').citation;
K.CITE.masai = fact('WOW_MASAI_WOMEN').citation;
K.CITE.quantaErdos = 'Kakaes, K. (2026-08-03). Why the Legendary Erd\u0151s Problems Are Falling to AI. Quanta Magazine. https://www.quantamagazine.org/why-the-legendary-erdos-problems-are-falling-to-ai-20260803/';
K.CITE.wall = 'כל כרטיס: כתבה או הודעה רשמית, עם המקור שלה';
K.URLS = { quantaErdos: 'https://www.quantamagazine.org/why-the-legendary-erdos-problems-are-falling-to-ai-20260803/' };
K.link = function (id) {
    const u = K.URLS[id] || (F[id] && F[id].url);
    if (!u) throw new Error('K.link: no address for ' + id);
    return u;
  };
K.open = function (id) { try { window.open(K.link(id), '_blank', 'noopener'); } catch (e) {} };
K.addrText = function (id) {
    const m = /^https?:\/\/(?:www\.)?([^\/?#]+)([^?#]*)/i.exec(K.link(id));
    if (!m) return '';
    const seg = (m[2] || '').split('/').filter(Boolean)[0];
    return m[1] + (seg && /^[A-Za-z][A-Za-z-]{1,11}$/.test(seg) ? '/' + seg : '');
  };
K.addr = function (id, cls) {
    return '<span class="nc-addr ltr' + (cls ? ' ' + cls : '') + '" data-fixed="addr">' + esc(K.addrText(id)) + '</span>';
  };
K.newsCard = function (o) {
    const field = o.field || 'teal';
    const tag = o.addr ? 'a' : 'div';
    const attrs = o.addr ? ' href="' + esc(K.link(o.addr)) + '" target="_blank" rel="noopener" tabindex="-1" draggable="false"' : '';
    return '<' + tag + ' class="ncard f-' + field + (o.cls ? ' ' + o.cls : '') + '"' + attrs + ' style="--tilt:' + (o.tilt || 0) + 'deg">' +
      '<span class="nc-top"><span class="nc-out">' + esc(o.outlet) + '</span>' + (o.date ? '<span class="nc-date">' + K.num(o.date) + '</span>' : '') + '</span>' +
      '<span class="nc-head">' + o.head + '</span>' +
      '<span class="nc-foot">' + '<span></span>' + (o.addr ? K.addr(o.addr) : '') + '</span>' +
      '</' + tag + '>';
  };
K.ICON.handSearch = '<svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="14" cy="14" r="8"/><path d="m20 20 8 8"/></svg>';
K.ICON.handFiles = '<svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h10l6 6v18H9z"/><path d="M19 4v6h6"/><path d="M13 16h8M13 21h8"/></svg>';
K.ICON.handForm = '<svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="20" height="24" rx="2"/><path d="m10 11 2 2 3-4M18 11h5M10 19l2 2 3-4M18 19h5"/></svg>';
K.ICON.handMail = '<svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="26" height="18" rx="2"/><path d="m4 9 12 9 12-9"/></svg>';
K.ICON.handPerson = '<svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="11" r="5"/><path d="M6 28c0-6 4-10 10-10s10 4 10 10"/></svg>';
K.ICON.handCheck = '<svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 17 7 7 13-14"/></svg>';
K.CITE.openaiHf = fact('R3_OPENAI_HF_DATE').citation;
K.CITE.hfIncident = fact('R3_HF_DISCLOSURE_DATE').citation;
K.CITE.aisi = fact('R3_AISI_DATE').citation;
K.CITE.oaiMonitor = fact('R3_OAI_MONITOR_DATE').citation;
K.CITE.blackmail = fact('R3_BLACKMAIL_DATE').citation;
K.CITE.chatgptAgent = fact('R3_AGENT_DATE').citation;
K.CITE.googleCalling = fact('R3_AI_CALLING_MINUTES').citation;
K.CITE.bemyeyes = fact('R3_BEMYEYES_USERS').citation;
K.CITE.ucdavis26 = fact('R3_BCI2026_DATE').citation;
K.SOURCES_R3 = window.SOURCES_R3 || {};
K.VIDEOS = window.VIDEOS || {};
['meetNotes', 'geminiLive', 'kolzchut', 'caseyVideo', 'neuralinkVideo', 'figureVideo', 'genie4Video'].forEach(function (key) {
    K.CITE[key] = function () { const t = K.SOURCES_R3[key]; if (!t) throw new Error('K: data/videos.js has no source text ' + key); return t; };
  });
K.video = function (id) {
    const v = K.VIDEOS[id]; if (!v || !v.span) throw new Error('K.video: no record ' + id);
    return { href: v.span.youtube_link_at_start, title: v.title, channel: v.channel, seconds: v.span.seconds, start: v.span.start_s, end: v.span.end_s };
  };
K.openVideo = function (id) { try { window.open(K.video(id).href, '_blank', 'noopener'); } catch (e) {} };
(function () {
    const loc = K.VIDEOS.bci_2026 && K.VIDEOS.bci_2026.local, plant = /[?&]plant_clip=casey/.test(location.search);
    K.CLIP = { casey: plant ? 'assets/video/plant_casey_dummy.mp4' : (loc ? loc.file : null), caseyStill: plant ? 'assets/img/plant_casey_dummy.jpg' : (loc ? loc.still : null) };
    const nl = K.VIDEOS.neuralink_gma, nloc = nl && nl.local;
    K.CLIP.neuralink = nloc ? nloc.file : null; K.CLIP.neuralinkStill = nloc ? nloc.still : null;
    K.CLIP.neuralinkSubs = nl && nl.subs && nl.span ? nl.subs.map(function (c) { return { a: c.start - nl.span.start_s, b: c.end - nl.span.start_s, he: c.he }; }) : [];
  })();
if (K.VIDEOS.neuralink_gma) K.T.nlGmaDay = K.VIDEOS.neuralink_gma.upload_date.slice(0, 10).split('-').reverse().join('.');
(function () {
    function clip(id, key) {
      const v = K.VIDEOS[id], loc = v && v.local;
      K.CLIP[key] = loc ? loc.file : null; K.CLIP[key + 'Still'] = loc ? loc.still : null;
      K.CLIP[key + 'Cues'] = v && v.cues ? v.cues : []; K.CLIP[key + 'Labels'] = v && v.labels ? v.labels : [];
    }
    clip('figure_home_robot_2026', 'figure'); clip('genie4_world_2026', 'genie4');
  })();
K.NLM8 = window.NLM8 || null;
Object.keys(window.PAPERS8 || {}).forEach(function (k) { K.T['p8_' + k] = window.PAPERS8[k].journal + ', ' + window.PAPERS8[k].year; });
K.T.genie4name = 'Google DeepMind · Genie 4';
K.PAPERS8 = window.PAPERS8 || {};
if (F.R8_GENIE4_DATE) {
    K.CITE.genie4 = fact('R8_GENIE4_DATE').citation;
    K.CITE.figure = fact('R8_FIGURE_DATE').citation;
        K.CITE.nlm = fact('R8_NLM_HEBREW').citation;
    K.CITE.boards = fact('D_ZD_GPT4_BOARDS_PASSED').citation;
    K.CITE.eyes = fact('D_ZD_RMET_GPT4_SCORE_FIRST').citation;
  }
K.T.kzSaved = 'דף הבית של כל זכות, עם תיבת ה-AI · צולם ב-13.12.2026';
K.T.caseySaved = 'הדף של הסרטון ב-YouTube · ערוץ UC Davis Health · צולם ב-3.12.2026';
if (F.METR_TH_LAST_UPDATED && F.METR_Q4_DOUBLING_MONTHS && F.METR25_DOUBLING_MONTHS && F.CHART_POST_DATE) {
    K.CITE.metrTH = fact('METR_TH_LAST_UPDATED').citation;
    K.CITE.metr25 = fact('METR25_DOUBLING_MONTHS').citation;
    K.CITE.metrQ4 = fact('METR_Q4_DOUBLING_MONTHS').citation.replace(/^.*?\((\d{4}-\d{2}-\d{2})\)\.\s*/, 'METR ($1). ').replace(' [METR]', '');
    K.CITE.metrRedraw = 'METR: הנקודות הן המדידות שלה, שיפועי הקווים הם זמני ההכפלה שפרסמה';
    K.CITE.metrChart = 'הקו המקווקו: בעקבות תרשים שהופץ ב-Reddit, בפורום r/OpenAI, ב-' + K.text('CHART_POST_DATE');
  }
for (let y = 2019; y <= 2027; y++) K.T['y' + y] = String(y);
K.T.gpt2 = 'GPT-2';
K.T.gpt4 = 'GPT-4';
K.ICON.r3Book = '<svg viewBox="0 0 32 32" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 6h9a3 3 0 0 1 3 3v17a3 3 0 0 0-3-3H5z"/><path d="M27 6h-9a3 3 0 0 0-3 3v17a3 3 0 0 1 3-3h9z"/></svg>';
K.ICON.r3Flask = '<svg viewBox="0 0 32 32" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4h8M13 4v8L6 25a2 2 0 0 0 2 3h16a2 2 0 0 0 2-3l-7-13V4"/><path d="M10 20h12"/></svg>';
K.ICON.r3Lock = '<svg viewBox="0 0 32 32" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="14" width="20" height="14" rx="3"/><path d="M10 14V10a6 6 0 0 1 12 0v4"/><circle cx="16" cy="21" r="1.6" fill="currentColor"/></svg>';
K.ICON.r3Play = '<svg viewBox="0 0 40 40" width="64" height="64" aria-hidden="true"><path d="M12 6v28l24-14z" fill="currentColor"/></svg>';
K.RECEIPTS = {"lund":{"file":"assets/img/rc_lund.png","w":1500,"h":200,"hl":[0.0426,0.3737,0.3204,0.6603],"outlet":"Lund University","host":"lunduniversity.lu.se","taken":"4.12.2026","fact":"WOW_MASAI_DATE"},"oaiAgent":{"file":"assets/img/rc_oaiAgent.png","w":1500,"h":368,"hl":[0.2266,0.7398,0.7734,0.9548],"outlet":"OpenAI","host":"openai.com","taken":"4.12.2026","fact":"R3_AGENT_DATE"},"bemyeyes":{"file":"assets/img/rc_bemyeyes.png","w":1500,"h":287,"hl":[0.0429,0.4916,0.5321,0.6935],"outlet":"Be My Eyes","host":"bemyeyes.com","taken":"4.12.2026","fact":"R3_BEMYEYES_DATE"},"ucdavis24":{"file":"assets/img/rc_ucdavis24.png","w":1500,"h":278,"hl":[0.0928,0.5689,0.7393,0.9461],"outlet":"UC Davis Health","host":"health.ucdavis.edu","taken":"4.12.2026","fact":"WOW_BCI_ACCURACY_PCT"},"oaiMonitor":{"file":"assets/img/rc_oaiMonitor.png","w":1500,"h":297,"hl":[0.2653,0.7875,0.5907,0.9138],"outlet":"OpenAI","host":"openai.com","taken":"4.12.2026","fact":"R3_OAI_MONITOR_DATE"},"blackmail":{"file":"assets/img/rc_blackmail.png","w":1500,"h":271,"hl":[0.3142,0.7652,0.6754,0.9189],"outlet":"Anthropic","host":"anthropic.com","taken":"4.12.2026","fact":"R3_BLACKMAIL_DATE"},"aisi":{"file":"assets/img/rc_aisi.png","w":1500,"h":526,"hl":[0.2313,0.4202,0.7687,0.6399],"outlet":"AI Security Institute","host":"aisi.gov.uk","taken":"4.12.2026","fact":"R3_AISI_DATE"},"bbcLawyer":{"file":"assets/img/rc_bbcLawyer.png","w":1500,"h":275,"hl":[0.0993,0.4,0.3648,0.6667],"outlet":"BBC News","host":"bbc.com","taken":"4.12.2026","fact":"D_ZD_BBC_LAWYER_BOGUS_CASES"}};
Object.keys(K.RECEIPTS).forEach(function (key) {
    const r = K.RECEIPTS[key];
    K.T['rc_' + key] = r.outlet + ' · ' + r.host + ' · צולם ב-' + r.taken;
  });
K.receipt = function (key, o) {
    const r = K.RECEIPTS[key]; if (!r) return '';
    o = o || {};
    const w = o.w || 560, hl = r.hl, pad = 0.6;
    const st = (o.s !== undefined ? ' data-s="' + o.s + '"' : '') + (o.out !== undefined ? ' data-out="' + o.out + '"' : '');
    return '<div class="rcpt' + (o.cls ? ' ' + o.cls : '') + (o.s !== undefined ? ' noshift' : '') + '" data-rc="' + key + '"' + st +
      ' style="--rcw:' + w + 'px;--tilt:' + (o.tilt === undefined ? -1.2 : o.tilt) + 'deg;--mkd:' + (o.d === undefined ? 0.55 : o.d) + 's">' +
      '<div class="rc-pg" style="aspect-ratio:' + r.w + ' / ' + r.h + '"><img src="' + r.file + '" alt="" draggable="false">' +
      '<i class="rc-mk" style="left:' + (hl[0] * 100 - pad).toFixed(2) + '%;width:' + ((hl[2] - hl[0]) * 100 + 2 * pad).toFixed(2) + '%;top:calc(' + (hl[3] * 100).toFixed(2) + '% + 3px)"></i></div>' +
      K.fixed('rc_' + key, 'rc-cap') + '</div>';
  };
K.SONG = window.SONG || null;
if (K.SONG) {
        K.T.songStyle = K.SONG.style_as_sent;
  }
K.fadeAudio = function (a, to, ms, done) {
    if (!a) return;
    cancelAnimationFrame(a._kfade || 0);
    const v0 = a.volume, t0 = performance.now();
    if (!ms) { try { a.volume = to; } catch (e) {} if (done) done(); return; }
    const tick = function () {
      const p = Math.min(1, (performance.now() - t0) / ms);
      try { a.volume = Math.max(0, Math.min(1, v0 + (to - v0) * p)); } catch (e) {}
      if (p < 1) a._kfade = requestAnimationFrame(tick); else { a._kfade = 0; if (done) done(); }
    };
    a._kfade = requestAnimationFrame(tick);
  };
K.song = {
    GUARD_MS: 3500, OUT_MS: 400,
    markup: function (src) {
      return '<audio class="ksong" data-song="1" src="' + src + '" preload="auto"></audio><div class="kshint"></div>';
    },
    aud: function (el) { return el.querySelector('audio[data-song]'); },
    st: function (el) { return el._ksong || (el._ksong = { raf: 0, last: 0, part: null, ending: false, done: true, out: false, ht: 0, wait: 0 }); },
    time: function (el) { const a = K.song.aud(el); return a ? a.currentTime : 0; },
    playing: function (el) { const a = K.song.aud(el), s = K.song.st(el); return !!a && !a.paused && !a.ended && !s.done && !s.ending && !s.out; },
    play: function (el, part, vol, onEnd) {
      const a = K.song.aud(el), s = K.song.st(el);
      if (!a) return;
      clearTimeout(s.wait);
      if (s.out) { s.wait = setTimeout(function () { K.song.play(el, part, vol, onEnd); }, K.song.OUT_MS + 40); return; }
      cancelAnimationFrame(s.raf);
      s.part = part; s.done = false; s.ending = false; s.failed = false;
      try { a.muted = false; } catch (e) {}
      K.fadeAudio(a, vol, 0);
      const seek = function () { try { if (Math.abs(a.currentTime - part.start) > 0.2) a.currentTime = part.start; } catch (e) {} };
      if (a.readyState >= 1) seek(); else a.addEventListener('loadedmetadata', seek, { once: true });
      try { const pr = a.play(); if (pr && pr.catch) pr.catch(function () { s.failed = true; }); } catch (e) { s.failed = true; }
      const tick = function () {
        if (s.done) return;
        const t = a.currentTime;
        if (!s.ending && t >= part.end - part.fade_s && t < part.end + 4) {
          s.ending = true;
          K.fadeAudio(a, 0, Math.max(60, Math.round((part.end - t) * 1000)), function () {
            try { a.pause(); } catch (e) {}
            s.done = true; s.ending = false;
            if (onEnd) onEnd();
          });
        }
        s.raf = requestAnimationFrame(tick);
      };
      s.raf = requestAnimationFrame(tick);
    },
    stop: function (el, ms) {
      const a = K.song.aud(el), s = K.song.st(el);
      clearTimeout(s.wait); cancelAnimationFrame(s.raf); s.done = true; s.ending = false;
      if (!a) return;
      if (!ms || a.paused) { K.fadeAudio(a, 0, 0); try { a.pause(); } catch (e) {} s.out = false; return; }
      s.out = true;
      K.fadeAudio(a, 0, ms, function () { try { a.pause(); } catch (e) {} s.out = false; });
    },
    guardNext: function (el, atPlayStep) {
      if (!atPlayStep || !K.song.playing(el)) return false;
      const s = K.song.st(el), now = Date.now(), h = el.querySelector('.kshint');
      if (now - s.last < K.song.GUARD_MS) { s.last = 0; if (h) h.classList.remove('on'); K.song.stop(el, K.song.OUT_MS); return false; }
      s.last = now;
      if (h) { h.classList.add('on'); clearTimeout(s.ht); s.ht = setTimeout(function () { h.classList.remove('on'); }, K.song.GUARD_MS); }
      return true;
    },
    pause: function (el) { const a = K.song.aud(el), s = K.song.st(el); if (!a || s.done) return; if (a.paused) { try { a.play(); } catch (e) {} } else { try { a.pause(); } catch (e) {} } },
    leave: function (el) { const h = el.querySelector('.kshint'); if (h) h.classList.remove('on'); K.song.stop(el, 350); }
  };
K.SFX_ON = true;
K.sfx = (function () {
    const LEVEL = 0.15;
    let ac = null, ringIv = 0, ringOut = null;
    function ctx() {
      try {
        if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); }
        if (ac.state === 'suspended') { const p = ac.resume(); if (p && p.catch) p.catch(function () {}); }
      } catch (e) { return null; }
      return ac;
    }
    function mediaBusy() {
      const m = document.querySelectorAll('audio, video');
      for (let i = 0; i < m.length; i++) if (!m[i].paused && !m[i].ended && m[i].currentTime > 0) return true;
      return false;
    }
    function may(o) { return K.SFX_ON && !!o && !!o.anim && !mediaBusy(); }
    function bus(c, g) { const n = c.createGain(); n.gain.value = LEVEL * (g || 1); n.connect(c.destination); return n; }
    function note(c, out, f, t, dur, vol) {
      [[1, 1], [2.01, 0.28], [3.97, 0.07]].forEach(function (p) {
        const os = c.createOscillator(), g = c.createGain();
        os.type = 'sine'; os.frequency.value = f * p[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * p[1]), t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        os.connect(g); g.connect(out); os.start(t); os.stop(t + dur + 0.05);
      });
    }
    const RING_MS = 2600, BURSTS = [[0, 380], [560, 940]];
    function ringCycle(c, out, t) {
      BURSTS.forEach(function (b) {
        const n = 8, step = (b[1] - b[0]) / 1000 / n;
        for (let i = 0; i < n; i++) note(c, out, i % 2 ? 1318.5 : 987.8, t + b[0] / 1000 + i * step, 0.22, 0.42);
      });
    }
    function stop() {
      if (ringIv) { clearInterval(ringIv); ringIv = 0; }
      if (ringOut && ac) { try { ringOut.gain.setTargetAtTime(0, ac.currentTime, 0.03); } catch (e) {} const o2 = ringOut; setTimeout(function () { try { o2.disconnect(); } catch (e) {} }, 400); }
      ringOut = null;
    }
    function ring(o, delayMs) {
      stop();
      if (!may(o)) return;
      const c = ctx(); if (!c) return;
      const out = bus(c, 1); ringOut = out;
      const t0 = c.currentTime + (delayMs || 0) / 1000;
      let n = 0;
      const one = function () {
        if (ringOut !== out) return;
        const t = t0 + n * RING_MS / 1000; n++;
        if (K.SFX_ON && !mediaBusy()) ringCycle(c, out, Math.max(t, c.currentTime + 0.01));
      };
      one(); one();
      ringIv = setInterval(one, RING_MS);
    }
    function chime(o) {
      if (!may(o)) return;
      const c = ctx(); if (!c) return;
      const out = bus(c, 1.1), t = c.currentTime + 0.02;
      note(c, out, 1174.7, t, 0.9, 0.5); note(c, out, 1568.0, t + 0.13, 1.3, 0.55);
      setTimeout(function () { try { out.disconnect(); } catch (e) {} }, 2200);
    }
    function stamp(o) {
      if (!may(o)) return;
      const c = ctx(); if (!c) return;
      const out = bus(c, 1.6), t = c.currentTime + 0.01;
      const len = Math.floor(c.sampleRate * 0.14), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const ns = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain();
      ns.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 900; g.gain.value = 0.9;
      ns.connect(lp); lp.connect(g); g.connect(out); ns.start(t);
      const os = c.createOscillator(), og = c.createGain();
      os.type = 'sine'; os.frequency.setValueAtTime(130, t); os.frequency.exponentialRampToValueAtTime(52, t + 0.18);
      og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.8, t + 0.006); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      os.connect(og); og.connect(out); os.start(t); os.stop(t + 0.3);
      setTimeout(function () { try { out.disconnect(); } catch (e) {} }, 800);
    }
    return { ring: ring, chime: chime, stamp: stamp, stop: stop, ringing: function () { return !!ringOut; }, RING_MS: RING_MS, BURSTS: BURSTS };
  })();
K.countUpSep = function (span, o, ms) {
    if (!span) return;
    const end = K.text(span.dataset.fact, span.dataset.part || 'value');
    const m = /^([^0-9-]*)(-?[0-9][0-9,]*(?:\.([0-9]+))?)(.*)$/.exec(end);
    if (!o || !o.anim || !m || m[2].indexOf(',') < 0) { K.countUp(span, o, ms); return; }
    const pre = m[1], post = m[4], dec = m[3] ? m[3].length : 0, target = parseFloat(m[2].replace(/,/g, ''));
    const fmt = function (v) { return pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + post; };
    const t0 = Date.now(); ms = ms || 1400;
    span.textContent = fmt(0);
    const iv = o.fx.every(30, function () {
      const p = Math.min(1, (Date.now() - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      if (p >= 1) { span.textContent = end; clearInterval(iv); return; }
      span.textContent = fmt(+(target * e).toFixed(dec));
    });
  };
K.RCZOOM = {"lund":[0.0306,0.0,0.9694,1.0],"oaiAgent":[0.1723,0.3973,0.8277,1.0],"bemyeyes":[0.0309,0.0,0.9691,1.0],"ucdavis24":[0.0808,0.0,0.9192,1.0],"oaiMonitor":[0.2533,0.6048,0.7467,1.0],"blackmail":[0.3022,0.5859,0.6874,1.0],"aisi":[0.0444,0.0,0.9556,1.0],"bbcLawyer":[0.0873,0.0,0.9127,1.0]};
K.receiptZoom = function (key, o) {
    const r = K.RECEIPTS && K.RECEIPTS[key], z = K.RCZOOM[key];
    o = o || {};
    if (!r) return '';
    if (!z) return K.receipt(key, o);
    const W = o.w || 560, IW = r.w, IH = r.h;
    const sc = W / ((z[2] - z[0]) * IW), Wi = IW * sc, Hi = IH * sc, Hz = (z[3] - z[1]) * IH * sc;
    const left = -z[0] * Wi, top = -z[1] * Hi, s0 = Math.min(W / Wi, Hz / Hi);
    const tx = (W - Wi * s0) / 2 - left, ty = (Hz - Hi * s0) / 2 - top;
    const zd = o.zd === undefined ? 0.9 : o.zd, hl = r.hl, pad = 0.6;
    const st = (o.s !== undefined ? ' data-s="' + o.s + '"' : '') + (o.out !== undefined ? ' data-out="' + o.out + '"' : '');
    return '<div class="rcpt rz4' + (o.cls ? ' ' + o.cls : '') + (o.s !== undefined ? ' noshift' : '') + '" data-rc="' + key + '"' + st +
      ' style="--rcw:' + W + 'px;--tilt:' + (o.tilt === undefined ? -1.2 : o.tilt) + 'deg;--zd:' + zd + 's;--mkd:' + (zd + 1.35).toFixed(2) + 's">' +
      '<div class="rc-pg"><div class="rz4-w" style="height:' + Hz.toFixed(1) + 'px">' +
      '<div class="rz4-in" style="left:' + left.toFixed(1) + 'px;top:' + top.toFixed(1) + 'px;width:' + Wi.toFixed(1) + 'px;height:' + Hi.toFixed(1) +
      'px;--z0:translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + s0.toFixed(4) + ')">' +
      '<img src="' + r.file + '" alt="" draggable="false">' +
      '<i class="rc-mk" style="left:' + (hl[0] * 100 - pad).toFixed(2) + '%;width:' + ((hl[2] - hl[0]) * 100 + 2 * pad).toFixed(2) + '%;top:calc(' + (hl[3] * 100).toFixed(2) + '% + 2px)"></i>' +
      '</div></div></div>' + K.fixed('rc_' + key, 'rc-cap') + '</div>';
  };
window.K = K;
})();
