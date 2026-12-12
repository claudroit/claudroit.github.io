// Plural: the words of 3.6, 4.1 and 4.2 whose plural the book prints (des messieurs is underlined in the book).
// "word exactly as in words-data.js | singular shown on the card | plural (the answer) [| other ways that count, separated by " ¦ "]"
// Typing singular and plural together (un monsieur, des messieurs) counts too. Ids: plu-<word id>.
const PLURAL_RAW = `
un monsieur; des messieurs (pl) | un monsieur | des messieurs
l'autre (mf); les autres (pl) | l'autre | les autres
sympa; sympas (pl) | sympa | sympas
normal, normale; normaux (mpl) | normal (m) | normaux | normaux, normales
original, originale; originaux (mpl) | original (m) | originaux | originaux, originales
fou, folle; fous, folles (pl) | fou, folle | fous, folles
`;
const PLURALS = (() => {
  const words = typeof WORDS !== 'undefined' ? WORDS : require('./words-data.js');
  return PLURAL_RAW.split('\n').map(l => l.trim()).filter(Boolean).map((line, i) => {
    const [fr, sing, plural, also] = line.split(' | ');
    const w = words.find(x => x.fr === fr);
    if (!w) throw new Error('plural-data.js: not in the word list: ' + fr);
    // the answer, plus singular and plural together as another right way (the singular alone is not)
    const answers = [{ fr: plural, also: also ? also.split(' ¦ ') : undefined }, { fr: `${sing.replace(/\s*\(m\)$/, '')}, ${plural}` }];
    return { id: 'plu-' + w.id, n: i + 1, group: w.group, section: w.section, prompt: w, promptText: sing, answers, fr: plural, de: w.de };
  });
})();
if (typeof module !== 'undefined') module.exports = PLURALS;
