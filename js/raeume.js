// Die Räume der inneren Burg: Grundriss, Türen, Möbel, Lichter. Aus dieser einen Liste entstehen Böden und Hindernisse (boeden.js, welt.js), Mauern, Gewölbe und Einrichtung (innen.js) und das Licht.
// Der Grundriss folgt den Plänen der Burg: Flur (6), Georgskapelle (4), Dürnitz (5), Anrichte (7) und Hofküche zu ebener Erde, darüber Rittersaal (25), Weißer Saal, Flez (26), Söllerstube (27), Vorraum (28) und Söller (29).
// Im Westen hängen die Räume des Fürstenbaus und der Italienische Anbau mit der Narrentreppe an der inneren Treppe. Den Anbau gibt es erst seit 1575 bis 1579, hundert Jahre nach der Hochzeit; im Spiel steht er schon.
// Angenommen sind die innere Treppe, die Speisekammer, alle Raumhöhen und die Einrichtung. Kein DOM.
import * as P from './plan.js';
import { linie, zur } from './ebene.js'; import { misch } from './zufall.js';

export const NORD = linie(P.HOFTREPPE.ecke, P.HOFTREPPE.nord), OST = linie(P.OSTGANG.a, P.OSTGANG.b);
const EG = P.HOFTREPPE.y[0], ZW = P.HOFTREPPE.y[1], OG = P.HOFTREPPE.y[2];

/* l: Maßlinie, s und q: von bis, y: Fußboden, h: Höhe der Decke im Scheitel.
   decke: tonne (Kämpferhöhe k, läuft in s), kreuz (n Joche in s, m in q, Kämpfer k, rippen), balken (Abstand), kassetten; boden: platten, ziegel, sechseck, dielen; art: wie der Schritt klingt; hall: wie sehr es hallt */
export const RAEUME = Object.entries({
  flur: { l: NORD, s: [-4.7, 27], q: [-3.9, -1.2], y: EG, h: 3.55, decke: { art: 'tonne', k: 2.35 }, boden: 'platten', hall: .75 },
  kapelle: { l: NORD, s: [-5.2, 8], q: [-15.5, -5.1], y: EG, h: 8.5, decke: { art: 'kreuz', n: 3, m: 1, k: 4.6, rippen: true }, boden: 'platten', hall: 1 },
  duernitz: { l: NORD, s: [8.9, 32], q: [-15.5, -5.1], y: EG, h: 4.15, decke: { art: 'kreuz', n: 4, m: 2, k: 1.75 }, boden: 'platten', hall: .8 },
  anrichte: { l: NORD, s: [32.9, 43.2], q: [-15.5, -5.1], y: EG, h: 4.0, decke: { art: 'kreuz', n: 2, m: 2, k: 1.75 }, boden: 'ziegel', hall: .6 },
  speise: { l: OST, s: [-4.2, 1], q: [-13.6, -8.9], y: EG, h: 3.4, decke: { art: 'tonne', k: 1.8 }, boden: 'ziegel', hall: .5 },
  kueche: { l: OST, s: [1.8, 12], q: [-14.1, -3.7], y: EG, h: 4.1, decke: { art: 'kreuz', n: 2, m: 2, k: 1.8 }, boden: 'ziegel', hall: .55 },
  treppe: { l: NORD, s: [-10.2, -6.2], q: [-10.9, -1.3], y: EG, h: 13.1, decke: { art: 'balken', ab: .8 }, boden: 'platten', hall: .9, eigen: true },
  rittersaal: { l: NORD, s: [-5.2, 8.2], q: [-15.6, -3.4], y: OG, h: 4.15, decke: { art: 'balken', ab: .95, unterzug: -9.5 }, boden: 'dielen', hall: .5, art: 'holz' },
  weisser: { l: NORD, s: [9, 31], q: [-15.6, -3.4], y: OG, h: 4.45, decke: { art: 'kassetten', n: 14, m: 8 }, boden: 'dielen', hall: .6, art: 'holz' },
  flez: { l: NORD, s: [31.9, 35.6], q: [-15.6, -3.4], y: OG, h: 3.5, decke: { art: 'balken', ab: .85 }, boden: 'platten', hall: .5 },
  stube: { l: NORD, s: [36.5, 43.3], q: [-15.4, -9.7], y: OG, h: 3.0, decke: { art: 'balken', ab: .75 }, boden: 'dielen', hall: .2, art: 'holz', holz: 1.35 },
  vorraum: { l: NORD, s: [36.5, 43.3], q: [-8.8, -3.4], y: OG, h: 3.1, decke: { art: 'balken', ab: .85 }, boden: 'dielen', hall: .3, art: 'holz' },
  hofstube: { l: NORD, s: [-21.1, -11.1], q: [-10.8, 1.9], y: EG, h: 4.1, decke: { art: 'kreuz', n: 2, m: 2, k: 1.75 }, boden: 'platten', hall: .7, zone: 'west' },
  kanzlei: { l: NORD, s: [-21.1, -11.1], q: [-10.8, 1.9], y: ZW, h: 4.0, decke: { art: 'balken', ab: .95, unterzug: -4.45 }, boden: 'dielen', hall: .4, art: 'holz', zone: 'west' },
  zimmer: { l: NORD, s: [-21.1, -11.1], q: [-10.8, 1.9], y: OG, h: 3.6, decke: { art: 'kassetten', n: 9, m: 11 }, boden: 'dielen', hall: .35, art: 'holz', zone: 'west' },
  gewoelbe: { l: NORD, s: [-26.4, -22.9], q: [-10.4, -2.6], y: EG, h: 3.5, decke: { art: 'tonne', k: 2.35, gemalt: true }, boden: 'ziegel', hall: .5, zone: 'west' },
  schreibkabinett: { l: NORD, s: [-26.4, -22.9], q: [-10.4, -2.6], y: ZW, h: 3.6, decke: { art: 'tonne', k: 2.35, gemalt: true }, boden: 'sechseck', hall: .35, zone: 'west' },
  kabinett: { l: NORD, s: [-26.4, -22.9], q: [-10.4, -2.6], y: OG, h: 3.6, decke: { art: 'tonne', k: 2.35, gemalt: true }, boden: 'sechseck', hall: .35, zone: 'west' },
  narren: { l: NORD, s: [-26.4, -22.9], q: [-2.1, 1.5], y: EG, h: OG + 2.95 - EG, decke: { art: 'gemalt' }, boden: 'ziegel', hall: .8, eigen: true, zone: 'narren' },
  soeller: { l: OST, s: [-8.5, 2.4], q: [-13.7, -8.9], y: OG, h: 3.2, decke: { art: 'kassetten', n: 9, m: 4, dunkel: true }, boden: 'sechseck', hall: .3 },
}).map(([n, r], i) => ({ n, i, art: 'stein', ...r }));
export const RAUM = Object.fromEntries(RAEUME.map(r => [r.n, r]));

/* Wand eines Raums: ihre Linie läuft so, dass der Raum rechts liegt. pos (ein s oder q des Raums) wird zu Metern auf der Wand */
export const wand = (r, seite) => { const [a, b] = r.s, [c, d] = r.q, p = r.l.p, [A, B] = { q0: [p(a, c), p(b, c)], q1: [p(b, d), p(a, d)], s0: [p(a, d), p(a, c)], s1: [p(b, c), p(b, d)] }[seite]; return { l: linie(A, B), t: pos => ({ q0: pos - a, q1: b - pos, s0: d - pos, s1: pos - c })[seite] }; };

/* Türen: von [Raum, Wand, Stelle] nach [Raum, Wand, Stelle], Breite, Höhe, Bogenstich. nach 'hof': die Öffnung in der Hauswand steht unter DURCHGAENGE; nach 'laube': in der Rückwand der Laube */
const tuer = (n, von, nach, b, h, stich, o = {}) => ({ n, von, nach, b, h, stich, ...o });
export const TUEREN = [
  tuer('Hoftür', ['flur', 'q1', 11.9], ['hof'], 1.5, 2.3, .55, { tief: 1.2, blatt: [-1, 'flur'] }),
  tuer('Flur zur Treppe', ['flur', 's0', -2.55], ['treppe', 's1', -2.55], 1.3, 2.25, .5),
  tuer('Flur zur Kapelle', ['flur', 'q0', -3], ['kapelle', 'q1', -3], 1.35, 2.25, .6, { stein: true }),
  tuer('Flur zur Dürnitz', ['flur', 'q0', 12.2], ['duernitz', 'q1', 12.2], 1.7, 2.28, .6, { stein: true, blatt: [1, 'duernitz'] }),
  tuer('Flur zur Dürnitz, oben', ['flur', 'q0', 24.8], ['duernitz', 'q1', 24.8], 1.2, 2.2, .5),
  tuer('Dürnitz zur Anrichte', ['duernitz', 's1', -6.3], ['anrichte', 's0', -6.3], 1.3, 2.2, .5),
  tuer('Anrichte zur Speisekammer', ['anrichte', 's1', -6.1], ['speise', 'q1', -3.1], 1.15, 2.1, .45),
  tuer('Speisekammer zur Küche', ['speise', 's1', -11.4], ['kueche', 's0', -11.4], 1.15, 2.1, .45),
  tuer('Küche zum Bogengang', ['kueche', 'q1', 5.75], ['laube', OST, -2.6], 1.35, 2.2, .5, { y: EG + .08, blatt: [1, 'kueche'] }),
  tuer('Treppe zum Rittersaal', ['treppe', 's1', -4.35], ['rittersaal', 's0', -4.35], 1.2, 2.3, .4, { y: OG }),
  tuer('Treppe zur Hofstube', ['treppe', 's0', -3.25], ['hofstube', 's1', -3.25], 1.3, 2.25, .5),
  tuer('Treppe zur Kanzlei', ['treppe', 's0', -3.25], ['kanzlei', 's1', -3.25], 1.3, 2.25, .5, { y: ZW }),
  tuer('Treppe zum Zimmer', ['treppe', 's0', -3.25], ['zimmer', 's1', -3.25], 1.3, 2.25, .5, { y: OG }),
  tuer('Hofstube zum Gewölbe', ['hofstube', 's0', -3.35], ['gewoelbe', 's1', -3.35], 1.1, 2.1, .4),
  tuer('Kanzlei zum Schreibkabinett', ['kanzlei', 's0', -3.35], ['schreibkabinett', 's1', -3.35], 1.1, 2.1, .4),
  tuer('Zimmer zum Kabinett', ['zimmer', 's0', -3.35], ['kabinett', 's1', -3.35], 1.1, 2.1, .4),
  tuer('Gewölbe zur Narrentreppe', ['gewoelbe', 'q1', -23.53], ['narren', 'q0', -23.53], .95, 1.92, .32),
  tuer('Schreibkabinett zur Narrentreppe', ['schreibkabinett', 'q1', -23.53], ['narren', 'q0', -23.53], .95, 1.92, .32, { y: ZW }),
  tuer('Kabinett zur Narrentreppe', ['kabinett', 'q1', -23.53], ['narren', 'q0', -23.53], .95, 1.92, .32, { y: OG }),
  tuer('Rittersaal zur Laube', ['rittersaal', 'q1', 5.2], ['laube', NORD, -2.6], 1.1, 2.2, .35, { riegel: true }),
  tuer('Rittersaal zum Weißen Saal', ['rittersaal', 's1', -9.5], ['weisser', 's0', -9.5], 1.9, 2.75, .7, { stein: true, blatt: [1, 'weisser'] }),
  tuer('Weißer Saal zum Flez', ['weisser', 's1', -6.2], ['flez', 's0', -6.2], 1.4, 2.4, .5, { stein: true }),
  tuer('Flez zum Vorraum', ['flez', 's1', -5.6], ['vorraum', 's0', -5.6], 1.1, 2.15, .3),
  tuer('Flez zur Stube', ['flez', 's1', -12.6], ['stube', 's0', -12.6], 1.05, 2.05, .25),
  tuer('Stube zum Vorraum', ['stube', 'q1', 41.9], ['vorraum', 'q0', 41.9], 1.0, 2.05, .25),
  tuer('Vorraum zum Söller', ['vorraum', 's1', -5.9], ['soeller', 'q1', -3.1], 1.1, 2.1, .5),
].map(t => { const r = RAUM[t.von[0]], a = wand(r, t.von[1]), ta = a.t(t.von[2]), [n, x, y] = t.nach; t.y ??= r.y; t.a = a.l.p(ta); t.na = a.l.n;
  if (RAUM[n]) { const b = wand(RAUM[n], x); t.e = b.l.p(b.t(y)); t.ne = b.l.n; } else { const g = zur(...t.a, n === 'hof' ? NORD : x), l = n === 'hof' ? NORD : x; t.e = l.p(g.s, n === 'hof' ? 0 : y); t.ne = l.n; } return t; }); // a, e: Mitte der Öffnung auf beiden Seiten; na, ne: Richtung in den Raum dort

/* Bögen des Söllers: Stelle an der Innenwand, Mitte außen auf der Hauswand (Karte), Weite, Höhe über der Brüstung */
const B0 = OG + .95; export const SOELLER = [['s0', -10.15, OST.p(-9.43, -10.15), 1.56, 1.72], ['s0', -12.25, OST.p(-9.13, -12.25), 1.56, 1.72], ['q0', -5.75, OST.p(-5.75, -14.58), 1.9, 1.8], ['q0', -2.05, OST.p(-2.05, -15.3), 1.9, 1.8], ['q0', 1.15, OST.p(1.15, -15.22), 1.7, 1.75]].map(([seite, pos, an, b, h]) => ({ seite, pos, an, b, h, y: B0, stich: b / 2 }));

/* Die innere Treppe: je Geschoss zwei Läufe um eine Zunge, Podest an der Außenseite. laeufe: [Mitte s, von q, nach q, von y, nach y, Stufen] */
export const TREPPE = (() => { const r = RAUM.treppe, a = -7.12, b = -9.28, u = -5.2, o = -9.4, h1 = (EG + ZW) / 2, h2 = (ZW + OG) / 2; return { r, halb: .82, zunge: [-8.4, -8.0], u, o, podest: [r.q[0], o], flur: [u, r.q[1]], hoehen: [EG, ZW, OG], laeufe: [[a, u, o, EG, h1, 14], [b, o, u, h1, ZW, 14], [a, u, o, ZW, h2, 14], [b, o, u, h2, OG, 14]] }; })();

/* Die Narrentreppe: in jedem Geschoss zwei Umläufe um ein offenes Auge, je Umlauf vier Podeste in den Ecken und vier Läufe mit vier Stufen. Podest j liegt in Höhe y(j), 0, 8 und 16 sind die Geschosse; Lauf j führt von Podest j nach j + 1.
   w: Breite; auge: die Öffnung in der Mitte (s, q); dick: Stärke der Brüstungen, sie stehen im Auge */
export const NARREN = (() => { const r = RAUM.narren, w = 1.25, auge = { s: [r.s[0] + w, r.s[1] - w], q: [r.q[0] + w, r.q[1] - w] }, y = j => j <= 8 ? misch(EG, ZW, j / 8) : misch(ZW, OG, (j - 8) / 8), S = [r.s[0] + w / 2, r.s[1] - w / 2], Q = [r.q[0] + w / 2, r.q[1] - w / 2], ecken = [[S[1], Q[0]], [S[0], Q[0]], [S[0], Q[1]], [S[1], Q[1]]];
  /* Läufe: wo die erste Stufe beginnt und wo der Boden des nächsten Podests */
  const laeufe = Array.from({ length: 16 }, (_, j) => { const a = ecken[j % 4], b = ecken[(j + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { j, u, L: l - w, a: [a[0] + u[0] * w / 2, a[1] + u[1] * w / 2], ya: y(j), yb: y(j + 1) }; }); return { r, w, auge, y, ecken, laeufe, n: 16, st: 4, dick: .14, bruest: .85, oben: r.y + r.h }; })();

/* ---- Möbel ---- */
// Jedes steht als Kasten in seinem Raum: art, s, q (von bis), Höhe; rund: Mitte und Halbmesser. Dieselben Maße gelten für Bild und Hindernis. frei: kein Hindernis
export const MOEBEL = []; const stell = (raum, art, s, q, h, o = {}) => MOEBEL.push({ raum, r: RAUM[raum], art, s, q, h, y: RAUM[raum].y + (o.auf || 0), ...o }), rund = (raum, art, s, q, r, h, o = {}) => stell(raum, art, [s - r, s + r], [q - r, q + r], h, { rund: [s, q, r], ...o });
{ // Pfeiler der Gewölbe
  for (const r of RAEUME) if (r.decke.art === 'kreuz' && r.decke.m > 1) for (let i = 1; i < r.decke.n; i++) rund(r.n, 'pfeiler', r.s[0] + (r.s[1] - r.s[0]) * i / r.decke.n, (r.q[0] + r.q[1]) / 2, .38, r.decke.k);
  // Dürnitz: gedeckt für Hunderte. Zwei Reihen Tafeln, an der Stirn die Tafel des Herzogs mit drei Stühlen
  for (const q of [-12.95, -7.65]) for (const [a, b] of [[10.5, 15.9], [17.1, 22.5], [23.5, 27.3]]) { stell('duernitz', 'tafel', [a, b], [q - .42, q + .42], .76); for (const v of [-1, 1]) stell('duernitz', 'bank', [a + .1, b - .1], [q + v * .74 - .15, q + v * .74 + .15], .45); }
  stell('duernitz', 'hochtafel', [29.35, 30.25], [-13.5, -8.0], .80); for (const [i, q] of [-12.2, -10.75, -9.3].entries()) stell('duernitz', 'stuhl', [30.55, 31.10], [q - .31, q + .31], 1.35, { blick: 's0', schwarz: i === 0 });
  // Flur
  stell('flur', 'truhe', [-.6, .7], [-1.75, -1.24], .62); stell('flur', 'bank', [15.2, 17.4], [-1.62, -1.26], .45); stell('flur', 'karren', [19.9, 21.8], [-3.6, -2.55], .95); rund('flur', 'fass', 6.1, -3.42, .33, .95); rund('flur', 'fass', 6.85, -3.5, .30, .85); stell('flur', 'pult', [14.05, 14.6], [-3.88, -3.40], 1.25);
  // Kapelle: Bänke, Altar, Weihwasserstein
  for (const s of [-1.0, .25, 1.5, 2.75, 4.0]) for (const [a, b] of [[-14.6, -11.25], [-9.35, -6.0]]) stell('kapelle', 'kirchenbank', [s - .20, s + .20], [a, b], .92); stell('kapelle', 'altar', [6.85, 7.75], [-11.6, -9.0], 1.02); rund('kapelle', 'weihwasser', -4.15, -5.75, .27, .98); for (const q of [-12.6, -8.0]) rund('kapelle', 'standleuchter', 6.7, q, .16, 1.5); for (const q of [-13.0, -7.6]) rund('kapelle', 'saeule', -2.12, q, .22, 3.3);
  // Anrichte
  stell('anrichte', 'kredenz', [34, 37.2], [-15.45, -14.85], 1.9); stell('anrichte', 'kredenz', [39.2, 42.2], [-15.45, -14.85], 1.9); stell('anrichte', 'tisch', [34.6, 37.2], [-9.3, -8.2], .82, { mit: 'geschirr' }); stell('anrichte', 'tisch', [39.4, 42.0], [-12.6, -11.5], .82, { mit: 'speisen' }); for (const [s, q, r] of [[33.4, -12.9, .36], [33.45, -13.75, .38], [42.7, -9.2, .36], [42.75, -10.05, .33]]) rund('anrichte', 'fass', s, q, r, r * 2.7);
  // Speisekammer
  stell('speise', 'regal', [-3.9, -.6], [-13.56, -13.08], 2.0); stell('speise', 'regal', [-1.2, .8], [-9.38, -8.94], 1.8); for (const [s, q, r] of [[-3.75, -11.9, .38], [-3.8, -11.0, .36], [-3.0, -11.5, .33]]) rund('speise', 'fass', s, q, r, r * 2.7); stell('speise', 'saecke', [-.6, .7], [-13.4, -12.5], .7);
  // Küche: offener Herd unter dem Rauchfang, Hackstock, zwei Arbeitstische
  stell('kueche', 'herd', [10.55, 12], [-11.6, -6.6], .52); stell('kueche', 'tisch', [2.9, 5.7], [-13.0, -11.9], .82, { mit: 'braten' }); stell('kueche', 'tisch', [7.6, 9.6], [-5.8, -4.7], .82, { mit: 'speisen' }); rund('kueche', 'hackstock', 8.6, -11.9, .34, .74); rund('kueche', 'bottich', 2.5, -7.4, .46, .72); rund('kueche', 'fass', 2.4, -6.2, .36, .97); stell('kueche', 'kredenz', [6.2, 9.4], [-14.08, -13.55], 1.8); stell('kueche', 'scheite', [10.9, 11.9], [-5.9, -4.2], 1.0);
  // Rittersaal
  for (const s of [-1.6, 4.6]) stell('rittersaal', 'pfosten', [s - .17, s + .17], [-9.67, -9.33], 3.6); stell('rittersaal', 'tafel', [-.6, 3.6], [-13.0, -12.1], .78, { leer: true }); for (const s of [.1, 1.5, 2.9]) { stell('rittersaal', 'stuhl', [s - .29, s + .29], [-13.75, -13.2], 1.25, { blick: 'q1' }); } stell('rittersaal', 'stuhl', [4.35, 4.93], [-12.3, -11.72], 1.25, { blick: 's0', um: true }); stell('rittersaal', 'truhe', [-5.1, -4.5], [-10.4, -8.9], .66); stell('rittersaal', 'ofen', [-5.1, -3.7], [-15.5, -14.1], 2.6); for (const q of [-13.4, -5.6]) stell('rittersaal', 'bildnis', [8.12, 8.2], [q - .5, q + .5], 1.4, { auf: 1.35, frei: true, wen: q < -9 ? 0 : 1 });
  // Wandteppiche: an [Wand, Stelle], unten [Höhe über dem Boden], gross; wappen 0 Bayern, 1 Polen
  for (const [raum, an, t, unten, gross, wappen] of [['rittersaal', 'q1', -2.75, 1.0, 1, 0], ['rittersaal', 'q1', -.2, 1.0, 1, 1], ['rittersaal', 'q1', 2.35, 1.0, 1, 0], ['weisser', 's1', -9.3, 1.15, 1, 1], ['weisser', 's1', -12.4, 1.15, 1, 0], ['vorraum', 'q1', 41.4, .72, .84, 1], ['vorraum', 'q0', 39.6, .72, .84, 0], ['zimmer', 'q1', -14.6, .95, .95, 0], ['zimmer', 's0', -6.4, .95, .95, 1], ['zimmer', 's1', -6.0, .95, .95, 0], ['hofstube', 's1', -6.4, 1.0, .9, 0], ['kanzlei', 's1', -7.6, 1.1, .95, 1]]) { const r = RAUM[raum], w = r[an[0]][+an[1]]; stell(raum, 'behang', an[0] === 'q' ? [t - .9, t + .9] : [w - .05, w + .05], an[0] === 'q' ? [w - .05, w + .05] : [t - .9, t + .9], 2.4, { frei: true, an, t, unten, gross, wappen }); }
  // Weißer Saal: fast leer, Bänke an den Wänden, Truhen, zwei Standleuchter
  for (const [a, b] of [[10.4, 13.0], [16.6, 19.2], [25.0, 27.6]]) stell('weisser', 'bank', [a, b], [-15.5, -15.16], .45); for (const [a, b] of [[10.4, 13.0], [15.4, 18.0], [20.4, 23.0]]) stell('weisser', 'bank', [a, b], [-3.84, -3.5], .45); stell('weisser', 'truhe', [21.4, 23.0], [-15.52, -14.94], .64); stell('weisser', 'truhe', [25.2, 26.8], [-4.06, -3.48], .64); for (const [s, q] of [[27.5, -13.2], [27.5, -11.2]]) rund('weisser', 'standleuchter', s, q, .16, 1.55);
  // Fürstenbau und Anbau: unten die Hofstube der Dienerschaft, darüber die Kanzlei, oben das Zimmer des Herzogs; am Weg zur Narrentreppe je ein Kabinett
  for (const [a, b, q] of [[-20.0, -17.2, -7.98], [-20.0, -17.2, -5.4], [-15.2, -12.4, -8.6]]) { stell('hofstube', 'tafel', [a, b], [q - .42, q + .42], .76, q === -7.98 ? {} : { leer: true }); for (const v of [-1, 1]) stell('hofstube', 'bank', [a + .1, b - .1], [q + v * .74 - .15, q + v * .74 + .15], .45); } stell('hofstube', 'tisch', [-15.2, -12.8], [-.4, .7], .82, { mit: 'geschirr' }); stell('hofstube', 'ofen', [-21.0, -19.6], [.4, 1.8], 2.6); stell('hofstube', 'kredenz', [-17.4, -14.4], [1.3, 1.85], 1.9); for (const [s, q, r] of [[-11.6, -10.2, .38], [-11.65, -9.35, .36], [-12.45, -10.3, .33]]) rund('hofstube', 'fass', s, q, r, r * 2.7); stell('hofstube', 'scheite', [-21.0, -20.1], [-10.7, -9.4], .9);
  stell('kanzlei', 'pult', [-19.4, -18.85], [-9.9, -9.4], 1.25); stell('kanzlei', 'pult', [-16.3, -15.75], [-9.9, -9.4], 1.25); stell('kanzlei', 'pult', [-13.2, -12.65], [-9.9, -9.4], 1.25); stell('kanzlei', 'regal', [-19.6, -16.6], [1.36, 1.84], 2.0, { mit: 'buecher' }); stell('kanzlei', 'regal', [-15.6, -12.6], [1.36, 1.84], 2.0, { mit: 'buecher' }); stell('kanzlei', 'tisch', [-17.6, -15.0], [-3.4, -2.2], .76, { mit: 'wein' }); stell('kanzlei', 'stuhl', [-16.6, -16.05], [-1.9, -1.35], 1.2, { blick: 'q0' }); stell('kanzlei', 'truhe', [-21.0, -20.4], [-8.6, -7.0], .64, { laengs: true }); stell('kanzlei', 'truhe', [-21.0, -20.4], [-.9, .7], .64, { laengs: true }); for (const s of [-18.3, -13.9]) stell('kanzlei', 'pfosten', [s - .17, s + .17], [-4.62, -4.28], 3.4);
  stell('zimmer', 'bett', [-20.95, -18.6], [-10.6, -8.5], 2.4); stell('zimmer', 'ofen', [-12.6, -11.2], [.3, 1.7], 2.5); stell('zimmer', 'truhe', [-17.6, -16.0], [1.25, 1.84], .64); stell('zimmer', 'tisch', [-16.6, -14.4], [-5.6, -4.6], .76, { mit: 'wein' }); stell('zimmer', 'stuhl', [-15.8, -15.25], [-6.45, -5.9], 1.25, { blick: 'q1' }); stell('zimmer', 'stuhl', [-14.0, -13.45], [-5.4, -4.85], 1.25, { blick: 's0' }); stell('zimmer', 'truhe', [-11.75, -11.15], [-9.4, -7.8], .64, { laengs: true });
  stell('gewoelbe', 'regal', [-26.2, -23.6], [-10.36, -9.9], 2.0); for (const [s, q, r] of [[-25.95, -7.0, .38], [-25.98, -6.15, .36]]) rund('gewoelbe', 'fass', s, q, r, r * 2.7); stell('gewoelbe', 'saecke', [-23.9, -22.98], [-8.6, -7.4], .7); stell('gewoelbe', 'truhe', [-26.32, -25.7], [-4.9, -3.4], .62, { laengs: true });
  stell('schreibkabinett', 'pult', [-26.2, -25.65], [-5.9, -5.35], 1.25); stell('schreibkabinett', 'regal', [-26.2, -23.4], [-10.36, -9.9], 2.0, { mit: 'buecher' }); stell('schreibkabinett', 'stuhl', [-23.6, -23.05], [-7.6, -7.05], 1.2, { blick: 's0' }); stell('schreibkabinett', 'truhe', [-23.55, -22.96], [-9.7, -8.2], .62, { laengs: true });
  stell('kabinett', 'tisch', [-25.6, -24.2], [-8.0, -7.2], .76, { mit: 'wein' }); stell('kabinett', 'stuhl', [-25.2, -24.65], [-8.85, -8.3], 1.25, { blick: 'q1' }); stell('kabinett', 'kredenz', [-26.2, -23.4], [-10.36, -9.85], 1.9); rund('kabinett', 'standleuchter', -25.9, -4.0, .16, 1.55);
  // Flez, Vorraum, Stube, Söller
  stell('flez', 'kredenz', [31.95, 32.5], [-14.8, -12.2], 1.9, { laengs: true }); stell('flez', 'truhe', [32.6, 34.2], [-3.95, -3.43], .62); stell('vorraum', 'truhe', [37.4, 39.0], [-3.95, -3.43], .62); stell('vorraum', 'staender', [36.7, 37.3], [-8.5, -7.3], 1.7); stell('vorraum', 'stuhl', [42.55, 43.1], [-8.6, -8.05], 1.2, { blick: 's0' });
  stell('stube', 'bett', [40.9, 43.25], [-15.3, -13.2], 2.35); stell('stube', 'ofen', [36.6, 37.9], [-11.0, -9.8], 2.35); stell('stube', 'tisch', [38.9, 40.1], [-15.0, -14.3], .76, { mit: 'krank' }); stell('stube', 'stuhl', [39.9, 40.45], [-13.3, -12.75], 1.2, { blick: 's1' });
  stell('soeller', 'tisch', [-6.6, -5.2], [-12.4, -11.6], .76, { mit: 'wein' }); stell('soeller', 'stuhl', [-6.2, -5.65], [-11.35, -10.8], 1.2, { blick: 'q0' }); stell('soeller', 'tragsessel', [.56, 1.24], [-11.75, -11.05], 1.32, { blick: 's0' });
}

/* ---- Lichter ---- [Raum, s, q, Höhe, Stärke, Reichweite, Art] Art: leuchter (Rad an der Kette), kerzen, arm (Kerze in einer Ecke), wand (Laterne; dazu die Wand), herd */
export const LICHTER = [
  ['flur', -1.4, -1.62, 2.05, 3.2, 7.5, 'wand', 'q1'], ['flur', 9.4, -3.48, 2.05, 4, 8.5, 'wand', 'q0'], ['flur', 18.6, -1.62, 2.05, 2.6, 7, 'wand', 'q1'], ['flur', 26.2, -3.48, 2.05, 3.2, 7.5, 'wand', 'q0'],
  ['duernitz', 11.79, -12.9, 2.45, 7.5, 10, 'leuchter'], ['duernitz', 17.56, -7.7, 2.45, 7, 10, 'leuchter'], ['duernitz', 23.34, -12.9, 2.45, 6.5, 10, 'leuchter'], ['duernitz', 29.8, -10.2, 1.25, 7, 9, 'kerzen'], ['duernitz', 25.6, -7.65, 1.12, 4, 7, 'kerzen'],
  ['kapelle', 7.25, -10.3, 1.62, 10, 12, 'kerzen'], ['kapelle', .7, -10.3, 3.5, 6, 11, 'leuchter'], ['kapelle', -4.7, -11.5, 1.9, 2.4, 6, 'wand', 's0'],
  ['anrichte', 36.0, -8.6, 2.0, 4.5, 9, 'laterne'], ['anrichte', 40.6, -12.0, 1.12, 4.5, 7, 'kerzen'], ['speise', -1.6, -11.3, 2.05, 4.5, 7, 'laterne'],
  ['kueche', 11.45, -9.1, .98, 14, 13, 'herd'], ['kueche', 4.2, -12.4, 1.12, 5, 8, 'kerzen'], ['kueche', 9.0, -5.2, 1.12, 4, 7, 'kerzen'],
  ['treppe', -8.2, -1.75, 2.3, 5.5, 9, 'wand', 'q1'], ['treppe', -8.2, -10.45, 4.75, 6.5, 9, 'wand', 'q0'], ['treppe', -8.2, -1.75, 7.0, 6, 9, 'wand', 'q1'], ['treppe', -8.2, -10.45, 9.4, 6, 9, 'wand', 'q0'], ['treppe', -8.2, -1.75, 11.7, 6, 9, 'wand', 'q1'],
  ['rittersaal', 1.5, -12.5, 2.6, 11, 11, 'leuchter'], ['rittersaal', 1.5, -6.4, 2.6, 9, 10, 'leuchter'], ['rittersaal', 7.7, -7.2, 1.9, 4.5, 7, 'wand', 's1'],
  ['weisser', 13.0, -9.6, 2.9, 12, 12, 'leuchter'], ['weisser', 20.0, -9.0, 2.9, 11, 12, 'leuchter'], ['weisser', 27.5, -13.2, 1.82, 8, 10, 'kerzen'],
  ['hofstube', -18.6, -7.98, 1.12, 5, 8, 'kerzen'], ['hofstube', -13.6, -7.6, 2.4, 7, 10, 'leuchter'], ['hofstube', -18.6, -1.4, 2.4, 6.5, 10, 'leuchter'], ['kanzlei', -16.1, -7.0, 2.5, 9, 10, 'leuchter'], ['kanzlei', -15.6, -2.8, 1.12, 5, 8, 'kerzen'], ['zimmer', -16.1, -7.6, 2.3, 9, 10, 'leuchter'], ['zimmer', -16.1, -1.3, 2.3, 8, 10, 'leuchter'],
  ['gewoelbe', -24.65, -6.3, 2.35, 5, 7.5, 'laterne'], ['schreibkabinett', -24.65, -6.4, 2.35, 5, 7.5, 'laterne'], ['kabinett', -25.9, -4.0, 1.62, 3.5, 6, 'steht'], ['kabinett', -24.9, -7.6, 1.12, 4.5, 7, 'kerzen'],
  ...[2.0, 7.6].map((h, i) => ['narren', -24.65 + .12 * (i ? -1 : 1), -.3 + .15 * (i ? 1 : -1), h, 4.2, 6, 'laterne']), /* zwei Laternen im Auge, dazu Kerzenarme in den Ecken ohne Türen */ ...[1, 3, 5, 7, 9, 11, 13, 15].map(j => { const [s, q] = NARREN.ecken[j % 4], v = j % 4 === 1 ? -1 : 1; return ['narren', s + v * .44, q + v * .44, NARREN.y(j) - EG + 1.66, 3.0, 5, 'arm']; }), ['narren', NARREN.r.s[1] - .185, NARREN.auge.q[0] - .185, 1.66, 2.6, 5, 'arm', [NARREN.r.s[1], NARREN.auge.q[0]]],
  ['flez', 34.0, -9.4, 2.2, 3.4, 8, 'laterne'], ['stube', 39.5, -14.6, 1.05, 4.2, 7.5, 'kerzen'], ['vorraum', 40.0, -6.1, 2.1, 3.2, 7.5, 'laterne'], ['soeller', -.4, -11.3, 2.15, 3.4, 7.5, 'laterne'], ['soeller', -5.6, -12.0, 1.12, 3.2, 7, 'kerzen'],
].map(([raum, s, q, h, i, r, art, an]) => { const R = RAUM[raum], p = R.l.p(s, q); return { raum, R, s, q, x: p[0], y: p[1], boden: R.y, h, i, r, art, an }; });

/* Innen? Kästen über alles, was Räume und Mauern füllt: für Nebel, Nässe, Regen und Geräusche. [Linie, s, q, y] */
export const DRINNEN = [[NORD, [-21.6, -11], [-11.2, 2.3], [EG - .3, OG + 4.4]], [NORD, [-27, -21.3], [-10.9, 2.0], [EG - .3, OG + 3.8]], [NORD, [-5.5, 43.7], [-16, -.75], [EG - .3, ZW - .4]], [NORD, [-5.5, 43.7], [-16, -2.95], [ZW - .4, OG + 5]], [NORD, [-11, -5.5], [-11.6, -.95], [EG - .3, OG + 5]], [OST, [-5, 13], [-15, -2.7], [EG - .3, ZW - .4]], [OST, [-8.75, 3], [-14, -8.2], [OG - .3, OG + 3.6]], [NORD, [43.7, 45.9], [-7, -4.5], [OG - .3, OG + 2.8]]];
export const drinnen = (x, y, h) => { for (const [l, s, q, v] of DRINNEN) { const g = zur(x, y, l); if (g.s > s[0] && g.s < s[1] && g.q > q[0] && g.q < q[1] && h > v[0] && h < v[1]) return true; } return false; };
export const imRaum = (x, y, h) => RAEUME.find(r => { const g = zur(x, y, r.l); return g.s > r.s[0] && g.s < r.s[1] && g.q > r.q[0] && g.q < r.q[1] && h > r.y - .6 && h < r.y + r.h; }) || null;

/* Hindernisse in einem Raster von 4 m: Abstand zu den Möbeln und zur Treppenzunge, innen negativ */
const Z = 4, kiste = new Map(), KASTEN = MOEBEL.filter(m => !m.frei).map(m => ({ l: m.r.l, s: m.s, q: m.q, y: m.y, h: m.h, rund: m.rund, m }));
{ const T = TREPPE, k = (s, q, y, h) => KASTEN.push({ l: NORD, s, q, y, h }); k(T.zunge, [T.o, T.u], EG, 13.1); k([T.zunge[1], T.r.s[1]], [T.u - .16, T.u], OG, 1.0); const N = NARREN; k([N.auge.s[1], N.auge.s[1] + N.dick], [N.r.q[0], N.auge.q[0]], OG, 1.0); } // Zunge zwischen den Läufen; Brüstung über dem obersten Treppenloch
for (const k of KASTEN) { const e = k.s.flatMap(s => k.q.map(q => k.l.p(s, q))), r = 2; for (let i = Math.floor((Math.min(...e.map(p => p[0])) - r) / Z); i <= Math.floor((Math.max(...e.map(p => p[0])) + r) / Z); i++) for (let j = Math.floor((Math.min(...e.map(p => p[1])) - r) / Z); j <= Math.floor((Math.max(...e.map(p => p[1])) + r) / Z); j++) { const n = i * 4096 + j; (kiste.get(n) || kiste.set(n, []).get(n)).push(k); } }
/* Oberkante des Möbels unter einem Punkt, wenn der darüber liegt: Dort bleibt ein Zusammengesunkener liegen. Sonst -99 */
export const auflage = (x, y, h) => { let m = -99; for (const k of kiste.get(Math.floor(x / Z) * 4096 + Math.floor(y / Z)) || []) { const o = k.y + k.h; if (o > h + .05 || o < h - 2.5 || o <= m || k.rund) continue; const g = zur(x, y, k.l); if (g.s > k.s[0] && g.s < k.s[1] && g.q > k.q[0] && g.q < k.q[1]) m = o; } return m; };
/* y: Höhe des Fußes etwa; was höher beginnt oder niedriger endet, stört nicht */
export const verstellt = (x, y, h) => { let d = 9; for (const k of kiste.get(Math.floor(x / Z) * 4096 + Math.floor(y / Z)) || []) { if (h > k.y + k.h + .25 || h < k.y - 1.2) continue; const g = zur(x, y, k.l); let e; if (k.rund) e = Math.hypot(g.s - k.rund[0], g.q - k.rund[1]) - k.rund[2]; else { const a = Math.max(k.s[0] - g.s, g.s - k.s[1]), b = Math.max(k.q[0] - g.q, g.q - k.q[1]); e = a > 0 || b > 0 ? Math.hypot(Math.max(a, 0), Math.max(b, 0)) : Math.max(a, b); } if (e < d) d = e; } return d; };
