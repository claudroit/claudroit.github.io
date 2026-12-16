// Answer rules and data against every fish: node fische/tests.cjs
const fs = require('fs'), path = require('path');
const FISH = require('./fish-data.js');
const { checkDe, squashDe } = new Function(fs.readFileSync(path.join(__dirname, 'check.js'), 'utf8') + ';return { checkDe, squashDe };')();
let bad = 0;
const fail = (...a) => { bad++; console.log('FAIL', ...a); };
if (FISH.length !== 28) fail('expected 28 fish, got', FISH.length);
if (new Set(FISH.map(f => f.id)).size !== FISH.length) fail('duplicate ids');
// every name, heading or other, belongs to exactly one fish
const owner = new Map();
for (const f of FISH) for (const n of [f.name, ...f.also]) {
  const k = squashDe(n);
  if (owner.has(k)) fail('name twice', n, owner.get(k), f.name);
  owner.set(k, f.name);
}
for (const f of FISH) {
  if (!fs.existsSync(path.join(__dirname, f.img))) fail('no picture', f.img);
  if (!f.group) fail('no group', f.name);
  if (checkDe(f, f.name, FISH).result !== 'right') fail('own name', f.name);
  if (checkDe(f, f.name.toUpperCase(), FISH).result !== 'right') fail('caps', f.name);
  for (const a of f.also) if (checkDe(f, a, FISH).result !== 'alias') fail('alias', f.name, a, checkDe(f, a, FISH).result);
}
const t = (name, typed, want) => {
  const f = FISH.find(x => x.name === name);
  if (!f) return fail('missing fish', name);
  const r = checkDe(f, typed, FISH);
  if (r.result !== want) fail(JSON.stringify(name), JSON.stringify(typed), r.result, 'want', want);
  return r;
};
t('Äsche', 'Aesche', 'right');
t('Äsche', 'äsche', 'right');
t('Äsche', 'Asche', 'typo');
t('Trüsche', 'Truesche', 'right');
t('Bachforelle', 'Bachforele', 'typo');
t('Bachforelle', 'Bach-Forelle', 'right');
t('Bachforelle', 'Forelle', 'partial');
t('Bachforelle', 'Fore', 'alias');
t('Bachforelle', 'Waldforelle', 'alias');
t('Seeforelle', 'Fore', 'other');                 // a name of the Bachforelle
t('Seeforelle', 'Forelle', 'partial');
t('Seeforelle', 'Bachforelle', 'other');
t('Kanadischer Seesaibling', 'Kanadische Seeforelle', 'alias');
t('Kanadischer Seesaibling', 'Kanadische «Seeforelle»', 'alias');
t('Kanadischer Seesaibling', 'Seesaibling', 'other');
t('Kanadischer Seesaibling', 'Saibling', 'partial');
t('Kanadischer Seesaibling', 'kanadischer seesaibling', 'right');
t('Seesaibling', 'Saibling', 'partial');
t('Seesaibling', 'Rötel', 'alias');
t('Bachsaibling', 'Rötel', 'other');
t('Rotauge', 'Rotfeder', 'other');
t('Rotfeder', 'Rotauge', 'other');
t('Rotauge', 'Rotage', 'typo');
t('Wels', 'Waller', 'alias');
t('Wels', 'Wals', 'typo');
t('Aal', 'Alet', 'other');
t('Alet', 'Aal', 'other');
t('Laube', 'Barbe', 'other');
t('Egli', 'Barsch', 'partial');                   // only the end of Flussbarsch
t('Egli', 'Flussbarsch', 'alias');
t('Zander', 'Hecht', 'other');
t('Karpfen', 'Spiegelkarpfen', 'alias');
t('Schleie', 'Karpfen', 'other');
t('Brachsmen', 'Blicke', 'wrong');                // not a picture in the script
t('Brachsmen', 'Brachsme', 'typo');
t('Schmerle', 'Grundel', 'other');                // Groppe
t('Groppe', 'Grundeli', 'other');                 // Schmerle
t('Strömer', 'Stroemer', 'right');
t('Hecht', '', 'empty');
t('Hecht', 'Lachs', 'wrong');
console.log(bad ? `${bad} failed` : `all passed (${FISH.length} fish)`);
process.exit(bad ? 1 : 0);
