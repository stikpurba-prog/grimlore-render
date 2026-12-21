// Render animasi Wojak salto v2 tangan bergerak (6 dtk loop, 2 salto) via GitHub Actions (aturan 49+54+57+59).
// Workflow terkunci 1012 frame/20fps: chunk 0..1012 dipetakan ke 180 frame
// (6 dtk x 30fps) full 540x960; parent mux setpts=PTS/1.5 -r 30 -> 6 dtk.
// window.pausePreview ada di HTML (dicek grep), render.mjs memanggil
// pausePreview DAN pauseEpisode bila ada.
import puppeteer from 'puppeteer-core';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.argv[4] || 'frames';
const rawStart = parseInt(process.argv[5] || '0'), rawEnd = parseInt(process.argv[6] || '1012');
const START = Math.round(rawStart * 180 / 1012), END = Math.round(rawEnd * 180 / 1012);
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
  if (f % 60 === 0) console.log('frame', f);
}
await browser.close();
console.log('DONE animasi wojak salto v1', END - START, 'frames errors=', errors);
