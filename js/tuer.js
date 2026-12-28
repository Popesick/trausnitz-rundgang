// Die Tür des Brunnenhauses: geht auf und zu, hält an, wenn jemand im Weg steht, und lässt sich abschließen. Damit kein Spion das Wasser vergiftet.
import { TUER, RIEGEL } from './welt.js';
import { strecke } from './ebene.js';

const nah = (o, auf, T) => { const alt = T.auf; T.auf = auf; const d = strecke(o.x, o.z, [T.x, T.z], T.ende()).d; T.auf = alt; return d; };
/* Ein Schritt der Bewegung. wer: alle, die im Weg stehen können ({x, z}). Ergebnis: Hat sich das Blatt bewegt? */
export function tuerSchritt(dt, wer = [], T = TUER) {
  if (T.warte > 0) { T.warte -= dt; return false; } const weg = T.soll - T.auf; if (!weg) return false;
  const v = Math.max(-.62, Math.min(.62, weg * 5)), neu = Math.abs(weg) < .004 ? T.soll : T.auf + Math.sign(weg) * Math.min(Math.abs(weg), Math.max(.05, Math.abs(v)) * dt);
  T.klemmt = wer.some(o => { const a = nah(o, T.auf, T), b = nah(o, neu, T); return b < .33 && b < a; }); if (T.klemmt) return false; T.auf = neu; return true;
}
/* Schlüssel drehen: Beim Öffnen schnappt erst das Schloss, dann schwingt die Tür. */
export function tuerTaste() { TUER.soll = TUER.soll ? 0 : 1; TUER.warte = TUER.soll && TUER.auf < .01 ? .38 : 0; }
/* Steht jemand so davor (oder drinnen), dass er sie bedienen kann? */
export function anDerTuer(ich) { const [x, z] = TUER.mitte, dx = x - ich.x, dz = z - ich.z, d = Math.hypot(dx, dz); return d < 2.3 && Math.abs(ich.y - TUER.y) < 1 && (d < .9 || (-Math.sin(ich.dreh) * dx - Math.cos(ich.dreh) * dz) / d > .25); }
/* Lage des Türblatts im Raum als 4×4-Matrix (spaltenweise) */
export function tuerLage(m, T = TUER) { const [x, z] = T.ende(), X = (x - T.x) / T.breit, Z = (z - T.z) / T.breit; return m.set(X, 0, -Z, T.x, 0, 1, 0, T.y + .03, Z, 0, X, T.z, 0, 0, 0, 1); }

/* ---- Die verriegelte Tür vom Rittersaal zur Laube ---- */
/* 'innen': Hier lässt sich der Balken wegnehmen. 'aussen': Man steht davor und kommt nicht hinein */
export function amRiegel(o) { const R = RIEGEL; if (!R.zu || Math.abs(o.y - R.y) > 1) return ''; const dx = R.mitte[0] - o.x, dz = R.mitte[1] - o.z, d = Math.hypot(dx, dz), innen = R.innen(o) > 0; if (d > (innen ? 1.9 : 2.3) || (d > .6 && (-Math.sin(o.dreh) * dx - Math.cos(o.dreh) * dz) / d < .3)) return ''; return innen ? 'innen' : 'aussen'; }
export function entriegeln() { if (!RIEGEL.zu) return false; RIEGEL.zu = false; RIEGEL.warte = 1.05; RIEGEL.soll = 1; return true; }
/* Der Balken: Erst hebt er sich aus den Haken, dann steht er neben der Tür an der Wand. Ergebnis: Hat er sich bewegt? */
export function balkenSchritt(dt) { const R = RIEGEL; if (R.zu || R.weg >= 1) return false; R.weg = Math.min(1, R.weg + dt / .95); return true; }
const eben = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
/* Lage des Balkens: x läuft längs, der Ursprung ist seine Mitte */
export function balkenLage(m) { const R = RIEGEL, t = R.weg, auf = eben(0, .3, t), hin = eben(.28, 1, t), w = hin * 1.45, L = R.b + .46, [dx, dz] = R.d, [nx, nz] = R.n, c = Math.cos(w), s = Math.sin(w), seit = -hin * (R.b / 2 + .42), vor = .125 + auf * (1 - hin) * .10 + hin * .10, h = 1.24 + auf * .13 * (1 - hin) + hin * (L / 2 * Math.sin(1.45) + .03 - 1.24), kipp = hin * .10, X = [-dx * c - nx * kipp, s, -dz * c - nz * kipp], l = Math.hypot(...X); for (let i = 0; i < 3; i++) X[i] /= l; const N = [nx, 0, nz], Y = [N[1] * X[2] - N[2] * X[1], N[2] * X[0] - N[0] * X[2], N[0] * X[1] - N[1] * X[0]], Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]; return m.set(X[0], Y[0], Z[0], R.mitte[0] + dx * seit + nx * vor, X[1], Y[1], Z[1], R.y + h, X[2], Y[2], Z[2], R.mitte[1] + dz * seit + nz * vor, 0, 0, 0, 1); }
