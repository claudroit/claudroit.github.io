// Verben konjugieren (présent), built like /verben: first pass → practice → final test, saved in this browser.
// A verb is right when all six forms are right; in „Üben“ a verb sits after two perfect rounds in a row.
// Leaving with „‹ Pause“ keeps everything: the first pass and a running test continue where they stopped.
function initVconj({ $, getState, save, show, back }) {
  const byId = new Map(VCONJ.map(v => [v.id, v]));
  const PERSONS = ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'];
  const REFL = ['me', 'te', 'se', 'nous', 'vous', 'se'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const vowel = s => /^[aeiouyéèêâîôûh]/i.test(s);
  const dateFmt = new Intl.DateTimeFormat('de-CH', { day: 'numeric', month: 'numeric' });

  function S() {
    const st = getState();
    st.vconj ||= {};
    const v = st.vconj;
    v.s ||= {}; v.first ||= { i: 0, done: false }; v.tests ||= []; v.miss ||= [];
    if (v.run === undefined) v.run = null;
    return v;
  }
  // the pronoun in front of each form: j' / je m' / tu t' … before a vowel
  function pron(v, p) {
    const f = v.forms[p][0];
    if (v.reflexive) {
      if (p >= 3 && p <= 4) return `${PERSONS[p]} ${REFL[p]}`;
      return vowel(f) ? `${PERSONS[p]} ${REFL[p][0]}’` : `${PERSONS[p]} ${REFL[p]}`;
    }
    return p === 0 && vowel(f) ? 'j’' : PERSONS[p];
  }
  const full = (v, p) => { const pr = pron(v, p); return pr.endsWith('’') ? pr + v.forms[p][0] : `${pr} ${v.forms[p][0]}`; };

  function counts() {
    const s = S().s;
    let kann = 0, lernen = 0;
    for (const v of VCONJ) { const e = s[v.id]; if (e?.k) kann++; else if (e) lernen++; }
    return { kann, lernen, offen: VCONJ.length - kann - lernen };
  }
  function testIds() {
    const st = S(), miss = new Set(st.miss);
    const ids = VCONJ.filter(v => miss.has(v.id)).map(v => v.id);
    return st.first.done && ids.length ? ids : VCONJ.map(v => v.id);
  }

  // ---------- overview (inside the „Verben“ tab) ----------
  function render() {
    const st = S(), c = counts(), n = VCONJ.length, nTest = testIds().length;
    const tests = st.tests.slice(-4).map(t => `${t.s}/${t.of} (${dateFmt.format(t.t)})`).join(' · ');
    const el = $('#info');
    el.innerHTML = `
      <p class="quiet small">Alle ${n} Verben aus den Vokabeln von 3.6, 4.1 und 4.2 im Präsens, wie in /verben: alle sechs Formen schreiben. Auch être, avoir und faire sind dabei, weil sie in Ausdrücken vorkommen (être membre de, avoir un faible pour, faire partie de).</p>
      <div class="verb-summary"><span><b${c.kann ? ' class="good"' : ''}>${c.kann}</b>kann ich</span><span><b${c.lernen ? ' class="bad"' : ''}>${c.lernen}</b>üben</span><span><b>${c.offen}</b>noch offen</span></div>
      <ol class="steps-list">
        <li class="step"><div class="step-text"><strong>Erster Durchgang</strong><span>Alle ${n} Verben einmal, in Buchreihenfolge. Alle sechs Formen richtig kommt zu „Kann ich“, der Rest zu „Üben“</span></div>
          <button id="vc-first" class="step-go ${st.first.done ? '' : 'primary'}">${st.first.done ? 'Nochmal von vorn' : st.first.i ? `Weiter (${st.first.i}/${n})` : 'Starten'}</button></li>
        <li class="step"><div class="step-text"><strong>Üben</strong><span>Nur die Verben unter „Üben“. Ein Verb sitzt, wenn du es zweimal hintereinander ganz richtig hast</span></div>
          <button id="vc-practice" class="step-go ${st.first.done && c.lernen ? 'primary' : ''}" ${c.lernen ? '' : 'disabled'}>${c.lernen ? `${c.lernen} üben` : 'Nichts zu üben'}</button></li>
        <li class="step"><div class="step-text"><strong>Abschlusstest</strong><span>${nTest < n ? `Nur die ${nTest} Verben, die im ersten Durchgang falsch waren, gemischt` : `Alle ${n} Verben gemischt`}. Fehler kommen zurück zu „Üben“</span>${tests ? `<span class="step-note">Bisher: ${tests}</span>` : ''}</div>
          <button id="vc-test" class="step-go ${st.first.done && !c.lernen ? 'primary' : ''}">${st.run ? `Weiter (${st.run.i}/${st.run.order.length})` : 'Test starten'}</button></li>
      </ol>
      <details class="verb-list"><summary>Alle Verben mit Formen</summary>
        ${VCONJ.map(v => {
          const e = st.s[v.id], cls = e?.k ? 'kann' : e ? 'lernen' : 'offen';
          return `<div class="vc-row ${cls}"><div class="vc-head"><span class="vinf" lang="fr">${esc(v.inf)}</span><span class="vde">${esc(v.de)} · ${esc(v.from.join(', '))}</span></div>
            <div class="vc-forms" lang="fr">${v.forms.map((f, p) => `<span>${esc(full(v, p))}${f.length > 1 ? ` <i>(${esc(f.slice(1).join(', '))})</i>` : ''}</span>`).join('')}</div></div>`;
        }).join('')}
      </details>`;
    $('#vc-first').onclick = startFirst;
    $('#vc-practice').onclick = startPractice;
    $('#vc-test').onclick = startTest;
  }

  // ---------- one verb on screen ----------
  let session = null, verb = null, checked = false;
  function ask(v) {
    verb = v; checked = false;
    const k = session.kind;
    $('#vc-mode').textContent = k === 'first' ? 'Erster Durchgang' : k === 'practice' ? 'Üben' : 'Abschlusstest';
    $('#vc-progress').textContent = k === 'practice' ? `noch ${session.queue.length - session.i}` : `${session.i + 1}/${session.total}`;
    $('#vc-bar').style.width = `${Math.round(session.i / Math.max(1, k === 'practice' ? session.queue.length : session.total) * 1000) / 10}%`;
    $('#vc-meta').textContent = `${v.group} · ${v.from.join(', ')}`;
    $('#vc-inf').textContent = v.inf;
    $('#vc-de').textContent = v.de;
    $('#vc-verdict').textContent = ''; $('#vc-verdict').dataset.result = '';
    const form = $('#vc-form');
    form.innerHTML = v.forms.map((f, p) => `
      <label class="conj-row" data-p="${p}">
        <span class="conj-pron">${esc(pron(v, p))}</span>
        <input class="conj-input" data-p="${p}" lang="fr" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="${p === 5 ? 'go' : 'next'}">
        <span class="conj-fix" aria-live="polite"></span>
      </label>`).join('');
    $('#vc-go').textContent = 'Prüfen';
    show('vconj');
    form.querySelector('input').focus();
  }
  // the pronoun is already shown: take it off if it was typed anyway
  const strip = s => s.replace(/[’‘]/g, "'").replace(/^\s*(?:j'\s*|(?:je|tu|il|elle|on|nous|vous|ils|elles)\s+)/i, '').replace(/^\s*(?:(?:me|te|se|nous|vous)\s+|[mts]'\s*)/i, '');
  function check() {
    if (!verb || checked) return;
    checked = true;
    let right = 0;
    for (const input of $('#vc-form').querySelectorAll('input')) {
      const p = +input.dataset.p, alts = verb.forms[p], typed = normalizeFr(strip(input.value));
      const row = input.closest('.conj-row'), fix = row.querySelector('.conj-fix');
      const ok = alts.some(a => normalizeFr(a) === typed);
      const accent = !ok && typed && alts.some(a => foldFr(normalizeFr(a)) === foldFr(typed));
      row.dataset.result = ok ? 'right' : accent ? 'accent' : typed ? 'wrong' : 'empty';
      input.readOnly = true;
      if (ok) { right++; fix.textContent = '✓'; } else fix.textContent = alts[0];
    }
    document.activeElement?.blur?.();
    const perfect = right === 6;
    $('#vc-verdict').dataset.result = perfect ? 'right' : 'wrong';
    $('#vc-verdict').textContent = perfect ? 'Perfekt' : `${right} von 6 richtig`;
    $('#vc-go').textContent = 'Weiter';
    record(perfect);
  }

  // ---------- the three runs ----------
  function record(perfect) {
    const st = S(), s = st.s, id = verb.id;
    if (session.kind === 'first') {
      s[id] = perfect ? { k: 1 } : { k: 0, st: 0 };
      st.miss = st.miss.filter(x => x !== id);
      if (!perfect) st.miss.push(id);
      st.first.i = session.i + 1;
      if (st.first.i >= VCONJ.length) st.first.done = true;
    } else if (session.kind === 'practice') {
      const e = s[id] || { k: 0, st: 0 };
      if (perfect) {
        e.st = (e.st || 0) + 1;
        if (e.st >= 2) { e.k = 1; delete e.st; }
        else session.queue.splice(Math.min(session.queue.length, session.i + 5), 0, id);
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
    const st = S(), c = counts(), list = $('#vc-done-list'), nextBtn = $('#vc-done-next');
    list.innerHTML = '';
    if (session.kind === 'first') {
      $('#vc-done-title').textContent = 'Erster Durchgang fertig';
      $('#vc-done-text').textContent = `${c.kann} Verben kannst du schon, ${c.lernen} übst du jetzt.`;
      nextBtn.textContent = c.lernen ? `${c.lernen} Verben üben` : 'Zum Abschlusstest';
      nextBtn.onclick = c.lernen ? startPractice : startTest;
    } else if (session.kind === 'practice') {
      $('#vc-done-title').textContent = 'Alle Verben gelernt';
      $('#vc-done-text').textContent = 'Jedes Verb unter „Üben“ sitzt jetzt. Zeit für den Abschlusstest.';
      nextBtn.textContent = 'Abschlusstest starten';
      nextBtn.onclick = startTest;
    } else {
      const run = st.run;
      st.tests = [...st.tests, { t: Date.now(), s: run.ok, of: run.order.length }].slice(-10);
      $('#vc-done-title').textContent = `${run.ok} von ${run.order.length} richtig`;
      $('#vc-done-text').textContent = run.wrong.length ? `Diese ${run.wrong.length === 1 ? 'kommt' : `${run.wrong.length} kommen`} zurück zu „Üben“:` : 'Alle Verben fehlerfrei.';
      list.innerHTML = run.wrong.map(id => `<span class="chip" lang="fr">${esc(byId.get(id).inf)}</span>`).join('');
      st.run = null; save();
      nextBtn.textContent = run.wrong.length ? `${run.wrong.length} Verben üben` : 'Zur Übersicht';
      nextBtn.onclick = run.wrong.length ? startPractice : back;
    }
    show('vconj-done');
  }
  function startFirst() {
    const st = S();
    if (st.first.done) { st.first = { i: 0, done: false }; st.miss = []; st.run = null; st.s = {}; save(); }
    session = { kind: 'first', queue: VCONJ.map(v => v.id), i: st.first.i, total: VCONJ.length };
    ask(VCONJ[session.i]);
  }
  function startPractice() {
    const s = S().s;
    const queue = shuffle(VCONJ.filter(v => s[v.id] && !s[v.id].k).map(v => v.id));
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
  $('#vc-go').onclick = () => (checked ? next() : check());
  $('#vc-form').onsubmit = e => e.preventDefault();
  $('#vc-form').addEventListener('keydown', e => {
    if (e.key !== 'Enter' || checked) return;
    e.preventDefault(); e.stopPropagation();
    const inputs = [...$('#vc-form').querySelectorAll('input')], i = inputs.indexOf(e.target);
    if (i >= 0 && i < inputs.length - 1) inputs[i + 1].focus(); else check();
  });
  addEventListener('keydown', e => {
    if ($('#vconj').hidden || !checked || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('button')) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); }
  });
  $('#vc-back').onclick = () => { session = null; verb = null; back(); };
  $('#vc-done-back').onclick = () => { session = null; back(); };
  for (const b of document.querySelectorAll('#vc-accents button')) {
    b.onpointerdown = e => e.preventDefault();
    b.onclick = () => {
      const input = document.activeElement?.closest?.('#vc-form input') || $('#vc-form input:not([readonly])');
      if (!input || input.readOnly) return;
      const a = input.selectionStart ?? input.value.length, z = input.selectionEnd ?? a;
      input.value = input.value.slice(0, a) + b.textContent + input.value.slice(z);
      input.setSelectionRange(a + 1, a + 1); input.focus();
    };
  }
  return { render };
}
