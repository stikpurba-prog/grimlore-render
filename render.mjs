// Render BANGUNAN SAJA kosongan via GitHub Actions (aturan 49: semua render di GitHub).
// Workflow terkunci memanggil render.mjs per chunk frame; tiap frame = still
// bangunan yang sama, digabung workflow jadi hasil-render.mp4, parent ambil 1 frame PNG.
import puppeteer from 'puppeteer-core';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here=path.dirname(fileURLToPath(import.meta.url));
const OUT=process.argv[4]||'frames';
const rawStart=parseInt(process.argv[5]||'0'), rawEnd=parseInt(process.argv[6]||'1012');
const START=Math.round(rawStart*2040/1012), END=Math.round(rawEnd*2040/1012);
fs.mkdirSync(OUT,{recursive:true});
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN,headless:true,
args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=1080,1080','--hide-scrollbars','--force-device-scale-factor=1','--allow-file-access-from-files']});
const page=await browser.newPage();
await page.setViewport({width:1080,height:1080,deviceScaleFactor:1});
page.on('pageerror',e=>console.log('[pageerror]',e.message));
await page.goto('file://'+path.join(here,'bangunan-saja.html'),{waitUntil:'load',timeout:120000});
await page.waitForFunction('window.ready===true',{timeout:120000});
await new Promise(r=>setTimeout(r,800));
await page.evaluate(()=>window.renderFrame());
const first=path.join(OUT,`f${String(START).padStart(5,'0')}.jpg`);
await page.screenshot({path:first,type:'jpeg',quality:95});
for(let f=START+1;f<END;f++) fs.copyFileSync(first,path.join(OUT,`f${String(f).padStart(5,'0')}.jpg`));
await browser.close();
console.log('DONE bangunan saja',END-START,'frames');
