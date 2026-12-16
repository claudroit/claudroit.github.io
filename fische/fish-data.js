// Bio, Wirbeltiere: Artenkenntnis aus «Fisch Skript und Artenkenntnis.pdf», Skript S. 33–45 (PDF-Seiten 6–18),
// jede Art mit Bild in der Reihenfolge des Skripts. Lernziel: «die wichtigsten grossen heimischen Knochenfische kennen
// und benennen können».
// One line per fish: Name (the script's heading) | other names the script gives under it, separated by " ¦ ".
// The test asks only the German name for a picture, so the trainer shows nothing else about the fish. The other names
// only count as right when typed; the heading name is what the trainer shows.
// "# Group" starts a group, "## S. 33" the script page. The picture is img/<name as slug>.webp, cut from the script.
// Ids are line positions (f1, f2, …), and saved progress uses them: add new fish only at the very end.
// Left out: fish the script only names in the text, without a picture (S. 28: Moderlieschen, Bitterling, Hasel,
// Gründling, Bartgrundel, Marmorata-Forelle, Lachs, Stör …; S. 39 the Blicke), and the Krebse (S. 55, no fish).
// Bachforelle: «Fluss-, Wald-, Stein-, oder Alpforelle» written out as four names.
// Seesaibling: the script prints «Rötel» under the heading «Saiblinge»; it is given to the Seesaibling only (⚠ not
// from the script: Rötel is the Swiss name of the Seesaibling, not of the Bachsaibling).
// Karpfen: the forms the script names (Schuppen- / Wild-, Spiegel-, Lederkarpfen) count as Karpfen too.
const FISH_RAW = `
# Grosse Fische
## S. 33
Bachforelle | Flussforelle ¦ Waldforelle ¦ Steinforelle ¦ Alpforelle ¦ Ameli ¦ Fore ¦ Förndli
Seeforelle | Lanke ¦ Schwebforelle
## S. 34
Regenbogenforelle | Regenbögler
Kanadischer Seesaibling | Namaycush ¦ Kanadische «Seeforelle»
## S. 35
Seesaibling | Rötel
Bachsaibling
## S. 36
Äsche | Äsch ¦ Graue
Felchen | Balchen ¦ Blalig ¦ Albeli ¦ Albock ¦ Brienzlig ¦ Fera
## S. 37
Karpfen | Schuppenkarpfen ¦ Wildkarpfen ¦ Spiegelkarpfen ¦ Lederkarpfen
Schleie
## S. 38
Alet | Döbel ¦ Aitel ¦ Dickkopf
Barbe | Barbel ¦ Schnäuzer
## S. 39
Nase | Zingge
Brachsmen | Brassen ¦ Brachsen
## S. 40
Rotauge | Plötze ¦ Schwale ¦ Winger
Rotfeder | Röteli ¦ Rottele ¦ Rotschwanz
## S. 41
Aal
Hecht | Esox ¦ Scherenschleifer
## S. 42
Egli | Flussbarsch ¦ Chretzer ¦ Rehlig ¦ Zebra
Zander
## S. 43
Trüsche | Quappe ¦ Rutte ¦ Trischle
Wels | Waller
# Kleinfische
## S. 44
Laube | Läugel ¦ Bläulig ¦ Grüenlig
Groppe | Gropp ¦ Grundel ¦ Koppe
Elritze | Bammeli ¦ Butzli
## S. 45
Schmerle | Grundeli ¦ Steinbeisser
Schneider
Strömer | Ischer
`;
// Groups to practise: fish that look alike in the script's pictures, learned side by side so you have to look closely.
// The group names are mine (not from the script) and only describe the pictures.
const GROUPS = {
  'Forellen & Saiblinge': ['Bachforelle', 'Seeforelle', 'Regenbogenforelle', 'Seesaibling', 'Bachsaibling', 'Kanadischer Seesaibling'],
  'Silbrig & schlank': ['Äsche', 'Felchen', 'Nase', 'Alet', 'Barbe'],
  Hochrückig: ['Karpfen', 'Schleie', 'Brachsmen', 'Rotauge', 'Rotfeder'],
  Räuber: ['Hecht', 'Zander', 'Egli'],
  'Lang & am Grund': ['Aal', 'Wels', 'Trüsche', 'Schmerle', 'Groppe'],
  'Klein & bunt': ['Laube', 'Elritze', 'Schneider', 'Strömer'],
};
const GROUP_OF = Object.fromEntries(Object.entries(GROUPS).flatMap(([g, names]) => names.map(n => [n, g])));
const slugOf = name => name.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/\s+/g, '-');
const FISH = (() => {
  const out = [];
  let group = '', section = '', lines = 0, m;
  for (const raw of FISH_RAW.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if ((m = line.match(/^# (.+)$/))) { group = m[1]; continue; }
    if ((m = line.match(/^## (.+)$/))) { section = m[1]; continue; }
    lines++;
    const [name, also] = line.split('|').map(s => s.trim());
    out.push({ id: 'f' + lines, n: out.length + 1, group: GROUP_OF[name], part: group, section, name, also: also ? also.split(' ¦ ') : [], img: `img/${slugOf(name)}.webp` });
  }
  return out;
})();
if (typeof module !== 'undefined') module.exports = FISH;
