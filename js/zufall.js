// Zufall mit festem Startwert und Rauschen. Alles hier ist wiederholbar: Browser und Lichtbäcker bauen exakt dieselbe Welt.
export function wuerfel(saat) {
  let a = (saat * 2654435761) >>> 0;
  const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.zw = (a, b) => a + (b - a) * r();
  r.pm = a => (r() * 2 - 1) * a;
  r.wahl = l => l[Math.floor(r() * l.length)];
  return r;
}
const P = new Uint8Array(512);
{ const r = wuerfel(77), q = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } for (let i = 0; i < 512; i++) P[i] = q[i & 255]; }
const gr = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return (h & 1 ? -u : u) + (h & 2 ? -v : v); };
export function rausch(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z;
  const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), w = z * z * z * (z * (z * 6 - 15) + 10);
  const xi = X & 255, yi = Y & 255, zi = Z & 255, A = P[xi] + yi, AA = P[A] + zi, AB = P[A + 1] + zi, B = P[xi + 1] + yi, BA = P[B] + zi, BB = P[B + 1] + zi;
  const l = (t, a, b) => a + t * (b - a);
  return l(w, l(v, l(u, gr(P[AA], x, y, z), gr(P[BA], x - 1, y, z)), l(u, gr(P[AB], x, y - 1, z), gr(P[BB], x - 1, y - 1, z))),
    l(v, l(u, gr(P[AA + 1], x, y, z - 1), gr(P[BA + 1], x - 1, y, z - 1)), l(u, gr(P[AB + 1], x, y - 1, z - 1), gr(P[BB + 1], x - 1, y - 1, z - 1))));
}
export const fbm = (x, y, z, n = 4) => { let s = 0, a = .5; for (let i = 0; i < n; i++) { s += a * rausch(x, y, z); x = x * 2.03 + 11.3; y = y * 2.03 + 5.7; z = z * 2.03 + 3.1; a *= .5; } return s; };
export const klemm = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const sanft = (a, b, x) => { x = klemm((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const misch = (a, b, t) => a + (b - a) * t;
