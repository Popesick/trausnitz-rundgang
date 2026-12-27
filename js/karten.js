// Kachelbares 3D-Rauschen (vier unabhängige Kanäle) für Flecken, Moos, Nässe, Wolken und Nebel.
import * as T from '../lib/three.module.js';
import { wuerfel } from './zufall.js';
export function rauschkarte(n = 48) {
  const o = new Uint8Array(n * n * n * 4), F = new Float32Array(n * n * n); for (let c = 0; c < 4; c++) { const r = wuerfel(90 + c); F.fill(0); let amp = .5, su = 0; for (const g of [4, 8, 16]) { const w = Float32Array.from({ length: g * g * g }, () => r()); const ax = new Int32Array(n), bx = new Int32Array(n), fx = new Float32Array(n); for (let i = 0; i < n; i++) { const v = i * g / n, a = v | 0, f = v - a; ax[i] = a; bx[i] = (a + 1) % g; fx[i] = f * f * (3 - 2 * f); }
      let k = 0; for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) { const A = ax[z] * g * g + ax[y] * g, B = ax[z] * g * g + bx[y] * g, C = bx[z] * g * g + ax[y] * g, D = bx[z] * g * g + bx[y] * g, fz = fx[z], fy = fx[y]; for (let x = 0; x < n; x++) { const a = ax[x], b = bx[x], f = fx[x], p = w[A + a] + (w[A + b] - w[A + a]) * f, q = w[B + a] + (w[B + b] - w[B + a]) * f, s = w[C + a] + (w[C + b] - w[C + a]) * f, t = w[D + a] + (w[D + b] - w[D + a]) * f, u = p + (q - p) * fy, v = s + (t - s) * fy; F[k++] += amp * (u + (v - u) * fz); } } su += amp; amp *= .5; }
    let lo = 1e9, hi = -1e9; for (const v of F) { if (v < lo) lo = v; if (v > hi) hi = v; } for (let i = 0; i < F.length; i++) { const v = (F[i] - lo) / (hi - lo); o[i * 4 + c] = Math.max(0, Math.min(255, ((v - .5) * 1.25 + .5) * 255)); } }
  const t = new T.Data3DTexture(o, n, n, n); t.format = T.RGBAFormat; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
