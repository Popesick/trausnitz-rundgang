// Der Bauplan der Burg. Koordinaten wie auf der Karte: x nach Osten, y nach Norden, Meter ab E 732696 / N 5380213 (UTM32, Bayernatlas). Höhen in Metern über 460 m ü. NN, der Innenhof liegt bei etwa 5,3.
// In der Welt wird daraus x, Höhe, z = -y.

/* Häuser aus dem amtlichen Gebäudemodell (LoD2). Schlüssel ist das Ende der Kennung.
   art: Wand außen, hof: Wand zum Innenhof, dach: Dachdeckung. reihen: Fensterreihen [Höhe, Abstand, Breite, Fensterhöhe] außen, hofreihen: dieselben zum Hof. */
export const HAEUSER = {
  '08894066': { n: 'Fürstenbau', art: 'weiss', hof: 'gelb', reihen: [[1.2, 5.2, .7, .9], [6.6, 3.7, 1.15, 1.75], [11, 3.7, 1.15, 1.75], [15.4, 3.7, 1.0, 1.4], [19.6, 4.2, .8, 1.1]], hofreihen: [[6.4, 4.2, .9, 1.0], [10.9, 4.2, 1.1, 1.6], [15.1, 4.2, 1.1, 1.6]] },
  '16394336': { n: 'Dürnitz', art: 'weiss', hof: 'gelb', reihen: [[2.2, 5.5, .8, 1], [7, 3.9, 1.1, 1.7], [11.4, 3.9, 1.1, 1.7], [15.4, 3.9, 1.0, 1.4]], hofreihen: [[6.5, 4.6, .9, 1.1]] },
  '08894075': { n: 'Damenstock', art: 'weiss', hof: 'gelb', reihen: [[1.5, 4.4, .8, 1], [6.2, 3.5, 1.05, 1.5], [10.2, 3.5, 1.05, 1.5], [14, 3.5, 1.05, 1.5]], hofreihen: [[10.4, 2.9, 1.2, 1.7], [14.2, 2.9, 1.2, 1.7]] },
  '08894076': { n: 'Torhaus', art: 'ziegel', hof: 'gelb', reihen: [[1.5, 4, .7, .9], [6.2, 3.8, .9, 1.2], [11.2, 3, 1.0, 1.4], [14.2, 3, 1.0, 1.4], [17.4, 3, .9, 1.2], [20.6, 3, .8, 1.0], [24, 3, .7, .8]], hofreihen: [[10.8, 2.7, 1.0, 1.4], [13.8, 2.7, 1.0, 1.4], [16.9, 2.7, 1.0, 1.2], [20.4, 2.9, .9, 1.0], [23.8, 2.9, .75, .9]] },
  '08894077': { n: 'Schlosspflegerhaus und Pfaffenstöckl', art: 'ziegel', hof: 'gelb', reihen: [[.8, 4.2, .7, .8], [5.2, 3.1, .9, 1.3], [8.9, 3.1, .9, 1.2]], hofreihen: [[6.4, 3.2, .95, 1.25], [9.4, 3.2, .9, 1.1]] },
  '08894074': { n: 'Wittelsbacher Turm', art: 'weiss', hof: 'weiss', reihen: [[1, 5, .6, .9], [6, 4.4, .8, 1.2], [11, 4.4, .8, 1.2], [16, 4.4, .8, 1.2], [21, 3.4, .8, 1.1]], hofreihen: [[7, 3.4, .8, 1.2], [11.5, 3.4, .8, 1.2], [16, 3.4, .8, 1.2]] },
  '_6473882': { n: 'Brunnenhaus', art: 'gelb', hof: 'gelb', reihen: [], hofreihen: [] },
  '_6473881': { n: 'Anbau am Turm', art: 'weiss', hof: 'weiss', reihen: [], hofreihen: [] },
  '05287472': { n: 'Ziehbrunnen', art: 'stein', reihen: [], weg: true },
  '_6473112': { n: 'Hofstall', art: 'weiss', reihen: [[1, 4.4, .8, .8], [5.4, 3.6, .95, 1.2], [9.2, 3.6, .95, 1.2], [13.2, 3.6, .8, 1]] },
  '_6473898': { n: 'Kellerei', art: 'ziegel', kalk: .35, reihen: [[9.6, 4.6, 1.0, 1.2], [16, 4.2, .8, 1]] },
  '_9022731': { n: 'Kellereianbau', art: 'ziegel', kalk: .5, reihen: [[6.6, 3.2, .9, 1.1]] },
  '_9022730': { n: 'Kellereianbau', art: 'ziegel', kalk: .5, reihen: [[6.6, 3.2, .9, 1.1]] },
  '_9022729': { n: 'Kellereianbau', art: 'ziegel', kalk: .5, reihen: [[8.6, 3.2, .9, 1.1]] },
  '_9022728': { n: 'Kellereianbau', art: 'ziegel', kalk: .5, reihen: [[10, 3.2, .9, 1.1]] },
  '05283444': { n: 'Schuppen', art: 'holz', reihen: [] },
  '_6473902': { n: 'Schuppen', art: 'holz', reihen: [] }, '_6473903': { n: 'Schuppen', art: 'holz', reihen: [] }, '_6473894': { n: 'Schuppen', art: 'ziegel', reihen: [] }, '_6473895': { n: 'Kaminhaus', art: 'ziegel', reihen: [] }, 'D2_32646': { n: 'Schuppen', art: 'ziegel', reihen: [] }, '_6473888': { n: 'Eiskeller', art: 'ziegel', reihen: [] },
  '_6473899': { n: 'Äußeres Torwarthaus', art: 'ziegel', reihen: [[10.6, 4.4, .7, 1.0], [16.5, 5.2, .6, .9], [20.6, 9, .6, .9]] },
  '_6473897': { n: 'Anbau am äußeren Tor', art: 'ziegel', reihen: [] }, '_6473904': { n: 'Schildmauer mit Wehrgang', art: 'ziegel', reihen: [] },
  '_6471048': { n: 'Hungerturm und Gerichtsdienerhaus', art: 'ziegel', reihen: [[2.4, 3.6, .75, 1.0], [5, 3.6, .75, .9], [10.6, 3.2, .6, .9]] },
  '_6471884': { n: 'Turm am Wehrgang', art: 'ziegel', kalk: .45, reihen: [[5.2, 3, .35, .9]] }, '_6473915': { n: 'Turm im Weinberg', art: 'ziegel', reihen: [[6.4, 3, .35, .9]] },
  '_6473114': { n: 'Inneres Torwarthaus', art: 'ziegel', reihen: [[-4.6, 3.6, .8, 1.0], [-.9, 3.6, .8, .9]] }, '_6473113': { n: 'Jägerhaus', art: 'ziegel', kalk: .5, reihen: [[-3.6, 3.2, .9, 1.1], [.2, 3.2, .8, 1]] },
  '_6473878': { n: 'Wasserturm', art: 'ziegel', reihen: [[1, 3, .5, .9], [6, 3, .5, .9]] }, '_6473879': { n: 'Wartturm', art: 'ziegel', reihen: [[-1, 3, .4, .8]] }, '_6473880': { n: 'Münzturm', art: 'ziegel', reihen: [[-2, 3, .4, .8]] },
  '_6473892': { n: 'Falkenturm', art: 'ziegel', reihen: [[4, 3, .5, .8], [10, 3, .5, .8]] }, '_6473906': { n: 'Waffenturm', art: 'ziegel', reihen: [[4, 3, .5, .8], [8, 3, .5, .8]] }, '_6473905': { n: 'Schwedentor', art: 'ziegel', reihen: [[7, 3, .5, .8]] }, '_6473900': { n: 'Turm an der Südostmauer', art: 'ziegel', reihen: [[17, 3, .4, .8]] },
  '_6471883': { n: 'Pulverturm', art: 'ziegel', reihen: [[-6, 3, .5, .8]] }, '08109686': { n: 'Mauerturm', art: 'ziegel', reihen: [] }, '05287460': { n: 'Pfeiler', art: 'ziegel', reihen: [] },
};
/* Mauern aus demselben Modell */
export const MAUERN = { '07865803': 'Ostmauer am Schwedentor', '07865804': 'Zwingermauer', '07866441': 'Südmauer der Vorburg', '07866644': 'Nordmauer', '07866645': 'Wehrgangmauer', '07866652': 'Mauer am Königsweg', '07866649': 'Mauer an der Auffahrt' };

/* Fest gebaute Mauern, die im Modell fehlen (Lage nach OpenStreetMap): Punkte, Dicke, Höhe über dem höheren Boden, Art. stuetz: Der Boden darf hier springen. */
export const EIGENE_MAUERN = [
  { n: 'Stützmauer an der Zufahrt', p: [[32.2, -143], [32.6, -143.8], [36.1, -144.3], [38.8, -144], [41.7, -143.2], [49.1, -138.9], [53.1, -137.6], [62, -133.6], [82.6, -125.7], [89.2, -122.5], [95, -119.6], [106.7, -112.3], [108.2, -111.6]], d: .7, h: .25, kalk: .5, stuetz: true },
  { n: 'Grabenmauer außen', p: [[-1.9, -74.5], [-.9, -73.95]], d: .55, h: .95, kalk: .1, stuetz: true }, // dazwischen führen zwei Wege in den Graben
  { n: 'Grabenmauer außen', p: [[1.5, -72.5], [10.3, -67]], d: .55, h: .95, kalk: .1, stuetz: true },
  { n: 'Grabenmauer außen', p: [[12.4, -65.65], [18.5, -61.7], [29.3, -49.4], [42.5, -34.6], [42.5, -33.6], [41.6, -32.6]], d: .55, h: .95, kalk: .1, stuetz: true },
  { n: 'Grabenmauer am Hofstall', p: [[44.6, -29.3], [45.9, -28.8], [50.9, -21.6]], d: .55, h: .95, kalk: .1, stuetz: true },
  { n: 'Mauer zum Burgacker', p: [[65.7, .7], [47.8, 25.9]], d: .6, h: 1.4, kalk: .3, stuetz: true },
  { n: 'Terrassenmauer', p: [[22, -122.9], [28.3, -115], [31.9, -110.9], [58.1, -81.8], [35.7, -54.3], [36.9, -49.7], [39.6, -46], [44.6, -42]], d: .45, h: .5, kalk: .1, stuetz: true },
  { n: 'Mauer am Weg', p: [[31.8, -141], [35.4, -133.2], [42, -124.6], [56, -104.2], [59.8, -98], [63.7, -93.9], [69.3, -88.6], [79.9, -74.3]], d: .4, h: .35, kalk: .1, stuetz: true },
  { n: 'Gartenmauer', p: [[80.4, -74.8], [86.6, -78.2], [94.1, -66.4], [95.7, -63.9]], d: .4, h: .6, kalk: .1, stuetz: true },
  { n: 'Mauer am Jägerhaus', p: [[-7.6, -78.2], [-11.8, -72.6]], d: .5, h: 1.6, kalk: .2, stuetz: true },
  { n: 'Mauer unter dem Turm', p: [[-29.3, -73], [-25.4, -72.4], [-17.8, -75.1], [-15.9, -73.9]], d: .5, h: .9, kalk: .2, stuetz: true },
  { n: 'Zwinger innen', p: [[-47.8, -10.3], [-44.5, -15.3]], d: .5, h: 1.0, kalk: .4, stuetz: true },
  { n: 'Zwinger innen', p: [[-41.4, -30], [-39.9, -31], [-34.9, -38.6], [-34.5, -41.3], [-32.7, -55.7], [-30.5, -56.2], [-28.7, -60.1], [-26.7, -63.5]], d: .5, h: 1.1, kalk: .4, stuetz: true },
  { n: 'Hofmauer im Südwesten', p: [[-30.4, -56.1], [-28.4, -55.3], [-28.4, -48], [-24.2, -44.9]], d: .6, h: 4.7, kalk: .97, stuetz: true, ziegel: true },
  { n: 'Quermauer am Bogen', p: [[53.1, -137.6], [50.6, -131.8]], d: .5, h: 1.6, kalk: .1, stuetz: true },
  { n: 'Quermauer am Bogen', p: [[49.1, -138.9], [47.7, -133.5]], d: .5, h: 1.6, kalk: .1, stuetz: true },
  { n: 'Quermauer am äußeren Tor', p: [[106, -106.2], [100.3, -98.5]], d: .5, h: 1.8, kalk: .1, stuetz: true },
  { n: 'Ostmauer, Lücke am Schwedentor', p: [[142, 22.8], [141.4, 26], [140.2, 30]], d: .5, h: 3.2, kalk: .1, stuetz: true },
  { n: 'Nordmauer am Dürnitz', p: [[17.6, 22.2], [19.6, 25.4], [22.8, 25.1]], d: .5, h: 2.6, kalk: .1, stuetz: true },
  { n: 'Mauer im Vorhof', p: [[117, -107.7], [118.6, -106.1], [120.3, -105], [122.2, -104.4], [128.6, -103.9]], d: .6, h: .5, kalk: .3, stuetz: true },
  { n: 'Mauer im Vorhof', p: [[134.4, -106.4], [138.2, -106.8], [141.3, -108.4], [140.1, -111.3]], d: .6, h: 2.2, kalk: .2, stuetz: true },
  { n: 'Mauer im Vorhof', p: [[135.9, -115.5], [137.5, -114.9]], d: .6, h: 2.4, kalk: .2, stuetz: true },
];

/* Tore und Durchfahrten: von a nach b, Breite, lichte Höhe bis zum Scheitel, Boden an beiden Enden (null: Gelände). gewoelbe: Tunnel zwischen den Wänden */
export const TORE = [
  { n: 'Äußeres Tor', a: [107.6, -116.27], b: [122.2, -108.52], breite: 3.3, hoch: 4.0, ya: 4.75, yb: 4.15, tunnel: [[109.6, -115.2], [119.45, -109.98]], art: 'ziegel' },
  { n: 'Tor am Hungerturm', a: [31.6, -145.6], b: [29.4, -141.9], breite: 3.0, hoch: 3.5, ya: 1.45, yb: 1.4, art: 'ziegel' },
  { n: 'Haupttor', a: [37.2, -27.0], b: [20.4, -15.75], breite: 3.3, hoch: 4.2, ya: 3.84, yb: 5.25, tunnel: [[34.5, -25.2], [22.45, -17.13]], art: 'putz' },
];
export const BRUECKE = { a: [44.6, -31.72], b: [34.1, -24.93], halb: 1.75, ya: 3.45, yb: 4.1, wand: .3 };
/* Bogen, der die Zufahrt überspannt */
export const BOGEN = { a: [51.1, -138.2], b: [54.4, -144.3], breite: 3.2 };

/* Überdachte Treppe in der Nordwestecke des Hofs. Lage und Bögen nach Fotos, Höhen nach den Lauben. ecke: wo Dürnitz und Fürstenbau zusammenstoßen; s läuft am Dürnitz entlang, q in den Hof.
   Zwei Läufe liegen übereinander: Lauf 1 vom Hof in die Ecke hinauf, dann durch die Laube nach vorn und über Lauf 2 weiter. lauf: [s unten, s oben, Stufen] */
export const HOFTREPPE = { ecke: [-18.96, -13.56], nord: [9.83, 3.14], west: [-12.86, -23.30], lang: 9.1, tief: 3.4, wand: .45, mitte: 1.45, y: [5.3, 10.05, 14.7], lauf1: [9.75, 1.5, 28], lauf2: [7.55, 1.5, 26], dach: [18.3, 14.6],
  boegen: [[2.9, 2.2, 12.2, 1], [6.0, 2.6, 10.6, 1], [2.9, 2.2, 16.55, 2], [5.85, 2.5, 14.75, 2]] }; // Bögen der Längswand: Mitte, Weite, Scheitel, Lauf dahinter

/* Arkaden im Innenhof: Hauswand, die der Punkt p berührt; y Fußboden, h Bogenhöhe, b Weite, n Anzahl, von/bis Abstand vom linken und rechten Wandende. Oder einzeln: boegen [Mitte, Weite], fenster daneben; raum: wie weit die Laube dahinter reicht */
export const ARKADEN = [
  { haus: '16394336', p: [-4.5, -5.2], y: 10.05, h: 3.35, b: 2.95, n: 8, von: 2.5, bis: .5, gel: true, tiefe: 2.6, raum: [-6.67, 26.0] }, { haus: '16394336', p: [-4.5, -5.2], y: 14.7, h: 3.05, b: 2.95, n: 8, von: 2.5, bis: .5, gel: true, tiefe: 2.6, raum: [-6.67, 26.0] },
  { haus: '16394336', p: [12.1, 4.6], y: 10.05, h: 3.35, b: 2.95, n: 1, von: .6, bis: .6, gel: true, tiefe: 2.6 }, { haus: '16394336', p: [12.1, 4.6], y: 14.7, h: 3.05, b: 2.95, n: 1, von: .6, bis: .6, gel: true, tiefe: 2.6 },
  { haus: '08894066', p: [-15, -19.9], y: 10.05, h: 3.2, boegen: [[3.05, 1.9], [5.35, 1.9], [7.3, .95]], fenster: [[1.1, .8, 1.05, 1.9]], gel: true, tiefe: 2.4, raum: [.3, 11.2] }, { haus: '08894066', p: [-15, -19.9], y: 14.7, h: 2.9, boegen: [[3.05, 1.9], [5.35, 1.9], [7.3, .95]], fenster: [[1.1, .8, 1.05, 1.5]], gel: true, tiefe: 2.4, raum: [.3, 11.2] },
  { haus: '08894075', p: [21.5, -.3], y: 5.3, h: 2.9, b: 2.9, n: 5, von: .5, bis: .5, tiefe: 2.6, raum: [.35, 18.15], stufe: .08 },
];

/* Bogengang zu ebener Erde an der Ostseite des Hofs: seine Wandlinie und die Mitten der Bögen */
export const OSTGANG = { a: [14.66, 5.69], b: [28.60, -6.48], y: 5.38, boegen: [2.25, 5.75, 9.25, 12.75, 16.25] };
/* Brunnenhaus: s läuft an der Hofseite entlang, q nach außen. Der Schacht war über 100 m tief; Tür, Haspel und Brunnenkranz sind angenommen, ein Foto davon gibt es nicht. */
export const BRUNNENHAUS = { haus: '_6473882', a: [-10.44, -53.94], b: [-13.60, -56.06], tief: 2.87, wand: .32, y: 5.3, kranz: [1.95, -1.72, .56, .82], tuer: { s: 1.25, b: 1.16, h: 2.16 } };

/* Durchgänge und Lüftungen in Hauswänden: Punkt auf der Wand, Unterkante, Weite, Höhe, Bogenstich, Tiefe der Laibung */
const auf = (a, b, s) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]; }, HT = HOFTREPPE;
export const DURCHGAENGE = [
  { haus: '16394336', an: auf(HT.ecke, HT.nord, 11.9), y: HT.y[0], b: 1.5, h: 2.3, stich: .55, tief: 1.2 }, // vom Hof in den Flur vor der Dürnitz
  ...[1, 2].flatMap(i => [{ haus: '16394336', an: auf(HT.ecke, HT.nord, .87), y: HT.y[i], b: 1.14, h: 2.55, stich: .5, tief: .55 }, { haus: '08894066', an: auf(HT.ecke, HT.west, 1.6), y: HT.y[i], b: 1.3, h: 2.6, stich: .55, tief: .55 }]),
  { haus: '16394336', an: auf(HT.ecke, HT.nord, 8.1), y: HT.y[1], b: .98, h: 2.45, stich: .45, tief: .55 },
  { haus: '_6473882', an: auf(BRUNNENHAUS.a, BRUNNENHAUS.b, BRUNNENHAUS.tuer.s), y: 5.3, b: BRUNNENHAUS.tuer.b, h: BRUNNENHAUS.tuer.h, stich: .3, tief: .32 }, { haus: '_6473882', an: auf(BRUNNENHAUS.a, BRUNNENHAUS.b, 2.75), y: 7.62, b: .55, h: .5, stich: 0, tief: .32, gitter: true },
];

/* Hölzerner Wehrgang an der Innenseite der Wehrgangmauer: Linie der inneren Mauerkante von Osten nach Westen und Höhe des Bohlenbodens dort. Die Mauer darüber baut bau.js selbst, mit Schießscharten.
   Der Aufgang ist angenommen: eine Treppe am äußeren Torwarthaus, eine vor dem Turm am westlichen Ende. treppeOst: Fuß, Kopf, Mitte quer, längs der Mauer; treppeWest: Fuß und Kopf auf der Karte */
export const WEHRGANG = { p: [[111.35, -119.12], [90.13, -129.27], [55.6, -142.09], [40.41, -151.66]], boden: [9.6, 9.75, 7.85, 7.3], hoch: 1.95, tief: 1.55, joch: 2.9, mauer: '07866645',
  treppeOst: { s: [3.4, 9.8], q: 2.22, halb: .55, y: 4.98, stufen: 23, podest: [9.8, 11.2] }, treppeWest: { a: [32.0, -151.22], b: [39.0, -151.22], halb: .55, y: 1.42, stufen: 29 } };

/* Boden auffüllen, wo das Höhenmodell zwischen engen Mauern absackt: fester Wert oder die Höhe an einem Punkt daneben */
export const AUFFUELLEN = [
  { n: 'Mauernische am Hungerturm', p: [[8.3, -148.9], [6.4, -149.1], [4.5, -150.45], [5.8, -151.6], [7.0, -150.45], [8.5, -151.2]], von: [9.6, -149.6] },
  { n: 'Winkel am Jägerhaus', p: [[-2.4, -84.8], [-.2, -83.0], [.9, -85.2], [.9, -88.2], [-.6, -87.0]], von: [1.4, -86] },
  { n: 'Lichtschacht im Hof', p: [[28.2, -6.7], [29.6, -6.9], [30.7, -7.6], [32.6, -5.0], [31.0, -3.8]], y: 5.3 },
  { n: 'Brunnenhaus', p: [[-10.2, -53.6], [-13.9, -56.0], [-11.9, -58.4], [-8.4, -56.2]], y: 5.3 },
];

/* Wege: Punkte, Breite, Belag (k Kies, p Pflaster, e festgetretene Erde) */
export const WEGE = [
  { b: 7.2, art: 'k', p: [[143.7, -117.3], [138.2, -113.7], [135.2, -112.4], [129.3, -109.6], [124.7, -108.1], [121.8, -108.7], [119.6, -109.9]] },
  { b: 6.6, art: 'k', p: [[110, -115], [102.5, -119], [91.6, -124.9], [77.9, -130.6], [66.4, -135.4], [54.4, -140.8], [49.3, -143.4], [42.9, -147], [40.4, -147.7], [37.8, -148], [34.5, -147.6], [33.1, -146.8]] },
  { b: 3.4, art: 'k', p: [[33.1, -146.8], [31.4, -145.3], [30.4, -143.6], [29, -140.8], [28.5, -138.5]] },
  { b: 3.6, art: 'k', p: [[28.5, -138.5], [29.7, -134.2], [31.3, -131.3], [43.3, -114.2], [59.5, -90.7], [61.9, -87.4], [63.5, -81.8], [64.3, -75.5]] },
  { b: 2.2, art: 'k', p: [[28.5, -138.5], [26.6, -134.1], [24.5, -129.8], [23.3, -126.2], [23.9, -123], [25.2, -120.9], [34.9, -109.3], [45.8, -97.3], [58.3, -83.8], [63.5, -81.8]] },
  { b: 2.0, art: 'k', p: [[21.3, -134], [19.9, -129.3], [20, -125.5], [21, -122.4], [23.6, -116.1], [25.7, -111.8], [25.9, -109.1], [21.8, -102.7], [13.3, -91.4], [2.4, -76.3]] },
  { b: 2.4, art: 'k', p: [[19.7, -113.8], [19.6, -111.2], [20, -100.5], [22.5, -87.7], [25.5, -73.2], [28.3, -58.3], [30, -53.7], [32.4, -49.6], [36, -44.9], [39.8, -42.9], [48.1, -38.8], [50.7, -36.3]] },
  { b: 1.6, art: 'e', p: [[2.4, -76.3], [12.7, -68.8], [8.4, -61.3], [8.1, -58.5], [9.3, -55.7], [24.6, -39.1], [28.6, -36.3], [32.5, -34.7], [36.7, -31.9], [38.8, -29.3], [39.6, -24.8], [43.3, -26.5], [44.3, -26.4], [49.7, -17.3], [60, -.2]] },
  { b: 3.2, art: 'k', p: [[61.9, -87.4], [64.9, -84.1], [75.8, -69.8], [82.6, -59.1], [86, -56.1], [91.1, -54.8]] },
  { b: 3, art: 'k', p: [[142.5, 43.4], [137.5, 42.2], [125.9, 39.6], [119.5, 34.5], [113.2, 20.5], [84.4, -11.2], [69, -31.9], [60.6, -46.3]] },
  { b: 1.8, art: 'e', p: [[-54.6, -13.8], [-43.7, -31.8], [-39.2, -40.5], [-36.6, -49.8], [-34.4, -59.2], [-32.5, -64.5], [-29.8, -68], [-25.1, -70.3], [-17.4, -73.3], [-11.9, -71.8], [-7.8, -69.5], [-4.4, -70.1], [-.5, -73.7], [2.4, -76.3]] },
];
export const PLAETZE = [ // Vielecke mit Belag; y: feste Höhe
  { n: 'Innenhof', art: 'k', y: 5.3, p: [[14.5, 6], [29.4, -7], [22.7, -17.3], [17.8, -24.6], [18.8, -25.5], [17.3, -27.8], [10, -35.5], [8, -35.4], [2.7, -41.1], [.4, -38.3], [-9.6, -47.3], [-4.2, -53.4], [-8.6, -56.3], [-10.3, -53.9], [-13.3, -56.1], [-11.9, -58], [-15.7, -60.5], [-18.7, -58.1], [-24.6, -63], [-25.9, -62.2], [-28.7, -60.1], [-30.1, -55.9], [-28.3, -55.9], [-28.4, -48], [-24.2, -44.9], [-23.7, -45.7], [-6.9, -34.3], [-6.3, -34.4], [-4.8, -33.4], [-4.4, -31.4], [-5.6, -30], [-7.4, -29.5], [-8.4, -30.2], [-10.6, -26.7], [-8.2, -25.2], [-10.3, -21.8], [-12.7, -23.3], [-17, -16.9], [-19.2, -13.8], [-3, -4.3], [10.1, 3.1]] },
  { n: 'Platz vor der Brücke', art: 'k', p: [[43.2, -32.6], [45, -29.6], [51.4, -27.5], [57, -31], [65.8, -37], [68.4, -44], [67, -74], [62.6, -76], [57, -66], [48, -53], [47.4, -42], [44, -36]] },
  { n: 'Hof hinter dem Hofstall', art: 'k', p: [[68, 3], [78, 9], [84, 4], [96, -10], [91, -16], [81, -8]] },
  { n: 'Burgacker', art: 'e', p: [[40, 4], [32, 20], [46, 25], [56, 11], [50, 3]] },
  { n: 'Vorhof', art: 'k', p: [[119, -107.4], [122, -105.2], [129, -104.6], [130.5, -107], [129, -114.6], [123.4, -115.4], [120.4, -111.6]] },
];
/* Wo man überhaupt hin darf. Innerhalb davon entscheiden Mauern, Häuser und steile Hänge. */
export const GRENZE = [[142.6, -117.6], [142, -106], [118, -94], [122, -78], [140, -48], [150, -10], [146, 28], [150, 70], [134, 80], [76, 56], [46, 28], [20, 29], [13, 24], [-34, 2], [-70, -4], [-72, -22], [-48, -52], [-34, -80], [-12, -90], [0, -110], [8, -124], [10, -142], [4, -150], [18, -160], [34, -154], [60, -145], [100, -125], [118, -121], [136, -121], [140, -118]];
export const RASEN = [ // Hier stehen laut Luftbild keine Bäume
  [[44, -44], [36, -58], [57, -82], [62, -78], [48, -55]], [[24, -118], [30, -112], [57, -83], [34, -55], [26, -75]], [[68, -36], [84, -10], [96, -22], [82, -50], [70, -56]], [[86, 0], [100, -12], [130, 18], [120, 26], [96, 14]], [[33, -143], [54, -136], [104, -112], [104, -104], [58, -130]],
  [[40, -154], [84, -138], [112, -121], [128, -124], [120, -136], [60, -158]],
];
const auf2 = (s, q) => { const a = HT.ecke, b = HT.nord, l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + u[0] * s + u[1] * q, a[1] + u[1] * s - u[0] * q]; };
export const LATERNEN = [ // x, y, Höhe über dem Boden, Stärke, Reichweite
  [109.0, -112.6, 3.0, 8, 10], [115, -112.2, 3.3, 5, 8], [120.9, -112.9, 2.9, 7, 10], [92.5, -121.6, 2.7, 7, 10], [70, -131.3, 2.7, 7, 10], [47.2, -140.7, 2.7, 7, 10], [32.9, -143.4, 2.8, 7, 10], [27.4, -142.0, 2.9, 7, 10],
  [43.3, -33.6, 2.6, 6.5, 9], [45.6, -28.2, 2.6, 6.5, 9], [36.5, -28.4, 3.0, 7, 10], [28.6, -21.2, 3.5, 5, 8], [21.6, -20.3, 3.2, 8, 11], [24.4, -13.6, 3.2, 7, 10], [12.2, 3.6, 3.1, 7, 10], [-7.6, -7.4, 3.1, 7, 10], [-5.2, -30.6, 3.1, 7, 10], [9.0, -36.8, 3.0, 7, 10], [-7.8, -46.6, 3.0, 7, 10], [62.6, -53, 2.7, 6.5, 9], [52.6, -22.4, 2.8, 6.5, 9],
  // hängend, mit der Höhe der Decke: im Treppenhaus des Hofs unten und oben, in der Dürnitzlaube, im Brunnenhaus
  [...auf2(8.05, 1.45), 3.65, 7, 9, 9.69], [...auf2(.8, 1.5), 11.55, 5, 8, 17.9], [...auf2(4.6, -1.75), 7.35, 5.5, 8, 13.7], [...auf2(4.6, -1.75), 11.7, 5.5, 8, 18.05], [-11.9, -55.95, 2.75, 5, 7, 9.5],
];
export const BRUNNEN = [-8.95, -45.9];
export const START = { x: 132.4, y: -111.2, blick: [118, -110.6] }, ZOMBIE = { x: 40, y: -118 };
