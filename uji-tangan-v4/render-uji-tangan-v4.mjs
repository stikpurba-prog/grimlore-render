// Render uji tangan v4 pendek (8 detik, 240 frame) — GitHub Actions.
// Deterministik frame/30. Env: CHROME_BIN, W, H.
import puppeteer from 'puppeteer-core';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, process.argv[2] || 'frames-v4');
const W = parseInt(process.env.W || '854', 10), H = parseInt(process.env.H || '480', 10);
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_BIN, headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', `--window-size=${W},${H}`, '--hide-scrollbars',
    '--force-device-scale-factor=1', '--allow-file-access-from-files'] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
let errors = 0;
page.on('pageerror', e => { errors++; console.log('[pageerror]', e.message); });
page.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
const t0 = Date.now();
await page.goto('file://' + path.join(here, 'scene-uji-tangan-v4-pendek.html'),
  { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction('window.ready===true', { timeout: 180000 });
console.log('READY errors=', errors, 'detik', ((Date.now() - t0) / 1000).toFixed(1));
fs.mkdirSync(outDir, { recursive: true });
const cdp = await page.createCDPSession();
for (let f = 0; f < 240; f++) {
  const info = await page.evaluate((n) => window.renderFrame(n), f);
  const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
  fs.writeFileSync(path.join(outDir, `frame-${String(f).padStart(4, '0')}.jpg`),
    Buffer.from(shot.data, 'base64'));
  if (f % 8 === 0) // bukti posisi tangan tiap ~0,25 detik
    console.log('frame', f, 't', (f / 30).toFixed(2), JSON.stringify(info.tangan));
}
await browser.close();
console.log('DONE errors', errors, 'total detik', ((Date.now() - t0) / 1000).toFixed(1));
if (errors) process.exit(1);
