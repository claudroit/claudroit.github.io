// Answer rules against every word: node englishvoc/tests.cjs
const fs = require('fs'), path = require('path');
const WORDS = require('./words-data.js');
const SIM = require('./sim-data.js');
const { checkEn, shownEn, candidatesEn } = new Function(fs.readFileSync(path.join(__dirname, 'check.js'), 'utf8') + ';return { checkEn, shownEn, candidatesEn };')();
let bad = 0;
const fail = (...a) => { bad++; console.log('FAIL', ...a); };
const ids = new Set(WORDS.map(w => w.id));
if (ids.size !== WORDS.length) fail('duplicate ids');
const ens = new Set();
for (const w of WORDS) { if (ens.has(w.en)) fail('word twice', w.en); ens.add(w.en); }
// every word typed exactly as shown is right
for (const w of WORDS) if (checkEn(w, shownEn(w.en), [], WORDS).result !== 'right') fail('own', w.en);
const t = (en, typed, want) => {
  const w = WORDS.find(x => x.en === en);
  if (!w) return fail('missing word', en);
  const others = WORDS.filter(x => x !== w && x.de === w.de);
  const r = checkEn(w, typed, others, WORDS);
  if (r.result !== want) fail(JSON.stringify(en), JSON.stringify(typed), r.result, 'want', want);
  return r;
};
t('to bleed', 'bleed', 'noTo');
t('to bleed', 'To bleed', 'right');
t('throw up', 'to throw up', 'right');            // the list writes no "to": an extra one is fine
t('throw up', 'vomit', 'wrong');                  // no synonyms
t('go with', 'match', 'right');                   // same German: zu etw. passen
t('match', 'go with', 'right');
t('sickness', 'disease', 'right');                // same German: Krankheit
t('to come round', 'regain consciousness', 'right');
t('stomach ache', 'stomachache', 'dash');
t('long-sleeved', 'long sleeved', 'dash');
t('band-aid / adhesive bandage / (sticking) plaster', 'plaster', 'right');
t('band-aid / adhesive bandage / (sticking) plaster', 'sticking plaster', 'right');
t('band-aid / adhesive bandage / (sticking) plaster', 'adhesive bandage', 'right');
t('(high/low) blood pressure', 'high blood pressure', 'right');
t('(high/low) blood pressure', 'blood pressure', 'right');
t('GP (General Practitioner) / family doctor', 'GP', 'right');
t('GP (General Practitioner) / family doctor', 'general practitioner', 'right');
t('GP (General Practitioner) / family doctor', 'family doctor', 'right');
t('be/feel nauseous', 'feel nauseous', 'right');
t('be/feel nauseous', 'to be nauseous', 'right');
t('prescription drug/medicine', 'prescription medicine', 'right');
t('wool(len) cardigan', 'woollen cardigan', 'right');
t('wool(len) cardigan', 'wool cardigan', 'right');
t('to be set (set, set) to do sth', 'to be set to do sth', 'right');
t('to be set (set, set) to do sth', 'to be set to', 'right');
t('to occur (syn to take place)', 'to occur', 'right');
t('to occur (syn to take place)', 'to take place', 'wrong');
t('genetics (+ sing verb)', 'genetics', 'right');
t('DNA (deoxyribonucleic acid)', 'DNA', 'right');
t('DNA (deoxyribonucleic acid)', 'deoxyribonucleic acid', 'right');
t('IVF (in-vitro fertilisation)', 'IVF', 'right');
t('IVF (in-vitro fertilisation)', 'in-vitro fertilization', 'right');
t('to inherit sth (from sb)', 'to inherit', 'right');
t('to inherit sth (from sb)', 'to inherit something from somebody', 'right');
t('to rule sth out', 'to rule out', 'right');
t('to rule sth out', 'to rule sth out', 'right');
t('to turn one\'s back on sth', 'to turn your back on something', 'right');
t('to impact sth/sb', 'to impact', 'right');
t('to cure (a disease)', 'to cure', 'right');
t('to cure (a disease)', 'cure', 'noTo');
t('garment (fml)', 'garment', 'right');
t('pre-owned (often used instead of secondhand)', 'pre-owned', 'right');
t('pre-owned (often used instead of secondhand)', 'secondhand', 'wrong');
t('barely (syn hardly)', 'hardly', 'wrong');
t('to shed (shed, shed)', 'to shed', 'right');
t('to incinerate sth (syn to burn sth)', 'to burn', 'wrong');
const r = t('outfit', 'garment', 'wrong');
if (!r.other || r.other.en !== 'garment (fml)') fail('other word not named', r.other?.en);
t('mortal', 'mortal', 'right');
t('to donate sth', 'to donate', 'right');
// the Ähnlich groups: every word in at most one group, every group with 2+ words
const inSim = new Map();
for (const g of SIM) {
  if (g.words.length < 2) fail('small group', g.title);
  for (const w of g.words) { if (inSim.has(w.id)) fail('word in two groups', w.en, g.title, inSim.get(w.id)); inSim.set(w.id, g.title); }
}
const n = g => WORDS.filter(w => w.group === g).length;
console.log(`${WORDS.length} words (NEFUI 2: ${n('NEFUI 2')}, WIC: ${n('WIC')}), ${SIM.length} groups`);
console.log(bad ? `${bad} FAILED` : 'all ok');
process.exit(bad ? 1 : 0);
