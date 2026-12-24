// Vacuum magnetic field of the LHD coil set, from the coil table in machine.js. Lengths in metres, currents in ampere.
// The helical coils are filaments along the published winding law, the poloidal coils are circular loops.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ctx = { globalThis: {} }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(readFileSync(fileURLToPath(new URL('../machine.js', import.meta.url)), 'utf8'), ctx);
export const { D, law } = ctx.MachineGeometry;
export const PERIOD = 2 * Math.PI / D.helical.M;
const MU = 1e-7;

// One filament per helical coil at the given distance from the winding centre line. The public filament set uses 100 cm,
// inside the drawn pack; the design papers give 97.5 cm for the winding law (both are listed in data.js).
export function helicalFilaments(n = 540, radius = 100) {
  return Array.from({ length: D.helical.L }, (_, c) => ({ share: 1, pts: Array.from({ length: n }, (_, i) => law.point(c, 2 * Math.PI * i / n, radius).map((x) => x / 100)) }));
}
function segments(filaments, I) {
  const s = [];
  for (const f of filaments) for (let i = 0; i < f.pts.length; i++) { const a = f.pts[i], b = f.pts[(i + 1) % f.pts.length]; s.push(...a, ...b, I * f.share); }
  return new Float64Array(s);
}
// Field of a straight segment (Hanson and Hirshman form).
function biot(s, x, y, z, B) {
  let bx = 0, by = 0, bz = 0;
  for (let i = 0; i < s.length; i += 7) {
    const ax = x - s[i], ay = y - s[i + 1], az = z - s[i + 2], cx = x - s[i + 3], cy = y - s[i + 4], cz = z - s[i + 5];
    const ra = Math.sqrt(ax * ax + ay * ay + az * az), rc = Math.sqrt(cx * cx + cy * cy + cz * cz);
    const k = s[i + 6] * MU * 2 * (ra + rc) / (ra * rc * ((ra + rc) ** 2 - ((ax - cx) ** 2 + (ay - cy) ** 2 + (az - cz) ** 2)));
    bx += k * (ay * cz - az * cy); by += k * (az * cx - ax * cz); bz += k * (ax * cy - ay * cx);
  }
  // l x r: with a = p - start, c = p - end, start-to-end x a = a x c
  B[0] += bx; B[1] += by; B[2] += bz;
}
function ellip(m) { let a = 1, g = Math.sqrt(1 - m), c = Math.sqrt(m), s = c * c / 2, p = 1; for (let i = 0; i < 12; i++) { const an = (a + g) / 2; c = (a - g) / 2; g = Math.sqrt(a * g); a = an; s += p * c * c; p *= 2; } const K = Math.PI / 2 / a; return [K, K * (1 - s)]; }
export function loop(Rc, Zc, I, R, Z) {
  const z = Z - Zc, q = (Rc + R) ** 2 + z * z, d = (Rc - R) ** 2 + z * z, [K, E] = ellip(4 * Rc * R / q), c = 2 * MU * I / Math.sqrt(q);
  return [c * z / R * (-K + (Rc * Rc + R * R + z * z) / d * E), c * (K + (Rc * Rc - R * R - z * z) / d * E)];
}
const poloidalFilaments = (c) => { const o = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) o.push([(c.R + i * c.w / 3) / 100, (c.z + j * c.h / 3) / 100]); return o; };
export const poloidal = D.poloidal.flatMap((c) => [1, -1].map((s) => ({ ...c, sign: s, f: poloidalFilaments({ ...c, z: s * c.z }) })));

// Field on a cylindrical grid over one period, helical coils at 1 A and each poloidal pair at 1 A.
export function grid({ R0 = 2.35, R1 = 5.25, Z = 1.6, nR = 88, nZ = 97, nP = 24, n = 900, radius = 100 } = {}) {
  const s = segments(helicalFilaments(n, radius), 1), dR = (R1 - R0) / (nR - 1), dZ = 2 * Z / (nZ - 1), B = [0, 0, 0];
  const h = new Float64Array(nR * nZ * nP * 3), p = D.poloidal.map(() => new Float64Array(nR * nZ * 2));
  for (let k = 0; k < nP; k++) { const f = PERIOD * k / nP, c = Math.cos(f), t = Math.sin(f);
    for (let i = 0; i < nR; i++) for (let j = 0; j < nZ; j++) {
      const R = R0 + i * dR; B.fill(0); biot(s, R * c, R * t, -Z + j * dZ, B);
      const o = 3 * (k * nR * nZ + i * nZ + j); h[o] = B[0] * c + B[1] * t; h[o + 1] = -B[0] * t + B[1] * c; h[o + 2] = B[2];
    } }
  D.poloidal.forEach((q, m) => { for (let i = 0; i < nR; i++) for (let j = 0; j < nZ; j++) for (const c of poloidal.filter((x) => x.id === q.id)) for (const [r, z] of c.f) {
    const [a, b] = loop(r, z, 1 / 9, R0 + i * dR, -Z + j * dZ), o = 2 * (i * nZ + j); p[m][o] += a; p[m][o + 1] += b; } });
  return { R0, Z, dR, dZ, nR, nZ, nP, h, p };
}
// Cubic interpolation, periodic in the toroidal angle. Returns a function of (R, Z, phi).
export function field(g, Ih, Ip) {
  const { nR, nZ, nP } = g, T = new Float64Array(nR * nZ * nP * 3);
  for (let k = 0; k < nP; k++) for (let i = 0; i < nR * nZ; i++) { const o = 3 * (k * nR * nZ + i);
    T[o] = Ih * g.h[o]; T[o + 1] = Ih * g.h[o + 1]; T[o + 2] = Ih * g.h[o + 2];
    Ip.forEach((I, m) => { T[o] += I * g.p[m][2 * i]; T[o + 2] += I * g.p[m][2 * i + 1]; }); }
  const w = (t) => [-t * (t - 1) * (t - 2) / 6, (t + 1) * (t - 1) * (t - 2) / 2, -(t + 1) * t * (t - 2) / 2, (t + 1) * t * (t - 1) / 6];
  return (R, Z, f, B) => {
    const x = (R - g.R0) / g.dR, y = (Z + g.Z) / g.dZ, z = ((f / PERIOD) % 1 + 1) % 1 * nP, i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
    if (i < 1 || j < 1 || i > nR - 3 || j > nZ - 3) return false;
    const a = w(x - i), b = w(y - j), c = w(z - k); let p = 0, q = 0, r = 0;
    for (let n = 0; n < 4; n++) { const K = ((k + n - 1) % nP + nP) % nP * nR * nZ;
      for (let l = 0; l < 4; l++) { const m = c[n] * a[l], I = K + (i + l - 1) * nZ + j - 1;
        for (let u = 0; u < 4; u++) { const v = m * b[u], o = 3 * (I + u); p += v * T[o]; q += v * T[o + 1]; r += v * T[o + 2]; } } }
    B[0] = p; B[1] = q; B[2] = r; return true;
  };
}
// Follow a field line. visit(R, Z, phi, step) returns true to stop. Returns null if the line left the grid.
export function trace(B, R, Z, f0, turns, visit, per = 72, dir = 1) {
  const h = dir * PERIOD / per, b = [0, 0, 0], N = turns * D.helical.M * per;
  const d = (r, z, f) => { if (!B(r, z, f, b)) return null; return [r * b[0] / b[1], r * b[2] / b[1]]; };
  for (let i = 0; i < N; i++) {
    const f = f0 + i * h, k1 = d(R, Z, f); if (!k1) return null;
    const k2 = d(R + h / 2 * k1[0], Z + h / 2 * k1[1], f + h / 2); if (!k2) return null;
    const k3 = d(R + h / 2 * k2[0], Z + h / 2 * k2[1], f + h / 2); if (!k3) return null;
    const k4 = d(R + h * k3[0], Z + h * k3[1], f + h); if (!k4) return null;
    R += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); Z += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    if (visit(R, Z, f + h, i + 1)) return [R, Z];
  }
  return [R, Z];
}
