// LHD: the page against the machine. The shape of the coils and all clearances are measured in checks/geometry.mjs.
const D = A.docs, G = window.MachineGeometry, list = (id) => A.piecesOf.get(id);
const at = (pc) => { const v = new THREE.Vector3(); return pc.children.map((m) => m.getWorldPosition(v).clone()); };
await settle();
const counts = { plasma: 1, divertor: 10, helical: 2, section: 1, pfIV: 2, pfIS: 2, pfOV: 2, vessel: 10, ports: 40, shell: 20, posts: 10, outerVessel: 3, nbi: 5, ech: 3, icrf: 4 };
ok(Object.keys(counts).length === D.PARTS.length && Object.entries(counts).every(([id, n]) => list(id)?.length === n), 'piece counts: ' + D.PARTS.map((p) => p.id + ' ' + list(p.id)?.length).join(', '));
const art = document.querySelector('#inspBody .winding');
ok(art?.querySelector('.coil') && art.querySelector('.coil.two') && art.querySelectorAll('.ring').length, 'the overview artwork shows two coils and the rings');
const icon = new Image(); icon.src = document.querySelector('link[rel=icon]').href; await icon.decode();
ok(icon.naturalWidth > 0, 'browser tab artwork decodes');

// Cutaway. The coils are one piece each, so they are never cut, and the first view shows them round the plasma.
ok(A.state.cut, 'the page opens in Cutaway');
ok(list('helical').every((pc) => pc.children.some((m) => m.visible)), 'Cutaway keeps both helical coils whole');
const c = document.querySelector('canvas').getBoundingClientRect(), first = {};
for (let y = c.top + 70; y < c.bottom - 90; y += 5) for (let x = c.left + 4; x < c.right; x += 5) { const h = A.pickAt(x, y); if (h) { const k = h.part === 'helical' || h.part === 'section' ? 'coil' : h.part; first[k] = (first[k] || 0) + 1; } }
ok(first.coil > 150 && first.plasma > 100 && (first.vessel || 0) > 0, `the first view shows the coils and the plasma (${JSON.stringify(first)})`);
document.querySelector('#plasmaSwitch').click(); await settle();
ok(!A.state.plasma && !list('plasma')[0].children[0].visible && location.hash.includes('plasma=0'), 'the plasma switch updates the model and the link');
document.querySelector('#plasmaSwitch').click(); A.setMode('full'); await settle();
ok(!A.state.cut && ['shell', 'vessel', 'ports'].every((id) => list(id).every((pc) => pc.children.every((m) => m.visible))), 'the full view restores shell, vessel and ports');

// Explode. Everything that can be separated moves. The helical coils cannot, so they stay round the plasma.
const rest = new Map(A.pieces.map((pc) => [pc, at(pc)])), away = (pc) => Math.max(...at(pc).map((p, i) => p.distanceTo(rest.get(pc)[i])));
A.setMode('explode'); await settle();
const still = ['helical', 'section', 'plasma'], stuck = D.PARTS.filter((p) => !still.includes(p.id) && list(p.id).some((pc) => away(pc) < 50)).map((p) => p.id);
ok(still.every((id) => list(id).every((pc) => away(pc) < 1)), 'Explode leaves the two helical coils in the centre (' + still.map((id) => id + ' ' + list(id).map((pc) => away(pc).toFixed(0))).join(', ') + ')');
ok(!stuck.length, 'Explode moves every separable part ' + stuck.join(', '));

// The opened winding.
A.setMode('cut'); await settle();
const view = A.linkOf().split('view=')[1]; A.select('section'); await settle();
ok(A.linkOf().split('view=')[1] === view, 'selection leaves the camera unchanged');
A.inspect('section'); A.setApart(true); A.setSpread(1.2); await settle();
const out450 = list('section')[0].children.filter((m) => /^Block/.test(m.userData.sub)), can = list('section')[0].children.find((m) => m.userData.sub === 'Coil can'), top = list('section')[0].children.find((m) => m.userData.sub === 'Top cover');
const blocks = ['Block H-I', 'Block H-M', 'Block H-O'].map((s) => out450.filter((m) => m.userData.sub === s)), axis = top.position.clone().normalize(), reach = (m) => m.position.dot(axis);
ok(blocks.every((b) => b.length) && reach(blocks[0][0]) > reach(can) && reach(blocks[1][0]) > reach(blocks[0][0]) && reach(blocks[2][0]) > reach(blocks[1][0]) && reach(top) > reach(blocks[2][0]), 'the blocks and the cover come out in order');
ok(inside(A.screenRectOf('section'), freeRect()), 'the opened winding fits the view');
A.setGhost(false); A.setStep(1); A.keep('Block H-M'); await settle();
const url = A.linkOf(); A.endInspect(); await settle(); A.applyLink(url); await settle();
ok(A.iso.part === 'section' && A.iso.step === 1 && A.iso.pins.includes('Block H-M') && url.includes('gap=1.2'), 'the link restores the opened winding');
A.endInspect(); A.setMode('full'); await settle();

// The chart: one point of LHD, and it is the product of the three printed values.
document.getElementById('tChart').click(); await settle();
const own = D.LAWSON.points.filter((p) => p.kind === 'own');
ok(own.length === 1 && Math.abs(own[0].n / (5e20 * .47 * .22) - 1) < .01 && own[0].t === .47, 'the LHD point is 5e20 × 0.47 × 0.22');
ok(document.querySelectorAll('svg.lawson circle.own').length === 1 && document.querySelectorAll('svg.lawson circle').length === D.LAWSON.points.length, 'the chart draws every point');
const text = document.documentElement.outerHTML.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/data:[^"')]+/g, '');
ok(!/WEST|SPM1|monoblock|Cadarache|RFX/.test(text), 'no text of another project is left');
document.getElementById('tMachine').click(); await settle();
ok(/Reference only/.test(document.getElementById('inspBody').textContent), 'the overview says Reference only');

// Old links have no cut= when the view is the cutaway.
A.endInspect(); A.setMode('full'); A.applyLink('#part=helical'); await settle(); A.endInspect(); await settle();
ok(A.state.cut, 'a link without cut= opens in the cutaway');
// The run guide: every step shows what data.js says, and the eyes and the link agree with it.
for (const [i, s] of D.RUN.entries()) {
  A.showPane('run'); [...document.querySelectorAll('#inspBody button.primary')][i].click(); await settle();
  const hidden = (new URLSearchParams(A.linkOf().slice(1)).get('hide') || '').split(',').filter(Boolean).sort();
  const want = (s.hide || []).slice().sort();
  ok(JSON.stringify(hidden) === JSON.stringify(want) && A.state.cut === (s.mode === 'cut') && A.state.explode === (s.mode === 'explode') && A.state.plasma === (s.plasma !== false)
    && (s.hide || []).every((id) => list(id).every((pc) => pc.children.every((m) => !m.visible)))
    && (s.inspect ? A.iso.part === s.inspect && A.iso.apart === !!s.apart : !A.iso.part), `run step ${i + 1}: ${s.title}`);
}
// A step started from a part keeps that part in the history of the browser.
A.endInspect(); A.inspect('section'); await settle(); A.showPane('run'); document.querySelector('#inspBody button.primary').click(); await settle();
history.back(); await new Promise((r) => setTimeout(r, 300)); await settle();
ok(A.iso.part === 'section', 'Back returns from a run step to the part');
// The last step opens a part itself: one Back returns to what was there, a part or the cutaway.
const back = async () => { history.back(); await new Promise((r) => setTimeout(r, 300)); await settle(); };
const lastStep = async () => { A.showPane('run'); [...document.querySelectorAll('#inspBody button.primary')].at(-1).click(); await settle(); };
A.endInspect(); A.inspect('vessel'); await settle(); await lastStep();
ok(A.iso.part === 'section' && A.iso.apart, 'the last step opens the winding from another part'); await back();
ok(A.iso.part === 'vessel', 'Back returns from the last step to that part');
A.endInspect(); A.select(null); A.applyLink('#cut=1'); A.homeView(); await settle(); const before = A.linkOf(); await lastStep(); await back();
ok(!A.iso.part && A.state.cut && A.linkOf() === before, 'Back returns from the last step to the cutaway');
A.endInspect(); A.applyLink('#cut=1'); await settle();
ok(!A.linkOf().includes('hide='), 'a new link shows every part again');
// The link beside the name opens both coils together, and the record of the coils offers no second button for it.
A.showPane('machine'); document.querySelector('#inspBody a.viewport-link').click(); await settle();
ok(A.iso.part === 'helical' && !A.iso.focus && list('helical').every((pc) => pc.visible && !pc.userData.ghost), 'See the two coils opens both coils');
A.endInspect(); A.select('helical'); await settle();
ok(![...document.querySelectorAll('button.primary')].some((b) => b.textContent === D.EXAMPLE.button), 'the record of the coils has no second button');
A.select(null); A.showPane('machine'); await settle();
return out;
