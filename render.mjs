// Render headless Three.js scene frame-by-frame via puppeteer-core + chrome-headless-shell (swiftshader WebGL).
// Usage: node render.mjs [fps] [durationSec] [outDir] [startFrame] [endFrame]
// Env: CHROME_BIN (path chrome-headless-shell), RW/RH (resolusi, default 1280x720)
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const FPS = parseFloat(process.argv[2] || '20');
const DUR = parseFloat(process.argv[3] || '50.6');
const OUT = process.argv[4] || path.join(here, 'frames');
const START = parseInt(process.argv[5] || '0');
const END = parseInt(process.argv[6] || String(Math.round(FPS * DUR)));
fs.mkdirSync(OUT, { recursive: true });

const RW = parseInt(process.env.RW || '1280'), RH = parseInt(process.env.RH || '720');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_BIN,
  headless: true,
  args: [
    '--no-sandbox', '--disable-dev-shm-usage',
    '--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--window-size=' + RW + ',' + RH, '--hide-scrollbars',
    '--force-device-scale-factor=1', '--allow-file-access-from-files',
  ],
});
const page = await browser.newPage();
await page.setViewport({ width: RW, height: RH, deviceScaleFactor: 1 });
page.on('console', m => console.log('[page]', m.type(), m.text()));
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto('file://' + path.join(here, 'scene-v4.html') + `?w=${RW}&h=${RH}`, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction('window.ready === true', { timeout: 60000 });
// let data-URI textures decode
await new Promise(r => setTimeout(r, 1500));

const t0 = Date.now();
for (let f = START; f < END; f++) {
  const t = f / FPS;
  await page.evaluate((tt, ff) => window.renderFrame(tt, ff), t, f);
  await page.screenshot({ path: path.join(OUT, `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 90 });
  if (f % 48 === 0 || f === END - 1) {
    const el = (Date.now() - t0) / 1000;
    console.log(`frame ${f}/${END} t=${t.toFixed(2)}s elapsed=${el.toFixed(1)}s rate=${((f - START + 1) / el).toFixed(2)} fps-render`);
  }
}
await browser.close();
console.log('DONE', END - START, 'frames in', ((Date.now() - t0) / 1000).toFixed(1), 's');
