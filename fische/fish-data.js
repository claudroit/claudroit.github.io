// Bio, Wirbeltiere: Artenkenntnis aus «Fisch Skript und Artenkenntnis.pdf», Skript S. 33–45 (PDF-Seiten 6–18),
// jede Art mit Bild in der Reihenfolge des Skripts. Lernziel: «die wichtigsten grossen heimischen Knochenfische kennen
// und benennen können».
// One line per fish: Name (the script's heading) | other names the script gives under it, separated by " ¦ " | what to
// look for, condensed from the script's own text for that fish.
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
Bachforelle | Flussforelle ¦ Waldforelle ¦ Steinforelle ¦ Alpforelle ¦ Ameli ¦ Fore ¦ Förndli | Torpedoförmiger Körper, Maul bis hinter die Augen gespalten. Fettflosse wie alle Salmoniden. Färbung je nach Gewässer verschieden.
Seeforelle | Lanke ¦ Schwebforelle | Torpedoförmig, im Alter oft deutlich hochrückig. Seiten silberglänzend, Rücken blaugrün bis braun, dunkle unregelmässige Tupfen wie Sterne oder Sonnen.
## S. 34
Regenbogenforelle | Regenbögler | Aus Nordamerika eingeführt. Übersät mit schwarzen Punkten, auch auf Rücken-, Fett- und Schwanzflosse. Entlang der Seitenlinie oft rötlich.
Kanadischer Seesaibling | Namaycush ¦ Kanadische «Seeforelle» | Kräftig gebaut, markanter Schädel, auffallend grosses Maul mit starken Zähnen. Grün bis dunkelgrau mit heller Marmorierung. Aus Nordamerika eingeführt.
## S. 35
Seesaibling | Rötel | Maul nicht so weit nach hinten gespalten wie bei der Forelle. Bauch zur Laichzeit stark rot, Seiten immer mit hellen Punkten. Brust-, Bauch- und Afterflosse vorne weiss gerandet.
Bachsaibling | | Rücken mit hellerer Marmorierung, Punkte an der Flanke gelblich bis rot. Brust-, Bauch- und Afterflosse schwarz und weiss gesäumt. Maulspalte bis hinter das Auge. Aus Nordamerika eingeführt.
## S. 36
Äsche | Äsch ¦ Graue | Kleiner, spitz zulaufender Kopf, tief eingeschnittene Schwanzflosse, vorne vereinzelte schwarze Punkte. Typisch: die grosse, rotschwarz geränderte Rückenflosse.
Felchen | Balchen ¦ Blalig ¦ Albeli ¦ Albock ¦ Brienzlig ¦ Fera | Maul endständig, Körper torpedoförmig und seitlich zusammengedrückt. Seiten und Bauch weisslich bis silbrig, Flossen grau. Über hundert Namen für die verschiedenen Felchenarten.
## S. 37
Karpfen | Schuppenkarpfen ¦ Wildkarpfen ¦ Spiegelkarpfen ¦ Lederkarpfen | Maul vorstülpbar, Oberlippe mit vier Bartfäden. Schuppenkarpfen voll beschuppt, Spiegelkarpfen mit wenigen grossen Schuppen, Lederkarpfen schuppenlos.
Schleie | | Kräftige, abgerundete Schwanzflosse und abgerundete Flossen, in jedem Mundwinkel eine Bartel. Kleine, leuchtend orange Augen, kleine Schuppen tief in der schleimigen Haut.
## S. 38
Alet | Döbel ¦ Aitel ¦ Dickkopf | Fast runder Querschnitt, grosser stumpfer und breiter Kopf. Grosse messingfarbige Schuppen, am Hinterrand dunkel gesäumt. Bauch- und Afterflosse rötlich.
Barbe | Barbel ¦ Schnäuzer | Stromlinienförmig und kräftig. Wulstiges, unterständiges Maul mit vier grossen Bartfäden. Brust-, Bauch- und Afterflosse gelblich bis rötlich.
## S. 39
Nase | Zingge | Weit vorragende Schnauze, unterständiges eckiges Maul mit harten, scharfkantigen Lippen. Flanken silbrig, Rücken- und Schwanzflosse dunkel, alle anderen Flossen rötlich.
Brachsmen | Brassen ¦ Brachsen | Zusammengedrückt und ausgeprägt hochrückig, Oberseite dunkelgrau, Flanken heller und metallisch. Maul unterständig und weit vorstülpbar. Die Blicke sieht fast gleich aus, hat aber grössere Augen und rötliche Flossen.
## S. 40
Rotauge | Plötze ¦ Schwale ¦ Winger | Klassische Fischform, Maul endständig, roter Augenkreis. Bauch- und Afterflosse rötlich bis orange. Rücken- und Bauchflosse setzen genau senkrecht untereinander an (bei der Rotfeder liegt die Rückenflosse weiter hinten).
Rotfeder | Röteli ¦ Rottele ¦ Rotschwanz | Ziemlich hochrückig, Maul oberständig. Zwischen Bauch- und Afterflosse bilden die Schuppen eine Kante. Flossen auffällig rot.
## S. 41
Aal | | Schlangenartiger Körper, hinten seitlich abgeflacht. Kopf klein und zugespitzt, winzige Schuppen, dicke Haut mit starker Schleimschicht.
Hecht | Esox ¦ Scherenschleifer | Schnabelartiges Maul, Rückenflosse weit hinten auf der Höhe der Afterflosse: sieht aus wie ein Pfeil. Grün oder braun, deutlich marmoriert.
## S. 42
Egli | Flussbarsch ¦ Chretzer ¦ Rehlig ¦ Zebra | Hochrückig, grosses vorstülpbares Maul, Kiemendeckel mit Stachel. Vordere Rückenflosse mit Stacheln und schwarzem Fleck am Ende. Dunkle senkrechte Bänder an den Flanken.
Zander | | Schlanker und weniger kontrastreich als der Egli. Neben feinen Zähnchen einige grosse Fangzähne. Kleine dunkle Flecken auf Rücken- und Schwanzflosse, Querstreifen verblassen im Alter.
## S. 43
Trüsche | Quappe ¦ Rutte ¦ Trischle | Langgestreckt, grosser breiter Kopf, eine einzelne Bartel am Kinn. Bauchflossen fingerartig verlängert, vor den Brustflossen. Intensiv marmoriert, Bauch weiss.
Wels | Waller | Grösster einheimischer Fisch. Zwei lange Bartfäden am Oberkiefer, vier kürzere am Unterkiefer. Haut schleimig und schuppenlos, winzige Rückenflosse, lange Afterflosse.
# Kleinfische
## S. 44
Laube | Läugel ¦ Bläulig ¦ Grüenlig | Schlanker silberner Karpfenfisch, 15 bis 25 cm. Oberständiges Maul: frisst mit Vorliebe an der Oberfläche.
Groppe | Gropp ¦ Grundel ¦ Koppe | Grundfisch mit abgeflachtem hellem Bauch. Marmorierte, glatte und schleimige Haut ohne Schuppen, grosses Maul. 10 bis 15 cm.
Elritze | Bammeli ¦ Butzli | Kleiner Karpfenfisch, selten über 10 cm. Messing-braun, Flanken mit dunklen Streifen. Schwarmfisch.
## S. 45
Schmerle | Grundeli ¦ Steinbeisser | Grundfisch, 8 bis 12 cm, sechs Barteln am Maul. Unter den Augen ein beweglicher Dorn.
Schneider | | Karpfenartiger Schwarmfisch, bis 15 cm, aus Fliessgewässern. Braucht lockeren, kiesigen Grund zum Laichen.
Strömer | Ischer | Kleiner Cyprinide mit orangen Flossen, bis 25 cm. Liebt sauberes Wasser und lockeren Kiesgrund. Stark gefährdet.
`;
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
    const [name, also, hint] = line.split('|').map(s => s.trim());
    out.push({ id: 'f' + lines, n: out.length + 1, group, section, name, also: also ? also.split(' ¦ ') : [], hint, img: `img/${slugOf(name)}.webp` });
  }
  return out;
})();
if (typeof module !== 'undefined') module.exports = FISH;
