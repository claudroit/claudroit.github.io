// Answer rules against every word: node französisch/tests.cjs
const fs = require('fs'), path = require('path');
const WORDS = require('./words-data.js');
const { checkFr, shownFr, mascFr } = new Function(fs.readFileSync(path.join(__dirname, 'check.js'), 'utf8') + ';return { checkFr, shownFr, mascFr };')();
let bad = 0;
const fail = (...a) => { bad++; console.log('FAIL', ...a); };
const ids = new Set(WORDS.map(w => w.id));
if (ids.size !== WORDS.length) fail('duplicate ids');
// every word typed exactly as printed is right
for (const w of WORDS) if (checkFr(w, shownFr(w.fr), [], WORDS).result !== 'right') fail('own', w.fr);
const t = (fr, typed, want) => {
  const w = WORDS.find(x => x.fr === fr);
  if (!w) return fail('missing word', fr);
  const others = WORDS.filter(x => x !== w && x.de === w.de);
  const r = checkFr(w, typed, others, WORDS);
  if (r.result !== want) fail(JSON.stringify(fr), JSON.stringify(typed), r.result, 'want', want);
};
t('intéresser qn', 'intéresser', 'right');
t('intéresser qn', 'interesser qn', 'accent');
t("s'intéresser à qc", "s'intéresser à", 'right');
t('être fasciné, fascinée par', 'être fasciné par', 'fem');
t('être fasciné, fascinée par', 'être fasciné(e) par', 'right');
t('mineur, mineure', 'mineur(e)', 'right');
t('un, une enfant', 'un enfant', 'fem');
t('un, une enfant', 'un(e) enfant', 'right');
t('une équipe', 'equipe', 'article');
t('une équipe', "l'équipe", 'right');
t('une famille', 'le famille', 'wrong');
t("l'homme (m)", 'un homme', 'gender');                     // the other article of the same gender
t("l'homme (m)", 'un être humain', 'right');               // same German: Mensch
t('le sexe', 'le genre', 'right');                         // same German: Geschlecht
t('un monsieur; des messieurs (pl)', 'un monsieur', 'right');
t('tous (mpl), toutes (fpl)', 'tous, toutes', 'right');
t('tous (mpl), toutes (fpl)', 'tous', 'fem');
t('personne … ne', 'personne ne', 'right');
t('personne … ne', 'personne ... ne', 'right');
t('ne … personne', 'ne personne', 'right');
t("l'autre (mf); les autres (pl)", "l'autre", 'right');
t('quelques-uns, quelques-unes', 'quelques uns, quelques unes', 'dash');
t('non-binaire', 'non binaire', 'dash');
t('sympa; sympas (pl)', 'sympa', 'right');
t('fou, folle; fous, folles (pl)', 'fou, folle', 'right');
t('fou, folle; fous, folles (pl)', 'fol', 'right');
t('fou, folle; fous, folles (pl)', 'fou', 'fem');
t('avoir du cœur', 'avoir du coeur', 'right');
t('normal, normale; normaux (mpl)', 'normal, normale', 'right');
t('généreux, généreuse', 'généreux(se)', 'right');
t('créatif, créative', 'créatif(ve)', 'right');
t('fier, fière (de)', 'fier, fière', 'right');
t('fier, fière (de)', 'fier(ère) de', 'right');
t('indépendant, indépendante (de)', 'indépendant, indépendante de', 'right');
t('gai, gaie', 'joyeux, joyeuse', 'right');                // same German: fröhlich
t('être dégoûté, dégoûtée (par)', 'être dégouté, dégoutée', 'accent');
const other = (fr, typed, want) => { const w = WORDS.find(x => x.fr === fr); const r = checkFr(w, typed, [], WORDS); if (r.other?.fr !== want) fail('other', fr, typed, r.other?.fr); };
other('aimer', 'adorer', 'adorer');
const m = (fr, want) => { const got = mascFr(fr); if (got !== want) fail('masc', fr, got); };
m('être fasciné, fascinée par', 'être fasciné par');
m('un, une camarade de classe', 'un camarade de classe');
m('fier, fière (de)', 'fier (de)');
// synonyms and opposites: every partner typed as printed is right, the asked word itself is not
const PAIRS = require('./pairs-data.js');
for (const p of [...PAIRS.syn, ...PAIRS.ant]) {
  const [main, ...others] = p.answers;
  for (const a of p.answers) if (checkFr(main, shownFr(a.fr), others, WORDS).result !== 'right') fail('pair', p.id, a.fr);
  if (checkFr(main, shownFr(p.prompt.fr), others, WORDS).result === 'right') fail('pair self', p.id);
}
if (new Set([...PAIRS.syn, ...PAIRS.ant].map(p => p.id)).size !== PAIRS.syn.length + PAIRS.ant.length) fail('duplicate pair ids');
console.log(PAIRS.syn.length, 'synonym cards,', PAIRS.ant.length, 'opposite cards');
// à / de: every gap filled with its answer gives back the full expression
const PREPS = require('./prep-data.js');
for (const p of PREPS) {
  const fill = p.answer === '–' ? '' : p.prep === "d'" ? "d'" : p.answer + ' ';
  const back = p.gapped.replace(/___ ?/, fill).trim();
  if (back !== p.full) fail('prep', p.id, back, '≠', p.full);
}
if (new Set(PREPS.map(p => p.id)).size !== PREPS.length) fail('duplicate prep ids');
console.log(PREPS.length, 'preposition cards');
// taken-out words keep their id slot; the adjective list only names words from the list
global.WORDS = WORDS;
const INFO = require('./info-data.js');
if (WORDS.some(w => w.fr === 'une demoiselle')) fail('demoiselle still in the list');
if (WORDS.find(w => w.fr === 'une femme').id !== 'f13') fail('ids after a removed word moved');
if (!INFO.ADJECTIVES.length || !INFO.BOXES.length) fail('info data empty');
// Plural: the plural (or singular + plural) is right, the singular alone is not
const PLURALS = require('./plural-data.js');
const pl = (sing, typed, want) => {
  const p = PLURALS.find(x => x.promptText === sing);
  const [main, ...others] = p.answers;
  const r = checkFr(main, typed, others, WORDS).result;
  if (r !== want) fail('plural', sing, JSON.stringify(typed), r, 'want', want);
};
pl('un monsieur', 'des messieurs', 'right');
pl('un monsieur', 'les messieurs', 'right');
pl('un monsieur', 'messieurs', 'article');
pl('un monsieur', 'un monsieur, des messieurs', 'right');
pl('un monsieur', 'des monsieurs', 'wrong');
pl('normal (m)', 'normaux', 'right');
pl('normal (m)', 'normaux, normales', 'right');
pl('normal (m)', 'normals', 'wrong');
pl('fou, folle', 'fous, folles', 'right');
pl('fou, folle', 'fous', 'fem');
pl('sympa', 'sympas', 'right');
pl('l\'autre', 'les autres', 'right');
// Regeltest: every question is complete, options are distinct, ids unique
const { QUIZ, QUIZ_TOPICS } = require('./quiz-data.js');
if (new Set(QUIZ.map(q => q.id)).size !== QUIZ.length) fail('duplicate quiz ids');
for (const q of QUIZ) {
  if (!QUIZ_TOPICS[q.topic] || !q.ask || !q.why) fail('quiz incomplete', q.id);
  if (q.kind === 'mc' && (q.options.length < 2 || new Set(q.options).size !== q.options.length)) fail('quiz options', q.id);
  if (q.kind === 'type' && !q.ok?.length) fail('quiz answers', q.id);
  if (q.q && q.q.split('___').length > 2) fail('quiz gap', q.id);
}
// Verben: six forms each, every verb comes from an entry of the list
const VCONJ = require('./vconj-data.js');
for (const v of VCONJ) {
  if (v.forms.length !== 6 || v.forms.some(f => !f[0])) fail('vconj forms', v.inf);
  for (const fr of v.from) if (!WORDS.some(w => w.fr === fr)) fail('vconj from', v.inf, fr);
}
if (new Set(VCONJ.map(v => v.id)).size !== VCONJ.length) fail('vconj duplicate');
console.log(VCONJ.length, 'verbs');
// Adjektiv → Nomen: the noun as written is right, without article it is only nearly right, the adjective is not right
const { ADJ_NOUNS } = INFO;
for (const a of ADJ_NOUNS) {
  const [main, ...others] = a.answers;
  if (checkFr(main, shownFr(a.fr), others, WORDS).result !== 'right') fail('adjn own', a.id, a.fr);
  if (checkFr(main, a.promptText, others, WORDS).result === 'right') fail('adjn self', a.id);
}
const an = (adj, typed, want) => { const a = ADJ_NOUNS.find(x => x.promptText === adj); const r = checkFr(a.answers[0], typed, [], WORDS).result; if (r !== want) fail('adjn', adj, typed, r, 'want', want); };
an('généreux, généreuse', 'la générosité', 'right');
an('généreux, généreuse', 'générosité', 'article');
an('généreux, généreuse', 'la generosite', 'accent');
an('ouvert, ouverte', "l'ouverture (f)", 'right');
an('ouvert, ouverte', "l'ouverture d'esprit (f)", 'right');
an('ouvert, ouverte', "l'ouverture", 'gender');
an('honnête', "l'honnêteté (f)", 'right');
an('honnête', "l'honnêteté", 'gender');
console.log(ADJ_NOUNS.length, 'adjective → noun cards');
// nouns with l'/les need their gender: (m)/(f), m/f, or un/une/le/la
t("l'homme (m)", "l'homme (m)", 'right');
t("l'homme (m)", "l'homme m", 'right');
t("l'homme (m)", "l'homme(m)", 'right');
t("l'homme (m)", 'un homme', 'gender');
t("l'homme (m)", "l'homme", 'gender');
t("l'homme (m)", "l'homme (f)", 'genderWrong');
t("l'homme (m)", 'un être humain', 'right');                 // same German, gender shown by un
t('les gens (mpl)', 'les gens (m)', 'right');
t('les gens (mpl)', 'les gens (mpl)', 'right');
t('les gens (mpl)', 'les gens', 'gender');
t('les gens (mpl)', 'des gens', 'gender');
t('les personnes âgées (fpl)', 'les personnes âgées (f)', 'right');
t("l'énergie (f)", "l'énergie f", 'right');
t("l'énergie (f)", "une énergie", 'gender');
t("l'homme (m)", 'un homme (m)', 'right');
t("l'énergie (f)", "l'energie (f)", 'accent');
t("l'autre (mf); les autres (pl)", "l'autre", 'right');       // mf: either, nothing to add
t('une femme', 'une femme', 'right');
t('une femme', 'une femme (f)', 'right');
if (shownFr("l'homme (m)") !== "l'homme (m)" || shownFr('les gens (mpl)') !== 'les gens (m)' || shownFr("l'autre (mf); les autres (pl)") !== "l'autre; les autres") fail('shownFr gender', shownFr('les gens (mpl)'));
// Ähnliche Wörter: each word in one group only, every word typed as printed is right
const SIM = require('./sim-data.js');
const inGroups = SIM.flatMap(g => g.words.map(w => w.id));
if (new Set(inGroups).size !== inGroups.length) fail('sim word in two groups');
for (const g of SIM) { if (g.words.length < 2) fail('sim group too small', g.title); for (const w of g.words) if (checkFr(w, shownFr(w.fr), [], WORDS).result !== 'right') fail('sim own', w.fr); }
console.log(SIM.length, 'similar-word groups');
// the „schöner“ page is generated from this one: it must be up to date (run: node französisch/build-schoen.cjs)
{ const { build, target } = require('./build-schoen.cjs'); const strip = h => h.replace(/\?v=\w+/g, '');
  if (strip(fs.readFileSync(target, 'utf8')) !== strip(build())) fail('französischaberschöner/index.html is out of date: node französisch/build-schoen.cjs'); }
console.log(WORDS.length, 'words,', bad ? bad + ' failures' : 'all checks pass');
process.exit(bad ? 1 : 0);
