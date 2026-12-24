// Outermost closed vacuum surface of the coil set in machine.js, as Fourier terms:
//   R = sum r cos(m t - 10 n phi),  Z = sum z sin(m t - 10 n phi),  in cm.
// Run: node tools/boundary.mjs            prints the axis, the search and the terms used as D.plasma.modes
// Vacuum field only: no plasma pressure, no plasma current. Coil currents in ampere, taken from the public filament set
// named in data.js (source FIL). About ten seconds.
import { D, PERIOD, grid, field, trace } from './field.mjs';
export const CURRENTS = { helical: -5.4e6, poloidal: [-2.94e6, .6822e6, 2.8244e6] };
const SL = 24, PER = 48, deg = (f) => f * 180 / Math.PI;

export function surface(B, R, turns = 160) { // crossings of every toroidal slice, in the frame that turns with the coils
  const at = Array.from({ length: SL }, () => []);
  const end = trace(B, R, 0, 0, turns, (r, z, f, i) => { if (i % (PER / SL) === 0) at[(i / (PER / SL)) % SL].push([r, z]); return false; }, PER);
  return end && at;
}
export function solve(A, b) { // Gauss elimination with pivoting on the normal equations
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i; for (let k = i; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let k = i + 1; k < n; k++) { const f = A[k][i] / A[i][i]; for (let j = i; j < n; j++) A[k][j] -= f * A[i][j]; b[k] -= f * b[i]; }
  }
  for (let i = n - 1; i >= 0; i--) { for (let j = i + 1; j < n; j++) b[i] -= A[i][j] * b[j]; b[i] /= A[i][i]; }
  return b;
}
export function fit(at, axis) {
  const T = []; for (let m = 0; m <= 5; m++) for (let n = m ? -3 : 0; n <= 3; n++) T.push([m, n]);
  const zero = () => T.map(() => new Float64Array(T.length)), AR = zero(), AZ = zero(), bR = T.map(() => 0), bZ = T.map(() => 0), rows = [];
  at.forEach((pts, k) => { const f = PERIOD * k / SL, c = Math.cos(5 * f), s = Math.sin(5 * f), [Ra, Za] = axis[k];
    for (const [R, Z] of pts) {
      const x = (R - Ra) * c - (Z - Za) * s, y = (R - Ra) * s + (Z - Za) * c, t = Math.atan2(y / .88, x / .4) - 5 * f; // ellipse angle in the turning frame
      const C = T.map(([m, n]) => Math.cos(m * t - 10 * n * f)), S = T.map(([m, n]) => Math.sin(m * t - 10 * n * f)); rows.push([R, Z, C, S]);
      for (let i = 0; i < T.length; i++) { bR[i] += C[i] * R; bZ[i] += S[i] * Z; for (let j = 0; j < T.length; j++) { AR[i][j] += C[i] * C[j]; AZ[i][j] += S[i] * S[j]; } }
    } });
  AZ[0][0] = 1; // sin(0) carries nothing
  solve(AR, bR); solve(AZ, bZ);
  let worst = 0; for (const [R, Z, C, S] of rows) { let r = 0, z = 0; for (let i = 0; i < T.length; i++) { r += bR[i] * C[i]; z += bZ[i] * S[i]; } worst = Math.max(worst, Math.hypot(r - R, z - Z)); }
  return { modes: T.map(([m, n], i) => [m, n, +(bR[i] * 100).toFixed(2), +(bZ[i] * 100).toFixed(2)]).filter(([, , r, z]) => Math.abs(r) >= .05 || Math.abs(z) >= .05), worst: worst * 100 };
}
if (import.meta.url.endsWith(process.argv[1]?.replace(/\\/g, '/').split('/').pop() ?? '-')) {
  const B = field(grid({ n: 720, radius: +(process.argv[2] ?? 100), R0: 2.6, R1: 4.75, Z: 1.12, nR: 70, nZ: 73, nP: 24 }), CURRENTS.helical, CURRENTS.poloidal);
  // Axis: the start radius whose crossings stay closest together.
  const spread = (R) => { const a = surface(B, R, 12); if (!a) return 9; const r = a[0].map((p) => p[0]); return Math.max(...r) - Math.min(...r); };
  let lo = 3.6, hi = 3.85; for (let i = 0; i < 24; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (spread(a) < spread(b)) hi = b; else lo = a; }
  const R0 = (lo + hi) / 2, ax = surface(B, R0, 4), axis = ax.map((p) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]);
  const mean = axis.reduce((s, p) => s + p[0], 0) / SL, b = [0, 0, 0]; B(mean, 0, 0, b);
  console.log(`axis at phi = 0: ${R0.toFixed(4)} m, mean over a period ${mean.toFixed(4)} m`);
  // The edge turns ragged before the lines are lost. Keep the last surface that a smooth fit follows within 1 cm.
  let last = null, lost = null;
  for (let R = R0 + .3; R < 4.3; R += .01) { const s = surface(B, R); if (!s) { lost = R; break; } const f = fit(s, axis); if (f.worst < 1) last = [R, f]; }
  console.log(`lines from R = ${lost?.toFixed(3)} m are lost; surface kept from R = ${last[0].toFixed(3)} m, fit within ${last[1].worst.toFixed(2)} cm`);
  console.log(JSON.stringify(last[1].modes));
}
