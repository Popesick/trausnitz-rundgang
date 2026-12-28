// Haltung der beiden leeren Hände: Sie hängen locker, schwingen im Gehen gegeneinander und greifen nach der Tür.
// Alles ist für die rechte Hand beschrieben, die linke rechnet genauso und wird am Ende gespiegelt.
import * as T from '../lib/three.module.js';
import { klemm, sanft } from './zufall.js';
import { GELENK, ARM } from './hand.js';
const V = (...a) => new T.Vector3(...a), E = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ')), ELLBOGEN = V(.30, -.52, .10), ARMR = V(...ARM), GEL = V(...GELENK), EINS = V(1, 1, 1);
// Unterarm: beugt sich im Handgelenk zum Ellbogen hin, höchstens etwa 70 Grad
function unterarm(o, q, ellbogen, aus) { const d = ellbogen.clone().sub(GEL.clone().applyQuaternion(q).add(o)).normalize().applyQuaternion(q.clone().invert()), b = new T.Quaternion().setFromUnitVectors(ARMR, d), w = 2 * Math.acos(klemm(Math.abs(b.w))); if (w > 1.2) b.slerp(new T.Quaternion(), 1 - 1.2 / w); aus.makeRotationFromQuaternion(b).setPosition(GEL.clone().sub(GEL.clone().applyQuaternion(b))).premultiply(new T.Matrix4().compose(o, q, EINS)); }
// Im Stehen hängen sie unter dem Bildrand, damit der Blick frei ist.
// Ruhe, Gehen, Rennen, Türgriff: Ort der Hand und Drehung (um x, y, z)
export const HALTUNG = { ruhe: [[.235, -.400, -.50], [-.30, .12, .75]], gehen: [[.215, -.292, -.53], [-.16, .18, .62]], rennen: [[.160, -.195, -.50], [.25, .50, .45]], tuer: [[.09, -.10, -.60], [.10, .10, .40]] };
export class Haende {
  constructor() { this.beide = [false, true].map(links => ({ links, m: new T.Matrix4(), ma: new T.Matrix4() })); this.lagX = this.lagY = this.vX = this.vY = this.geh = this.renn = 0; this.griff = -1; }
  maus(dx, dy) { this.vX += dx * .0016; this.vY += dy * .0016; }
  greif() { this.griff = 0; }
  schritt(dt, kam, gang, tempo, zeit) {
    this.vX *= Math.exp(-dt * 16); this.vY *= Math.exp(-dt * 16); const k = 1 - Math.exp(-dt * 9); this.lagX += (klemm(this.vX * 2.4, -.16, .16) - this.lagX) * k; this.lagY += (klemm(this.vY * 2.4, -.13, .13) - this.lagY) * k;
    const f = 1 - Math.exp(-dt * 5); this.geh += (klemm(tempo / 2.3) - this.geh) * f; this.renn += (sanft(2.7, 4.3, tempo) - this.renn) * f; if (this.griff >= 0 && (this.griff += dt) > 1.1) this.griff = -1;
    for (const h of this.beide) { const s = h.links ? -1 : 1, w = Math.sin(gang) * s, g = this.geh, r = this.renn, vor = w * (.055 + .05 * r) * g, zu = h.links || this.griff < 0 ? 0 : sanft(0, .32, this.griff) * (1 - sanft(.55, 1.1, this.griff)), atem = Math.sin(zeit * 1.5 + s) * .0035;
      const o = V(), q = new T.Quaternion(), zu_ = ([p, d], f, o2 = V(...p), q2 = E(...d)) => { o.lerp(o2, f); q.slerp(q2, f); }; zu_(HALTUNG.ruhe, 1); zu_(HALTUNG.gehen, g); zu_(HALTUNG.rennen, r); o.z -= vor; o.y += .022 * w * g + .030 * Math.max(0, w) * r + atem; q.multiply(E(.16 * w * g, 0, 0)); zu_(HALTUNG.tuer, zu);
      o.x += this.lagX * .22 * s; o.y += this.lagY * .18; q.premultiply(E(this.lagY * .7, this.lagX * .9 * s, 0));
      unterarm(o, q, ELLBOGEN, h.ma); h.m.compose(o, q, EINS); if (h.links) for (const M of [h.m, h.ma]) for (const i of [1, 2, 4, 8, 12]) M.elements[i] *= -1; h.m.premultiply(kam.matrixWorld); h.ma.premultiply(kam.matrixWorld); } }
}
/* Gegenstück für die linke Hand: dasselbe Netz, an der Mitte gespiegelt */
export function spiegeln(N) { for (let v = 0; v < N.v; v++) { N.o[v * 3] *= -1; N.n[v * 4] *= -1; } for (let i = 0; i < N.k; i += 3) { const t = N.i[i + 1]; N.i[i + 1] = N.i[i + 2]; N.i[i + 2] = t; } return N; }
