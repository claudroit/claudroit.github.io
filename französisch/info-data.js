// Nachschlagen: the blue boxes from the book (not the crossed-out one), the adjectives with their nouns,
// and what changed after the marked pages (12.12.26). Read-only pages, nothing here touches the progress.

// ---------- Kästen: word for word as in TSW (S. 53, 54/55, 61) ----------
// rows: [französisch, deutsch]; 'p' = a plain line of the box, 'red' = the book's red handwriting, 'note' = handwritten note in the user's book
const BOXES = [
  {
    title: 'L’homme: Mann – Mensch', page: 'S. 53', mark: '!', img: 'kaesten/homme.png',
    parts: [
      ['p', '<b><i>L’homme</i></b> bedeutet im Französischen <b>Mann</b>, aber auch <b>Mensch</b>:'],
      ['ex', 'Tous les hommes ont le droit de vivre en paix.', 'Alle Menschen haben das Recht, in Frieden zu leben.'],
      ['ex', 'les droits de l’homme', 'die Menschenrechte'],
    ],
  },
  {
    title: 'madame – dame', page: 'S. 54', mark: '!', img: 'kaesten/dame.png',
    parts: [
      ['p', '<b><i>Madame</i></b> kannst du nur als Anrede benutzen. In allen anderen Situationen verwendest du <b><i>une dame</i></b>:'],
      ['ex', 'Bonjour, madame!', 'Guten Tag!'],
      ['p', 'Aber:'],
      ['ex', 'Regarde la dame là-bas! C’est ma prof de maths.', 'Schau mal die Dame/die Frau dahinten! Das ist meine Mathelehrerin.'],
    ],
  },
  {
    title: 'Die Personalpronomen', page: 'S. 54–55', img: 'kaesten/pron.png',
    parts: [
      ['p', 'Diese <b>Subjektpronomen</b> benutzt du <b>zum Konjugieren</b> in Verbindung mit einem <b>Verb</b>:'],
      ['p', 'Singular → <b>je</b>-ich/<b>tu</b>-du/<b>il</b>, <b>elle</b>-er, sie, es<br>Plural → <b>nous</b>-wir/<b>vous</b>-ihr; Sie (Höflichkeitsform)/<b>ils</b> <i>mpl</i>, <b>elles</b> <i>fpl</i>–sie'],
      ['p', 'Diese <b>Pronomen</b> können auch <b>alleine</b> stehen. Sie können <b>Subjekte</b> oder <b>Objekte</b> ersetzen:'],
      ['p', 'Singular → <b>moi</b>-ich, mir/<b>toi</b>-du, dir/<b>lui</b>-er, ihm, ihr, <b>elle</b>-sie, ihr<br>Plural → <b>nous</b>-wir, uns/<b>vous</b>-ihr euch; Sie (Höflichkeitsform), Ihnen/<b>eux</b> <i>mpl</i>-sie, ihnen, <b>elles</b> <i>fpl</i>-sie, ihnen'],
      ['note', 'Nach den Präpositionen!! z. B. ihm → avec lui, sans lui'],
      ['ex', 'Qui veut de l’eau ? - Moi !', 'Wer möchte Wasser? - Ich!'],
      ['ex', 'Qui vient avec toi ? Lui ou elle ?', 'Wer kommt mit dir? Er oder sie?'],
      ['ex', 'Il parle avec elle.', 'Er spricht mit ihr.'],
      ['ex', 'Je joue avec eux.', 'Ich spiele mit ihnen.'],
    ],
  },
  {
    title: 'Charakterisierung einer Person', page: 'S. 61', img: 'kaesten/carac.png',
    parts: [
      ['p', 'Zur Charakterisierung einer Person kannst du folgende Ausdrücke verwenden:'],
      ['p', '<b>être …</b>'],
      ['ex', 'Il est gentil./Elle est gentille.', 'Er ist nett./Sie ist nett.'],
      ['red', 'Achte auf die richtige Angleichung des Adjektivs!'],
      ['ex', 'Ils sont gentils, elles sont gentilles.', 'Sie sind nett.'],
      ['p', '<b>être qn de …</b>'],
      ['ex', 'C’est quelqu’un de gentil.', 'Er/Sie ist nett.'],
      ['red', 'Das Adjektiv steht hier immer in der männlichen Form!'],
      ['p', '<b>c’est une personne …</b>'],
      ['ex', 'C’est une personne gentille.', 'Er/Sie ist eine nette Person.'],
      ['red', 'Das Adjektiv steht hier immer in der weiblichen Form'],
    ],
  },
];

// ---------- Adjektive → Nomen ----------
// "adjective exactly as in words-data.js | noun | German of the noun"
// A noun written exactly as in words-data.js is marked „im Buch“ and takes its German from there; "–" = no common noun.
const ADJ_RAW = `
mineur, mineure | la minorité | Minderjährigkeit
majeur, majeure | la majorité | Volljährigkeit
féminin, féminine | la féminité | Weiblichkeit
masculin, masculine | la masculinité | Männlichkeit
non-binaire | – |
seul, seule | la solitude | Einsamkeit, Alleinsein
préféré, préférée | la préférence | Vorliebe
être fasciné, fascinée par | la fascination | Faszination
intéressant, intéressante | l'intérêt (m) |
être accro à qc | la dépendance | Abhängigkeit
passionnant, passionnante | la passion |
être passionné, passionnée | la passion |
égal | l'égalité (f) | Gleichheit
être dégoûté, dégoûtée (par) | le dégoût | Ekel, Abscheu
personnel, personnelle | la personnalité |
typique | – |
sympathique | la sympathie |
sympa; sympas (pl) | la sympathie |
gentil, gentille | la gentillesse |
cool | – |
agréable | – |
chouette | – |
bon, bonne | la bonté | Güte
parfait, parfaite | la perfection | Perfektion, Vollkommenheit
adorable | – |
charmant, charmante | le charme | Charme
formidable | – |
humain, humaine | l'humanité (f) | Menschlichkeit; Menschheit
tolérant, tolérante | la tolérance | Toleranz
maternel, maternelle | la maternité | Mutterschaft
généreux, généreuse | la générosité | Grosszügigkeit
serviable | la serviabilité | Hilfsbereitschaft
diplomate | la diplomatie | Diplomatie
patient, patiente | la patience |
modeste | la modestie | Bescheidenheit
drôle | la drôlerie | Witzigkeit, Komik
gai, gaie | la gaieté | Fröhlichkeit
joyeux, joyeuse | la joie | Freude
amusant, amusante | l'amusement (m) | Vergnügen, Spass
fou, folle; fous, folles (pl) | la folie | Wahnsinn, Verrücktheit
marrant, marrante | – |
ouvert, ouverte | l'ouverture (f) d'esprit | Offenheit
curieux, curieuse | la curiosité |
être disponible | la disponibilité | Verfügbarkeit
énergique | l'énergie (f) |
vif, vive | la vivacité | Lebhaftigkeit
simple | la simplicité | Einfachheit
normal, normale; normaux (mpl) | la normalité | Normalität
naturel, naturelle | le naturel | Natürlichkeit
intelligent, intelligente | l'intelligence (f) | Intelligenz
débrouillard, débrouillarde | la débrouillardise | Findigkeit, Einfallsreichtum
créatif, créative | la créativité | Kreativität
doué, douée | le don | Begabung, Gabe
exceptionnel, exceptionnelle | l'exception (f) | Ausnahme
extraordinaire | – |
impressionnant, impressionnante | l'impression (f) | Eindruck
fantastique | – |
mystérieux, mystérieuse | le mystère | Geheimnis
fascinant, fascinante | la fascination | Faszination
unique | l'unicité (f) | Einzigartigkeit
original, originale; originaux (mpl) | l'originalité (f) | Originalität
juste | la justice | Gerechtigkeit
honnête | l'honnêteté (f) |
sincère | la sincérité | Aufrichtigkeit
fidèle | la fidélité | Treue
fier, fière (de) | la fierté | Stolz
sûr, sûre | la sûreté | Sicherheit
être confiant, confiante | la confiance |
faible | une faiblesse |
fort, forte | la force | Stärke, Kraft
courageux, courageuse | le courage |
engagé, engagée | l'engagement (m) | Engagement
réaliste | le réalisme | Realismus
optimiste | l'optimisme (m) | Optimismus
pessimiste | le pessimisme | Pessimismus
idéaliste | l'idéalisme (m) | Idealismus
rebelle | la rébellion | Rebellion, Auflehnung
critique | la critique | Kritik
indépendant, indépendante (de) | l'indépendance (f) | Unabhängigkeit
poli, polie | la politesse | Höflichkeit
élégant, élégante | l'élégance (f) | Eleganz
cultivé, cultivée | la culture | Bildung, Kultur
`;

const ADJECTIVES = (() => {
  const words = typeof WORDS !== 'undefined' ? WORDS : require('./words-data.js');
  const byFr = new Map(words.map(w => [w.fr, w]));
  return ADJ_RAW.split('\n').map(l => l.trim()).filter(Boolean).map(line => {
    const [adj, noun, nounDe] = line.split('|').map(s => (s || '').trim());
    const word = byFr.get(adj);
    if (!word) throw new Error('info-data.js: adjective not in the word list: ' + adj);
    const book = byFr.get(noun);
    return { word, noun: noun === '–' ? null : noun, nounDe: book ? book.de : nounDe, inBook: !!book };
  });
})();

// ---------- Änderungen nach den markierten Seiten ----------
const CHANGES = {
  date: '12.12.26',
  fixed: [
    { fr: 'lui', why: 'Deutsch jetzt „er, ihm, ihr (betont)“ wie im Kasten Personalpronomen (vorher fehlte „ihr“).' },
    { fr: 'un personnage', why: 'Deutsch jetzt vollständig wie im Buch: „Person, Figur (fiktive Person in Literatur und Film)“.' },
    { fr: 'fou, folle; fous, folles (pl)', why: 'Der Plural „fous, folles“ fehlte in der Liste (S. 63). Die Übung zählt „fou, folle“ weiterhin als richtig.' },
  ],
  removed: [
    { fr: 'une demoiselle', de: 'Fräulein, junges Mädchen (veraltet)', why: 'S. 54 im Buch durchgestrichen' },
  ],
  added: [
    'Neuer Tab „Kästen“: die vier blauen Kästen, die nicht durchgestrichen sind (L’homme, madame – dame, Personalpronomen, Charakterisierung einer Person), Wort für Wort aus dem Buch.',
    'Neuer Tab „Plural“: die 6 Wörter, deren Plural im Buch steht (des messieurs, les autres, sympas, normaux, originaux, fous/folles). Der Singular steht da, du schreibst den Plural.',
    'Neuer Tab „Adjektive“: alle Adjektive aus den Vokabeln mit ihrem Nomen. Nomen, die selbst in den Vokabeln stehen, sind mit „im Buch“ markiert.',
  ],
  notes: [
    ['S. 54', '<b>un monsieur; des messieurs</b>: „des messieurs“ ist unterstrichen. Den Plural mitlernen!'],
    ['S. 54', 'Notiz beim Kasten Personalpronomen: „Nach den Präpositionen!! z. B. ihm → avec lui, sans lui“. Steht im Tab „Kästen“.'],
    ['S. 55', '<b>Tout le monde est prêt?</b>: „est“ ist unterstrichen. Nach <i>tout le monde</i> steht das Verb im Singular.'],
    ['S. 56', '<b>Je ne vois personne.</b> ist unterstrichen: <i>ne … personne</i> = niemand als Objekt.'],
    ['S. 56', '<b>certains, certaines</b> und <b>quelques-uns, quelques-unes</b> sind mit „syn.“ markiert. Die zwei sind schon ein Paar in der Übung „Synonyme“.'],
    ['S. 59', 'Kasten „Der Gebrauch von aimer, adorer, admirer, préférer, détester“ ist durchgestrichen. Er ist deshalb nicht im Tab „Kästen“.'],
    ['S. 59', '<b>Cela me plaît</b> beaucoup ist unterstrichen (Beispiel zu <i>plaire à qn</i>).'],
  ],
  unchanged: 'Alle anderen Wörter stimmen mit den Fotos und der digitalen Version des Buches überein (3.6: S. 53–57, 4.1: S. 58–61, 4.2: S. 61–64), auch die Kästen. S. 65, 66 und „Gefühle und Stimmung“ (brutal, inhumain …) kommen nicht in den Test.',
};

// the exercise „Adjektive → Üben“: the adjective is shown, the noun (with its article) is typed. Only adjectives with a noun.
const ADJ_NOUNS = ADJECTIVES.filter(a => a.noun).map((a, i) => ({
  id: 'adjn-' + a.word.id, n: i + 1, group: a.word.group, section: a.word.section,
  prompt: a.word, promptText: a.word.fr.split(';')[0].replace(/\s*\((?:m|f|mf|pl|mpl|fpl)\)/g, '').trim(),
  // „l'ouverture d'esprit“ also counts as just „l'ouverture“
  answers: [{ fr: a.noun, also: /d'esprit$/.test(a.noun) ? [a.noun.replace(/ \(f\) d'esprit$/, ''), a.noun.replace(/ \(f\)/, '')] : undefined }],
  fr: a.noun, de: a.word.de, inBook: a.inBook,
}));
if (typeof module !== 'undefined') module.exports = { BOXES, ADJECTIVES, CHANGES, ADJ_NOUNS };
