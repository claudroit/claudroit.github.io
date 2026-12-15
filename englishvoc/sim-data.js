// Ähnliche Wörter: words of Vocabulary Test 2 that are easy to mix up because their German is the same or overlaps.
// A card is one group: every word's German from the list is shown, the English is typed for each, so the small
// differences in the German (passen, zu etw. passen, jdm. stehen) tell which word is meant.
// One group per line: "title | word | word | …", every word exactly as in words-data.js.
const SIM_RAW = `
passen | fit | go with | match | suit
sich übergeben | to be sick | throw up | vomit
Bewusstsein | to faint | pass out | unconscious | conscious | consciousness | lose consciousness | regain consciousness | to come round
krank, Krankheit | sickness | disease | to feel sick | genetic disorder | genetic condition | hereditary disease
Schmerzen | headache | earache | toothache | stomach ache | sore throat
Blut | to bleed | bloody | bleeding | blood | (high/low) blood pressure
Gift | poison | poisonous | food poisoning
anstecken | to infect | infection | infectious | inflammation
Rezept | prescribe sth | prescription | prescription drug/medicine
impfen | vaccinate against sth | vaccine | vaccination
Herz und Hirn | heart attack | cardiac arrest | stroke | concussion
heilen, behandeln | cure | to cure (a disease) | treat | treatment
Sonne | sunburn | sunstroke | temperature
verbrennen, verlieren | to burn | to incinerate sth (syn to burn sth) | to shed (shed, shed) | to destroy sth
anziehen, ausziehen | get dressed | get undressed | get changed | dress up | hang up
Muster | checked | patterned | spotted | striped | plain
Ärmel, Kragen, Kapuze | long-sleeved | sleeveless | V-neck | hooded | fur collar
Aussehen | casual | smart | scruffy | classic | old-fashioned
eng, weit | tight | loose
Kleidungsstück | garment (fml) | outfit | garment worker
Mode | fashion industry | fast fashion | circular fashion | upcycled fashion
gebraucht, abgetragen | pre-owned (often used instead of secondhand) | worn | to discard sth | to repurpose sth
lange halten | to last | long-lasting | longevity | lifespan | short lifespan | life expectancy
spenden | to donate sth | donation | to commit to sth | commitment
Genetik | genetics (+ sing verb) | genetic | gene | genome | genome editing
erben | hereditary | to inherit sth (from sb) | to pass sth on to sb | descendant (opp of ancestor)
Klonen | artificial | reproductive cloning | therapeutic cloning | germline engineering
Wissenschaft | science | scientific | researcher | milestone
feststellen | to determine sth | to ascertain sth | to confirm sth | to rule sth out | to decode sth
schätzen, abnehmen | to estimate | projection | to be set (set, set) to do sth | to decrease
sterblich | mortal | immortal | child mortality | viable
hängt ab | to be down to sth | to be dependent on sth | to rely on sth | access to sth | to impact sth/sb
`;
const SIM = (() => {
  const words = typeof WORDS !== 'undefined' ? WORDS : require('./words-data.js');
  const pick = sel => {
    const found = words.filter(w => w.en === sel.trim());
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
