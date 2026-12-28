# Burg Trausnitz nach dem Regen

Die Burg Trausnitz in Landshut als begehbare Umgebung in Egoperspektive, im richtigen Maßstab. Es ist ein später Nachmittag im Herbst, der Regen ist gerade vorbei. Three.js mit eigenen Shadern (WebGL 2), ohne Bauschritt. Grafikstil, Schwert, Zombie und Ton kommen aus der „Bergstadt“.

![Der Innenhof mit den Laubengängen](bilder/hof.jpg)

**Stand:** Die ganze Burg steht, man kann sie ablaufen und auf den Wehrgang, in die Laubengänge, ins Brunnenhaus und in die Räume der inneren Burg gehen. Lage, Höhen und Dächer stimmen mit den amtlichen Daten überein, Fenster, Tore und Mauerkronen sind vereinfacht. Autos, Schilder und Biergarten fehlen mit Absicht.

**Die Räume:** Unten Flur, Georgskapelle, Dürnitz mit gedeckter Tafel, Anrichte, Speisekammer und Hofküche, oben Rittersaal, Weißer Saal, Flez, Söllerstube, Vorraum und der Söller mit Blick auf die Stadt. Im Mittelgeschoss führt ein Gang zur Empore der Kapelle mit der Orgel und in den Tanzsaal, dahinter liegen Diele, Silberkammer, Gewandkammer, Nähstube und das Frauenzimmer. Westlich der inneren Treppe liegen Hofstube, Kanzlei und ein Schlafzimmer übereinander, dahinter ein Gewölbe und zwei bemalte Kabinette. Im Osten des Fürstenbaus folgen in jedem Stockwerk zwei große Räume: Turnierkammer und Gesindestube, Trinkstube und Gästesaal, Audienzsaal mit Thron und Kemenate. Durch alle Stockwerke führt dort die Narrentreppe, ringsum bemalt mit lebensgroßen Figuren der Commedia dell’arte.

**Was belegt ist und was nicht:** Der Grundriss der Räume folgt den Plänen der Burg, die überdachte Treppe im Hof folgt Fotos. Angenommen sind die Holztreppen am Wehrgang, die Einrichtung des Brunnenhauses, die innere Treppe, die Speisekammer, Aufteilung und Nutzung der Räume im Fürstenbau und im Mittelgeschoss, wo auf den Plänen der Weiße Saal durch beide Obergeschosse reicht, die Raumhöhen und die ganze Einrichtung. Die Narrentreppe ist frei nachempfunden: Welche Figur wo steht und wie sie aussieht, stimmt nicht mit dem Original von 1575 bis 1579 überein. Die Fenster sitzen innen und außen nicht genau an derselben Stelle.

![Die Narrentreppe](bilder/narrentreppe.jpg)

![Der Weiße Saal](bilder/saal.jpg)

## Starten

`./start.sh` öffnet die Szene im Browser. Jeder andere Webserver auf diesem Ordner geht auch, nur ein Doppelklick auf `index.html` nicht.

| Taste | |
|---|---|
| W A S D | gehen |
| Maus | umsehen |
| Umschalt | rennen |
| Linksklick | schlagen |
| E | am Brunnenhaus: auf- und abschließen |
| M | Ton aus und wieder an |
| F | Bildrate, Auflösung und Grafikkarte zeigen |

Man beginnt am äußeren Tor. Der Weg führt durch die Gasse und das Tor am Hungerturm in die Vorburg, dann über die Brücke und durchs Haupttor in den Innenhof, zusammen etwa 325 m. Auf den Wehrgang führen zwei Holztreppen: eine gleich hinter dem äußeren Tor, eine am anderen Ende beim Hungerturm. In der Ecke des Innenhofs steigt die überdachte Treppe zu beiden Laubengeschossen hinauf. In die Räume geht es durch die Hoftür unter der Laube oder von der obersten Laube durch die offene Tür in den Rittersaal. Daneben an der Südseite steht das Brunnenhaus mit dem Burgbrunnen; es ließ sich verschließen, damit niemand das Wasser vergiftet. Durch zwei Lücken in der Grabenmauer kommt man in den Graben und weiter in den Zwinger. `?ohnezombie` lässt den Zombie weg.

![Die überdachte Treppe im Innenhof](bilder/treppe.jpg)

![Der Zombie kommt auf den Wehrgang](bilder/wehrgang.jpg)

![Vom Burgacker auf die Hauptburg](bilder/burg.jpg)

Auf dem Handy: links ziehen zum Gehen, rechts zum Umsehen, tippen zum Schlagen. Oben rechts lassen sich Lautstärke und Qualität einstellen.

## Wie es gebaut ist

Die Umrisse sind amtliche Daten, alles Sichtbare daran entsteht beim Laden im Rechner. Quellen und Lizenzen stehen in [CREDITS.md](CREDITS.md).

| Datei | Inhalt |
|---|---|
| `js/plan.js` | der Bauplan: welches Haus welche Farbe, Fensterreihen und Lauben hat, dazu Tore, Mauern, Wege, Laternen |
| `daten/burg.bin` | Gelände, Gebäude, Stadt und Bäume, gebaut von `werkzeuge/gelaende.mjs` |
| `js/welt.js` | Bodenhöhe, Hindernisse, Bodenbelag |
| `js/boeden.js` | begehbare Böden über dem Gelände: Treppen, Wehrgang, Lauben, und das Wegenetz darüber |
| `js/bau.js`, `bauteile.js`, `netz.js` | Häuser, Mauern, Dächer, Lauben, Torgänge, Brücke |
| `js/raeume.js` | Grundriss der inneren Burg: Räume, Türen, Möbel und Lichter in einer Liste |
| `js/innen.js`, `moebel.js`, `hausrat.js` | Wände, Gewölbe, Decken und Böden; Tafeln, Altar, Herd, Truhen, Leuchter; Orgel, Webstuhl, Turniergerät, Ausschank, Thron und der übrige Hausrat der neueren Räume |
| `js/narren.js` | die Narrentreppe: Läufe, Säulen, Gewölbe und welches Bild an welcher Wand ist; die Figuren liegen in `texturen/narren.webp` |
| `js/treppen.js`, `tuer.js` | Wehrgang, Hoftreppe, Brunnenhaus, Ziehbrunnen; die Tür und ihr Schloss |
| `js/umgebung.js`, `wald.js`, `blatt.js` | Boden, Umland, Stadt, Bäume und Gras |
| `js/stoffe.js`, `glsl.js` | der große Oberflächen-Shader und seine Bausteine |
| `js/licht.js`, `bild.js` | Himmel, Schatten, Laternen, Spiegelungen; Nebel, Glättung, Bloom |
| `js/hand.js`, `schlag.js`, `zombie.js`, `weg.js`, `hausnetz.js` | Schwert, Hieb, der Tote und seine Wegsuche, draußen und in den Räumen |
| `js/klang.js`, `leben.js` | alles Hörbare; Funken und fallende Blätter |
| `texturen/licht.bin` | vorberechnetes indirektes Licht aus `werkzeuge/backen.mjs`: ein Gitter über die ganze Burg, ein feineres nur für die Räume |

Koordinaten in `plan.js`: x nach Osten, y nach Norden, in Metern, gezählt ab UTM 32 E 732696 / N 5380213. Höhe 0 liegt auf 460 m über dem Meer. In der Szene ist z = −y.

Nach Änderungen am Plan: `node werkzeuge/gelaende.mjs` (10 Sekunden), wenn Wege, Mauern oder Tore betroffen sind, und am Ende `node werkzeuge/backen.mjs 96` (eine Minute) für das Licht.

## Prüfen

`PW` zeigt auf den Ordner, in dem `playwright-core` installiert ist. `weg.mjs` und `haus.mjs` brauchen keinen Browser.

- `test/weg.mjs`: läuft die Wege ab und prüft Höhe, Stufen, Engstellen und dass man nicht hinauskommt
- `test/haus.mjs`: die Räume: Wege zwischen allen Räumen, Türen breit genug, Möbel nicht im Weg, beide Treppen ohne Sprung
- `test/tueren.mjs`: Sieht man durch jede Tür, und steht keine fremde Mauer in einem Raum?
- `test/lauf.mjs`: öffnet die Seite wie ein Besucher und spielt kurz mit echten Tasten und Maus
- `test/loecher.mjs [Ordner] [Abstand] [unten|oben|innen]`: sucht Lücken, durch die man hinter die Wände oder unter den Boden sieht, vom Gelände, von allen oberen Böden und aus jedem Raum. Unter 50 Punkten sind es meist Rundungen an steilen Böschungen
- `test/zombie.mjs`: Wegsuche durch die Tore und über die Treppen, Kampf, Sturz, Wiederkehr
- `test/klang.mjs [Ordner]`: rechnet Spielszenen in Ton um und misst Lautstärke, Richtung und Hall
- `test/schau.mjs`: Bilder von festen Blickpunkten
