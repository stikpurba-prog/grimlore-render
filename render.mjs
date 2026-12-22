// Render video Wojak cuci mobil investor v4 set Blender kamera 3D keliling via GitHub Actions (aturan 49+53+54+57+59+60, tanpa Astra).
// Workflow terkunci 1012 frame: chunk dipetakan ke 3094 frame (103,12 dtk x 30fps) full 540x960.
// window.pausePreview ada di HTML (dicek grep), render.mjs memanggil pausePreview DAN pauseEpisode bila ada.
import puppeteer from 'puppeteer-core';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.argv[4] || 'frames';
const rawStart = parseInt(process.argv[5] || '0'), rawEnd = parseInt(process.argv[6] || '1012');
const TOTAL = 450;
const START = Math.round(rawStart * TOTAL / 1012), END = Math.round(rawEnd * TOTAL / 1012);
fs.mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_BIN, headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--window-size=540,960', '--hide-scrollbars',
    '--force-device-scale-factor=1', '--allow-file-access-from-files'] });
const page = await browser.newPage();
await page.setViewport({ width: 540, height: 960, deviceScaleFactor: 1 });
let errors = 0;
page.on('pageerror', e => { errors++; console.log('[pageerror]', e.message); });
page.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
await page.goto('file://' + path.join(here, 'scene-pepaya.html'), { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction('window.ready===true', { timeout: 120000 });
await page.evaluate(() => { if (window.pausePreview) window.pausePreview(); if (window.pauseEpisode) window.pauseEpisode(); });
console.log('READY errors=', errors, 'frames', START, END);
for (let f = START; f < END; f++) {
  await page.evaluate((t) => window.renderFrame(t), f / 30);
  await page.screenshot({ path: path.join(OUT, `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
}
await browser.close();
console.log('DONE karakter strip contoh kepala putih besar badan kapsul tanda besar ekspresi snap tanpa topi wanita rambut panjang kaki nyambung 450 frame errors=', errors);
