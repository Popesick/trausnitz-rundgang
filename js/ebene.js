// Kleine Helfer für Grundrisse: Punkt im Vieleck, Abstand zur Strecke, Schnitt zweier Strecken.
export const drin = (x, y, P) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
export const strecke = (x, y, a, b) => { const u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1))), p = a[0] + u * t, q = a[1] + v * t; return { d: Math.hypot(x - p, y - q), t, p, q }; };
export const kreuzt = (a, b, c, d) => { const s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
export const zug = (x, y, P) => { let b = { d: 1e9 }, l = 0, best = 0; for (let i = 1; i < P.length; i++) { const s = strecke(x, y, P[i - 1], P[i]), L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s.d < b.d) { b = s; best = l + s.t * L; } l += L; } b.l = best; b.L = l; return b; };
// Lage in einem Torgang: s längs (0..L), q quer
export const gang = (x, y, T) => { const u = T.b[0] - T.a[0], v = T.b[1] - T.a[1], L = Math.hypot(u, v), dx = x - T.a[0], dy = y - T.a[1]; return { s: (dx * u + dy * v) / L, q: (dy * u - dx * v) / L, L }; };
/* Maßlinie auf der Karte von a nach b: p(s, q) geht s Meter die Linie entlang und q Meter nach rechts; zur ist die Umkehrung */
export const linie = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [u[1], -u[0]]; return { a, b, L, u, n, p: (s, q = 0) => [a[0] + u[0] * s + n[0] * q, a[1] + u[1] * s + n[1] * q] }; };
export const zur = (x, y, l) => { const g = gang(x, y, l); g.q = -g.q; return g; };
