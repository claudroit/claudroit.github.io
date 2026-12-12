// Französisch, Examen 3 (14.12.26): TSW 3.6, 4.1 und 4.2 bis S. 64, nur die blauen fetten Wörter, in Buchreihenfolge.
// One line per word: French | German [| other forms the book also gives, separated by " ¦ "].
// "# 3.x Title" starts a chapter, "## Title" a section inside it.
// Ids are line positions (f1, f2, …), and saved progress uses them: add new words only at the very end.
// A word taken out starts with "~ ": it keeps its line (so the ids after it stay the same) but is in no exercise.
// Words printed twice (une personne in 3.6 and 4.2, intéressant in 4.1 and 4.2) appear once.
const WORDS_RAW = `
# 3.6 Menschen, Gruppen und Zugehörigkeit
l'homme (m) | Mensch
les gens (mpl) | die Leute
les jeunes gens (mpl) | Jugendliche, junge Leute
une personne | Person
une personne en situation de handicap | Mensch mit Behinderung/Beeinträchtigung
un être humain | Mensch
une génération | Generation
mineur, mineure | minderjährig
majeur, majeure | volljährig
une dame | Dame, Frau
un monsieur; des messieurs (pl) | Herr, Mann
~ une demoiselle | Fräulein, junges Mädchen (veraltet)
une femme | Frau
un homme | Mann
le sexe | Geschlecht
féminin, féminine | weiblich
masculin, masculine | männlich
le genre | Geschlecht
non-binaire | nicht binär, divers
l'identité sexuelle (f) | sexuelle Identität
un, une enfant | Kind
un garçon | Junge
une fille | Mädchen
une jeune fille | junges Mädchen
un, une jeune | Jugendliche(r)
une personne âgée | ein älterer Mensch; Senior(in)
les personnes âgées (fpl) | Senioren, ältere Leute/Menschen
une famille | Familie
un ami, une amie | Freund(in)
un voisin, une voisine | Nachbar(in)
un, une camarade de classe | Klassenkamerad(in)
un, une collègue | Kollege, Kollegin
un parent, une parente | Verwandte(r)
un groupe | Gruppe
un club | Club
une équipe | Mannschaft, Team
une bande | Gruppe, Bande, Clique
une communauté | Gemeinschaft
beaucoup de monde | viele Leute
une foule | Menschenmenge
se rassembler | sich versammeln
tout le monde | alle, allen
tous (mpl), toutes (fpl) | alle
chaque | jede(r, s) (+ Nomen)
chacun, chacune | jede(r, s) (allein)
personne … ne | niemand (Subjekt)
ne … personne | niemand (Objekt)
on | man
quelqu'un | jemand
plusieurs | mehrere
certains, certaines | einige
quelques-uns, quelques-unes | einige
autre | andere(r, s)
l'autre (mf); les autres (pl) | der/die/das andere, die anderen
quelqu'un d'autre | jemand anderes/anderen/anderem
participer à qc | an etw. teilnehmen
un participant, une participante | Teilnehmer(in)
faire partie de | gehören zu
être membre de qc | Mitglied von etw. sein
appartenir à qc | etw. angehören, zu etw. gehören
ensemble | zusammen, gemeinsam
avec | mit
sans | ohne
seul, seule | allein, einsam
parmi | unter, zwischen
## Personalpronomen (Kästchen)
je | ich
tu | du
il | er, es
elle | sie (Singular)
nous | wir
vous | ihr; Sie (Höflichkeitsform)
ils | sie (Plural, mpl)
elles | sie (Plural, fpl)
moi | ich, mir (betont)
toi | du, dir (betont)
lui | er, ihm, ihr (betont)
elle | sie, ihr (betont)
nous | wir, uns (betont)
vous | ihr, euch; Sie, Ihnen (betont)
eux | sie, ihnen (betont, mpl)
elles | sie, ihnen (betont, fpl)
# 4.1 Vorlieben, Interessen und Abneigungen
aimer | mögen, lieben
aimer faire qc | etw. gerne tun
aimer bien | mögen, gernhaben
aimer mieux | lieber mögen
adorer | sehr mögen, sehr gern haben, toll finden
préférer qc | etw. lieber mögen, bevorzugen
préféré, préférée | Lieblings-
admirer | bewundern
détester | gar nicht mögen, hassen, verabscheuen, schrecklich finden
détester faire qc | etw. gar nicht gerne tun, es hassen etw. zu tun
être fasciné, fascinée par | fasziniert sein von
plaire à qn | jdm gefallen
le plaisir | Freude, Vergnügen
déplaire à qn | jdm missfallen
intéressant, intéressante | interessant
s'intéresser à qc | sich interessieren für etw.
intéresser qn | jdn interessieren
l'intérêt (m) | Interesse
être fan de qn/qc | Fan von jdm/etw. sein
avoir un faible pour | eine Schwäche haben für
être accro à qc | nach etw. süchtig sein, von etw. abhängig sein
la passion | Leidenschaft
passionnant, passionnante | spannend, fesselnd
se passionner pour qc | sich für etw. begeistern
être passionné, passionnée | begeistert sein
égal | egal, gleichgültig
s'ennuyer | sich langweilen
ennuyer qn | jdn langweilen
l'ennui (m) | Langeweile, Überdruss
l'horreur (f) | Entsetzen
énerver qn | jdm auf die Nerven gehen, jdn aufregen, nerven
dégoûter qn | jdn anekeln, abstossen, anwidern
être dégoûté, dégoûtée (par) | angeekelt, abgestossen, angewidert sein (von)
# 4.2 Charakter und Charaktereigenschaften
le caractère | Charakter
caractériser qn | jdn charakterisieren
personnel, personnelle | persönlich
un personnage | Person, Figur (fiktive Person in Literatur und Film)
une identité | Identität
la personnalité | Persönlichkeit
une qualité | gute Eigenschaft
un point fort | Stärke
un point faible | Schwäche
typique | typisch
le talent | Talent, Begabung
la mentalité | Mentalität
un défaut | Fehler, Mangel
une faiblesse | Schwäche
sympathique | nett, sympathisch
sympa; sympas (pl) | nett, sympathisch
gentil, gentille | nett, freundlich, lieb
cool | cool, locker
agréable | angenehm, sympathisch, umgänglich, nett
chouette | (sehr) nett, toll
la sympathie | Sympathie
la gentillesse | Freundlichkeit, Liebenswürdigkeit
gentiment | nett, liebenswürdig (Adverb)
bon, bonne | gut
parfait, parfaite | perfekt, tadellos
adorable | sehr lieb, niedlich
charmant, charmante | reizend, charmant
formidable | toll, grossartig, fantastisch
humain, humaine | menschlich
tolérant, tolérante | tolerant, duldsam
avoir du cœur | Herz haben
maternel, maternelle | mütterlich
généreux, généreuse | grosszügig
serviable | hilfsbereit
diplomate | diplomatisch
patient, patiente | geduldig
la patience | Geduld
modeste | bescheiden
drôle | lustig, spassig
gai, gaie | fröhlich
joyeux, joyeuse | fröhlich
l'humour (m) | Humor
amusant, amusante | amüsant, lustig
fou, folle; fous, folles (pl) | verrückt, ausgeflippt, übergeschnappt, durchgedreht | fou, folle ¦ fol
marrant, marrante | witzig, lustig
ouvert, ouverte | offen, aufgeschlossen
curieux, curieuse | neugierig
la curiosité | Neugier
être disponible | Zeit haben, offen sein, verfügbar sein
énergique | energisch
l'énergie (f) | Energie, Kraft
vif, vive | lebhaft
simple | einfach
normal, normale; normaux (mpl) | normal, gewöhnlich
normalement | normalerweise
naturel, naturelle | natürlich
intelligent, intelligente | intelligent
débrouillard, débrouillarde | pfiffig, einfallsreich
créatif, créative | kreativ
doué, douée | begabt
exceptionnel, exceptionnelle | aussergewöhnlich, hervorragend
extraordinaire | aussergewöhnlich
impressionnant, impressionnante | beeindruckend
fantastique | fantastisch
mystérieux, mystérieuse | geheimnisvoll
fascinant, fascinante | faszinierend
unique | einzig(artig)
original, originale; originaux (mpl) | original; originell
juste | gerecht
honnête | ehrlich
l'honnêteté (f) | Ehrlichkeit
sincère | ehrlich, aufrichtig
fidèle | treu
fier, fière (de) | stolz (auf)
sûr, sûre | sicher
la confiance | Vertrauen
être confiant, confiante | Vertrauen haben, zuversichtlich sein
faible | schwach
fort, forte | stark
le courage | Mut
courageux, courageuse | mutig
engagé, engagée | engagiert
réaliste | realistisch
optimiste | optimistisch
pessimiste | pessimistisch
idéaliste | idealistisch
rebelle | rebellisch
critique | kritisch
indépendant, indépendante (de) | unabhängig (von)
poli, polie | höflich
élégant, élégante | elegant
cultivé, cultivée | gebildet
`;

const CHAPTERS = {};
const REMOVED_WORDS = [];   // { id, fr, de, group, at: { all: index, [group]: index } } – where it stood, to fix saved positions
const WORDS = (() => {
  const out = [];
  let group = '', section = '', lines = 0;
  for (const line of WORDS_RAW.split('\n').map(l => l.trim()).filter(Boolean)) {
    let m;
    if ((m = line.match(/^# (\d\.\d) (.+)$/))) { group = m[1]; section = m[2]; CHAPTERS[group] = m[2]; continue; }
    if ((m = line.match(/^## (.+)$/))) { section = m[1]; continue; }
    lines++;
    if (line.startsWith('~ ')) {
      const [fr, de] = line.slice(2).split(' | ');
      REMOVED_WORDS.push({ id: 'f' + lines, fr, de, group, at: { all: out.length, [group]: out.filter(w => w.group === group).length } });
      continue;
    }
    const [fr, de, also] = line.split(' | ');
    out.push({ id: 'f' + lines, n: out.length + 1, group, section, fr, de, ...(also ? { also: also.split(' ¦ ') } : {}) });
  }
  return out;
})();
if (typeof module!== 'undefined') module.exports = WORDS;
