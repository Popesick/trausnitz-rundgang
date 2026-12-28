// Die Burg als Welt: Boden, Mauern, Wege. x nach Osten, z nach Süden, y Meter über dem Nullpunkt (460 m ü. NN). Kein DOM: läuft auch in Node für Prüfungen und das Lichtbacken.
// Höhen, Grundrisse und Abstände stammen aus daten/burg.bin (gebaut von werkzeuge/gelaende.mjs), der Bauplan steht in plan.js.
import * as P from './plan.js';
import * as B from './boeden.js';
import { gang, strecke } from './ebene.js';
import { LICHTER, TUEREN, verstellt, drinnen as imHaus, imRaum } from './raeume.js';
import { klemm, sanft, misch, fbm } from './zufall.js';

const HIMMELSRICHTUNG = 222, STEHT = 25; // Sonne: Südwesten, spätes Oktoberlicht
export const SONNE = (() => { const a = HIMMELSRICHTUNG * Math.PI / 180, h = STEHT * Math.PI / 180; return [Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h)]; })();
export const D = {}; // alles aus burg.bin
export function laden(puffer) {
  const v = new DataView(puffer), n = v.getUint32(0, true), k = JSON.parse(new TextDecoder().decode(new Uint8Array(puffer, 4, n))), T = { Int16Array, Int32Array, Uint8Array }; Object.assign(D, { kopf: k, F: k.fein, U: k.umland });
  for (const f in k.felder) { const [t, o, l] = k.felder[f]; D[f] = new T[t](puffer, 4 + n + o, l); }
  D.schnitt = new Map(); for (let i = 0, a = 0; i < D.schnittZ.length; i += 2) { D.schnitt.set(D.schnittZ[i], [a, a += D.schnittZ[i + 1]]); }
  for (const l of LATERNEN) l.p[1] = (l.innen ? l.innen.boden /* in Räumen zählt der Fußboden, auch wenn darüber eine Treppe läuft */ : hoehe(l.p[0], l.p[2], l.hoch ?? 1e9)) + l.h; START.y = hoehe(START.x, START.z); return D;
}
/* Boden unter einem Punkt. y ist die Höhe, auf der jemand steht: Unter der Brücke gilt der Graben, darauf die Brücke. */
export const quer = q => { const h = D.hoehe, n = D.F.nx; return Math.abs(h[q + 1] - h[q + n]) + 5 < Math.abs(h[q] - h[q + n + 1]); }; // geteilt wird entlang des flacheren Wegs, sonst bekommen schräge Hangkanten Sägezähne
const lesen = (x, z) => { const F = D.F, u = klemm((x - F.x0) / F.s, 0, F.nx - 1.001), v = klemm((z - F.z0) / F.s, 0, F.nz - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * F.nx + i, h = D.hoehe, sch = D.schnitt.get(q); // zwei Dreiecke je Feld, genau wie im Bild; an Mauern zerschnittene Felder haben eigene
  if (sch) { const E = D.schnittE, X = x * 100, Z = z * 100; for (let t = sch[0]; t < sch[1]; t++) { const o = t * 9, ax = E[o], az = E[o + 2], ux = E[o + 3] - ax, uz = E[o + 5] - az, vx = E[o + 6] - ax, vz = E[o + 8] - az, d = ux * vz - uz * vx; if (!d) continue; const s = ((X - ax) * vz - (Z - az) * vx) / d, r = (ux * (Z - az) - uz * (X - ax)) / d; if (s > -.02 && r > -.02 && s + r < 1.02) return .01 * (E[o + 1] + (E[o + 4] - E[o + 1]) * s + (E[o + 7] - E[o + 1]) * r); } }
  const A = h[q], B = h[q + 1], C = h[q + F.nx], E = h[q + F.nx + 1]; if (quer(q)) return .01 * (a + b < 1 ? A + (B - A) * a + (C - A) * b : E + (C - E) * (1 - a) + (B - E) * (1 - b));
  return .01 * (a > b ? A + (B - A) * a + (E - B) * b : A + (C - A) * b + (E - C) * a); };
const umland = (x, z) => { const F = D.U, u = klemm((x - F.x0) / F.s, 0, F.nx - 1.001), v = klemm((z - F.z0) / F.s, 0, F.nz - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * F.nx + i, h = D.umland; return .05 * ((h[q] * (1 - a) + h[q + 1] * a) * (1 - b) + (h[q + F.nx] * (1 - a) + h[q + F.nx + 1] * a) * b); };
export const imFeinen = (x, z, r = 0) => { const F = D.F; return x >= F.x0 + r && x <= F.x0 + (F.nx - 1) * F.s - r && z >= F.z0 + r && z <= F.z0 + (F.nz - 1) * F.s - r; };
export const gelaende = (x, z) => imFeinen(x, z) ? lesen(x, z) : umland(x, z);
const BR = P.BRUECKE; export const bruecke = (x, z) => { const g = gang(x, -z, BR); if (g.s < -.6 || g.s > g.L + .9 || Math.abs(g.q) > BR.halb + .4) return null; return { y: misch(BR.ya, BR.yb, klemm(g.s / g.L)), rand: BR.halb - Math.abs(g.q), s: g.s, L: g.L }; };
const unten = (x, z, y) => { const g = gelaende(x, z), b = bruecke(x, z); return b && y > b.y - 1.4 ? Math.max(g, b.y) : g; };
// Mit einer Höhe gefragt, zählen auch Treppen, Wehrgang und Lauben: der höchste Boden, der nicht über y liegt. glatt: Treppen als Rampe, sonst mit Stufen
export const hoehe = (x, z, y = 1e9, glatt = false) => { let m = unten(x, z, y); if (y < 1e8) for (const b of B.dort(x, -z) || []) { const g = B.lage(b, x, -z); if (g.d < (glatt ? -.02 : -b.rand)) continue; const h = B.hoch(b, g, glatt); /* ein Fuß darf etwas über den Rand ragen */ if (h <= y + .12 && h > m) m = h; } return m; };
/* Abstand zum nächsten Hindernis in Metern, höchstens 5; negativ heißt: drin */
// Am Brückenkopf beginnen zwei Mauern im freien Gelände: Dort zählt der Abstand zu ihnen, sonst spränge die Karte neben dem Geländeranfang, und man würde zur Seite versetzt
const kopf = (s, q) => { const a = BR.halb, b = a + BR.wand, dq = q < a ? a - q : q > b ? q - b : 0, ds = s < 0 ? -s : 0; return dq || ds ? Math.hypot(dq, ds) : -Math.min(s, q - a, b - q); };
const amBoden = (x, z, y) => { const f = frei(x, z, y); if (Math.abs(x - BR.a[0]) > 5 || Math.abs(z + BR.a[1]) > 5 || y < BR.ya - 1.4) return f; const g = gang(x, -z, BR), q = Math.abs(g.q); return g.s > -1.6 && g.s < 1.2 && q < 3.4 && !(g.s > 0 && q < BR.halb) ? Math.min(f, kopf(g.s, q)) : f; };
const frei = (x, z, y) => { const b = bruecke(x, z); if (b && b.s > 0 && b.s < b.L + .6 && y > b.y - 1.4 && (b.s > 1.2 || b.rand > 0)) return b.rand; const F = D.F, u = (x - F.x0) / F.s, v = (z - F.z0) / F.s; if (!(u > 0 && v > 0 && u < F.nx - 1 && v < F.nz - 1)) return -1; const i = u | 0, j = v | 0, a = u - i, c = v - j, q = j * F.nx + i, h = D.abstand; return ((h[q] * (1 - a) + h[q + 1] * a) * (1 - c) + (h[q + F.nx] * (1 - a) + h[q + F.nx + 1] * a) * c) / 255 * 6 - 1; };
export const abstand = (x, z, y = 1e9) => { let d = 9; const l = y < 1e8 && B.dort(x, -z); if (l) { let m = -9; for (const b of l) { const g = B.lage(b, x, -z); if (g.d < -1.2 || g.d <= m) continue; const h = B.hoch(b, g, true); if (h <= y + .12 && h >= y - 2) m = g.d; } if (m > -9) d = unten(x, z, y) >= y - 1.1 ? Math.max(m, amBoden(x, z, y)) : m; } if (d === 9) d = amBoden(x, z, y); if (y < 1e8) d = Math.min(d, verstellt(x, -z, y)); /* Möbel und Pfeiler */
  if (y < 1e8 && Math.abs(x - RIEGEL.x) < 3 && Math.abs(z - RIEGEL.z) < 3 && Math.abs(y - RIEGEL.y - .5) < 2.2) d = Math.min(d, strecke(x, z, [RIEGEL.x, RIEGEL.z], RIEGEL.ende()).d - .06);
  if (Math.abs(x - TUER.x) < 3 && Math.abs(z - TUER.z) < 3 && (y > 1e8 ? TUER.auf < .5 : Math.abs(y - TUER.y - .5) < 2.2)) { const e = TUER.ende(); d = Math.min(d, strecke(x, z, [TUER.x, TUER.z], e).d - .06); } return d; };
/* Tür des Brunnenhauses. auf: 0 zu, 1 offen; ihr Blatt ist ein Hindernis, das sich mitdreht */
export const TUER = (() => { const H = P.BRUNNENHAUS, l = B.BRUNN, k = H.tuer.s + H.tuer.b / 2 + .02, p = l.p(k, .03), breit = H.tuer.b + .08, WEIT = 2.93; return { x: p[0], z: -p[1], y: H.y, breit, auf: 0, soll: 0, warte: 0, klemmt: false, winkel: () => TUER.auf * WEIT, ende: () => { const w = TUER.auf * WEIT, c = -Math.cos(w), s = Math.sin(w); return [p[0] + (l.u[0] * c + l.n[0] * s) * breit, -(p[1] + (l.u[1] * c + l.n[1] * s) * breit)]; }, mitte: (() => { const m = l.p(H.tuer.s); return [m[0], -m[1]]; })() }; })();
/* Die Tür vom Rittersaal zur Laube steht offen, der Balken lehnt daneben. auf: 0 zu, 1 offen; weg: 0 liegt der Balken vor der Tür, 1 lehnt er an der Wand */
export const RIEGEL = (() => { const t = TUEREN.find(t => t.riegel), n = t.na, d = [n[1], -n[0]], p = [t.a[0] + d[0] * (t.b / 2 + .03) + n[0] * .04, t.a[1] + d[1] * (t.b / 2 + .03) + n[1] * .04], breit = t.b + .08, WEIT = 1.92; return { x: p[0], z: -p[1], y: t.y, h: t.h, b: t.b, breit, auf: 1, soll: 1, warte: 0, klemmt: false, zu: false, weg: 1, mitte: [t.a[0], -t.a[1]], n: [n[0], -n[1]], d: [d[0], -d[1]], ende: () => { const w = RIEGEL.auf * WEIT, c = -Math.cos(w), s = Math.sin(w); return [p[0] + (d[0] * c + n[0] * s) * breit, -(p[1] + (d[1] * c + n[1] * s) * breit)]; }, innen: o => (o.x - t.a[0]) * n[0] - (o.z + t.a[1]) * n[1] }; })();
export const geht = (x, z, y = 1e9, r = .22) => abstand(x, z, y) > r;
// Steht zwischen zwei Leuten auf gleicher Höhe eine Wand oder die Tür?
export const getrennt = (a, b, y) => { const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(l / .12); for (let i = 1; i < n; i++) if (abstand(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n, y + .4) < .02) return true; return false; };
/* Einen Körper mit Halbmesser r aus Mauern schieben: entlang des steilsten Anstiegs, so gleitet er an schrägen Wänden */
export function schiebe(o, r, y = 1e9) { for (let k = 0; k < 4; k++) { const d = abstand(o.x, o.z, y); if (d >= r) return true; const e = .2, gx = abstand(o.x + e, o.z, y) - abstand(o.x - e, o.z, y), gz = abstand(o.x, o.z + e, y) - abstand(o.x, o.z - e, y), l = Math.hypot(gx, gz); if (l < 1e-4) return false; const w = Math.min(.3, r - d + .002); o.x += gx / l * w; o.z += gz / l * w; } return abstand(o.x, o.z, y) >= r - .05; }
/* Torgänge: 0 draußen, 1 mitten darin */
export const imTor = (x, z) => { let m = 0; for (const T of P.TORE) { if (!T.tunnel) continue; const g = gang(x, -z, { a: T.tunnel[0], b: T.tunnel[1] }), d = Math.hypot(Math.max(-g.s, g.s - g.L, 0), Math.max(Math.abs(g.q) - T.breite / 2, 0)); m = Math.max(m, 1 - sanft(0, 1.5, d)); } return m; };
// Wie viel Mauer liegt zwischen zwei Punkten? 0 freie Sicht, 1 dicht. Grob: Schritte im Abstandsfeld
export const verdeckt = (a, b) => { const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.min(24, Math.ceil(l / .5)); let s = 0; for (let i = 1; i < n; i++) { const t = i / n; if (abstand(misch(a.x, b.x, t), misch(a.z, b.z, t), Math.max(a.y, b.y)) < -.15) s += l / n; } return sanft(.2, 1.2, s); };

// Worauf steht man? null: am Boden, sonst 'holz' oder 'stein'
/* Wie stark es an einem Ort hallt: Torgänge ganz, Brunnenhaus, Treppenhaus und Lauben etwas */
export const hallig = (x, z, y = 0) => { const t = imTor(x, z); if (t > .9) return t; const r = y > 5 && imRaum(x, -z, y); if (r) return r.hall; const b = B.zur(x, -z, B.BRUNN), n = B.zur(x, -z, B.NORD); let m = b.s > .2 && b.s < 3.5 && b.q < 0 && b.q > -2.7 && y < 9 ? .55 : 0; if (n.s > -3 && n.s < P.HOFTREPPE.lang && n.q > 0 && n.q < P.HOFTREPPE.tief) m = .45; else { const w = worauf(x, z, y); if (w === 'stein') m = .3; } return Math.max(t, m); };
/* Im Inneren der Burg, wo kein Nebel zieht und kein Regen tropft */
export const drinnen = (x, z, y) => imHaus(x, -z, y);
export const worauf = (x, z, y) => B.steht(x, -z, y)?.art || null;
// Belag: 1 Kies oder Stein, 0 Rasen und Erde. Pfützen liegen in flachen Kuhlen auf ebenem Kies
export const belag = (x, z, y = 1e9) => { const b = bruecke(x, z), F = D.F; if (b && y > b.y - 1.4) return 1; if (y > -90 && y < 1e8 && worauf(x, z, y)) return 1; const i = Math.round((x - F.x0) / F.s), j = Math.round((z - F.z0) / F.s); return i < 0 || j < 0 || i >= F.nx || j >= F.nz ? 0 : D.kies[j * F.nx + i] / 255; };
export const pfuetze = (x, z) => { if (!imFeinen(x, z, 1)) return 0; const h = D.F.s, gx = lesen(x - h, z) - lesen(x + h, z), gz = lesen(x, z - h) - lesen(x, z + h); return klemm(belag(x, z, -99) * sanft(.12, .03, Math.hypot(gx, gz) / (2 * h)) * sanft(.02, .30, -fbm(x * .33, 4, z * .33, 3) + .04)); };

export const LATERNEN = [...P.LATERNEN.map(([x, y, h, i, r, decke]) => ({ p: [x, 0, -y], h, i, r, decke })), ...LICHTER.map(l => ({ p: [l.x, 0, -l.y], h: l.h, i: l.i, r: l.r, hoch: l.boden + .5, innen: l }))]; LATERNEN.forEach((l, i) => { l.f = i * 2.1; });
LATERNEN.forEach(l => { if (l.innen) return; const g = gang(l.p[0], -l.p[2], P.BRUECKE); if (g.s > 0 && g.s < g.L && Math.abs(g.q) < 3) l.hoch = 9; });
export const START = { x: P.START.x, z: -P.START.y, y: 0, dreh: Math.atan2(P.START.x - P.START.blick[0], -P.START.y + P.START.blick[1]), neig: .05 };
export const ZOMBIEORT = { x: P.ZOMBIE.x, z: -P.ZOMBIE.y };
export const DINGE = [[P.BRUNNEN[0], -P.BRUNNEN[1], .78, .9], (() => { const [s, q, , h] = P.BRUNNENHAUS.kranz, p = B.BRUNN.p(s, q); return [p[0], -p[1], .60, h]; })()]; // runde Hindernisse: x, z, Halbmesser, Höhe
