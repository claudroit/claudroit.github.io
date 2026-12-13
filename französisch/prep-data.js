// Präpositionen: the words of 3.6, 4.1 and 4.2 with à, de, du, pour or par, one card per gap ("plaire ___ qn" → à),
// plus verbs that take no preposition in French although German uses a dative ("aider ___ qn" → –).
// Cards are built from words-data.js; ids come from the word's id and the gap number (prep-f40-0).
const PREP_SKIP = [];
// no preposition: the traps (written exactly as in words-data.js)
const PREP_NONE = [
  'énerver qn', 'ennuyer qn', 'intéresser qn', 'dégoûter qn', 'caractériser qn',
];
const GAP = '___';

const PREPS = (() => {
  const words = typeof WORDS !== 'undefined' ? WORDS : require('./words-data.js');
  const label = fr => fr.replace(/\s*\((?:m|f|mf|pl|mpl|fpl)\)/g, '').trim();
  const out = [];
  for (const w of words) {
    if (PREP_SKIP.includes(w.fr)) continue;
    // the forms to cut gaps into: "(de qn)", "(de)", "(par)" count as written out, "x/y" forms come from `also`
    const forms = (w.also || [label(w.fr)]).map(f => f.replace(/\((à|de|par|pour)( [^)]*)?\)/g, (_, p, rest) => p + (rest || '')));
    let k = 0;
    for (const form of forms) {
      const re = /(^|\s)(à|de|du|pour|par)(?=\s|$)|(^|\s)(d')(?=\p{L})/gu;
      for (const m of form.matchAll(re)) {
        const lead = m[1] ?? m[3] ?? '', prep = m[2] || m[4];
        const at = m.index + lead.length;
        const gapped = form.slice(0, at) + GAP + (prep === "d'" ? ' ' : '') + form.slice(at + prep.length);
        out.push({ id: `prep-${w.id}-${k++}`, word: w, gapped, full: form, answer: prep === "d'" ? 'de' : prep, prep });
      }
    }
  }
  for (const fr of PREP_NONE) {
    const w = words.find(x => x.fr === fr);
    if (!w) throw new Error('prep-data.js: not in the word list: ' + fr);
    out.push({ id: `prep-${w.id}-0`, word: w, gapped: fr.replace(/ qn\b/, ` ${GAP} qn`), full: fr, answer: '–', prep: '' });
  }
  return out.sort((a, b) => a.word.n - b.word.n || a.id.localeCompare(b.id))
    .map((p, i) => ({ ...p, n: i + 1, choice: true, group: p.word.group, section: p.word.section, de: p.word.de, fr: p.word.fr }));
})();
if (typeof module !== 'undefined') module.exports = PREPS;
