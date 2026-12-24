// LHD · centimetres, +z up. Toroidal angle runs counterclockwise from +x seen from above.
(function (root) {
  const DEG = Math.PI / 180, TAU = 2 * Math.PI;
  const D = {
    helical: { L: 2, M: 10, R: 390, a: 97.5, alpha: .1, turns: 450,
      blocks: [{ id: 'H-I', r: 85.9, h: 12.8, w: 47, turns: 150 }, { id: 'H-M', r: 97.7, h: 9.6, w: 53, turns: 150 }, { id: 'H-O', r: 107.9, h: 9.6, w: 53, turns: 150 }] },
    poloidal: [{ id: 'IV', R: 180, z: 80, w: 36.8, h: 47.3 }, { id: 'IS', R: 282, z: 200, w: 32, h: 47.3 }, { id: 'OV', R: 555, z: 155, w: 29.2, h: 52 }],
    vessel: { r: 160, t: 1.5 },
    // Outermost closed vacuum surface, traced by tools/boundary.mjs: [m, n, R, Z] of cos and sin(m t - 10 n phi).
    plasma: { modes: [[0,0,362.48,0],[0,1,4.47,4.41],[0,2,.14,.04],[1,-2,-.18,.16],[1,-1,-25.62,25.28],[1,0,70.71,70.85],[1,1,-.48,-.32],[2,-2,-.31,.35],[2,-1,.42,3.41],[2,0,4.51,4.62],[2,1,-.07,.14],[2,2,.07,.04],[3,-3,.15,-.13],[3,-2,-.34,-.16],[3,-1,1.33,.93],[3,0,-.08,-.63],[3,1,-.17,-.18],[4,-3,-.18,.14],[4,-2,.24,.68],[4,-1,.35,.36],[4,0,.14,-.24],[4,1,-.2,-.17],[5,-3,-.05,.13],[5,-2,.44,.22],[5,-1,-.39,.26],[5,0,.45,.42]] },
    shell: { ri: 175, ro: 185 },
    pack: { layers: [13, 15, 17, 18, 20, 21, 22, 24, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25], w: 1.8, h: 1.25, dw: .2, dh: .35, gap: .6, r0: 79.5 },
    cryostat: { r: 675, bore: 114, flange: 155, top: 330, base: -330, t: 5, floor: -550, open: [248, 328] },
    // Ports. The model is turned 72 degrees clockwise from the NIFS plan: model angle = plan azimuth - 72.
    oport: (j) => 90 - 36 * (j - 1) - 72,
    tport: [{ id: '1-T', at: 58.3, dir: -1 }, { id: '6-T', at: 156.8, dir: 1 }, { id: '7-T', at: 204, dir: -1 }, { id: '10-T', at: 12, dir: 1 }],
    inner: [1, 3, 4, 6, 8, 9], tangent: 365,
    cut: [251, 360], // sectors taken away in Cutaway
    // Inner face of the vessel beside a helical coil, read from the two sections: [away from the centre, along +theta] in cm.
    // out: coil at the outboard midplane, up: coil on top, in: coil at the inboard midplane. Five kinks and curve points
    // between the two corners, listed from the corner on the -theta side to the corner on the +theta side.
    wall: {
      out: [[123, -103], [100.5, -94], [78, -85], [66.5, -65], [63.5, -50], [62, -30], [62.5, 0], [62, 30], [63.5, 50], [66.5, 65], [78, 85], [100.5, 94], [123, 103]],
      up: [[138.5, -80], [112, -71.5], [86, -63], [76, -50], [69.5, -35], [66.5, -20], [64.5, 0], [61.5, 30], [59.5, 50], [56.5, 75], [55.5, 90], [70.5, 115], [79, 139]],
      in: [[106.5, -119], [87, -98], [69, -79], [66.5, -68], [65, -50], [66, -30], [66.5, 0], [66, 30], [65, 50], [66.5, 68], [69, 79], [87, 98], [106.5, 119]],
    },
  };
  // The winding law. Coil c = 0 crosses the outboard midplane at phi = 0, coil 1 half a turn of theta away.
  const H = D.helical;
  const law = {
    u: (c, phi) => H.M / H.L * phi - c * TAU / H.L,
    theta: (c, phi) => { const u = law.u(c, phi); return -(u + H.alpha * Math.sin(u)); },
    slope: (c, phi) => -H.M / H.L * (1 + H.alpha * Math.cos(law.u(c, phi))),
    // Unit vectors on the winding surface: outward normal, along the coil, and across it.
    frame(c, phi) {
      const q = law.theta(c, phi), s = law.slope(c, phi), C = Math.cos(q), S = Math.sin(q), cp = Math.cos(phi), sp = Math.sin(phi), R = H.R + H.a * C;
      const n = [C * cp, C * sp, S], t = [-H.a * S * s * cp - R * sp, -H.a * S * s * sp + R * cp, H.a * C * s], l = Math.hypot(...t);
      t.forEach((v, i) => { t[i] = v / l; });
      return { n, t, b: [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]], o: [H.R * cp, H.R * sp, 0], speed: l };
    },
    // A point at distance r from the winding centre line, moved `side` across the coil. Cut at the top of the ring, this
    // section slopes by 8.6 degrees, against 8 to 10 degrees read off the NIFS section drawing.
    point(c, phi, r = H.a, side = 0) { const f = law.frame(c, phi); return [0, 1, 2].map((i) => f.o[i] + r * f.n[i] + side * f.b[i]); },
  };
  // Vessel section at one toroidal angle: a closed counterclockwise list of [R, Z] of the inner face. `grow` moves the wall outwards.
  // Beside each coil the wall depends on that coil's angle only; three drawn positions fix a short Fourier series in it.
  const wallAt = (q) => D.wall.out.map((_, j) => [0, 1].map((k) => {
    const o = D.wall.out[j][k], i = D.wall.in[j][k], u = D.wall.up[j][k], m = D.wall.up[12 - j], d = k ? -m[1] : m[0];
    return (o + u + i + d) / 4 + (o - i) / 2 * Math.cos(q) + (u - d) / 2 * Math.sin(q) + (o + i - u - d) / 4 * Math.cos(2 * q);
  }));
  const PER = 4, ARC = 14;
  function smooth(p) { // Catmull-Rom between the points, kept straight on the two flanks so that the corners stay sharp
    const o = [];
    for (let j = 0; j < 12; j++) for (let i = 0; i < PER; i++) {
      const t = i / PER, flank = j < 2 || j > 9, a = p[j], b = p[j + 1], z = p[j - 1] || a, y = p[j + 2] || b;
      const m0 = j === 2 ? [b[0] - a[0], b[1] - a[1]] : [(b[0] - z[0]) / 2, (b[1] - z[1]) / 2], m1 = j === 9 ? [b[0] - a[0], b[1] - a[1]] : [(y[0] - a[0]) / 2, (y[1] - a[1]) / 2];
      o.push([0, 1].map((k) => flank ? a[k] + (b[k] - a[k]) * t : (2 * t ** 3 - 3 * t * t + 1) * a[k] + (t ** 3 - 2 * t * t + t) * m0[k] + (3 * t * t - 2 * t ** 3) * b[k] + (t ** 3 - t * t) * m1[k]));
    }
    o.push(p[12]); return o;
  }
  function section(phi, grow = 0) {
    const sides = []; // always coil H1 first, so that point number j stays on the same side from one angle to the next
    for (let c = 0; c < H.L; c++) {
      const q = law.theta(c, phi), C = Math.cos(q), S = Math.sin(q);
      sides.push({ p: smooth(wallAt(q)).map(([n, s]) => [n * C - s * S, n * S + s * C]) });
    }
    let out = [];
    sides.forEach((s, k) => {
      out.push(...s.p);
      const a = s.p.at(-1), b = sides[(k + 1) % sides.length].p[0], qa = Math.atan2(a[1], a[0]), ra = Math.hypot(...a), rb = Math.hypot(...b);
      let span = Math.atan2(b[1], b[0]) - qa; while (span < 0) span += TAU;
      for (let i = 1; i < ARC; i++) { const t = i / ARC, r = i < 2 || i > ARC - 2 ? ra + (rb - ra) * t : D.vessel.r; out.push([r * Math.cos(qa + span * t), r * Math.sin(qa + span * t)]); }
    });
    if (grow) out = out.map((p, i) => { // offset along the bisector of the two neighbouring edges
      const a = out.at(i - 1), b = out[(i + 1) % out.length], e = [p[0] - a[0], p[1] - a[1]], f = [b[0] - p[0], b[1] - p[1]], le = Math.hypot(...e) || 1, lf = Math.hypot(...f) || 1;
      const n = [e[1] / le + f[1] / lf, -(e[0] / le + f[0] / lf)], l = Math.hypot(...n), k = grow / l * Math.min(2, 2 / l);
      return [p[0] + n[0] * k, p[1] + n[1] * k];
    });
    return out.map(([x, z]) => [H.R + x, z]);
  }
  const boundary = (t, phi) => { let R = 0, Z = 0; for (const [m, n, r, z] of D.plasma.modes) { const a = m * t - 10 * n * phi; R += r * Math.cos(a); Z += z * Math.sin(a); } return [R, Z]; };
  // Openings. Each is a rounded, slanted rectangle looking along `d`; at() is below 1 inside it.
  function hole(phi, kind, grow = 0) {
    const c = Math.cos(phi * DEG), s = Math.sin(phi * DEG), r = [c, s, 0], t = [-s, c, 0], z = [0, 0, 1], neg = (v) => v.map((x) => -x);
    const [o, d, e1, e2, a, b, k] = {
      O: [[0, 0, 0], r, t, z, 44, 57, -.5], U: [[390 * c, 390 * s, 0], z, t, r, 40, 68, .42], L: [[390 * c, 390 * s, 0], neg(z), t, r, 40, 68, -.42], I: [[390 * c, 390 * s, 0], neg(r), t, z, 20, 38, .26],
    }[kind];
    return shape(o, d, e1, e2, a + grow, b + grow, k);
  }
  function shape(o, d, e1, e2, a, b, k = 0, p = 4) {
    return { o, d, e1, e2, a, b, k,
      at(q) {
        const X = q[0] - o[0], Y = q[1] - o[1], Z = q[2] - o[2]; if (X * d[0] + Y * d[1] + Z * d[2] <= 0) return 9;
        const y = X * e2[0] + Y * e2[1] + Z * e2[2], x = (X * e1[0] + Y * e1[1] + Z * e1[2] - k * y) / a, x2 = x * x, y2 = y * y / b / b;
        return p === 4 ? Math.sqrt(Math.sqrt(x2 * x2 + y2 * y2)) : p === 2 ? Math.sqrt(x2 + y2) : (Math.abs(x) ** p + Math.abs(y / b) ** p) ** (1 / p);
      },
      rim(i, n) { const q = TAU * i / n, C = Math.cos(q), S = Math.sin(q), l = (Math.abs(C) ** p + Math.abs(S) ** p) ** (-1 / p), y = b * S * l, x = a * C * l + k * y; return o.map((v, j) => v + x * e1[j] + y * e2[j]); } };
  }
  function tangential({ at, dir }, grow = 0) {
    const c = Math.cos(at * DEG), s = Math.sin(at * DEG), d = [-s * dir, c * dir, 0];
    return shape([D.tangent * c, D.tangent * s, 0], d, [c * dir, s * dir, 0], [0, 0, 1], 27 + grow, 36 + grow, 0, 3);
  }

  function build(THREE, paint) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z), rad = (deg, r = 1, z = 0) => V(r * Math.cos(deg * DEG), r * Math.sin(deg * DEG), z);
    const rootGroup = new THREE.Group(), pieces = [];
    const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
    const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const unit3 = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const polar = (R, z, phi) => [R * Math.cos(phi), R * Math.sin(phi), z];

    // Triangle soup. Every polygon is turned so that its normal points along `out`: a back face seen on screen is a cut.
    function soup() {
      let pos = new Float32Array(9216), nor = new Float32Array(9216), n = 0;
      const put = (p, m) => {
        if (n + 3 > pos.length) { const a = new Float32Array(pos.length * 2), b = new Float32Array(pos.length * 2); a.set(pos); b.set(nor); pos = a; nor = b; }
        pos[n] = p[0]; nor[n++] = m[0]; pos[n] = p[1]; nor[n++] = m[1]; pos[n] = p[2]; nor[n++] = m[2];
      };
      return {
        poly(pts, out, normals) {
          const a = pts[0]; let x = 0, y = 0, z = 0;
          for (let i = 1; i < pts.length - 1; i++) {
            const b = pts[i], c = pts[i + 1], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
            x += uy * vz - uz * vy; y += uz * vx - ux * vz; z += ux * vy - uy * vx;
          }
          const l = Math.hypot(x, y, z); if (l < 1e-6) return;
          const flip = x * out[0] + y * out[1] + z * out[2] < 0, k = (flip ? -1 : 1) / l, flat = normals ? null : [x * k, y * k, z * k];
          for (let i = 1; i < pts.length - 1; i++) { const p = flip ? i + 1 : i, q = flip ? i : i + 1; put(a, flat || normals[0]); put(pts[p], flat || normals[p]); put(pts[q], flat || normals[q]); }
        },
        geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, n), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor.slice(0, n), 3)); return tidy(g); },
      };
    }
    // Shared vertices, so that a sector costs a third of its soup.
    function tidy(g) {
      const p = g.attributes.position.array, n = g.attributes.normal.array, count = p.length / 3, P = [], N = [], ix = new Uint32Array(count);
      let size = 1; while (size < count * 2) size *= 2;
      const table = new Int32Array(size).fill(-1), q = new Int32Array(6), keys = [];
      for (let i = 0; i < count; i++) {
        let h = 0; for (let k = 0; k < 3; k++) { q[k] = Math.round(p[3 * i + k] * 50); q[k + 3] = Math.round(n[3 * i + k] * 20); }
        for (let k = 0; k < 6; k++) h = Math.imul(h ^ q[k], 0x9e3779b1) ^ (h >>> 15);
        let slot = (h >>> 0) & (size - 1), v;
        while ((v = table[slot]) >= 0) { const w = v * 6; if (keys[w] === q[0] && keys[w + 1] === q[1] && keys[w + 2] === q[2] && keys[w + 3] === q[3] && keys[w + 4] === q[4] && keys[w + 5] === q[5]) break; slot = (slot + 1) & (size - 1); }
        if (v < 0) { v = P.length / 3; table[slot] = v; keys.push(q[0], q[1], q[2], q[3], q[4], q[5]); P.push(p[3 * i], p[3 * i + 1], p[3 * i + 2]); N.push(n[3 * i], n[3 * i + 1], n[3 * i + 2]); }
        ix[i] = v;
      }
      const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setIndex(new THREE.BufferAttribute(ix, 1)); g.dispose(); return o;
    }
    function merge(list) {
      const pos = [], nor = [], idx = [];
      for (const g of list) {
        const p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3;
        for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); }
        if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i)); else for (let i = 0; i < p.count; i++) idx.push(base + i);
        g.dispose();
      }
      const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setIndex(idx); return o;
    }
    // Keep the part of a polygon where f >= 0. Vertices are [point, normal].
    function clip(poly, f) {
      const v = poly.map((q) => f(q[0])); if (v.every((x) => x >= 0)) return poly; if (v.every((x) => x < 0)) return [];
      const o = [];
      poly.forEach((q, i) => {
        const j = (i + 1) % poly.length, r = poly[j]; if (v[i] >= 0) o.push(q);
        if ((v[i] >= 0) === (v[j] >= 0)) return;
        // Regula falsi on the straight edge: a few evaluations are enough.
        const [A, An] = q, [B, Bn] = r; let a = 0, b = 1, fa = v[i], fb = v[j], t = 0; const w = [0, 0, 0];
        for (let n = 0; n < 9; n++) {
          t = n % 3 === 2 ? (a + b) / 2 : a + (b - a) * fa / (fa - fb); w[0] = A[0] + (B[0] - A[0]) * t; w[1] = A[1] + (B[1] - A[1]) * t; w[2] = A[2] + (B[2] - A[2]) * t;
          const fv = f(w); if (Math.abs(fv) < 1e-5) break; if ((fv >= 0) === (fa >= 0)) { a = t; fa = fv; } else { b = t; fb = fv; }
        }
        o.push([[w[0], w[1], w[2]], [An[0] + (Bn[0] - An[0]) * t, An[1] + (Bn[1] - An[1]) * t, An[2] + (Bn[2] - An[2]) * t]]);
      });
      return o;
    }
    // A thick wall over a grid: inner face, outer face, edges, and the openings cut through both with their rims.
    // pos(u, v, 0 or 1) gives the two faces; level(point, 0 or 1) is negative inside each face and is used for the rims.
    function skin({ us, vs, pos, holes = [], level, crease = () => false, wrapV = false, edges = 'uv', planes = [] }) {
      const g = soup(), nu = us.length, nv = vs.length, keep = (q) => near.length ? near.reduce((p, h) => p.length ? clip(p, (x) => h.at(x) - 1) : p, q) : q; let near = holes;
      const P = [0, 1].map((t) => us.map((u) => vs.map((v) => pos(u, v, t))));
      const J = (j) => wrapV ? (j + nv - 1) % (nv - 1) : Math.max(0, Math.min(nv - 1, j)), I = (i) => Math.max(0, Math.min(nu - 1, i));
      const memo = new Map(), normal = (t, i, j, side) => { const k = ((t * nu + i) * nv + j) * 2 + (side > 0 ? 1 : 0); let v = memo.get(k); if (!v) memo.set(k, v = normal0(t, i, j, side)); return v; };
      const normal0 = (t, i, j, side) => { // side: which neighbour cell in v asks, so that corners stay sharp
        const c = crease(((j % (nv - 1)) + nv - 1) % (nv - 1)), a = P[t][i][J(c && side > 0 ? j : j - 1)], b = P[t][i][J(c && side < 0 ? j : j + 1)];
        const n = unit3(cross3(sub3(P[t][I(i + 1)][J(j)], P[t][I(i - 1)][J(j)]), sub3(b, a))), out = sub3(P[1][i][J(j)], P[0][i][J(j)]), k = (dot3(n, out) < 0 ? -1 : 1) * (t ? 1 : -1);
        return n.map((x) => x * k);
      };
      const put = (q, out) => { const p = keep(q); if (p.length > 2) g.poly(p.map((x) => x[0]), out, p.map((x) => x[1])); };
      const reach = holes.map((h) => { const s = h.b * Math.abs(h.k) + h.a; return Math.hypot(s, h.b); });
      const close = (q, r) => holes.filter((h, i) => { const v = sub3(q, h.o), s = dot3(v, h.d); return Math.hypot(v[0] - s * h.d[0], v[1] - s * h.d[1], v[2] - s * h.d[2]) < reach[i] + r && s > 0; });
      for (const t of [0, 1]) for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) {
        const e = P[t][i][j]; near = holes.length ? close(e, Math.hypot(...sub3(e, P[t][i + 1][j + 1])) + Math.hypot(...sub3(e, P[t][i + 1][j])) + Math.hypot(...sub3(e, P[t][i][j + 1]))) : holes;
        const c = [[i, j, 1], [i + 1, j, 1], [i + 1, j + 1, -1], [i, j + 1, -1]].map(([a, b, s]) => [P[t][a][b], normal(t, a, b, s)]);
        const out = c[0][1];
        if (near.length) { put([c[0], c[1], c[2]], out); put([c[0], c[2], c[3]], out); } else g.poly(c.map((x) => x[0]), out, c.map((x) => x[1]));
      }
      near = holes;
      const flat = (a, b, c, d, out) => { const q = keep([a, b, c, d].map((x) => [x, out])); if (q.length > 2) g.poly(q.map((x) => x[0]), out); };
      if (edges.includes('u')) for (const [i, k] of [[0, 1], [nu - 1, nu - 2]]) for (let j = 0; j < nv - 1; j++) flat(P[0][i][j], P[1][i][j], P[1][i][j + 1], P[0][i][j + 1], sub3(P[0][i][j], P[0][k][j]));
      if (edges.includes('v') && !wrapV) for (const [j, k] of [[0, 1], [nv - 1, nv - 2]]) for (let i = 0; i < nu - 1; i++) flat(P[0][i][j], P[1][i][j], P[1][i + 1][j], P[0][i + 1][j], sub3(P[0][i][j], P[0][i][k]));
      for (const h of holes) {
        const n = 56, hit = (q, t) => { let a = h.from ?? 0, b = h.to ?? 330; const w = [0, 0, 0]; for (let i = 0; i < 17; i++) { const m = (a + b) / 2; w[0] = q[0] + m * h.d[0]; w[1] = q[1] + m * h.d[1]; w[2] = q[2] + m * h.d[2]; if (level(w, t) < 0) a = m; else b = m; } return q.map((x, k) => x + a * h.d[k]); };
        const ring = seq(n + 1, (i) => { const q = h.rim(i % n, n); return [hit(q, 0), hit(q, 1)]; });
        for (let i = 0; i < n; i++) {
          const [a, b] = ring[i], [d, c] = ring[i + 1], m = a.map((x, k) => (x + c[k]) / 2), axis = dot3(sub3(m, h.o), h.d), out = h.o.map((x, k) => x + axis * h.d[k] - m[k]);
          let q = [a, b, c, d].map((x) => [x, out]);
          for (const f of [...planes, ...holes.filter((x) => x !== h).map((x) => (y) => x.at(y) - 1)]) if (q.length) q = clip(q, f);
          if (q.length > 2) g.poly(q.map((x) => x[0]), out);
        }
      }
      return g.geometry();
    }
    // A closed profile carried along a path. at(u) maps a profile point to space. Capped unless the path closes.
    function sweep(profile, us, at, { closed = false, crease = true } = {}) {
      const g = soup(), n = profile.length, P = us.map((u) => profile.map((p) => at(u, p)));
      const mid = P.map((ring) => ring.reduce((s, p) => s.map((x, k) => x + p[k] / n), [0, 0, 0]));
      const norm = (i, j, m) => { const a = P[Math.max(0, i - 1)][j], b = P[Math.min(us.length - 1, i + 1)][j], c = closed && (i === 0 || i === us.length - 1) ? sub3(P[1][j], P[us.length - 2][j]) : sub3(b, a), e = sub3(P[i][(m + 1) % n], P[i][m]); return unit3(cross3(c, e)); };
      const area = profile.reduce((s, p, i) => { const q = profile[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
      // Direction of the outward normal for this profile, checked once on the first edge that has length.
      for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < n; j++) {
        const k = (j + 1) % n, e = [profile[k][0] - profile[j][0], profile[k][1] - profile[j][1]], w = area > 0 ? [e[1], -e[0]] : [-e[1], e[0]], l = Math.hypot(...w) || 1;
        const m = [(profile[j][0] + profile[k][0]) / 2, (profile[j][1] + profile[k][1]) / 2], out = sub3(at(us[i], [m[0] + w[0] / l * .1, m[1] + w[1] / l * .1]), at(us[i], m));
        const N = [[i, j], [i + 1, j], [i + 1, k], [i, k]].map(([a, b]) => { let v = crease ? norm(a, b, j) : unit3(sub3(P[a][b], mid[a])); if (dot3(v, out) < 0) v = v.map((x) => -x); return v; });
        g.poly([P[i][j], P[i + 1][j], P[i + 1][k], P[i][k]], out, N);
      }
      if (!closed) for (const [i, k] of [[0, 1], [us.length - 1, us.length - 2]]) {
        const out = sub3(mid[i], mid[k]);
        for (const t of THREE.ShapeUtils.triangulateShape(profile.map(([x, y]) => new THREE.Vector2(x, y)), [])) g.poly(t.map((q) => P[i][q]), out);
      }
      return g.geometry();
    }
    const span = (a, b, n) => seq(n + 1, (i) => a + (b - a) * i / n);
    const revolve = (profile, a, b, n) => { const whole = Math.abs(b - a) >= 360; return sweep(profile, span(a * DEG, b * DEG, n ?? Math.max(1, Math.ceil(Math.abs(b - a) / 3))), (u, [R, z]) => polar(R, z, u), { closed: whole }); };
    const rect = (x, z, w, h, c = 0) => c ? [[x - w / 2 + c, z - h / 2], [x + w / 2 - c, z - h / 2], [x + w / 2, z - h / 2 + c], [x + w / 2, z + h / 2 - c], [x + w / 2 - c, z + h / 2], [x - w / 2 + c, z + h / 2], [x - w / 2, z + h / 2 - c], [x - w / 2, z - h / 2 + c]] : [[x - w / 2, z - h / 2], [x + w / 2, z - h / 2], [x + w / 2, z + h / 2], [x - w / 2, z + h / 2]];
    // A flat plate cut in the R, Z plane at one toroidal angle, with holes.
    function plate(outline, holes, phi, off, t) {
      const sh = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y))); holes.forEach((h) => sh.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y)))));
      const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 20 }); g.deleteAttribute('uv'); g.translate(0, 0, -t / 2 - off);
      const a = phi * DEG; return g.applyMatrix4(new THREE.Matrix4().makeBasis(V(Math.cos(a), Math.sin(a), 0), V(0, 0, 1), V(Math.sin(a), -Math.cos(a), 0)));
    }
    const circle = (x, y, r, n = 24) => seq(n, (i) => [x + r * Math.cos(TAU * i / n), y + r * Math.sin(TAU * i / n)]);
    function hull(pts) { const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (l) => { const h = []; for (const q of l) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (q[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (q[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(q); } h.pop(); return h; }; return [...half(p), ...half(p.reverse())]; }
    // A frame with x along `d` and z up as far as possible (outwards when `d` is vertical).
    function frame(o, d) { const x = V(...d).normalize(), y = (Math.abs(x.z) > .999 ? V(1, 0, 0) : V(0, 0, 1)).cross(x).normalize(), z = x.clone().cross(y); return new THREE.Matrix4().makeBasis(x, y, z).setPosition(V(...o)); }
    const box = (x, y, z, X = 0, Y = 0, Z = 0) => { const g = new THREE.BoxGeometry(x, y, z).translate(X, Y, Z); g.deleteAttribute('uv'); return g; };
    const tube = (ro, ri, a, b, seg = 40) => sweep([[a, ri], [b, ri], [b, ro], [a, ro]], span(0, TAU, seg), (u, [x, r]) => [x, r * Math.cos(u), r * Math.sin(u)], { closed: true }); // along local x
    const rod = (r, a, b, seg = 28) => { const g = new THREE.CylinderGeometry(r, r, b - a, seg).rotateZ(-Math.PI / 2).translate((a + b) / 2, 0, 0); g.deleteAttribute('uv'); return g; };

    function piece(part, label, { apart = V(0, 0, 0), detach = V(0, 0, 0), front = false } = {}) {
      const g = new THREE.Group(); Object.assign(g.userData, { part, label, apart, detach, front }); rootGroup.add(g); pieces.push(g); return g;
    }
    const tag = (pc, m, o) => { m.userData.sub = o.sub; m.userData.ex = (o.ex || V(0, 0, 0)).clone(); if (o.mode) m.userData.mode = o.mode; pc.add(m); return m; };
    const add = (pc, geometry, tone, o) => tag(pc, paint(geometry, tone, { part: pc.userData.part }), o);
    const addInst = (pc, geometry, tone, matrices, o) => tag(pc, paint.instanced(geometry, tone, matrices, { part: pc.userData.part }), o);
    const turned = (g, deg) => g.clone().rotateZ(deg * DEG);
    const inCut = (deg) => { const q = ((deg % 360) + 360) % 360; return q > D.cut[0] && q < D.cut[1]; };
    const portName = (deg) => { const j = Math.round((18 - deg) / 36); return ((j % 10) + 10) % 10 + 1; };
    const TIER = { bell: 710, coils: 530, shell: 355, vessel: -455, shellLow: -690, coilsLow: -825, posts: -910, base: -960 };

    // Plasma: the traced boundary, turning five times against the winding for each trip round the machine.
    {
      const pc = piece('plasma', 'Inside the helical coils', { detach: V(0, 0, 40) }), nt = 72, per = 32, np = per * 10, P = [], N = [], ix = [];
      const ring = seq(per, (i) => seq(nt, (j) => boundary(TAU * j / nt, TAU * i / np))); // one field period, then repeated
      const pt = (i, j) => polar(...ring[(i + np) % per][(j + nt) % nt], TAU * i / np);
      for (let i = 0; i <= np; i++) for (let j = 0; j <= nt; j++) {
        P.push(...pt(i, j)); N.push(...unit3(cross3(sub3(pt(i + 1, j), pt(i - 1, j)), sub3(pt(i, j + 1), pt(i, j - 1)))));
        if (i < np && j < nt) { const k = i * (nt + 1) + j; ix.push(k, k + nt + 1, k + nt + 2, k, k + nt + 2, k + 1); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(ix);
      add(pc, g, 'plasma', { sub: 'Plasma boundary' });
    }

    // The two helical coils. One closed loop each: five turns the short way round for one turn the long way.
    const K = D.pack, half = 32, along = (c) => (u, [r, s]) => law.point(c, u, r, s);
    const bowl = [[74, 6], [76, 14], [80, 21.5], [88, 28.5], [96, 32], [112.6, 32]], flip = (l) => l.map(([r, q]) => [r, -q]).reverse(), can = [...flip(bowl), ...bowl], lid = [[112.6, -32], [112.6, 32], [121, 32], [123, 30], [123, -30], [121, -32]];
    const SEC = [283.5, 292.5]; // the opened length of coil H1
    for (const c of [0, 1]) {
      const pc = piece('helical', c ? 'Coil H2' : 'Coil H1'), us = c ? span(0, TAU, 600) : span(SEC[1] * DEG, SEC[0] * DEG + TAU, 585), closed = !!c, tone = c ? 'teal' : 'copper';
      add(pc, sweep(can, us, along(c), { closed }), tone, { sub: 'Coil can' });
      add(pc, sweep(lid, us, along(c), { closed }), tone, { sub: 'Top cover' });
      add(pc, merge([-1, 1].map((s) => sweep(rect(123.4, s * 27, 1.4, 2.6), us, along(c), { closed }))), 'steel2', { sub: 'Top cover' });
    }
    // A short length of coil H1, opened. Its channel, blocks and cover fill the gap left in the sweep above.
    {
      const mid = (SEC[0] + SEC[1]) / 2, n = rad(mid), pc = piece('section', 'Coil H1, facing you', { detach: n.clone().multiplyScalar(30) });
      const us = span(SEC[0] * DEG, SEC[1] * DEG, 10), ex = (k) => n.clone().multiplyScalar(k), trough = [[112.6, 26.75], [94, 26.75], [91, 25.2], [86.5, 21.8], [82.4, 17.8], [79, 13.7]], wall = [...can, ...trough, ...flip(trough)];
      add(pc, sweep(wall, us, along(0)), 'copper', { sub: 'Coil can', ex: ex(-36) });
      let r = K.r0, layer = 0;
      for (const [q, [id, count]] of [['H-I', 8], ['H-M', 6], ['H-O', 6]].entries()) {
        const list = [];
        for (let i = 0; i < count; i++, layer++) { const m = K.layers[layer]; for (let j = 0; j < m; j++) list.push(sweep(rect(r + K.h / 2, (j - (m - 1) / 2) * (K.w + K.dw), K.h, K.w), us.filter((_, k) => k % 2 === 0), along(0))); r += K.h + K.dh; }
        r += K.gap; add(pc, merge(list), ['bronze', 'gold', 'bronze'][q], { sub: 'Block ' + id, ex: ex(8 + 24 * q) });
      }
      add(pc, sweep(lid, us, along(0)), 'copper', { sub: 'Top cover', ex: ex(92), mode: 'front' });
    }

    // Poloidal coils: three pairs of plain rings, eight double pancakes high.
    const TONE = { IV: 'gold', IS: 'bronze', OV: 'gold' }, WORD = { IV: 'inner vertical', IS: 'inner shaping', OV: 'outer vertical' };
    for (const q of D.poloidal) for (const s of [1, -1]) {
      const pc = piece('pf' + q.id, (s > 0 ? 'Upper ' : 'Lower ') + WORD[q.id], { apart: V(0, 0, s > 0 ? TIER.coils : TIER.coilsLow), detach: V(0, 0, 30 * s) }), h = q.h / 8;
      const cut = s > 0 && q.id !== 'IV' ? [[0, D.cut[0]], [D.cut[0], 360]] : [[0, 360]];
      for (const [a, b] of cut) {
        const o = { sub: 'Winding pack', mode: a ? 'front' : undefined }, one = revolve(rect(q.R, s * q.z, q.w - 1.2, h - .5, 1), a, b, Math.round((b - a) / 4));
        add(pc, merge(seq(8, (i) => one.clone().translate(0, 0, (i - 3.5) * h))), TONE[q.id], o);
        add(pc, revolve(rect(q.R, s * q.z, q.w - 3, q.h - 1.4), a, b, Math.round((b - a) / 4)), 'steel2', o);
      }
    }

    // Vacuum vessel, one field period per sector. The trough follows each helical coil.
    const VT = D.vessel.t, cache = new Map(), at = (phi, t) => { const k = phi.toFixed(6) + t; if (!cache.has(k)) cache.set(k, section(phi, t * VT)); return cache.get(k); };
    const NV = at(0, 0).length, torus = (r) => (p) => Math.hypot(Math.hypot(p[0], p[1]) - 390, p[2]) - r;
    const side = (deg, s) => { const n = [-Math.sin(deg * DEG) * s, Math.cos(deg * DEG) * s, 0]; return (p) => dot3(p, n) + 1e-6; };
    const lobe = (p, t) => torus(D.vessel.r + t * VT)(p);
    const portsIn = (deg, g = 0) => [hole(18, 'O', g), hole(0, 'U', g), hole(36, 'U', g), hole(0, 'L', g), hole(36, 'L', g), ...(D.inner.some((j) => (D.oport(j) - deg) % 360 === 0) ? [hole(18, 'I', g)] : []),
      ...D.tport.map((t) => tangential({ ...t, at: t.at - deg + 18 }, g)).filter((h) => { const q = h.o.map((x, k) => x + 415 * h.d[k]), a = Math.atan2(q[1], q[0]) / DEG; return a > 0 && a < 36; }).map((h) => ({ ...h, from: 300, to: 480 }))];
    const variants = new Map(), variant = (name, deg, make) => { const k = name + portsIn(deg).length + (D.tport.find((t) => { const q = t.at + t.dir * 48.4 - deg; return Math.abs(((q % 360) + 540) % 360 - 180) < 18; })?.dir ?? 0); if (!variants.has(k)) variants.set(k, make()); return turned(variants.get(k), deg - 18); };
    for (let k = 0; k < 10; k++) {
      const deg = 18 + 36 * k, o = { front: inCut(deg), detach: rad(deg, 60) };
      const pc = piece('vessel', 'Sector at port ' + portName(deg) + '-O', { ...o, apart: V(0, 0, TIER.vessel) });
      add(pc, variant('vessel', deg, () => skin({ us: span(0, 36 * DEG, 26), vs: seq(NV + 1, (j) => j), wrapV: true, pos: (u, j, t) => { const [R, z] = at(u, t)[j % NV]; return polar(R, z, u); },
        crease: (j) => { const m = j % (NV / 2); return m === 0 || m === 8 || m === 40 || m === 48; }, holes: portsIn(deg), level: lobe, planes: [side(0, 1), side(36, -1)] })), 'steel2', { sub: 'Vessel wall' });

      // Divertor tiles sit on the flanks of the trough, where the open field lines leave the plasma edge.
      const dv = piece('divertor', 'Sector at port ' + portName(deg) + '-O', { ...o, detach: rad(deg, 90), apart: V(0, 0, TIER.vessel) }), list = [];
      const mid2 = (c, s, phi) => { const q = law.theta(c, phi), w = wallAt(q), a = w[s ? 11 : 1], n = [w[s ? 12 : 0][0] - w[s ? 10 : 2][0], w[s ? 12 : 0][1] - w[s ? 10 : 2][1]], C = Math.cos(q), S = Math.sin(q), t = ([x, y]) => [x * C - y * S, x * S + y * C]; return [t(a), t(n)]; };
      for (const c of [0, 1]) for (const s of [0, 1]) {
        let phi = (deg - 18) * DEG + .004;
        while (phi < (deg + 18) * DEG - .004) {
          const [p, n] = mid2(c, s, phi), [q] = mid2(c, s, phi + 1e-3), o3 = polar(390 + p[0], p[1], phi), dir = sub3(polar(390 + q[0], q[1], phi + 1e-3), o3), speed = Math.hypot(...dir) * 1e3, x = unit3(dir);
          let y = unit3([n[0] * Math.cos(phi), n[0] * Math.sin(phi), n[1]]), z = unit3(cross3(x, y)); const inward = sub3(polar(390, 0, phi), o3); if (dot3(z, inward) < 0) { z = z.map((v) => -v); }
          y = cross3(z, x);
          const O = o3.map((v, i) => v + z[i] * 2.6), pt = [390 + p[0], p[1], phi];
          if (!portsIn(deg, 7).some((h) => h.at(polar(pt[0], pt[1], phi - (deg - 18) * DEG)) < 1)) list.push(new THREE.Matrix4().makeBasis(V(...x), V(...y), V(...z)).setPosition(V(...O)));
          phi += 11.5 / speed;
        }
      }
      addInst(dv, tileG(), 'graphite', list, { sub: 'Graphite tiles', ex: V(0, 0, 0) }); addInst(dv, railG(), 'copper', list, { sub: 'Heat sinks', ex: V(0, 0, 0) });
    }
    function tileG() { return box(10.6, 24, 2.2, 0, 0, 1.4); }
    function railG() { return box(7, 18, 2, 0, 0, -1); }

    // Support shell: ten sectors, each with an upper and a lower half, with the arms that hold the helical coils
    // and the ribs that hold the poloidal coils.
    const SH = D.shell, arms = [-1, 1].map((s) => rect(149.5, s * 27, 53, 10));
    const shellHoles = (deg) => portsIn(deg, 7);
    const ribs = (s) => D.poloidal.flatMap((q) => {
      const z = s * q.z, b = [[q.R - q.w / 2 - 9, z - q.h / 2 - 8], [q.R + q.w / 2 + 9, z - q.h / 2 - 8], [q.R + q.w / 2 + 9, z + q.h / 2 + 8], [q.R - q.w / 2 - 9, z + q.h / 2 + 8]], th = Math.atan2(z, q.R - 390), foot = [-1, 1].map((k) => (q.id === 'IV' ? k * .09 : k * .19)).map((k) => [390 + 184.5 * Math.cos(th + k), 184.5 * Math.sin(th + k)]);
      return [-9, 9].map((off) => plate(hull([...b, ...foot]), [rect(q.R, z, q.w + .6, q.h + .6)], 18, off, 4));
    });
    const ribG = { 1: merge(ribs(1)), '-1': merge(ribs(-1)) };
    for (let k = 0; k < 10; k++) for (const s of [1, -1]) {
      const deg = 18 + 36 * k, name = (s > 0 ? 'Upper half at port ' : 'Lower half at port ') + portName(deg) + '-O';
      const pc = piece('shell', name, { front: inCut(deg), apart: V(0, 0, s > 0 ? TIER.shell : TIER.shellLow), detach: rad(deg, 70, 50 * s) });
      const o = { sub: 'Shell wall' };
      add(pc, variant('shell' + s, deg, () => skin({ us: span(0, 36 * DEG, 18), vs: span(0, Math.PI, 30), pos: (u, v, t) => polar(390 + (t ? SH.ro : SH.ri) * Math.cos(v), s * (t ? SH.ro : SH.ri) * Math.sin(v), u), holes: shellHoles(deg), level: (p, t) => torus(t ? SH.ro : SH.ri)(p), planes: [side(0, 1), side(36, -1), (p) => s * p[2] + 1e-6] })), 'steel', o);
      // Between phi = 36k and 36(k+1) one coil runs over the top and the other one underneath.
      const c = (s > 0) === (k % 2 === 0) ? 1 : 0;
      add(pc, merge(arms.map((p) => sweep(p, span(36 * k * DEG, 36 * (k + 1) * DEG, 30), along(c)))), 'steel2', { sub: 'Coil arms' });
      add(pc, turned(ribG[s], deg - 18), 'steel2', { sub: 'Poloidal coil ribs' });
    }

    // Ten folded posts carry the cold mass on the cryostat base.
    for (let k = 0; k < 10; k++) {
      const deg = 18 + 36 * k, pc = piece('posts', 'Post under port ' + portName(deg) + '-O', { front: false, apart: V(0, 0, TIER.posts), detach: rad(deg, 80) }), put = (g) => g.applyMatrix4(new THREE.Matrix4().makeRotationZ(deg * DEG));
      add(pc, put(merge([box(44, 56, 21, 430, 0, -194), box(70, 76, 9, 430, 0, -208), box(70, 82, 12, 430, 0, -324)])), 'steel2', { sub: 'Head and foot' });
      add(pc, put(merge(seq(7, (i) => box(3, 60, 84, 430 + (i - 3) * 9.4, 0, -256)))), 'graphite', { sub: 'Carbon-fibre plates' });
      add(pc, put(merge([-1, 1].map((s) => box(4, 74, 58, 430 + s * 33, 0, -289)))), 'steel', { sub: 'Folded steel plates' });
    }

    // Ports: ducts from the vessel, through shell and cryostat, to a flange.
    function duct(h, level, stops, t = 1.4, n = 48) { // stops: distance along h.d, and the size of the opening there
      const g = soup(), ring = (grow, d) => seq(n, (i) => { const e = { ...h, a: 0 }, q = d.shape(grow).rim(i, n); if (d.s !== null) return q.map((x, k) => x + d.s * h.d[k]); let a = h.from ?? 100, b = h.to ?? 330; for (let m = 0; m < 26; m++) { const c = (a + b) / 2; if (level(q.map((x, k) => x + c * h.d[k])) < 0) a = c; else b = c; } return q.map((x, k) => x + a * h.d[k]); });
      const inn = stops.map((d) => ring(0, d)), out = stops.map((d) => ring(t, d));
      const ax = (p) => { const s = dot3(sub3(p, h.o), h.d); return h.o.map((x, k) => x + s * h.d[k]); };
      for (let j = 0; j < stops.length - 1; j++) for (let i = 0; i < n; i++) { const m = (i + 1) % n; for (const [A, sign] of [[inn, -1], [out, 1]]) { const p = [A[j][i], A[j + 1][i], A[j + 1][m], A[j][m]], c = p[0].map((x, k) => (x + p[2][k]) / 2), r = sub3(c, ax(c)); g.poly(p, Math.abs(stops[j].s - stops[j + 1].s) < .01 ? h.d.map((x) => x * sign * (stops[j].size > stops[j + 1].size ? 1 : -1)) : r.map((x) => x * sign)); } }
      for (const [j, sign] of [[0, -1], [stops.length - 1, 1]]) for (let i = 0; i < n; i++) { const m = (i + 1) % n; g.poly([inn[j][i], out[j][i], out[j][m], inn[j][m]], h.d.map((x) => x * sign)); }
      return g.geometry();
    }
    const resize = (h, a, b, p = 4, k = h.k) => (g) => shape(h.o, h.d, h.e1, h.e2, a + g, b + g, k, p);
    const slab = (h, a, b, p, k, s0, s1, bore) => { const n = 56, ring = (f, s) => seq(n, (i) => resize(h, a, b, p, k)(f).rim(i, n).map((x, j) => x + s * h.d[j])), g = soup(), A = ring(0, s0), B = ring(0, s1), C = bore ? seq(n, (i) => resize(h, bore[0], bore[1], bore[2], k)(0).rim(i, n).map((x, j) => x + s0 * h.d[j])) : null, E = C && C.map((q) => q.map((x, j) => x + (s1 - s0) * h.d[j]));
      for (let i = 0; i < n; i++) { const m = (i + 1) % n, c = (P, s) => h.o.map((x, j) => x + s * h.d[j]); g.poly([A[i], B[i], B[m], A[m]], sub3(A[i], c(A, s0))); if (C) { g.poly([C[i], E[i], E[m], C[m]], sub3(c(A, s0), C[i])); g.poly([A[i], A[m], C[m], C[i]], h.d.map((x) => -x)); g.poly([B[i], B[m], E[m], E[i]], h.d); } else { g.poly([A[i], A[m], c(A, s0)], h.d.map((x) => -x)); g.poly([B[i], B[m], c(B, s1)], h.d); } }
      return g.geometry(); };
    const wallOut = (p) => torus(D.vessel.r)(p);
    const st = (h, s, a, b, p, k) => ({ s, size: a, shape: resize(h, a, b, p, k) });
    const drift = V(0, 0, TIER.vessel);
    for (let j = 1; j <= 10; j++) {
      const deg = D.oport(j), h = { ...hole(deg, 'O'), from: 420, to: 560 }, pc = piece('ports', 'Port ' + j + '-O', { front: inCut(deg), apart: drift, detach: rad(deg, 60) });
      add(pc, duct(h, wallOut, [st(h, null, h.a, h.b, 4, h.k), st(h, 625, h.a, h.b, 4, h.k)]), 'steel2', { sub: 'Port duct' });
      add(pc, merge([slab(h, 101.5, 101.5, 2, 0, 625, 628, [h.a + 1.4, h.b + 1.4, 4]), duct(h, wallOut, [st(h, 628, 100, 100, 2, 0), st(h, 706, 100, 100, 2, 0)]), slab(h, 114, 114, 2, 0, 700, 706, [101.4, 101.4, 2])]), 'steel', { sub: 'Port duct' });
      add(pc, slab(h, 114, 114, 2, 0, 706.5, 713), 'blue', { sub: 'Port flange' });
    }
    for (let k = 0; k < 10; k++) for (const s of [1, -1]) {
      const deg = 36 * k, h = { ...hole(deg, s > 0 ? 'U' : 'L'), from: 100, to: 190 }, end = s > 0 ? 358 : 352, n = portName(deg + 18), pc = piece('ports', 'Port ' + ((n % 10) + .5) + (s > 0 ? '-U' : '-L'), { front: inCut(deg || 360) && deg !== 0, apart: V(0, 0, s > 0 ? TIER.bell : TIER.base), detach: V(0, 0, 60 * s) });
      add(pc, duct(h, wallOut, [st(h, null, h.a, h.b, 4), st(h, 262, h.a, h.b, 4), st(h, 262, h.a + 12, h.b + 20, 4), st(h, end - 6, h.a + 12, h.b + 20, 4)]), 'steel2', { sub: 'Port duct' });
      add(pc, slab(h, h.a + 22, h.b + 30, 4, h.k, end - 6, end - 1), 'steel', { sub: 'Port duct' }); add(pc, slab(h, h.a + 22, h.b + 30, 4, h.k, end - .5, end + 6), 'blue', { sub: 'Port flange' });
    }
    for (const j of D.inner) {
      const deg = D.oport(j), h = { ...hole(deg, 'I'), from: 100, to: 190 }, pc = piece('ports', 'Port ' + j + '-I', { front: false, apart: drift, detach: rad(deg, -20) });
      add(pc, duct(h, wallOut, [st(h, null, h.a, h.b, 4), st(h, 283, h.a, h.b, 4)]), 'steel2', { sub: 'Port duct' }); add(pc, slab(h, 30, 48, 4, h.k, 283.5, 288), 'blue', { sub: 'Port flange' });
    }
    for (const t of D.tport) {
      const h = { ...tangential(t), from: 330, to: 470 }, pc = piece('ports', 'Port ' + t.id, { apart: drift, detach: V(...h.d).multiplyScalar(60) });
      add(pc, duct(h, wallOut, [st(h, null, h.a, h.b, 3), st(h, 500, h.a, h.b, 3), st(h, 500, 47, 47, 2), st(h, 590, 47, 47, 2)]), 'steel2', { sub: 'Port duct' });
      add(pc, slab(h, 56, 56, 2, 0, 586, 590, [48.4, 48.4, 2]), 'steel', { sub: 'Port duct' }); add(pc, slab(h, 56, 56, 2, 0, 590.5, 596), 'blue', { sub: 'Port flange' });
    }

    // Outer cryostat. The front is left open in every view so that the coils stay in sight.
    {
      const C = D.cryostat, a = C.open[1], b = C.open[0] + 360, us = span(a * DEG, b * DEG, 96), RM = 394.5, holesAll = (k) => [...seq(10, (i) => ({ ...shape([0, 0, 0], [Math.cos(D.oport(i + 1) * DEG), Math.sin(D.oport(i + 1) * DEG), 0], [-Math.sin(D.oport(i + 1) * DEG), Math.cos(D.oport(i + 1) * DEG), 0], [0, 0, 1], 104, 104, 0, 2), from: 500, to: 800, deg: D.oport(i + 1) })), ...D.tport.map((t) => ({ ...tangential(t), from: 480, to: 700 })).map((h) => ({ ...shape(h.o, h.d, h.e1, h.e2, 51, 51, 0, 2), from: 480, to: 700 }))];
      const open = (deg) => { const q = ((deg % 360) + 360) % 360; return q > C.open[0] - 2 && q < C.open[1] + 2; };
      const shut = [side(a, 1), side(b, -1)], within = (p) => { let q = Math.atan2(p[1], p[0]) / DEG; while (q < a) q += 360; return Math.min(q - a, b - q); };
      const vert = (kind, g) => seq(10, (k) => ({ ...hole(36 * k, kind), k })).filter((h) => !open(36 * h.k)).map((h) => ({ ...shape(h.o, h.d, h.e1, h.e2, h.a + 15 + g, h.b + 23 + g, h.k === undefined ? 0 : (kind === 'U' ? .42 : -.42)), from: 200, to: 400 }));
      const dome = (t) => ({ a: 275.5 + 5 * t, b: 170 + 5 * t });
      const bell = piece('outerVessel', 'Upper dome', { apart: V(0, 0, TIER.bell), detach: V(0, 0, 90) });
      add(bell, skin({ us, vs: span(0, Math.PI, 40), pos: (u, v, t) => { const e = dome(t); return polar(RM + e.a * Math.cos(v), C.flange + e.b * Math.sin(v), u); }, holes: vert('U', 0), level: (p, t) => { const e = dome(t), R = Math.hypot(p[0], p[1]); return Math.hypot((R - RM) / e.a, (p[2] - C.flange) / e.b) - 1; }, planes: [within] }), 'blue', { sub: 'Dome' });
      add(bell, merge([revolve(rect(683, C.flange + 3.6, 26, 6.4), a, b, 96), revolve(rect(107, C.flange + 3.6, 24, 6.4), a, b, 60)]), 'steel2', { sub: 'Main flange' });
      const wall = piece('outerVessel', 'Side wall', { apart: V(0, 0, TIER.base), detach: V(0, 0, -90) });
      add(wall, skin({ us, vs: span(C.base, C.flange - 6, 14), pos: (u, z, t) => polar(C.r - 5 + 5 * t, z, u), holes: holesAll().filter((h) => { const q = h.o.map((x, k) => x + (h.from === 500 ? 675 : 568) * h.d[k]); return !open(Math.atan2(q[1], q[0]) / DEG); }), level: (p, t) => Math.hypot(p[0], p[1]) - (C.r - 5 + 5 * t), planes: [within] }), 'blue', { sub: 'Side wall' });
      add(wall, merge([revolve(rect(683, C.flange - 3.4, 26, 6.4), a, b, 96), revolve(rect(107, C.flange - 3.4, 24, 6.4), a, b, 60)]), 'steel2', { sub: 'Main flange' });
      add(wall, revolve(rect(C.bore + 2.5, (C.base + C.flange - 6) / 2, 5, C.flange - 6 - C.base), a, b, 60), 'blue', { sub: 'Inner bore' });
      const base = piece('outerVessel', 'Base', { apart: V(0, 0, TIER.base), detach: V(0, 0, -170) });
      add(base, skin({ us: span(0, TAU, 120), vs: span(108, 690, 26), pos: (u, R, t) => polar(R, C.base - 10 + 10 * (1 - t), u), edges: 'v', holes: seq(10, (k) => { const h = hole(36 * k, 'L'); return { ...shape(h.o, h.d, h.e1, h.e2, h.a + 15, h.b + 23, -.42), from: 200, to: 420 }; }), level: (p, t) => -(p[2] - C.base) - 10 * t }), 'steel2', { sub: 'Base plate' });
      const legs = seq(10, (k) => 18 + 36 * k).flatMap((deg) => [-40, 40].map((off) => plate([[215, -418], [585, -418], [572, -550], [228, -550]], [circle(290, -480, 26), circle(400, -480, 26), circle(510, -480, 26)], deg, off, 5)));
      const girder = seq(10, (k) => 18 + 36 * k).flatMap((deg) => [-40, 40].map((off) => plate([[118, -341], [655, -341], [655, -370], [600, -416], [118, -416]], seq(5, (i) => circle(190 + 90 * i, -365, 7, 14)), deg, off, 5)));
      add(base, merge(girder), 'steel', { sub: 'Base structure' }); add(base, merge([...legs, ...seq(10, (k) => box(380, 100, 5, 400, 0, -547.5).rotateZ((18 + 36 * k) * DEG)), ...seq(10, (k) => box(390, 100, 4, 400, 0, -417).rotateZ((18 + 36 * k) * DEG))]), 'steel2', { sub: 'Base structure' });
    }

    // Heating. Injectors and launchers are shortened, schematic bodies at the ports named in the port drawings.
    function injector(label, m, s0, dir, sources) {
      const pc = piece('nbi', label, { apart: V(...dir).multiplyScalar(260), detach: V(...dir).multiplyScalar(60) }), at = (g) => g.applyMatrix4(m);
      add(pc, at(merge([tube(40, 37, s0, s0 + 46), tube(50, 37, s0, s0 + 4), tube(50, 37, s0 + 42, s0 + 46)])), 'steel2', { sub: 'Beam duct' });
      add(pc, at(merge([rod(100, s0 + 46, s0 + 250, 40), tube(106, 100, s0 + 46, s0 + 54), tube(106, 100, s0 + 144, s0 + 150), tube(106, 100, s0 + 242, s0 + 250)])), 'steel', { sub: 'Beam tank' });
      add(pc, at(merge([-1, 1].flatMap((k) => [rod(34, s0 + 250, s0 + 318).translate(0, sources === 'y' ? 48 * k : 0, sources === 'y' ? 0 : 48 * k)]))), 'gold', { sub: 'Ion sources' });
      const floor = D.cryostat.floor, foot = [];
      for (const k of [-1, 1]) {
        const x = s0 + 148 + 72 * k; foot.push(box(16, 150, 12, x, 0, -108), box(12, 130, 8, x, 0, (floor - 108) / 2));
        for (const y of [-62, 62]) foot.push(box(14, 14, -114 - floor, x, y, (floor - 114) / 2), box(34, 34, 5, x, y, floor + 2.5));
      }
      for (const y of [-62, 62]) foot.push(box(144, 10, 10, s0 + 148, y, -122), box(144, 8, 8, s0 + 148, y, (floor - 108) / 2));
      add(pc, at(merge(foot)), 'steel2', { sub: 'Stand' });
    }
    for (const [n, id] of [[1, '1-T'], [2, '10-T'], [3, '7-T']]) { const t = D.tport.find((x) => x.id === id), h = tangential(t); injector('Injector ' + n + ', port ' + id, frame(h.o, h.d), 596.5, h.d, 'y'); }
    for (const [n, j] of [[4, 5], [5, 1]]) { const h = hole(D.oport(j), 'O'); injector('Injector ' + n + ', port ' + j + '-O', frame([0, 0, 0], h.d), 713.5, h.d, 'z'); }

    // Microwave launchers: waveguides through a port, each ending at a steering mirror inside the vessel.
    function launcher(label, deg, list, front, apart) {
      const pc = piece('ech', label, { front, apart, detach: rad(deg, 60) }), m = new THREE.Matrix4().makeRotationZ(deg * DEG);
      const guides = list.map(({ o, d, s0, s1 }) => merge([tube(4.4, 3.2, s0, s1, 24), tube(6, 4.4, s1 - 2, s1, 24), tube(6, 4.4, (s0 + s1) / 2 - 2, (s0 + s1) / 2, 24)]).applyMatrix4(frame(o, d)));
      add(pc, merge(guides).applyMatrix4(m), 'copper', { sub: 'Waveguides' });
      add(pc, merge(list.map(({ o, d, s0, face }) => rod(11, -1.2, 1.2, 32).applyMatrix4(frame(o.map((x, k) => x + (s0 - 13) * d[k]), face)))).applyMatrix4(m), 'gold', { sub: 'Steering mirrors' });
      add(pc, merge(list.map(({ o, d, s0 }) => box(16, 2.4, 2.4, s0 - 5, 0, -7.5).applyMatrix4(frame(o, d)))).applyMatrix4(m), 'steel2', { sub: 'Mirror arms' });
    }
    {
      const deg = D.oport(2), out = rad(deg, 260), row = [[-26, 26], [2, 26], [-2, -26], [26, -26]];
      launcher('Port 2-O', deg, row.map(([y, z]) => ({ o: [0, y, z], d: [1, 0, 0], s0: 512, s1: 770, face: [-.8, 0, z > 0 ? -.6 : .6] })), true, out);
      for (const [name, a] of [['Port 5.5-U', 216], ['Port 1.5-U', 0]]) launcher(name, a, [{ o: [408, 7, 0], d: [0, 0, 1], s0: 128, s1: 410, face: [-.5, 0, -.8] }], false, V(0, 0, 0).add(rad(a, 200, 330)));
    }

    // Ion cyclotron antennas: a pair of loops enters through the upper and the lower port at two places.
    for (const [kind, at0, pos] of [['HAS', 288, '3.5'], ['FAIT', 252, '4.5']]) for (const s of [1, -1]) {
      const pc = piece('icrf', kind + ', port ' + pos + (s > 0 ? '-U' : '-L'), { front: true, apart: rad(at0, 280, 130 * s), detach: rad(at0, 40, 40 * s) }), m = new THREE.Matrix4().makeRotationZ(at0 * DEG), put = (g) => g.applyMatrix4(m), y0 = 9 * s;
      const w = kind === 'HAS' ? 40 : 30;
      add(pc, put(box(5, w, 56, 440, y0, s * 36)), 'steel2', { sub: 'Antenna box' });
      add(pc, put(merge(kind === 'HAS' ? [-1, 1].map((k) => box(1.6, 12, 46, 435.2, y0 + 9.6 * k, s * 36)) : [-1, 1].map((k) => box(1.6, 20, 21, 435.2, y0, s * 36 + 12.5 * k)))), 'copper', { sub: 'Current straps' });
      add(pc, put(merge([...seq(15, (i) => rod(.7, -w / 2, w / 2, 10).rotateZ(Math.PI / 2).translate(432.4, y0, s * 36 + (i - 7) * 3.7)), ...[-1, 1].map((k) => box(8, 1.4, 56, 435, y0 + k * w / 2, s * 36))])), 'steel', { sub: 'Faraday shield' });
      add(pc, put(merge([-1, 1].map((k) => { const g = rod(6.5, 0, 346, 24).applyMatrix4(frame([440, y0 + k * 9, s * 64], [0, 0, s])); return g; }))), 'bronze', { sub: 'Feed lines' });
    }

    // Drop degenerate triangles, once per shared buffer.
    const seen = new Set(), a0 = V(), a1 = V(), a2 = V();
    rootGroup.traverse((m) => {
      if (!m.isMesh || seen.has(m.geometry)) return; const g = m.geometry, p = g.attributes.position, ix = g.index?.array, out = []; seen.add(g);
      for (let j = 0; j < (ix?.length ?? p.count); j += 3) {
        const x = ix ? ix[j] : j, y = ix ? ix[j + 1] : j + 1, z = ix ? ix[j + 2] : j + 2; a0.fromBufferAttribute(p, x); a1.fromBufferAttribute(p, y).sub(a0); a2.fromBufferAttribute(p, z).sub(a0);
        const area = a1.lengthSq() * a2.lengthSq(); if (area - a1.dot(a2) ** 2 > area * 1e-9) out.push(x, y, z);
      }
      if (out.length !== (ix?.length ?? p.count)) g.setIndex(out); g.computeBoundingBox(); g.computeBoundingSphere();
    });
    return { root: rootGroup, pieces };
  }
  root.MachineGeometry = { build, D, law, section, boundary, hole, tangential };
})(globalThis);
