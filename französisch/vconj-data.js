// Verben: every verb in the vocabulary of Examen 3 (3.6, 4.1, 4.2), to conjugate in the présent like /verben.
// être, avoir and faire are in the list because the vocabulary uses them (être membre de, avoir un faible pour, faire partie de).
// "infinitive | German | je | tu | il/elle | nous | vous | ils/elles | vocabulary entries it comes from (¦-separated)"
// A form may have alternatives separated by " / " (plaît / plait). Infinitives starting with "se " or "s'" are reflexive.
// Ids are the infinitives, so keep them as they are once someone has progress.
const VCONJ_RAW = `
# 3.6
se rassembler | sich versammeln | rassemble | rassembles | rassemble | rassemblons | rassemblez | rassemblent | se rassembler
participer | teilnehmen | participe | participes | participe | participons | participez | participent | participer à qc
faire | machen, tun | fais | fais | fait | faisons | faites | font | faire partie de
être | sein | suis | es | est | sommes | êtes | sont | être membre de qc
appartenir | angehören, gehören | appartiens | appartiens | appartient | appartenons | appartenez | appartiennent | appartenir à qc
# 4.1
aimer | mögen, lieben | aime | aimes | aime | aimons | aimez | aiment | aimer ¦ aimer faire qc ¦ aimer bien ¦ aimer mieux
adorer | sehr mögen, toll finden | adore | adores | adore | adorons | adorez | adorent | adorer
préférer | lieber mögen, bevorzugen | préfère | préfères | préfère | préférons | préférez | préfèrent | préférer qc
admirer | bewundern | admire | admires | admire | admirons | admirez | admirent | admirer
détester | gar nicht mögen, hassen | déteste | détestes | déteste | détestons | détestez | détestent | détester ¦ détester faire qc
plaire | gefallen | plais | plais | plaît / plait | plaisons | plaisez | plaisent | plaire à qn
déplaire | missfallen | déplais | déplais | déplaît / déplait | déplaisons | déplaisez | déplaisent | déplaire à qn
s'intéresser | sich interessieren | intéresse | intéresses | intéresse | intéressons | intéressez | intéressent | s'intéresser à qc
intéresser | interessieren | intéresse | intéresses | intéresse | intéressons | intéressez | intéressent | intéresser qn
avoir | haben | ai | as | a | avons | avez | ont | avoir un faible pour
se passionner | sich begeistern | passionne | passionnes | passionne | passionnons | passionnez | passionnent | se passionner pour qc
s'ennuyer | sich langweilen | ennuie | ennuies | ennuie | ennuyons | ennuyez | ennuient | s'ennuyer
ennuyer | langweilen | ennuie | ennuies | ennuie | ennuyons | ennuyez | ennuient | ennuyer qn
énerver | nerven, aufregen | énerve | énerves | énerve | énervons | énervez | énervent | énerver qn
dégoûter | anekeln, anwidern | dégoûte / dégoute | dégoûtes / dégoutes | dégoûte / dégoute | dégoûtons / dégoutons | dégoûtez / dégoutez | dégoûtent / dégoutent | dégoûter qn
# 4.2
caractériser | charakterisieren | caractérise | caractérises | caractérise | caractérisons | caractérisez | caractérisent | caractériser qn
`;
const VCONJ = (() => {
  const out = [];
  let group = '';
  for (const line of VCONJ_RAW.split('\n').map(l => l.trim()).filter(Boolean)) {
    if (line.startsWith('# ')) { group = line.slice(2); continue; }
    const [inf, de, ...rest] = line.split(' | ');
    const forms = rest.slice(0, 6).map(f => f.split(' / '));
    const from = rest[6].split(' ¦ ');
    out.push({ id: 'v-' + inf, n: out.length + 1, inf, de, group, forms, from, reflexive: /^(se |s')/.test(inf) });
  }
  return out;
})();
if (typeof module !== 'undefined') module.exports = VCONJ;
