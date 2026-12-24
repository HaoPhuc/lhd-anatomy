// WEST fixture. Adapt the hue and emission regions to the target discharge.
const plasma = A.piecesOf.get('plasma')[0].children[0];
A.setMode('explode');
await settle();
ok(!plasma.visible, 'exploding hides the discharge');
A.setMode('cut');
A.setPlasma(true);
await settle();
ok(plasma.visible, 'the plasma returns in cutaway');
A.inspect('plasma');
A.setGhost(false);
await settle();

// Check the rendered frame independently of material properties or switch state.
const frame = document.createElement('canvas');
frame.width = 320;
frame.height = 200;
const ctx = frame.getContext('2d', { willReadFrequently: true });
function checkGlow(theme) {
  ctx.drawImage(document.getElementById('canvas'), 0, 0, frame.width, frame.height);
  const rgba = ctx.getImageData(0, 0, frame.width, frame.height).data;
  let pink = 0, bright = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
    if (r > 125 && r - g > 43 && r - b > 18 && b - g > 15) pink++;
    if (r > 187 && b > 177 && Math.min(b, r) - g > 8) bright++;
  }
  ok(pink > 500 && bright > 100, theme + ' shows WEST pink emission and pale highlights (' + pink + ', ' + bright + ')');
}
checkGlow('Colour');
for (const theme of ['greyscale', 'blueprint', 'dark', 'lab']) {
  A.setTheme(theme);
  await settle();
  ok(plasma.visible && A.iso.part === 'plasma' && document.documentElement.dataset.theme === theme,
    theme + ' keeps the plasma in inspection');
  if (theme === 'greyscale' || theme === 'lab') checkGlow(theme);
}
return out;
