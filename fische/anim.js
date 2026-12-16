// Animations (copied from /französischaberschöner): watches the page and adds motion when things change.
// It never changes what the page does: it only adds and removes CSS classes, counts numbers up and drops confetti.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  const replay = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  // children of these come in one after another whenever they are filled again
  const STAGGER = ['#info', '#info-list', '#word-list', '.steps-list', '.verb-summary', '#summary', '#quiz-done-list', '#cards-setup', '.quiz-options', '#ask-choices', '#vc-form', '#sim-form', '#conj-form'];
  function stagger(el) {
    if (!el) return;
    [...el.children].forEach((c, i) => c.style.setProperty('--i', i));
    replay(el, 'stagger');
  }
  function chips(el) { [...el.querySelectorAll('.chip')].forEach((c, i) => c.style.setProperty('--i', i)); }

  // numbers in the summaries count up from 0
  function countUp(root) {
    for (const b of root.querySelectorAll('.verb-summary b, #summary b')) {
      // each number once: the page writes new elements for new numbers, and our own counting must not start it again
      if (b.dataset.counted) continue;
      const to = parseInt(b.textContent, 10);
      b.dataset.counted = '1';
      if (!Number.isFinite(to) || to <= 0) continue;
      const start = performance.now(), dur = Math.min(900, 300 + to * 8);
      replay(b, 'counting');
      const step = now => {
        const t = Math.min(1, (now - start) / dur), v = Math.round(to * (1 - Math.pow(1 - t, 3)));
        b.textContent = String(v);
        if (t < 1) requestAnimationFrame(step); else b.textContent = String(to);
      };
      requestAnimationFrame(step);
    }
  }

  // confetti when a run went perfectly
  function confetti() {
    const box = document.createElement('div');
    box.className = 'confetti';
    const colors = ['#5b8cff', '#ff78aa', '#50d2aa', '#ffc94d', '#b98cff'];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement('i');
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--x', `${(Math.random() - .5) * 220}px`);
      p.style.setProperty('--r', `${(Math.random() - .5) * 1080}deg`);
      p.style.setProperty('--d', `${1.3 + Math.random() * 1.2}s`);
      p.style.animationDelay = `${Math.random() * .25}s`;
      box.append(p);
    }
    document.body.append(box);
    setTimeout(() => box.remove(), 3000);
  }
  const perfectText = s => /Perfekt|fehlerfrei|Alle .* gewusst|Alles richtig|Alle Wörter gelernt|Alle Fische gelernt|Alle Verben gelernt|Alle Gruppen gelernt/.test(s)
    || (() => { const m = s.match(/(\d+) von (\d+) (richtig|gewusst)/); return m && m[1] === m[2]; })();

  // a screen appears: slide it in, stagger what is in it, count numbers, celebrate perfect results
  function screenShown(screen) {
    replay(screen, 'is-entering');
    for (const sel of STAGGER) screen.querySelectorAll(sel).forEach(stagger);
    countUp(screen);
    chips(screen);
    const title = screen.querySelector('h2');
    if (title && /done/.test(screen.id) && perfectText(title.textContent + ' ' + (screen.querySelector('p')?.textContent || ''))) setTimeout(confetti, 250);
  }

  // a verdict is written: bounce it; right → glow the card, wrong → shake the answer
  function verdict(el) {
    if (!el.textContent.trim()) return;
    replay(el, 'pop');
    const screen = el.closest('.screen');
    const right = el.dataset.result === 'right';
    if (right) {
      replay(screen.querySelector('.card') || el, 'glow-right');
      if (/Perfekt/.test(el.textContent)) confetti();
    } else {
      const target = screen.querySelector('#ask-input:not([hidden]), #quiz-input, .conj-form, .sim-form, .choices, .quiz-options');
      if (target && target.offsetParent) replay(target, 'shake');
    }
  }

  // ---------- the sliding highlight in segmented controls ----------
  const sliders = new Map();   // container → slider element
  function place(box, move) {
    const slider = sliders.get(box), on = box.querySelector(':scope > button[aria-pressed="true"]');
    if (!slider) return;
    if (!on || !box.offsetParent) { slider.style.opacity = '0'; return; }
    // layout positions (not screen positions), so a screen that is still sliding in doesn't shift it
    if (!on.offsetWidth) return;
    slider.classList.toggle('no-move', !move || slider.style.opacity === '0');
    slider.style.opacity = '1';
    slider.style.width = `${on.offsetWidth}px`; slider.style.height = `${on.offsetHeight}px`;
    slider.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`;
    slider.style.borderRadius = getComputedStyle(on).borderRadius;
  }
  function sliderFor(box) {
    if (sliders.has(box)) return;
    const slider = document.createElement('span');
    slider.className = 'seg-slider'; slider.style.opacity = '0'; slider.setAttribute('aria-hidden', 'true');
    box.prepend(slider); box.classList.add('has-slider');
    sliders.set(box, slider);
    // choosing a button makes it bold, which can change the row's width (Alle / NEFUI 2 / WIC): keep sliding then,
    // instead of jumping; only the very first placement (still invisible) jumps
    new ResizeObserver(() => place(box, slider.style.opacity === '1')).observe(box);
    requestAnimationFrame(() => place(box, false));
  }
  const watchSegmented = () => document.querySelectorAll('.segmented').forEach(sliderFor);

  function setup() {
    watchSegmented();
    // a button gets chosen: slide there; a control appears: jump there
    new MutationObserver(list => {
      const boxes = new Set(), shown = new Set();
      for (const m of list) {
        const box = m.target.closest?.('.segmented');
        if (box && sliders.has(box)) boxes.add(box);
        if (m.attributeName === 'hidden') m.target.querySelectorAll?.('.segmented').forEach(b => sliders.has(b) && requestAnimationFrame(() => place(b, false)));
        // a part of the page comes back (Karten → Vokabeln: the counts, the three steps, the cards setup): play its
        // entrance again. Browsers differ on restarting an animation after display: none (Safari may not), so do it here.
        if (m.attributeName === 'hidden' && !m.target.hidden && !m.target.classList.contains('screen')) shown.add(m.target);
      }
      for (const el of shown) {
        if (!el.offsetParent) continue;
        for (const host of [el, ...el.querySelectorAll(STAGGER.join(','))]) if (host.matches(STAGGER.join(','))) stagger(host);
        if (el.matches('#summary, .verb-summary') || el.querySelector('#summary, .verb-summary')) countUp(el.closest('.screen') || document);
      }
      for (const box of boxes) place(box, true);
    }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['aria-pressed', 'hidden'] });
    const screens = [...document.querySelectorAll('.screen')];
    // screens: the page shows one by taking away `hidden`
    const seen = new MutationObserver(list => {
      for (const m of list) if (m.attributeName === 'hidden' && !m.target.hidden) screenShown(m.target);
    });
    for (const s of screens) seen.observe(s, { attributes: true, attributeFilter: ['hidden'] });

    // contents refilled while a screen stays open (tabs, lists, the next card)
    const refill = new MutationObserver(list => {
      const done = new Set();
      watchSegmented();   // controls drawn later (inside the cards setup, the info pages)
      for (const m of list) {
        const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
        if (!el) continue;
        if (el.closest?.('.segmented') || [...m.addedNodes].some(n => n.classList?.contains('seg-slider'))) continue;
        const host = STAGGER.map(sel => el.closest(sel)).find(Boolean);
        if (host && !done.has(host) && m.type === 'childList' && host === el) { done.add(host); stagger(host); }
        if (el.matches?.('.side, .quiz-q') && !done.has(el)) { done.add(el); replay(el, 'is-new'); }
        if (el.matches?.('.verdict') && !done.has(el)) { done.add(el); verdict(el); }
        if (el.closest?.('#summary, .verb-summary')) countUp(el.closest('.screen') || document);
        if (el.matches?.('.chips')) chips(el);
      }
    });
    refill.observe(document.body, { childList: true, subtree: true, characterData: true });

    // the first screen
    const first = screens.find(s => !s.hidden);
    if (first) screenShown(first);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
  else setup();
})();
