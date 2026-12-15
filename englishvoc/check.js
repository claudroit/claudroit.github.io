// Checks a typed English answer against the word list. The test allows no synonyms, so only the list's own
// wording counts (and words with exactly the same German, e.g. go with / match: „zu etw. passen“).
// Lenient where the notation isn't part of the word:
//  - labels like (set, set), (fml), (+ sing verb), (opp of …), (syn …), (often used instead of …) are left out
//  - other brackets are optional: "to inherit sth (from sb)", "to cure (a disease)", "wool(len) cardigan"
//  - " / " gives alternatives the list itself has; "be/feel", "drug/medicine" each word on its own
//  - sth / sb / something / somebody / someone may be typed or left out; "your"/"their" for "one's"
//  - "&" or "and", any capitalisation, any apostrophe, accents or none
//  - an extra "to" in front of a word the list writes without it ("to throw up" for "throw up")
// Nearly right ("Fast", still counts as wrong): only the "to" the list writes is missing, or only hyphens/spaces differ.

const LABEL_EN = /^(pl\b|sing\b|be$|ae$|usu\b|inf\b|fml\b|opp\b|syn\b|often\b|\+)|,/;

function normalizeEn(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[’‘`´]/g, "'").replace(/[“”„"«»]/g, '').replace(/[  ]/g, ' ')
    .replace(/…|\.{3}/g, ' ... ')
    .replace(/[–—]/g, '-')
    .replace(/\s*&\s*/g, ' and ')
    .replace(/\b(your|their)\b/g, "one's")
    .replace(/\b(sth|sb|something|somebody|someone)(\s*\/\s*(sth|sb|something|somebody|someone))*\b/g, ' ')
    .replace(/[.!?,;:]+$/, '')
    .replace(/\s+/g, ' ').trim();
}
const foldEn = s => s;   // accents are already gone in normalizeEn
const squashEn = s => s.replace(/[-\s]/g, '');

// what to show as "the" answer: the entry without the labels that aren't English to write
function shownEn(en) {
  return en.replace(/\s*\((?:fml|\+ sing verb|often used instead of [^)]*|opp of [^)]*|syn [^)]*)\)/g, '').trim();
}

// the ways of writing one entry that count as right
const candCache = new Map();
function candidatesEn(w) {
  const key = w.en + '\u0000' + (w.also || []).join('\u0000');
  if (candCache.has(key)) return candCache.get(key);
  const alts = [...(w.also || [])];
  for (const part of w.en.trim().split(/\s+\/\s+/)) alts.push(part);
  const out = new Set();
  for (const alt of alts) {
    // drop label brackets, keep the rest as optional pieces
    const clean = alt.replace(/\s*\(([^)]*)\)/g, (m, inner) => LABEL_EN.test(inner.trim().toLowerCase()) ? '' : m);
    const opts = [...clean.matchAll(/\(([^)]*)\)/g)].map(m => m[0]);
    let forms = [clean];
    for (const o of opts) forms = forms.flatMap(f => [f.replace(o, ''), f.replace(o, o.slice(1, -1))]);
    // an abbreviation and its long form: "GP (General Practitioner)", "DNA (deoxyribonucleic acid)"
    for (const o of opts) { const inner = o.slice(1, -1); if (inner.split(/[\s-]/).length > 1 && /^[A-Z]{2,}/.test(clean)) forms.push(inner); }
    // "be/feel nauseous" → each word on its own too
    forms = forms.flatMap(f => {
      let fs = [f];
      for (const tok of f.match(/[A-Za-z]+(?:\/[A-Za-z]+)+/g) || []) {
        if (/^(sth|sb)\//i.test(tok)) continue;
        fs = fs.flatMap(x => [x, ...tok.split('/').map(p => x.replace(tok, p))]);
      }
      return fs;
    });
    for (const f of forms) { const n = normalizeEn(f.replace(/\s+/g, ' ')); if (n) out.add(n); }
  }
  // the whole entry as shown, brackets and all ("to shed (shed, shed)", "GP (General Practitioner) / family doctor")
  out.add(normalizeEn(shownEn(w.en).replace(/[()]/g, '')));
  const list = [...out].filter(Boolean);
  candCache.set(key, list);
  return list;
}

function distanceEn(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length];
}

const noTo = s => s.replace(/^to /, '');
// a typed answer matches a candidate: exactly, or with an extra "to" the list doesn't write
const sameEn = (c, typed) => c === typed || (!c.startsWith('to ') && typed === 'to ' + c);

/**
 * note: the card's word; others: words with the same German (their answers count too);
 * all: every word, to say which card a wrong-but-real word belongs to.
 */
function checkEn(note, typedRaw, others = [], all = []) {
  const typed = normalizeEn(String(typedRaw).replace(/[()]/g, ''));
  const cands = [...new Set([note, ...others].flatMap(candidatesEn))];
  if (!typed) return { result: 'empty', closest: cands[0] };
  const hit = cands.find(c => sameEn(c, typed));
  if (hit) return { result: 'right', closest: hit };
  const toHit = cands.find(c => c.startsWith('to ') && noTo(c) === typed);
  if (toHit) return { result: 'noTo', closest: toHit };
  const dashHit = cands.find(c => squashEn(noTo(c)) === squashEn(noTo(typed)));
  if (dashHit) return { result: 'dash', closest: dashHit };
  // a real word from the list, just not this card's
  const other = all.find(n => n !== note && !others.includes(n) && candidatesEn(n).some(c => noTo(c) === noTo(typed)));
  const closest = cands.reduce((best, c) => (distanceEn(typed, c) < distanceEn(typed, best) ? c : best), cands[0]);
  const close = distanceEn(typed, closest) <= Math.max(2, Math.ceil(closest.length * 0.4));
  return { result: 'wrong', closest, other, close };
}

// letter-by-letter comparison: which typed letters are wrong, which list letters are missing
function letterDiffEn(typed, answer) {
  const a = [...typed], b = [...answer];
  const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) {
    L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  }
  const ta = [], tb = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { ta.push({ c: a[i++], ok: true }); tb.push({ c: b[j++], ok: true }); }
    else if (j < b.length && (i >= a.length || L[i][j + 1] >= L[i + 1][j])) tb.push({ c: b[j++], ok: false });
    else ta.push({ c: a[i++], ok: false });
  }
  return { typed: ta, answer: tb };
}
