// English, Vocabulary Test 2: NEFUI 2 (the teacher's word list „EF_UpperInt_new_File2“, sheet 2, in its order)
// and WIC (Words in Context) p. 240 (only the first third: population … to decrease), p. 246–247 and p. 270–271,
// only the blue bold words, in book order.
// One line per word: English | German [| other ways of writing it, separated by " ¦ "].
// "# Group" starts a group (NEFUI 2, WIC), "## Title" a section inside it.
// Ids are line positions (e1, e2, …), and saved progress uses them: add new words only at the very end.
// A word taken out starts with "~ ": it keeps its line (so the ids after it stay the same) but is in no exercise.
// Words printed twice appear once, where they come first: disease and treatment (list and p. 270), to donate sth (p. 270 and 246).
// Changes to the list: "fracture / to fracture" is two words; "(high / low) blood pressure" is written "(high/low)";
// the book's "→ mortal opp of immortal" is two words (mortal, immortal).
const WORDS_RAW = `
# NEFUI 2
## Illnesses and injuries
allergic reaction | allergische Reaktion
allergy | Allergie
to be sick | krank sein, sich übergeben
sickness | Krankheit
band-aid / adhesive bandage / (sticking) plaster | Pflaster
to bleed | bluten
bloody | blutig
bleeding | blutend
blood | Blut
blister | Blase
(high/low) blood pressure | (hoher / niedriger) Blutdruck
to burn | verbrennen (v. reflexive)
cancer | Krebs
cardiac arrest | Herzstillstand
to choke | ersticken, verschlucken
cold | Erkältung
to come round | das Bewusstsein wiedererlangen
concussion | Gehirnerschütterung
cough | Husten
cure | Heilmittel
to cut | schneiden
disease | Krankheit
diarrhoea | Durchfall
dizzy | schwindelig
dizziness | Schwindelkeit
earache | Ohrenschmerzen
to faint | ohnmächtig werden
to feel sick | sich krank fühlen
flu | Grippe
food poisoning | Lebensmittelvergiftung
poison | Gift
poisonous | giftig
fracture | Bruch
to fracture | brechen
to get over | sich von etw. erholen
GP (General Practitioner) / family doctor | Hausarzt
headache | Kopfschmerzen
heart attack | Herzinfarkt
to hurt | wehtun
to infect | anstecken
infection | die Ansteckung, die Infektion
infectious | ansteckend
inflammation | Entzündung
itch | das Hautjucken, der Juckreiz
itchy | juckend, kratzend
to lie down | sich hinlegen
mental health | psychische Gesundheit
nausea | Übelkeit
be/feel nauseous | übel sein
pass out | schlafen gehen
prescribe sth | etw. verschreiben/verordnen
prescription | ärztliches Rezept
prescription drug/medicine | rezeptpflichtiges Arzneimittel / Medikament
rash | Ausschlag
sore throat | Halsschmerzen
sprain | verstauchen
stomach ache | Magenschmerzen
sunburn | Sonnenbrand
sunstroke | Sonnenstich
swell | anschwellen
temperature | Temperatur
throw up | sich übergeben
treat | behandeln
treatment | die Behandlung
toothache | Zahnschmerzen
stroke | Schlaganfall
unconscious | bewusstlos
conscious | bewusst
consciousness | das Bewusstsein
lose consciousness | das Bewusstsein verlieren
regain consciousness | das Bewusstsein wiedererlangen
vaccinate against sth | impfen gegen etwas
vaccine | der Impfstoff
vaccination | Impfung
vomit | erbrechen, sich übergeben
## Clothes and fashion
casual | lässig
checked | kariert
classic | klassisch
cotton vest | Baumwollunterhemd
denim waistcoat | Denim-Weste
dress up | sich in Schale werfen
fit | passen
fur collar | Fellkragen
get changed | sich umziehen
get dressed | sich anziehen
get undressed | sich ausziehen
go with | zu etw. passen
hang up | aufhängen
hooded | mit Kapuze
lace top | Spitzenoberteil
leather sandals | Ledersandalen
linen suit | Leinenanzug
long-sleeved | langärmlig
loose | weit
lycra swimsuit | Lycra-Badeanzug
match | zu etw. passen
old-fashioned | altmodisch
patterned | gemustert
plain | schlicht
scruffy | ungepflegt
silk scarf | Seidenschal
sleeveless | ärmellos
smart | schick
spotted | gepunktet
striped | gestreift
suede boots | Wildlederstiefel
suit | jdm. stehen
tight | eng
velvet bow tie | Samtfliege
V-neck | V-Ausschnitt
wool(len) cardigan | wollene Strickjacke
# WIC
## Population growth (p. 240)
population | Bevölkerung
billion | Milliarde
to be down to sth | auf etw. zurückzuführen sein
life expectancy | Lebenserwartung
child mortality | Kindersterblichkeit
mortal | sterblich
immortal | unsterblich
projection | Prognose
to be set (set, set) to do sth | hier: erwartet werden | to be set to
to be dependent on sth | von etw. abhängen
fertility rate | Fruchtbarkeitsrate
to occur (syn to take place) | geschehen
to estimate | schätzen
to decrease | abnehmen
## Genetics and people (p. 270)
genetics (+ sing verb) | Genetik
genetic | genetisch
gene | Gen
trait | Eigenschaft
DNA (deoxyribonucleic acid) | DNS (Desoxyribonukleinsäure)
acid | Säure
protein | Protein, Eiweiß
to determine sth | etw. bestimmen
to inherit sth (from sb) | etw. (von jmdm.) erben
hereditary | erblich, angeboren
hereditary disease | Erbkrankheit
genetic disorder | genetische Störung
sequence | Reihe, Abfolge
genome | Genom
milestone | Meilenstein
science | (Natur-)Wissenschaft
scientific | naturwissenschaftlich
to launch sth | etw. starten, etw. beginnen
goal | Ziel
to map sth | hier: etw. erfassen
location | Position
to decode sth | etw. entziffern
researcher | Forscher/-in
disease-associated | krankheitsassoziiert
in turn | wiederum
to confirm sth | etw. bestätigen
to rule sth out | etw. ausschließen
genetic condition | hier: genetische Krankheit
to ascertain sth | etw. feststellen
to pass sth on to sb | etw. an jmdn. weitergeben, vererben
to replace sth | etw. ersetzen
faulty | fehlerhaft
genome editing | Genomeditierung, Genomchirurgie
somatic | somatisch
patient | Patient/-in
germline engineering | Keimbahnmanipulation
descendant (opp of ancestor) | Nachkomme, Nachkommin
access to sth | Zugang zu etw.
to impact sth/sb | Auswirkungen auf etw./jmdn. haben
artificial | künstlich
reproductive cloning | reproduktives Klonen
therapeutic cloning | therapeutisches Klonen
to extract sth | hier: etw. gewinnen
embryonic stem cell | embryonale Stammzelle
to cure (a disease) | (eine Krankheit) heilen
diabetes | Diabetes, Zuckerkrankheit
to donate sth | etw. spenden
IVF (in-vitro fertilisation) | In-vitro-Fertilisation | in-vitro fertilization
viable | lebensfähig
at all costs | um jeden Preis
## Can fashion become sustainable? (p. 246)
fashion industry | Modeindustrie
to fuel sth | hier: etw. verstärken
fast fashion | schnelllebige Mode, Wegwerfmode
to rely on sth | sich auf etw. verlassen
inventory | Lagerbestände
to destroy sth | etw. vernichten
destruction | Vernichtung
to pollute | etw. verschmutzen
exploitation | Ausbeutung
garment worker | Textilarbeiter/-in
garment (fml) | Kleidungsstück
spotlight | hier: Fokus
high-end brand | Premiummarke, Luxusmarke
not free of blame | nicht ohne Schuld
to commit to sth | sich zu etw. verpflichten
commitment | Verpflichtung
practices | hier: Maßnahmen
organic | biologisch, Bio-
worn | hier: abgetragen, verschlissen
circular fashion | Kreislaufmode
lifespan | Lebensdauer (eines Produkts)
cyclical | hier: im Kreislauf
longevity | Langlebigkeit
short lifespan | Kurzlebigkeit
to do sth with sth in mind | etw. auf etw. hin tun
to repurpose sth | etw. umnutzen
to take sth into account | etw. berücksichtigen
to turn one's back on sth | etw. den Rücken kehren
pre-owned (often used instead of secondhand) | gebraucht
upcycled fashion | wiederverwertete, aufgewertete Mode
to rent sth | etw. mieten
outfit | hier: Kleidungsstück
overconsumption | Überkonsum
to discard sth | etw. wegwerfen
barely (syn hardly) | kaum
to incinerate sth (syn to burn sth) | etw. verbrennen
landfill | Mülldeponie
synthetic textiles | synthetische Textilfasern
to shed (shed, shed) | etw. verlieren
particle | Teilchen
US Geological Survey | wissenschaftliche US-Behörde für die amtliche Kartografie
to demand sth | etw. fordern
to last | halten, haltbar sein
long-lasting | lang anhaltend
donation | Spende
manufacturing process | Verarbeitungsprozess
cultivation | Anbau
`;
const REMOVED_WORDS = [];
const WORDS = (() => {
  const out = [];
  let group = '', section = '', lines = 0, m;
  for (const raw of WORDS_RAW.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if ((m = line.match(/^# (.+)$/))) { group = m[1]; continue; }
    if ((m = line.match(/^## (.+)$/))) { section = m[1]; continue; }
    lines++;
    if (line.startsWith('~ ')) {
      const [en, de] = line.slice(2).split(' | ');
      REMOVED_WORDS.push({ id: 'e' + lines, en, de, group, at: { all: out.length, [group]: out.filter(w => w.group === group).length } });
      continue;
    }
    const [en, de, also] = line.split(' | ');
    out.push({ id: 'e' + lines, n: out.length + 1, group, section, en, de, ...(also ? { also: also.split(' ¦ ') } : {}) });
  }
  return out;
})();
if (typeof module !== 'undefined') module.exports = WORDS;
