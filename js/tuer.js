// Die Tür des Brunnenhauses: geht auf und zu, hält an, wenn jemand im Weg steht, und lässt sich abschließen. Damit kein Spion das Wasser vergiftet.
import { TUER } from './welt.js';
import { strecke } from './ebene.js';

const nah = (o, auf) => { const alt = TUER.auf; TUER.auf = auf; const d = strecke(o.x, o.z, [TUER.x, TUER.z], TUER.ende()).d; TUER.auf = alt; return d; };
/* Ein Schritt der Bewegung. wer: alle, die im Weg stehen können ({x, z}). Ergebnis: Hat sich das Blatt bewegt? */
export function tuerSchritt(dt, wer = []) {
  if (TUER.warte > 0) { TUER.warte -= dt; return false; } const weg = TUER.soll - TUER.auf; if (!weg) return false;
  const v = Math.max(-.62, Math.min(.62, weg * 5)), neu = Math.abs(weg) < .004 ? TUER.soll : TUER.auf + Math.sign(weg) * Math.min(Math.abs(weg), Math.max(.05, Math.abs(v)) * dt);
  TUER.klemmt = wer.some(o => { const a = nah(o, TUER.auf), b = nah(o, neu); return b < .33 && b < a; }); if (TUER.klemmt) return false; TUER.auf = neu; return true;
}
/* Schlüssel drehen: Beim Öffnen schnappt erst das Schloss, dann schwingt die Tür. */
export function tuerTaste() { TUER.soll = TUER.soll ? 0 : 1; TUER.warte = TUER.soll && TUER.auf < .01 ? .38 : 0; }
/* Steht jemand so davor (oder drinnen), dass er sie bedienen kann? */
export function anDerTuer(ich) { const [x, z] = TUER.mitte, dx = x - ich.x, dz = z - ich.z, d = Math.hypot(dx, dz); return d < 2.3 && Math.abs(ich.y - TUER.y) < 1 && (d < .9 || (-Math.sin(ich.dreh) * dx - Math.cos(ich.dreh) * dz) / d > .25); }
/* Lage des Türblatts im Raum als 4×4-Matrix (spaltenweise) */
export function tuerLage(m) { const [x, z] = TUER.ende(), X = (x - TUER.x) / TUER.breit, Z = (z - TUER.z) / TUER.breit; return m.set(X, 0, -Z, TUER.x, 0, 1, 0, TUER.y + .03, Z, 0, X, TUER.z, 0, 0, 0, 1); }
