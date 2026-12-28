// Wegsuche für die Prüfungen: Findet jemand zu Fuß überall hin? Am Boden: ein grobes Netz um das Ziel, von ihm aus geflutet. Über Treppen, Wehrgang und Lauben: das Knotennetz aus boeden.js.
// In den Räumen: das Netz aus hausnetz.js. Er geht zum fernsten Punkt des Weges, den er in gerader Linie erreicht.
import { hoehe, geht } from '../js/welt.js'; import { KNOTEN, steht } from '../js/boeden.js'; import { imHaus, imHausnetz, VORM_HAUS } from './hausnetz.js';
const W = 72, H = W / 2, RAD = .34; // Felder zu 1 m
const ort = k => ({ x: k.x, z: -k.y, y: k.h });
export class Weg {
  // Alle Toten teilen sich drei geflutete Netze, denn meist wollen sie zum selben Ziel
  static netze = Array.from({ length: 3 }, () => ({ von: new Int32Array(W * W), h: new Float32Array(W * W), x0: 0, z0: 0, fuer: { x: 1e9, y: 0, z: 0 }, neu: -1e9, dran: -1e9 })); static reihe = new Int32Array(W * W); static uhr = 0;
  constructor() { this.nimm(Weg.netze[0]); }
  nimm(N) { this.von = N.von; this.h = N.h; this.x0 = N.x0; this.z0 = N.z0; N.dran = Weg.uhr; }
  suchen(z) { let N = null; for (const n of Weg.netze) if (Math.hypot(n.fuer.x - z.x, n.fuer.z - z.z) < 3 && Math.abs(n.fuer.y - z.y) < 2) { N = n; break; } const weit = N && Math.hypot(N.fuer.x - z.x, N.fuer.z - z.z); if (!N || (weit > .3 && Weg.uhr - N.neu > .6)) { N ||= Weg.netze.reduce((a, b) => a.dran < b.dran ? a : b); this.fluten(z, N); } this.nimm(N); }
  fluten(z, N) { const { von, h } = N, reihe = Weg.reihe; N.fuer = { x: z.x, y: z.y ?? 0, z: z.z }; N.neu = Weg.uhr; N.x0 = Math.floor(z.x) - H; N.z0 = Math.floor(z.z) - H; this.x0 = N.x0; this.z0 = N.z0; von.fill(-1); let a = 0, e = 0; const s = H * W + H; von[s] = s; h[s] = z.y; reihe[e++] = s; while (a < e) { const q = reihe[a++], i = q % W, j = q / W | 0; for (let k = 0; k < 8; k++) { const di = [1, -1, 0, 0, 1, 1, -1, -1][k], dj = [0, 0, 1, -1, 1, -1, 1, -1][k], u = i + di, v = j + dj; if (u < 0 || v < 0 || u >= W || v >= W) continue; const p = v * W + u; if (von[p] >= 0) continue; const x = this.x0 + u + .5, zz = this.z0 + v + .5, y = hoehe(x, zz, h[q] + .5, true); if (Math.abs(y - h[q]) > 1.1 || !geht(x, zz, y + .3, RAD) || !geht(x - di * .5, zz - dj * .5, y + .3, RAD)) continue; von[p] = q; h[p] = y; reihe[e++] = p; } } }
  gerade(a, b, y, rad = RAD - .06) { const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(l / .3); let h = y; for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n, g = hoehe(x, z, h + .5, true); if (Math.abs(g - h) > .5 || !geht(x, z, g + .3, i === n ? .1 : rad)) return false; h = g; } return b.y === undefined || Math.abs(h - b.y) < .9; }
  // Wohin als Nächstes? Gibt das Ziel selbst zurück, wenn der Weg frei ist, und null, wenn es keinen gibt
  naechster(o, y, ziel, dt) {
    Weg.uhr += dt; const d = Math.hypot(o.x - ziel.x, o.z - ziel.z); if (d < 14 && Math.abs(y - ziel.y) < 2.5 && this.gerade(o, ziel, y)) return ziel;
    const hier = steht(o.x, -o.z, y), dort = steht(ziel.x, -ziel.z, ziel.y); if (hier?.raum || dort?.raum) return this.zimmer(o, y, hier, ziel); return this.draussen(o, y, hier, ziel, dort) || (imHausnetz({ x: o.x, z: o.z, y }) && imHausnetz(ziel) ? this.zimmer(o, y, hier, ziel) : null); }
  draussen(o, y, hier, ziel, dort) { return hier || dort ? this.treppauf(o, y, hier, ziel, dort) : this.boden(o, y, ziel); }
  /* Einer von beiden ist im Haus. Wer von weit her kommt, sucht zuerst die Tür am Hof, und dorthin geht auch, wer hinauswill. Neu nachgesehen wird, wenn er fast da ist, sonst zehnmal in der Sekunde */
  zimmer(o, y, hier, ziel) { const da = imHausnetz({ x: o.x, z: o.z, y }), l = this.letzt; if (!da) return this.draussen(o, y, hier, VORM_HAUS, null); if (l && l.p && l.uhr <= Weg.uhr && Weg.uhr - l.uhr < .1 && Math.hypot(l.p.x - o.x, l.p.z - o.z) > .5 && Math.hypot(l.zx - ziel.x, l.zz - ziel.z) < 1) return l.p;
    const p = imHaus(o, y, imHausnetz(ziel) ? ziel : VORM_HAUS, Weg.uhr, (a, b, h) => this.gerade(a, b, h, .27)); this.letzt = { p, uhr: Weg.uhr, zx: ziel.x, zz: ziel.z }; return p; }
  /* Kürzeste Wege aller Knoten zum Ziel, dann den ersten nehmen, den man geradewegs erreicht, und so weit vorgreifen, wie die Sicht reicht */
  treppauf(o, y, hier, ziel, dort) {
    const w = KNOTEN.map(() => Infinity), nach = KNOTEN.map(() => null), offen = new Set(); for (const k of KNOTEN) { const l = Math.hypot(k.x - ziel.x, -k.y - ziel.z, k.h - ziel.y); if (dort ? k.b.includes(dort.i) && Math.abs(k.h - ziel.y) < 2.6 : k.unten) { w[k.i] = dort ? l : l * 1.3; offen.add(k); } }
    while (offen.size) { let k = null; for (const q of offen) if (!k || w[q.i] < w[k.i]) k = q; offen.delete(k); for (const [n, l] of k.zu) if (w[k.i] + l < w[n.i] - 1e-6) { w[n.i] = w[k.i] + l; nach[n.i] = k; offen.add(n); } }
    let k = null, best = Infinity; for (const q of KNOTEN) { if (w[q.i] === Infinity || (hier ? !q.b.includes(hier.i) || Math.abs(q.h - y) > 2.6 : !q.unten)) continue; const l = Math.hypot(q.x - o.x, -q.y - o.z), g = w[q.i] + l * (hier ? 1 : 1.3); if (g < best && (!hier || l < .5 || this.gerade(o, ort(q), y))) { best = g; k = q; } } if (!k) return hier ? null : this.boden(o, y, ziel);
    if (!hier && !(Math.hypot(k.x - o.x, -k.y - o.z) < 14 && this.gerade(o, ort(k), y))) return this.boden(o, y, ort(k));
    if (!dort && hier?.unten && Math.abs(y - hier.ya) < .07) return this.boden(o, y, ziel); // unten angekommen
    let z = k; for (let i = 0; i < 12 && nach[z.i]; i++) { const n = nach[z.i]; if (!this.gerade(o, ort(n), y)) break; z = n; }
    if (!nach[z.i]) { if (dort && Math.hypot(z.x - o.x, -z.y - o.z) < .5) return ziel; } else if (z === k && Math.hypot(k.x - o.x, -k.y - o.z) < .35) return ort(nach[k.i]);
    return ort(z); }
  boden(o, y, ziel) { this.suchen(ziel); if (Math.hypot(o.x - ziel.x, o.z - ziel.z) < 14 && this.gerade(o, ziel, y)) return ziel;
    const i = Math.floor(o.x) - this.x0, j = Math.floor(o.z) - this.z0, l = []; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const q = (j + v) * W + i + u; if (i + u >= 0 && j + v >= 0 && i + u < W && j + v < W && this.von[q] >= 0) l.push([Math.hypot(this.x0 + i + u + .5 - o.x, this.z0 + j + v + .5 - o.z), q]); } if (!l.length) return null; l.sort((a, b) => a[0] - b[0]); let p = (l.find(([d, q]) => d < .1 || this.gerade(o, { x: this.x0 + q % W + .5, z: this.z0 + (q / W | 0) + .5 }, y)) || l[0])[1]; // das nächste Feld, das er wirklich erreicht
    if (Math.hypot(this.x0 + p % W + .5 - o.x, this.z0 + (p / W | 0) + .5 - o.z) < .15) p = this.von[p]; let best = p; for (let k = 0; k < 9; k++) { const q = this.von[p]; if (q === p) break; p = q; const z = { x: this.x0 + p % W + .5, z: this.z0 + (p / W | 0) + .5 }; if (this.gerade(o, z, y)) best = p; else if (k > 3) break; } return { x: this.x0 + best % W + .5, z: this.z0 + (best / W | 0) + .5 }; }
}
