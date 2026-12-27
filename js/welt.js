// Die Burg als Welt: Boden, Mauern, Wege. x nach Osten, z nach Süden, y Meter über dem Nullpunkt (460 m ü. NN). Kein DOM: läuft auch in Node für Prüfungen und das Lichtbacken.
// Höhen, Grundrisse und Abstände stammen aus daten/burg.bin (gebaut von werkzeuge/gelaende.mjs), der Bauplan steht in plan.js.
import * as P from './plan.js';
import { gang } from './ebene.js';
import { klemm, sanft, misch, fbm } from './zufall.js';

const HIMMELSRICHTUNG = 222, STEHT = 25; // Sonne: Südwesten, spätes Oktoberlicht
export const SONNE = (() => { const a = HIMMELSRICHTUNG * Math.PI / 180, h = STEHT * Math.PI / 180; return [Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h)]; })();
export const D = {}; // alles aus burg.bin
export function laden(puffer) {
  const v = new DataView(puffer), n = v.getUint32(0, true), k = JSON.parse(new TextDecoder().decode(new Uint8Array(puffer, 4, n))), T = { Int16Array, Int32Array, Uint8Array }; Object.assign(D, { kopf: k, F: k.fein, U: k.umland });
  for (const f in k.felder) { const [t, o, l] = k.felder[f]; D[f] = new T[t](puffer, 4 + n + o, l); }
  D.schnitt = new Map(); for (let i = 0, a = 0; i < D.schnittZ.length; i += 2) { D.schnitt.set(D.schnittZ[i], [a, a += D.schnittZ[i + 1]]); }
  for (const l of LATERNEN) l.p[1] = hoehe(l.p[0], l.p[2], l.hoch ?? 1e9) + l.h; START.y = hoehe(START.x, START.z); return D;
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
const B = P.BRUECKE; export const bruecke = (x, z) => { const g = gang(x, -z, B); if (g.s < -.6 || g.s > g.L + .9 || Math.abs(g.q) > B.halb + .4) return null; return { y: misch(B.ya, B.yb, klemm(g.s / g.L)), rand: B.halb - Math.abs(g.q), s: g.s, L: g.L }; };
export const hoehe = (x, z, y = 1e9) => { const g = gelaende(x, z), b = bruecke(x, z); return b && y > b.y - 1.4 ? Math.max(g, b.y) : g; };
/* Abstand zum nächsten Hindernis in Metern, höchstens 5; negativ heißt: drin */
export const abstand = (x, z, y = 1e9) => { const b = bruecke(x, z); if (b && b.s > -.4 && b.s < b.L + .6 && y > b.y - 1.4) return b.rand; const F = D.F, u = (x - F.x0) / F.s, v = (z - F.z0) / F.s; if (!(u > 0 && v > 0 && u < F.nx - 1 && v < F.nz - 1)) return -1; const i = u | 0, j = v | 0, a = u - i, c = v - j, q = j * F.nx + i, h = D.abstand; return ((h[q] * (1 - a) + h[q + 1] * a) * (1 - c) + (h[q + F.nx] * (1 - a) + h[q + F.nx + 1] * a) * c) / 255 * 6 - 1; };
export const geht = (x, z, y = 1e9, r = .22) => abstand(x, z, y) > r;
/* Einen Körper mit Halbmesser r aus Mauern schieben: entlang des steilsten Anstiegs, so gleitet er an schrägen Wänden */
export function schiebe(o, r, y = 1e9) { for (let k = 0; k < 4; k++) { const d = abstand(o.x, o.z, y); if (d >= r) return true; const e = .2, gx = abstand(o.x + e, o.z, y) - abstand(o.x - e, o.z, y), gz = abstand(o.x, o.z + e, y) - abstand(o.x, o.z - e, y), l = Math.hypot(gx, gz); if (l < 1e-4) return false; const w = Math.min(.3, r - d + .002); o.x += gx / l * w; o.z += gz / l * w; } return abstand(o.x, o.z, y) >= r - .05; }
/* Torgänge: 0 draußen, 1 mitten darin */
export const imTor = (x, z) => { let m = 0; for (const T of P.TORE) { if (!T.tunnel) continue; const g = gang(x, -z, { a: T.tunnel[0], b: T.tunnel[1] }), d = Math.hypot(Math.max(-g.s, g.s - g.L, 0), Math.max(Math.abs(g.q) - T.breite / 2, 0)); m = Math.max(m, 1 - sanft(0, 1.5, d)); } return m; };
// Wie viel Mauer liegt zwischen zwei Punkten? 0 freie Sicht, 1 dicht. Grob: Schritte im Abstandsfeld
export const verdeckt = (a, b) => { const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.min(24, Math.ceil(l / .5)); let s = 0; for (let i = 1; i < n; i++) { const t = i / n; if (abstand(misch(a.x, b.x, t), misch(a.z, b.z, t), Math.max(a.y, b.y)) < -.15) s += l / n; } return sanft(.2, 1.2, s); };

// Belag: 1 Kies oder Stein, 0 Rasen und Erde. Pfützen liegen in flachen Kuhlen auf ebenem Kies
export const belag = (x, z, y = 1e9) => { const b = bruecke(x, z), F = D.F; if (b && y > b.y - 1.4) return 1; const i = Math.round((x - F.x0) / F.s), j = Math.round((z - F.z0) / F.s); return i < 0 || j < 0 || i >= F.nx || j >= F.nz ? 0 : D.kies[j * F.nx + i] / 255; };
export const pfuetze = (x, z) => { if (!imFeinen(x, z, 1)) return 0; const h = D.F.s, gx = lesen(x - h, z) - lesen(x + h, z), gz = lesen(x, z - h) - lesen(x, z + h); return klemm(belag(x, z, -99) * sanft(.12, .03, Math.hypot(gx, gz) / (2 * h)) * sanft(.02, .30, -fbm(x * .33, 4, z * .33, 3) + .04)); };

export const LATERNEN = P.LATERNEN.map(([x, y, h, i, r], f) => ({ p: [x, 0, -y], h, i, r, f: f * 2.1 }));
LATERNEN.forEach(l => { const g = gang(l.p[0], -l.p[2], P.BRUECKE); if (g.s > 0 && g.s < g.L && Math.abs(g.q) < 3) l.hoch = 9; });
export const START = { x: P.START.x, z: -P.START.y, y: 0, dreh: Math.atan2(P.START.x - P.START.blick[0], -P.START.y + P.START.blick[1]), neig: .05 };
export const ZOMBIEORT = { x: P.ZOMBIE.x, z: -P.ZOMBIE.y };
export const DINGE = [[P.BRUNNEN[0], -P.BRUNNEN[1], .75, .9]]; // runde Hindernisse: x, z, Halbmesser, Höhe
