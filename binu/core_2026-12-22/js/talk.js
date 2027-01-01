
(function () {
  'use strict';
  const NEXT_SIDE = 'left';
  const SC = [];
  const EXTRA = [];
  const ALL = () => SC.concat(EXTRA);
  const stage = document.getElementById('stage');
  const host = document.getElementById('screens');
  const overlay = document.getElementById('overlay');
  const blackEl = document.getElementById('black');
  const progEl = document.getElementById('progress');
  let cur = -1, k = 0, busy = false, queued = null, timers = [];
  let variant = (/[?&]v=b\b/.test(location.search) ? 'b' : 'a');
  let ACTS = ['Part 1'];
  const S = { els: {} };
  const ALL_MODE = /[?&]all=1\b/.test(location.search);
  function skipped(d) { return !!d.skip && !ALL_MODE; }
  function nextIdx(i) { let j = i + 1; while (j < SC.length && skipped(SC[j])) j++; return j; }
  function prevIdx(i) { let j = i - 1; while (j > 0 && skipped(SC[j])) j--; return j; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function boldMarked(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); }
  function fit() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    if (!(s > 0) || (stage.dataset.scale === String(s) && stage.style.transform)) return;
    stage.style.transform = 'translate(' + (-960 * s) + 'px,' + (-540 * s) + 'px) scale(' + s + ')';
    stage.dataset.scale = s;
  }
  window.addEventListener('resize', fit);
  if (window !== parent && window.ResizeObserver) new ResizeObserver(fit).observe(document.documentElement);
  const AMBIENT_MS = 20000;
  let live = {};
  const clearIntervalNative = window.clearInterval.bind(window);
  window.clearInterval = function (id) { delete live[id]; return clearIntervalNative(id); };
  function later(ms, fn) {
    const t = setTimeout(function () { delete live[t]; fn(); }, ms);
    timers.push(t); live[t] = { kind: 'later', ms: ms }; return t;
  }
  function clearTimers() { timers.forEach(function (t) { clearTimeout(t); clearIntervalNative(t); }); timers = []; live = {}; }
  const fx = {
    later: later,
    every: function (ms, fn) {
      const iv = setInterval(function () { fn(function () { clearInterval(iv); }); }, ms);
      timers.push(iv); live[iv] = { kind: 'every', ms: ms }; return iv;
    },
    type: function (el, text, cps, done) {
      cps = cps || 28; el.textContent = ''; el.classList.add('caret');
      let i = 0;
      const iv = setInterval(function () {
        i++; el.textContent = text.slice(0, i);
        if (i >= text.length) { clearInterval(iv); el.classList.remove('caret'); if (done) done(); }
      }, 1000 / cps);
      timers.push(iv); live[iv] = { kind: 'type', ms: 0 };
    },
    words: function (el, text, gap, start) {
      el.innerHTML = '';
      text.split(' ').forEach(function (w, i) {
        const sp = document.createElement('span'); sp.className = 'word';
        sp.style.animationDelay = ((start || 0) + i * (gap || 0.09)) + 's';
        sp.textContent = w; el.appendChild(sp);
        el.appendChild(document.createTextNode(' '));
      });
    },
    esc: esc, boldMarked: boldMarked
  };
  function presentingAnims(d) {
    let as = [];
    try { as = d.el.getAnimations({ subtree: true }); } catch (e) { return []; }
    return as.filter(function (a) {
      if (a.playState !== 'running' && a.playState !== 'pending') return false;
      const tg = a.effect && a.effect.target;
      if (!tg || tg === d.el) return false;
      if (tg.closest && tg.closest('[data-ambient]')) return false;
      let tm; try { tm = a.effect.getComputedTiming(); } catch (e) { return false; }
      return isFinite(tm.endTime) && tm.endTime <= AMBIENT_MS;
    });
  }
  function presenting(d) {
    if (!d) return false;
    for (const id in live) { const e = live[id]; if (e.kind !== 'later' || e.ms <= AMBIENT_MS) return true; }
    return presentingAnims(d).length > 0;
  }
  function filmPlaying(d) {
    const vs = d.el.querySelectorAll('video');
    for (let i = 0; i < vs.length; i++) if (!vs[i].paused && !vs[i].ended) return true;
    return false;
  }
  function finishStep(d) {
    clearTimers();
    applyStep(d, k, false, k);
    presentingAnims(d).forEach(function (a) { try { a.finish(); } catch (e) {} });
    hud();
  }
  function screen(def) {
    def.clicks = def.clicks || 0;
    (def.extra ? EXTRA : SC).push(def);
    return def;
  }
  function build() {
    ALL().forEach(function (d, idx) {
      const el = document.createElement('section');
      el.className = 'screen' + (d.cls ? ' ' + d.cls : ''); el.id = 's' + d.id; el.dataset.theme = d.theme || 'paper'; el.dataset.act = String(d.act || 0);
      el.innerHTML = window.NEARBY.far((typeof d.html === 'function') ? d.html(el) : d.html);
      host.appendChild(el);
      d.el = el; d.idx = idx;
      if (d.init) d.init(el, d);
    });
  }
  function reveal(el, kk) {
    el.querySelectorAll('[data-s]').forEach(function (n) {
      const s = +n.dataset.s, o = +(n.dataset.out || 999);
      n.classList.toggle('in', kk >= s && kk < o);
      n.classList.toggle('out', kk >= o);
    });
  }
  const E = 'cubic-bezier(.16,.72,.24,1)';
  function kf(kind, dir) {
    const d = dir >= 0 ? 1 : -1;
    switch (kind) {
      case 'depth': return [[{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.94)' }], [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'scale(1)' }]];
      case 'rise': return [[{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(' + (-5 * d) + '%)' }], [{ opacity: 0, transform: 'translateY(' + (6 * d) + '%)' }, { opacity: 1, transform: 'none' }]];
      case 'pan': return [[{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: 'translateX(' + (-8 * d) + '%)' }], [{ opacity: 0, transform: 'translateX(' + (8 * d) + '%)' }, { opacity: 1, transform: 'none' }]];
      case 'flip': return [[{ opacity: 1, transform: 'rotateY(0)' }, { opacity: 0, transform: 'rotateY(' + (-70 * d) + 'deg)' }], [{ opacity: 0, transform: 'rotateY(' + (70 * d) + 'deg)' }, { opacity: 1, transform: 'none' }]];
      case 'page': return [[{ opacity: 1, transform: 'rotateY(0)', filter: 'brightness(1)' }, { opacity: 0, transform: 'rotateY(' + (-100 * d) + 'deg)', filter: 'brightness(.7)' }], [{ opacity: 1, transform: 'translateX(' + (3 * d) + '%)' }, { opacity: 1, transform: 'none' }]];
      case 'zoom': return [[{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.82)' }], [{ opacity: 0, transform: 'scale(1.28)' }, { opacity: 1, transform: 'scale(1)' }]];
      default: return [[{ opacity: 1 }, { opacity: 0 }], [{ opacity: 0 }, { opacity: 1 }]];
    }
  }
  let studioSwapGeneration=0;
  function swap(from, to, dir, kind, instant) {
    const generation=++studioSwapGeneration;
    const fe = from && from.el, te = to.el;
    if (instant || !fe) {
      if (fe) fe.classList.remove('active');
      te.classList.add('active'); busy = false; flushQueue(); return;
    }
    const dur = kind === 'fade' || kind === 'dawn' ? 1500 : 1250;
    const keys = kf(kind === 'dawn' ? 'fade' : kind, dir);
    busy = true;
    te.classList.add('entering'); fe.classList.add('leaving');
    te.style.zIndex = 3; fe.style.zIndex = 2;
    if (kind === 'page') { fe.style.transformOrigin = dir >= 0 ? 'left center' : 'right center'; }
    const a1 = fe.animate(keys[0], { duration: dur, easing: E, fill: 'forwards' });
    const a2 = te.animate(keys[1], { duration: dur, easing: E, fill: 'forwards' });
    Promise.all([a1.finished, a2.finished]).then(function () {
      a1.cancel(); a2.cancel();
      if (generation!==studioSwapGeneration) return;
      fe.classList.remove('leaving', 'active'); te.classList.remove('entering'); te.classList.add('active');
      fe.style.zIndex = ''; te.style.zIndex = ''; fe.style.transformOrigin = '';
      busy = false; flushQueue();
    }).catch(function () { if(generation===studioSwapGeneration){busy = false; flushQueue();} });
  }
  function applyStep(d, kk, anim, prev) {
    reveal(d.el, kk);
    if (d.step) d.step(d.el, kk, { anim: anim, prev: prev, fx: fx, variant: variant });
  }
  function setHash(d) { try { history.replaceState(null, '', '#' + d.id + '.' + k); } catch (e) {} }
  function go(i, kk, dir, instant) {
    if (window.studio) fit();
    const list = ALL();
    if (i < 0 || i >= list.length) return;
    const to = list[i], from = cur >= 0 ? list[cur] : null;
    window.NEARBY.near(to.el);
    if (instant && window.studio && busy) {
      studioSwapGeneration++; queued = null; busy = false;
      for (const s of list) {
        const el=s.el;
        if (!el) continue;
        if (el.matches('.entering,.leaving')) {
          for (const animation of el.getAnimations()) animation.cancel();
          el.classList.remove('entering','leaving');
          el.style.zIndex='';el.style.transformOrigin='';
        }
        el.classList.toggle('active',s===to);
      }
    }
    clearTimers();
    if (from && from !== to) { if (from.leave) from.leave(from.el); }
    const same = from === to;
    if (!same) {
      if (to.enter) to.enter(to.el, { fx: fx, back: dir < 0 });
      swap(from, to, dir, to.trans || 'fade', instant || !from);
    }
    cur = i; k = kk;
    applyStep(to, kk, !instant && !(dir < 0), null);
    document.body.classList.toggle('theme-night', (to.theme || 'paper') === 'night');
    letterbox(to);
    hud();
    setHash(to);
  }
  function letterbox(d) {
    let c = '';
    try {
      const b = getComputedStyle(d.el).backgroundColor;
      if (b && !/^rgba\(\s*0,\s*0,\s*0,\s*0\)$|^transparent$/.test(b)) c = b;
    } catch (e) {}
    if (!c) c = (d.theme || 'paper') === 'night' ? getComputedStyle(document.documentElement).getPropertyValue('--night') : getComputedStyle(document.documentElement).getPropertyValue('--paper');
    document.documentElement.style.backgroundColor = c; document.body.style.backgroundColor = c;
    document.body.dataset.ground = c;
  }
  function hud() {
    const d = ALL()[cur];
    const showProg = !d.extra && d.progress !== false;
    progEl.classList.toggle('on', showProg);
    progEl.classList.toggle('hide', !!d.hideProgress);
    while (progEl.children.length < ACTS.length) { progEl.appendChild(document.createElement('i')); }
    Array.prototype.forEach.call(progEl.children, function (c, i) { c.classList.toggle('on', i < (d.act || 0)); c.classList.toggle('cur', i === (d.act || 0)); });
    if (window.studio) window.studio.paint(d, k, notesFor(d));
  }
  function flushQueue() {
    if (!queued) return;
    const q = queued; queued = null;
    setTimeout(function () {
      if (q === 'p') { prev(); return; }
      if (overlay.classList.contains('on')) return;
      const d = ALL()[cur];
      if (d && !filmPlaying(d) && presenting(d)) finishStep(d);
    }, 60);
  }
  function next() {
    if (overlay.classList.contains('on')) { closeCard(); return; }
    if (busy) { queued = 'f'; return; }
    const d = ALL()[cur];
    const film = filmPlaying(d);
    if (d.guardNext && d.guardNext(d.el, k, fx)) return;
    if (!film && presenting(d)) { finishStep(d); return; }
    if (k < d.clicks) { clearTimers(); const p = k; k++; applyStep(d, k, true, p); hud(); setHash(d); return; }
    if (window.studio && window.studio.edge(d, 1)) return;
    if (d.extra) { if (d.ret) goRet(d.ret, 1); return; }
    { const nx = nextIdx(cur); if (nx < SC.length) go(nx, 0, 1); }
  }
  function goRet(ref, dir) {
    const m = /^([A-Za-z0-9]+)(?:\.(\d+))?$/.exec(ref), idx = m ? ALL().findIndex(function (d) { return d.id === m[1]; }) : -1;
    if (idx >= 0) go(idx, m[2] ? +m[2] : 0, dir);
  }
  function setStep(kk, anim) {
    const d = ALL()[cur]; if (!d || kk < 0 || kk > d.clicks || kk === k) return;
    clearTimers(); const p = k; k = kk; applyStep(d, k, anim !== false && kk === p + 1, p); hud(); setHash(d);
  }
  function prev() {
    if (overlay.classList.contains('on')) { closeCard(); return; }
    if (busy) { queued = 'p'; return; }
    const d = ALL()[cur];
    if (d.guardPrev && d.guardPrev(d.el, k, fx)) return;
    if (k > 0) { clearTimers(); const p = k; k--; applyStep(d, k, false, p); hud(); setHash(d); return; }
    if (window.studio && window.studio.edge(d, -1)) return;
    if (d.extra) { if (d.ret) goRet(d.ret, -1); else go(SC.length - 1, SC[SC.length - 1].clicks, -1); return; }
    if (cur > 0) { const pj = prevIdx(cur); const pd = SC[pj]; go(pj, pd.clicks, -1); }
  }
  function authorsHtml(a) {
    const parts = a.map(function (x) { const m = /^\*\*(.+?)\*\*(\*?)$/.exec(x); return m ? '<b>' + esc(m[1]) + '</b>' + m[2] : esc(x); });
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return parts[0] + ' &amp; ' + parts[1];
    return parts.slice(0, -1).join(', ') + ', &amp; ' + parts[parts.length - 1];
  }
  function cardImg(c) {
    if (c.cover && c.ckind === 'cover') return '<div class="cv"><img src="assets/covers/' + c.cover + '" alt=""></div>';
    if (c.cover) return '<div class="cv tile" style="background:#' + c.brand + '"><div style="background:#fff;padding:20px"><img src="assets/covers/' + c.cover + '" alt=""></div></div>';
    return '<div class="cv tile" style="background:#4A5568;color:#fff;padding:40px;font:600 26px/1.2 Inter,sans-serif">' + esc(c.venue) + '</div>';
  }
  function openCard(id) {
    const c = (window.WALLDATA || { cards: {} }).cards[id]; if (!c) return;
    const star = c.authors.some(function (a) { return /\*$/.test(a); });
    const status = ({ published: 'Published', 'under review': 'Under review', preprint: 'Preprint', accepted: 'Accepted' })[c.status] || c.status;
    let doiLine;
    if (c.doi) doiLine = 'DOI: ' + esc(c.doi);
    else if (c.preprint_doi) doiLine = 'Preprint DOI: ' + esc(c.preprint_doi);
    else doiLine = 'DOI: none yet (' + esc(status.toLowerCase()) + ')';
    const html =
      cardImg(c) +
      '<div class="info"><div class="k">' + esc(status) + (c.year ? ' · ' + c.year : '') + '</div>' +
      '<h3>' + esc(c.title) + '</h3>' +
      '<p>' + authorsHtml(c.authors) + '</p>' +
      '<p class="meta"><i>' + esc(c.venue) + '</i>' + (c.year ? ', ' + c.year : '') + (c.vp ? ', ' + esc(c.vp) : '') + '</p>' +
      '<p class="meta"><b>' + (c.IF ? 'Impact factor ' + esc(c.IF) : 'No impact factor') + '</b> &nbsp;·&nbsp; ' + doiLine + '</p>' +
      (star ? '<p class="meta">* equal contribution</p>' : '') + '</div>';
    overlay.querySelector('.pane').innerHTML = html;
    overlay.classList.add('on');
  }
  function closeCard() { overlay.classList.remove('on'); }
  overlay.addEventListener('click', closeCard);
  function clean(t) {
    return String(t).replace(/\[לאלעד\]\s*/g, '').replace(/\[לאלעד[^\]]*\]\s*/g, '').replace(/[ \t]{2,}/g, ' ').trim();
  }
  function notesFor(d) {
    const n = originalNotesFor(d);
    return window.studio ? window.studio.notes(d,n) : n;
  }
  function originalNotesFor(d) {
    const nb = (window.NOTES || {})[d.id]; if (!nb) return { steps: [], aside: [] };
    const raw = (d.variants && variant === 'b' && nb.length > 1) ? nb[1] : nb[0];
    return { steps: (raw.steps || []).map(clean), aside: (raw.aside || []).map(function (a) { return String(a).split('לאלעד')[0].trim(); }).filter(Boolean).map(clean) };
  }
  const SIDE_KEY = { right: 'ArrowRight', left: 'ArrowLeft' };
  const NEXT = [SIDE_KEY[NEXT_SIDE], 'ArrowDown', 'PageDown', ' ', 'Enter'];
  const PREV = [SIDE_KEY[NEXT_SIDE === 'right' ? 'left' : 'right'], 'ArrowUp', 'PageUp', 'Backspace'];
  function closeTop() {
    if (blackEl.classList.contains('on')) { blackEl.classList.remove('on'); return true; }
    return false;
  }
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key;
    { const dk = ALL()[cur]; if (dk && dk.onKey && !overlay.classList.contains('on') && dk.onKey(dk.el, e)) { e.preventDefault(); return; } }
    if (NEXT.indexOf(key) >= 0) { e.preventDefault(); if (closeTop()) return; next(); return; }
    if (PREV.indexOf(key) >= 0) { e.preventDefault(); if (closeTop()) return; prev(); return; }
    let lk = key.toLowerCase();
    if (!/^[a-z]$/.test(lk) && /^Key[A-Z]$/.test(e.code || '')) lk = e.code.slice(3).toLowerCase();
    if (lk === 'f') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () {}); }
    else if (lk === 'b' || key === '.' || e.code === 'Period') { blackEl.classList.toggle('on'); }
    else if (lk === 'r') { const idx = ALL().findIndex(function (d) { return d.id === 'R'; }); go(idx, 0, 1); }
    else if (key === 'Home') { go(0, 0, -1, true); }
    else if (key === 'Escape') { if (overlay.classList.contains('on')) closeCard(); else if (blackEl.classList.contains('on')) blackEl.classList.remove('on'); }
    else if (lk === 'k') { const d = ALL()[cur]; if (d.pause) d.pause(d.el); }
  });
  document.addEventListener('pointerup', function (e) {
    if (e.pointerType !== 'touch') return;
    if (overlay.classList.contains('on') || e.target.closest('#overlay, #map, .pcard, a, button')) return;
    if (blackEl.classList.contains('on')) { blackEl.classList.remove('on'); return; }
    const backThird = NEXT_SIDE === 'right' ? e.clientX < window.innerWidth / 3 : e.clientX > window.innerWidth * 2 / 3;
    if (backThird) prev(); else next();
  });
  (function () {
    const BACK_SIDE = NEXT_SIDE === 'right' ? 'left' : 'right';
    const st = document.createElement('style');
    st.textContent = '.navarrow{position:fixed;bottom:18px;z-index:60;width:54px;height:54px;border-radius:50%;border:1px solid rgba(126,81,13,.5);' +
      'background:rgba(245,238,223,.92);color:#5C3A06;direction:ltr;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:.85;' +
      'transition:opacity .4s;padding:0;box-shadow:0 2px 8px rgba(0,0,0,.12)}.navarrow:hover{opacity:1;background:#F5EEDF}.navarrow svg{display:block}' +
      '#navprev{' + BACK_SIDE + ':18px}#navnext{' + NEXT_SIDE + ':18px}body.hide-cursor .navarrow{opacity:0;pointer-events:none}' +
      '@media (hover:none){.navarrow{display:none}}';
    document.head.appendChild(st);
    const chev = function (d) {
      return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="' + d + '" fill="none" ' +
        'stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    };
    const POINT_LEFT = 'M15 5 L8 12 L15 19', POINT_RIGHT = 'M9 5 L16 12 L9 19';
    [['navprev', chev(NEXT_SIDE === 'right' ? POINT_LEFT : POINT_RIGHT), 'הקודם', function () { prev(); }],
     ['navnext', chev(NEXT_SIDE === 'right' ? POINT_RIGHT : POINT_LEFT), 'הבא', function () { next(); }]].forEach(function (a) {
      const b = document.createElement('button');
      b.id = a[0]; b.className = 'navarrow'; b.type = 'button'; b.dir = 'ltr'; b.innerHTML = a[1]; b.setAttribute('aria-label', a[2]);
      b.addEventListener('click', function (e) {
        e.stopPropagation(); b.blur();
        if (overlay.classList.contains('on')) { closeCard(); return; }
        if (closeTop()) return;
        a[3]();
      });
      document.body.appendChild(b);
    });
  })();
  let idleT;
  function wake() { document.body.classList.remove('hide-cursor'); clearTimeout(idleT); idleT = setTimeout(function () { document.body.classList.add('hide-cursor'); }, 3000); }
  document.addEventListener('mousemove', wake);
  window.TALK = {
    studioNotes: originalNotesFor,
    studioStop: function () {
      clearTimers();
      const d = ALL()[cur]; if (d && d.leave) d.leave(d.el);
    },
    studioClose: function () {
      if (overlay.classList.contains('on')) closeCard();
      [blackEl].forEach(function (el) { el.classList.remove('on'); });
    },
    studioActs: function () { return ACTS.slice(); },
    screen: screen, fx: fx, esc: esc, boldMarked: boldMarked, openCard: openCard, closeCard: closeCard, S: S,
    acts: function (list) { ACTS = list; },
    all: ALL,
    go: function (id, kk, anim) { const idx = ALL().findIndex(function (d) { return d.id === id; }); go(idx, kk || 0, 1, !anim); },
    setStep: setStep,
    next: next, prev: prev, nextSide: NEXT_SIDE,
    state: function () { const d = ALL()[cur]; return { id: d.id, k: k, clicks: d.clicks, busy: busy, presenting: presenting(d) }; },
    get variant() { return variant; },
    start: function () {
      fit(); build();
      let i = 0, kk = 0;
      const m = /^#(\w+)\.(\d+)$/.exec(location.hash || '');
      if (m) { const idx = ALL().findIndex(function (d) { return d.id === m[1]; }); if (idx >= 0) { i = idx; kk = +m[2]; } }
      go(i, kk, 1, true);
      wake();
    }
  };
})();
