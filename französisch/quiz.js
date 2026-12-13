// Regeltest: a practice test on the rules (blue boxes, chaque/chacun & Co.). One question at a time, tap or type,
// right away a short explanation. The run is saved as you go: „‹ Pause“ and the overview offers to continue it.
// Results of finished tests are kept (last 10); „Falsche nochmal“ repeats only the mistakes.
function initQuiz({ $, getState, save, show, back }) {
  const byId = new Map(QUIZ.map(q => [q.id, q]));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const S = () => {
    const st = getState(); st.quiz ||= {}; st.quiz.topics ||= Object.keys(QUIZ_TOPICS); st.quiz.tests ||= [];
    // questions or topics that were taken out (Charakterisierung): drop them from the choice and from a running test
    st.quiz.topics = st.quiz.topics.filter(t => QUIZ_TOPICS[t]);
    const r = st.quiz.run;
    if (r && r.ids.some(id => !byId.has(id))) {
      const before = r.ids.slice(0, r.i).filter(id => !byId.has(id)).length;
      r.ids = r.ids.filter(id => byId.has(id)); r.i = Math.max(0, r.i - before);
      for (const id of Object.keys(r.answers)) if (!byId.has(id)) delete r.answers[id];
      if (!r.ids.length) st.quiz.run = null;
    }
    return st.quiz;
  };
  const dateFmt = new Intl.DateTimeFormat('de-CH', { day: 'numeric', month: 'numeric' });
  const norm = s => normalizeFr(String(s).replace(/[’‘]/g, "'"));

  // run: { ids, i, answers: { id: { ok, given } }, opts: { id: [options in shown order] } }
  let run = null, answered = false;
  const pool = () => QUIZ.filter(q => S().topics.includes(q.topic));

  // ---------- overview (inside the „Regeltest“ tab) ----------
  function render() {
    const q = S(), r = q.run && q.run.i < q.run.ids.length ? q.run : null;
    const el = $('#info');
    const topics = Object.entries(QUIZ_TOPICS).map(([k, name]) => {
      const n = QUIZ.filter(x => x.topic === k).length;
      return `<button type="button" data-topic="${k}" aria-pressed="${q.topics.includes(k)}">${esc(name)} <span>${n}</span></button>`;
    }).join('');
    const tests = q.tests.slice(-5).reverse().map(t => `<span>${t.s}/${t.of} (${dateFmt.format(t.t)})</span>`).join(' · ');
    el.innerHTML = `
      <p class="quiet small">Fragen zu den Regeln aus den blauen Kästen von 3.6 (L’homme, madame – dame, Personalpronomen) und zu chaque/chacun, personne … ne, tout le monde, tous/toutes, on und quelqu’un d’autre. Nach jeder Frage kommt eine kurze Erklärung.</p>
      ${r ? `<div class="cards-resume"><div class="cards-resume-head"><strong>Angefangener Test</strong><span class="quiet small">Frage ${r.i + 1} von ${r.ids.length} · ✓ ${Object.values(r.answers).filter(a => a.ok).length} · ✗ ${Object.values(r.answers).filter(a => !a.ok).length}</span></div>
        <div class="cards-resume-track" aria-hidden="true"><div style="width:${Math.round(r.i / r.ids.length * 100)}%"></div></div>
        <div class="cards-resume-buttons"><button id="quiz-continue" class="primary" type="button">Weiter</button><button id="quiz-discard" class="link small" type="button">Verwerfen</button></div></div>` : ''}
      <h2 class="cards-new-title">${r ? 'Oder ein neuer Test' : 'Neuer Test'}</h2>
      <div class="quiz-topics" role="group" aria-label="Themen">${topics}</div>
      <button id="quiz-start" class="wide ${r ? 'quiz-secondary' : 'primary'}" type="button"></button>
      ${tests ? `<p class="quiet small">Bisher: ${tests}</p>` : ''}`;
    const n = pool().length;
    $('#quiz-start').textContent = n ? `Test mit ${n} Fragen starten` : 'Mindestens ein Thema wählen';
    $('#quiz-start').disabled = !n;
    $('#quiz-start').onclick = () => start(pool().map(x => x.id));
    for (const b of el.querySelectorAll('[data-topic]')) b.onclick = () => {
      const t = b.dataset.topic, list = S().topics;
      S().topics = list.includes(t) ? list.filter(x => x !== t) : [...list, t];
      save(); render();
    };
    if (r) {
      $('#quiz-continue').onclick = () => { run = S().run; draw(); };
      $('#quiz-discard').onclick = () => { if (confirm('Angefangenen Test verwerfen?')) { S().run = null; save(); render(); } };
    }
  }

  // ---------- a test ----------
  function start(ids) {
    run = { ids: shuffle(ids), i: 0, answers: {}, opts: {} };
    for (const id of run.ids) { const q = byId.get(id); if (q.kind === 'mc') run.opts[id] = shuffle(q.options); }
    S().run = run; save();
    draw();
  }
  const store = () => { S().run = run; save(); };

  function draw() {
    const q = byId.get(run.ids[run.i]), n = run.ids.length;
    answered = !!run.answers[q.id];
    $('#quiz-progress').textContent = `${run.i + 1}/${n}`;
    $('#quiz-bar').style.width = `${Math.round(run.i / n * 1000) / 10}%`;
    $('#quiz-topic').textContent = QUIZ_TOPICS[q.topic];
    $('#quiz-q').hidden = !q.q;
    $('#quiz-q').innerHTML = q.q ? esc(q.q).replace('___', '<span class="quiz-gap">___</span>') : '';
    $('#quiz-ask').textContent = q.ask + (q.hint ? '' : '');
    $('#quiz-hint').hidden = !q.hint;
    $('#quiz-hint').textContent = q.hint || '';
    const opts = $('#quiz-options');
    opts.hidden = q.kind !== 'mc';
    $('#quiz-form').hidden = q.kind !== 'type';
    $('#quiz-accents').hidden = q.kind !== 'type' || answered;
    if (q.kind === 'mc') {
      opts.innerHTML = run.opts[q.id].map((o, k) => `<button type="button" data-k="${k}" lang="fr">${esc(o)}</button>`).join('');
      for (const b of opts.querySelectorAll('button')) b.onclick = () => answer(run.opts[q.id][+b.dataset.k]);
    } else {
      const input = $('#quiz-input');
      input.value = ''; input.readOnly = false; input.dataset.result = '';
      setTimeout(() => input.focus(), 50);
    }
    $('#quiz-result').hidden = true;
    $('#quiz-go').hidden = q.kind === 'mc';
    $('#quiz-go').textContent = 'Prüfen';
    if (answered) showResult(q, run.answers[q.id]);
    show('quiz');
  }

  function answer(given) {
    const q = byId.get(run.ids[run.i]);
    if (answered) return;
    let ok, near = false;
    if (q.kind === 'mc') ok = given === q.options[0];
    else {
      const t = norm(given);
      ok = q.ok.some(a => norm(a) === t);
      near = !ok && q.ok.some(a => foldFr(norm(a)) === foldFr(t));
    }
    const a = { ok, given, near };
    run.answers[q.id] = a;
    answered = true;
    store();
    showResult(q, a);
  }

  function showResult(q, a) {
    document.activeElement?.blur?.();
    if (q.kind === 'mc') {
      for (const b of $('#quiz-options').querySelectorAll('button')) {
        const o = run.opts[q.id][+b.dataset.k];
        b.disabled = true;
        b.dataset.result = o === q.options[0] ? 'right' : o === a.given ? 'wrong' : '';
      }
    } else {
      const input = $('#quiz-input');
      input.value = a.given; input.readOnly = true; input.dataset.result = a.ok ? 'right' : 'wrong'; input.blur();
      $('#quiz-accents').hidden = true;
    }
    $('#quiz-verdict').textContent = a.ok ? 'Richtig' : a.near ? 'Fast: nur der Akzent stimmt nicht' : a.given ? 'Falsch' : 'Nicht gewusst';
    $('#quiz-verdict').dataset.result = a.ok ? 'right' : 'wrong';
    $('#quiz-answer').hidden = a.ok || q.kind === 'mc';
    $('#quiz-answer').textContent = q.kind === 'type' ? q.ok[0].replace(/'/g, '’') : '';
    $('#quiz-why').innerHTML = q.why;
    $('#quiz-result').hidden = false;
    $('#quiz-go').hidden = false;
    $('#quiz-go').textContent = run.i + 1 >= run.ids.length ? 'Ergebnis' : 'Weiter';
  }

  function next() {
    if (!answered) { const q = byId.get(run.ids[run.i]); if (q.kind === 'type') answer($('#quiz-input').value); return; }
    run.i++;
    store();
    if (run.i >= run.ids.length) return finish();
    draw();
  }

  function finish() {
    const wrong = run.ids.filter(id => !run.answers[id]?.ok);
    const ok = run.ids.length - wrong.length;
    S().tests = [...S().tests, { t: Date.now(), s: ok, of: run.ids.length }].slice(-10);
    S().run = null; save();
    $('#quiz-done-title').textContent = `${ok} von ${run.ids.length} richtig`;
    $('#quiz-done-text').textContent = wrong.length ? 'Das waren die Fehler:' : 'Alles richtig. Sehr gut!';
    $('#quiz-done-list').innerHTML = wrong.map(id => {
      const q = byId.get(id);
      const right = q.kind === 'mc' ? q.options[0] : q.ok[0].replace(/'/g, '’');
      return `<div class="quiz-miss"><span class="quiz-miss-q" lang="fr">${q.q ? esc(q.q).replace('___', `<b>${esc(right)}</b>`) : `${esc(q.hint || q.ask)} → <b>${esc(right)}</b>`}</span><span class="quiz-miss-why">${q.why}</span></div>`;
    }).join('');
    const again = $('#quiz-again');
    again.hidden = !wrong.length;
    again.textContent = `Die ${wrong.length} Fehler nochmal`;
    again.onclick = () => start(wrong);
    $('#quiz-restart').classList.toggle('primary', !wrong.length);
    $('#quiz-restart').onclick = () => start(pool().map(x => x.id));
    show('quiz-done');
  }

  // ---------- wiring ----------
  $('#quiz-go').onclick = next;
  $('#quiz-form').onsubmit = e => { e.preventDefault(); e.stopPropagation(); next(); };
  $('#quiz-back').onclick = () => { if (run) store(); run = null; back(); };
  $('#quiz-done-back').onclick = () => { run = null; back(); };
  for (const b of document.querySelectorAll('#quiz-accents button')) {
    b.onpointerdown = e => e.preventDefault();
    b.onclick = () => {
      const input = $('#quiz-input');
      if (input.readOnly) return;
      const a = input.selectionStart ?? input.value.length, z = input.selectionEnd ?? a;
      input.value = input.value.slice(0, a) + b.textContent + input.value.slice(z);
      input.setSelectionRange(a + 1, a + 1); input.focus();
    };
  }
  addEventListener('keydown', e => {
    if ($('#quiz').hidden || !run || e.metaKey || e.ctrlKey || e.altKey) return;
    const q = byId.get(run.ids[run.i]);
    if (!answered && q.kind === 'mc' && /^[1-9]$/.test(e.key)) { const o = run.opts[q.id][+e.key - 1]; if (o) answer(o); }
    else if (answered && (e.key === 'Enter' || e.key === ' ') && !e.target.closest?.('button, input')) { e.preventDefault(); next(); }
    else if (e.key === 'Escape') $('#quiz-back').click();
  });

  return { render };
}
