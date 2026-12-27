# Burg Trausnitz nach dem Regen

Die Burg Trausnitz in Landshut als begehbare Umgebung in Egoperspektive, im richtigen Maßstab. Es ist ein später Nachmittag im Herbst, der Regen ist gerade vorbei. Three.js mit eigenen Shadern (WebGL 2), ohne Bauschritt. Grafikstil, Schwert, Zombie und Ton kommen aus der „Bergstadt“.

![Der Innenhof mit den Laubengängen](bilder/hof.jpg)

**Stand:** Schritt 1. Die ganze Burg steht grob, man kann sie ablaufen und auf den Wehrgang, in die Laubengänge und ins Brunnenhaus gehen. Lage, Höhen und Dächer stimmen mit den amtlichen Daten überein, Fenster, Tore und Mauerkronen sind vereinfacht. Die überdachte Treppe im Hof folgt Fotos. Wo die Holztreppen am Wehrgang stehen und wie Tür, Haspel und Brunnenkranz im Brunnenhaus aussehen, ist angenommen. Autos, Schilder und Biergarten fehlen mit Absicht. Als Nächstes wird der Weg vom äußeren Tor bis in den Innenhof ausgearbeitet, Innenräume kommen später.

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

Man beginnt am äußeren Tor. Der Weg führt durch die Gasse und das Tor am Hungerturm in die Vorburg, dann über die Brücke und durchs Haupttor in den Innenhof, zusammen etwa 325 m. Auf den Wehrgang führen zwei Holztreppen: eine gleich hinter dem äußeren Tor, eine am anderen Ende beim Hungerturm. In der Ecke des Innenhofs steigt die überdachte Treppe zu beiden Laubengeschossen hinauf. Daneben an der Südseite steht das Brunnenhaus mit dem Burgbrunnen; es ließ sich verschließen, damit niemand das Wasser vergiftet. Durch zwei Lücken in der Grabenmauer kommt man in den Graben und weiter in den Zwinger. `?ohnezombie` lässt den Zombie weg.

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
| `js/treppen.js`, `tuer.js` | Wehrgang, Hoftreppe, Brunnenhaus, Ziehbrunnen; die Tür und ihr Schloss |
| `js/umgebung.js`, `wald.js`, `blatt.js` | Boden, Umland, Stadt, Bäume und Gras |
| `js/stoffe.js`, `glsl.js` | der große Oberflächen-Shader und seine Bausteine |
| `js/licht.js`, `bild.js` | Himmel, Schatten, Laternen, Spiegelungen; Nebel, Glättung, Bloom |
| `js/hand.js`, `schlag.js`, `zombie.js`, `weg.js` | Schwert, Hieb, der Tote und seine Wegsuche |
| `js/klang.js`, `leben.js` | alles Hörbare; Funken und fallende Blätter |
| `texturen/licht.bin` | vorberechnetes indirektes Licht aus `werkzeuge/backen.mjs` |

Koordinaten in `plan.js`: x nach Osten, y nach Norden, in Metern, gezählt ab UTM 32 E 732696 / N 5380213. Höhe 0 liegt auf 460 m über dem Meer. In der Szene ist z = −y.

Nach Änderungen am Plan: `node werkzeuge/gelaende.mjs` (10 Sekunden), wenn Wege, Mauern oder Tore betroffen sind, und am Ende `node werkzeuge/backen.mjs 96` (eine Minute) für das Licht.

## Prüfen

`PW` zeigt auf den Ordner, in dem `playwright-core` installiert ist. `weg.mjs` braucht keinen Browser.

- `test/weg.mjs`: läuft die Wege ab und prüft Höhe, Stufen, Engstellen und dass man nicht hinauskommt
- `test/lauf.mjs`: öffnet die Seite wie ein Besucher und spielt kurz mit echten Tasten und Maus
- `test/loecher.mjs [Ordner] [Abstand] [unten|oben]`: sucht Lücken, durch die man hinter die Wände oder unter den Boden sieht, vom Gelände und von allen oberen Böden aus. Unter 50 Punkten sind es meist Rundungen an steilen Böschungen
- `test/zombie.mjs`: Wegsuche durch die Tore und über die Treppen, Kampf, Sturz, Wiederkehr
- `test/klang.mjs [Ordner]`: rechnet Spielszenen in Ton um und misst Lautstärke, Richtung und Hall
- `test/schau.mjs`: Bilder von festen Blickpunkten
