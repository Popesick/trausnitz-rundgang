// Wegsuche in der inneren Burg: ein festes Netz aus Feldern zu 35 cm über Räume, Treppen, Lauben und Burghof, mit fünf Ebenen übereinander. Jedes Feld wird nur einmal vermessen.
// Vom Ziel aus geflutet, weiß jedes Feld, wohin es weitergeht. Kein DOM.
import { hoehe, abstand, TUER, RIEGEL } from '../js/welt.js';
import { TUEREN } from '../js/raeume.js';
const F = .35, X0 = -49, Z0 = -24, N = 241, M = 243, S = 5, NF = N * M, UNTEN = 3.4, STOCK = 2.3, RAD = .29;
const H = new Float32Array(NF * S), K = new Uint8Array(NF * S), reihe = new Int32Array(NF * S); // K: 1 frei, 2 aus dieser Höhe versperrt
const ebene = h => Math.floor((h - UNTEN) / STOCK), X = c => X0 + (c % N + .5) * F, Z = c => Z0 + ((c % NF) / N | 0) * F + F / 2;
/* Was sich bewegt, wird jedes Mal neu gemessen */
const lose = (x, z) => Math.hypot(x - TUER.x, z - TUER.z) < 1.9 || Math.hypot(x - RIEGEL.x, z - RIEGEL.z) < 1.7;
function feld(i, j, h) { // das Feld, das man von der Höhe h aus betritt, oder -1
  if (i < 0 || j < 0 || i >= N || j >= M) return -1; const e = ebene(h), q = j * N + i; for (let k = 0; k < 3; k++) { const l = e + (k === 1 ? -1 : k === 2 ? 1 : 0), c = l * NF + q; if (l >= 0 && l < S && K[c] & 1 && H[c] - h < .55 && h - H[c] < .55) return c; } if (e < 0 || e >= S || K[e * NF + q] & 2) return -1;
  const x = X(q), z = Z(q), y = hoehe(x, z, h + .5, true), frei = abstand(x, z, y + .3) > RAD, l = ebene(y), los = lose(x, z); if (!frei) { if (!los) K[e * NF + q] |= 2; return -1; } if (Math.abs(y - h) > .55 || l < 0 || l >= S) return -1; const c = l * NF + q; H[c] = y; if (!los) K[c] |= 1; return c; }
export const imHausnetz = o => o.x > X0 + 1 && o.x < X0 + N * F - 1 && o.z > Z0 + 1 && o.z < Z0 + M * F - 1 && o.y > UNTEN + .5;
/* Vor der Tür zum Hof: Dorthin geht, wer von weit draußen kommt oder nach draußen will */
export const VORM_HAUS = (() => { const t = TUEREN[0]; return { x: t.e[0] + t.ne[0] * 2.2, z: -(t.e[1] + t.ne[1] * 2.2), y: t.y }; })();

const DI = [1, -1, 0, 0, 1, 1, -1, -1], DJ = [0, 0, 1, -1, 1, -1, 1, -1];
/* Welche Türen offen stehen: Ändert sich das, gilt die alte Flutung nicht mehr */
const tueren = () => (RIEGEL.auf > .6 ? 1 : 0) + (TUER.auf > .6 ? 2 : 0);
/* Eine Flutung: von jedem Feld das nächste auf dem Weg zum Ziel, dazu die Entfernung in Schritten */
class Flut {
  constructor() { this.von = new Int32Array(NF * S); this.weit = new Uint16Array(NF * S); this.fuer = { x: 1e9, y: 0, z: 0 }; this.neu = this.dran = -1e9; }
  fluten(ziel, uhr, bis = 260) { const { von, weit } = this; this.fuer = { x: ziel.x, y: ziel.y, z: ziel.z }; this.neu = uhr; this.lage = tueren(); von.fill(-1); let a = 0, e = 0; const s = nah(ziel, () => true); this.felder = 0; if (s < 0) return; von[s] = s; weit[s] = 0; reihe[e++] = s;
    while (a < e) { const c = reihe[a++], q = c % NF, i = q % N, j = q / N | 0, h = H[c], w = weit[c] + 1; if (w > bis) break; for (let k = 0; k < 8; k++) { const n = feld(i + DI[k], j + DJ[k], h); if (n < 0 || von[n] >= 0) continue; von[n] = c; weit[n] = w; reihe[e++] = n; } } this.felder = e; }
}
/* Das nächste brauchbare Feld bei einem Punkt */
function nah(o, passt) { const i = Math.floor((o.x - X0) / F), j = Math.floor((o.z - Z0) / F); let best = -1, bd = 9; for (let r = 0; r <= 3 && best < 0; r++) for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { if (Math.max(Math.abs(u), Math.abs(v)) !== r) continue; const c = feld(i + u, j + v, o.y); if (c < 0) continue; const d = Math.hypot(X(c) - o.x, Z(c) - o.z); if (d < bd && passt(c, d)) { bd = d; best = c; } } return best; }
const FLUTEN = [new Flut(), new Flut()], WEITEN = [44, 30, 20, 13, 8, 5, 3, 2, 1];
const flut = (ziel, uhr) => { let f = FLUTEN.find(f => Math.hypot(f.fuer.x - ziel.x, f.fuer.z - ziel.z) < 3 && Math.abs(f.fuer.y - ziel.y) < 1.5); const d = f && Math.hypot(f.fuer.x - ziel.x, f.fuer.z - ziel.z); if (!f || ((d > .35 || f.lage !== tueren()) && uhr - f.neu > .5)) { f ||= FLUTEN[FLUTEN[0].dran < FLUTEN[1].dran ? 0 : 1]; f.fluten(ziel, uhr); } f.dran = uhr; return f; };
/* Wohin als Nächstes? gerade(o, ziel, y): Kommt man geradewegs hin? Ergebnis: der fernste Punkt des Wegs, für den das gilt, oder null */
export function imHaus(o, y, ziel, uhr, gerade) { const f = flut(ziel, uhr), von = f.von, O = { x: o.x, z: o.z, y }; let c = nah(O, (c, d) => von[c] >= 0 && (d < .2 || gerade(o, { x: X(c), z: Z(c) }, y))); if (c < 0) c = nah(O, c => von[c] >= 0); if (c < 0) return null;
  const l = [c]; while (l.length <= WEITEN[0] && von[c] !== c) l.push(c = von[c]); for (const w of WEITEN) { if (w >= l.length && w !== WEITEN[0]) continue; const p = l[Math.min(w, l.length - 1)], z = { x: X(p), z: Z(p), y: H[p] }; if (gerade(o, z, y)) return z; } const p = l[Math.min(1, l.length - 1)]; return { x: X(p), z: Z(p), y: H[p] }; }
/* Wie weit ist es zu Fuß? In Metern, oder Infinity */
export const fussweg = (o, ziel, uhr) => { const f = flut(ziel, uhr), c = nah(o, c => f.von[c] >= 0); return c < 0 ? Infinity : f.weit[c] * F * 1.12; };
/* Alles einmal vermessen: beim Laden, damit es später nicht stockt, und für Prüfungen */
export const vermessen = (von = VORM_HAUS) => { FLUTEN[0].fluten(von, -1e9, 400); return FLUTEN[0]; };
export const FELD = { F, NF, X, Z, H, imFeld: (f, x, z, y) => nah({ x, z, y }, c => f.von[c] >= 0) };
