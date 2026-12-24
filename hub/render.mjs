// Renders the transparent hub images of this study: node hub/render.mjs
// The page is served with small in-memory changes that make its background transparent. No file of the site changes.
// The approach comes from scripts/render-devices.mjs in the Fusion Anatomy Hub. Needs Chrome, and Python with Pillow.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn, execFileSync } from 'node:child_process';

const HUB = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.dirname(HUB);
const { name, views } = JSON.parse(fs.readFileSync(path.join(HUB, 'views.json'), 'utf8'));
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PYTHON = process.env.PYTHON || 'python';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

const swaps = [
  ['new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true })', 'new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, preserveDrawingBuffer: true })'],
  [/function insets\(\)\s*\{[\s\S]*?\r?\n\}/, 'function insets() { return { l: 0, r: 0, t: 0, b: 0 }; }'],
  ['renderer.setRenderTarget(output); renderer.render(postScene, postCam);', 'renderer.setRenderTarget(output); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(postScene, postCam);'],
  ['vec3 bg = backgroundAt(px);', 'vec3 bg = vec3(0.0);'],
  ['backgroundAt(px) * (1.0 - col.a) + col.rgb', 'col.rgb'],
  ['gl_FragColor = vec4(mix(c, selLine, line * 0.9), 1.0);', 'gl_FragColor = vec4(mix(c, selLine, line * 0.9), max(line * 0.9, clamp(col.a, 0.0, 1.0)));'],
];
function transparent(html) {
  for (const [from, to] of swaps) {
    const out = html.replace(from, () => to);
    if (out === html) throw new Error(`The page no longer holds: ${from}`);
    html = out;
  }
  return html;
}

transparent(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')); // Stops here, before Chrome starts, when the page has changed.

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(1) || 'index.html', file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  const data = fs.readFileSync(file);
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(rel === 'index.html' ? transparent(data.toString('utf8')) : data);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'hub-render-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${path.join(temp, 'profile')}`, '--use-angle=d3d11', '--enable-gpu',
  '--ignore-gpu-blocklist', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
let failed = null;
try {
  let wsUrl;
  for (let i = 0; i < 120 && !wsUrl; i++) {
    await sleep(250);
    try {
      const [port] = fs.readFileSync(path.join(temp, 'profile', 'DevToolsActivePort'), 'utf8').split('\n');
      wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl;
    } catch { /* still starting */ }
  }
  if (!wsUrl) throw new Error('Chrome did not start');
  const ws = new WebSocket(wsUrl), pending = new Map();
  let id = 0;
  await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (d.method === 'Runtime.exceptionThrown') failed = new Error(d.params.exceptionDetails.exception?.description || 'page error');
    if (d.id) { pending.get(d.id)?.(d); pending.delete(d.id); }
  });
  const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (js) => {
    const r = (await send('Runtime.evaluate', { expression: `(async()=>{${js}})()`, awaitPromise: true, returnByValue: true })).result;
    if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'script error');
    return r?.result?.value;
  };
  const until = async (js, what) => { for (let i = 0; i < 200; i++) { if (await run(`return !!(${js})`)) return; await sleep(100); } throw new Error(`Timed out: ${what}`); };

  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 960, deviceScaleFactor: 2, mobile: false });
  await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/index.html` });
  await until('window.__app&&window.__app.ready&&window.__app.ready()', 'page start');
  const css = 'html,body,.app,#card,#stage,#canvas{background:transparent!important;border:0!important}body>*:not(.app),.app>*:not(#card),#card>*:not(#stage),#stage>*:not(#canvas){display:none!important}'
    + '.app,#card,#stage{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;display:block!important;margin:0!important;padding:0!important}#canvas{width:100vw!important;height:100vh!important;display:block!important}';
  await run(`document.head.insertAdjacentHTML('beforeend','<style>${css}</style>');dispatchEvent(new Event('resize'))`);
  for (const v of views) {
    await run(`__app.setTheme('lab');${v.js}`);
    await sleep(400); await until('__app.still()', v.name); await sleep(700);
    const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, clip: { x: 0, y: 0, width: 1200, height: 960, scale: 1 } });
    fs.writeFileSync(path.join(temp, `${v.name}.png`), Buffer.from(shot.result.data, 'base64'));
  }
  ws.close();
  if (failed) throw failed;
  const py = `
import json, os, sys
from PIL import Image
raw, out, name, views = sys.argv[1], sys.argv[2], sys.argv[3], json.loads(sys.argv[4])
def save(im, file, quality):
    dst = os.path.join(out, file); im.save(dst, 'WEBP', quality=quality, method=6); print(file, im.size, os.path.getsize(dst), 'bytes')
for v in views:
    im = Image.open(os.path.join(raw, v['name'] + '.png')).convert('RGBA'); w, h = im.size
    box = im.getbbox()
    assert box, v['name'] + ' is empty'
    assert all(im.getpixel(p)[3] == 0 for p in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]), v['name'] + ' has an opaque corner'
    assert v.get('bleeds') or (box[0] > 0 and box[1] > 0 and box[2] < w and box[3] < h), v['name'] + ' touches the frame: %s' % (box,)
    crop = im.crop(box); cw, ch = crop.size
    if v.get('hero'):
        assert cw >= 1800, 'the cutaway is only %d px wide' % cw
        for size, q in ((1800, 86), (900, 84), (240, 84)):
            save(crop.resize((size, round(ch * size / cw)), Image.LANCZOS), 'hero-%s-%s%s.webp' % (name, v['name'], '' if size == 1800 else '-%d' % size), q)
    k = min(980 / cw, 980 / ch); small = crop.resize((round(cw * k), round(ch * k)), Image.LANCZOS)
    square = Image.new('RGBA', (1100, 1100), (0, 0, 0, 0)); square.paste(small, ((1100 - small.width) // 2, (1100 - small.height) // 2))
    save(square, '%s-%s.webp' % (name, v['name']), 90)
`;
  const script = path.join(temp, 'crop.py');
  fs.writeFileSync(script, py);
  execFileSync(PYTHON, [script, temp, HUB, name, JSON.stringify(views)], { stdio: 'inherit' });
} catch (e) { failed = e; }
chrome.kill(); server.close();
await sleep(500);
try { fs.rmSync(temp, { recursive: true, force: true }); } catch { /* Chrome may still hold its profile */ }
if (failed) { console.error(failed.message); process.exit(1); }
process.exit(0);
