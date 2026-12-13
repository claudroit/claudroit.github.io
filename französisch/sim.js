// Ähnliche Wörter: one group of easily mixed-up words per card. Every row shows a word's German from the book,
// the French is typed for each row. A card is right when every row is right. Built like the other exercises:
// first pass → practice (two perfect rounds in a row) → final test, saved in this browser; „‹ Pause“ keeps everything.
// Rows with exactly the same German (Mensch, Mensch) take either word, but not the same one twice.
function initSim({ $, getState, save, show, back }) {
  const byId = new Map(SIM.map(g => [g.id, g]));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const dateFmt = new Intl.DateTimeFormat('de-CH', { day: 'numeric', month: 'numeric' });
  const NEAR = { accent: 'Akzent', article: 'Artikel fehlt', fem: 'weibliche Form fehlt', dash: 'Bindestrich/Leerzeichen', gender: '(m) oder (f) fehlt', genderWrong: 'falsches Geschlecht' };

  function S() {
    const st = getState();
    st.sim ||= {};
    const v = st.sim;
    v.s ||= {}; v.first ||= { i: 0, done: false }; v.tests ||= []; v.miss ||= [];
    if (v.run === undefined) v.run = null;
    return v;
  }
  function counts() {
    const s = S().s;
    let kann = 0, lernen = 0;
    for (const g of SIM) { const e = s[g.id]; if (e?.k) kann++; else if (e) lernen++; }
    return { kann, lernen, offen: SIM.length - kann - lernen };
  }
  function testIds() {
    const st = S(), miss = new Set(st.miss);
    const ids = SIM.filter(g => miss.has(g.id)).map(g => g.id);
    return st.first.done && ids.length ? ids : SIM.map(g => g.id);
  }

  // ---------- overview (inside the „Ähnlich“ tab) ----------
  function render() {
    const st = S(), c = counts(), n = SIM.length, nTest = testIds().length, words = SIM.reduce((a, g) => a + g.words.length, 0);
    const tests = st.tests.slice(-4).map(t => `${t.s}/${t.of} (${dateFmt.format(t.t)})`).join(' · ');
    $('#info').innerHTML = `
      <p class="quiet small">${n} Gruppen mit ${words} Wörtern, die man leicht verwechselt, weil das Deutsch gleich ist oder sich überschneidet (z. B. „nett“: sympathique, gentil, agréable, chouette …). Pro Karte stehen alle Wörter einer Gruppe mit ihrer genauen Übersetzung aus dem Buch, du schreibst jedes auf Französisch. Achte auf die Zusätze im Deutschen, sie zeigen, welches Wort gemeint ist.</p>
      <div class="verb-summary"><span><b${c.kann ? ' class="good"' : ''}>${c.kann}</b>kann ich</span><span><b${c.lernen ? ' class="bad"' : ''}>${c.lernen}</b>üben</span><span><b>${c.offen}</b>noch offen</span></div>
      <ol class="steps-list">
        <li class="step"><div class="step-text"><strong>Erster Durchgang</strong><span>Alle ${n} Gruppen einmal. Ganz richtig kommt zu „Kann ich“, der Rest zu „Üben“</span></div>
          <button id="sim-first" class="step-go ${st.first.done ? '' : 'primary'}">${st.first.done ? 'Nochmal von vorn' : st.first.i ? `Weiter (${st.first.i}/${n})` : 'Starten'}</button></li>
        <li class="step"><div class="step-text"><strong>Üben</strong><span>Nur die Gruppen unter „Üben“. Eine Gruppe sitzt, wenn du sie zweimal hintereinander ganz richtig hast</span></div>
          <button id="sim-practice" class="step-go ${st.first.done && c.lernen ? 'primary' : ''}" ${c.lernen ? '' : 'disabled'}>${c.lernen ? `${c.lernen} üben` : 'Nichts zu üben'}</button></li>
        <li class="step"><div class="step-text"><strong>Abschlusstest</strong><span>${nTest < n ? `Nur die ${nTest} Gruppen, die im ersten Durchgang falsch waren, gemischt` : `Alle ${n} Gruppen gemischt`}. Fehler kommen zurück zu „Üben“</span>${tests ? `<span class="step-note">Bisher: ${tests}</span>` : ''}</div>
          <button id="sim-test" class="step-go ${st.first.done && !c.lernen ? 'primary' : ''}">${st.run ? `Weiter (${st.run.i}/${st.run.order.length})` : 'Test starten'}</button></li>
      </ol>
      <details class="verb-list"><summary>Alle Gruppen</summary>
        ${SIM.map(g => {
          const e = st.s[g.id], cls = e?.k ? 'kann' : e ? 'lernen' : 'offen';
          return `<div class="vc-row ${cls}"><div class="vc-head"><span class="vinf">${esc(g.title)}</span></div>
            <div class="sim-list">${g.words.map(w => `<span lang="fr"><b>${esc(shownFr(w.fr))}</b></span><span class="vde">${esc(w.de)}</span>`).join('')}</div></div>`;
        }).join('')}
      </details>`;
    $('#sim-first').onclick = startFirst;
    $('#sim-practice').onclick = startPractice;
    $('#sim-test').onclick = startTest;
  }

  // ---------- one group on screen ----------
  let session = null, group = null, rows = [], checked = false;
  function ask(g) {
    group = g; checked = false;
    rows = shuffle(g.words);
    const k = session.kind;
    $('#sim-mode').textContent = k === 'first' ? 'Erster Durchgang' : k === 'practice' ? 'Üben' : 'Abschlusstest';
    $('#sim-progress').textContent = k === 'practice' ? `noch ${session.queue.length - session.i}` : `${session.i + 1}/${session.total}`;
    $('#sim-bar').style.width = `${Math.round(session.i / Math.max(1, k === 'practice' ? session.queue.length : session.total) * 1000) / 10}%`;
    $('#sim-title').textContent = g.title;
    $('#sim-count').textContent = `${g.words.length} Wörter`;
    $('#sim-verdict').textContent = ''; $('#sim-verdict').dataset.result = '';
    $('#sim-form').innerHTML = rows.map((w, i) => `
      <label class="sim-row" data-i="${i}">
        <span class="sim-de">${esc(w.de)}</span>
        <input class="conj-input" data-i="${i}" lang="fr" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="${i === rows.length - 1 ? 'go' : 'next'}">
        <span class="sim-fix" aria-live="polite"></span>
      </label>`).join('');
    $('#sim-go').textContent = 'Prüfen';
    show('sim');
    $('#sim-form input').focus();
  }
  function check() {
    if (!group || checked) return;
    checked = true;
    const used = new Set();
    let right = 0;
    for (const input of $('#sim-form').querySelectorAll('input')) {
      const w = rows[+input.dataset.i], row = input.closest('.sim-row'), fix = row.querySelector('.sim-fix');
      // words of this group with exactly this German: either one counts, each once
      const pool = group.words.filter(x => x.de === w.de && !used.has(x.id));
      const hit = pool.find(x => checkFr(x, input.value, [], WORDS).result === 'right');
      input.readOnly = true;
      if (hit) { used.add(hit.id); right++; row.dataset.result = 'right'; fix.textContent = '✓'; continue; }
      const want = pool[0] || w, r = checkFr(want, input.value, [], WORDS);
      used.add(want.id);
      row.dataset.result = !input.value.trim() ? 'empty' : NEAR[r.result] ? 'accent' : 'wrong';
      fix.innerHTML = `${esc(shownFr(want.fr))}${NEAR[r.result] ? ` <small>· ${NEAR[r.result]}</small>` : ''}`;
    }
    document.activeElement?.blur?.();
    const perfect = right === rows.length;
    $('#sim-verdict').dataset.result = perfect ? 'right' : 'wrong';
    $('#sim-verdict').textContent = perfect ? 'Perfekt' : `${right} von ${rows.length} richtig`;
    $('#sim-go').textContent = 'Weiter';
    record(perfect);
  }

  // ---------- the three runs ----------
  function record(perfect) {
    const st = S(), s = st.s, id = group.id;
    if (session.kind === 'first') {
      s[id] = perfect ? { k: 1 } : { k: 0, st: 0 };
      st.miss = st.miss.filter(x => x !== id);
      if (!perfect) st.miss.push(id);
      st.first.i = session.i + 1;
      if (st.first.i >= SIM.length) st.first.done = true;
    } else if (session.kind === 'practice') {
      const e = s[id] || { k: 0, st: 0 };
      if (perfect) {
        e.st = (e.st || 0) + 1;
        if (e.st >= 2) { e.k = 1; delete e.st; }
        else session.queue.splice(Math.min(session.queue.length, session.i + 4), 0, id);
      } else {
        e.st = 0;
        session.queue.splice(Math.min(session.queue.length, session.i + 3), 0, id);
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
    const st = S(), c = counts(), list = $('#sim-done-list'), nextBtn = $('#sim-done-next');
    list.innerHTML = '';
    if (session.kind === 'first') {
      $('#sim-done-title').textContent = 'Erster Durchgang fertig';
      $('#sim-done-text').textContent = `${c.kann} Gruppen kannst du schon, ${c.lernen} übst du jetzt.`;
      nextBtn.textContent = c.lernen ? `${c.lernen} Gruppen üben` : 'Zum Abschlusstest';
      nextBtn.onclick = c.lernen ? startPractice : startTest;
    } else if (session.kind === 'practice') {
      $('#sim-done-title').textContent = 'Alle Gruppen gelernt';
      $('#sim-done-text').textContent = 'Jede Gruppe unter „Üben“ sitzt jetzt. Zeit für den Abschlusstest.';
      nextBtn.textContent = 'Abschlusstest starten';
      nextBtn.onclick = startTest;
    } else {
      const run = st.run;
      st.tests = [...st.tests, { t: Date.now(), s: run.ok, of: run.order.length }].slice(-10);
      $('#sim-done-title').textContent = `${run.ok} von ${run.order.length} richtig`;
      $('#sim-done-text').textContent = run.wrong.length ? `Diese ${run.wrong.length === 1 ? 'kommt' : `${run.wrong.length} kommen`} zurück zu „Üben“:` : 'Alle Gruppen fehlerfrei.';
      list.innerHTML = run.wrong.map(id => `<span class="chip">${esc(byId.get(id).title)}</span>`).join('');
      st.run = null; save();
      nextBtn.textContent = run.wrong.length ? `${run.wrong.length} Gruppen üben` : 'Zur Übersicht';
      nextBtn.onclick = run.wrong.length ? startPractice : back;
    }
    show('sim-done');
  }
  function startFirst() {
    const st = S();
    if (st.first.done) { st.first = { i: 0, done: false }; st.miss = []; st.run = null; st.s = {}; save(); }
    session = { kind: 'first', queue: SIM.map(g => g.id), i: st.first.i, total: SIM.length };
    ask(SIM[session.i]);
  }
  function startPractice() {
    const s = S().s;
    const queue = shuffle(SIM.filter(g => s[g.id] && !s[g.id].k).map(g => g.id));
    if (!queue.length) return back();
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

  // ---------- wiring ----------
  $('#sim-go').onclick = () => (checked ? next() : check());
  $('#sim-form').onsubmit = e => e.preventDefault();
  $('#sim-form').addEventListener('keydown', e => {
    if (e.key !== 'Enter' || checked) return;
    e.preventDefault(); e.stopPropagation();
    const inputs = [...$('#sim-form').querySelectorAll('input')], i = inputs.indexOf(e.target);
    if (i >= 0 && i < inputs.length - 1) inputs[i + 1].focus(); else check();
  });
  addEventListener('keydown', e => {
    if ($('#sim').hidden || !checked || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('button')) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); }
  });
  $('#sim-back').onclick = () => { session = null; group = null; back(); };
  $('#sim-done-back').onclick = () => { session = null; back(); };
  for (const b of document.querySelectorAll('#sim-accents button')) {
    b.onpointerdown = e => e.preventDefault();
    b.onclick = () => {
      const input = document.activeElement?.closest?.('#sim-form input') || $('#sim-form input:not([readonly])');
      if (!input || input.readOnly) return;
      const a = input.selectionStart ?? input.value.length, z = input.selectionEnd ?? a;
      input.value = input.value.slice(0, a) + b.textContent + input.value.slice(z);
      input.setSelectionRange(a + 1, a + 1); input.focus();
    };
  }
  return { render };
}
