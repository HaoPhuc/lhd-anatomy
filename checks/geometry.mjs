// The helical coils follow the published winding law, and nothing that should be apart overlaps.
// Run: node checks/geometry.mjs        about ten seconds, no browser
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

console.warn = () => {};
await import('../node_modules/@haophuc/fusion-anatomy-frame/site/frame/vendor/three.min.js').then((m) => { globalThis.THREE = m.Group ? m : m.default?.Group ? m.default : globalThis.THREE; });
globalThis.window = globalThis;
for (const f of ['../machine.js', '../data.js']) vm.runInThisContext(readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8'));
const { build, D, law, section, boundary, hole, tangential } = globalThis.MachineGeometry, TAU = 2 * Math.PI, DEG = Math.PI / 180;
const paint = (g) => new THREE.Mesh(g); paint.instanced = (g, t, list) => { const m = new THREE.InstancedMesh(g, undefined, list.length); list.forEach((x, i) => m.setMatrixAt(i, x)); return m; };
const { pieces } = build(THREE, paint);
let bad = 0; const ok = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) bad++; };
const points = (m, step = 1) => { const p = m.geometry.attributes.position, o = [], v = new THREE.Vector3(), M = new THREE.Matrix4(); for (let k = 0; k < (m.isInstancedMesh ? m.count : 1); k++) { if (m.isInstancedMesh) m.getMatrixAt(k, M); else M.identity(); for (let i = 0; i < p.count; i += step) { v.fromBufferAttribute(p, i).applyMatrix4(M); o.push([v.x, v.y, v.z]); } } return o; };
const meshes = (part, sub) => pieces.filter((p) => p.userData.part === part).flatMap((p) => p.children.filter((m) => !sub || m.userData.sub === sub));
const seg = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz); };
const inside = (p, w) => { let c = false; for (let i = 0, j = w.length - 1; i < w.length; j = i++) if ((w[i][1] > p[1]) !== (w[j][1] > p[1]) && p[0] < (w[j][0] - w[i][0]) * (p[1] - w[i][1]) / (w[j][1] - w[i][1]) + w[i][0]) c = !c; return c; };
const depth = (p, w) => { let d = 1e9; for (let i = 0; i < w.length; i++) d = Math.min(d, seg(p, w[i], w[(i + 1) % w.length])); return inside(p, w) ? d : -d; }; // positive inside
const cache = new Map(), wall = (phi, grow) => { const q = Math.round(phi / DEG * 20) / 20, k = q + '|' + grow; if (!cache.has(k)) cache.set(k, section(q * DEG, grow)); return cache.get(k); };

// 1. The law itself, written out again from the paper (R, Z, theta = -(m/l) phi - alpha sin((m/l) phi)).
{
  const m = 10, l = 2, Rc = 390, ac = 97.5, alpha = .1; let worst = 0;
  for (let c = 0; c < 2; c++) for (let i = 0; i < 720; i++) {
    const phi = TAU * i / 720, u = m / l * phi - Math.PI * c, th = -(u + alpha * Math.sin(u)), R = Rc + ac * Math.cos(th), want = [R * Math.cos(phi), R * Math.sin(phi), ac * Math.sin(th)], got = law.point(c, phi);
    worst = Math.max(worst, Math.hypot(...want.map((x, k) => x - got[k])));
  }
  ok(worst < 1e-6, `winding law: the model curve equals the published equations (largest difference ${worst.toExponential(1)} cm)`);
  ok(D.helical.M === 10 && D.helical.L === 2 && D.helical.blocks.reduce((s, b) => s + b.turns, 0) === 450 && D.pack.layers.reduce((s, x) => s + x) === 450 && D.pack.layers.length === 20, 'winding: l = 2, m = 10, 3 blocks, 20 layers, 450 turns');
}
// 2. The drawn solids sit on that curve: the centre of the drawn can, slice by slice, and both coils close on themselves.
{
  const coils = pieces.filter((p) => p.userData.part === 'helical'); let worst = 0, n = 0; const seen = [new Set(), new Set()], opened = pieces.filter((p) => p.userData.part === 'section');
  coils.forEach((pc, c) => { for (const m of [...pc.children, ...(c ? [] : opened.flatMap((p) => p.children.filter((x) => /^(Coil can|Top cover)$/.test(x.userData.sub))))]) for (const p of points(m, 7)) { // nearest point of the law by a short search
    const phi0 = Math.atan2(p[1], p[0]), f = (x) => { const q = law.frame(c, x), v = p.map((a, k) => a - q.o[k]); return v[0] * q.t[0] + v[1] * q.t[1] + v[2] * q.t[2]; };
    let x = phi0; for (let i = 0; i < 12; i++) { const h = 1e-4, g = (f(x + h) - f(x - h)) / 2 / h; const s = f(x) / g; x -= Math.max(-.02, Math.min(.02, s)); }
    const q = law.frame(c, x), v = p.map((a, k) => a - q.o[k]), r = v[0] * q.n[0] + v[1] * q.n[1] + v[2] * q.n[2], s = v[0] * q.b[0] + v[1] * q.b[1] + v[2] * q.b[2];
    seen[c].add(Math.floor(((x / DEG % 360) + 360) % 360 / 4)); worst = Math.max(worst, 73.9 - r, r - 124.2, Math.abs(s) - 32.1); n++;
  } });
  ok(coils.length === 2 && n > 5000 && seen.every((x) => x.size === 90), `drawn coils: both are drawn all the way round, the opened length included (${seen.map((x) => x.size)} of 90 steps)`);
  ok(worst < .1, `drawn coils: ${n} points of both coils lie inside the 0.64 m wide band around the law`);
  const [a, b] = [0, 1].map((c) => { const p = law.point(c, 0), q = law.point(c, TAU); return Math.hypot(...p.map((x, k) => x - q[k])); }); ok(a < 1e-6 && b < 1e-6, 'winding law: each coil closes on itself after one turn the long way');
  let turns = law.theta(0, 0) - law.theta(0, TAU); ok(Math.abs(turns / TAU - 5) < 1e-9, 'winding law: five turns the short way per turn the long way');
  const same = Math.max(...[0, .3, 1.1].map((f) => Math.hypot(...law.point(1, f + 36 * DEG).map((x, k) => { const q = law.point(0, f), C = Math.cos(36 * DEG), S = Math.sin(36 * DEG); return x - [q[0] * C - q[1] * S, q[0] * S + q[1] * C, q[2]][k]; })))); ok(same < 1e-6, 'winding law: coil H2 is coil H1 turned by one field period, 36°');
}
// 3. The two coils stay apart, and no coil cuts through the vessel or the plasma.
{
  let gap = 1e9; for (let i = 0; i < 360; i++) for (const s of [-32, 0, 32]) for (const r of [74, 123]) { const p = law.point(0, TAU * i / 360, r, s); for (let j = -60; j <= 60; j++) { const f = TAU * i / 360 + j * .02; for (const t of [-32, 0, 32]) gap = Math.min(gap, Math.hypot(...law.point(1, f, r, t).map((x, k) => x - p[k]))); } }
  ok(gap > 20, `coil to coil: at least ${gap.toFixed(0)} cm between the two cans`);
  let near = 1e9, at = null;
  for (const m of [...meshes('helical'), ...meshes('section')]) for (const p of points(m, 11)) { const phi = Math.atan2(p[1], p[0]), d = -depth([Math.hypot(p[0], p[1]), p[2]], wall(phi, D.vessel.t)); if (d < near) { near = d; at = phi / DEG; } }
  ok(near > 3, `coil to vessel: no point of a coil is closer than ${near.toFixed(1)} cm to the outside of the vessel wall (at ${at.toFixed(0)}°)`);
}
// 4. The plasma stays inside the vessel at every angle, keeps clear of tiles and antennas, and turns with the coils.
{
  let gap = 1e9, at = 0; for (let k = 0; k < 144; k++) { const phi = k * .25 * DEG, w = wall(phi, 0); for (let j = 0; j < 144; j++) { const d = depth(boundary(TAU * j / 144, phi), w); if (d < gap) { gap = d; at = k * .25; } } }
  ok(gap > 1, `plasma to vessel: the traced surface stays inside, closest ${gap.toFixed(1)} cm at ${at}° of a field period`);
  const ring = (phi) => Array.from({ length: 180 }, (_, j) => boundary(TAU * j / 180, phi)), rc = new Map(), edge = (phi) => { const q = ((Math.round(phi / DEG * 10) % 360) + 360) % 360; if (!rc.has(q)) rc.set(q, ring(q / 10 * DEG)); return rc.get(q); };
  for (const [part, min] of [['divertor', 1], ['icrf', 1], ['ech', 1]]) { let d = 1e9; for (const m of meshes(part)) for (const p of points(m, m.isInstancedMesh ? 3 : 2)) d = Math.min(d, -depth([Math.hypot(p[0], p[1]), p[2]], edge(Math.atan2(p[1], p[0])))); ok(d > min, `plasma to ${part}: at least ${d.toFixed(1)} cm`); }
  let worst = 0; for (let k = 0; k < 36; k++) { // direction of the long axis of the section, against the line through the two coils
    const phi = k * DEG, P = ring(phi), cx = P.reduce((s, p) => s + p[0], 0) / 180, cz = P.reduce((s, p) => s + p[1], 0) / 180; let a = 0, b = 0, c = 0; for (const [R, Z] of P) { a += (R - cx) ** 2; b += (Z - cz) ** 2; c += (R - cx) * (Z - cz); }
    const long = Math.atan2(2 * c, a - b) / 2, coil = law.theta(0, phi) + Math.PI / 2; let d = ((long - coil) / DEG % 180 + 270) % 180 - 90; worst = Math.max(worst, Math.abs(d));
  }
  ok(worst < 12, `plasma twist: its long axis stays within ${worst.toFixed(0)}° of square to the coils, all the way round`);
}
// 5. Antennas and launchers stay inside the vessel or its ports. The shell, the ribs and the poloidal coils keep clear of the ducts.
{
  const R = (p) => Math.hypot(p[0], p[1]);
  const ducts = [...Array.from({ length: 10 }, (_, k) => [hole(36 * k, 'U'), 'U']), ...Array.from({ length: 10 }, (_, k) => [hole(36 * k, 'L'), 'L']), ...Array.from({ length: 10 }, (_, k) => [hole(18 + 36 * k, 'O'), 'O']), ...D.inner.map((j) => [hole(D.oport(j), 'I'), 'I']), ...D.tport.map((t) => [tangential(t), 'T'])];
  for (const [part, sub] of [['shell', 'Shell wall'], ['shell', 'Coil arms'], ['shell', 'Poloidal coil ribs'], ['pfIV'], ['pfIS'], ['pfOV'], ['helical'], ['posts']]) {
    let hit = 0, n = 0; const by = {}; for (const m of meshes(part, sub)) for (const p of points(m, 3)) { const rm = Math.hypot(R(p) - 390, p[2]); if (part !== 'helical' && rm < 160.5) continue; n++; for (const [h, kind] of ducts) { const s = (p[0] - h.o[0]) * h.d[0] + (p[1] - h.o[1]) * h.d[1] + (p[2] - h.o[2]) * h.d[2], [s0, s1] = kind === 'O' ? [420, 625] : kind === 'T' ? [330, 500] : kind === 'I' ? [100, 283] : [100, 262]; if (s > s0 && s < s1 && h.at(p) < 1) { hit++; by[kind] = (by[kind] || 0) + 1; break; } } }
    ok(hit === 0, `${sub || part}: none of ${n} points lies inside a port duct` + (hit ? ` (${JSON.stringify(by)} do)` : ''));
  }
  let out = 0, n = 0; for (const m of meshes('icrf')) for (const p of points(m)) { const rm = Math.hypot(R(p) - 390, p[2]); n++; if (rm < 158 ? depth([R(p), p[2]], wall(Math.atan2(p[1], p[0]), 0)) < 0 : !ducts.some(([h]) => h.d[2] && h.at(p) < 1)) out++; } ok(out === 0, `icrf: all ${n} points are inside the vessel or a port` + (out ? ` (${out} are not)` : ''));
  out = n = 0; for (const m of meshes('ech')) for (const p of points(m)) { const rm = Math.hypot(R(p) - 390, p[2]); n++; if (rm < 158 ? depth([R(p), p[2]], wall(Math.atan2(p[1], p[0]), 0)) < 0 : !ducts.some(([h]) => h.at(p) < 1)) out++; } ok(out === 0, `ech: all ${n} points are inside the vessel or a port` + (out ? ` (${out} are not)` : ''));
  let cross = 0; const boxes = D.poloidal; for (const p of ['helical', 'vessel']) for (const m of meshes(p)) for (const q of points(m, 5)) if (boxes.some((c) => Math.abs(R(q) - c.R) < c.w / 2 && Math.abs(Math.abs(q[2]) - c.z) < c.h / 2)) cross++; ok(cross === 0, 'poloidal coils: clear of the helical coils and the vessel');
}
// 6. Every mesh as drawn: it has triangles, they agree with their normals, and none crosses the inside of the vessel.
{
  const empty = [], against = [], a = new THREE.Vector3(), b = a.clone(), c = a.clone(), n = a.clone(), t = a.clone(); let cross = 0, total = 0;
  for (const pc of pieces) for (const m of pc.children) {
    const g = m.geometry, p = g.attributes.position, N = g.attributes.normal, ix = g.index, count = ix ? ix.count : p.count, name = pc.userData.part + ' ' + m.userData.sub; let flip = 0;
    if (!count) { empty.push(name); continue; }
    for (let i = 0; i < count; i += 3) {
      const j = [0, 1, 2].map((k) => ix ? ix.getX(i + k) : i + k); a.fromBufferAttribute(p, j[0]); b.fromBufferAttribute(p, j[1]); c.fromBufferAttribute(p, j[2]); total++;
      if (pc.userData.part === 'vessel') { t.copy(a).add(b).add(c).divideScalar(3); if (depth([Math.hypot(t.x, t.y), t.z], wall(Math.atan2(t.y, t.x), 0)) > 2.5) cross++; }
      n.set(0, 0, 0); for (const k of j) n.add(t.fromBufferAttribute(N, k)); b.sub(a); c.sub(a); if (b.cross(c).dot(n) < 0) flip++;
    }
    if (flip) against.push(`${name} ${flip}`);
  }
  ok(!empty.length, 'meshes: none is empty ' + [...new Set(empty)].join(', ')); ok(!against.length, `meshes: all ${total} triangles face the way they are lit ` + [...new Set(against)].join(', ')); ok(!cross, `vessel: no wall triangle crosses the inside (${cross})`);
}
// 7. The numbers printed on the page against the model.
{
  const docs = globalThis.MACHINE_DOCS, all = [...docs.PARTS.flatMap((p) => p.specs.map((r) => [p.id, r])), ...Object.entries(docs.SUBDOCS).flatMap(([k, d]) => d.rows.map((r) => [k, r]))];
  const value = (id, name) => { const f = all.find(([k, r]) => k.startsWith(id) && r[0].startsWith(name)); if (!f) throw new Error(`no row ${id} ${name}`); return String(f[1][1]); }, nums = (t) => (t.match(/\d+(?:\.\d+)?/g) || []).map(Number), near = (a, b, t) => Math.abs(a - b) <= t;
  const size = (deg) => { const P = Array.from({ length: 720 }, (_, j) => boundary(TAU * j / 720, deg * DEG)), w = (k) => (Math.max(...P.map((p) => p[k])) - Math.min(...P.map((p) => p[k]))) / 100; return [w(0), w(1)]; };
  for (const [name, deg] of [['At the coil crossing the midplane', 0], ['Half a field period on', 18]]) { const a = size(deg), b = nums(value('plasma', name)); ok(near(a[0], b[0], .006) && near(a[1], b[1], .006), `page: plasma section at ${deg}° is ${a.map((x) => x.toFixed(2)).join(' × ')} m`); }
  const box = (part, sub) => { const P = meshes(part, sub).flatMap((m) => points(m)), z = P.map((p) => p[2]), r = P.map((p) => Math.hypot(p[0], p[1])), lim = (a) => [a.reduce((x, y) => Math.min(x, y)), a.reduce((x, y) => Math.max(x, y))]; return { z: lim(z), r: lim(r) }; };
  for (const q of D.poloidal) { const b = box('pf' + q.id), h = nums(value('pf' + q.id, 'Coil height'))[0] * 100, w = nums(value('pf' + q.id, 'Coil width'))[0] / 10, R = nums(value('pf' + q.id, 'Radius'))[0] * 100, z = nums(value('pf' + q.id, 'Height'))[0] * 100;
    ok(near(q.R, R, .1) && near(q.z, z, .1) && near(q.h, h, .5) && near(q.w, w, .1) && near((b.r[0] + b.r[1]) / 2, R, .5) && near(b.z[1], z + h / 2, 1), `page: coil pair ${q.id} at R ${R} cm, z ±${z} cm, ${w} × ${h} cm`); }
  const post = box('posts'), plate = box('outerVessel', 'Base plate'), dome = box('outerVessel', 'Dome'), tank = box('outerVessel', 'Side wall');
  ok(near(post.z[0], D.cryostat.base, .1) && near(plate.z[1], D.cryostat.base, .1) && near(plate.z[1] - plate.z[0], 10, .1), 'page: the posts stand on the 100 mm base plate');
  ok(near(box('posts', 'Head and foot').z[0] + 115, -205, .5), 'page: posts 1150 mm high'); ok(near(dome.z[1] - plate.z[0], 660, .5) && near(dome.z[1] - D.cryostat.floor, 880, .5) && near(tank.r[1], 675, .5), 'page: cryostat 6.6 m above the underside of its plate, 8.8 m above the floor, radius 6.75 m');
  ok(near(D.tangent, nums(value('nbi', 'Distance'))[0] * 100, .5), 'page: tangential ports pass 3.70 m from the machine axis');
  const names = pieces.filter((p) => p.userData.part === 'ports').map((p) => p.userData.label), want = [...Array.from({ length: 10 }, (_, k) => `Port ${k + 1}-O`), ...['U', 'L'].flatMap((x) => Array.from({ length: 10 }, (_, k) => `Port ${k + 1.5}-${x}`)), ...D.inner.map((j) => `Port ${j}-I`), ...D.tport.map((t) => `Port ${t.id}`)];
  ok(names.length === 40 && want.every((w) => names.includes(w)), 'page: 40 ports with the names of the NIFS drawings ' + want.filter((w) => !names.includes(w)).join(', '));
  let wrong = 0; for (const p of pieces.filter((x) => x.userData.part === 'ports' && /-[OULI]$/.test(x.userData.label))) { const [, n, kind] = p.userData.label.match(/([\d.]+)-(\w)/), c = [0, 0]; for (const m of p.children) for (const q of points(m)) { c[0] += q[0]; c[1] += q[1]; } const d = (Math.atan2(c[1], c[0]) / DEG - (90 - 36 * (n - 1) - 72)) % 360; if (Math.abs(((d + 540) % 360) - 180) > 3) wrong++; } ok(!wrong, `page: every O, U, L and I port sits at the angle of its number (${wrong} do not)`);
  let vol = 0; for (let k = 0; k < 144; k++) { const w = wall(k * .25 * DEG, 0); let a = 0, m = 0; w.forEach((p, i) => { const q = w[(i + 1) % w.length], c = p[0] * q[1] - q[0] * p[1]; a += c / 2; m += c * (p[0] + q[0]) / 6; }); vol += Math.abs(m) * 2.5 * DEG * 1e-6; }
  ok(near(vol, 120, 5), `page: the drawn vessel holds ${vol.toFixed(0)} m³ without its ports`);
}
console.log(bad ? `== ${bad} FAIL` : '== all geometry checks passed'); process.exit(bad ? 1 : 0);
