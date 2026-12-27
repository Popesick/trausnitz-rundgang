// Ein Blatt oder ein Zweigbild: zwei an der Mittelrippe geknickte Hälften, am Stiel p, längs a, quer b.
import { misch } from './zufall.js';
const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function blatt(N, p, a, b, l, br, f, { kn = .25, n0 = null, wind = 1, ton = .5, id = .5, rolle = 0 } = {}) {
  const n = kreuz(b, a), v = N.v; N.platz(6, 12); const q = n0 || n; const E = (s, t, h, dn) => { const k = h + rolle * t * t; N.ecke(p[0] + b[0] * s * br + a[0] * t * l + n[0] * k * l, p[1] + b[1] * s * br + a[1] * t * l + n[1] * k * l, p[2] + b[2] * s * br + a[2] * t * l + n[2] * k * l, q[0] - b[0] * dn, q[1] - b[1] * dn, q[2] - b[2] * dn, misch(f[0], f[2], s + .5), misch(f[1], f[3], t), 0, 1, 0, id, 0, ton, 0, wind); };
  E(-.5, 0, kn * .5, kn); E(0, 0, 0, 0); E(.5, 0, kn * .5, -kn); E(-.5, 1, kn * .5, kn); E(0, 1, 0, 0); E(.5, 1, kn * .5, -kn);
  N.drei(v, v + 1, v + 3); N.drei(v + 1, v + 4, v + 3); N.drei(v + 1, v + 2, v + 4); N.drei(v + 2, v + 5, v + 4);
}
