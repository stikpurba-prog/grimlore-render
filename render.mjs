// Render still sheet lemari pakaian pepaya v1 via GitHub Actions (aturan 49+54+55).
// Satu still 540x960 t=0: frame yang sama di semua chunk workflow terkunci
// 1012 frame (pola bangunan-saja), parent ambil 1 frame dari artifact jadi PNG.
// HTML Astra: window.pausePreview ada (dicek grep), render.mjs memanggil
// pausePreview DAN pauseEpisode bila ada. Three.js r128 CDN cdnjs dipertahankan
// (API global r128; runner GitHub online), isi scene tidak diubah.
import puppeteer from 'puppeteer-core';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.argv[4] || 'frames';
const START = parseInt(process.argv[5] || '0'), END = parseInt(process.argv[6] || '1012');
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
await page.evaluate((t) => window.renderFrame(t), 0);
console.log('READY errors=', errors, 'still t=0 frames', START, END);
for (let f = START; f < END; f++) {
  await page.screenshot({ path: path.join(OUT, `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 95 });
  if (f % 240 === 0) console.log('frame', f);
}
await browser.close();
console.log('DONE karakter wojak satu v3 tangan natural still', END - START, 'frames errors=', errors);
