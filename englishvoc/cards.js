// Karteikarten: tap a card to turn it over, or swipe it. Three modes, all can be shuffled:
//  - flip: just go through the cards, back and forth
//  - check: turn the card, then say whether you knew it (swipe → knew, ← didn't); at the end the ones you didn't know can go again
//  - count: like check, but a word from „Üben“ you knew moves to „Kann ich“ in the vocabulary, and a card you didn't know
//    comes back about 4 cards later
// Which cards: the whole chapter, its words under „Üben“, or the words the Abschlusstest asks.
// A round is saved as you go: „‹ Pause“ goes back to the overview, and the overview offers to continue it (also after
// closing the page). „Rückgängig“ takes back the last answer, „Runde beenden“ shows the result so far.
// One card per German meaning: words with the same German (go with, match) share a card with German in front,
// and the back always lists every English word for it.
function initCards({ $, getState, save, show, back, markKnown, restoreEntry, stars }) {
  const byId = new Map(WORDS.map(w => [w.id, w]));
  const sameDe = new Map();
  for (const w of WORDS) sameDe.set(w.de, [...(sameDe.get(w.de) || []), w]);
  const SET_NAMES = { all: 'Alle', practice: 'Üben', test: 'Test', starred: '★' };
  const MODE_NAMES = { flip: 'Normal', check: 'Wusste ich?', count: 'Üben zählt' };
  const SCOPE_NAMES = { all: 'Alle', 'NEFUI 2': 'NEFUI 2', WIC: 'WIC' };

  // a card: one or more words with the same German; its key is the first word's id
  const cardOf = ws => ({ key: ws[0].id, words: ws, de: ws[0].de, group: ws[0].group, section: ws[0].section });
  function toCards(list, front) {
    if (front === 'en') return list.map(w => cardOf([w]));
    const byDe = new Map();
    for (const w of list) byDe.set(w.de, [...(byDe.get(w.de) || []), w]);
    return [...byDe.values()].map(cardOf);
  }
  const frOf = card => card.words.map(w => shownEn(w.en)).join(' / ');
  // everything English that means this card's German
  function backFr(card) {
    const all = sameDe.get(card.de) || card.words;
    return { all, syn: [] };
  }
  const grading = m => m !== 'flip';
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const settings = () => {
    const st = getState();
    st.cards ||= {};
    st.cards.mode = ['check', 'count'].includes(st.cards.mode) ? st.cards.mode : 'flip';
    st.cards.shuffle = !!st.cards.shuffle;
    st.cards.front = st.cards.front === 'en' ? 'en' : 'de';
    st.cards.set = ['practice', 'test', 'starred'].includes(st.cards.set) ? st.cards.set : 'all';
    return st.cards;
  };

  // ---------- the saved round ----------
  // stored as plain ids: { mode, front, set, scope, cards: [[word ids]], i, flipped, known: [keys], unknown: [keys], moved, history }
  let round = null;   // the same, with the cards as card objects
  function load() {
    const saved = settings().round;
    if (!saved || !Array.isArray(saved.cards)) return null;
    const cards = saved.cards.map(ids => ids.map(id => byId.get(id)).filter(Boolean)).filter(ws => ws.length).map(cardOf);
    if (!cards.length) return null;
    return { ...saved, cards, i: Math.min(saved.i || 0, cards.length), flipped: false };
  }
  function store() {
    if (!round) { delete settings().round; save(); return; }
    settings().round = { ...round, cards: round.cards.map(c => c.words.map(w => w.id)), flipped: false, history: round.history.slice(-30) };
    save();
  }
  const done = r => r.i >= r.cards.length;

  // ---------- setup, inside the overview ----------
  let sets = { all: [], practice: [], test: [], starred: [] }, scopeKey = 'all';
  function render(lists = sets, scope = scopeKey) {
    sets = lists; scopeKey = scope;
    const c = settings(), words = sets[c.set];
    // an unfinished round comes first: continue it or throw it away
    const r = load();
    const open = r && !done(r);
    $('#cards-resume').hidden = !open;
    if (open) {
      const n = r.cards.length;
      $('#cards-resume-what').textContent = `${MODE_NAMES[r.mode]} · ${SCOPE_NAMES[r.scope] || 'Alle'} · ${SET_NAMES[r.set]}`;
      $('#cards-resume-where').textContent = grading(r.mode)
        ? `${r.mode === 'count' ? `noch ${n - r.i}` : `Karte ${r.i + 1} von ${n}`} · ✓ ${r.known.length} · ✗ ${r.unknown.length}`
        : `Karte ${r.i + 1} von ${n}`;
      $('#cards-resume-bar').style.width = `${Math.round(r.i / n * 100)}%`;
    }
    $('#cards-new-title').textContent = open ? 'Oder eine neue Runde' : 'Neue Runde';
    for (const b of document.querySelectorAll('#cards-set button')) {
      b.setAttribute('aria-pressed', b.dataset.v === c.set);
      b.textContent = `${SET_NAMES[b.dataset.v]} (${sets[b.dataset.v].length})`;
    }
    const kept = c.mode === 'count' ? '' : ' Dein Fortschritt dort bleibt, wie er ist.';
    $('#cards-set-note').textContent = c.set === 'practice'
      ? 'Die Wörter, die im Vokabelteil unter „Üben“ stehen.' + kept
      : c.set === 'test' ? 'Die Wörter, die der Abschlusstest im Vokabelteil abfragt.' + kept
      : c.set === 'starred' ? (sets.starred.length ? 'Nur die Wörter, die du mit dem Stern markiert hast.' + kept : 'Noch keine markierten Wörter. Tippe beim Lernen, auf einer Karte oder in der Wortliste auf den Stern.') : '';
    $('#cards-set-note').hidden = c.set === 'all';
    for (const b of document.querySelectorAll('#cards-mode button')) b.setAttribute('aria-pressed', b.dataset.v === c.mode);
    for (const b of document.querySelectorAll('#cards-shuffle button')) b.setAttribute('aria-pressed', b.dataset.v === String(c.shuffle));
    for (const b of document.querySelectorAll('#cards-front button')) b.setAttribute('aria-pressed', b.dataset.v === c.front);
    $('#cards-mode-note').textContent = c.mode === 'count'
      ? 'Ein Wort aus „Üben“, das du gewusst hast, kommt im Vokabelteil sofort zu „Kann ich“. Nicht gewusst kommt etwa 4 Karten später nochmal, bis du es weisst.'
      : c.mode === 'check'
      ? 'Karte umdrehen, dann sagen, ob du es gewusst hast (oder wischen: → gewusst, ← nicht gewusst). Am Ende kommen die nicht gewussten nochmal.'
      : 'Karte antippen zum Umdrehen, wischen oder die Knöpfe für vor und zurück.';
    const n = toCards(words, c.front).length;
    $('#cards-start').disabled = !n;
    $('#cards-start').textContent = n ? `${n} Karten starten` : 'Keine Karten';
    $('#cards-start').classList.toggle('primary', !open);
    $('#cards-start-note').hidden = !open || !n;
  }
  const pick = (id, key, parse) => {
    for (const b of document.querySelectorAll(`#${id} button`)) b.onclick = () => { settings()[key] = parse(b.dataset.v); save(); render(); };
  };
  pick('cards-set', 'set', v => v);
  pick('cards-mode', 'mode', v => v);
  pick('cards-shuffle', 'shuffle', v => v === 'true');
  pick('cards-front', 'front', v => v);

  // ---------- a round ----------
  function start(cards, from = settings()) {
    round = {
      mode: from.mode, front: from.front, set: from.set, scope: from.scope || scopeKey,
      cards: settings().shuffle ? shuffle(cards) : [...cards],
      i: 0, flipped: false, known: [], unknown: [], moved: 0, history: [],
    };
    store();
    draw();
  }
  function resume() {
    round = load();
    if (!round || done(round)) return render();
    draw();
  }
  function pause() { if (round) store(); round = null; back(); }

  function draw(anim) {
    const w = round.cards[round.i], n = round.cards.length, mode = round.mode;
    const fr = round.flipped !== (round.front === 'en');   // which side is up
    $('#cards-title').textContent = MODE_NAMES[mode] === 'Normal' ? 'Karteikarten' : MODE_NAMES[mode];
    // „Üben zählt“ grows while you go (cards you didn't know come back), so it counts down like „Üben“
    $('#cards-progress').textContent = mode === 'count' ? `noch ${n - round.i}` : `${round.i + 1}/${n}`;
    $('#cards-bar').style.width = `${Math.round(round.i / n * 1000) / 10}%`;
    $('#cards-tally').hidden = !grading(mode);
    $('#cards-known').textContent = round.known.length;
    $('#cards-unknown').textContent = round.unknown.length;
    $('#card-meta').textContent = `${w.group} · ${w.section}`;
    $('#card-side').innerHTML = (fr ? 'Englisch' : 'Deutsch') + (stars.any(w.words.map(x => x.id)) ? ' <span class="card-starred">★</span>' : '');
    $('#card-star').setAttribute('aria-pressed', stars.any(w.words.map(x => x.id)));
    $('#card-star span').textContent = stars.any(w.words.map(x => x.id)) ? 'Markiert' : 'Markieren';
    // front: just this card; back: every English word for it
    const backside = backFr(w);
    if (fr && round.flipped) $('#card-text').innerHTML = backside.all.map(x => `<span class="card-line">${esc(shownEn(x.en))}</span>`).join('');
    else $('#card-text').textContent = fr ? frOf(w) : w.de;
    $('#card-text').lang = fr ? 'en' : 'de';
    const also = round.flipped ? (fr ? backside.syn : [...backside.all.filter(x => !w.words.includes(x)), ...backside.syn]) : [];
    $('#card-also').hidden = !also.length;
    $('#card-also').textContent = also.length ? `${fr ? 'Synonym' : 'Auch'}: ${also.map(x => shownEn(x.en)).join(', ')}` : '';
    const card = $('#card');
    card.dataset.flipped = round.flipped;
    card.style.transform = ''; card.dataset.drag = '';
    $('#card-hint').textContent = !round.flipped ? 'Antippen zum Umdrehen'
      : grading(mode) ? '← nicht gewusst · gewusst →' : '';
    $('#cards-flip-nav').hidden = mode !== 'flip';
    $('#cards-prev').disabled = round.i === 0;
    $('#cards-next').textContent = round.i === n - 1 ? 'Fertig' : 'Weiter ›';
    $('#cards-turn').hidden = !grading(mode) || round.flipped;
    $('#cards-grade').hidden = !grading(mode) || !round.flipped;
    $('#cards-undo').hidden = !grading(mode) || !round.history.length;
    if (anim) { card.classList.remove('anim-flip', 'anim-in-left', 'anim-in-right'); void card.offsetWidth; card.classList.add(anim); }
    show('cards');
  }
  function flip() { round.flipped = !round.flipped; draw('anim-flip'); }
  function go(step) {
    const i = round.i + step;
    if (i < 0) return;
    round.i = i; round.flipped = false;
    store();
    if (i >= round.cards.length) return finish();
    draw(step > 0 ? 'anim-in-right' : 'anim-in-left');
  }
  function grade(knew) {
    if (!round.flipped) return;
    const w = round.cards[round.i];
    const step = { key: w.key, knew, inserted: null, marked: [], wasUnknown: round.unknown.includes(w.key) };
    if (knew) round.known.push(w.key);
    else if (!step.wasUnknown) round.unknown.push(w.key);
    if (round.mode === 'count') {
      if (knew) for (const x of w.words) { const prev = markKnown(x.id, round.scope); if (prev) { step.marked.push({ id: x.id, prev }); round.moved++; } }
      // a card you didn't know comes back about 4 cards later, like in „Üben“
      else { step.inserted = Math.min(round.cards.length, round.i + 4); round.cards.splice(step.inserted, 0, w); }
    }
    round.history.push(step);
    go(1);
  }
  // take back the last answer: the card comes back, and „Üben zählt“ puts the word back to „Üben“
  function undo() {
    const step = round?.history.pop();
    if (!step) return;
    if (step.inserted !== null) round.cards.splice(step.inserted, 1);
    if (step.knew) round.known.splice(round.known.lastIndexOf(step.key), 1);
    else if (!step.wasUnknown) round.unknown.splice(round.unknown.lastIndexOf(step.key), 1);
    for (const m of step.marked) { restoreEntry(m.id, round.scope, m.prev); round.moved--; }
    round.i = Math.max(0, round.i - 1);
    round.flipped = true;
    store();
    draw('anim-in-left');
  }

  function finish(early) {
    const r = round, n = r.cards.length, seen = Math.min(r.i, n);
    const keyCard = new Map(r.cards.map(c => [c.key, c]));
    const miss = r.unknown.map(k => keyCard.get(k)).filter(Boolean);
    const again = $('#cards-again'), restart = $('#cards-restart');
    const chips = list => list.map(c => `<span class="chip" lang="en">${esc(frOf(c))}</span>`).join('');
    $('#cards-done-list').innerHTML = '';
    $('#cards-done-undo').hidden = early || !grading(r.mode) || !r.history.length;
    if (early) {
      $('#cards-done-title').textContent = 'Runde beendet';
      $('#cards-done-text').textContent = grading(r.mode)
        ? `${seen} von ${n} Karten angeschaut: ${r.known.length} gewusst, ${r.unknown.length} nicht.` + (r.mode === 'count' && r.moved ? ` ${r.moved} ${r.moved === 1 ? 'Wort ist' : 'Wörter sind'} jetzt bei „Kann ich“.` : '') + (miss.length ? ' Nicht gewusst:' : '')
        : `${seen} von ${n} Karten angeschaut.`;
    } else if (r.mode === 'count') {
      $('#cards-done-title').textContent = `Alle ${r.known.length} gewusst`;
      $('#cards-done-text').textContent = `${r.moved} ${r.moved === 1 ? 'Wort ist' : 'Wörter sind'} jetzt bei „Kann ich“.`
        + (miss.length === 1 ? ' Dieses kam öfter dran:' : miss.length ? ` Diese ${miss.length} kamen öfter dran:` : '');
    } else if (grading(r.mode)) {
      $('#cards-done-title').textContent = `${r.known.length} von ${n} gewusst`;
      $('#cards-done-text').textContent = miss.length ? 'Nicht gewusst:' : 'Alle gewusst.';
    } else {
      $('#cards-done-title').textContent = 'Alle Karten durch';
      $('#cards-done-text').textContent = `${n} Karten.`;
    }
    if (grading(r.mode)) $('#cards-done-list').innerHTML = chips(miss);
    const retry = r.mode === 'check' && miss.length;
    again.hidden = !retry;
    again.textContent = `Die ${miss.length} nochmal`;
    again.onclick = () => start(miss, r);
    restart.textContent = 'Alle nochmal';
    restart.classList.toggle('primary', !retry);
    restart.onclick = () => start(r.cards.filter((c, i, all) => all.findIndex(x => x.key === c.key) === i).sort((a, b) => a.words[0].n - b.words[0].n), r);
    // the round is over: nothing left to continue in the overview
    settings().round = null; save();
    show('cards-done');
  }

  // ---------- swipe ----------
  // drag the card sideways: flip mode → next/back, after turning in the other modes → knew/didn't know
  const card = $('#card');
  let drag = null, dragged = false;
  card.addEventListener('pointerdown', e => {
    if (!round || e.button > 0) return;
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false };
    dragged = false;
  });
  card.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
      // in the grading modes the card is answered only after turning it
      if (grading(round.mode) && !round.flipped) { drag = null; return; }
      drag.on = true; card.setPointerCapture(e.pointerId); card.classList.add('dragging');
    }
    dragged = true;
    card.style.transform = `translateX(${dx}px) rotate(${dx / 24}deg)`;
    card.dataset.drag = grading(round.mode) ? (dx > 40 ? 'yes' : dx < -40 ? 'no' : '') : '';
  });
  const endDrag = e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, was = drag.on;
    drag = null; card.classList.remove('dragging');
    if (!was) return;
    if (Math.abs(dx) < 80) { card.style.transform = ''; card.dataset.drag = ''; return; }
    const right = dx > 0;
    card.style.transform = `translateX(${right ? 120 : -120}vw) rotate(${right ? 12 : -12}deg)`;
    setTimeout(() => {
      if (!round) return;
      if (grading(round.mode)) grade(right);
      else go(right ? -1 : 1);
    }, 160);
  };
  card.addEventListener('pointerup', endDrag);
  card.addEventListener('pointercancel', () => { drag = null; card.classList.remove('dragging'); card.style.transform = ''; card.dataset.drag = ''; });

  // ---------- wiring ----------
  $('#cards-start').onclick = () => { const c = settings(); start(toCards(sets[c.set], c.front), { ...c, scope: scopeKey }); };
  $('#cards-continue').onclick = resume;
  $('#cards-discard').onclick = () => {
    if (!confirm('Angefangene Runde verwerfen? Dein Fortschritt im Vokabelteil bleibt, wie er ist.')) return;
    delete settings().round; save(); render();
  };
  card.onclick = () => {
    if (dragged) { dragged = false; return; }
    if (round && (round.mode === 'flip' || !round.flipped)) flip();
  };
  $('#cards-turn').onclick = flip;
  $('#cards-prev').onclick = () => go(-1);
  $('#cards-next').onclick = () => go(1);
  $('#cards-no').onclick = () => grade(false);
  $('#cards-yes').onclick = () => grade(true);
  $('#cards-undo').onclick = undo;
  $('#card-star').onclick = () => { if (!round) return; stars.toggle(round.cards[round.i].words.map(x => x.id)); draw(); };
  $('#cards-done-undo').onclick = () => { round = round || load(); undo(); };
  $('#cards-end').onclick = () => finish(true);
  $('#cards-back').onclick = pause;
  $('#cards-done-back').onclick = () => { round = null; back(); };
  // keys: space/enter turns, arrows go back and forth or answer, Backspace takes back, Escape pauses
  addEventListener('keydown', e => {
    if ($('#cards').hidden || !round || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('button')) return;
    const check = grading(round.mode);
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!check || !round.flipped) flip(); }
    else if (e.key === 'ArrowLeft' || (check && e.key === '1')) { e.preventDefault(); check ? grade(false) : go(-1); }
    else if (e.key === 'ArrowRight' || (check && e.key === '2')) { e.preventDefault(); check ? grade(true) : go(1); }
    else if (e.key === 'Backspace' && check) { e.preventDefault(); undo(); }
    else if (e.key === 'Escape') { e.preventDefault(); pause(); }
  });

  return { render };
}
