// English word trainer (Vocabulary Test 2: NEFUI 2 and WIC), built like /französisch: first pass → practice → final test,
// saved in this browser. Each choice (all, NEFUI 2, WIC) keeps its own progress. German → English, no synonyms.
function initWords({ $, getState, save, show }) {
  // „Üben zählt“ in the cards: a word from „Üben“ you knew counts as learned (only that, nothing else changes).
  // Works on the group the round was started in; returns what was there before, so „Rückgängig“ can put it back.
  const entries = sc => getState().scopes?.[sc]?.s;
  const markKnown = (id, sc) => {
    const s = entries(sc), e = s?.[id];
    if (!e || e.k) return null;
    s[id] = { k: 1 };
    save();
    return e;
  };
  const restoreEntry = (id, sc, prev) => { const s = entries(sc); if (s) { s[id] = prev; save(); } };
  // Markierte Wörter: a star you set while learning; one list for the whole page, independent of the progress
  const stars = {
    has: id => !!getState().starred?.[id],
    any: ids => ids.some(id => stars.has(id)),
    // several words at once (a card with go with / match): any starred → all off, else all on
    toggle(ids) {
      const st = getState(), on = !stars.any(ids);
      st.starred ||= {};
      for (const id of ids) { if (on) st.starred[id] = 1; else delete st.starred[id]; }
      save();
      return on;
    },
    count: list => list.filter(w => stars.has(w.id)).length,
  };
  const cards = initCards({ $, getState, save, show, back: () => open(), markKnown, restoreEntry, stars });
  const INFO_TABS = {};   // pages without the three steps (none at the moment)
  const SCOPES = {
    all: { note: 'Vocabulary Test 2: NEFUI 2 und WIC (S. 240, 246–247, 270–271)', list: 'Alle Wörter' },
    'NEFUI 2': { note: 'English File Upper-Intermediate, File 2: die Wortliste.', list: 'Alle Wörter aus NEFUI 2' },
    WIC: { note: 'Population growth (nur das erste Drittel), Biotechnology, Fashion.', list: 'Alle Wörter aus WIC' },
  };
  const CHAPTERS = ['all', 'NEFUI 2', 'WIC'];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>';
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const byId = new Map(WORDS.map(w => [w.id, w]));
  // what counts: the word itself and every word with exactly the same German
  const answersOf = w => [w, ...(sameDe.get(w.de) || []).filter(x => x !== w)];
  const shownAnswer = w => answersOf(w).map(x => shownEn(x.en)).join(' / ');
  const sameDe = new Map();
  for (const w of WORDS) sameDe.set(w.de, [...(sameDe.get(w.de) || []), w]);

  const scope = () => SCOPES[getState().scope] ? getState().scope : 'all';
  const selected = () => scope() === 'all' ? WORDS : WORDS.filter(w => w.group === scope());

  // ---------- state ----------
  function S() {
    const st = getState();
    st.scopes ||= {};
    st.scopes[scope()] ||= { s: {}, first: { i: 0, done: false }, run: null, tests: [] };
    const sc = st.scopes[scope()];
    // the words the first pass did not get right; the final test asks only these
    if (!sc.miss && sc.first.done) {
      // progress from before this list existed: best guess is every word not known yet
      sc.miss = selected().filter(w => sc.s[w.id] && !sc.s[w.id].k).map(w => w.id);
      if (sc.run && sc.run.order.some(id => !sc.miss.includes(id))) sc.run = null;
    }
    sc.miss ||= [];
    // a word taken out of the list: the first pass counts positions, so step back once if it was already passed
    sc.fixed ||= [];
    for (const r of REMOVED_WORDS) {
      if (sc.fixed.includes(r.id)) continue;
      const at = r.at[scope()];
      if (at !== undefined && !sc.first.done && sc.first.i > at) sc.first.i--;
      sc.fixed.push(r.id);
    }
    // words no longer in the list leave the lists and a running test, everything else stays as it is
    sc.miss = sc.miss.filter(id => byId.has(id));
    if (sc.run && sc.run.order.some(id => !byId.has(id))) {
      const gone = sc.run.order.slice(0, sc.run.i).filter(id => !byId.has(id)).length;
      sc.run.order = sc.run.order.filter(id => byId.has(id));
      sc.run.i -= gone;
      sc.run.wrong = sc.run.wrong.filter(id => byId.has(id));
      sc.run.ok = Math.min(sc.run.ok, sc.run.i - sc.run.wrong.length);
    }
    return sc;
  }
  // what the final test asks: the first-pass mistakes, or everything if there were none
  function testIds() {
    const st = S(), miss = new Set(st.miss);
    const ids = selected().filter(w => miss.has(w.id)).map(w => w.id);
    return st.first.done && ids.length ? ids : selected().map(w => w.id);
  }
  function counts() {
    const s = S().s;
    let kann = 0, lernen = 0;
    for (const w of selected()) { const e = s[w.id]; if (e?.k) kann++; else if (e) lernen++; }
    return { kann, lernen, offen: selected().length - kann - lernen };
  }

  // ---------- one word on screen ----------
  let session = null;      // { kind: 'first' | 'practice' | 'test', queue: [id], i, total }
  let word = null, checked = false;

  function ask(w) {
    word = w; checked = false;
    const k = session.kind;
    $('#ask-mode').textContent = k === 'first' ? 'Erster Durchgang' : k === 'practice' ? 'Üben'  : 'Abschlusstest';
    const loose = k === 'practice';
    $('#ask-progress').textContent = loose ? `noch ${session.queue.length - session.i}` : `${session.i + 1}/${session.total}`;
    const done = loose ? session.i / Math.max(1, session.queue.length) : session.i / Math.max(1, session.total);
    $('#ask-bar').style.width = `${Math.round(done * 1000) / 10}%`;
    $('#ask-meta').textContent = `${w.group} · ${w.section}`;
    $('#ask-de').textContent = w.de;
    $('#ask-star').setAttribute('aria-pressed', stars.has(w.id));
    const input = $('#ask-input');
    input.value = ''; input.readOnly = false; input.dataset.result = '';
    $('#ask-verdict').textContent = ''; $('#ask-verdict').dataset.result = '';
    $('#ask-result').hidden = true; $('#ask-other').hidden = true; $('#ask-diff').hidden = true;
    $('#ask-override').hidden = true;
    $('#ask-go').textContent = 'Prüfen';
    show('ask');
    input.focus();
  }

  const VERDICT = { right: 'Richtig', noTo: 'Fast: „to“ fehlt', dash: 'Fast: Bindestrich oder Leerzeichen', wrong: 'Nicht ganz', empty: 'Nicht gewusst' };
  function checkWord() {
    if (!word || checked) return;
    checked = true;
    const input = $('#ask-input');
    // answers you counted as right before ("Ich hatte es richtig") are right from then on
    const mine = (getState().accepted?.[word.id] || []).includes(normalizeEn(input.value));
    const [main, ...others] = answersOf(word);
    let r = mine ? { result: 'right' } : checkEn(main, input.value, others, WORDS);
    const perfect = r.result === 'right';
    input.readOnly = true; input.blur();
    input.dataset.result = perfect ? 'right' : 'wrong';
    $('#ask-verdict').dataset.result = perfect ? 'right' : 'wrong';
    $('#ask-verdict').textContent = VERDICT[r.result];
    $('#ask-answer').textContent = shownAnswer(word);
    $('#ask-result').hidden = false;
    // close misses: show letter by letter what was wrong (red) and what was missing (underlined)
    const diff = !perfect && input.value.trim() && r.closest && (r.result !== 'wrong' || r.close) ? letterDiffEn(normalizeEn(input.value), r.closest) : null;
    $('#ask-diff').hidden = !diff;
    if (diff) { $('#diff-typed').innerHTML = marked(diff.typed); $('#diff-book').innerHTML = marked(diff.answer); }
    $('#ask-override').hidden = perfect || !input.value.trim();
    snapshot = perfect ? null : { scope: JSON.stringify(S()), queue: [...session.queue], misses: [...(session.misses || [])], typed: normalizeEn(input.value) };
    // the test wants this card's word: say so when the typed word is another one from the book
    $('#ask-other').hidden = !r.other;
    if (r.other) $('#ask-other').innerHTML = `„${esc(shownEn(r.other.en))}“ steht in der Liste für: ${esc(r.other.de)}`;
    $('#ask-go').textContent = 'Weiter';
    record(perfect);
  }

  const marked = parts => parts.map(p => `<span${p.ok ? '' : ' class="off"'}>${p.c === ' ' ? '&nbsp;' : esc(p.c)}</span>`).join('');

  // "Ich hatte es richtig": undo what the wrong answer did, count it as right, and accept that answer from now on
  let snapshot = null;
  function override() {
    if (!checked || !snapshot) return;
    const st = getState();
    st.scopes[scope()] = JSON.parse(snapshot.scope);
    session.queue = snapshot.queue;
    if (session.misses) session.misses = snapshot.misses;
    st.accepted ||= {};
    st.accepted[word.id] = [...new Set([...(st.accepted[word.id] || []), snapshot.typed])];
    snapshot = null;
    record(true);
    $('#ask-input').dataset.result = 'right';
    $('#ask-verdict').dataset.result = 'right';
    $('#ask-verdict').textContent = 'Als richtig gezählt';
    $('#ask-diff').hidden = true; $('#ask-other').hidden = true; $('#ask-override').hidden = true;
  }

  // ---------- the three runs ----------
  function record(perfect) {
    const st = S(), s = st.s, id = word.id;
    if (session.kind === 'first') {
      s[id] = perfect ? { k: 1 } : { k: 0, st: 0 };
      st.miss = st.miss.filter(x => x !== id);
      if (!perfect) st.miss.push(id);
      st.first.i = session.i + 1;
      if (st.first.i >= selected().length) st.first.done = true;
    } else if (session.kind === 'practice') {
      const e = s[id] || { k: 0, st: 0 };
      if (perfect) {
        e.st = (e.st || 0) + 1;
        if (e.st >= 2) { e.k = 1; delete e.st; }
        else session.queue.splice(Math.min(session.queue.length, session.i + 5), 0, id);   // once more, a bit later
      } else {
        e.st = 0;
        session.queue.splice(Math.min(session.queue.length, session.i + 4), 0, id);
      }
      s[id] = e;
    } else {
      const run = st.run;
      run.i = session.i + 1;
      if (perfect) run.ok++;
      else { run.wrong.push(id); s[id] = { k: 0, st: 0 }; }
    }
    save();
  }

  function next() {
    session.i++;
    if (session.i >= session.queue.length) return finish();
    ask(byId.get(session.queue[session.i]));
  }

  function finish() {
    const st = S(), c = counts();
    const list = $('#done-list'), nextBtn = $('#done-next');
    list.innerHTML = '';
    if (session.kind === 'first') {
      $('#done-title').textContent = 'Erster Durchgang fertig';
      $('#done-text').textContent = `${c.kann} Wörter kannst du schon, ${c.lernen} übst du jetzt.`;
      nextBtn.textContent = c.lernen ? `${c.lernen} Wörter üben` : 'Zum Abschlusstest';
      nextBtn.onclick = c.lernen ? startPractice : startTest;
    } else if (session.kind === 'practice') {
      $('#done-title').textContent = 'Alle Wörter gelernt';
      $('#done-text').textContent = 'Jedes Wort unter „Üben“ sitzt jetzt. Zeit für den Abschlusstest.';
      nextBtn.textContent = 'Abschlusstest starten';
      nextBtn.onclick = startTest;
    } else {
      const run = st.run, score = run.ok;
      st.tests = [...(st.tests || []), { t: Date.now(), s: score, of: run.order.length }].slice(-10);
      $('#done-title').textContent = `${score} von ${run.order.length} richtig`;
      $('#done-text').textContent = run.wrong.length
        ? `Diese ${run.wrong.length === 1 ? 'kommt' : `${run.wrong.length} kommen`} zurück zu „Üben“:`
        : 'Alle Wörter fehlerfrei.';
      list.innerHTML = run.wrong.map(id => `<span class="chip">${esc(chipText(byId.get(id)))}</span>`).join('');
      st.run = null;
      save();
      nextBtn.textContent = run.wrong.length ? `${run.wrong.length} Wörter üben` : 'Zu den Wörtern';
      nextBtn.onclick = run.wrong.length ? startPractice : open;
    }
    show('done');
  }

  const chipText = w => shownEn(w.en);

  function startFirst() {
    const st = S();
    if (st.first.done) { st.first = { i: 0, done: false }; st.miss = []; st.run = null; for (const w of selected()) delete st.s[w.id]; save(); }
    session = { kind: 'first', queue: selected().map(w => w.id), i: st.first.i, total: selected().length };
    ask(selected()[session.i]);
  }
  // skip the first pass: what was answered keeps its result, everything not reached yet goes to "Üben"
  function skipFirst() {
    const st = S();
    for (const w of selected()) if (!st.s[w.id]) { st.s[w.id] = { k: 0, st: 0 }; st.miss.push(w.id); }
    st.first = { i: selected().length, done: true };
    save(); open();
  }
  function startPractice() {
    const s = S().s;
    const queue = shuffle(selected().filter(w => s[w.id] && !s[w.id].k).map(w => w.id));
    if (!queue.length) return open();
    session = { kind: 'practice', queue, i: 0, total: queue.length };
    ask(byId.get(queue[0]));
  }
  function startTest() {
    const st = S();
    if (!st.run) { st.run = { order: shuffle(testIds()), i: 0, ok: 0, wrong: [] }; save(); }
    session = { kind: 'test', queue: st.run.order, i: st.run.i, total: st.run.order.length };
    if (session.i >= session.queue.length) return finish();
    ask(byId.get(session.queue[session.i]));
  }

  // ---------- overview ----------
  const dateFmt = new Intl.DateTimeFormat('de-CH', { day: 'numeric', month: 'numeric' });
  function open() {
    const st = S(), c = counts(), count = selected().length;
    const isCards = getState().tab === 'cards';
    const infoTab = INFO_TABS[getState().tab] ? getState().tab : null;
    const mode = isCards || infoTab ? getState().tab : 'words';
    for (const b of document.querySelectorAll('#scope button')) b.setAttribute('aria-pressed', b.dataset.scope === scope());
    for (const b of document.querySelectorAll('#mode button')) b.setAttribute('aria-pressed', b.dataset.mode === mode);
    $('#scope').hidden = mode !== 'words' && mode !== 'cards';
    // Karteikarten: the chapter row and the card settings instead of the three steps
    for (const el of [$('#summary'), $('.steps-list'), $('.verb-list')]) el.hidden = isCards || !!infoTab;
    // Adjektive, Kästen, Änderungen: pages to read, no exercise
    $('#scope-note').hidden = !!infoTab;
    $('#info').hidden = !infoTab;
    $('#cards-setup').hidden = !isCards;
    // the cards read the progress of this chapter, they never change it
    if (isCards) cards.render({
      all: selected(),
      practice: selected().filter(w => st.s[w.id] && !st.s[w.id].k),
      starred: selected().filter(w => stars.has(w.id)),
      test: (() => { const ids = new Set(st.run ? st.run.order : testIds()); return selected().filter(w => ids.has(w.id)); })(),
    }, scope());
    $('#mode-sub').textContent = infoTab ? INFO_TABS[infoTab] : isCards ? 'Karteikarten' : 'Deutsch → Englisch';
    $('#scope-note').textContent = isCards ? `${SCOPES[scope()].note} ${count} Karten.`.trim() : `${SCOPES[scope()].note} ${count} Wörter.`;
    $('#list-label').textContent = SCOPES[scope()].list;
    $('#step-first').textContent = `Alle ${count} Wörter einmal, in der Reihenfolge der Liste. Richtig kommt zu „Kann ich“, der Rest zu „Üben“`;
    $('#step-practice').textContent = 'Nur die Wörter unter „Üben“. Ein Wort sitzt, wenn du es zweimal richtig geschrieben hast';
    const nTest = testIds().length;
    $('#step-test').textContent = nTest < count
      ? `Nur die ${nTest} Wörter, die im ersten Durchgang falsch waren, gemischt. Fehler kommen zurück zu „Üben“`
      : `Alle ${count} Wörter gemischt, wie im Test. Fehler kommen zurück zu „Üben“`;
    $('#summary').innerHTML = `<span><b${c.kann ? ' class="good"' : ''}>${c.kann}</b>kann ich</span><span><b${c.lernen ? ' class="bad"' : ''}>${c.lernen}</b>üben</span><span><b>${c.offen}</b>noch offen</span>`;
    $('#go-first').textContent = st.first.done ? 'Nochmal von vorn' : st.first.i ? `Weiter (${st.first.i}/${count})` : 'Starten';
    $('#go-first').classList.toggle('primary', !st.first.done);
    $('#skip-first').hidden = st.first.done;
    $('#go-practice').textContent = c.lernen ? `${c.lernen} üben` : 'Nichts zu üben';
    $('#go-practice').disabled = !c.lernen;
    $('#go-practice').classList.toggle('primary', st.first.done && c.lernen > 0);
    $('#go-test').textContent = st.run ? `Weiter (${st.run.i}/${st.run.order.length})` : 'Test starten';
    $('#go-test').classList.toggle('primary', st.first.done && !c.lernen);
    const tests = st.tests || [];
    $('#tests').textContent = tests.length ? 'Bisher: ' + tests.slice(-4).map(t => `${t.s}/${t.of} (${dateFmt.format(t.t)})`).join(' · ') : '';
    renderList();
    session = null; word = null;
    show('words');
  }

  // the word list: grouped by the book's sections, searchable in both languages
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function renderList() {
    const st = S(), q = fold($('#list-search').value.trim());
    const onlyStars = !!getState().listStars;
    const nStars = stars.count(selected());
    $('#list-star').setAttribute('aria-pressed', onlyStars);
    $('#list-star').setAttribute('aria-label', onlyStars ? 'Alle Wörter zeigen' : 'Nur markierte Wörter zeigen');
    $('#list-star-n').textContent = nStars;
    $('#list-label').textContent = SCOPES[scope()].list + (nStars ? ` · ★ ${nStars}` : '');
    const shown = selected().filter(w => (!onlyStars || stars.has(w.id)) && (!q || fold(w.en + ' ' + w.de).includes(q)));
    let section = '', html = '';
    for (const w of shown) {
      const e = st.s[w.id], cls = e?.k ? 'kann' : e ? 'lernen' : 'offen';
      const head = `${w.group} · ${w.section}`;
      if (head !== section) { section = head; html += `<h3 class="wsec">${esc(head)}</h3>`; }
      const on = stars.has(w.id);
      html += `<div class="vrow wrow ${cls}${on ? ' starred' : ''}"><span class="vn">${w.n}</span><span class="vinf" lang="en">${esc(shownEn(w.en))}</span><span class="vde">${esc(w.de)}</span><button class="wstar" type="button" data-star="${w.id}" aria-pressed="${on}" aria-label="${esc(shownEn(w.en))} markieren">${STAR_SVG}</button></div>`;
    }
    $('#word-list').innerHTML = html || `<p class="quiet small">${onlyStars && !nStars ? 'Noch keine markierten Wörter. Tippe beim Lernen oder hier in der Liste auf den Stern.' : 'Kein Wort gefunden.'}</p>`;
  }

  // ---------- wiring ----------
  $('#list-search').oninput = renderList;
  // stars: on the question, in the list (just that row changes, so the list doesn't redraw), the filter button
  $('#ask-star').onpointerdown = e => e.preventDefault();   // keep the focus (and the phone keyboard) in the field
  $('#ask-star').onclick = () => { if (word) $('#ask-star').setAttribute('aria-pressed', stars.toggle([word.id])); };
  $('#word-list').addEventListener('click', e => {
    const b = e.target.closest('[data-star]');
    if (!b) return;
    const on = stars.toggle([b.dataset.star]);
    b.setAttribute('aria-pressed', on);
    b.closest('.wrow').classList.toggle('starred', on);
    const n = stars.count(selected());
    $('#list-star-n').textContent = n;
    $('#list-label').textContent = SCOPES[scope()].list + (n ? ` · ★ ${n}` : '');
  });
  $('#list-star').onclick = () => { getState().listStars = !getState().listStars; save(); renderList(); };
  $('#ask-override').onclick = override;
  for (const b of document.querySelectorAll('#scope button')) b.onclick = () => { getState().scope = getState().chapter = b.dataset.scope; save(); open(); };
  // Vokabeln and Karten go back to the group chosen last
  for (const b of document.querySelectorAll('#mode button')) b.onclick = () => {
    const st = getState();
    const m = b.dataset.mode;
    st.tab = m === 'cards' || INFO_TABS[m] ? m : null;
    if (!INFO_TABS[m]) st.scope = CHAPTERS.includes(st.chapter) ? st.chapter : 'all';
    save(); open();
  };
  $('#go-first').onclick = startFirst;
  $('#skip-first').onclick = skipFirst;
  $('#go-practice').onclick = startPractice;
  $('#go-test').onclick = startTest;
  $('#ask-back').onclick = open;
  for (const b of document.querySelectorAll('[data-to-words]')) b.onclick = open;
  $('#ask-go').onclick = () => (checked ? next() : checkWord());
  $('#ask-form').onsubmit = e => {
    e.preventDefault();
    // this Enter only checks; stopping it keeps the "Enter = next word" shortcut below from skipping the result
    e.stopPropagation();
    if (!checked) checkWord();
  };
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('button')) return;
    if (!$('#ask').hidden && checked && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); next(); }
  });

  return { open, get word() { return word; } };
}
