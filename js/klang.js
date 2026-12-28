// Alles Hörbare. Wind, Laub, Tropfen, Laternenfeuer, Türen und Hall werden hier berechnet; Schritte, Schnallen und Stoff sind Aufnahmen aus klang/klang.mp3.
// Der Klang schaut nur zu: schritt() liest nach jedem Bild ab, welcher Fuß aufgesetzt hat und was die Tür treibt. So bleibt alles synchron zum Bild.
import { hoehe, imTor, hallig, verdeckt, abstand, pfuetze, belag, worauf, D as BODEN, TUER, drinnen } from './welt.js';
import { BRUNNENHAUS } from './plan.js';
import { BRUNN } from './boeden.js';
import { PLATZ } from './licht.js';
import { klemm, sanft, misch, rausch } from './zufall.js';

const RATE = 44100, zw = (a, b) => a + (b - a) * Math.random(), ZWEI = Math.PI * 2;
const puffer = (sek, kan, mal, rate = RATE) => { const n = Math.round(sek * rate), b = new AudioBuffer({ length: n, numberOfChannels: kan, sampleRate: rate }); for (let c = 0; c < kan; c++) mal(b.getChannelData(c), n, c); return b; };
// Schleife ohne Naht: etwas mehr erzeugen und das Ende über den Anfang blenden
const schleife = (sek, kan, mal, rate = RATE) => puffer(sek, kan, (a, n, c) => { const u = Math.round(rate * .5), l = new Float32Array(n + u); mal(l, n + u, c); for (let i = 0; i < n; i++) a[i] = i < u ? l[i] * Math.sqrt(i / u) + l[n + i] * Math.sqrt(1 - i / u) : l[i]; }, rate);
const blase = (a, i0, f, tau, v, steigt = 1.2) => { let w = 0; for (let i = 0, n = Math.min(a.length - i0, tau * RATE * 6 | 0); i < n; i++) { const t = i / RATE; w += ZWEI * f * (1 + steigt * t / tau * .12) / RATE; a[i0 + i] += Math.sin(w) * v * Math.exp(-t / tau) * Math.min(1, i / 25); } }; // ein Tropfen klingt, weil unter ihm eine Luftblase schwingt

function backen() { // alles Berechnete einmal beim Laden
  const B = {};
  B.wind = schleife(8, 2, (a, n) => { let y = 0; for (let i = 0; i < n; i++) { y += .116 * (Math.random() * 2 - 1 - y); a[i] = y * 2.3; } });
  // Laub: dichtes, weiches Rauschen, das langsam auf und ab geht. Einzelne kurze Körner klängen nach Rasseln statt nach Blättern
  B.laub = schleife(9, 1, (a, n) => { let y = 0, z = 0, q = 0, e = 0, f = 0; for (let i = 0; i < n; i++) { const r = Math.random() * 2 - 1; y += .42 * (r - y); q += .42 * (y - q); z += .13 * (q - z); if (i % 64 === 0) { e += .035 * (Math.random() * 2 - 1 - e); f += .035 * (e - f); } a[i] = (q - z) * klemm(1 + f * 5, .35, 1.65); } });
  B.feuer = schleife(5, 1, (a, n) => { let y = 0, z = 0; for (let i = 0; i < n; i++) { y += .018 * (Math.random() * 2 - 1 - y); z += .0006 * (Math.random() * 2 - 1 - z); a[i] = y * (1 + z * 40) * 1.4; } for (let k = 0; k < 42; k++) { const i0 = Math.random() * n | 0, v = Math.random() ** 3 * .8, l = zw(40, 260); let q = 0; for (let i = 0; i < l * 5 && i0 + i < n; i++) { const r = Math.random() * 2 - 1; q += .5 * (r - q); a[i0 + i] += (r - q) * v * Math.exp(-i / l); } } });
  B.tropf = [0, 1, 2, 3, 4, 5].map(k => puffer(.22, 1, a => { for (let i = 0; i < 90; i++) a[i] += zw(-.12, .12) * (1 - i / 90); blase(a, 60 + zw(0, 500) | 0, 620 * 1.27 ** k * zw(.95, 1.05), zw(.012, .026), .5); }));
  B.tick = [0, 1, 2].map(k => puffer(.05, 1, (a, n) => { let y = 0; for (let i = 0; i < n; i++) { const r = Math.random() * 2 - 1; y += (.25 + .12 * k) * (r - y); a[i] = y * Math.exp(-i / 190) * .8; } }));
  B.platsch = [0, 1, 2, 3].map(() => puffer(.55, 1, (a, n) => { let u = 0, v = 0; const f = zw(.9, 1.15); for (let i = 0; i < n; i++) { const t = i / RATE, w = ZWEI * misch(750, 2100, klemm(t / .2)) * f / RATE; u += w * (Math.random() * 2 - 1 - u * .9 - v); v += w * u; a[i] = u * Math.min(1, t / .007) * Math.exp(-t / .085) * .55; } for (let k = 0; k < 12; k++) blase(a, zw(.015, .3) * RATE | 0, zw(520, 2300), zw(.006, .018), zw(.04, .2)); }));
  // Bohlen über dem Leeren: ein dumpfer Schlag mit ein paar Eigentönen des Bretts. Jede Bohle klingt etwas anders
  B.bohle = [0, 1, 2, 3, 4].map(() => puffer(.34, 1, (a, n) => { const f = zw(88, 118), M = [[f, .055, .62], [f * zw(2.1, 2.5), .034, .34], [f * zw(3.9, 4.6), .020, .20], [f * zw(6.4, 7.6), .011, .12]]; let y = 0; for (let i = 0; i < n; i++) { const t = i / RATE; y += .22 * (Math.random() * 2 - 1 - y); let s = y * .5 * Math.exp(-t / .006); for (const [q, tau, v] of M) s += Math.sin(ZWEI * q * t * (1 - .1 * Math.min(1, t / .05))) * v * Math.exp(-t / tau); a[i] = s * Math.min(1, t / .0012) * .8; } }));
  // Knarren: Das Holz haftet und rutscht, jeder Ruck stößt die Tür an. Die Rucke folgen einander mal schneller, mal langsamer
  B.knarz = [0, 1].map(k => puffer(1.75, 1, (a, n) => { const H = [[zw(430, 520), .022, .5], [zw(840, 980), .013, .42], [zw(1500, 1750), .007, .3], [zw(2500, 2900), .004, .16]].map(([f, tau, v]) => ({ w: ZWEI * f / RATE, d: Math.exp(-1 / (tau * RATE)), v, x: 0, y: 0 })); let ph = 0, r = 0; for (let i = 0; i < n; i++) { const t = i / n; if (i % 512 === 0) r = zw(-1, 1); ph += (k ? 34 + 46 * Math.sin(Math.PI * t ** .8) : 58 - 26 * t + 12 * Math.sin(t * 17)) * (1 + .12 * r) / RATE; let s = 0, st = 0; if (ph >= 1) { ph -= 1; st = zw(.55, 1); } for (const h of H) { const x = h.x * Math.cos(h.w) - h.y * Math.sin(h.w) + st * h.v, y = h.x * Math.sin(h.w) + h.y * Math.cos(h.w); h.x = x * h.d; h.y = y * h.d; s += h.y; } a[i] = s * Math.sin(Math.PI * t ** .6) ** .7 * .55; } }));
  // Schloss: der Riegel schlägt zweimal kurz an Eisen
  B.riegel = puffer(.42, 1, (a, n) => { for (const [t0, v, g] of [[.004, .5, 1.12], [.15, 1, 1]]) for (let i = t0 * RATE | 0; i < n; i++) { const t = i / RATE - t0; a[i] += v * (.34 * Math.sin(ZWEI * 1180 * g * t) * Math.exp(-t / .020) + .22 * Math.sin(ZWEI * 2730 * g * t) * Math.exp(-t / .012) + .16 * Math.sin(ZWEI * 4310 * g * t) * Math.exp(-t / .006) + .5 * Math.sin(ZWEI * 165 * t) * Math.exp(-t / .028) + (Math.random() - .5) * .5 * Math.exp(-t / .003)); } });
  return B;
}

// Hall: ein paar frühe Rückwürfe von den Mauern, dann ein Schweif, der oben schneller verklingt als unten
const hallraum = (rate, sek, rt, von, bis, wuerfe, schweif, hell) => puffer(sek, 2, (a, n) => { let y = 0, z = 0; for (let i = 0; i < n; i++) { const t = i / rate, r = Math.random() * 2 - 1, k = misch(hell, .07, klemm(t / rt)); y += k * (r - y); z += .012 * (y - z); a[i] = (y - z) * schweif * Math.exp(-6.9 * t / rt) * sanft(von * .5, bis, t); } for (let k = 0; k < wuerfe; k++) { const t = misch(von, bis, (k + Math.random()) / wuerfe), i0 = t * rate | 0, v = (Math.random() < .5 ? -1 : 1) * Math.exp(-3 * t / bis) * zw(.4, 1); for (let i = 0; i < 40; i++) a[i0 + i] += v * Math.exp(-i / 9) * .6; } }, rate); // ein Hallraum muss genau die Abtastrate der Ausgabe haben

export async function klangLaden(ort) { // Tonband und Tafel holen; fehlt es, bleiben die berechneten Klänge
  const A = window.OfflineAudioContext; if (!A || !window.AudioContext) return null; const D = { ...backen(), toene: {}, band: null, versatz: 0 };
  try {
    const [t, b] = await Promise.all(['klang.json', 'klang.mp3'].map(async (n, i) => { const a = await fetch(ort + n); if (!a.ok) throw new Error(n + ' fehlt'); return i ? a.arrayBuffer() : a.json(); })), band = await new A(1, 1, RATE).decodeAudioData(b), a = band.getChannelData(0); let i0 = 0;
    for (let i = 0; i < .28 * band.sampleRate; i++) if (Math.abs(a[i]) > Math.abs(a[i0])) i0 = i; D.versatz = klemm(i0 / band.sampleRate - t.marke, -.02, .1); D.band = band; for (const n in t.toene) { const k = n.replace(/\d+$/, ''); (D.toene[k] ||= []).push(t.toene[n]); }
  } catch (e) { console.log('Ohne Aufnahmen: ' + e.message); } return D;
}

// Windstärke zu einer Zeit, 0 bis 1
export const boe = z => klemm(.42 + 1.1 * rausch(z * .13, 1.7, 0) + .5 * rausch(z * .47, 9.2, 0));

class Quelle { // ein Ort in der Welt: gedämpft durch Wände, mit Richtung und Abstand, dazu Anteile an beiden Hallräumen
  constructor(K, fein, nah = 1.7, roll = 1.15) { const c = K.c; this.K = K; this.nah = nah; this.roll = roll; this.ein = c.createGain(); this.dumpf = c.createBiquadFilter(); this.dumpf.type = 'lowpass'; this.dumpf.frequency.value = 18000; this.dumpf.Q.value = .4; const p = this.pan = c.createPanner(); p.panningModel = fein ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = nah; p.rolloffFactor = roll; this.s = c.createGain(); this.t = c.createGain(); this.ein.connect(this.dumpf); this.dumpf.connect(p); p.connect(K.welt); this.dumpf.connect(this.s).connect(K.strasse); this.dumpf.connect(this.t).connect(K.tor); }
  setz(p, sofort) { // Hall nimmt mit dem Abstand langsamer ab als der direkte Ton, darum klingt Fernes halliger
    const K = this.K, h = K.ohrOrt, d = Math.hypot(p.x - h.x, p.y - h.y, p.z - h.z), t = hallig(p.x, p.z, p.y - 1.5), w = verdeckt(p, h), f = this.nah / (this.nah + .42 * Math.max(0, d - this.nah)), n = K.c.currentTime, g = (q, v) => sofort ? (q.cancelScheduledValues(n), q.setValueAtTime(v, n)) : q.setTargetAtTime(v, n, .05), P = this.pan;
    if (P.positionX) { P.positionX.value = p.x; P.positionY.value = p.y; P.positionZ.value = p.z; } else P.setPosition(p.x, p.y, p.z); const T = Math.max(t, K.imTor); g(this.dumpf.frequency, 18000 * (650 / 18000) ** w); g(this.s.gain, .34 * f * (1 - .75 * T)); g(this.t.gain, .75 * f * T * (1 - .5 * w)); return this.ein; }
}

export class Klang {
  constructor(c, D, { fein = true, laut = .8 } = {}) { // c: AudioContext (oder beim Prüfen ein OfflineAudioContext), D: aus klangLaden
    this.c = c; this.D = D; const G = v => { const g = c.createGain(); g.gain.value = v; return g; }, F = (art, f, q) => { const b = c.createBiquadFilter(); b.type = art; b.frequency.value = f; b.Q.value = q; return b; };
    // Welt -> Lautstärke -> Begrenzer
    const grenze = c.createDynamicsCompressor(); grenze.threshold.value = -9; grenze.knee.value = 6; grenze.ratio.value = 10; grenze.attack.value = .003; grenze.release.value = .16; this.aus = G(laut * laut); this.aus.connect(grenze).connect(c.destination); this.welt = G(1); this.welt.connect(this.aus);
    const hall = (b, v) => { const h = c.createConvolver(); h.buffer = b; const g = G(v); h.connect(g).connect(this.aus); return h; }; this.strasse = hall(hallraum(c.sampleRate, 1.0, .95, .014, .11, 13, .55, .50), 1); this.tor = hall(hallraum(c.sampleRate, 1.7, 1.55, .004, .035, 18, 1, .62), 1);
    this.ich = [-.13, .13].map(v => { const g = G(1), p = c.createStereoPanner(); p.pan.value = v; g.connect(p).connect(this.welt); return g; }); this.ichS = G(.2); this.ichT = G(0); for (const g of this.ich) { g.connect(this.ichS); g.connect(this.ichT); } this.ichS.connect(this.strasse); this.ichT.connect(this.tor);
    this.ohrOrt = { x: 0, y: 0, z: 0 }; this.imTor = 0; this.orte = Array.from({ length: 6 }, () => new Quelle(this, fein)); this.pfuetzen = Array.from({ length: 4 }, () => new Quelle(this, false, 1.2, 1.1)); this.n = this.np = 0; this.letzt = {};
    // Dauerklänge
    const lauf = (b, ab, tempo = 1) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = tempo; s.start(0, ab); return s; }; this.w = { tief: F('bandpass', 260, .55), hoch: F('bandpass', 1300, .5), pfeif: F('bandpass', 430, 3), gt: G(0), gh: G(0), gp: G(0), laub: G(0) }; const w = this.w, s1 = lauf(D.wind, 0), s2 = lauf(D.wind, 3.1, 1.31); s1.connect(w.tief).connect(w.gt).connect(this.welt); s2.connect(w.hoch).connect(w.gh).connect(this.welt); s1.connect(w.pfeif).connect(w.gp).connect(this.welt);
    const fest = ([x, y, z], nah, roll) => { const p = c.createPanner(); p.panningModel = 'equalpower'; p.refDistance = nah; p.rolloffFactor = roll; if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z); p.connect(this.welt); return p; }; this.krone = fest([0, 50, 0], 4, 1.1); lauf(D.laub, 0).connect(w.laub).connect(this.krone); this.feuer = PLATZ.map((l, i) => { const g = G(0), p = fest([0, -99, 0], .55, 1.5); lauf(D.feuer, i, .88 + .07 * i).connect(g).connect(p); return { g, p, l: null }; });
    this.zeit = zw(0, 60); this.tropfZeit = 1; this.windZeit = 0; this.vor = { gang: null }; this.zaehler = {}; }
  laut(v) { this.aus.gain.setTargetAtTime(v * v, this.c.currentTime, .03); }

  /* ---- Einzelne Töne ---- */
  ton(name, ziel, laut = 1, tempo = 1, wann = 0, laenge = 9) { // eine Aufnahme aus der Reihe, nie zweimal dieselbe hintereinander
    this.zaehler[name] = (this.zaehler[name] || 0) + 1; const r = this.D.toene[name]; if (!r) return null; let i = Math.random() * r.length | 0; if (r.length > 1 && i === this.letzt[name]) i = (i + 1) % r.length; this.letzt[name] = i; const s = this.c.createBufferSource(), g = this.c.createGain(), [ab, d] = r[i], n = this.c.currentTime + wann, l = Math.min(d, laenge * tempo); s.buffer = this.D.band; s.playbackRate.value = tempo; g.gain.setValueAtTime(laut, n); if (l < d) { g.gain.setValueAtTime(laut, n + l / tempo * .6); g.gain.linearRampToValueAtTime(0, n + l / tempo); } s.connect(g).connect(ziel); s.start(n, ab + this.D.versatz, l); return { s, g, dauer: d / tempo }; }
  eigen(name, ziel, laut = 1, tempo = 1, wann = 0) { this.zaehler[name] = (this.zaehler[name] || 0) + 1; const b = this.D[name], s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = Array.isArray(b) ? b[Math.random() * b.length | 0] : b; s.playbackRate.value = tempo; g.gain.value = laut; s.connect(g).connect(ziel); s.start(this.c.currentTime + wann); }
  bei(p) { return this.orte[this.n = (this.n + 1) % this.orte.length].setz(p, true); }

  /* ---- Nach jedem Bild ---- */
  schritt(dt, ich, kam) {
    const c = this.c, n = c.currentTime, e = kam.matrixWorld.elements, h = c.listener, o = this.ohrOrt; o.x = e[12]; o.y = e[13]; o.z = e[14]; if (h.positionX) { h.positionX.value = o.x; h.positionY.value = o.y; h.positionZ.value = o.z; h.forwardX.value = -e[8]; h.forwardY.value = -e[9]; h.forwardZ.value = -e[10]; h.upX.value = e[4]; h.upY.value = e[5]; h.upZ.value = e[6]; } else { h.setPosition(o.x, o.y, o.z); h.setOrientation(-e[8], -e[9], -e[10], e[4], e[5], e[6]); }
    if (!dt) return; this.zeit += dt; this.imTor = hallig(o.x, o.z, o.y - 1.6); const weich = (q, v, t = .12) => q.setTargetAtTime(v, n, t); weich(this.ichS.gain, .2 * (1 - .8 * this.imTor)); weich(this.ichT.gain, .45 * this.imTor);
    this.orteSuchen(dt, weich); this.umgebung(dt, weich); this.selbst(ich); this.brunnenhaus(dt); }

  brunnenhaus(dt) { // Schloss, Türblatt und der Tropfen, der tief unten im Schacht aufschlägt
    const T = TUER, A = this.vorT ||= { auf: T.auf, soll: T.soll, tropf: 2 }, p = { x: T.mitte[0], y: T.y + 1.1, z: T.mitte[1] }; if (A.soll !== T.soll) { if (T.soll && T.auf < .01) this.eigen('riegel', this.bei(p), .5, zw(.95, 1.05)); A.knarz = true; }
    if (T.auf !== A.auf) { if (A.knarz) { A.knarz = false; this.eigen('knarz', this.bei({ x: T.x, y: T.y + 1.3, z: T.z }), .42, zw(.92, 1.08)); } if (T.auf === 0) { this.eigen('bohle', this.bei(p), 1.1, .72); this.eigen('riegel', this.bei(p), .5, zw(.9, 1), .32); } else if (T.auf === 1) this.eigen('bohle', this.bei(p), .5, .9); } A.auf = T.auf; A.soll = T.soll;
    const K = BRUNNENHAUS.kranz, b = this.brunnen ||= BRUNN.p(K[0], K[1]), q = { x: b[0], y: T.y + .3, z: -b[1] }, o = this.ohrOrt; if (Math.hypot(q.x - o.x, q.z - o.z) > 9) return; if ((A.tropf -= dt) < 0) { A.tropf = zw(2.2, 6.5); const v = zw(.5, .62), z = this.bei(q); this.eigen('tropf', z, .34, v); this.eigen('tropf', z, .12, v, .14); if (abstand(o.x, o.z, o.y - 1.6) > -1 && hallig(o.x, o.z, o.y - 1.6) > .5) this.eigen('tropf', this.tor, .30, v, .02); } }

  orteSuchen(dt, weich) { // Laternenfeuer sitzt auf den fünf nächsten Laternen, das Laub rauscht im nächsten großen Baum
    const o = this.ohrOrt, setz = (p, x, y, z, t = .4) => { if (p.positionX) { weich(p.positionX, x, t); weich(p.positionY, y, t); weich(p.positionZ, z, t); } else p.setPosition(x, y, z); }; this.feuer.forEach((f, i) => { const { l, an } = PLATZ[i]; if (l && l !== f.l) { f.l = l; setz(f.p, ...l.p, .005); } weich(f.g.gain, .24 * an, .2); });
    if ((this.baumZeit = (this.baumZeit ?? 0) - dt) < 0) { const erst = this.baum === undefined; this.baumZeit = 1; let b = -1, d = 1e9; const B = BODEN.baum; for (let i = 0; i < B.length; i += 4) if (B[i + 2] > 600) { const q = Math.hypot(B[i] / 10 - o.x, B[i + 1] / 10 - o.z); if (q < d) { d = q; b = i; } } this.baum = b; if (b >= 0) { const x = B[b] / 10, z = B[b + 1] / 10; setz(this.krone, x, hoehe(x, z) + B[b + 2] / 100 * .6, z, erst ? .005 : 1.2); } } }

  umgebung(dt, weich) { // Böen aus zwei langsamen Wellen; auf freien Plätzen weht es stärker als zwischen den Mauern
    const w = this.w, o = this.ohrOrt, b = boe(this.zeit), drin = this.drin = drinnen(o.x, o.z, o.y), frei = drin ? .22 : (1 - .55 * this.imTor) * (.75 + .45 * sanft(1.5, 4.8, abstand(o.x, o.z, o.y))); /* in den Räumen hört man den Wind nur durch die Mauern */ if ((this.windZeit -= dt) < 0) { this.windZeit = .1; const wind = (q, v) => weich(q, v, .25); wind(w.gt.gain, (.035 + .11 * b) * frei); wind(w.tief.frequency, 190 + 260 * b); wind(w.gh.gain, .035 * b * b * frei); wind(w.hoch.frequency, 900 + 1100 * b); wind(w.gp.gain, .11 * this.imTor * b * b); wind(w.pfeif.frequency, 330 + 190 * b); wind(w.laub.gain, (.02 + .12 * b) * (drin ? .08 : 1 - .6 * this.imTor)); }
    if (!drin && (this.tropfZeit -= dt) < 0) { this.tropfZeit = -Math.log(1 - Math.random()) * .62; const tor = imTor(o.x, o.z) > .3; let p = null; for (let i = 0; i < 80 && !p; i++) { const w = zw(0, ZWEI), r = zw(1.5, tor ? 4 : i < 20 ? 13 : 28), x = o.x + Math.cos(w) * r, z = o.z + Math.sin(w) * r, a = abstand(x, z, o.y); if (a > (tor ? .1 : .15) && a < (tor ? 2 : .8)) p = { x, y: hoehe(x, z, o.y), z }; } if (p) this.eigen(Math.random() < (tor ? .5 : .72) ? 'tropf' : 'tick', this.pfuetzen[this.np = (this.np + 1) % 4].setz(p, true), .06 + .32 * Math.random() ** 2, zw(.85, 1.2)); } } // von den Traufen und in den Torgängen

  selbst(ich) {
    const v = Math.hypot(ich.vx, ich.vz), renn = sanft(2.6, 4.4, v), A = this.vor, k = Math.floor((ich.gang - 2.0) / Math.PI);
    if (A.gang !== null && k > A.gang && v > .4) { // Aufsetzen, wenn der Blick am tiefsten ist
      const s = this.ich[k & 1], auf = worauf(ich.x, ich.z, ich.y + .3), nass = !auf && pfuetze(ich.x, ich.z) > .45 && !this.imTor, weichB = 1 - .55 * belag(ich.x, ich.z, ich.y), l = (.25 + .15 * klemm(v / 4.6)) * (1.55 - weichB) * .95; this.ton('schritt', s, l * (nass ? .5 : 1), zw(.93, 1.07)); this.ton('stiefel', s, l * (this.imTor > .4 ? 1.15 : .8), zw(.86, .98)); if (auf === 'holz') this.eigen('bohle', s, l * 1.35, zw(.9, 1.15)); if (nass) this.eigen('platsch', s, .20 + .16 * renn, zw(.85, 1.12)); if (Math.random() < .35 + .65 * renn) this.ton('schnalle', s, .035 + .06 * renn, zw(.9, 1.25), zw(0, .05)); if (renn > .5) this.ton('stoff', s, .06, zw(1.1, 1.3)); }
    A.gang = k; }
}
