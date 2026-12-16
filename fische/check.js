// Checks a typed German fish name against the script. Only names the script itself gives count, nothing invented.
//  - right: the heading name (Bachforelle), any capitalisation, ä or ae, with or without quotes and hyphens
//  - alias: another name the script prints under the heading (Waller for Wels): counts as right, the heading is shown
//  - Fast (still wrong, like a typo in the test):
//      typo     one or two letters off (Bachforele, Asche)
//      partial  only the end of the name (Forelle for Bachforelle, Saibling for Seesaibling)
//  - other: the name of another fish from the script (Rotfeder for the Rotauge): wrong, and that fish is shown

function normalizeDe(s) {
  return String(s).toLowerCase()
    .replace(/ae/g, 'ä').replace(/oe/g, 'ö').replace(/ue/g, 'ü').replace(/ß/g, 'ss')
    .replace(/[«»“”„"'’‘`´]/g, '')
    .replace(/[–—]/g, '-')
    .replace(/[.!?,;:]+$/, '')
    .replace(/\s+/g, ' ').trim();
}
// hyphens and spaces don't matter: "Kanadischer-Seesaibling", "Bach forelle"
const squashDe = s => normalizeDe(s).replace(/[-\s]/g, '');

const namesOf = f => [f.name, ...f.also];

function distanceDe(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);   // swapped letters
  }
  return d[a.length][b.length];
}
// how many letters may be off for it to be a typo: short names allow less
const typoLimit = len => (len <= 5 ? 1 : len <= 10 ? 2 : 3);

/** fish: the one in the picture; all: every fish (to say which one a wrong name belongs to). */
function checkDe(fish, typedRaw, all = []) {
  const typed = squashDe(typedRaw);
  if (!typed) return { result: 'empty', closest: fish.name };
  if (squashDe(fish.name) === typed) return { result: 'right', closest: fish.name };
  const alias = fish.also.find(a => squashDe(a) === typed);
  if (alias) return { result: 'alias', closest: alias, alias };
  // a name of another fish in the script
  const other = all.find(f => f !== fish && namesOf(f).some(n => squashDe(n) === typed));
  if (other) return { result: 'other', closest: fish.name, other };
  // only the end of a longer name: "Forelle", "Saibling", "Seesaibling" for the Kanadischer Seesaibling
  const part = namesOf(fish).find(n => squashDe(n).endsWith(typed) && squashDe(n) !== typed && typed.length >= 4);
  if (part) return { result: 'partial', closest: part };
  // a typo: close to one of this fish's names, and not closer to another fish's name
  let best = null, bestD = Infinity;
  for (const n of namesOf(fish)) { const d = distanceDe(typed, squashDe(n)); if (d < bestD) { best = n; bestD = d; } }
  const rival = all.some(f => f !== fish && namesOf(f).some(n => distanceDe(typed, squashDe(n)) < bestD));
  if (bestD <= typoLimit(squashDe(best).length) && !rival) return { result: 'typo', closest: best };
  return { result: 'wrong', closest: fish.name, close: bestD <= squashDe(best).length * 0.4 ? best : null };
}

// letter-by-letter comparison: which typed letters are wrong, which letters of the name are missing
function letterDiffDe(typed, answer) {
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
