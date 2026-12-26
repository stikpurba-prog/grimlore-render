// Render sheet 20 karakter Omnivision via GitHub Actions.
// Workflow tetap: node render.mjs 20 50.6 frames <start> <end>, 1012 frame chunk.
// 1012 dipetakan ke 21 frame: f00000 = sheet 20, f00001..f00020 = potret satu-satu.
import puppeteer from 'puppeteer-core';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.argv[4] || 'frames';
const rawStart = parseInt(process.argv[5] || '0'), rawEnd = parseInt(process.argv[6] || '1012');
const TOTAL = 21;
const START = Math.round(rawStart * TOTAL / 1012), END = Math.round(rawEnd * TOTAL / 1012);
fs.mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_BIN, headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--window-size=2400,1800', '--hide-scrollbars',
    '--force-device-scale-factor=1', '--allow-file-access-from-files'] });
const page = await browser.newPage();
await page.setViewport({ width: 2400, height: 1800, deviceScaleFactor: 1 });
let errors = 0;
page.on('pageerror', e => { errors++; console.log('[pageerror]', e.message); });
page.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
await page.goto('file://' + path.join(here, 'scene-omnivision.html'), { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction('window.ready===true', { timeout: 120000 });
console.log('READY errors=', errors, 'frames', START, END);
for (let f = START; f < END; f++) {
  await page.evaluate((t) => window.renderFrame(t), f / 30);
  await page.screenshot({ path: path.join(OUT, `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
  console.log('frame', f);
}
await browser.close();
console.log('DONE sheet 20 karakter omnivision', errors);
if (errors > 0) process.exit(1);
