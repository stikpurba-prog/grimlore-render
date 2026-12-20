// CI render tukang cukur v3: workflow memanggil `node render.mjs 20 50.6 frames START END`
// chunk 0..1012 dipetakan ke 2040 frame (68s @30fps) vertikal 540x960 full, antialias+shadow.
// Artifact gabungan workflow masih -framerate 20; timing diperbaiki saat mux lokal (setpts).
import puppeteer from 'puppeteer-core';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here=path.dirname(fileURLToPath(import.meta.url));
const FPS=30, TOTAL=2040;
const OUT=process.argv[4]||'frames';
const rawStart=parseInt(process.argv[5]||'0'), rawEnd=parseInt(process.argv[6]||'1012');
const START=Math.round(rawStart*TOTAL/1012), END=Math.round(rawEnd*TOTAL/1012);
fs.mkdirSync(OUT,{recursive:true});
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN,headless:true,
args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=540,960','--hide-scrollbars','--force-device-scale-factor=1','--allow-file-access-from-files']});
const page=await browser.newPage();
await page.setViewport({width:540,height:960,deviceScaleFactor:1});
page.on('pageerror',e=>console.log('[pageerror]',e.message));
await page.goto('file://'+path.join(here,'scene-v4.html'),{waitUntil:'load',timeout:120000});
await page.waitForFunction('window.ready===true',{timeout:120000});
await new Promise(r=>setTimeout(r,800));
const t0=Date.now();
for(let f=START;f<END;f++){
 await page.evaluate((tt)=>window.renderFrame(tt),f/FPS);
 await page.screenshot({path:path.join(OUT,`f${String(f).padStart(5,'0')}.jpg`),type:'jpeg',quality:92});
 if(f%48===0||f===END-1)console.log(`frame ${f}/${END} elapsed=${((Date.now()-t0)/1000).toFixed(0)}s`);
}
await browser.close();
console.log('DONE',END-START,'frames in',((Date.now()-t0)/1000).toFixed(1),'s');
