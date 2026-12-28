// Böden über dem Gelände: Treppen, Wehrgang, Lauben. Jeder ist ein gerader Streifen von a nach b mit einer Höhe an beiden Enden; Treppen haben Stufen. Kein DOM, damit Prüfungen und Lichtbacken in Node laufen.
import * as P from './plan.js'; import { gang, linie, zur } from './ebene.js'; import { klemm, misch } from './zufall.js'; import { NORD, OST, RAEUME, TUEREN, TREPPE, NARREN } from './raeume.js';
export { linie, zur, NORD, OST };

export const WEST = linie(P.HOFTREPPE.west, P.HOFTREPPE.ecke), BRUNN = linie(P.BRUNNENHAUS.a, P.BRUNNENHAUS.b), WEHR = P.WEHRGANG.p.slice(1).map((b, i) => linie(P.WEHRGANG.p[i], b));
export const TREPPEWEST = linie(P.WEHRGANG.treppeWest.a, P.WEHRGANG.treppeWest.b);
export const wehrboden = (i, s) => misch(P.WEHRGANG.boden[i], P.WEHRGANG.boden[i + 1], klemm(s / WEHR[i].L));

/* a, b: Mitte der Enden; halb: halbe Breite, in der noch Boden ist; vor, nach: so weit gilt er über die Enden hinaus; st: Stufen; rand: so weit trägt er einen Fuß über die Kante hinaus */
export const BOEDEN = []; const leg = (n, a, b, halb, ya, yb, o = {}) => BOEDEN.push({ n, a, b, halb, ya, yb, vor: o.vor ?? 0, nach: o.nach ?? 0, st: o.st || 0, art: o.art || 'stein', unten: !!o.unten, raum: o.raum || null, rand: o.rand ?? .3, i: BOEDEN.length });
{ const H = P.HOFTREPPE, m = H.mitte, [y0, y1, y2] = H.y;
  leg('Hoftreppe, Lauf 1', NORD.p(H.lauf1[0], m), NORD.p(H.lauf1[1], m), 1.12, y0, y1, { st: H.lauf1[2], vor: 1, nach: 1.35, unten: true }); leg('Hoftreppe, Lauf 2', NORD.p(H.lauf2[0], m + .05), NORD.p(H.lauf2[1], m + .05), 1.34, y1, y2, { st: H.lauf2[2], vor: 1.05, nach: 1.35 });
  for (const y of [y1, y2]) { leg('Durchgang zur Dürnitzlaube', NORD.p(.87, 1.4), NORD.p(.87, -1.5), .53, y, y); leg('Durchgang zur Fürstenlaube', WEST.p(WEST.L - 1.6, 1.4), WEST.p(WEST.L - 1.6, -1.4), .6, y, y); leg('Dürnitzlaube', NORD.p(.4, -1.55), NORD.p(32.9, -1.55), 1.0, y, y); leg('Fürstenlaube', WEST.p(.4, -1.42), WEST.p(11.1, -1.42), .9, y, y); }
  { const B = P.BRUNNENHAUS, l = BRUNN; leg('Brunnenhaus, Tür', l.p(B.tuer.s, 1.1), l.p(B.tuer.s, -.95), .5, B.y, B.y, { unten: true }); leg('Brunnenhaus vorn', l.p(.8, -.7), l.p(2.95, -.7), .38, B.y, B.y, { vor: .4, nach: .4 }); leg('Brunnenhaus links', l.p(.84, -.4), l.p(.84, -2.45), .5, B.y, B.y); leg('Brunnenhaus rechts', l.p(2.95, -.4), l.p(2.95, -2.45), .43, B.y, B.y); }
  { const G = P.OSTGANG, l = OST; leg('Bogengang', l.p(1.2, -1.58), l.p(17.3, -1.58), .98, G.y, G.y, { vor: .7, nach: .7 }); for (const s of G.boegen) leg('Bogen', l.p(s, 1.0), l.p(s, -1.6), 1.18, G.y - .07, G.y, { unten: true }); }
  leg('Austritt vorn', NORD.p(8.1, 2.8), NORD.p(8.1, -1.5), .47, y1, y1); }
{ const W = P.WEHRGANG, O = W.treppeOst, T = W.treppeWest, A = WEHR[0], o = { art: 'holz' }; WEHR.forEach((l, i) => leg('Wehrgang ' + (i + 1), l.p(0, .86), l.p(l.L, .86), .66, W.boden[i], W.boden[i + 1], { ...o, vor: i ? .4 : 0, nach: .4 }));
  const y = s => wehrboden(0, s), po = (O.podest[0] + O.podest[1]) / 2; leg('Treppe Ost', A.p(O.s[0], O.q), A.p(O.s[1], O.q), O.halb, O.y, y(po), { ...o, st: O.stufen, vor: .75, nach: 1.3, unten: true }); leg('Podest Ost', A.p(po, .6), A.p(po, 2.72), .66, y(po), y(po), o);
  const y3 = W.boden[3]; leg('Treppe West', T.a, T.b, T.halb, T.y, y3, { ...o, st: T.stufen, vor: .9, nach: .9, unten: true }); leg('Podest West', [39.05, -151.10], [40.35, -150.72], .60, y3, y3, { ...o, nach: .2 }); }

{ // Die Räume der Burg: jeder ein breiter Streifen, jede Tür ein kurzer, der auf beiden Seiten in den Raum greift
  for (const r of RAEUME) if (!r.eigen) { const m = (r.q[0] + r.q[1]) / 2; leg(r.n, r.l.p(r.s[0], m), r.l.p(r.s[1], m), (r.q[1] - r.q[0]) / 2, r.y, r.y, { raum: r, art: r.art }); }
  for (const t of TUEREN) leg(t.n, [0, 1].map(i => t.a[i] + t.na[i] * .9), [0, 1].map(i => t.e[i] + t.ne[i] * .9), t.b / 2 - .05, t.y, t.y, { raum: t });
  const T = TREPPE, r = T.r, p = r.l.p, [s0, s1] = r.s, q = (a, b, y) => leg('Innere Treppe', p(s0, (a + b) / 2), p(s1, (a + b) / 2), Math.abs(b - a) / 2, y, y, { raum: r }); for (const y of T.hoehen) q(...T.flur, y); for (const l of [T.laeufe[0], T.laeufe[2]]) q(...T.podest, l[4]); for (const [s, a, b, ya, yb, st] of T.laeufe) leg('Innere Treppe, Lauf', p(s, a), p(s, b), T.halb, ya, yb, { st, vor: .8, nach: .8, raum: r }); }
{ // Die Narrentreppe: Podeste als Quadrate; die vierte Stufe jedes Laufs ist schon das nächste Podest, darum reicht er ein Stück hinein
  const N = NARREN, r = N.r, p = r.l.p; for (let j = 0; j <= N.n; j++) { const [s, q] = N.ecken[j % 4]; leg('Narrentreppe, Podest', p(s - N.w / 2, q), p(s + N.w / 2, q), N.w / 2, N.y(j), N.y(j), { raum: r, rand: .08 }); }
  for (const { a, u, L, ya, yb } of N.laeufe) { const l = L * N.st / (N.st - 1); leg('Narrentreppe, Lauf', p(...a), p(a[0] + u[0] * l, a[1] + u[1] * l), N.w / 2, ya, yb, { st: N.st, vor: .6, nach: .3, raum: r, rand: .08 }); } }

/* Rasterkiste: Welche Streifen liegen in der Nähe? */
const Z = 4, kiste = new Map(); for (const b of BOEDEN) { const r = Math.max(b.halb, b.vor, b.nach) + 1.4; for (let i = Math.floor((Math.min(b.a[0], b.b[0]) - r) / Z); i <= Math.floor((Math.max(b.a[0], b.b[0]) + r) / Z); i++) for (let j = Math.floor((Math.min(b.a[1], b.b[1]) - r) / Z); j <= Math.floor((Math.max(b.a[1], b.b[1]) + r) / Z); j++) { const k = i * 4096 + j; (kiste.get(k) || kiste.set(k, []).get(k)).push(b); } }
export const dort = (x, y) => kiste.get(Math.floor(x / Z) * 4096 + Math.floor(y / Z));
// d: Abstand vom Rand nach innen, s: Meter von a aus
export const lage = (b, x, y) => { const g = gang(x, y, b); return { d: Math.min(b.halb - Math.abs(g.q), g.s + b.vor, g.L + b.nach - g.s), s: g.s, L: g.L }; };
export const hoch = (b, g, glatt) => { if (!b.st) return misch(b.ya, b.yb, klemm(g.s / g.L)); const r = (b.yb - b.ya) / b.st; return glatt ? klemm(b.ya + (b.yb - b.ya) * g.s / g.L + r / 2, b.ya, b.yb) : g.s <= 0 ? b.ya : b.ya + r * Math.min(b.st, Math.floor(g.s / g.L * b.st) + 1); };

/* Netz der Wege über die Böden: Knoten sind die Enden der Streifen und die Stellen, an denen sie einander berühren; am Boden führen Einstiege hinein */
export const KNOTEN = []; { const kn = (x, y, h, b, bodenNah = false) => { const k = { x, y, h, zu: [], b: [b], unten: bodenNah, i: KNOTEN.length }; KNOTEN.push(k); return k; }, je = BOEDEN.map(() => []);
  for (const b of BOEDEN) { if (b.raum) continue; /* in den Räumen sucht test/hausnetz.js auf einem feinen Raster */ const l = linie(b.a, b.b), n = Math.max(1, Math.ceil(l.L / 5)); for (let k = 0; k <= n; k++) { const s = l.L * k / n, p = l.p(s); je[b.i].push(kn(...p, hoch(b, { s, L: l.L }, true), b.i)); } if (b.st) { const e = l.p(-Math.min(.6, b.vor - .3)); je[b.i].unshift(kn(...e, b.ya, b.i, b.unten)); } else if (b.unten) je[b.i][0].unten = true; }
  const verb = (a, c) => { const w = Math.hypot(a.x - c.x, a.y - c.y, a.h - c.h); a.zu.push([c, w]); c.zu.push([a, w]); };
  for (const b of BOEDEN) for (let k = 1; k < je[b.i].length; k++) verb(je[b.i][k - 1], je[b.i][k]);
  // Zwei Streifen, die sich auf gleicher Höhe schneiden: der Schnittpunkt der Mittellinien wird Knoten in beiden, sonst das nächste Ende
  const schnitt = (b, c) => { let best = null; const l = linie(b.a, b.b); for (let s = -b.vor * .6; s <= l.L + b.nach * .6; s += .15) { const p = l.p(s), h = hoch(b, { s, L: l.L }, true), g = lage(c, ...p); if (g.d < .3 || Math.abs(hoch(c, g, true) - h) > .3) continue; const q = Math.abs(gang(...p, c).q); if (!best || q < best.q - .02) best = { q, p, h }; } return best; };
  for (const b of BOEDEN) for (const c of BOEDEN) { if (c.i <= b.i || b.raum || c.raum) continue; const e = [schnitt(b, c), schnitt(c, b)].filter(Boolean).sort((a, b) => a.q - b.q)[0]; if (!e) continue; const k = kn(...e.p, e.h, b.i); k.b.push(c.i); k.quer = true; for (const i of [b.i, c.i]) for (const o of je[i].filter(o => Math.abs(o.h - k.h) < 2.6).sort((o, r) => Math.hypot(o.x - k.x, o.y - k.y) - Math.hypot(r.x - k.x, r.y - k.y)).slice(0, 2)) verb(k, o); }
  // Kreuzungspunkte desselben Streifens untereinander verbinden
  for (const b of BOEDEN) { const l = KNOTEN.filter(k => k.quer && k.b.includes(b.i)); for (let i = 0; i < l.length; i++) for (let j = 0; j < i; j++) verb(l[i], l[j]); } }
/* Auf welchem Streifen steht jemand? */
export const steht = (x, y, h) => { let b = null, d = .02; for (const c of dort(x, y) || []) { const g = lage(c, x, y); if (g.d > d && Math.abs(hoch(c, g, true) - h) < .45) { d = g.d; b = c; } } return b; };
/* Was am Boden im Weg steht: Rechtecke in den Maßlinien, für das Hindernisraster */
export const SPERREN = [
  { l: NORD, s: [-.3, P.HOFTREPPE.lang], q: [-.3, P.HOFTREPPE.tief] }, { l: NORD, s: [P.HOFTREPPE.lang, P.HOFTREPPE.lauf1[0] - .2], q: [.28, 2.62] }, { l: NORD, s: [2, 7.4], q: [3.3, 3.85] },
  { l: WEHR[0], s: [P.WEHRGANG.treppeOst.s[0] + .15, P.WEHRGANG.treppeOst.s[1] + .1], q: [1.45, 3.02] }, { l: TREPPEWEST, s: [.15, TREPPEWEST.L], q: [-.8, .8] },
  ...[1, -1].map(k => { const c = (P.WEHRGANG.treppeOst.podest[0] + P.WEHRGANG.treppeOst.podest[1]) / 2 + k * .62; return { l: WEHR[0], s: [c - .13, c + .13], q: [2.6, 2.86] }; }),
];
export const FREI = [ // innen im Brunnenhaus und in seiner Tür
  { l: BRUNN, s: [P.BRUNNENHAUS.wand, 3.38], q: [-2.55, -P.BRUNNENHAUS.wand] }, { l: BRUNN, s: [P.BRUNNENHAUS.tuer.s - .58, P.BRUNNENHAUS.tuer.s + .58], q: [-.5, .2] },
];
export const imRechteck = (R, x, y) => { const g = zur(x, y, R.l); return g.s > R.s[0] && g.s < R.s[1] && g.q > R.q[0] && g.q < R.q[1]; };
/* Offene Seiten: Hier schlägt man über der Brüstung ins Leere statt gegen eine Wand */
export const luft = (x, y, h) => { for (const l of WEHR) { const g = zur(x, y, l); if (g.s > -1 && g.s < g.L + 1 && g.q > 1.35 && g.q < 4 && h > wehrboden(WEHR.indexOf(l), g.s) + 1.05) return true; } if (zur(x, y, TREPPEWEST).q < 3 && Math.abs(zur(x, y, TREPPEWEST).s - 3.5) < 5 && h > 3) return true;
  const n = zur(x, y, NORD), w = zur(x, y, WEST), H = P.HOFTREPPE, boden = h > H.y[2] ? H.y[2] : H.y[1]; if (h < boden + 1) return false; if (n.s > 9.4 && n.q > -.6 && n.q < 3) return true; if (w.s < 8 && w.q > -.6 && w.q < 3) return true; return n.q > 2.8 && n.q < 5 && H.boegen.some(([s, b]) => Math.abs(n.s - s) < b / 2); };
