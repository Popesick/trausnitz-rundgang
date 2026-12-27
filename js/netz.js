// Netzbaukasten: wachsende Puffer und der "Block" - ein gerundeter, verbeulter, angeschlagener Quader. Aus ihm entstehen Steine, Balken, Bretter und Ziegel.
import { wuerfel, rausch, klemm } from './zufall.js';

/* Je Ecke: Ort, Normale, UV, dazu acht Bytes Zustand für den Shader:
   d = [Kante (abgewetzt), offen (0 = tief in der Fuge), Moos-Neigung, Zufall je Teil]   e = [Pfützentiefe, Ton, Sonder, Wind] */
export class Netz {
  constructor(n = 4096) { this.o = new Float32Array(n * 3); this.n = new Int16Array(n * 4); this.t = new Float32Array(n * 2); this.d = new Uint8Array(n * 4); this.e = new Uint8Array(n * 4); this.i = new Uint32Array(n * 6); this.v = 0; this.k = 0; }
  platz(v, k) {
    const g = (a, z) => { if (a.length >= z) return a; const b = new a.constructor(Math.max(z, a.length * 2)); b.set(a); return b; };
    const V = this.v + v, K = this.k + k; this.o = g(this.o, V * 3); this.n = g(this.n, V * 4); this.t = g(this.t, V * 2); this.d = g(this.d, V * 4); this.e = g(this.e, V * 4); this.i = g(this.i, K);
  }
  ecke(x, y, z, nx, ny, nz, u, v, d0 = 0, d1 = 1, d2 = 0, d3 = 0, e0 = 0, e1 = .5, e2 = 0, e3 = 0) {
    const k = this.v++, a = k * 3, b = k * 4; this.o[a] = x; this.o[a + 1] = y; this.o[a + 2] = z; const l = 32767 / (Math.hypot(nx, ny, nz) || 1); this.n[b] = nx * l; this.n[b + 1] = ny * l; this.n[b + 2] = nz * l;
    this.t[k * 2] = u; this.t[k * 2 + 1] = v; const f = q => q <= 0 ? 0 : q >= 1 ? 255 : q * 255; this.d[b] = f(d0); this.d[b + 1] = f(d1); this.d[b + 2] = f(d2); this.d[b + 3] = f(d3); this.e[b] = f(e0); this.e[b + 1] = f(e1); this.e[b + 2] = f(e2); this.e[b + 3] = f(e3); return k;
  }
  drei(a, b, c) { this.i[this.k++] = a; this.i[this.k++] = b; this.i[this.k++] = c; }
  get ecken() { return this.v; }
  get dreiecke() { return this.k / 3; }
}

/* Gitterfläche: f(s,t) -> [x,y,z], s und t laufen 0..1. z(s,t) liefert optional Zustandsbytes. Vorderseite: dS x dT. */
export function flaeche(N, ns, nt, f, { uv = (s, t, p) => [s, t], z = null, um = false } = {}) {
  N.platz((ns + 1) * (nt + 1), ns * nt * 6); const p = new Float32Array((ns + 3) * (nt + 3) * 3), W = nt + 3;
  for (let i = -1; i <= ns + 1; i++) for (let j = -1; j <= nt + 1; j++) { const q = f(i / ns, j / nt), a = ((i + 1) * W + j + 1) * 3; p[a] = q[0]; p[a + 1] = q[1]; p[a + 2] = q[2]; }
  const b0 = N.v, q = um ? -1 : 1;
  for (let i = 0; i <= ns; i++) for (let j = 0; j <= nt; j++) {
    const a = ((i + 1) * W + j + 1) * 3, l = a - W * 3, r = a + W * 3, u = a - 3, o = a + 3;
    const sx = p[r] - p[l], sy = p[r + 1] - p[l + 1], sz = p[r + 2] - p[l + 2], tx = p[o] - p[u], ty = p[o + 1] - p[u + 1], tz = p[o + 2] - p[u + 2], P = [p[a], p[a + 1], p[a + 2]], t = uv(i / ns, j / nt, P), w = z ? z(i / ns, j / nt, P) : [];
    N.ecke(P[0], P[1], P[2], q * (sy * tz - sz * ty), q * (sz * tx - sx * tz), q * (sx * ty - sy * tx), t[0], t[1], ...w);
  }
  for (let i = 0; i < ns; i++) for (let j = 0; j < nt; j++) { const a = b0 + i * (nt + 1) + j, b = a + nt + 1; if (um) { N.drei(a, a + 1, b); N.drei(b, a + 1, b + 1); } else { N.drei(a, b, a + 1); N.drei(b, b + 1, a + 1); } }
}

/* Drehkörper: Profil [[r, y], ...] um die Achse durch c. fn(p, winkel, k) darf den Punkt noch verschieben. */
export function dreh(N, c, profil, seg, { A = [1, 0, 0], B = [0, 1, 0], C = [0, 0, 1], uvs = 1, id = .5, z = null, fn = null } = {}) {
  const L = [0]; for (let i = 1; i < profil.length; i++) L.push(L[i - 1] + Math.hypot(profil[i][0] - profil[i - 1][0], profil[i][1] - profil[i - 1][1]));
  const ges = L[L.length - 1], n = profil.length - 1, R = Math.max(...profil.map(q => q[0]));
  flaeche(N, n, seg, (s, t) => { const x = klemm(s * n, 0, n), i = Math.min(n - 1, Math.floor(x)), f = s < 0 ? s * n : s > 1 ? 1 + (s - 1) * n : x - i, a = profil[s < 0 ? 0 : i], b = profil[(s < 0 ? 0 : i) + 1], r = Math.max(1e-5, a[0] + (b[0] - a[0]) * f), y = a[1] + (b[1] - a[1]) * f, w = t * Math.PI * 2; let q = [Math.cos(w) * r, y, Math.sin(w) * r]; if (fn) q = fn(q, w, s) || q; return [0, 1, 2].map(k => c[k] + A[k] * q[0] + B[k] * q[1] + C[k] * q[2]); },
    { um: false, uv: (s, t) => { const x = s * n, i = Math.min(n - 1, Math.floor(x)); return [t * R * 6.283 * uvs + id * 7, (L[i] + (L[i + 1] - L[i]) * (x - i)) * uvs + id * 3]; }, z: z || (() => [0, 1, .2, id]) });
}

const achse = (h, r, rund, zelle) => { const l = rund === 2 ? [-h, -h + r * .4, -h + r] : [-h, -h + r], m = 2 * (h - r), n = Math.max(1, Math.round(m / zelle)); for (let i = 1; i < n; i++) l.push(-h + r + m * i / n); l.push(h - r); if (rund === 2) l.push(h - r * .4); l.push(h); return l; };
let saat = 1, FEIN = 1; export const saatSetzen = s => { saat = s; }, feinheit = f => { FEIN = f; }; // feinheit > 1: gröbere Steine für schwache Geräte
const E3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

export function block(N, o) {
  const [hx, hy, hz] = o.h, R = wuerfel(o.saat ?? saat++), r = Math.min(o.r ?? .02, hx * .9, hy * .9, hz * .9), rund = FEIN > 1.4 ? 1 : o.rund ?? 1, zl = (o.zelle ?? .12) * FEIN, [AX, AY, AZ] = o.A || E3, c = o.c || [0, 0, 0];
  const X = achse(hx, r, rund, zl), Y = achse(hy, r, rund, zl), Z = achse(hz, r, rund, zl), nx = X.length, ny = Y.length, nz = Z.length, id = o.id ?? R();
  const ej = o.ecke || 0, J = []; for (let i = 0; i < 24; i++) J.push(R.pm(ej));
  const schnitte = []; for (let i = 0; i < (o.bruch || 0); i++) { const s = () => R() < .5 ? -1 : 1, w = Math.floor(R() * 3), n = [s() * R.zw(.35, 1), s() * R.zw(.35, 1), s() * R.zw(.35, 1)]; if (R() < .55) n[w] *= .12; const l = Math.hypot(...n); for (let k = 0; k < 3; k++) n[k] /= l; schnitte.push([...n, Math.abs(n[0]) * hx + Math.abs(n[1]) * hy + Math.abs(n[2]) * hz - R.zw(.35, 1) * (o.bt ?? .03) - r * .45]); }
  const rau = o.rau ?? .008, rf = o.rf ?? 5, sx = R() * 99, sy = R() * 99, sz = R() * 99, vorn = o.vorn, ohne = o.ohne || 0, G = o.G || (G0.fill(-1, 0, nx * ny * nz), G0);
  if (nx * ny * nz > G0.length) throw Error('Block zu fein');
  const PX = [], PN = [], PW = [], PO = [], PP = []; // Punkte, Normalensumme, Kante, offen, Pfütze
  const punkt = (i, j, k) => {
    const g = i + nx * (j + ny * k); if (G[g] >= 0) return G[g];
    let x = X[i], y = Y[j], z = Z[k]; const qx = klemm(x, r - hx, hx - r), qy = klemm(y, r - hy, hy - r), qz = klemm(z, r - hz, hz - r); let dx = x - qx, dy = y - qy, dz = z - qz; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
    x = qx + dx * r; y = qy + dy * r; z = qz + dz * r; let kante = klemm((1 - Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz))) * 3.4), bruch = 0;
    for (const s of schnitte) { const t = x * s[0] + y * s[1] + z * s[2] - s[3]; if (t > 0) { const w = t * (.93 + .5 * rausch(x * 14 + sx, y * 14, z * 14)); x -= s[0] * w; y -= s[1] * w; z -= s[2] * w; kante = Math.max(kante * .5, .75); bruch = 1; } }
    if (rau) { const a = rausch(x * rf + sx, y * rf + sy, z * rf + sz) * rau * 1.5 + rausch(x * rf * 2.7 + sy, y * rf * 2.7 + sz, z * rf * 2.7 + sx) * rau * .8; x += dx * a; y += dy * a; z += dz * a; }
    if (ej) { const u = (x / hx + 1) / 2, v = (y / hy + 1) / 2, w = (z / hz + 1) / 2; let a = 0, b = 0, d = 0; for (let e = 0; e < 8; e++) { const m = (e & 1 ? u : 1 - u) * (e & 2 ? v : 1 - v) * (e & 4 ? w : 1 - w); a += J[e * 3] * m; b += J[e * 3 + 1] * m; d += J[e * 3 + 2] * m; } x += a; y += b; z += d; }
    let offen = 1; if (vorn !== undefined) { const q = [x, y, z], ax = vorn >> 1, s = vorn & 1 ? -1 : 1, t = o.h[ax] - s * q[ax]; offen = klemm(1.12 - t / (r * 1.3 + .035)); }
    let p = [x, y, z]; if (o.warp) p = o.warp(p) || p; let w = [c[0] + AX[0] * p[0] + AY[0] * p[1] + AZ[0] * p[2], c[1] + AX[1] * p[0] + AY[1] * p[1] + AZ[1] * p[2], c[2] + AX[2] * p[0] + AY[2] * p[1] + AZ[2] * p[2]], pf = 0; if (o.nach) { pf = o.nach(w, dy) || 0; }
    const m = PW.length; PX.push(w[0], w[1], w[2]); PN.push(0, 0, 0); PW.push(kante); PO.push(offen); PP.push(pf, x, y, z); G[g] = m; return m;
  };
  const S = [nx, ny, nz], seiten = [], uvs = o.uvs ?? .55, frei = o.maser === undefined;
  for (let f = 0; f < 6; f++) {
    if (ohne >> f & 1) continue; const a = f >> 1, neg = f & 1, b = (a + 1) % 3, d = (a + 2) % 3, nb = S[b], nd = S[d], ix = new Array(3); ix[a] = neg ? 0 : S[a] - 1; const e = [];
    for (let i = 0; i < nb; i++) for (let j = 0; j < nd; j++) { ix[b] = i; ix[d] = j; e.push(punkt(ix[0], ix[1], ix[2])); }
    const D = []; for (let i = 0; i < nb - 1; i++) for (let j = 0; j < nd - 1; j++) { const A = i * nd + j, B = A + nd; if (neg) D.push(A, A + 1, B, B, A + 1, B + 1); else D.push(A, B, A + 1, B, B + 1, A + 1); }
    for (let q = 0; q < D.length; q += 3) { const A = e[D[q]] * 3, B = e[D[q + 1]] * 3, C = e[D[q + 2]] * 3, ux = PX[B] - PX[A], uy = PX[B + 1] - PX[A + 1], uz = PX[B + 2] - PX[A + 2], vx = PX[C] - PX[A], vy = PX[C + 1] - PX[A + 1], vz = PX[C + 2] - PX[A + 2], n0 = uy * vz - uz * vy, n1 = uz * vx - ux * vz, n2 = ux * vy - uy * vx; for (const K of [A, B, C]) { PN[K] += n0; PN[K + 1] += n1; PN[K + 2] += n2; } }
    seiten.push([a, b, d, e, D]);
  }
  let vz = 0, kz = 0; for (const s of seiten) { vz += s[3].length; kz += s[4].length; } N.platz(vz, kz); const ton = o.ton ?? R(), moos = o.moos ?? .3, dr = R() * 6.283, cd = Math.cos(dr), sd = Math.sin(dr);
  for (const [a, b, d, e, D] of seiten) {
    const b0 = N.v, ou = R() * 5, ov = R() * 5; // jeder Stein nimmt einen eigenen Ausschnitt der Textur: keine sichtbare Wiederholung
    for (const m of e) { const l = m * 4 + 1; let u = PP[l + b] * uvs, v = PP[l + d] * uvs, sonder = o.sonder || 0; if (frei) { const t = u * cd - v * sd; v = u * sd + v * cd; u = t; } else if (o.maser === b) { const t = u; u = v; v = t; } else if (o.maser === a) { sonder = Math.max(sonder, .5); }
      N.ecke(PX[m * 3], PX[m * 3 + 1], PX[m * 3 + 2], PN[m * 3], PN[m * 3 + 1], PN[m * 3 + 2], u + ou, v + ov, PW[m], PO[m], moos, id, PP[m * 4], ton, sonder, o.wind || 0); }
    for (const q of D) N.i[N.k++] = b0 + q;
  }
}
const G0 = new Int32Array(1 << 17).fill(-1);
