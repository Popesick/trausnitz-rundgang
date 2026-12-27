// Bauteile der Stadt: Mauern aus einzelnen Steinen, Bögen, Pflaster, Fachwerk, Dächer. Alles sitzt in einem Wandrahmen F: s entlang der Wand, y nach oben, n nach außen.
import { wuerfel, rausch, fbm, klemm, sanft, misch } from './zufall.js';
import { block, flaeche } from './netz.js';

export const rahmen = (o, u, L = 1) => { const l = Math.hypot(u[0], u[1]), U = [u[0] / l, 0, u[1] / l], Nn = [-U[2], 0, U[0]]; return { o, U, N: Nn, L, p: (s, y, n = 0) => [o[0] + U[0] * s + Nn[0] * n, o[1] + y, o[2] + U[2] * s + Nn[2] * n], A: [U, [0, 1, 0], Nn] }; };

/* Bruchsteinmauer in unruhigen Lagen. loch(s,y,halbeBreite,halbeHöhe): dort bleibt frei. */
export function mauer(W, F, { y0 = 0, oben, lage = [.17, .33], breite = [.26, .72], tiefe = .17, loch = null, zelle = .15, moos = .4, ton = .5, r = [.018, .04], quader = [1, 1], saat = 1, vorsprung = .035, stoff = 'stein', id = null }) {
  const R = wuerfel(saat), N = W.netz(stoff), L = F.L, top = typeof oben === 'function' ? oben : () => oben; let max = 0; for (let i = 0; i <= 20; i++) max = Math.max(max, top(L * i / 20));
  zelle *= W.grob ? 4 : 1; let y = y0, reihe = 0;
  while (y < max - .06) {
    const H = Math.min(R.zw(...lage), max - y), wel = R() * 50; reihe++;
    // freie Abschnitte dieser Lage suchen, dann jeden davon genau ausfüllen: Öffnungen und Mauerstufen bekommen saubere Kanten
    const ab = [], ns = Math.max(8, Math.round(L / .03)); let a0 = -1; for (let i = 0; i <= ns; i++) { const m = (i + .5) * L / ns, frei = i < ns && top(m) - y > .06 && !(loch && loch(m, y + H / 2, .01, H * .45)); if (frei && a0 < 0) a0 = i * L / ns; if (!frei && a0 >= 0) { ab.push([a0, i * L / ns]); a0 = -1; } }
    for (const [sa, se] of ab) { let s = sa, erst = true; if (se - sa < .07) continue; const qa = sa > .01 || quader[0], qe = se < L - .01 || quader[1];
    while (s < se - .02) {
      let b = R.zw(...breite) * (H > .26 ? 1.15 : .9); if (erst) { b = qa ? (reihe % 2 ? .58 : .34) : b * R.zw(.4, 1); erst = false; } const rest = se - s; if (qe && rest < .95) b = rest < .66 ? rest : rest - (reihe % 2 ? .58 : .34); if (rest - b < .14) b = rest;
      const m = s + b / 2, t = Math.min(top(s + .03), top(m), top(s + b - .03)); const teil = H > .25 && b < .5 && R() < .3 ? [[y, H * .48], [y + H * .48, H * .52]] : [[y, H]];
      for (const [yy, hh0] of teil) { const hh = Math.min(hh0, t - yy); if (hh < .06) continue; const hy = hh / 2, cy = yy + hy, f = .009 + R() * .006;
        block(N, { h: [b / 2 - f, hy - f, tiefe / 2], A: F.A, c: F.p(m, cy, -tiefe / 2 + R.zw(-.4, 1) * vorsprung), r: R.zw(...r), ecke: Math.min(b, hh) * .075, rau: .011, rf: 4.5, bruch: W.grob ? 0 : 2 + (R() * 3 | 0), bt: .035, zelle, rund: 1, vorn: 4, ohne: 32, moos: moos * R.zw(.5, 1.3), ton: klemm(ton + R.pm(.35)), id: id ?? R(), saat: (saat * 7919 + (R() * 1e6 | 0)) | 0, nach: p => { p[1] += .02 * rausch(p[0] * .7 + wel, p[2] * .7, reihe * .3); } }); }
      s += b;
    } }
    y += H;
  }
  // Mörtelbett dahinter, damit man nie durch eine Fuge schaut
  const g = .3, ns = Math.ceil(L / (typeof oben === 'function' ? .1 : g)), nt = Math.ceil((max - y0) / g), M = W.netz('erde');
  for (let i = 0; i < ns; i++) { let j0 = -1; for (let j = 0; j <= nt; j++) { const s = (i + .5) * L / ns, th = Math.min(top(i * L / ns + .002), top(s), top((i + 1) * L / ns - .002)), yy = y0 + (j + .5) * (max - y0) / nt, frei = j === nt || yy > th - .05 || (loch && loch(s, yy, .02, .02)); if (!frei && j0 < 0) j0 = j; if (frei && j0 >= 0) { const a = L * i / ns, b = L * (i + 1) / ns, u = y0 + j0 * (max - y0) / nt, o = Math.min(y0 + (j + (j < nt && yy > th - .05 && !(loch && loch(s, yy, .02, .02)) ? 1 : 0)) * (max - y0) / nt, th); flaeche(M, 1, 1, (p, q) => F.p(misch(a, b, p), misch(u, o, q), -.062), { uv: (p, q) => [misch(a, b, p) * .7, misch(u, o, q) * .7], z: () => [0, .25, moos, .3, 0, .8] }); j0 = -1; } } }
}

/* Bogen aus Keilsteinen über (s0, yk) mit Halbmesser R0. */
export function bogen(W, F, s0, yk, R0, { n = 13, dick = .36, tief = .42, vor = .07, zelle = .07, moos = .35, ton = .55, saat = 5, von = 0, bis = Math.PI, stoff = 'stein' } = {}) {
  const N = W.netz(stoff), R = wuerfel(saat); zelle *= W.grob ? 4 : 1;
  flaeche(W.netz('erde'), n * 2, 1, (s, t) => { const w = misch(bis, von, s), q = R0 + .03 + (dick - .03) * t; return F.p(s0 + Math.cos(w) * q, yk + Math.sin(w) * q, vor - tief * .6); }, { z: () => [0, .1, 0, .5] }); // Mörtel zwischen den Keilsteinen
  for (let i = 0; i < n; i++) { const w = von + (bis - von) * (i + .5) / n, schluss = i === n >> 1, dd = dick * (schluss ? 1.22 : R.zw(.92, 1.06)), Rm = R0 + dd / 2, hx = (bis - von) / n * Rm / 2 - .007, pm = F.p(s0, yk, vor - tief / 2 + (schluss ? .035 : R.pm(.012)));
    block(N, { h: [hx, dd / 2, tief / 2], r: .02, ecke: .012, rau: .009, bruch: W.grob ? 0 : 3, bt: .035, zelle, rund: W.grob ? 1 : 2, vorn: 4, moos: moos * (i < 2 || i > n - 3 ? 1.3 : .8), ton: klemm(ton + R.pm(.25)), saat: saat * 131 + i, warp: p => { const t = w - p[0] / Rm, q = Rm + p[1]; return [Math.cos(t) * q, Math.sin(t) * q, p[2]]; }, A: F.A, c: pm }); }
}

/* Bodensteine in unregelmäßigen Reihen. hf(x,z): Höhe, nass(x,z): Pfützentiefe 0..1, wo(x,z): nur dort. */
export function pflaster(W, x0, x1, z0, z1, { reihe = [.24, .38], breite = [.22, .5], hf, wo = null, nass = null, dicke = .1, zelle = .1, moos = .35, ton = .5, r = [.02, .035], buckel = .012, kipp = .012, saat = 3, fuge = .012, bruch = 2 }) {
  const N = W.netz('stein'), R = wuerfel(saat); zelle *= W.grob ? 4 : 1; let z = z0, k = 0;
  while (z < z1 - .05) { let t = R.zw(...reihe); if (z1 - z - t < reihe[0] * .6) t = z1 - z; let x = x0 - R() * .2 * (k ? 1 : 0); k++;
    while (x < x1 - .03) { let b = R.zw(...breite); if (x1 - x - b < breite[0] * .6) b = x1 - x; const cx = x + b / 2, cz = z + t / 2; x += b; if (wo && !wo(cx, cz, b, t)) continue;
      const y = hf(cx, cz) + R.pm(.008), kx = R.pm(kipp), kz = R.pm(kipp), hx = b / 2 - fuge, hz = t / 2 - fuge;
      block(N, { h: [hx, dicke / 2, hz], c: [cx, y - dicke / 2, cz], r: R.zw(...r), ecke: Math.min(b, t) * .07, rau: .006, rf: 5, bruch: W.grob ? 0 : (R() * (bruch + 1)) | 0, bt: .03, zelle, rund: 1, vorn: 2, ohne: 8, moos: moos * R.zw(.3, 1.5), ton: klemm(ton + R.pm(.35)), saat: saat * 9173 + (R() * 1e6 | 0),
        warp: p => { p[1] += p[0] / hx * kx + p[2] / hz * kz - buckel * ((p[0] / hx) ** 2 + (p[2] / hz) ** 2) * .5; }, nach: p => { p[0] += .035 * rausch(p[0] * .8, 1, p[2] * .8); p[2] += .05 * rausch(p[0] * .6, 5, p[2] * .6); return nass ? nass(p[0], p[2], p[1]) : 0; } }); }
    z += t; }
}

/* Balken im Wandrahmen von (s0,y0) nach (s1,y1). b = Ansichtsbreite, d = Tiefe, n0 = Vorderkante. */
export function balken(W, F, s0, y0, s1, y1, b, d, n0, o = {}) {
  const l = Math.hypot(s1 - s0, y1 - y0), a = (s1 - s0) / l, c = (y1 - y0) / l, D = [F.U[0] * a, c, F.U[2] * a], n = F.N, Q = [n[1] * D[2] - n[2] * D[1], n[2] * D[0] - n[0] * D[2], n[0] * D[1] - n[1] * D[0]], bg = (o.krumm ?? .012) * (W.zuf() * 2 - 1);
  block(W.netz(o.stoff || 'holz'), { h: [l / 2, b / 2, d / 2], A: [D, Q, n], c: F.p((s0 + s1) / 2, (y0 + y1) / 2, n0 - d / 2), r: o.r ?? .014, ecke: .008, rau: .005, rf: 3, bruch: W.grob ? 0 : o.bruch ?? 2, bt: .02, zelle: W.grob ? 9 : o.zelle ?? .3, rund: 1, maser: 0, uvs: o.uvs ?? .62, ohne: o.ohne ?? 32, vorn: undefined, moos: o.moos ?? .12, ton: klemm((o.ton ?? .5) + (W.zuf() - .5) * .4), id: W.zuf(), sonder: o.sonder || 0, warp: p => { p[1] += bg * (1 - (p[0] / l * 2) ** 2); } });
}

/* Brettertafel, Bretter senkrecht */
export function bretter(W, F, s0, y0, b, h, n0, { brett = .16, dick = .028, ton = .5, oben = null, spalt = .004, moos = .1, liegend = false, sonder = 0 } = {}) {
  const R = W.zuf, n = Math.max(1, Math.round((liegend ? h : b) / brett)), w = (liegend ? h : b) / n;
  for (let i = 0; i < n; i++) { const m = (liegend ? y0 : s0) + (i + .5) * w, k = n0 + (R() - .5) * .008; if (liegend) balken(W, F, s0 + R() * .01, m, s0 + b - R() * .01, m, w - spalt * 2, dick, k, { r: .005, ton, krumm: .003, bruch: 2, moos, sonder }); else balken(W, F, m, y0 + R() * .015, m, y0 + (oben ? oben(m - s0) : h) - R() * .01, w - spalt * 2, dick, k, { r: .005, ton, krumm: .003, bruch: 2, moos, sonder }); }
}

export function fenster(W, F, s, y, b, h, { hell = 1, laden = 1, n0 = .05, ton = .45 } = {}) {
  const d = .09, q = { ton, zelle: .25, r: .008 }; const x0 = s - b / 2, x1 = s + b / 2;
  flaeche(W.netz('glas'), 1, 1, (a, c) => F.p(misch(x0, x1, a), misch(y, y + h, c), n0 - .035), { uv: (a, c) => [a * b, c * h], z: () => [0, 1, 0, W.zuf(), 0, hell] });
  balken(W, F, x0 - d / 2, y - .02, x0 - d / 2, y + h + .02, d, .1, n0 + .02, q); balken(W, F, x1 + d / 2, y - .02, x1 + d / 2, y + h + .02, d, .1, n0 + .02, q);
  balken(W, F, x0 - d * 1.3, y + h + d / 2, x1 + d * 1.3, y + h + d / 2, d, .12, n0 + .035, q); balken(W, F, x0 - d * 1.8, y - d * .45, x1 + d * 1.8, y - d * .45, d * .9, .17, n0 + .085, q);
  if (b > .5) balken(W, F, s, y, s, y + h, .05, .05, n0 + .005, q); balken(W, F, x0, y + h * .62, x1, y + h * .62, .045, .05, n0 + .003, q);
  if (laden) for (const S of [-1, 1]) { if (laden < 1 && S > 0) continue; const lb = b * .5, a = S < 0 ? x0 - d - lb - .03 : x1 + d + .03; bretter(W, F, a, y - .02, lb, h + .04, n0 + .055, { brett: lb / 3, dick: .025, ton: .8, sonder: .3 }); for (const yy of [y + h * .18, y + h * .8]) balken(W, F, a + .02, yy, a + lb - .02, yy, .07, .02, n0 + .075, { ton: .8, r: .004, sonder: .3 }); }
}

/* Fachwerkwand: Schwelle, Rähm, Ständer, Riegel, Streben, Putzgefache. felder: Text je Gefach: F Fenster, X Andreaskreuz, / \ Strebe, . leer, K Fußstreben */
export function fachwerk(W, F, H, felder, { hell = [1, .8, .4], first = 0, b = .19, saat = 1, laden = 1, ton = .4, fh = 1.05 } = {}) {
  const L = F.L, n = felder.length, w = L / n, R = wuerfel(saat), T = { ton }, vor = .045, ob = s => first ? H + first * (1 - Math.abs(s / L * 2 - 1)) : H;
  flaeche(W.netz('putz'), W.grob ? 4 : Math.ceil(L / .22), W.grob ? 3 : Math.ceil((H + first) / .22), (s, t) => { const x = s * L, y = t * ob(x); return F.p(x, y, W.grob ? 0 : .022 * fbm(x * 1.3 + saat, y * 1.3, saat * 3.7, 3)); }, { uv: (s, t, p) => [s * L * .45 + saat * .37, t * ob(s * L) * .45 + saat * .71], z: (s, t) => { const x = s * L, y = t * ob(x), a = Math.abs(((x / w + .5) % 1) - .5) * w; return [0, klemm(Math.min(a, y, ob(x) - y) * 4 + .15), .2, .5, 0, (saat * .37) % 1]; } });
  if (H > .3) { balken(W, F, -.05, b * .55, L + .05, b * .55, b * 1.1, .2, vor + .03, T); balken(W, F, -.05, H - b * .5, L + .05, H - b * .5, b, .2, vor + .02, T); }
  const y1 = b * 1.1, y2 = H - b, ym = y1 + (y2 - y1) * .4;
  for (let i = 0; i <= n; i++) { const s = klemm(i * w, b * .5, L - b * .5); if (H > .3) balken(W, F, s, y1 - .02, s, y2 + .02, i === 0 || i === n ? b * 1.2 : b, .19, vor + (i === 0 || i === n ? .012 : 0), T); }
  if (H > .3) for (let i = 0; i < n; i++) { const a = i * w + b * .5, e = (i + 1) * w - b * .5, m = (a + e) / 2, c = felder[i], d = b * .82;
    if (c === 'F') { const wb = Math.min(w - b - .2, .95), y = y1 + (y2 - y1) * .36, h = Math.min(fh, y2 - y - .12); balken(W, F, a, y - .13, e, y - .13, d, .17, vor - .004, T); fenster(W, F, m, y, wb, h, { hell: R.wahl(hell), laden: w > 1.75 ? laden : 0, ton: .3 }); balken(W, F, a, y1, m, y - .2, d * .8, .15, vor - .012, T); balken(W, F, e, y1, m, y - .2, d * .8, .15, vor - .016, T); continue; }
    if (c === 'X') { balken(W, F, a, y1 + .03, e, y2 - .03, d, .15, vor - .006, T); balken(W, F, a, y2 - .03, e, y1 + .03, d, .15, vor - .016, T); continue; }
    if (c === '/') balken(W, F, a, y1 + .04, e, y2 - .04, d, .15, vor - .012, T); if (c === '\\') balken(W, F, a, y2 - .04, e, y1 + .04, d, .15, vor - .012, T);
    if (c === 'K') { balken(W, F, a, ym + .4, m, y1 + .02, d, .15, vor - .012, T); balken(W, F, e, ym + .4, m, y1 + .02, d, .15, vor - .017, T); }
    balken(W, F, a, ym, e, ym, d, .16, vor - .005, T); if (H > 2.4 && c === '.') balken(W, F, a, ym + (y2 - ym) * .5, e, ym + (y2 - ym) * .5, d, .16, vor - .008, T); }
  if (first) { const st = L / 2 / first, y0 = H; for (const k of [.36, .68]) { const y = y0 + first * k, hs = (L / 2) * (1 - k); balken(W, F, L / 2 - hs, y, L / 2 + hs, y, b, .18, vor + .004, T); } balken(W, F, L / 2, y0, L / 2, y0 + first * .97, b, .19, vor, T);
    for (const S of [-1, 1]) { const x = L / 2 + S * L * .24; balken(W, F, x, y0, x, y0 + first * .36, b * .9, .17, vor - .003, T); balken(W, F, L / 2 + S * L * .13, y0 + first * .36, L / 2 + S * L * .03, y0 + first * .68, b * .8, .15, vor - .01, T); balken(W, F, L / 2 + S * L * .36, y0 + .02, L / 2 + S * L * .25, y0 + first * .34, b * .8, .15, vor - .012, T); }
    fenster(W, F, L / 2 - L * .115, y0 + first * .06, .55, .8, { hell: hell[0], laden: 0 }); fenster(W, F, L / 2 + L * .115, y0 + first * .06, .55, .8, { hell: hell[1], laden: 0 }); }
}

/* Dachfläche aus einzelnen Biberschwanz-Ziegeln. P(s,t): s entlang der Traufe in m, t die Schräge hinab in m vom First; liefert Ort. nrm: Außennormale. */
export function ziegeldach(W, P, Ls, Lt, nrm, { b = .19, r = .165, saat = 9, moos = .3, um = false } = {}) {
  const N = W.netz('dach'), R = wuerfel(saat); if (W.grob) { flaeche(N, 6, 3, (s, t) => P(s * Ls, t * Lt), { um, z: () => [0, 1, .3, .5] }); return; }
  flaeche(W.netz('erde'), 8, 4, (s, t) => { const p = P(s * Ls, t * Lt); return [0, 1, 2].map(k => p[k] - nrm[k] * .06); }, { um, z: () => [0, .1, 0, .5] });
  const nt = Math.ceil(Lt / r), ns = Math.ceil(Ls / b), dt = Lt / nt, ds = Ls / ns;
  for (let j = 0; j < nt; j++) for (let i = 0; i < ns + (j & 1); i++) {
    if (R() < .004) continue; const s0 = Math.max(0, (i - (j & 1 ? .5 : 0)) * ds + .003), s1 = Math.min(Ls, (i + (j & 1 ? .5 : 1)) * ds - .003); if (s1 - s0 < .03) continue; const t0 = j * dt - .02, rutsch = R() < .03 ? R() * .06 : R() * .008, tl = dt + .035 + rutsch, id = R(), ton = klemm(.5 + R.pm(.5)), h0 = .012, h1 = .034 + R() * .012, kip = R.pm(.006), m = (s0 + s1) / 2, hb = (s1 - s0) / 2, mo = moos * klemm(.6 + 1.6 * rausch(m * .5 + saat, j * .1, 4)), a = N.v, U = R() * 4, V = R() * 4;
    N.platz(17, 39); const q = [[-1, 0, h0], [1, 0, h0], [-1, tl - .06, h1], [1, tl - .06, h1], [-.72, tl - .018, h1], [.72, tl - .018, h1], [0, tl, h1]];
    const put = (u, t, h, nx, k0, off) => { const p = P(m + u * hb, t0 + t), hh = h + u * kip; N.ecke(p[0] + nrm[0] * hh, p[1] + nrm[1] * hh, p[2] + nrm[2] * hh, nx[0], nx[1], nx[2], U + u * hb * .8, V + t * .8, k0, off, mo, id, 0, ton); };
    const q0 = P(m, t0), q1 = P(m, t0 + 1), D = [q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]], g = P(m + .5, t0), Se = [g[0] - q0[0], g[1] - q0[1], g[2] - q0[2]]; q.forEach(([u, t, h], k) => { const n = [0, 1, 2].map(c => nrm[c] + Se[c] * u * .25 + D[c] * (k > 1 ? .22 : -.05)); put(u, t, h, n, k > 1 ? .55 : 0, k < 2 ? .35 : 1); });
    const F = (A, B, C) => um ? N.drei(a + A, a + B, a + C) : N.drei(a + A, a + C, a + B); F(0, 2, 1); F(1, 2, 3); F(2, 4, 3); F(3, 4, 5); F(4, 6, 5);
    const rand = [2, 4, 6, 5, 3], c0 = N.v; rand.forEach((k, w) => { const [u, t] = q[k], n = [0, 1, 2].map(c => D[c] + Se[c] * u * 1.2); put(u, t, h1, n, .7, .8); }); rand.forEach(k => { const [u, t] = q[k], n = D; put(u, t, h1 - .016, n, .2, .25); });
    const G = (A, B, C) => um ? N.drei(c0 + A, c0 + B, c0 + C) : N.drei(c0 + A, c0 + C, c0 + B); for (let k = 0; k < 4; k++) { G(k, k + 5, k + 1); G(k + 1, k + 5, k + 6); }
  }
}
