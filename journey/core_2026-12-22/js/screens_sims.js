
(function () {
'use strict';
const T = TALK, K = window.K, D = window.SIM_DATA || {}, META = window.SIM_META || { order: [] };
const esc = T.esc;
window.NOTES = window.NOTES || {};
function goRef(ref) {
    const m = /^([A-Za-z0-9]+)(?:\.(\d+))?$/.exec(ref);
    if (m) T.go(m[1], m[2] ? +m[2] : 0, true);
  }
function bindGo(el) {
    el.addEventListener('click', function (e) {
      const b = e.target.closest('[data-go]');
      if (!b) return;
      e.stopPropagation(); b.blur(); goRef(b.getAttribute('data-go'));
    });
  }
function note(id, steps) { window.NOTES[id] = [{ head: 'Notes.', steps: steps.map(function () { return ''; }), aside: [] }]; }
const seen = {};
T.S.simsFilmSeen = seen;
const filmDef = {};
const autoAfter = {};
function openFilm(id, from) {
    const s = D[id], d = filmDef[id];
    if (!d) return;
    d.ret = from === 'live' ? '29l.0' : s.screen_id + '.1';
    d.back = from === 'live' ? '29l.0' : s.screen_id + '.0';
    if (from === 'rec') { seen[id] = true; autoAfter[id] = !!(T.S['sim_' + id] && T.S['sim_' + id]().auto); }
    T.go(s.film.screen_id, 1, true);
  }
T.screen({
    id: '29l', extra: true, ret: '29.1', act: 8, theme: 'paper', cls: 'sims29 sims-live', title: 'תרגול לייב', time: '', clicks: 0, trans: 'depth',
    html: function () {
      const cards = META.order.map(function (id) {
        const s = D[id];
        return '<div class="lc" data-sim="' + id + '"><div class="lc-n">' + esc(s.name) + '</div><div class="lc-l">' + esc(s.live_line) + '</div>' + (s.credit ? '<div class="lc-cr">' + esc(s.credit) + '</div>' : '') +
          (s.film ? '<button type="button" class="lc-film" data-film="' + id + '">הסרטון</button>' : '') +
          (s.live.sample_paper ? '<button type="button" class="lc-copy" data-copy="' + id + '">העתק נייר לדוגמה</button>' : '') +
          '<a class="lc-go" href="' + esc(s.live.url) + '" target="_blank" rel="noopener">פתיחת הסימולציה</a></div>';
      }).join('');
      return '<div class="sims-top"><div class="sims-title">תרגול לייב</div><div class="sims-net">דורש אינטרנט</div></div>' +
        '<div class="lcs">' + cards + '</div>' +
        '<button type="button" class="sims-back" data-go="29.1">חזרה</button>';
    },
    init: function (el) {
      bindGo(el);
      el.addEventListener('click', function (e) {
        const f = e.target.closest('.lc-film');
        if (!f) return;
        e.stopPropagation(); f.blur(); openFilm(f.getAttribute('data-film'), 'live');
      });
      el.addEventListener('click', function (e) {
        const b = e.target.closest('.lc-copy');
        if (!b) return;
        e.stopPropagation(); b.blur();
        const txt = D[b.getAttribute('data-copy')].live.sample_paper;
        const done = function () { b.textContent = 'הועתק'; b.classList.add('done'); setTimeout(function () { b.textContent = 'העתק נייר לדוגמה'; b.classList.remove('done'); }, 2500); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { fallback(txt); done(); });
        else { fallback(txt); done(); }
      });
      function fallback(txt) {
        const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0;left:0;top:0';
        document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (err) { } ta.remove();
      }
    },
    step: function () { }
  });
note('29l', [META.say_live || '']);



})();
