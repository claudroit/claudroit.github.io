// Ähnliche Wörter: words of Examen 3 that are easy to mix up because their German is the same or overlaps.
// A card is one group: every word's German from the book is shown, the French is typed for each, so the small
// differences in the German (nett, freundlich, lieb ↔ nett, sympathisch) tell which word is meant.
// One group per line: "title | word | word | …", every word exactly as in words-data.js;
// a word written twice in the list (elle, nous, vous, elles) is picked with "fr @ start of its German".
const SIM_RAW = `
Mensch, Person | l'homme (m) | un être humain | une personne | un personnage
Jugendliche, Mädchen | les jeunes gens (mpl) | un, une jeune | une fille | une jeune fille
Frau, Mann | une dame | une femme | un monsieur; des messieurs (pl) | un homme
Geschlecht | le sexe | le genre
Gruppe | un groupe | une bande | une équipe | une communauté
alle, jeder | tout le monde | tous (mpl), toutes (fpl) | chaque | chacun, chacune
niemand, jemand | personne … ne | ne … personne | quelqu'un | quelqu'un d'autre
einige, mehrere | certains, certaines | quelques-uns, quelques-unes | plusieurs
gehören, teilnehmen | faire partie de | appartenir à qc | être membre de qc | participer à qc
ich, du, er | je | moi | tu | toi | il | lui
sie, ihr | elle @ sie (Singular) | elle @ sie, ihr | ils | elles @ sie (Plural | eux | elles @ sie, ihnen
wir, ihr, Sie | nous @ wir | nous @ wir, uns | vous @ ihr; | vous @ ihr, euch
mögen, nicht mögen | aimer | aimer bien | aimer mieux | adorer | préférer qc | détester
interessieren | intéressant, intéressante | s'intéresser à qc | intéresser qn | l'intérêt (m)
langweilen | s'ennuyer | ennuyer qn | l'ennui (m)
begeistern, Leidenschaft | la passion | passionnant, passionnante | se passionner pour qc | être passionné, passionnée
Stärke, Schwäche | une qualité | un point fort | un point faible | une faiblesse | un défaut | avoir un faible pour
schwach, stark, Mut | faible | fort, forte | le courage | courageux, courageuse
nett | sympathique | sympa; sympas (pl) | gentil, gentille | agréable | chouette | gentiment
toll, aussergewöhnlich | formidable | fantastique | extraordinaire | exceptionnel, exceptionnelle
lustig, fröhlich | drôle | amusant, amusante | marrant, marrante | gai, gaie | joyeux, joyeuse
ehrlich, treu, gerecht | honnête | sincère | fidèle | juste
sicher, Vertrauen | sûr, sûre | la confiance | être confiant, confiante
Charakter, Persönlichkeit | le caractère | la personnalité | personnel, personnelle | une identité
`;
const SIM = (() => {
  const words = typeof WORDS !== 'undefined' ? WORDS : require('./words-data.js');
  const pick = sel => {
    const [fr, de] = sel.split(' @ ').map(s => s.trim());
    const same = words.filter(w => w.fr === fr);
    // the German picks one of two equal words: exactly equal first, else the one it starts with
    const found = !de ? same : same.some(w => w.de === de) ? same.filter(w => w.de === de) : same.filter(w => w.de.startsWith(de));
    if (found.length !== 1) throw new Error(`sim-data.js: ${found.length} words for „${sel}“`);
    return found[0];
  };
  return SIM_RAW.split('\n').map(l => l.trim()).filter(Boolean).map((line, i) => {
    const [title, ...sels] = line.split(' | ');
    const ws = sels.map(pick);
    return { id: 'sim-' + ws[0].id, n: i + 1, title, words: ws, group: ws[0].group };
  });
})();
if (typeof module !== 'undefined') module.exports = SIM;
