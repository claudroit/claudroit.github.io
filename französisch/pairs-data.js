// Synonyms and opposites inside 3.6, 4.1 and 4.2: every entry is written exactly as in words-data.js.
// Synonyms: one group per line, "a = b = c" (each word is asked, every other word of its group counts).
// Opposites: one pair per line, "a <> b" (asked both ways; a word with several opposites accepts each of them).
// Ids come from the asked word's id (syn-f6, ant-f5), so keep words-data.js ids stable.
const SYNONYMS_RAW = `
l'homme (m) = un être humain
le sexe = le genre
tout le monde = tous (mpl), toutes (fpl)
certains, certaines = quelques-uns, quelques-unes
faire partie de = appartenir à qc = être membre de qc
aimer mieux = préférer qc
se passionner pour qc = être passionné, passionnée
sympathique = sympa; sympas (pl)
drôle = amusant, amusante = marrant, marrante
gai, gaie = joyeux, joyeuse
un point faible = une faiblesse
exceptionnel, exceptionnelle = extraordinaire
formidable = fantastique
honnête = sincère
`;
const OPPOSITES_RAW = `
mineur, mineure <> majeur, majeure
une femme <> un homme
une dame <> un monsieur; des messieurs (pl)
un garçon <> une fille
féminin, féminine <> masculin, masculine
les jeunes gens (mpl) <> les personnes âgées (fpl)
tout le monde <> personne … ne
quelqu'un <> personne … ne
seul, seule <> ensemble
avec <> sans
aimer <> détester
adorer <> détester
plaire à qn <> déplaire à qn
l'intérêt (m) <> l'ennui (m)
une qualité <> un défaut
un point fort <> un point faible
faible <> fort, forte
optimiste <> pessimiste
réaliste <> idéaliste
`;

const PAIRS = (() => {
  const words = typeof WORDS !== 'undefined' ? WORDS : require('./words-data.js');
  const byFr = new Map(words.map(w => [w.fr, w]));
  const find = fr => {
    const w = byFr.get(fr.trim());
    if (!w) throw new Error('pairs-data.js: not in the word list: ' + fr);
    return w;
  };
  function build(kind, raw, sep) {
    const answers = new Map();   // asked word → its partners
    const add = (a, b) => { if (a !== b) answers.set(a, [...new Set([...(answers.get(a) || []), b])]); };
    for (const line of raw.split('\n').map(l => l.trim()).filter(Boolean)) {
      const group = line.split(sep).map(find);
      for (const a of group) for (const b of group) add(a, b);
    }
    return [...answers.keys()].sort((a, b) => a.n - b.n).map((w, i) => {
      const ans = answers.get(w).sort((a, b) => a.n - b.n);
      return { id: kind + '-' + w.id, n: i + 1, kind, group: w.group, section: w.section, prompt: w, answers: ans, fr: ans[0].fr, de: w.de };
    });
  }
  return { syn: build('syn', SYNONYMS_RAW, ' = '), ant: build('ant', OPPOSITES_RAW, ' <> ') };
})();
if (typeof module !== 'undefined') module.exports = PAIRS;
