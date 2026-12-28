// Blätter, die aus den Kronen segeln.
import * as T from '../lib/three.module.js';
import { Netz } from './netz.js';
import { blatt } from './blatt.js';
import { wuerfel } from './zufall.js';
import { U } from './stoffe.js';

export function fallendeBlaetter(szene, stoff, orte, anzahl = 420) {
  const B = new Netz(), R = wuerfel(515), m = [], bilder = [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [1, 2]].map(([i, j]) => [(i + .06) / 6, 1 - (j + .985) / 3, (i + .94) / 6, 1 - (j + .02) / 3]);
  for (let i = 0; i < anzahl; i++) { const l = R.zw(.12, .18); blatt(B, [0, 0, -l / 2], [0, 0, 1], [1, 0, 0], l, l * .92, R.wahl(bilder), { kn: R.zw(.15, .45), wind: 1, ton: R.zw(.3, .8), id: R() }); const o = R.wahl(orte), q = [o[0] + R.pm(3), o[1] + R.pm(3), R(), 1 / R.zw(9, 16)]; for (let k = 0; k < 6; k++) m.push(...q); }
  const g = new T.BufferGeometry(), a = (n, arr, s, norm) => g.setAttribute(n, new T.BufferAttribute(arr, s, norm)); a('position', B.o.slice(0, B.v * 3), 3); a('normal', B.n.slice(0, B.v * 4), 4, true); a('uv', B.t.slice(0, B.v * 2), 2); a('d', B.d.slice(0, B.v * 4), 4, true); a('e', B.e.slice(0, B.v * 4), 4, true); a('mitte', new Float32Array(m), 4); g.setIndex(new T.BufferAttribute(B.i.slice(0, B.k), 1));
  const n = new T.Mesh(g, stoff); n.frustumCulled = false; n.matrixAutoUpdate = false; szene.add(n); return n;
}
