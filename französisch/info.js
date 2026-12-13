// The three reading pages next to the exercises: Adjektive (adjective → noun), Kästen (the book's boxes), Änderungen.
function initInfo({ $ }) {
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const label = fr => shownFr(fr);   // like the solutions: l'homme (m), les gens (m)

  function adjectives() {
    const q = ($('#info-search')?.value || '').trim().toLowerCase();
    const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const rows = ADJECTIVES.filter(a => !q || fold([a.word.fr, a.word.de, a.noun || '', a.nounDe || ''].join(' ')).includes(fold(q)));
    const inBook = ADJECTIVES.filter(a => a.inBook).length;
    let html = '', group = '';
    for (const a of rows) {
      if (a.word.group !== group) { group = a.word.group; html += `<h3 class="wsec">${esc(group)} · ${esc(CHAPTERS[group])}</h3>`; }
      html += `<div class="adj-row">
        <div><span lang="fr" class="adj-fr">${esc(label(a.word.fr))}</span><span class="adj-de">${esc(a.word.de)}</span></div>
        <span class="adj-arrow" aria-hidden="true">→</span>
        <div>${a.noun
          ? `<span lang="fr" class="adj-fr">${esc(label(a.noun))}</span>${a.inBook ? '<span class="adj-book">im Buch</span>' : ''}<span class="adj-de">${esc(a.nounDe)}</span>`
          : '<span class="adj-none">kein gängiges Nomen</span>'}</div>
      </div>`;
    }
    return { intro: `${ADJECTIVES.length} Adjektive aus 3.6, 4.1 und 4.2 mit ihrem Nomen. ${inBook} der Nomen stehen selbst in den Vokabeln („im Buch“), die anderen sind zum Verstehen, nicht aus dem Buch.`, html: html || '<p class="quiet small">Nichts gefunden.</p>' };
  }

  function boxes() {
    return BOXES.map(b => `<article class="book-box">
      <header><h3>${b.title}</h3><span class="quiet small">${esc(b.page)}</span>${b.mark ? '<span class="book-mark" aria-hidden="true">!</span>' : ''}</header>
      ${b.parts.map(([kind, a, c]) => kind === 'ex'
        ? `<div class="book-ex"><span lang="fr">• ${esc(a)}</span><span class="book-de">• ${esc(c)}</span></div>`
        : kind === 'note' ? `<p class="book-note"><span>Deine Notiz</span>${esc(a)}</p>`
        : `<p class="${kind === 'red' ? 'book-red' : ''}">${a}</p>`).join('')}
      ${b.img ? `<details class="book-img"><summary>Original aus dem Buch</summary><img src="${b.img}" alt="${esc(b.title)}, Kasten aus dem Buch (${esc(b.page)})" loading="lazy"></details>` : ''}
    </article>`).join('');
  }

  function changes() {
    const c = CHANGES;
    return `<p class="quiet small">Nach den markierten Buchseiten vom ${esc(c.date)}.</p>
      <h3 class="wsec">Entfernt</h3>
      ${c.removed.map(r => `<div class="chg-row chg-removed"><span lang="fr"><s>${esc(r.fr)}</s></span><span class="adj-de">${esc(r.de)} · ${esc(r.why)}</span></div>`).join('')}
      <p class="quiet small">Das Wort kommt in keiner Übung mehr vor. Dein Fortschritt bei allen anderen Wörtern bleibt, wie er ist.</p>
      <h3 class="wsec">Korrigiert</h3>
      ${c.fixed.map(r => `<div class="chg-row"><span lang="fr" class="adj-fr">${esc(r.fr)}</span><span class="adj-de">${esc(r.why)}</span></div>`).join('')}
      <h3 class="wsec">Neu</h3>
      ${c.added.map(t => `<p class="chg-row">${esc(t)}</p>`).join('')}
      <h3 class="wsec">Markierungen im Buch (keine Änderung an den Vokabeln)</h3>
      ${c.notes.map(([page, t]) => `<p class="chg-row"><span class="chg-page">${esc(page)}</span><span>${t}</span></p>`).join('')}
      <h3 class="wsec">Unverändert</h3>
      <p class="chg-row">${esc(c.unchanged)}</p>`;
  }

  // Gegenteile: every pair once, in book order, searchable
  function opposites() {
    const q = fold(($('#info-search')?.value || '').trim());
    const seen = new Set(), pairs = [];
    for (const p of PAIRS.ant) for (const b of p.answers) {
      const [x, y] = p.prompt.n < b.n ? [p.prompt, b] : [b, p.prompt];
      const key = x.id + '|' + y.id;
      if (!seen.has(key)) { seen.add(key); pairs.push([x, y]); }
    }
    pairs.sort((a, b) => a[0].n - b[0].n || a[1].n - b[1].n);
    const rows = pairs.filter(([x, y]) => !q || fold([x.fr, x.de, y.fr, y.de].join(' ')).includes(q));
    let html = '', group = '';
    for (const [x, y] of rows) {
      if (x.group !== group) { group = x.group; html += `<h3 class="wsec">${esc(group)} · ${esc(CHAPTERS[group])}</h3>`; }
      html += `<div class="adj-row">
        <div><span lang="fr" class="adj-fr">${esc(label(x.fr))}</span><span class="adj-de">${esc(x.de)}</span></div>
        <span class="adj-arrow" aria-hidden="true">↔</span>
        <div><span lang="fr" class="adj-fr">${esc(label(y.fr))}</span><span class="adj-de">${esc(y.de)}</span></div>
      </div>`;
    }
    return { count: pairs.length, html: html || '<p class="quiet small">Nichts gefunden.</p>' };
  }
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  function render(tab) {
    const el = $('#info');
    // the search text belongs to its tab
    if (el.dataset.tab !== tab) { const old = $('#info-search'); if (old) old.value = ''; el.dataset.tab = tab; }
    if (tab === 'antlist') {
      const keep = $('#info-search')?.value || '';
      const o = opposites();
      el.innerHTML = `<p class="quiet small">${o.count} Gegenteil-Paare aus 3.6, 4.1 und 4.2. Unter „Üben“ wird jedes Paar in beide Richtungen abgefragt.</p>
        <input id="info-search" class="conj-input list-search" type="search" placeholder="Wort suchen …" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(keep)}">
        <div id="info-list">${o.html}</div>`;
      $('#info-search').oninput = () => { $('#info-list').innerHTML = opposites().html; };
      return;
    }
    if (tab === 'adj') {
      const keep = $('#info-search')?.value || '';
      const a = adjectives();
      el.innerHTML = `<p class="quiet small">${esc(a.intro)}</p>
        <input id="info-search" class="conj-input list-search" type="search" placeholder="Adjektiv oder Nomen suchen …" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(keep)}">
        <div id="info-list">${a.html}</div>`;
      $('#info-search').oninput = () => { $('#info-list').innerHTML = adjectives().html; };
    } else if (tab === 'boxes') {
      el.innerHTML = `<p class="quiet small">Die blauen Kästen aus 3.6, 4.1 und 4.2, die nicht durchgestrichen sind, Wort für Wort aus dem Buch.</p>${boxes()}`;
    } else {
      el.innerHTML = changes();
    }
  }
  return { render };
}
