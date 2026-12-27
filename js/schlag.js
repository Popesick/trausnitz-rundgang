// Haltung und Bewegung der Waffe: Atmen, Gehen, Nachziehen hinter der Maus, Rennen und der Schlag (Ausholen, Hieb, Treffer, Rückführung).
import * as T from '../lib/three.module.js';
import { klemm, sanft, misch } from './zufall.js';
import { GELENK, ARM } from './hand.js';
const E = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'));
// Lage aus Klingenrichtung und Richtung der führenden Schneide (Knöchelseite), beides im Kamera-Raum: +x rechts, +y oben, -z nach vorn
const K = (kl, vor) => { const y = new T.Vector3(...kl).normalize(), z = new T.Vector3(...vor).multiplyScalar(-1); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y, z), y, z)); }, V = (...a) => new T.Vector3(...a);
const RUHE = { o: V(.190, -.172, -.335), q: E(.16, -.60, .72) }, RENN = { o: V(.20, -.25, -.36), q: E(.30, -.30, 1.02) };
const ELLBOGEN = V(.33, -.44, .06), ARMR = V(...ARM), GEL = V(...GELENK);
// Handlage im Hieb: die Knöchel zeigen vom Ellbogen weg, um "roll" zur Bewegungsrichtung hin verdreht. So bleibt das Handgelenk in seinen Grenzen.
const H = (o, kl, vor, roll = .35) => { const d = o.clone().sub(ELLBOGEN).normalize().multiplyScalar(1 - roll).addScaledVector(V(...vor).normalize(), roll); return K(kl, d.toArray()); };
const P = (t, o, kl, vor, roll) => [t, V(...o), H(V(...o), kl, vor, roll)];
const HIEB = [
  [0, RUHE.o, RUHE.q],
  P(.17, [.25, -.07, -.38], [.02, .95, .30], [-.35, .2, -.9]),       // ausholen: hoch und nach hinten
  P(.27, [.27, -.03, -.36], [.26, .84, .48], [-.40, -.1, -.9]),
  P(.34, [.19, -.04, -.47], [-.12, .82, -.56], [-.50, -.45, -.74]),  // Hieb schräg herunter
  P(.395, [.07, -.13, -.55], [-.52, .42, -.74], [-.55, -.80, -.2]),  // Treffer
  P(.48, [-.04, -.225, -.50], [-.84, -.16, -.52], [-.30, -.90, .3], .25), // durchziehen
  P(.60, [-.03, -.275, -.45], [-.88, -.26, -.40], [-.25, -.85, .45], .2),
  P(.80, [.11, -.28, -.38], [-.74, .52, -.42], [-.45, -.5, -.6], .3), // zurück
  [1.0, RUHE.o, RUHE.q],
];
export const DAUER = 1.0, TREFFER = .395;
export class Waffe {
  constructor() { this.t = -1; this.lagX = 0; this.lagY = 0; this.vX = 0; this.vY = 0; this.renn = 0; this.halt = 0; this.stoss = 0; this.getroffen = false; this.m = new T.Matrix4(); this.ma = new T.Matrix4(); this.o = new T.Vector3(); this.q = new T.Quaternion(); this.fall = 0; }
  schlagen() { if (this.t < 0 || this.t > .74) { this.t = 0; this.getroffen = false; this.halt = 0; return true; } return false; }
  maus(dx, dy) { this.vX += dx * .0016; this.vY += dy * .0016; }
  hieb(t) { let i = 0; while (i < HIEB.length - 2 && t > HIEB[i + 1][0]) i++; const [a, oa, qa] = HIEB[i], [b, ob, qb] = HIEB[i + 1]; let f = klemm((t - a) / (b - a)); f = i === 0 || i === 1 ? 1 - (1 - f) ** 2 : i === 2 ? f * f : i === 3 ? f : i >= 6 ? f * f * (3 - 2 * f) : 1 - (1 - f) ** 1.6; this.o.lerpVectors(oa, ob, f); this.q.slerpQuaternions(qa, qb, f); }
  schritt(dt, kam, gang, tempo, zeit, pruefe) { // liefert true im Augenblick des Treffers
    let treffer = false; if (this.t >= 0) { if (this.halt > 0) this.halt -= dt; else this.t += dt / DAUER * (this.t > .3 && this.t < .42 ? .92 : 1); if (!this.getroffen && this.t >= TREFFER) { this.getroffen = true; if (pruefe()) { treffer = true; this.halt = .055; this.stoss = 1; } } if (this.t >= 1) this.t = -1; }
    this.vX *= Math.exp(-dt * 16); this.vY *= Math.exp(-dt * 16); const k = 1 - Math.exp(-dt * 9); this.lagX += (klemm(this.vX * 2.4, -.16, .16) - this.lagX) * k; this.lagY += (klemm(this.vY * 2.4, -.13, .13) - this.lagY) * k; this.stoss *= Math.exp(-dt * 11);
    const geh = klemm(tempo / 2.3), rn = sanft(2.9, 4.3, tempo); this.renn += (rn - this.renn) * (1 - Math.exp(-dt * 7)); const schlag = this.t >= 0; if (schlag) this.hieb(this.t); else { this.o.copy(RUHE.o).lerp(RENN.o, this.renn); this.q.copy(RUHE.q).slerp(RENN.q, this.renn); }
    const w = gang, g = geh * (schlag ? .35 : 1) * (1 + this.renn * .9), at = Math.sin(zeit * 1.5) * .0032 * (1 - geh * .6); // Achterschlag im Gehen, Atmen im Stehen
    this.o.x += Math.sin(w) * .011 * g + this.lagX * .22; this.o.y += -Math.abs(Math.cos(w)) * .012 * g + .006 * g + at + this.lagY * .18; this.o.z += Math.cos(w * 2) * .004 * g + this.stoss * .035;
    this.q.premultiply(E(this.lagY * .9 + Math.sin(w * 2) * .010 * g + at * 1.2 + this.stoss * .10, this.lagX * 1.2 + Math.sin(w) * .012 * g, -this.lagX * .7 + Math.sin(w + .6) * .020 * g));
    // Unterarm beugt sich im Handgelenk zum Ellbogen hin, höchstens etwa 70 Grad
    const d = ELLBOGEN.clone().sub(GEL.clone().applyQuaternion(this.q).add(this.o)).normalize().applyQuaternion(this.q.clone().invert()), b = new T.Quaternion().setFromUnitVectors(ARMR, d), w0 = 2 * Math.acos(klemm(Math.abs(b.w))); this.beuge = w0; if (w0 > 1.2) b.slerp(new T.Quaternion(), 1 - 1.2 / w0);
    this.ma.makeRotationFromQuaternion(b); this.ma.setPosition(GEL.clone().sub(GEL.clone().applyQuaternion(b))); this.m.compose(this.o, this.q, new T.Vector3(1, 1, 1)).premultiply(kam.matrixWorld); this.ma.premultiply(this.m); return treffer; }
}
