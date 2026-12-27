// Alles Hörbare. Wind, Laub, Tropfen, Laternenfeuer, Herzschlag und Hall werden hier berechnet; Schritte, Stahl und Stimme sind Aufnahmen aus klang/klang.mp3.
// Der Klang schaut dem Spiel nur zu: schritt() liest nach jedem Bild ab, welcher Fuß aufgesetzt hat und was der Zombie treibt. So bleibt alles synchron zum Bild.
import { hoehe, imTor, verdeckt, abstand, pfuetze, belag, D as BODEN, DINGE } from './welt.js';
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
  B.sausen = [0, 1, 2].map(k => puffer(.36, 1, (a, n) => { let u = 0, v = 0; for (let i = 0; i < n; i++) { const t = i / n, h = Math.exp(-(((t - .5) / .21) ** 2)), w = ZWEI * (240 + (900 + 170 * k) * h) / RATE; u += w * (Math.random() * 2 - 1 - u * .55 - v); v += w * u; a[i] = u * h * h * .8; } }));
  B.herz = puffer(.5, 1, a => { for (const [t0, v] of [[.01, .8], [.17, .55]]) { let w = 0; for (let i = 0; i < .3 * RATE; i++) { const t = i / RATE, h = v * Math.min(1, t / .006) * Math.exp(-t / .055); w += ZWEI * (46 + 34 * Math.exp(-t / .02)) / RATE; a[(t0 * RATE | 0) + i] += h * (Math.sin(w) + .45 * Math.sin(2 * w) + .22 * Math.sin(3 * w)) * .6; } } });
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
    const K = this.K, h = K.ohrOrt, d = Math.hypot(p.x - h.x, p.y - h.y, p.z - h.z), t = imTor(p.x, p.z), w = verdeckt(p, h), f = this.nah / (this.nah + .42 * Math.max(0, d - this.nah)), n = K.c.currentTime, g = (q, v) => sofort ? (q.cancelScheduledValues(n), q.setValueAtTime(v, n)) : q.setTargetAtTime(v, n, .05), P = this.pan;
    if (P.positionX) { P.positionX.value = p.x; P.positionY.value = p.y; P.positionZ.value = p.z; } else P.setPosition(p.x, p.y, p.z); const T = Math.max(t, K.imTor); g(this.dumpf.frequency, 18000 * (650 / 18000) ** w); g(this.s.gain, .34 * f * (1 - .75 * T)); g(this.t.gain, .75 * f * T * (1 - .5 * w)); return this.ein; }
}

export class Klang {
  constructor(c, D, { fein = true, laut = .8 } = {}) { // c: AudioContext (oder beim Prüfen ein OfflineAudioContext), D: aus klangLaden
    this.c = c; this.D = D; const G = v => { const g = c.createGain(); g.gain.value = v; return g; }, F = (art, f, q) => { const b = c.createBiquadFilter(); b.type = art; b.frequency.value = f; b.Q.value = q; return b; };
    // Welt -> Ohr (wird dumpf, wenn man verletzt ist) -> Lautstärke -> Begrenzer
    const grenze = c.createDynamicsCompressor(); grenze.threshold.value = -9; grenze.knee.value = 6; grenze.ratio.value = 10; grenze.attack.value = .003; grenze.release.value = .16; this.aus = G(laut * laut); this.aus.connect(grenze).connect(c.destination); this.ohr = F('lowpass', 20000, .3); this.ohr.connect(this.aus); this.welt = G(1); this.welt.connect(this.ohr);
    const hall = (b, v) => { const h = c.createConvolver(); h.buffer = b; const g = G(v); h.connect(g).connect(this.ohr); return h; }; this.strasse = hall(hallraum(c.sampleRate, 1.0, .95, .014, .11, 13, .55, .50), 1); this.tor = hall(hallraum(c.sampleRate, 1.7, 1.55, .004, .035, 18, 1, .62), 1);
    this.ich = [-.13, .13].map(v => { const g = G(1), p = c.createStereoPanner(); p.pan.value = v; g.connect(p).connect(this.welt); return g; }); this.ichS = G(.2); this.ichT = G(0); for (const g of this.ich) { g.connect(this.ichS); g.connect(this.ichT); } this.ichS.connect(this.strasse); this.ichT.connect(this.tor);
    this.ohrOrt = { x: 0, y: 0, z: 0 }; this.imTor = 0; this.mund = new Quelle(this, fein, 1.8, 1.0); this.orte = Array.from({ length: 6 }, () => new Quelle(this, fein)); this.pfuetzen = Array.from({ length: 4 }, () => new Quelle(this, false, 1.2, 1.1)); this.n = this.np = 0; this.letzt = {};
    // Dauerklänge
    const lauf = (b, ab, tempo = 1) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = tempo; s.start(0, ab); return s; }; this.w = { tief: F('bandpass', 260, .55), hoch: F('bandpass', 1300, .5), pfeif: F('bandpass', 430, 3), gt: G(0), gh: G(0), gp: G(0), laub: G(0) }; const w = this.w, s1 = lauf(D.wind, 0), s2 = lauf(D.wind, 3.1, 1.31); s1.connect(w.tief).connect(w.gt).connect(this.welt); s2.connect(w.hoch).connect(w.gh).connect(this.welt); s1.connect(w.pfeif).connect(w.gp).connect(this.welt);
    const fest = ([x, y, z], nah, roll) => { const p = c.createPanner(); p.panningModel = 'equalpower'; p.refDistance = nah; p.rolloffFactor = roll; if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z); p.connect(this.welt); return p; }; this.krone = fest([0, 50, 0], 4, 1.1); lauf(D.laub, 0).connect(w.laub).connect(this.krone); this.feuer = PLATZ.map((l, i) => { const g = G(0), p = fest([0, -99, 0], .55, 1.5); lauf(D.feuer, i, .88 + .07 * i).connect(g).connect(p); return { g, p, l: null }; });
    this.zeit = zw(0, 60); this.tropfZeit = 1; this.windZeit = 0; this.herzZeit = 0; this.vor = { t: -1, gang: null, wund: 0, aus: -1 }; this.zaehler = {}; }
  laut(v) { this.aus.gain.setTargetAtTime(v * v, this.c.currentTime, .03); }

  /* ---- Einzelne Töne ---- */
  ton(name, ziel, laut = 1, tempo = 1, wann = 0, laenge = 9) { // eine Aufnahme aus der Reihe, nie zweimal dieselbe hintereinander
    this.zaehler[name] = (this.zaehler[name] || 0) + 1; const r = this.D.toene[name]; if (!r) return null; let i = Math.random() * r.length | 0; if (r.length > 1 && i === this.letzt[name]) i = (i + 1) % r.length; this.letzt[name] = i; const s = this.c.createBufferSource(), g = this.c.createGain(), [ab, d] = r[i], n = this.c.currentTime + wann, l = Math.min(d, laenge * tempo); s.buffer = this.D.band; s.playbackRate.value = tempo; g.gain.setValueAtTime(laut, n); if (l < d) { g.gain.setValueAtTime(laut, n + l / tempo * .6); g.gain.linearRampToValueAtTime(0, n + l / tempo); } s.connect(g).connect(ziel); s.start(n, ab + this.D.versatz, l); return { s, g, dauer: d / tempo }; }
  eigen(name, ziel, laut = 1, tempo = 1, wann = 0) { this.zaehler[name] = (this.zaehler[name] || 0) + 1; const b = this.D[name], s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = Array.isArray(b) ? b[Math.random() * b.length | 0] : b; s.playbackRate.value = tempo; g.gain.value = laut; s.connect(g).connect(ziel); s.start(this.c.currentTime + wann); }
  bei(p) { return this.orte[this.n = (this.n + 1) % this.orte.length].setz(p, true); }

  /* ---- Der Hieb trifft: Fleisch, Holz oder Stein ---- */
  hieb(p, fleisch) {
    const o = this.bei(p); if (fleisch) { this.ton('fleisch', o, .85, zw(.72, .85)); this.ton('nass', o, .55, zw(.85, 1.05), .02); return; }
    if (DINGE.some(([x, z, r, h]) => Math.hypot(p.x - x, p.z - z) < r + .1 && p.y < hoehe(x, z) + h + .1)) { this.ton('fleisch', o, .9, zw(.92, 1.08)); this.ton('stahl', o, .10, zw(.8, .9)); return; }
    this.ton('stahl', o, .85, zw(.92, 1.08)); this.ton('stein', o, .35, zw(.9, 1.1), .03); }

  /* ---- Nach jedem Bild ---- */
  schritt(dt, ich, kam, waffe, Z) {
    const c = this.c, n = c.currentTime, e = kam.matrixWorld.elements, h = c.listener, o = this.ohrOrt; o.x = e[12]; o.y = e[13]; o.z = e[14]; if (h.positionX) { h.positionX.value = o.x; h.positionY.value = o.y; h.positionZ.value = o.z; h.forwardX.value = -e[8]; h.forwardY.value = -e[9]; h.forwardZ.value = -e[10]; h.upX.value = e[4]; h.upY.value = e[5]; h.upZ.value = e[6]; } else { h.setPosition(o.x, o.y, o.z); h.setOrientation(-e[8], -e[9], -e[10], e[4], e[5], e[6]); }
    if (!dt) return; this.zeit += dt; this.imTor = imTor(o.x, o.z); const weich = (q, v, t = .12) => q.setTargetAtTime(v, n, t); weich(this.ichS.gain, .2 * (1 - .8 * this.imTor)); weich(this.ichT.gain, .45 * this.imTor);
    this.orteSuchen(dt, weich); this.umgebung(dt, weich); this.selbst(dt, ich, waffe, weich); if (Z) this.untoter(dt, Z); }

  orteSuchen(dt, weich) { // Laternenfeuer sitzt auf den fünf nächsten Laternen, das Laub rauscht im nächsten großen Baum
    const o = this.ohrOrt, setz = (p, x, y, z, t = .4) => { if (p.positionX) { weich(p.positionX, x, t); weich(p.positionY, y, t); weich(p.positionZ, z, t); } else p.setPosition(x, y, z); }; this.feuer.forEach((f, i) => { const { l, an } = PLATZ[i]; if (l && l !== f.l) { f.l = l; setz(f.p, ...l.p, .005); } weich(f.g.gain, .24 * an, .2); });
    if ((this.baumZeit = (this.baumZeit ?? 0) - dt) < 0) { const erst = this.baum === undefined; this.baumZeit = 1; let b = -1, d = 1e9; const B = BODEN.baum; for (let i = 0; i < B.length; i += 4) if (B[i + 2] > 600) { const q = Math.hypot(B[i] / 10 - o.x, B[i + 1] / 10 - o.z); if (q < d) { d = q; b = i; } } this.baum = b; if (b >= 0) { const x = B[b] / 10, z = B[b + 1] / 10; setz(this.krone, x, hoehe(x, z) + B[b + 2] / 100 * .6, z, erst ? .005 : 1.2); } } }

  umgebung(dt, weich) { // Böen aus zwei langsamen Wellen; auf freien Plätzen weht es stärker als zwischen den Mauern
    const w = this.w, o = this.ohrOrt, b = boe(this.zeit), frei = (1 - .55 * this.imTor) * (.75 + .45 * sanft(1.5, 4.8, abstand(o.x, o.z, o.y))); if ((this.windZeit -= dt) < 0) { this.windZeit = .1; const wind = (q, v) => weich(q, v, .25); wind(w.gt.gain, (.035 + .11 * b) * frei); wind(w.tief.frequency, 190 + 260 * b); wind(w.gh.gain, .035 * b * b * frei); wind(w.hoch.frequency, 900 + 1100 * b); wind(w.gp.gain, .11 * this.imTor * b * b); wind(w.pfeif.frequency, 330 + 190 * b); wind(w.laub.gain, (.02 + .12 * b) * (1 - .6 * this.imTor)); }
    if ((this.tropfZeit -= dt) < 0) { this.tropfZeit = -Math.log(1 - Math.random()) * .62; const tor = this.imTor > .3; let p = null; for (let i = 0; i < 80 && !p; i++) { const w = zw(0, ZWEI), r = zw(1.5, tor ? 4 : i < 20 ? 13 : 28), x = o.x + Math.cos(w) * r, z = o.z + Math.sin(w) * r, a = abstand(x, z, o.y); if (a > (tor ? .1 : .15) && a < (tor ? 2 : .8)) p = { x, y: hoehe(x, z, o.y), z }; } if (p) this.eigen(Math.random() < (tor ? .5 : .72) ? 'tropf' : 'tick', this.pfuetzen[this.np = (this.np + 1) % 4].setz(p, true), .06 + .32 * Math.random() ** 2, zw(.85, 1.2)); } } // von den Traufen und in den Torgängen

  selbst(dt, ich, waffe, weich) {
    const v = Math.hypot(ich.vx, ich.vz), renn = sanft(2.6, 4.4, v), A = this.vor, k = Math.floor((ich.gang - 2.0) / Math.PI), mitte = this.ich[0];
    if (A.gang !== null && k > A.gang && v > .4) { // Aufsetzen, wenn der Blick am tiefsten ist
      const s = this.ich[k & 1], nass = pfuetze(ich.x, ich.z) > .45 && !this.imTor, weichB = 1 - .55 * belag(ich.x, ich.z, ich.y), l = (.25 + .15 * klemm(v / 4.6)) * (1.55 - weichB) * .95; this.ton('schritt', s, l * (nass ? .5 : 1), zw(.93, 1.07)); this.ton('stiefel', s, l * (this.imTor > .4 ? 1.15 : .8), zw(.86, .98)); if (nass) this.eigen('platsch', s, .20 + .16 * renn, zw(.85, 1.12)); if (Math.random() < .35 + .65 * renn) this.ton('schnalle', s, .035 + .06 * renn, zw(.9, 1.25), zw(0, .05)); if (renn > .5) this.ton('stoff', s, .06, zw(1.1, 1.3)); }
    A.gang = k; const t = waffe.t; if (t >= 0 && (A.t < 0 || t < A.t)) { this.ton('stoff', mitte, .10, zw(1.2, 1.4)); this.ton('schnalle', mitte, .06, zw(.9, 1.1), .05); } if (t >= .27 && A.t < .27 && A.t >= 0) { this.eigen('sausen', this.ich[1], .42, zw(.95, 1.1)); this.ton('luft', this.ich[1], .30, zw(.52, .62), .05); } A.t = t;
    if (ich.wund > A.wund + .1 && ich.ruhe < .5) { this.ton('plumps', mitte, .75, zw(.75, .9)); this.ton('fleisch', this.ich[1], .30, zw(.6, .7)); this.ton('schnalle', mitte, .22, zw(.8, 1)); this.ton('stoff', mitte, .30, zw(.9, 1.1)); } A.wund = ich.wund;
    if (ich.aus >= .75 && A.aus < .75 && A.aus >= 0) { this.ton('plumps', mitte, .9, .62); this.ton('stoff', mitte, .4, .8); this.ton('schnalle', mitte, .3, .8, .04); } A.aus = ich.aus; const fern = ich.aus < 0 ? 0 : sanft(.35, 1.4, ich.aus) * (1 - sanft(1.9, 3, ich.aus)); weich(this.ohr.frequency, 20000 * (520 / 20000) ** Math.max(sanft(.22, 1, ich.zeig), fern), .06); weich(this.welt.gain, 1 - .8 * fern);
    if (ich.zeig > .28) { if ((this.herzZeit -= dt) < 0) { this.herzZeit = misch(.95, .58, klemm(ich.zeig)); this.eigen('herz', this.aus, .75 * sanft(.24, .8, ich.zeig)); } } else this.herzZeit = 0; }

  /* ---- Der Zombie ---- */
  rede(name, laut, tempo, wann = 0) { // nur eine Stimme zur Zeit; der Mund geht mit
    if (this.stimme) { const { s, g } = this.stimme, n = this.c.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n + wann, .03); s.stop(n + wann + .2); } const t = this.ton(name, this.mund.ein, laut, tempo, wann); this.stimme = t; this.mundT = -wann; this.mundD = t ? t.dauer : 0; }
  untoter(dt, Z) {
    const A = this.vorZ ||= { zustand: Z.zustand, hiebe: Z.hiebe, t: 0, f: Z.seiten.map(f => f.t), rast: 2, kette: 9, y: null, rumpf: 9, glied: 9, broeckel: 0, d: null }, W = Z.zustand, neu = W !== A.zustand, kopf = Z.P[Z.nr.kopf]; this.mund.setz(kopf); const ab = Math.hypot(kopf.x - this.ohrOrt.x, kopf.z - this.ohrOrt.z); this.mundT = (this.mundT || 0) + dt; { const q = this.mundD ? this.mundT / this.mundD : 1; Z.mund = q > 0 && q < 1 ? Math.sin(Math.PI * q ** .7) * (.8 + .2 * Math.sin(this.mundT * 19)) : 0; }
    if (neu && W === 'kommt' && A.zustand === 'steht') { this.rede('stoehnt', 1, zw(.72, .8)); A.rast = zw(2.6, 4); } else if (neu && W === 'schlaegt') this.rede('wuetend', 1.05, zw(.82, .95)); else if (neu && W === 'liegt') { this.rede('stirbt', 1.05, zw(.58, .66)); A.y = null; A.rumpf = A.glied = 9; } else if (Z.hiebe > A.hiebe && Z.lebt) { this.rede('schmerz', 1, zw(.80, .92)); A.rast = zw(1.6, 3); }
    if (W === 'schlaegt' && Z.t >= .47 && A.t < .47) this.eigen('sausen', this.bei(Z.P[Z.nr['hand' + (Z.arm ? 'R' : 'L')]]), .30, zw(.7, .8)); if ((W === 'steht' || W === 'kommt') && (A.rast -= dt) < 0) { const s = W === 'steht'; this.rede(s ? 'ruhig' : 'stoehnt', s ? .5 : zw(.7, .95), s ? zw(.62, .75) : zw(.68, .88)); A.rast = this.mundD + (s ? zw(3, 6.5) : zw(1.2, 3.2) * misch(1, 1.7, sanft(3, 10, ab))); }
    if (Z.lebt) { Z.seiten.forEach((f, i) => { const vor = A.f[i]; if (f.v < 0) { if (vor >= 0 && f.t < 0) { const o = this.bei(f.p); this.ton('sohle', o, .5, zw(.74, .88)); this.ton('nass', o, .07, zw(1.2, 1.5)); } } else { if (vor < 0 && f.t >= 0) { const r = zw(.50, .60); this.ton('schleif', this.bei(f.p), .42, r, 0, f.dauer * 1.05); } if (vor >= 0 && f.t < 0) this.ton('sohle', this.bei(f.p), .22, zw(.62, .7)); } A.f[i] = f.t; }); } // das gesunde Bein patscht auf, das kranke schleift nach
    { const p = Z.P[Z.nr.kette], x = Z.kP.x - p.x, y = Z.kP.y - p.y, z = Z.kP.z - p.z, l = Math.hypot(x, y, z) || 1; A.kette += dt; if (A.d && Z.da) { const w = Math.hypot(x / l - A.d[0], y / l - A.d[1], z / l - A.d[2]) / dt; this.schwung = Math.max(w, (this.schwung || 0) * Math.exp(-dt * 6)); if (w > 4 && A.kette > .55) { A.kette = 0; this.ton('kette', this.bei(p), .08 + .3 * klemm((w - 4) / 10), zw(1, 1.3), 0, .5); } } A.d = [x / l, y / l, z / l]; }
    if (W === 'liegt') { // Aufschlag: ein Punkt fiel eben noch und tut es jetzt nicht mehr
      const y = Z.pkt.map(q => q.p.y); if (A.y) { const best = [-1, -1], bv = [-1, -1]; A.rumpf += dt; A.glied += dt; y.forEach((q, i) => { const v = (q - A.y[i]) / dt, alt = A.v[i], g = i < 4 ? 0 : 1; A.v[i] = Math.min(v, alt * Math.exp(-dt * 5)); if (alt < -1 && v > alt * .35) { A.v[i] = 0; if (alt < bv[g]) { bv[g] = alt; best[g] = i; } } });
        if (best[0] >= 0 && A.rumpf > .16) { A.rumpf = 0; const o = this.bei(Z.pkt[best[0]].p); this.ton('plumps', o, .45 + .5 * klemm(-bv[0] / 4), zw(.62, .75)); this.ton('stoff', o, .3, .9); }
        if (best[1] >= 0 && A.glied > .10) { A.glied = 0; const o = this.bei(Z.pkt[best[1]].p); this.ton('sohle', o, .2 + .4 * klemm(-bv[1] / 5), zw(.6, .75)); if (Math.random() < .5) this.ton('kette', o, .16, zw(1, 1.2)); } } else A.v = y.map(() => 0); A.y = y;
      const w = Z.u.uWeg.value; if (w > 0 && (A.broeckel -= dt) < 0) { A.broeckel = zw(.16, .42); this.ton('broeckel', this.bei(Z.P[0]), .22 * Math.sin(Math.PI * klemm(w * .9 + .1)), zw(.7, 1.2)); if (Math.random() < .3) this.ton('schleif', this.bei(Z.P[0]), .10, zw(.6, .9)); } }
    A.zustand = W; A.hiebe = Z.hiebe; A.t = Z.t; }
}
