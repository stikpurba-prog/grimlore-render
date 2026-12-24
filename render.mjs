// Render trailer Kampung Kita via GitHub Actions.
// Workflow tetap: node render.mjs 20 50.6 frames <start> <end>, total 1012 frame.
// 1012 frame dipetakan ke trailer 34 detik -> hasil digabung 20fps lalu
// di-retime lokal ke 30fps (durasi 33,73 detik).
import puppeteer from 'puppeteer-core';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.argv[4] || 'frames';
const START = parseInt(process.argv[5] || '0'), END = parseInt(process.argv[6] || '1012');
fs.mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_BIN, headless: true,
  args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader',
    '--enable-unsafe-swiftshader','--window-size=960,540','--hide-scrollbars',
    '--force-device-scale-factor=1','--allow-file-access-from-files'] });
const page = await browser.newPage();
await page.setViewport({ width:960, height:540, deviceScaleFactor:1 });
let errors = 0;
page.on('pageerror', e => { errors++; console.log('[pageerror]', e.message); });
page.on('console', m => { if (m.type()==='error') console.log('[console]', m.text()); });
await page.goto('file://' + path.join(here,'scene-28-hidup-v1.html'), { waitUntil:'load', timeout:120000 });
await page.waitForFunction('window.ready===true', { timeout:180000 });
await page.evaluate(() => { if (window.pausePreview) window.pausePreview(); });
console.log('READY errors=', errors, 'frames', START, END);
for (let f=START; f<END; f++) {
  await page.evaluate((t)=>window.renderFrame(t), f / 30);
  await page.screenshot({ path: path.join(OUT, `f${String(f).padStart(5,'0')}.jpg`), type:'jpeg', quality:92 });
  if (f%50===0) console.log('frame', f);
}
await browser.close();
console.log('DONE 28 karakter 3d hidup v1', errors);
