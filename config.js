// How LHD looks and opens. The shared viewer of the frame reads this.
(function(root) {
  // The two helical coils and the outer poloidal rings as line art, from the sizes in machine.js.
  function drawing(D) {
   const {law} = window.MachineGeometry, tilt = Math.sin(24*Math.PI/180), rise = Math.cos(24*Math.PI/180), rear = [], front = [], N = 240;
   const put = (pts,cls) => {
    let run = [], side = null;
    const flush = () => { if (run.length>1) (side ? front : rear).push(`<path class="${cls}" d="M${run.map(p=>p.join(' ')).join('L')}"/>`); };
    for (const [x,y,z] of pts) { const s = y<0, p = [x.toFixed(0),(-y*tilt-z*rise).toFixed(0)]; if (s!==side) { if (run.length) run.push(p); flush(); run = []; side = s; } run.push(p); }
    flush();
   };
   for (let c=0; c<D.helical.L; c++) put(Array.from({length:N+1},(_,i)=>law.point(c,2*Math.PI*i/N,D.helical.a,0)),c?'coil two':'coil');
   const o = D.poloidal.at(-1);
   for (const s of [-1,1]) put(Array.from({length:97},(_,i)=>[o.R*Math.cos(Math.PI*i/48),o.R*Math.sin(Math.PI*i/48),s*o.z]),'ring');
   return `<g opacity=".36">${rear.join('')}</g>${front.join('')}`;
  }

  // The plasma turns with the coils. Its traced boundary is stored as the distance from the plasma centre
  // in a frame that turns with them. R and z bound the sight line, step is the sampling distance.
  const PLASMA_BOX = { R: 465, z: 100, step: 3.6 };
  function plasmaProfile(THREE) {
    const { boundary, D } = MachineGeometry, W = 128, H = 48, N = D.helical.M, data = new Uint16Array(W * H * 4);
    for (let i = 0; i < H; i++) {
      const f = 2 * Math.PI * i / H / N, c = Math.cos(N / 2 * f), s = Math.sin(N / 2 * f), centre = 362.5 + 4.5 * Math.cos(N * f), zc = -4.4 * Math.sin(N * f), pts = [];
      for (let j = 0; j < 240; j++) { const [R, Z] = boundary(j * Math.PI / 120, f), x = (R - centre) * c - (Z - zc) * s, y = (R - centre) * s + (Z - zc) * c; pts.push([Math.atan2(y, x), Math.hypot(x, y)]); }
      pts.sort((a, b) => a[0] - b[0]);
      for (let j = 0, k = 0; j < W; j++) {
        const q = -Math.PI + 2 * Math.PI * (j + 0.5) / W; while (k < pts.length && pts[k][0] < q) k++;
        const a = pts[(k + pts.length - 1) % pts.length], b = pts[k % pts.length], t = Math.min(1, Math.max(0, (q - a[0]) / ((b[0] - a[0]) || 1)));
        data[4 * (i * W + j)] = THREE.DataUtils.toHalfFloat((k === 0 || k === pts.length ? a[1] : a[1] + (b[1] - a[1]) * t) / 100);
      }
    }
    const map = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
    map.wrapS = map.wrapT = THREE.RepeatWrapping; map.minFilter = map.magFilter = THREE.LinearFilter; map.needsUpdate = true;
    return { tEdge: { value: map }, uPeriods: { value: N } };
  }

  // Illustrative emission: a violet edge, brighter along the two spiral edges where the exhaust leaves.
  function plasma(THREE) {
    return {
      reach: PLASMA_BOX.R, top: PLASMA_BOX.z, bottom: -PLASMA_BOX.z, step: PLASMA_BOX.step,
      // Strength and colours are matched against pictures of the page before the frame, which lit its highlight whiter.
      gain: 0.65, edge: [0.49, 0.19, 1.07], core: [0.98, 0.40, 0.92], tint: [1.25, 0.87, 0.83],
      uniforms: plasmaProfile(THREE),
      glsl: `
  uniform sampler2D tEdge;
  uniform float uPeriods;
  // Depth below the traced boundary, 0 at the surface and 1 at the centre. tip: 1 at the two sharp edges.
  float interior(vec3 p, out float tip) {
    float f = atan(p.y, p.x), a = 0.5 * uPeriods * f;
    vec2 q = vec2(length(p.xy) - 362.5 - 4.5 * cos(uPeriods * f), p.z + 4.4 * sin(uPeriods * f));
    q = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a));
    float r = length(q) / 100.0;
    tip = smoothstep(0.70, 1.0, abs(q.y) / max(0.001, r * 100.0));
    if (r > 1.15) return -1.0;
    return 1.0 - r / texture2D(tEdge, vec2(atan(q.y, q.x) / 6.28318530718 + 0.5, uPeriods * f / 6.28318530718)).r;
  }
  vec2 glow(vec3 p) {
    float tip, d = interior(p, tip);
    if (d <= 0.0) return vec2(0.0);
    float edge = smoothstep(0.0, 0.14, d) * (1.0 - smoothstep(0.16, 0.62, d));
    return vec2(edge * (0.55 + 1.5 * tip), tip);
  }`,
    };
  }

  // A run guide step: which parts are hidden, the view mode, the plasma and what is inspected. The hidden
  // parts go through the address of the page, so the eyes of the component list and Copy link show them.
  function run(s, app) {
    const q = new URLSearchParams({ cut: s.mode === 'cut' ? '1' : '0' });
    if (s.hide) q.set('hide', s.hide.join(','));
    if (!app.iso.context) q.set('ghost', '0');
    if (s.inspect) q.set('part', s.inspect);
    if (s.apart) q.set('apart', '1');
    // A step that opens another part, or closes one, adds one entry to the history: Back returns to the view before it.
    const moves = s.inspect ? app.iso.part !== s.inspect : app.iso.part || app.state.select;
    app.endInspect();
    history[moves ? 'pushState' : 'replaceState'](null, '', '#' + q);
    dispatchEvent(new PopStateEvent('popstate'));
    if (!s.inspect) app.setMode(s.mode || 'full');
    app.setPlasma(s.plasma !== false);
    if (!s.inspect) app.homeView();
  }

  root.MACHINE = {
    scale: { unit: 'cm', cmPerUnit: 1, line: 1, floorZ: -550, floorR: 1050, dist: 6000, zMax: 330 },
    home: { az: -68, el: 26 },
    start: { cut: true }, // the closed machine hides the coils
    tones: { plasma: '#a868e6' },
    ghost: { lab: 0.11, greyscale: 0.12, blueprint: 0.15, dark: 0.12 }, // the frame's defaults are too faint behind the coils
    legend: [['copper', 'Helical coil H1'], ['teal', 'Helical coil H2'], ['gold', 'Poloidal coils IV and OV, beam sources'], ['bronze', 'Poloidal coils IS'], ['steel', 'Support shell'], ['steel2', 'Vacuum vessel and frames'], ['graphite', 'Graphite and carbon fibre'], ['blue', 'Outer cryostat, port flanges'], ['plasma', 'Plasma, illustrative colour']],
    draft: 'LHD · STUDY MODEL · REFERENCE ONLY',
    say: 'Inspect helical coils',
    drawing, plasma, run,
    // A link without cut= opens in the cutaway, as it always has on this page.
    fromLink: (q) => { if (!q.has('cut')) q.set('cut', '1'); },
  };
})(globalThis);
