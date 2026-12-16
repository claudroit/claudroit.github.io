// Fish trainer (Bio, Wirbeltiere: Artenkenntnis), built like /englishvoc: first pass → practice → final test,
// saved in this browser. All 28 fish (the test asks all of them), or a group of look-alikes to practise; each keeps its
// own progress. Picture → German name.
function initWords({ $, getState, save, show }) {
  // „Üben zählt“ in the cards: a fish from „Üben“ you knew counts as learned (only that, nothing else changes).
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
  // Markierte Fische: a star you set while learning; one list for the whole page, independent of the progress
  const stars = {
    has: id => !!getState().starred?.[id],
    any: ids => ids.some(id => stars.has(id)),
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
  // groups of fish that look alike (see fish-data.js); „Alle 28“ is what the test asks
  const SCOPES = {
    ...Object.fromEntries(Object.keys(GROUPS).map(g => [g, { note: 'Diese Fische sehen sich ähnlich: genau auf die Unterschiede schauen.', list: g }])),
    all: { note: 'Alle 28 Fische aus dem Skript gemischt, wie im Test.', list: 'Alle Fische' },
  };
  const CHAPTERS = Object.keys(SCOPES);
  const GROUP_ORDER = Object.keys(GROUPS);
  // the learning path: the six groups one after another, then all 28 mixed
  const PATH = [...GROUP_ORDER, 'all'];
  const listOf = sc => sc === 'all' ? FISH : FISH.filter(w => w.group === sc);
  const known = sc => { const s = getState().scopes?.[sc]?.s || {}; return listOf(sc).filter(w => s[w.id]?.k).length; };
  const finished = sc => known(sc) === listOf(sc).length;
  // where the path stands: the first step not finished yet
  const nextOnPath = () => PATH.find(sc => !finished(sc)) || 'all';
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const byId = new Map(FISH.map(w => [w.id, w]));
  const n = k => `${k} ${k === 1 ? 'Fisch' : 'Fische'}`;

  // the step you chose last, or else the first one on the path that isn't finished
  const scope = () => SCOPES[getState().scope] ? getState().scope : nextOnPath();
  const selected = () => listOf(scope());

  // ---------- state ----------
  function S() {
    const st = getState();
    st.scopes ||= {};
    st.scopes[scope()] ||= { s: {}, first: { i: 0, done: false }, run: null, tests: [], miss: [] };
    const sc = st.scopes[scope()];
    sc.miss ||= [];
    // fish no longer in the list leave the lists and a running test, everything else stays as it is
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

  // ---------- one fish on screen ----------
  let session = null;      // { kind: 'first' | 'practice' | 'test', queue: [id], i, total }
  let fish = null, checked = false;

  // the next picture loads while you answer this one
  const preload = id => { const f = byId.get(id); if (f) new Image().src = f.img; };

  function ask(w) {
    fish = w; checked = false;
    const k = session.kind;
    $('#ask-mode').textContent = k === 'first' ? 'Erster Durchgang' : k === 'practice' ? 'Üben' : 'Abschlusstest';
    const loose = k === 'practice';
    $('#ask-progress').textContent = loose ? `noch ${session.queue.length - session.i}` : `${session.i + 1}/${session.total}`;
    const done = loose ? session.i / Math.max(1, session.queue.length) : session.i / Math.max(1, session.total);
    $('#ask-bar').style.width = `${Math.round(done * 1000) / 10}%`;
    $('#ask-meta').innerHTML = '&nbsp;';   // group and page only after the answer: they would give it away
    const img = $('#ask-img');
    img.src = w.img; img.alt = 'Welcher Fisch ist das?';
    $('#ask-star').setAttribute('aria-pressed', stars.has(w.id));
    const input = $('#ask-input');
    input.value = ''; input.readOnly = false; input.dataset.result = '';
    $('#ask-verdict').textContent = ''; $('#ask-verdict').dataset.result = '';
    $('#ask-result').hidden = true; $('#ask-other').hidden = true; $('#ask-diff').hidden = true;
    $('#ask-override').hidden = true;
    $('#ask-go').textContent = 'Prüfen';
    show('ask');
    input.focus();
    preload(session.queue[session.i + 1]);
  }

  const VERDICT = {
    right: 'Richtig', alias: 'Richtig', typo: 'Fast: Tippfehler', partial: 'Fast: genauer, welche?',
    other: 'Anderer Fisch', wrong: 'Nicht ganz', empty: 'Nicht gewusst',
  };
  function checkFish() {
    if (!fish || checked) return;
    checked = true;
    const input = $('#ask-input');
    // answers you counted as right before ("Ich hatte es richtig") are right from then on
    const mine = (getState().accepted?.[fish.id] || []).includes(squashDe(input.value));
    const r = mine ? { result: 'right' } : checkDe(fish, input.value, FISH);
    const perfect = r.result === 'right' || r.result === 'alias';
    input.readOnly = true; input.blur();
    input.dataset.result = perfect ? 'right' : 'wrong';
    $('#ask-verdict').dataset.result = perfect ? 'right' : 'wrong';
    $('#ask-verdict').textContent = VERDICT[r.result];
    $('#ask-answer').textContent = fish.name;
    $('#ask-meta').textContent = `${fish.group} · Skript ${fish.section}`;
    // only the name: another name from the script counts, and then it says which name is the heading
    $('#ask-also').textContent = r.result === 'alias' ? `„${r.alias}“ steht im Skript auch, die Überschrift heisst „${fish.name}“.` : '';
    $('#ask-also').hidden = r.result !== 'alias';
    $('#ask-result').hidden = false;
    // close misses: show letter by letter what was wrong (red) and what was missing (underlined)
    const typed = input.value.trim().toLowerCase();
    const diff = !perfect && typed && (r.result === 'typo' || r.result === 'partial' || (r.result === 'wrong' && r.close))
      ? letterDiffDe(typed, (r.result === 'wrong' ? r.close : r.closest).toLowerCase()) : null;
    $('#ask-diff').hidden = !diff;
    if (diff) { $('#diff-typed').innerHTML = marked(diff.typed); $('#diff-book').innerHTML = marked(diff.answer); }
    $('#ask-override').hidden = perfect || !input.value.trim() || r.result === 'other';
    snapshot = perfect ? null : { scope: JSON.stringify(S()), queue: [...session.queue], typed: squashDe(input.value) };
    // another fish from the script: show what that one looks like
    $('#ask-other').hidden = !r.other;
    if (r.other) {
      $('#ask-other-text').textContent = squashDe(input.value) === squashDe(r.other.name)
        ? `„${r.other.name}“ ist ein anderer Fisch aus dem Skript:`
        : `„${input.value.trim()}“ steht im Skript bei einem anderen Fisch:`;
      $('#ask-other-img').src = r.other.img;
      $('#ask-other-img').alt = r.other.name;
      $('#ask-other-name').textContent = r.other.name;
    }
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
    st.accepted ||= {};
    st.accepted[fish.id] = [...new Set([...(st.accepted[fish.id] || []), snapshot.typed])];
    snapshot = null;
    record(true);
    $('#ask-input').dataset.result = 'right';
    $('#ask-verdict').dataset.result = 'right';
    $('#ask-verdict').textContent = 'Als richtig gezählt';
    $('#ask-diff').hidden = true; $('#ask-other').hidden = true; $('#ask-override').hidden = true;
  }

  // ---------- the three runs ----------
  function record(perfect) {
    const st = S(), s = st.s, id = fish.id;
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
      if (perfect) { run.ok++; s[id] = { k: 1 }; }   // right in the test: sits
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
      $('#done-text').textContent = `${n(c.kann)} kennst du schon, ${c.lernen} übst du jetzt.`;
      nextBtn.textContent = c.lernen ? `${n(c.lernen)} üben` : 'Zum Abschlusstest';
      nextBtn.onclick = c.lernen ? startPractice : startTest;
    } else if (session.kind === 'practice') {
      $('#done-title').textContent = 'Alle Fische gelernt';
      $('#done-text').textContent = 'Jeder Fisch unter „Üben“ sitzt jetzt. Zeit für den Abschlusstest.';
      nextBtn.textContent = 'Abschlusstest starten';
      nextBtn.onclick = startTest;
    } else {
      const run = st.run, score = run.ok;
      st.tests = [...(st.tests || []), { t: Date.now(), s: score, of: run.order.length }].slice(-10);
      $('#done-title').textContent = `${score} von ${run.order.length} richtig`;
      $('#done-text').textContent = run.wrong.length
        ? `${run.wrong.length === 1 ? 'Dieser kommt' : `Diese ${run.wrong.length} kommen`} zurück zu „Üben“:`
        : 'Alle Fische fehlerfrei.';
      list.innerHTML = run.wrong.map(id => `<span class="chip">${esc(byId.get(id).name)}</span>`).join('');
      st.run = null;
      save();
      nextBtn.textContent = run.wrong.length ? `${n(run.wrong.length)} üben` : 'Zur Übersicht';
      nextBtn.onclick = run.wrong.length ? startPractice : open;
    }
    // a group is done: the next step on the path comes first
    const step = PATH.indexOf(scope()), after = PATH[step + 1];
    const groupBtn = $('#done-group');
    groupBtn.hidden = !(after && finished(scope()));
    if (!groupBtn.hidden) {
      groupBtn.textContent = after === 'all' ? 'Zum Schluss: alle 28 gemischt' : `Weiter mit Gruppe ${step + 2}: ${after}`;
      groupBtn.onclick = () => { getState().scope = getState().chapter = after; save(); after === 'all' ? startTest() : startFirst(); };
      const whole = after === 'all' ? 'Alle sechs Gruppen sitzen. Jetzt alle 28 gemischt, wie im Test.' : `Gruppe ${step + 1} sitzt.`;
      $('#done-text').textContent = session.kind === 'test' ? `Alle Fische fehlerfrei. ${whole}` : whole;
      nextBtn.classList.remove('primary');
      if (nextBtn.onclick === startTest) nextBtn.textContent = 'Erst noch der Test dieser Gruppe';
    } else nextBtn.classList.add('primary');
    show('done');
  }

  // a round keeps its step on the path, even when finishing it would move the path on
  const pin = () => { getState().scope = scope(); };
  function startFirst() {
    pin();
    const st = S();
    if (st.first.done) { st.first = { i: 0, done: false }; st.miss = []; st.run = null; for (const w of selected()) delete st.s[w.id]; save(); }
    session = { kind: 'first', queue: selected().map(w => w.id), i: st.first.i, total: selected().length };
    ask(selected()[session.i]);
  }
  // skip the first pass: what was answered keeps its result, everything not reached yet goes to "Üben"
  function skipFirst() {
    pin();
    const st = S();
    for (const w of selected()) if (!st.s[w.id]) { st.s[w.id] = { k: 0, st: 0 }; st.miss.push(w.id); }
    st.first = { i: selected().length, done: true };
    save(); open();
  }
  function startPractice() {
    pin();
    const s = S().s;
    const queue = shuffle(selected().filter(w => s[w.id] && !s[w.id].k).map(w => w.id));
    if (!queue.length) return open();
    session = { kind: 'practice', queue, i: 0, total: queue.length };
    ask(byId.get(queue[0]));
  }
  function startTest() {
    pin();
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
    const mode = isCards ? 'cards' : 'words';
    for (const b of document.querySelectorAll('#mode button')) b.setAttribute('aria-pressed', b.dataset.mode === mode);
    // the path: number, name and how many sit already
    const here = nextOnPath();
    for (const b of document.querySelectorAll('#scope button')) {
      const sc = b.dataset.scope, i = PATH.indexOf(sc) + 1, k = known(sc), all = listOf(sc).length;
      b.setAttribute('aria-pressed', sc === scope());
      b.dataset.state = k === all ? 'done' : sc === here ? 'next' : '';
      b.innerHTML = `<span class="gc-n">${k === all ? '✓' : i}</span>${sc === 'all' ? 'Alle 28 gemischt' : esc(sc)}<span class="gc-p">${k}/${all}</span>`;
    }
    for (const el of [$('#summary'), $('.steps-list'), $('.verb-list')]) el.hidden = isCards;
    $('#cards-setup').hidden = !isCards;
    // the cards read the progress of this group, they never change it (except „Üben zählt“)
    if (isCards) cards.render({
      all: selected(),
      practice: selected().filter(w => st.s[w.id] && !st.s[w.id].k),
      starred: selected().filter(w => stars.has(w.id)),
      test: (() => { const ids = new Set(st.run ? st.run.order : testIds()); return selected().filter(w => ids.has(w.id)); })(),
    }, scope());
    $('#mode-sub').textContent = isCards ? 'Karteikarten' : 'Bild → Name';
    $('#scope-note').textContent = `Schritt ${PATH.indexOf(scope()) + 1} von ${PATH.length}: ${SCOPES[scope()].note} ${isCards ? `${count} Karten` : n(count)}.`;
    $('#list-label').textContent = SCOPES[scope()].list;
    $('#step-first').textContent = `Alle ${count} Fische einmal, in der Reihenfolge des Skripts. Richtig kommt zu „Kann ich“, der Rest zu „Üben“`;
    $('#step-practice').textContent = 'Nur die Fische unter „Üben“. Ein Fisch sitzt, wenn du ihn zweimal richtig benannt hast';
    const nTest = testIds().length;
    $('#step-test').textContent = nTest < count
      ? `Nur die ${n(nTest)}, die im ersten Durchgang falsch waren, gemischt. Fehler kommen zurück zu „Üben“`
      : `Alle ${count} Fische gemischt, wie im Test. Fehler kommen zurück zu „Üben“`;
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
    session = null; fish = null;
    show('words');
  }

  // the list: grouped by script page, with the picture, searchable by every name
  const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function renderList() {
    const st = S(), q = fold($('#list-search').value.trim());
    const onlyStars = !!getState().listStars;
    const nStars = stars.count(selected());
    $('#list-star').setAttribute('aria-pressed', onlyStars);
    $('#list-star').setAttribute('aria-label', onlyStars ? 'Alle Fische zeigen' : 'Nur markierte Fische zeigen');
    $('#list-star-n').textContent = nStars;
    $('#list-label').textContent = SCOPES[scope()].list + (nStars ? ` · ★ ${nStars}` : '');
    // by group, in script order inside each
    const byGroup = [...selected()].sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group) || a.n - b.n);
    const shown = byGroup.filter(w => (!onlyStars || stars.has(w.id)) && (!q || fold(w.name).includes(q)));
    let section = '', html = '';
    for (const w of shown) {
      const e = st.s[w.id], cls = e?.k ? 'kann' : e ? 'lernen' : 'offen';
      const head = w.group;
      if (head !== section) { section = head; html += `<h3 class="wsec">${esc(head)}</h3>`; }
      const on = stars.has(w.id);
      html += `<div class="frow ${cls}${on ? ' starred' : ''}"><span class="fpic"><img src="${w.img}" alt="" loading="lazy" decoding="async"></span>`
        + `<span class="ftext"><span class="fname">${esc(w.name)}</span><span class="fpage">Skript ${esc(w.section)}</span></span>`
        + `<button class="wstar" type="button" data-star="${w.id}" aria-pressed="${on}" aria-label="${esc(w.name)} markieren">${STAR_SVG}</button></div>`;
    }
    $('#word-list').innerHTML = html || `<p class="quiet small">${onlyStars && !nStars ? 'Noch keine markierten Fische. Tippe beim Lernen oder hier in der Liste auf den Stern.' : 'Kein Fisch gefunden.'}</p>`;
  }

  // ---------- wiring ----------
  $('#list-search').oninput = renderList;
  // stars: on the question, in the list (just that row changes, so the list doesn't redraw), the filter button
  $('#ask-star').onpointerdown = e => e.preventDefault();   // keep the focus (and the phone keyboard) in the field
  $('#ask-star').onclick = () => { if (fish) $('#ask-star').setAttribute('aria-pressed', stars.toggle([fish.id])); };
  $('#word-list').addEventListener('click', e => {
    const b = e.target.closest('[data-star]');
    if (!b) return;
    const on = stars.toggle([b.dataset.star]);
    b.setAttribute('aria-pressed', on);
    b.closest('.frow').classList.toggle('starred', on);
    const k = stars.count(selected());
    $('#list-star-n').textContent = k;
    $('#list-label').textContent = SCOPES[scope()].list + (k ? ` · ★ ${k}` : '');
  });
  $('#list-star').onclick = () => { getState().listStars = !getState().listStars; save(); renderList(); };
  for (const b of document.querySelectorAll('#scope button')) b.onclick = () => { getState().scope = getState().chapter = b.dataset.scope; save(); open(); };
  $('#ask-override').onclick = override;
  for (const b of document.querySelectorAll('#mode button')) b.onclick = () => {
    const st = getState();
    st.tab = b.dataset.mode === 'cards' ? 'cards' : null;
    if (CHAPTERS.includes(st.chapter)) st.scope = st.chapter; else delete st.scope;
    save(); open();
  };
  $('#go-first').onclick = startFirst;
  $('#skip-first').onclick = skipFirst;
  $('#go-practice').onclick = startPractice;
  $('#go-test').onclick = startTest;
  $('#ask-back').onclick = open;
  for (const b of document.querySelectorAll('[data-to-words]')) b.onclick = open;
  $('#ask-go').onclick = () => (checked ? next() : checkFish());
  $('#ask-form').onsubmit = e => {
    e.preventDefault();
    // this Enter only checks; stopping it keeps the "Enter = next fish" shortcut below from skipping the result
    e.stopPropagation();
    if (!checked) checkFish();
  };
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('button')) return;
    if (!$('#ask').hidden && checked && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); next(); }
  });

  return { open, get fish() { return fish; } };
}
