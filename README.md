# Burg Trausnitz nach dem Regen

Die Burg Trausnitz in Landshut als begehbare Umgebung in Egoperspektive, im richtigen Maßstab. Es ist ein später Nachmittag im Herbst, der Regen ist gerade vorbei. Three.js mit eigenen Shadern (WebGL 2), ohne Bauschritt. Grafikstil, Schwert, Zombie und Ton kommen aus der „Bergstadt“.

![Der Innenhof mit den Laubengängen](bilder/hof.jpg)

**Stand:** Schritt 1. Die ganze Burg steht grob, man kann sie einmal ablaufen. Lage, Höhen und Dächer stimmen mit den amtlichen Daten überein, Fenster, Tore und Mauerkronen sind vereinfacht. Autos, Schilder und Biergarten fehlen mit Absicht. Als Nächstes wird der Weg vom äußeren Tor bis in den Innenhof ausgearbeitet, Innenräume kommen später.

## Starten

`./start.sh` öffnet die Szene im Browser. Jeder andere Webserver auf diesem Ordner geht auch, nur ein Doppelklick auf `index.html` nicht.

| Taste | |
|---|---|
| W A S D | gehen |
| Maus | umsehen |
| Umschalt | rennen |
| Linksklick | schlagen |
| M | Ton aus und wieder an |
| F | Bildrate, Auflösung und Grafikkarte zeigen |

Man beginnt am äußeren Tor. Der Weg führt durch die Gasse und das Tor am Hungerturm in die Vorburg, dann über die Brücke und durchs Haupttor in den Innenhof, zusammen etwa 325 m. Durch zwei Lücken in der Grabenmauer kommt man in den Graben und weiter in den Zwinger. `?ohnezombie` lässt den Zombie weg.

![Vom Burgacker auf die Hauptburg](bilder/burg.jpg)

Auf dem Handy: links ziehen zum Gehen, rechts zum Umsehen, tippen zum Schlagen. Oben rechts lassen sich Lautstärke und Qualität einstellen.

## Wie es gebaut ist

Die Umrisse sind amtliche Daten, alles Sichtbare daran entsteht beim Laden im Rechner. Quellen und Lizenzen stehen in [CREDITS.md](CREDITS.md).

| Datei | Inhalt |
|---|---|
| `js/plan.js` | der Bauplan: welches Haus welche Farbe, Fensterreihen und Lauben hat, dazu Tore, Mauern, Wege, Laternen |
| `daten/burg.bin` | Gelände, Gebäude, Stadt und Bäume, gebaut von `werkzeuge/gelaende.mjs` |
| `js/welt.js` | Bodenhöhe, Hindernisse, Bodenbelag |
| `js/bau.js`, `bauteile.js`, `netz.js` | Häuser, Mauern, Dächer, Lauben, Torgänge, Brücke, Brunnen |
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
- `test/loecher.mjs [Ordner] [Abstand]`: sucht Lücken, durch die man hinter die Wände oder unter den Boden sieht
- `test/zombie.mjs`: Wegsuche durch die Tore, Kampf, Sturz, Wiederkehr
- `test/klang.mjs [Ordner]`: rechnet Spielszenen in Ton um und misst Lautstärke, Richtung und Hall
- `test/schau.mjs`: Bilder von festen Blickpunkten
