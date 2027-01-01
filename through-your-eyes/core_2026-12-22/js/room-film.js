
(() => {
  'use strict';
  const scenes = window.RoomScenes = window.RoomScenes || {};
  const source = id => window.TALK.all().find(d => d.id === id);
  const occurrence = id => window.RoomItem?.id === id ? window.RoomItem : null;
  const text = v => typeof v === 'string' ? v.trim() : '';
  function labels(screen, slots) {
    for (const side of ['right', 'left']) {
      const card = screen.querySelector(side === 'right' ? '.rvr' : '.rvl');
      const slot = slots?.[side];
      const active = SpaceMedia.ok(slot?.url, 'film');
      screen.toggleAttribute('data-rf-' + side, active);
      let label = card.querySelector('.rf-replacement');
      if (!active) { label?.remove(); continue; }
      if (!label) {
        label = document.createElement('div');
        label.className = 'rf-replacement';
        label.innerHTML = '<div class="w"></div><div class="d"></div>';
        card.append(label);
      }
      const title = text(slot.label) || (side === 'right' ? 'הסרט מימין' : 'הסרט משמאל');
      const detail = text(slot.detail);
      label.querySelector('.w').textContent = title;
      label.querySelector('.d').textContent = detail;
      label.style.setProperty('--rf-label-size', (title.length > 26 ? 36 : title.length > 15 ? 43 : 63) + 'px');
      label.style.setProperty('--rf-detail-size', (detail.length > 99 ? 24 : detail.length > 68 ? 28 : 34) + 'px');
    }
  }
  function fit(el, start, maxH) {
    let size = start;
    el.style.fontSize = size + 'px';
    while (size > 18 && (el.scrollHeight > maxH || el.scrollWidth > el.clientWidth + 1)) {
      size -= 2;
      el.style.fontSize = size + 'px';
    }
  }
  function letter(screen, content, k) {
    const previous = screen.querySelector('.rf-authored');
    screen.toggleAttribute('data-rf-letter', !!content);
    if (!content) { previous?.remove(); return; }
    const page = previous || document.createElement('section');
    if (!previous) {
      page.className = 'rf-authored';
      page.innerHTML = '<article class="rf-custom-sheet"><b></b><div dir="auto"></div></article>' +
        '<aside class="rf-reader"><b></b><div dir="auto"></div></aside>' +
        '<div class="rf-scanner" aria-hidden="true"><i dir="auto"></i></div>';
      screen.append(page);
    }
    const original = text(content.original), translation = text(content.translation);
    const explanation = text(content.explanation);
    const copy = page.querySelector('article div');
    const reader = page.querySelector('aside div');
    page.dataset.beat = String(k);
    page.querySelector('article b').textContent = k === 3 ? 'התרגום' : 'המכתב';
    page.querySelector('aside b').textContent = ['לפני הקריאה', 'מצלמים ושואלים', 'התרגום', 'מה זה אומר בפועל?'][k];
    copy.textContent = k === 3 ? translation : original;
    reader.textContent = ['מה מבקשים כאן?', 'איך אפשר לומר את זה בשפה שלי?', translation, explanation][k];
    page.querySelector('.rf-scanner i').textContent = original;
    for (const node of [copy, reader]) {
      node.textContent = node.textContent.replace(/\n{3,}/g, '\n\n');
      node.style.whiteSpace = 'pre-line';
      const limit = node === copy ? 577 : 520;
      fit(node, node === copy ? 46 : 65, limit);
      if (node.scrollHeight > limit) { node.style.whiteSpace = 'normal'; fit(node, 38, limit); }
    }
  }
  function attach() {
    const films = source('07v'), letters = source('10b');
    if (!films || !letters || films._rfInstalled) return;
    films._rfInstalled = true;
    for (const video of films.el.querySelectorAll('.kfilm video.kfv')) {
      const still = video.parentElement.querySelector('.kfstill');
      video.addEventListener('timeupdate', () => {
        if (still.classList.contains('on') && !video.paused && !video.ended && video.currentTime > .2) {
          still.classList.remove('on');
        }
      });
    }
    const filmsStep = films.step;
    films.step = function (el, k, options) {
      labels(el, occurrence('07v')?.mediaSlots);
      return filmsStep.call(this, el, k, options);
    };
    const lettersStep = letters.step;
    letters.step = function (el, k, options) {
      const content = occurrence('10b')?.letter;
      if (content) letters.leave(el);
      letter(el, content, k);
      if (!content) return lettersStep.call(this, el, k, options);
    };
  }
  if (window.TALK && source('07v') && source('10b')) attach();
  else document.addEventListener('DOMContentLoaded', attach, { once: true });
  scenes['07v'] = ({screen, root, item}) => {
    root.classList.add('rf-theatre');
    root.setAttribute('data-ambient','');
    root.innerHTML = '<div class="rf-backdrop"></div><div class="rf-haze"></div>' +
      '<div class="rf-floor"></div><div class="rf-foot rf-right"></div><div class="rf-foot rf-left"></div>';
    labels(screen, item?.mediaSlots);
    return {
      step(k) { screen.dataset.rfShot = String(k); },
      destroy() { delete screen.dataset.rfShot; }
    };
  };
  scenes['10b'] = ({screen, root}) => {
    root.classList.add('rf-desk');
    root.setAttribute('data-ambient','');
    root.innerHTML = '<div class="rf-backdrop"></div><div class="rf-wood"></div>' +
      '<div class="rf-blotter"></div><div class="rf-pen"><i></i></div><div class="rf-light"></div>';
    return {
      step(k) { screen.dataset.rfShot = String(k); },
      destroy() { delete screen.dataset.rfShot; }
    };
  };
})();
