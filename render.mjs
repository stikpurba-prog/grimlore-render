// Render Coming Soon Kampung Kita via GitHub Actions: kamera keliling 10 rumah
// keluarga tanpa potongan, tokoh melambai, judul Kampung Kita + Coming Soon
// Cinta Onty Onty. Workflow 1012 frame, gabung 20fps = 50,6 detik.
// renderFrame(f/30), scene mengalikan 1.5 -> waktu video f/20.
import puppeteer from 'puppeteer-core';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.argv[4] || 'frames';
const START = parseInt(process.argv[5] || '0'), END = parseInt(process.argv[6] || '1012');
fs.mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_BIN, headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--window-size=1280,720', '--hide-scrollbars',
    '--force-device-scale-factor=1', '--allow-file-access-from-files'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
let errors = 0;
page.on('pageerror', e => { errors++; console.log('[pageerror]', e.message); });
page.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
await page.goto('file://' + path.join(here, 'scene-kampung-comingsoon.html'), { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction('window.ready===true', { timeout: 120000 });
await page.evaluate(() => { if (window.pausePreview) window.pausePreview(); });
console.log('READY errors=', errors, 'frames', START, END);
for (let f = START; f < END; f++) {
  await page.evaluate((t) => window.renderFrame(t), f / 30);
  await page.screenshot({ path: path.join(OUT, `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
  if (f % 50 === 0) console.log('frame', f);
}
await browser.close();
console.log('DONE coming soon kampung kita', errors);
