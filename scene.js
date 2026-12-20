import * as THREE from 'three';
import { clamp01, clamp, lerp, smooth, smoother, easeIO, easeOut, easeOutBack,
  seg, pulse, track, yawTrack, blinkAt, strideFor, walkPose, breathPose, idlePose } from './animasi-core.js';
import { buildDimasV15, buildCharacter, CAST } from './rig-karakter-v15.js';
import { GLTFLoader } from './GLTFLoader.js';
import { BANGUNAN_B64 } from './bangunan-data.js';
import { TOOLS_B64 } from './tools-data.js'; // Flora (pohon) + Sky (langit) Rama Nararya MIT

// ===== TUKANG CUKUR GRATIS, KOK BISA KAYA? — raw preview tanpa VO =====
// Script user verbatim (naskah-dari-bos.txt). TANPA teks narasi/subtitle:
// teks hanya papan toko/harga/buku catatan di dalam dunia cerita.
// Karakter rig v15 terkunci (kepala beda-beda). Bayu = Dimas MENYOS,
// Pak Tono = cast tua Pak Wiryo, pelanggan = cast penduduk + varian.
const _q = new URLSearchParams(location.search);
const SCALE = parseFloat(_q.get('scale') || '1');
const W = Math.round(540 * SCALE), H = Math.round(960 * SCALE), TOTAL = 68;
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(W, H); renderer.shadowMap.enabled = _q.get('shadow') !== '0'; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.3;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfe8f7, 48, 110);
const camera = new THREE.PerspectiveCamera(52, W / H, 0.1, 200);
const sun = new THREE.DirectionalLight(0xfff0d0, 4.25); sun.position.set(9, 12, 9); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 4;
sun.shadow.camera.left = -20; sun.shadow.camera.right = 20; sun.shadow.camera.top = 20; sun.shadow.camera.bottom = -20;
sun.shadow.bias = -0.0004; scene.add(sun);
scene.add(new THREE.HemisphereLight(0xbfe6ff, 0xf0dcb0, 1.7));
scene.add(new THREE.AmbientLight(0xffffff, 0.4));
const fill = new THREE.DirectionalLight(0xeaf6ff, 1.2); fill.position.set(-7, 5, 10); scene.add(fill);


let seed = 23; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const _mat = new Map();
const M = (c, r = 0.74) => { const k = c + '|' + r;
  if (!_mat.has(k)) { const col = new THREE.Color(c); const hsl = {}; col.getHSL(hsl);
    col.setHSL(hsl.h, Math.min(1, hsl.s * 1.32 + 0.04), Math.min(0.72, Math.max(0.08, hsl.l * 1.02)));
    _mat.set(k, new THREE.MeshStandardMaterial({ color: col, roughness: Math.min(r, 0.82), metalness: 0 })); }
  return _mat.get(k); };
function mesh(geo, c, x = 0, y = 0, z = 0, r = 0.74) { const m = new THREE.Mesh(geo, M(c, r)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
const _geo = new Map(); const G = (k, make) => { if (!_geo.has(k)) _geo.set(k, make()); return _geo.get(k); };
const sph = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = mesh(G(`s${r}`, () => new THREE.SphereGeometry(r, 14, 10)), c, x, y, z); m.scale.set(sx, sy, sz); return m; };
const cyl = (rt, rb, h, c, x, y, z, n = 20) => mesh(G(`c${rt},${rb},${h},${n}`, () => new THREE.CylinderGeometry(rt, rb, h, n)), c, x, y, z);
const cone = (r, h, c, x, y, z, n = 20) => mesh(G(`k${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n)), c, x, y, z);
const cap3 = (r, len, c, x, y, z) => mesh(G(`a${r},${len}`, () => new THREE.CapsuleGeometry(r, len, 5, 12)), c, x, y, z);
const box = (w, h, d, c, x, y, z, r = 0.74) => mesh(G(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), c, x, y, z, r);

// papan teks di dunia cerita (bukan narasi)
function textBoard(w, h, lines, opt = {}) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * h / w);
  const g = cv.getContext('2d');
  g.fillStyle = opt.bg || '#fff8ea'; g.fillRect(0, 0, cv.width, cv.height);
  if (opt.border) { g.strokeStyle = opt.border; g.lineWidth = 26; g.strokeRect(14, 14, cv.width - 28, cv.height - 28); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const n = lines.length;
  lines.forEach((L, i) => {
    let size = L.size || (cv.height / n) * 0.62;
    g.font = `900 ${size}px "Noto Sans", sans-serif`;
    const tw = g.measureText(L.text).width;
    if (tw > cv.width * 0.9) { size = size * cv.width * 0.9 / tw; g.font = `900 ${size}px "Noto Sans", sans-serif`; }
    g.fillStyle = L.color || '#263238';
    g.fillText(L.text, cv.width / 2, cv.height * (i + 0.5) / n + (L.dy || 0));
  });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, roughness: 0.65 }));
  m.castShadow = false; m.receiveShadow = true; return m;
}

const g = new THREE.Group(); scene.add(g);
// langit + awan
{
  const cv = document.createElement('canvas'); cv.width = 16; cv.height = 256; const c2 = cv.getContext('2d');
  const gr = c2.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#1478c8'); gr.addColorStop(0.55, '#5fc2f2'); gr.addColorStop(1, '#d8f4ff');
  c2.fillStyle = gr; c2.fillRect(0, 0, 16, 256);
  const t = new THREE.TextureLoader().load('data:image/png;base64,' + TOOLS_B64['sky-siang']); // Sky siang_tropis
  t.colorSpace = THREE.SRGBColorSpace;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(80, 24, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false }));
  g.add(dome);
}
const clouds = [];
for (let i = 0; i < 5; i++) {
  const cl = new THREE.Group(); const cm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.94, fog: false });
  [[0, 0, 0, 1.3], [1.2, 0.12, 0, 0.92], [-1.15, 0.08, 0, 0.88], [0.45, 0.45, 0, 0.82]].forEach(p => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(p[3], 18, 12), cm); s.position.set(p[0], p[1], p[2]); s.scale.y = 0.5; cl.add(s);
  });
  cl.position.set(-22 + i * 11 + rnd() * 2, 16 + rnd() * 3, -34 - rnd() * 6); cl.scale.setScalar(1.6); cl.userData.x0 = cl.position.x;
  g.add(cl); clouds.push(cl);
}
// tanah: trotoar + jalan
{
  const base = box(180, 0.1, 150, 0x86b45e, 0, -0.16, 18, 1); base.castShadow = false; g.add(base);
  const pave = box(90, 0.24, 9.5, 0xcbb99a, 0, 0.06, 3.1, 0.95); pave.castShadow = false; g.add(pave);
  for (let x = -14; x <= 14; x += 2.0) { const line = box(0.06, 0.012, 9.4, 0xb3a07e, x, 0.186, 3.1, 0.95); line.castShadow = false; g.add(line); }
  const road = box(90, 0.1, 30, 0x4a4d55, 0, -0.05, 22.9, 0.98); road.castShadow = false; g.add(road);
  for (let x = -14; x <= 14; x += 2.6) { const dash = box(1.4, 0.014, 0.18, 0xf5eeda, x, 0.01, 11.7, 0.9); dash.castShadow = false; g.add(dash); }
  const curb = box(90, 0.2, 0.4, 0x9a8d72, 0, 0.08, 7.95, 0.95); curb.castShadow = false; g.add(curb);
  const grass = box(90, 0.1, 22, 0x7fae56, 0, -0.05, -17.2, 1); grass.castShadow = false; g.add(grass);
  for (let x = -20; x <= 20; x += 2.6) { const dash = box(1.4, 0.014, 0.18, 0xf5eeda, x, 0.01, 17.5, 0.9); dash.castShadow = false; g.add(dash); }
  for (let i = 0; i < 6; i++) { const zebra = box(0.85, 0.014, 4.6, 0xf2f2ea, -9.5 + i * 1.05, 0.012, 11.2, 0.9); zebra.castShadow = false; g.add(zebra); }
}
function tree(x, z, s = 1) {
  const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s);
  const trunk = cap3(0.16, 2.0, 0x6e4525, 0, 1.25, 0); trunk.rotation.z = 0.05; t.add(trunk);
  [[-0.6,2.4,0.7],[0.6,2.5,-0.65],[0.1,2.7,0.35],[-0.25,2.75,-0.4]].forEach(p=>{const br=cap3(0.07,1.05,0x6e4525,p[0]*0.55,p[1],0);br.rotation.z=p[2];t.add(br);});
  const greens = [0x2e7a26, 0x3c9433, 0x4cab3e, 0x63c24c, 0x357f2c];
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39996, rr = 0.35 + (i % 7) * 0.19, yy = 2.85 + ((i * 37) % 10) * 0.14;
    const leaf = sph(0.52, greens[i % 5], Math.cos(a) * rr, yy, Math.sin(a) * rr * 0.85, 1.25, 0.52, 0.72);
    leaf.rotation.set(Math.sin(a) * 0.6, -a, Math.cos(a) * 0.6); t.add(leaf);
  }
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2;
    const hang = sph(0.4, greens[(i + 2) % 5], Math.cos(a) * 1.35, 2.55 + (i % 3) * 0.18, Math.sin(a) * 1.1, 0.55, 1.15, 0.4);
    hang.rotation.set(Math.sin(a) * 0.45, -a, Math.cos(a) * 0.45); t.add(hang);
  }
  g.add(t); return t;
}
const trees = [tree(-10.6, 0.2, 1.35), tree(10.6, 0.2, 1.3), tree(0, -5.6, 1.2), tree(-19.5, 2.5, 1.5), tree(19.8, 2.8, 1.45), tree(-14.5, -9.5, 1.4), tree(15, -10, 1.35), tree(-11.8, -7.5, 1.25), tree(11.8, -7.5, 1.25)];
// ---------- barbershop ----------
const poleTexList = [];
function barberPole(x, z) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z);
  grp.add(cyl(0.16, 0.2, 0.24, 0x37474f, 0, 0.12, 0, 16));
  grp.add(cyl(0.055, 0.055, 2.5, 0x546e7a, 0, 1.45, 0, 12));
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const c2 = cv.getContext('2d');
  c2.fillStyle = '#ffffff'; c2.fillRect(0, 0, 128, 256);
  const cols = ['#c62828', '#ffffff', '#1565c0', '#ffffff'];
  for (let i = -4; i < 12; i++) { c2.fillStyle = cols[((i % 4) + 4) % 4]; c2.beginPath(); c2.moveTo(0, i * 32); c2.lineTo(128, i * 32 - 42); c2.lineTo(128, i * 32 - 10); c2.lineTo(0, i * 32 + 32); c2.fill(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  poleTexList.push(t);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 1.55, 24, 1, true),
    new THREE.MeshLambertMaterial({ map: t, roughness: 0.3 }));
  tube.position.y = 1.72; tube.castShadow = true; grp.add(tube);
  grp.add(sph(0.24, 0xc62828, 0, 2.62, 0, 1, 0.72, 1));
  grp.add(cyl(0.24, 0.24, 0.12, 0x37474f, 0, 0.9, 0, 20));
  g.add(grp); return grp;
}
function barberChair(x, z, seatC) {
  const c = new THREE.Group(); c.position.set(x, 0, z);
  c.add(cyl(0.42, 0.5, 0.14, 0x455a64, 0, 0.07, 0, 24));
  c.add(cyl(0.11, 0.14, 0.52, 0x90a4ae, 0, 0.4, 0, 16, ));
  const seat = sph(0.52, seatC, 0, 0.74, 0, 1.02, 0.34, 0.95); c.add(seat);
  const back = sph(0.52, seatC, 0, 1.32, -0.42, 1.0, 1.05, 0.34); back.rotation.x = -0.1; c.add(back);
  c.add(sph(0.3, seatC, 0, 1.92, -0.5, 0.92, 0.52, 0.3));
  [-1, 1].forEach(s => {
    const arm = cap3(0.075, 0.55, 0x6d4c41, 0.56 * s, 1.08, 0.02); arm.rotation.x = Math.PI / 2; c.add(arm);
    c.add(cyl(0.045, 0.045, 0.34, 0x90a4ae, 0.56 * s, 0.9, 0.26, 10));
  });
  const foot = box(0.62, 0.07, 0.34, 0x78909c, 0, 0.2, 0.62, 0.45); foot.rotation.x = 0.18; c.add(foot);
  [-1, 1].forEach(s => { const leg = cyl(0.035, 0.035, 0.55, 0x90a4ae, 0.26 * s, 0.42, 0.48, 8); leg.rotation.x = 0.5; c.add(leg); });
  g.add(c); return c;
}
const pomadeJars = [];
function shop(cx, opt) {
  const s = new THREE.Group(); s.position.x = cx; g.add(s);
  const W2 = 1.82; // setengah lebar
  // lantai interior ubin
  const floor = box(W2 * 2, 0.1, 3.4, opt.floor, 0, 0.0, -1.55, 0.55); floor.castShadow = false; s.add(floor);
  for (let i = -3; i <= 3; i++) { const l = box(0.035, 0.012, 3.35, 0x000000, i * 0.52, 0.056, -1.55, 0.6); l.material = new THREE.MeshLambertMaterial({ color: 0x8a7a62, roughness: 0.8 }); l.castShadow = false; s.add(l); }
  // dinding belakang + samping
  s.add(box(W2 * 2, 4.3, 0.22, opt.wallIn, 0, 2.15, -3.28, 0.92));
  [-1, 1].forEach(sd => s.add(box(0.2, 4.3, 3.5, opt.wall, W2 * sd, 2.15, -1.55, 0.92)));
  // fasad: pilar + balok atas (depan terbuka lebar supaya interior terbaca)
  [-1, 1].forEach(sd => s.add(box(0.42, 4.3, 0.34, opt.wall, (W2 - 0.18) * sd, 2.15, 0.18, 0.9)));
  s.add(box(W2 * 2, 1.05, 0.34, opt.wall, 0, 3.82, 0.18, 0.9));
  // atap
  const roof = box(W2 * 2 + 0.7, 0.22, 4.3, opt.roof, 0, 4.48, -1.5, 0.85); roof.rotation.x = 0.05; s.add(roof);
  for (let i = -4; i <= 4; i++) { const rib = box(0.14, 0.1, 4.25, opt.roofD, i * 0.46, 4.6, -1.5, 0.85); rib.rotation.x = 0.05; s.add(rib); }
  // papan nama
  const sign = textBoard(3.3, 0.92, opt.sign, { bg: opt.signBg, border: opt.signBorder });
  sign.position.set(0, 3.82, 0.37); s.add(sign);
  // awning bergaris
  const awn = new THREE.Group(); awn.position.set(0, 3.34, 0.3); awn.rotation.x = 0.38; s.add(awn);
  for (let i = 0; i < 9; i++) awn.add(box(0.42, 0.06, 0.78, i % 2 ? opt.awnA : opt.awnB, -1.68 + i * 0.42, 0, 0.3, 0.85));
  for (let i = 0; i < 9; i++) { const sc = sph(0.13, i % 2 ? opt.awnA : opt.awnB, -1.68 + i * 0.42, -0.03, 0.68, 1.5, 0.5, 0.5); awn.add(sc); }
  // cermin besar dinding belakang + bingkai
  s.add(box(1.7, 1.75, 0.09, 0x6d4c41, -0.55, 2.05, -3.12, 0.6));
  const mirror = box(1.52, 1.57, 0.05, 0xcfeaf5, -0.55, 2.05, -3.06, 0.12); mirror.material = new THREE.MeshLambertMaterial({ color: 0xd8f0f8, roughness: 0.08, metalness: 0.55 }); s.add(mirror);
  const shine = box(0.34, 1.5, 0.02, 0xffffff, -0.85, 2.05, -3.02, 0.1); shine.material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }); shine.rotation.z = 0.28; shine.castShadow = false; s.add(shine);
  // lampu gantung
  s.add(cyl(0.03, 0.03, 0.8, 0x37474f, 0, 3.95, -1.6, 8));
  s.add(cone(0.42, 0.4, opt.lamp, 0, 3.42, -1.6, 20));
  const bulb = sph(0.16, 0xffe9b8, 0, 3.24, -1.6); bulb.material = new THREE.MeshBasicMaterial({ color: 0xffedb5 }); bulb.castShadow = false; s.add(bulb);
  // meja counter + kasir kecil
  s.add(box(1.15, 0.95, 0.62, opt.counter, 1.12, 0.48, -2.55, 0.8));
  s.add(box(1.28, 0.09, 0.74, 0x8d6e63, 1.12, 1.0, -2.55, 0.6));
  s.add(box(0.5, 0.42, 0.44, 0x37474f, 1.32, 1.26, -2.6, 0.5));
  const scr = box(0.4, 0.26, 0.04, 0xa8dcf5, 1.32, 1.56, -2.44, 0.2); scr.rotation.x = -0.22; s.add(scr);
  // kursi tunggu
  [-1.25, -0.62].forEach((wx, i) => {
    s.add(sph(0.34, opt.wait, wx, 0.55, -2.85, 1.05, 0.3, 0.9));
    s.add(sph(0.34, opt.wait, wx, 0.95, -3.08, 1.05, 0.95, 0.28));
    [[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]].forEach(p => s.add(cyl(0.035, 0.035, 0.5, 0x546e7a, wx + p[0], 0.26, -2.85 + p[1], 8)));
  });
  // poster gunting di dinding (ikon, bukan narasi)
  const poster = textBoard(0.78, 1.0, [{ text: '✂', size: 300, color: opt.posterC }, { text: opt.poster, size: 92, color: '#37474f' }], { bg: '#fffdf4', border: opt.posterC });
  poster.position.set(1.28, 2.45, -3.15); s.add(poster);
  // tanaman pot depan
  [opt.plantSide].forEach(sd => {
    const px = (W2 - 0.3) * sd;
    s.add(cyl(0.24, 0.19, 0.42, 0xb56545, px, 0.21, 0.72, 16));
    s.add(sph(0.33, 0x4c9440, px, 0.66, 0.72, 1, 0.82, 1));
    s.add(sph(0.23, 0x5cab4a, px + 0.16 * sd, 0.85, 0.68, 1, 0.8, 1));
  });
  return s;
}
// ===== BANGUNAN DARI SCULTA (tools bangunan sendiri) =====
// Ruko besar 6.8 lebar x 6.2 dalam x 7.5 tinggi (karakter +-2.3):
// sumber bangunan/barbershop-{tono,bayu}.sculta -> .glb (40 part).
const gltfLoader = new GLTFLoader();
function glbFromB64(name) {
  const bin = atob(BANGUNAN_B64[name]); const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return gltfLoader.parseAsync(bytes.buffer, '');
}
const buildingsReady = Promise.all([
  glbFromB64('barbershop-tono'), glbFromB64('barbershop-bayu'),
  glbFromB64('warung'), glbFromB64('rumah'),
]).then(([tonoGltf, bayuGltf, warungGltf, rumahGltf]) => {
  // MAP: warung kopi kiri, rumah kanan, perumahan belakang - semua berjarak, tidak dempet
  const mapPlaces = [
    [warungGltf, -19.4, -3.6, 0, 1.24], [rumahGltf, 19.4, -3.8, 0, 1.24],
  ];
  mapPlaces.forEach(([gt, cx, cz, ry, sc]) => {
    const b = gt.scene; b.position.set(cx, 0, cz); b.rotation.y = ry; b.scale.setScalar(sc);
    b.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true;
      const mn = (o.material && o.material.name) || '';
      if (mn === 'kaca') { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.35; o.castShadow = false; } });
    g.add(b);
  });
  [[tonoGltf, -6.1], [bayuGltf, 6.1]].forEach(([gt, cx]) => {
    const b = gt.scene; b.position.set(cx, 0, -3.4); b.scale.set(1.42, 1.24, 1.34); // v5 DIPERBESAR SUNGGUHAN: 9.66 lebar x 8.31 dalam x 9.30 tinggi (v4 7.82x6.82x7.50)
    b.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true;
      const mn = (o.material && o.material.name) || '';
      if (mn === 'kaca') { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.22; o.castShadow = false; }
      if (mn === 'cermin') { o.material = o.material.clone(); o.material.roughness = 0.08; }
      if (o.name === 'semak_tanaman') o.visible = false;
    });
    g.add(b);
  });
});
// teks papan nama di atas panel papan Sculta (teks dunia cerita, bukan narasi)
[-6.1, 6.1].forEach(cx => {
  const pl = new THREE.PointLight(0xfff1d6, 55, 17, 1.7); pl.position.set(cx, 6.4, -2.6); g.add(pl);
  const pl2 = new THREE.PointLight(0xffffff, 26, 13, 1.7); pl2.position.set(cx, 4.1, 1.4); g.add(pl2);
});
[-6.1, 6.1].forEach(cx => {
  const shine = box(0.6, 2.7, 0.02, 0xffffff, cx - 1.35, 3.8, -7.15, 0.1);
  shine.material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 });
  shine.rotation.z = 0.3; shine.castShadow = false; g.add(shine);
});
const signTono = textBoard(7.9, 1.55, [{ text: 'BARBER PAK TONO', size: 150, color: '#fff8ea' }], { bg: '#7a3b26' });
signTono.position.set(-6.1, 7.29, 1.38); g.add(signTono);
const signBayu = textBoard(7.9, 1.55, [{ text: 'BARBER BAYU', size: 165, color: '#ffffff' }], { bg: '#14705f' });
signBayu.position.set(6.1, 7.29, 1.38); g.add(signBayu);
// papan harga Tono (di dunia cerita)
const tonoPrice = textBoard(2.1, 1.3, [
  { text: 'CUKUR', size: 150, color: '#7a3b26' },
  { text: 'Rp20.000', size: 190, color: '#c62828' },
], { bg: '#fff8ea', border: '#c62828' });
tonoPrice.position.set(-9.3, 2.0, 2.6); tonoPrice.rotation.y = 0.35; g.add(tonoPrice);
g.add(cyl(0.06, 0.07, 1.5, 0x6d4c41, -9.3, 0.9, 2.56, 10));
// papan CUKUR GRATIS Bayu (dibuka saat adegan buka toko)
const gratisBoard = new THREE.Group(); gratisBoard.position.set(2.6, 0.18, 1.6); gratisBoard.rotation.y = -0.22; g.add(gratisBoard);
const gratisSign = textBoard(2.6, 1.55, [
  { text: 'CUKUR', size: 215, color: '#14705f' },
  { text: 'GRATIS!', size: 265, color: '#e53935' },
], { bg: '#fffde7', border: '#e53935' });
gratisSign.position.y = 2.15; gratisBoard.add(gratisSign);
gratisBoard.add(box(2.72, 1.67, 0.09, 0x8d6e63, 0, 2.15, -0.07, 0.8));
[-1.0, 1.0].forEach(px => gratisBoard.add(cyl(0.07, 0.08, 1.6, 0x6d4c41, px, 0.75, -0.05, 10)));
const gratisCover = box(2.8, 1.75, 0.05, 0x78909c, 0, 2.15, 0.06, 0.85); gratisBoard.add(gratisCover);

// ===== MAP LINGKUNGAN (dibangun dulu, adegan di dalamnya) =====
const signWarung = textBoard(5.5, 1.18, [{ text: 'WARUNG KOPI', size: 170, color: '#fff3d6' }], { bg: '#73381f' });
signWarung.position.set(-19.4, 5.75, -0.2); g.add(signWarung);
function rumahBelakang(x, z, wall, roofC, sc = 1, ry = 0) {
  const h = new THREE.Group(); h.position.set(x, 0, z); h.scale.setScalar(sc); h.rotation.y = ry;
  h.add(box(6.2, 4.4, 5.0, wall, 0, 2.2, 0, 0.92));
  const r1 = box(6.9, 0.28, 3.4, roofC, 0, 5.05, -1.25, 0.88); r1.rotation.x = 0.52; h.add(r1);
  const r2 = box(6.9, 0.28, 3.4, roofC, 0, 5.05, 1.25, 0.88); r2.rotation.x = -0.52; h.add(r2);
  h.add(box(6.9, 0.35, 0.6, roofC, 0, 5.85, 0, 0.88));
  h.add(box(1.15, 2.5, 0.12, 0x6b4a2a, -1.6, 1.25, 2.53, 0.85));
  [-0.2, 1.6].forEach(wx => { h.add(box(1.25, 1.45, 0.1, 0xbfe3f5, wx, 2.7, 2.53, 0.3)); h.add(box(1.4, 0.14, 0.14, 0xf5f0e2, wx, 3.48, 2.55, 0.8)); });
  g.add(h); return h;
}
rumahBelakang(-20, -15, 0xf2e3c2, 0xa03c28, 1.32, 0.12);
rumahBelakang(-7.5, -17, 0xd8ecf7, 0x7a4a3a, 1.44, -0.05);
rumahBelakang(7.5, -17.5, 0xf7dcc8, 0x8a5a33, 1.38, 0.06);
rumahBelakang(20.5, -15, 0xe4f0d8, 0x5e7a4a, 1.32, -0.12);
rumahBelakang(0, -21, 0xfff2d8, 0x9c4a2e, 1.6, 0);
function lampuJalan(x, z) {
  const l = new THREE.Group(); l.position.set(x, 0, z);
  l.add(cyl(0.07, 0.1, 4.6, 0x455a64, 0, 2.3, 0, 12));
  const arm = cap3(0.05, 0.9, 0x455a64, 0, 4.62, 0.45); arm.rotation.x = Math.PI / 2; l.add(arm);
  l.add(cone(0.34, 0.3, 0x37474f, 0, 4.72, 0.95, 16));
  const bulb = sph(0.17, 0xfff3c4, 0, 4.52, 0.95); bulb.material = new THREE.MeshBasicMaterial({ color: 0xfff6cf }); bulb.castShadow = false; l.add(bulb);
  g.add(l); return l;
}
[-15.5, -8.6, 8.6, 15.5].forEach(x => lampuJalan(x, 6.9));
lampuJalan(0, -7.0);
// pagar rumah kanan + warung kiri
function pagar(x0, x1, z, c) {
  for (let x = x0; x <= x1; x += 0.55) { const p = box(0.11, 1.05, 0.06, c, x, 0.55, z, 0.85); g.add(p); }
  [0.42, 0.85].forEach(y => g.add(box(x1 - x0 + 0.3, 0.09, 0.05, c, (x0 + x1) / 2, y, z - 0.05, 0.85)));
}
pagar(12.4, 18.6, 3.4, 0xf0e6d2); pagar(-18.6, -12.6, 3.4, 0xd8c8a8);
// bangku + jalan batu di gang antara dua barbershop
{
  const bench = new THREE.Group(); bench.position.set(0, 0.18, -2.6); g.add(bench);
  bench.add(box(1.9, 0.14, 0.55, 0x8d6e63, 0, 0.55, 0, 0.8));
  bench.add(box(1.9, 0.5, 0.12, 0x8d6e63, 0, 0.95, -0.3, 0.8));
  [-0.8, 0.8].forEach(x => bench.add(box(0.14, 0.55, 0.5, 0x546e7a, x, 0.27, 0, 0.6)));
  for (let i = 0; i < 5; i++) { const st = cyl(0.42, 0.48, 0.07, 0xb8a888, (i % 2 ? 0.28 : -0.28), 0.2, 1.8 - i * 1.05, 14); st.castShadow = false; g.add(st); }
}
// semak bunga sepanjang trotoar
for (let i = 0; i < 22; i++) {
  const x = -17 + i * 1.62 + (i % 3) * 0.3; if (Math.abs(x) < 1.6) continue;
  const bush = sph(0.24, i % 2 ? 0x4c9440 : 0x5cab4a, x, 0.36, 7.45, 1.35, 0.62, 0.8); bush.rotation.y = i * 0.7; g.add(bush);
  const bush2 = sph(0.17, 0x3e8a34, x + 0.18, 0.5, 7.42, 0.6, 1.1, 0.5); bush2.rotation.z = 0.5; g.add(bush2);
  const fl = sph(0.06, [0xe86a92, 0xffd94d, 0xff8a5c][i % 3], x + 0.14, 0.5, 7.58); fl.castShadow = false; g.add(fl);
}
// motor parkir di depan warung
{
  const motor = new THREE.Group(); motor.position.set(-9.7, 0.18, 5.6); motor.rotation.y = 0.5; g.add(motor);
  [-0.62, 0.62].forEach(x => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.09, 10, 24), M(0x263238, 0.9)); w.position.set(x, 0.36, 0); w.castShadow = true; motor.add(w); });
  const bodyM = sph(0.42, 0xc62828, 0, 0.72, 0, 1.7, 0.62, 0.55); motor.add(bodyM);
  motor.add(sph(0.3, 0x37474f, -0.25, 0.95, 0, 1.5, 0.42, 0.7));
  const stang = cap3(0.04, 0.55, 0x546e7a, 0.72, 1.12, 0); stang.rotation.x = Math.PI / 2; motor.add(stang);
  motor.add(cyl(0.05, 0.05, 0.55, 0x546e7a, 0.66, 0.85, 0, 10));
}


function tanamanDaun(x, z, s = 1) {
  const t = new THREE.Group(); t.position.set(x, 0.18, z); t.scale.setScalar(s); g.add(t);
  t.add(cyl(0.26, 0.2, 0.44, 0xb56545, 0, 0.22, 0, 16));
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2;
    const leaf = sph(0.34, i % 2 ? 0x3e8a34 : 0x55a844, Math.cos(a) * 0.3, 0.78 + (i % 3) * 0.16, Math.sin(a) * 0.3, 0.42, 1.25, 0.16);
    leaf.rotation.set(Math.sin(a) * 0.55, -a, Math.cos(a) * 0.55); t.add(leaf);
  }
  t.add(sph(0.3, 0x4c9a3e, 0, 1.05, 0, 0.55, 1.3, 0.55));
  return t;
}
[-8.9, -1.15, 1.15, 8.9].forEach(x => tanamanDaun(x, 1.05, 1.05));
barberPole(-9.7, 1.4).scale.setScalar(1.3); barberPole(9.7, 1.4).scale.setScalar(1.3);
barberChair(-5.63, -3.6, 0x8e3b2f).scale.setScalar(1.12);
barberChair(4.37, -3.6, 0x14705f).scale.setScalar(1.12);
barberChair(7.6, -1.72, 0x14705f).scale.setScalar(1.12); // kursi cuci: pelanggan DUDUK di sini, wastafel di belakang kepalanya
// rak pomade Bayu + label harga
const shelf = new THREE.Group(); shelf.position.set(6.45, 0, -6.05); g.add(shelf);

const pomadeCols = [0x263238, 0x6a1b9a, 0x1565c0, 0xc62828, 0xef6c00, 0x2e7d32];
for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) {
  const jar = new THREE.Group(); jar.position.set(-0.62 + i * 0.42, [0.85, 1.65, 2.45][r] + 0.22, 0.14); jar.scale.setScalar(1.18);
  jar.add(cyl(0.125, 0.135, 0.3, pomadeCols[(r * 4 + i) % 6], 0, 0, 0, 18));
  jar.add(cyl(0.135, 0.135, 0.09, 0xf5f5f5, 0, 0.19, 0, 18));
  jar.add(cyl(0.128, 0.128, 0.13, 0xfff8ea, 0, -0.02, 0, 18));
  shelf.add(jar); pomadeJars.push(jar);
}
const pomadeLabel = textBoard(1.95, 0.8, [
  { text: 'POMADE', size: 165, color: '#263238' },
  { text: 'Rp15.000', size: 195, color: '#e53935' },
], { bg: '#fffde7', border: '#263238' });
pomadeLabel.position.set(6.45, 3.95, -5.85); g.add(pomadeLabel);
// wastafel cuci rambut Bayu
const basin = new THREE.Group(); basin.position.set(7.6, 0.18, -2.5); basin.scale.setScalar(1.18); g.add(basin);
basin.add(cyl(0.16, 0.3, 0.72, 0xeceff1, 0, 0.36, 0, 18));
basin.add(cyl(0.52, 0.34, 0.3, 0xffffff, 0, 0.86, 0, 24));
basin.add(cyl(0.44, 0.44, 0.06, 0xa8dcf5, 0, 0.98, 0, 24));
const faucet = cap3(0.045, 0.4, 0x90a4ae, 0, 1.28, -0.34); basin.add(faucet);
const spout = cap3(0.04, 0.3, 0x90a4ae, 0, 1.48, -0.16); spout.rotation.x = Math.PI / 2.3; basin.add(spout);
const foam = new THREE.Group(); foam.position.set(7.6, 1.3, -2.5); foam.scale.setScalar(1.5); foam.visible = false; g.add(foam);
for (let i = 0; i < 26; i++) { const b = sph(0.08 + rnd() * 0.09, 0xffffff, (rnd() - 0.5) * 0.62, rnd() * 0.16, (rnd() - 0.5) * 0.5); b.material = new THREE.MeshLambertMaterial({ color: 0xffffff, roughness: 0.25, transparent: true, opacity: 0.92 }); foam.add(b); }
// tumpukan uang di counter Bayu (tumbuh saat hitungan untung)
const moneyStack = new THREE.Group(); moneyStack.position.set(6.0, 1.2, -4.7); moneyStack.scale.setScalar(1.25); g.add(moneyStack);
for (let i = 0; i < 7; i++) {
  const bill = box(0.52, 0.045, 0.3, i % 2 ? 0x66bb6a : 0x43a047, (rnd() - 0.5) * 0.07, i * 0.05, (rnd() - 0.5) * 0.06, 0.85);
  bill.rotation.y = (rnd() - 0.5) * 0.35; bill.visible = false; moneyStack.add(bill);
}
const coinPile = new THREE.Group(); coinPile.position.set(6.75, 1.2, -4.55); coinPile.scale.setScalar(1.25); g.add(coinPile);
for (let i = 0; i < 14; i++) { const cn = cyl(0.085, 0.085, 0.028, 0xffd94d, (rnd() - 0.5) * 0.4, 0.02 + Math.floor(i / 5) * 0.035, (rnd() - 0.5) * 0.3, 16); cn.visible = false; coinPile.add(cn); }
// kalender dinding di antara toko (halaman berbalik = sebulan kemudian)
const calendar = new THREE.Group(); calendar.position.set(0, 3.55, 0.65); calendar.scale.setScalar(1.35); g.add(cyl(0.07, 0.09, 3.4, 0x6d4c41, 0, 1.85, 0.55, 10)); g.add(calendar);
calendar.add(box(0.86, 1.06, 0.07, 0x8d6e63, 0, 0, -0.05, 0.8));
const calPages = [];
for (let i = 0; i < 5; i++) {
  const pivot = new THREE.Group(); pivot.position.set(0, 0.5, 0.02 + i * 0.006); calendar.add(pivot);
  const pg = textBoard(0.78, 0.98, [
    { text: ['1', '8', '15', '22', '30'][i], size: 330, color: '#c62828' },
    { text: 'HARI', size: 120, color: '#546e7a' },
  ], { bg: '#ffffff', border: '#b0bec5' });
  pg.position.y = -0.49; pivot.add(pg); calPages.push(pivot);
}
// daun gugur (sebulan kemudian)
const leaves = [];
for (let i = 0; i < 26; i++) {
  const lf = sph(0.09, [0xe8a33d, 0xd97b2f, 0xc9b458][i % 3], 0, 0, 0, 1, 0.28, 0.65);
  lf.visible = false; lf.castShadow = false; lf.userData = { x: -5 + rnd() * 10, z: -1 + rnd() * 4.5, ph: rnd() * 9, sp: 0.5 + rnd() * 0.5 };
  g.add(lf); leaves.push(lf);
}
// potongan rambut jatuh saat mencukur
const clippings = [];
for (let i = 0; i < 22; i++) {
  const cp = cap3(0.016, 0.07, 0x33241a, 0, 0, 0); cp.visible = false; cp.castShadow = false;
  cp.userData = { ph: rnd(), dx: (rnd() - 0.5) * 0.55, dz: (rnd() - 0.5) * 0.4, rot: rnd() * 6 };
  g.add(cp); clippings.push(cp);
}

// ---------- aktor ----------
function makeActor(root, seedOff) {
  const u = root.userData;
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.58, 24),
    new THREE.MeshBasicMaterial({ color: 0x2e2a22, transparent: true, opacity: 0.16, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.2; blob.scale.setScalar(1.15); g.add(blob);
  root.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingSphere(); o.castShadow = false; } });
  g.add(root);
  return { root, u, blob, seed: seedOff,
    hipsY: u.hips.position.y + 0.15, torsoY: u.torso.position.y,
    shY: u.armL.sh.position.y, headGY: u.headG.position.y,
    pupilBase: u.pupils.map(p => p.position.clone()),
    smileBase: u.smile.scale.clone(), mouthBase: u.mouthOpen.scale.clone() };
}
const bayu = makeActor(buildDimasV15(), 0.4);
const tono = makeActor(buildCharacter({ ...CAST[3], name: 'Pak Tono', topType: 'shirt', top: 0xf3e5cf, accent: 0x7a3b26, cap: 0x7a3b26 }), 1.3);
function variant(base, over) { return { ...base, ...over, face: over.face || base.face }; }
const custDefs = [
  variant(CAST[1], {}), // Raka panjang kurus
  variant(CAST[4], {}), // Joko bulat penuh
  variant(CAST[6], {}), // Udin rahang kotak
  variant(CAST[1], { skin: 0xc98d5f, hairStyle: 'quiff', top: 0x7a4a8a, height: 1.04, bulk: 0.95 }),
  variant(CAST[4], { skin: 0xb57a4a, hairStyle: 'curly', topType: 'tee', top: 0x3e8a7e, pattern: 'plain', height: 1.02, bulk: 1.02 }),
  variant(CAST[6], { skin: 0xa96f42, hairStyle: 'curtain', top: 0xc25e3a, height: 1.0, bulk: 0.92 }),
  variant(CAST[1], { skin: 0x8a5a34, hairStyle: 'cap', cap: 0x33527e, topType: 'tee', top: 0xf2ede2, height: 1.06, bulk: 0.9 }),
  variant(CAST[4], { skin: 0xd9a06b, hairStyle: 'curtain', topType: 'hoodie', top: 0x5e7a4a, pattern: 'plain', height: 0.96, bulk: 1.08 }),
  variant(CAST[6], { skin: 0xc08252, hairStyle: 'quiff', top: 0x33527e, height: 1.08, bulk: 0.96 }),
  variant(CAST[1], { skin: 0x9c6a3e, hairStyle: 'curly', topType: 'batik', top: 0x8a5a2e, pattern: 'batik', height: 0.98, bulk: 1.0 }),
];
const cust = custDefs.slice(0, 8).map((d, i) => makeActor(buildCharacter(d), 0.7 + i * 0.83));
// pelanggan duduk (identitas berganti antar adegan, kursi sama)
const seatTono = cust[0], seatBayu = cust[1], seatBayu2 = cust[2], washCust = cust[3];

// jalur gerak: keyframe [t,x,z], interpolasi smoother, jarak untuk fase langkah
function pathFn(keys) {
  // koordinat FINAL dunia (tanpa transformasi pengali jarak).
  // Interpolasi blend linear+smoother: kecepatan puncak hanya ~1.26x rata-rata,
  // jadi jalan santai tidak berubah jadi lari di tengah segmen.
  const pos = t => {
    if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t <= b[0]) { const u = clamp01((t - a[0]) / (b[0] - a[0]));
        const k = u * 0.82 + smoother(u) * 0.18;
        return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
    }
    const l = keys[keys.length - 1]; return [l[1], l[2]];
  };
  const DT = 0.05, N = Math.ceil(TOTAL / DT) + 1, dist = new Float32Array(N);
  let prev = pos(0);
  for (let i = 1; i < N; i++) { const p = pos(i * DT); dist[i] = dist[i - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p; }
  return { pos, distAt: t => { const f = clamp(t, 0, TOTAL) / DT, i = Math.min(N - 2, Math.floor(f)); return lerp(dist[i], dist[i + 1], f - i); } };
}
const ARM = {
  down: s => ({ x: -0.04, z: 0.1 * s, e: 0.34, ez: -0.07 * s }),
  cut: (s, t) => s > 0
    ? { x: -1.28 + Math.sin(t * 6.4) * 0.17, z: 0.34, e: 0.62 + Math.sin(t * 6.4 + 1.1) * 0.16, ez: -0.28 }
    : { x: -1.05 + Math.sin(t * 3.1) * 0.08, z: -0.3, e: 0.85, ez: 0.3 },
  laugh: s => ({ x: -0.52, z: 0.34 * s, e: 1.25, ez: -0.55 * s }),
  point: (s, t) => s > 0
    ? { x: -1.5 + Math.sin(t * 5.2) * 0.07, z: 0.22, e: 0.14, ez: -0.05 }
    : { x: -0.3, z: -0.3, e: 1.05, ez: 0.45 },
  ask: (s, t) => ({ x: -0.72 + Math.sin(t * 3.4 + (s > 0 ? 0 : 1.6)) * 0.16, z: 0.42 * s, e: 0.85, ez: -0.4 * s }),
  talk: (s, t) => ({ x: -0.55 - Math.max(0, Math.sin(t * 4.1 + (s > 0 ? 0 : 2.2))) * 0.55, z: 0.3 * s, e: 0.7 + Math.sin(t * 4.1 + s) * 0.25, ez: -0.3 * s }),
  book: s => ({ x: -0.78, z: 0.3 * s, e: 1.02, ez: -0.48 * s }),
  holdJar: s => s > 0 ? { x: -0.85, z: 0.28, e: 1.15, ez: -0.35 } : { x: -0.1, z: -0.12, e: 0.4, ez: 0.08 },
  pay: s => s > 0 ? { x: -1.05, z: 0.2, e: 0.35, ez: -0.1 } : { x: -0.15, z: -0.14, e: 0.45, ez: 0.1 },
  receive: s => s > 0 ? { x: -0.95, z: 0.24, e: 0.55, ez: -0.2 } : { x: -0.2, z: -0.16, e: 0.5, ez: 0.12 },
  count: (s, t) => s > 0
    ? { x: -0.8 + Math.sin(t * 7.5) * 0.1, z: 0.22, e: 1.1, ez: -0.4 }
    : { x: -0.78, z: -0.24, e: 1.12, ez: 0.42 },
  sweep: (s, t) => ({ x: -0.72 + Math.sin(t * 2.6) * 0.22, z: (s > 0 ? 0.12 : -0.34), e: s > 0 ? 0.55 : 0.95, ez: -0.2 * s }),
  wash: (s, t) => ({ x: -1.72 + Math.sin(t * 8.2 + (s > 0 ? 0 : Math.PI)) * 0.14, z: 0.36 * s, e: 0.62 + Math.cos(t * 8.2 + s) * 0.18, ez: -0.42 * s }),
  peek: s => s > 0 ? { x: -2.15, z: 0.3, e: 0.85, ez: -0.3 } : { x: -0.55, z: -0.4, e: 0.7, ez: 0.3 },
  scratch: s => s > 0 ? { x: -2.5, z: 0.42, e: 1.5, ez: -0.5 } : { x: -0.12, z: -0.14, e: 0.42, ez: 0.08 },
  thumbs: s => s > 0 ? { x: -1.15, z: 0.3, e: 0.5, ez: -0.15 } : { x: -0.35, z: -0.34, e: 1.0, ez: 0.4 },
  wave: (s, t) => s > 0 ? { x: -2.9, z: 0.3, e: 0.35 + Math.sin(t * 7) * 0.36, ez: -0.15 } : { x: -0.08, z: -0.12, e: 0.38, ez: 0.08 },
  sitRest: s => ({ x: -0.42, z: 0.52 * s, e: 0.55, ez: -0.18 * s }),
  unveil: (s, t) => s > 0 ? { x: -1.7 + Math.sin(t * 3) * 0.1, z: 0.4, e: 0.4, ez: -0.2 } : { x: -0.6, z: -0.45, e: 0.8, ez: 0.35 },
};
function applyPose(a, t, p) {
  const u = a.u, idle = idlePose(t + a.seed * 3.1), breath = breathPose(t + a.seed, p.effort || 0);
  const speed = p.speed || 0, walkK = smooth((speed - 0.04) / 0.22) * (1 - (p.sitK || 0));
  const legLen = 1.0 * (u.opts.height || 1);
  const { hipAmp, cycleLen } = strideFor(Math.max(speed, 0.001), legLen);
  const wp = walkPose((p.dist || 0) / cycleLen + a.seed * 0.37, hipAmp, 0);
  const sitK = p.sitK || 0, laughK = p.laughK || 0;
  a.root.position.set(p.x, 0.18, p.z);
  a.root.rotation.set(0, p.yaw, 0);
  const laughBob = laughK * Math.abs(Math.sin(t * 9.5)) * 0.045;
  u.hips.position.set(
    (wp.hipSway * walkK + idle.hipSway * (1 - walkK)) * (1 - sitK),
    a.hipsY + wp.bob * walkK - sitK * 0.44 + laughBob + breath.headBob * 0.4,
    sitK * -0.06);
  u.hips.rotation.set(0, wp.hipYaw * walkK, (wp.hipRoll * walkK + idle.hipRoll * (1 - walkK)) * (1 - sitK));
  u.torso.rotation.set(
    (p.torsoPitch || 0) + wp.lean * walkK + laughK * (0.16 + Math.sin(t * 9.5) * 0.07),
    (p.torsoYaw || 0) + wp.shoulderYaw * walkK + idle.torsoYaw * (1 - walkK) * (1 - sitK),
    (p.torsoRoll || 0) + (wp.torsoRoll * walkK + idle.torsoRoll * (1 - walkK)) * (1 - sitK));
  u.torso.scale.set(1 + breath.chest, 1 + breath.chest * 0.5, 1 + breath.chest);
  u.torso.position.y = a.torsoY + breath.shoulderLift * 0.4;
  [[u.legL, wp.legL, -1], [u.legR, wp.legR, 1]].forEach(([leg, gait, side]) => {
    const idleKnee = 0.07 + Math.max(0, idle.weightShift * side) * 0.09 * (1 - walkK);
    let hipX = lerp(idle.weightShift * side * 0.03 * (1 - walkK), -gait.hip, walkK);
    let kneeX = lerp(idleKnee, gait.knee, walkK);
    let ankX = lerp(-idleKnee * 0.5, gait.ankle, walkK);
    hipX = lerp(hipX, -1.32, sitK); kneeX = lerp(kneeX, 1.28, sitK); ankX = lerp(ankX, 0.12, sitK);
    leg.hip.rotation.set(hipX, 0, 0.025 * side + sitK * 0.07 * side);
    leg.knee.rotation.set(kneeX, 0, 0);
    leg.ankle.rotation.set(ankX, 0, 0);
  });
  const armW = p.armW !== undefined ? p.armW : 1;
  [[u.armL, -1, wp.armLx, wp.armLz, wp.elbowL, p.armL], [u.armR, 1, wp.armRx, wp.armRz, wp.elbowR, p.armR]]
    .forEach(([arm, side, wax, waz, wel, target]) => {
      const idleArm = side < 0 ? idle.armSwayL : idle.armSwayR;
      let shX = -(wax * 0.55 * walkK + idleArm * (1 - walkK)) - breath.shoulderLift * 0.6;
      let shZ = waz * walkK + 0.1 * side * (1 - walkK) + breath.chest * 1.3 * side;
      let el = lerp(0.34, wel, walkK) + (1 - walkK) * 0.05;
      let ez = -0.07 * side;
      if (sitK > 0.01) { const sr = ARM.sitRest(side); shX = lerp(shX, sr.x, sitK); shZ = lerp(shZ, sr.z, sitK); el = lerp(el, sr.e, sitK); ez = lerp(ez, sr.ez, sitK); }
      if (target && armW > 0.01) {
        shX = lerp(shX, target.x, armW); shZ = lerp(shZ, target.z, armW);
        el = lerp(el, target.e, armW); ez = lerp(ez, target.ez, armW);
      }
      arm.sh.rotation.set(shX, 0, shZ);
      arm.sh.position.y = a.shY + breath.shoulderLift;
      arm.elbow.rotation.set(-el, 0, ez);
      arm.wrist.rotation.set(-wax * 0.35 * walkK * (1 - armW), 0, 0);
    });
  const head = p.head || {};
  u.headG.rotation.set(
    (head.pitch || 0) + wp.headPitch * walkK + breath.headBob + laughK * (-0.22 + Math.sin(t * 9.5) * 0.1),
    (head.yaw || 0) + wp.headYaw * walkK + Math.sin(t * 0.45 + a.seed * 4) * 0.05 * (1 - walkK),
    (head.roll || 0) + (wp.headRoll * walkK + idle.headTilt * (1 - walkK)) * (1 - sitK * 0.6));
  u.headG.position.y = a.headGY + breath.headBob * 0.6;
  u.hair.rotation.set(Math.sin(t * 1.7 + a.seed) * 0.012, 0, Math.sin(t * 1.3 + a.seed * 2) * 0.01);
  // wajah
  const blink = blinkAt(t, a.seed);
  const squint = (p.squint || 0) + laughK * 0.55;
  u.eyes.forEach(e => { e.scale.y = blink * (1 - clamp01(squint) * 0.6); });
  const gaze = p.gaze || { x: Math.sin(t * 0.6 + a.seed * 5) * 0.4, y: 0 };
  u.pupils.forEach((pu, i) => { pu.position.x = a.pupilBase[i].x + gaze.x * 0.02; pu.position.y = a.pupilBase[i].y + gaze.y * 0.016; });
  u.brows.forEach((b, i) => {
    const side = i === 0 ? -1 : 1;
    b.position.y = (p.browY || 0) + laughK * 0.03;
    b.rotation.z = side * (p.browTilt || 0);
  });
  const mouthK = clamp01((p.mouthK || 0) + laughK * (0.75 + Math.sin(t * 9.5) * 0.25));
  u.mouthOpen.scale.set(a.mouthBase.x * (1 + laughK * 0.35), a.mouthBase.y * (0.3 + mouthK * 1.25), a.mouthBase.z);
  u.mouthOpen.visible = mouthK > 0.07;
  u.tongue.visible = mouthK > 0.4;
  u.smile.visible = mouthK <= 0.4;
  const smileK = (p.smileK || 1) + laughK * 0.25;
  u.smile.scale.set(a.smileBase.x * smileK, a.smileBase.y * smileK, a.smileBase.z);
  a.blob.position.set(p.x, 0.2, p.z);
  a.blob.visible = a.root.visible && sitK < 0.5;
}
function actorMotion(path, yawKeys) {
  const yawFn = yawTrack(yawKeys);
  return t => {
    const [x, z] = path.pos(t);
    const [xa, za] = path.pos(Math.max(0, t - 0.07)), [xb, zb] = path.pos(Math.min(TOTAL, t + 0.07));
    const speed = Math.hypot(xb - xa, zb - za) / 0.14;
    let yaw = yawFn(t);
    if (speed > 0.18) {
      const heading = Math.atan2(xb - xa, zb - za);
      let d = heading - yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      yaw = yaw + d * smooth((speed - 0.18) / 0.3);
    }
    return { x, z, yaw, speed, dist: path.distAt(t) };
  };
}

// ---------- prop di tangan ----------
function clipper() {
  const c = new THREE.Group();
  c.add(sph(0.09, 0x263238, 0, 0, 0, 0.85, 1.5, 0.7));
  c.add(box(0.15, 0.07, 0.1, 0xb0bec5, 0, 0.16, 0, 0.35));
  for (let i = 0; i < 5; i++) c.add(box(0.02, 0.055, 0.07, 0xeceff1, -0.055 + i * 0.028, 0.22, 0, 0.3));
  const btn = sph(0.032, 0xe53935, 0, 0.02, 0.065); c.add(btn);
  c.rotation.x = 0.5; c.scale.setScalar(1.45);
  return c;
}
const clipperBayu = clipper(); bayu.u.armR.handAnchor.add(clipperBayu);
const clipperTono = clipper(); tono.u.armR.handAnchor.add(clipperTono);
// buku catatan Bayu: halaman Loss Leader + hitungan pomade
const notebook = new THREE.Group(); g.add(notebook);
{
  const cover = box(0.98, 0.68, 0.05, 0x14705f, 0, 0, -0.045, 0.7); notebook.add(cover);
  const page = textBoard(0.92, 0.62, [
    { text: 'Loss Leader', size: 150, color: '#14705f' },
    { text: '12 x Rp8.000', size: 118, color: '#37474f' },
    { text: '= Rp96.000', size: 138, color: '#e53935' },
  ], { bg: '#fffdf2', border: '#b0a888' });
  notebook.add(page);
  for (let i = 0; i < 6; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.011, 6, 14), M(0x90a4ae, 0.4)); ring.position.set(-0.5, -0.26 + i * 0.105, 0); ring.rotation.y = Math.PI / 2; notebook.add(ring); }
  notebook.visible = false;
}
function pomadeJar(color) {
  const j = new THREE.Group();
  j.add(cyl(0.13, 0.14, 0.3, color, 0, 0, 0, 18));
  j.add(cyl(0.14, 0.14, 0.09, 0xf5f5f5, 0, 0.19, 0, 18));
  j.add(cyl(0.133, 0.133, 0.13, 0xfff8ea, 0, -0.02, 0, 18));
  return j;
}
const jarHand = pomadeJar(0x6a1b9a); jarHand.visible = false; g.add(jarHand);
const jarHand2 = pomadeJar(0x1565c0); jarHand2.visible = false; g.add(jarHand2);
function moneyBill(color = 0x66bb6a) {
  const b = box(0.42, 0.24, 0.015, color, 0, 0, 0, 0.85);
  const inner = box(0.34, 0.17, 0.018, 0xa5d6a7, 0, 0, 0, 0.85);
  const grp = new THREE.Group(); grp.add(b); grp.add(inner); grp.visible = false; g.add(grp); return grp;
}
const money1 = moneyBill(), money2 = moneyBill(0x43a047), moneyTono = moneyBill();
const broom = new THREE.Group(); broom.visible = false; g.add(broom);
{
  const stick = cyl(0.035, 0.035, 1.55, 0x8d6e63, 0, 0.55, 0, 10); broom.add(stick);
  for (let i = 0; i < 9; i++) { const br = cone(0.055, 0.5, 0xd9b36a, -0.2 + i * 0.05, -0.42, 0, 7); br.rotation.z = Math.PI + (-0.2 + i * 0.05) * 0.9; broom.add(br); }
  broom.add(box(0.5, 0.14, 0.16, 0xa0522d, 0, -0.18, 0, 0.8));
}
// kain cape pelanggan duduk
function cape(x, z, color) {
  const c = new THREE.Group(); c.position.set(x, 0.18, z);
  const pts = [];
  [[0.29,2.02],[0.38,1.88],[0.46,1.66],[0.52,1.42],[0.56,1.18],[0.57,1.04]].forEach(p=>pts.push(new THREE.Vector2(p[0],p[1])));
  const drape = new THREE.Mesh(new THREE.LatheGeometry(pts, 26),
    new THREE.MeshStandardMaterial({ color, roughness: 0.88, side: THREE.DoubleSide }));
  drape.scale.z = 0.72; drape.castShadow = true; drape.receiveShadow = true; c.add(drape);
  // lipatan kain vertikal halus
  for (let i = 0; i < 7; i++) {
    const a = -0.9 + i * 0.3;
    const fold = cap3(0.03, 0.72, color, Math.sin(a) * 0.55, 1.42, Math.cos(a) * 0.42);
    fold.rotation.z = Math.sin(a) * 0.32; fold.rotation.x = -Math.cos(a) * 0.18; c.add(fold);
  }
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 10, 24), M(0xf5f5f5, 0.8));
  collar.position.set(0, 2.04, 0.02); collar.rotation.x = Math.PI / 2; collar.castShadow = true; c.add(collar);
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.04, 8, 28), M(0xffffff, 0.85));
  hem.position.y = 1.03; hem.rotation.x = Math.PI / 2; hem.scale.set(0.74, 0.54, 1); c.add(hem);
  g.add(c); return c;
}
const capeTono = cape(-5.63, -3.57, 0x546e7a);
const capeBayu = cape(4.37, -3.57, 0x37474f);
const capeWash = cape(7.6, -1.72, 0x37474f); capeWash.visible = false;
const foamHead = new THREE.Group(); foamHead.visible = false; g.add(foamHead);
for (let i = 0; i < 20; i++) { const a = rnd() * Math.PI * 2, rr = rnd() * 0.3; const b = sph(0.07 + rnd() * 0.07, 0xffffff, Math.cos(a) * rr, 0.16 + rnd() * 0.2 - rr * 0.35, Math.sin(a) * rr - 0.16); b.material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 }); foamHead.add(b); }

// ---------- koreografi per kalimat ----------
// 0-3 judul/hook · 3-7.5 Tono ramai Rp20.000 · 7.5-12 Bayu buka CUKUR GRATIS
// 12-18 Tono tertawa · 18-21.5 hari pertama lima · 21.5-26 antre ramai
// 26-30.5 mengintip, pelanggan pergi tanpa bayar · 30.5-34 Tono bertanya
// 34-42 buku catatan Loss Leader · 42-48 pomade 12 pembeli · 48-53 untung+cuci
// 53-57 Tono andalkan Rp20.000 · 57-62 sebulan, pelanggan pindah · 62-68 penutup
const bayuPath = pathFn([[0, 5.55, -3.45], [6.2, 5.55, -3.45], [11, 4.65, 1.95], [11.4, 4.65, 1.95],
  [16, 5.55, -3.45], [28.5, 5.55, -3.45], [31, 5.0, -0.5], [34.5, 2.0, 1.9], [39.5, 2.0, 1.9],
  [44.8, 5.0, -3.3], [48, 5.0, -3.3], [49.8, 6.55, -1.35], [53.2, 6.55, -1.35],
  [54.6, 5.55, -3.45], [59.5, 5.55, -3.45], [64, 8.0, 1.6], [68, 8.0, 1.6]]);
const bayuMotion = actorMotion(bayuPath, [[0, -1.45], [6.2, -1.45], [11, 0.3], [11.4, 0.55],
  [16, -1.45], [29, -1.45], [31, -0.2], [34.5, -0.55], [37, -0.35], [38.5, 0.55], [40, -0.3], [42, -0.3],
  [44.8, 0.9], [47.6, 0.9], [49.2, 1.35], [53.2, 1.35], [54.6, -1.45], [59.5, -1.45], [64, -0.15], [68, -0.1]]);
const tonoPath = pathFn([[0, -4.45, -3.45], [6.6, -4.45, -3.45], [11.5, -2.0, 1.5], [17, -2.0, 1.5],
  [21.5, -4.45, -3.45], [25.5, -4.45, -3.45], [28.5, -3.4, -0.2], [30.2, -3.4, -0.2],
  [34, 0.4, 1.9], [42, 0.4, 1.9], [45, -2.0, 1.5], [49, -2.0, 1.5],
  [53.5, -4.9, -2.2], [55.4, -4.9, -2.2], [57, -4.6, -0.6], [58.7, -4.6, -0.6],
  [61.5, -3.2, 1.6], [68, -3.2, 1.6]]);
const tonoMotion = actorMotion(tonoPath, [[0, -1.45], [6.6, -1.45], [11.5, 1.1], [17, 1.0],
  [21.5, -1.45], [25.5, -1.45], [28.5, 1.35], [30.2, 1.2], [34, 0.85], [42, 0.85],
  [45, 1.3], [50, 1.25], [53.5, 0.25], [55.6, 0.25], [56.8, 0.15], [58.5, 0.3], [61, 0.65], [68, 0.55]]);
const custMotion = [
  // 0 Raka: duduk Tono, bayar, pergi; sebulan kemudian pindah antre Bayu (baris belakang)
  actorMotion(pathFn([[0, -5.63, -3.6], [6.4, -5.63, -3.6], [8.2, -5.6, -2.1], [12.7, -8.6, 1.2],
    [52.5, -8.6, 1.2], [63.5, 2.7, 5.3], [68, 2.7, 5.3]]),
    [[0, 0], [6.6, 0], [7.6, -0.6], [11.5, -1.2], [63, 2.9], [68, 2.9]]),
  // 1 Joko: duduk Bayu, pergi tanpa bayar, antre lagi penutup
  actorMotion(pathFn([[0, 4.37, -3.6], [20.5, 4.37, -3.6], [22.2, 3.6, -1.8], [25.5, 3.6, -1.8], [29.7, 8.2, 0.4], [56.5, 8.2, 0.4],
    [56.6, 8.8, 3.4], [57, 8.8, 3.4], [60, 6.9, 5.3], [68, 6.9, 5.3]]),
    [[0, 0], [20.5, 0], [24, 1.25], [60, 2.9], [68, 2.9]]),
  // 2 Udin: antre depan -> duduk Bayu -> pergi tanpa bayar
  actorMotion(pathFn([[0, 10.2, 1.8], [17, 10.2, 1.8], [19.6, 6.9, 2.5], [19.6, 6.9, 2.5],
    [25.2, 4.37, -3.6], [30, 4.37, -3.6], [34.2, 7.8, 0.2], [53.5, 7.8, 0.2],
    [53.6, 4.37, -3.6], [54, 4.37, -3.6], [68, 4.37, -3.6]]),
    [[0, -1.2], [20, 2.85], [20.6, 2.85], [25, 0], [29, 0], [32.5, 1.25], [54, 0], [68, 0]]),
  // 3 antre -> (cut) browsing dalam toko -> cuci rambut -> antre penutup
  actorMotion(pathFn([[0, 9.8, 6.9], [17.5, 9.8, 6.9], [20.5, 6.9, 5.3], [26, 6.9, 5.3],
    [29, 9.6, 5.6], [41.5, 9.6, 5.6], [41.6, 8.0, -4.6], [42, 8.0, -4.6], [44, 8.0, -4.6],
    [47.5, 7.6, -1.72], [53, 7.6, -1.72], [58, 6.9, 3.9], [68, 6.9, 3.9]]),
    [[0, -1.2], [20.5, 2.9], [26, 2.9], [29, 1.2], [42, -0.6], [47.5, 0], [53, 0], [57.5, 2.9], [68, 2.9]]),
  // 4 pembeli pomade 1: antre kolom kiri -> (cut) dalam toko -> counter -> keluar
  actorMotion(pathFn([[0, 8.8, 3.4], [19, 8.8, 3.4], [22, 5.5, 2.6], [26, 5.5, 2.6],
    [30, 8.6, 5.4], [41.5, 8.6, 5.4], [41.6, 6.6, -3.2], [42, 6.6, -3.2], [44.8, 6.2, -3.35],
    [46.2, 6.2, -3.35], [47.8, 6.2, -1.4], [50.5, 8.6, 0.8], [68, 8.6, 0.8]]),
    [[0, -1.2], [21, 2.9], [26, 2.9], [30, 1.3], [42, -0.9], [44.8, -1.2], [46.2, -1.2], [49.2, 1.25]]),
  // 5 pembeli pomade 2
  actorMotion(pathFn([[0, 8.2, 5.2], [18.5, 8.2, 5.2], [21.5, 5.5, 3.95], [26, 5.5, 3.95],
    [30, 8.2, 7.0], [41.5, 8.2, 7.0], [41.6, 7.0, -1.6], [42, 7.0, -1.6], [47.4, 7.0, -1.6], [48.8, 6.2, -3.35],
    [49.4, 6.2, -3.35], [50.8, 7.0, -3.35], [52.2, 8.2, -3.3], [54.9, 8.6, 0.2], [68, 8.6, 0.2]]),
    [[0, -1.2], [21.5, 2.9], [26, 2.9], [30, 1.3], [42, -0.9], [46.4, -1.2], [47.8, -1.2], [50.8, 1.25]]),
  // 6 antre -> pergi -> sebulan kemudian pindah dari sisi Tono ke antre Bayu
  actorMotion(pathFn([[0, 9.8, 4.4], [19, 9.8, 4.4], [22, 6.9, 3.9], [26, 6.9, 3.9],
    [30, 10.4, 4.6], [53.5, 10.4, 4.6], [53.6, -6.8, 0.6], [53.8, -6.8, 0.6], [64.5, 6.9, 2.5], [68, 6.9, 2.5]]),
    [[0, -1.2], [22, 2.9], [26, 2.9], [29.5, 1.3], [63.5, 2.9], [68, 2.9]]),
  // 7 duduk Tono tengah cerita -> pergi -> pindah antre Bayu
  actorMotion(pathFn([[0, -7.6, -0.6], [17.5, -7.6, -0.6], [21, -5.63, -3.6], [26, -5.63, -3.6],
    [30.5, -8.6, 0.8], [53.5, -8.6, 0.8], [53.6, -7.2, 3.2], [53.8, -7.2, 3.2], [63.5, 4.1, 5.3], [68, 4.1, 5.3]]),
    [[0, 1.2], [21, 0], [26, 0], [29.5, -1.25], [63, 2.9], [68, 2.9]]),
  // 8,9 tidak tampil (stok antre cadangan)
  actorMotion(pathFn([[0, 12, 6], [68, 12, 6]]), [[0, -1.2]]),
  actorMotion(pathFn([[0, -12, 6], [68, -12, 6]]), [[0, 1.2]]),
];
const talkMouth = (t, a, b) => (t >= a && t <= b) ? 0.35 + 0.3 * Math.abs(Math.sin(t * 7.3)) : 0;

function bayuPose(t) {
  const m = bayuMotion(t); let armL = ARM.down(-1), armR = ARM.down(1), armW = 0;
  let head = { pitch: 0.08, yaw: 0, roll: 0 }, mouthK = 0, smileK = 1.05, torsoPitch = 0;
  const cutting = (t < 6.2) || (t >= 16 && t < 28.5) || (t >= 54.6 && t < 59.5);
  if (cutting) { armL = ARM.cut(-1, t); armR = ARM.cut(1, t); armW = t < 6.2 ? 1 : seg(t, 16, 16.5); if (t >= 54.6) armW = seg(t, 54.6, 55.1); head = { pitch: 0.34, yaw: -0.25, roll: 0.05 }; torsoPitch = 0.1; }
  if (t >= 10.2 && t < 12.2) { armL = ARM.unveil(-1, t); armR = ARM.unveil(1, t); armW = seg(t, 10.2, 10.7) * (1 - seg(t, 11.6, 12.2)); head = { pitch: -0.05, yaw: 0.3 }; smileK = 1.3; }
  if (t >= 31 && t < 34.5) { armL = ARM.talk(-1, t); armR = ARM.talk(1, t); armW = seg(t, 33.8, 34.3); head = { pitch: 0.05, yaw: -0.2 }; }
  if (t >= 34.5 && t < 36) { armL = ARM.book(-1); armR = ARM.book(1); armW = seg(t, 34.5, 35); head = { pitch: 0.42, yaw: 0 }; }
  if (t >= 36 && t < 42) {
    armL = ARM.book(-1);
    armR = (t >= 37.2 && t < 38.6) ? ARM.point(1, t) : (t >= 39.4 && t < 40.8) ? ARM.point(1, t) : ARM.talk(1, t);
    armW = 1; mouthK = talkMouth(t, 35.8, 42); head = { pitch: 0.08, yaw: (t >= 37.2 && t < 38.6) ? 0.55 : -0.25 };
  }
  if (t >= 44.8 && t < 48) { armL = ARM.down(-1); armR = ARM.receive(1); armW = seg(t, 44.8, 45.3); head = { pitch: 0.18, yaw: 0.25 }; smileK = 1.25; }
  if (t >= 49.8 && t < 53.2) { armL = ARM.wash(-1, t); armR = ARM.wash(1, t); armW = seg(t, 49.8, 50.3) * (1 - seg(t, 52.7, 53.2)); head = { pitch: 0.4, yaw: 0.15 }; torsoPitch = 0.14; }
  if (t >= 64) { armL = ARM.thumbs(-1); armR = t < 66 ? ARM.thumbs(1) : ARM.wave(1, t); armW = seg(t, 64, 64.5); smileK = 1.4; head = { pitch: -0.03, yaw: -0.1 }; }
  clipperBayu.visible = cutting && armW > 0.4;
  return { ...m, armL, armR, armW, head, mouthK, smileK, torsoPitch, gaze: { x: head.yaw * 0.8, y: -head.pitch * 0.5 } };
}
function tonoPose(t) {
  const m = tonoMotion(t); let armL = ARM.down(-1), armR = ARM.down(1), armW = 0;
  let head = { pitch: 0.08, yaw: 0, roll: 0 }, mouthK = 0, smileK = 1.0, laughK = 0, torsoPitch = 0, browY = 0, browTilt = 0;
  if (t < 6.6 || (t >= 21.5 && t < 25.5)) { armL = ARM.cut(-1, t + 2); armR = ARM.cut(1, t + 2); armW = t < 6.6 ? 1 : seg(t, 21.5, 22); head = { pitch: 0.34, yaw: -0.25 }; torsoPitch = 0.1; }
  if (t >= 6.6 && t < 7.5) { armR = ARM.receive(1); armL = ARM.down(-1); armW = 1; head = { pitch: 0.15, yaw: -0.2 }; smileK = 1.2; }
  if (t >= 10.8 && t < 12) { armL = ARM.down(-1); armR = ARM.peek(1); armW = seg(t, 10.8, 11.3); head = { pitch: -0.08, yaw: 0.35 }; browY = 0.035; }
  if (t >= 12 && t < 18) {
    laughK = seg(t, 12, 12.5) * (1 - seg(t, 16.8, 18));
    armL = t < 13.5 ? ARM.laugh(-1) : ARM.down(-1);
    armR = t < 13.5 ? ARM.laugh(1) : ARM.point(1, t);
    armW = 1; mouthK = talkMouth(t, 13.5, 18); head = { pitch: -0.05, yaw: 0.3 }; smileK = 1.35;
  }
  if (t >= 27.8 && t < 30.5) { armR = ARM.peek(1); armL = ARM.down(-1); armW = seg(t, 27.8, 28.3); head = { pitch: 0.12, yaw: 0.45, roll: 0.14 }; torsoPitch = 0.12; browY = 0.04; }
  if (t >= 30.5 && t < 34.5) { armL = ARM.ask(-1, t); armR = ARM.ask(1, t); armW = seg(t, 33.6, 34.1); mouthK = talkMouth(t, 30.5, 34.5); head = { pitch: 0.05, yaw: 0.25, roll: 0.08 }; browY = 0.035; }
  if (t >= 34.5 && t < 42) { armL = ARM.down(-1); armR = ARM.scratch(1); armW = (t >= 38.8 && t < 40.4) ? seg(t, 38.8, 39.3) * (1 - seg(t, 39.9, 40.4)) : 0.25; head = { pitch: 0.3, yaw: 0.3 }; browY = 0.03; }
  if (t >= 42 && t < 53) { armR = ARM.scratch(1); armL = ARM.down(-1); armW = pulse(t, 44, 47) * 0.9; head = { pitch: 0.1, yaw: 0.4, roll: 0.1 }; browY = 0.04; browTilt = 0.25; }
  if (t >= 53.5 && t < 55.6) { armL = ARM.count(-1, t); armR = ARM.count(1, t); armW = seg(t, 53.5, 54); head = { pitch: 0.45, yaw: 0 }; }
  if (t >= 57 && t < 58.7) { armL = ARM.sweep(-1, t); armR = ARM.sweep(1, t); armW = 1; head = { pitch: 0.4, yaw: 0.1 }; torsoPitch = 0.18; }
  if (t >= 58.5 && t < 62) { armR = ARM.scratch(1); armL = ARM.down(-1); armW = seg(t, 60, 60.6); head = { pitch: 0.05, yaw: 0.5, roll: 0.12 }; browY = 0.05; mouthK = pulse(t, 60.2, 61.4) * 0.7; }
  if (t >= 62) { armW = 0; head = { pitch: 0.12 + Math.sin(t * 1.8) * 0.07, yaw: 0.45 }; smileK = 0.85; }
  clipperTono.visible = (t < 6.6 || (t >= 21.5 && t < 25.5)) && armW > 0.4;
  return { ...m, armL, armR, armW, head, mouthK, smileK, laughK, torsoPitch, browY, browTilt, gaze: { x: head.yaw * 0.8, y: -head.pitch * 0.5 } };
}
function custPose(i, t) {
  const m = custMotion[i](t);
  let sitK = 0, armW = 0, armL = ARM.down(-1), armR = ARM.down(1);
  let head = { pitch: 0.05, yaw: Math.sin(t * 0.5 + i * 2) * 0.12 }, smileK = 1.05, mouthK = 0;
  const seated = (a, b) => seg(t, a, a + 0.01) * (1 - seg(t, b, b + 0.7));
  if (i === 0) { sitK = seated(0, 6.6); if (t >= 6.6 && t < 7.6) { armR = ARM.pay(1); armW = 1; } }
  if (i === 1) { sitK = seated(0, 20.5); if (t >= 20.5 && t < 22) { armR = ARM.wave(1, t); armW = 0.7; smileK = 1.3; } }
  if (i === 2) { sitK = (t >= 25.2 && t < 30) ? seg(t, 25.2, 25.8) * (1 - seg(t, 30, 30.7)) : (t >= 54 ? seg(t, 54, 54.6) : 0); if (t >= 30 && t < 31) { armR = ARM.wave(1, t); armW = 0.7; smileK = 1.3; } }
  if (i === 3) { sitK = (t >= 47.5 && t < 53) ? seg(t, 47.5, 48.1) * (1 - seg(t, 52.6, 53.2)) : 0; if (sitK > 0.5) head = { pitch: -0.48, yaw: 0 }; }
  if (i === 4) {
    if (t >= 42 && t < 44.8) { armR = ARM.holdJar(1); armW = seg(t, 42, 42.5); head = { pitch: 0.3, yaw: 0.2 }; }
    if (t >= 44.8 && t < 49.2) { armR = t < 46.2 ? ARM.pay(1) : ARM.holdJar(1); armW = 1; smileK = 1.3; }
  }
  if (i === 5) {
    if (t >= 42 && t < 48.8) { armR = ARM.holdJar(1); armW = seg(t, 42, 42.5); head = { pitch: 0.3, yaw: 0.2 }; }
    if (t >= 48.8 && t < 54.9) { armR = t < 49.4 ? ARM.pay(1) : ARM.holdJar(1); armW = 1; smileK = 1.3; }
  }
  if (i === 7) { sitK = (t >= 21 && t < 26) ? seg(t, 21, 21.6) * (1 - seg(t, 26, 26.7)) : 0; }
  // antre: sesekali lihat HP / ngobrol tetangga (kepala + tangan kecil)
  const queueing = (t >= 20 && t < 27 && i >= 2 && i <= 7) || (t >= 62 && (i === 0 || i === 1 || i === 3 || i === 6 || i === 7));
  if (queueing && sitK < 0.1 && m.speed < 0.15) {
    head = { pitch: 0.22 + Math.sin(t * 0.8 + i) * 0.08, yaw: Math.sin(t * 0.55 + i * 1.7) * 0.3 };
    if (i % 2 === 0) { armL = ARM.holdJar(-1); armR = ARM.holdJar(1); armW = 0.75; }
  }
  return { ...m, sitK, armL, armR, armW, head, smileK, mouthK, gaze: { x: head.yaw * 0.7, y: -head.pitch * 0.4 } };
}
const custVisible = [
  t => t < 13 || t >= 52.5,
  t => t < 30.1 || t >= 57,
  t => (t >= 17 && t < 34.5) || t >= 54,
  t => (t >= 17.5 && t < 29.5) || t >= 42,
  t => (t >= 18 && t < 33.5) || (t >= 42 && t < 51),
  t => (t >= 18.5 && t < 33.5) || (t >= 42 && t < 55),
  t => (t >= 19 && t < 30) || t >= 54,
  t => (t >= 17.5 && t < 31) || t >= 54,
  t => false,
  t => false,
];

// ---------- kamera per adegan (cut antar kalimat, dolly/pan hidup di dalam) ----------
const SHOTS = [
  [0, 3, [0, 5.2, 34], [0.8, 5.0, 32], [0, 3.4, -2], [0, 3.3, -2]],
  [3, 7.5, [0.6, 3.0, 7.5], [-0.2, 2.9, 6.8], [-5.4, 1.7, -3.5], [-5.5, 1.65, -3.55]],
  [7.5, 12, [0.2, 3.0, 9.5], [1.0, 2.9, 8.6], [5.4, 2.0, 0.6], [5.5, 1.95, 0.8]],
  [12, 13.5, [-5.8, 2.6, 6.4], [-5.2, 2.55, 5.6], [-2.0, 1.95, 1.5], [-2.0, 1.9, 1.5]],
  [13.5, 18, [3.6, 3.0, 10.0], [2.8, 2.9, 9.0], [-1.6, 1.9, 0.9], [-1.7, 1.85, 0.8]],
  [18, 21.5, [-0.8, 3.0, 10.5], [0.2, 2.9, 9.5], [5.6, 1.85, -0.4], [5.5, 1.8, -0.8]],
  [21.5, 26, [11.0, 3.1, 8.5], [10.2, 3.0, 7.6], [5.4, 1.85, -1.2], [5.3, 1.8, -1.5]],
  [26, 30.5, [-7.6, 3.0, 7.6], [-6.9, 2.9, 6.9], [-2.2, 1.85, -1.2], [-2.0, 1.8, -1.4]],
  [30.5, 34, [0.8, 2.65, 8.6], [1.1, 2.6, 7.9], [1.2, 1.9, 1.9], [1.25, 1.85, 1.9]],
  [34, 35.8, [0.2, 2.55, 7.2], [0.5, 2.5, 6.6], [1.55, 1.8, 1.9], [1.57, 1.78, 1.9]],
  [35.8, 42, [8.6, 3.0, 9.2], [7.8, 2.9, 8.4], [1.4, 1.95, 1.2], [1.45, 1.9, 1.0]],
  [42, 48, [10.6, 3.2, 4.6], [10.0, 3.1, 4.0], [5.9, 1.9, -3.7], [5.95, 1.85, -3.75]],
  [48, 53, [10.8, 3.0, 4.8], [10.4, 2.9, 4.3], [7.0, 1.5, -1.9], [7.05, 1.45, -1.95]],
  [53, 57, [-1.4, 2.9, 8.6], [-2.0, 2.8, 7.9], [-4.6, 1.85, -1.2], [-4.7, 1.8, -1.0]],
  [57, 62, [-1.2, 5.0, 32], [-0.2, 4.8, 30], [0.4, 3.3, -1.2], [0.6, 3.25, -1.2]],
  [62, 65, [8.0, 2.7, 8.8], [8.0, 2.65, 8.0], [8.0, 1.9, 1.5], [8.0, 1.85, 1.6]],
  [65, 68.01, [0, 5.2, 34], [-0.7, 5.0, 32], [0, 3.4, -2], [0, 3.35, -2]],
];
function cameraAt(t) {
  let sh = SHOTS[SHOTS.length - 1];
  for (const s of SHOTS) if (t >= s[0] && t < s[1]) { sh = s; break; }
  const u = smoother((t - sh[0]) / (sh[1] - sh[0]));
  const pos = sh[2].map((v, i) => lerp(v, sh[3][i], u));
  const look = sh[4].map((v, i) => lerp(v, sh[5][i], u));
  camera.position.set(
    pos[0] + Math.sin(t * 0.83) * 0.045 + Math.sin(t * 2.17) * 0.014,
    pos[1] + Math.sin(t * 1.13) * 0.035,
    pos[2] + Math.cos(t * 0.71) * 0.04);
  camera.lookAt(look[0] + Math.sin(t * 0.9) * 0.03, look[1] + Math.sin(t * 1.31) * 0.02, look[2]);
}
window.TOTAL = TOTAL;
window.STARTS = [0, 3, 7.5, 12, 13.5, 18, 21.5, 26, 30.5, 34, 35.8, 42, 48, 53, 57, 62, 65];
window.__dbg = {};
const _v = new THREE.Vector3();
function handWorld(a, side) { return (side > 0 ? a.u.armR : a.u.armL).handAnchor.getWorldPosition(new THREE.Vector3()); }

const KOSONGAN = _q.get('kosongan') === '1';
window.renderFrame = function (t) {
  if (KOSONGAN) {
    bayu.root.visible = tono.root.visible = false;
    cust.forEach(a => { a.root.visible = false; a.blob.visible = false; });
    [capeTono, capeBayu, capeWash, foam, foamHead, notebook, jarHand, jarHand2, money1, money2, moneyTono, broom, clipperBayu, clipperTono].forEach(o => o.visible = false);
    camera.position.set(0, 3.4, 39); camera.lookAt(0, 4.6, -2);
    renderer.render(scene, camera); return;
  }
  t = clamp(t, 0, TOTAL - 0.001);
  bayu.root.visible = true; tono.root.visible = true;
  applyPose(bayu, t, bayuPose(t));
  applyPose(tono, t, tonoPose(t));
  cust.forEach((a, i) => { a.root.visible = custVisible[i](t); if (a.root.visible) applyPose(a, t, custPose(i, t)); else a.blob.visible = false; });
  scene.updateMatrixWorld(true);

  // papan gratis dibuka Bayu (tutup meluncur jatuh 9.2-10.2)
  const unveilK = seg(t, 10.6, 11.4);
  gratisCover.visible = unveilK < 1;
  gratisCover.position.set(0, 2.15 - unveilK * 1.95, 0.06 + unveilK * 0.4);
  gratisCover.rotation.x = unveilK * 1.25;
  // cape pelanggan duduk
  capeTono.visible = t < 6.6 || (t >= 21 && t < 26);
  capeBayu.visible = t < 20.5 || (t >= 25.2 && t < 30) || t >= 54.6;
  capeWash.visible = t >= 47.5 && t < 53;
  foam.visible = t >= 50 && t < 53.2;
  foamHead.visible = foam.visible;
  if (foamHead.visible) foamHead.position.set(7.6, 2.52 + Math.sin(t * 8.2) * 0.02, -2.08); foamHead.scale.setScalar(0.9);
  if (foam.visible) { const s = 0.85 + Math.sin(t * 6) * 0.1; foam.scale.set(s, 0.9 + Math.sin(t * 8.2) * 0.14, s); }
  // buku catatan nempel tangan Bayu
  notebook.visible = t >= 34.5 && t < 42.4; notebook.scale.setScalar(1.4);
  if (notebook.visible) {
    const hl = handWorld(bayu, -1), hr = handWorld(bayu, 1);
    const mid = t < 36 ? hl.clone().add(hr).multiplyScalar(0.5) : hl.clone().add(new THREE.Vector3(0.16, 0.1, 0.14));
    notebook.position.copy(mid).add(new THREE.Vector3(Math.sin(bayuPose(t).yaw) * 0.14, 0.16, Math.cos(bayuPose(t).yaw) * 0.14));
    notebook.rotation.set(-0.32, bayuPose(t).yaw, 0.04);
  }
  // pomade di tangan pembeli + uang bayar
  jarHand.visible = t >= 42 && t < 49.2;
  if (jarHand.visible) jarHand.position.copy(handWorld(cust[4], 1)).add(new THREE.Vector3(0, 0.1, 0.05));
  jarHand2.visible = t >= 42 && t < 54.9;
  if (jarHand2.visible) jarHand2.position.copy(handWorld(cust[5], 1)).add(new THREE.Vector3(0, 0.1, 0.05));
  money1.visible = t >= 6.7 && t < 7.45;
  if (money1.visible) { money1.position.copy(handWorld(cust[0], 1)).add(new THREE.Vector3(0, 0.12, 0.06)); money1.rotation.set(-0.4, 0.4, 0.1); }
  money2.visible = (t >= 45.2 && t < 46.4) || (t >= 48.9 && t < 49.4);
  if (money2.visible) {
    const holder = t < 46.4 ? cust[4] : cust[5];
    money2.position.copy(handWorld(holder, 1)).add(new THREE.Vector3(-0.14, 0.2, 0.08));
    money2.rotation.set(-0.4, -0.3, 0.08);
  }
  moneyTono.visible = t >= 53.9 && t < 55.7;
  if (moneyTono.visible) { moneyTono.position.copy(handWorld(tono, -1)).add(new THREE.Vector3(0, 0.13, 0.07)); moneyTono.rotation.set(-0.5, 0.2, 0.12); }
  broom.visible = t >= 57 && t < 58.7;
  if (broom.visible) {
    const mid = handWorld(tono, -1).add(handWorld(tono, 1)).multiplyScalar(0.5);
    broom.position.copy(mid).add(new THREE.Vector3(Math.sin(t * 2.6) * 0.24, -0.55, 0.42));
    broom.rotation.set(0.5, 0.15, Math.sin(t * 2.6) * 0.22);
  }
  // rak pomade: jar berkurang dibeli + label berdenyut halus saat hitungan
  pomadeJars.forEach((jar, i) => { jar.visible = !(i >= 9 && t >= 42) && !(i >= 10 && t >= 42); });
  const labelPulse = (t >= 42 && t < 48) ? 1 + Math.sin(t * 5) * 0.025 : 1;
  pomadeLabel.scale.set(labelPulse, labelPulse, 1);
  // uang untung menumpuk 48-53
  const moneyK = seg(t, 48.2, 52.6);
  moneyStack.children.forEach((b, i) => { b.visible = moneyK * 7 > i; });
  coinPile.children.forEach((c, i) => { c.visible = moneyK * 14 > i; });
  // kalender berbalik + daun gugur sebulan kemudian
  calPages.forEach((pivot, i) => {
    const k = seg(t, 57.4 + i * 0.75, 58.1 + i * 0.75);
    pivot.rotation.x = -k * 2.85;
    pivot.visible = k < 1 || i === calPages.length - 1;
  });
  calendar.visible = t >= 56.5 && t < 63;
  leaves.forEach(lf => {
    lf.visible = t >= 57 && t < 63.5;
    if (!lf.visible) return;
    const u = lf.userData, fall = ((t - 57) * u.sp * 0.32 + u.ph * 0.13) % 1;
    lf.position.set(u.x * 1.7 + Math.sin(t * 1.6 + u.ph) * 0.45, 6.8 - fall * 6.5, u.z * 1.5 + 1.2);
    lf.rotation.set(t * 1.9 + u.ph, u.ph, t * 1.4);
  });
  // potongan rambut jatuh dari kepala pelanggan yang dicukur
  const cuttingBayu = (t < 6.2) || (t >= 16 && t < 20.5) || (t >= 25.2 && t < 28.5) || (t >= 54.6 && t < 59.5);
  const cuttingTono = t < 6.6 || (t >= 21.5 && t < 25.5);
  clippings.forEach((cp, i) => {
    const atBayu = i % 2 === 0;
    cp.visible = atBayu ? cuttingBayu : cuttingTono;
    if (!cp.visible) return;
    const cx = atBayu ? 4.37 : -5.63, u = cp.userData;
    const fall = (t * 0.55 + u.ph) % 1;
    cp.position.set(cx + u.dx, 2.25 - fall * 1.05, -3.52 + u.dz); cp.scale.setScalar(1.5);
    cp.rotation.set(u.rot + t * 2.2, u.rot, t * 1.7);
    cp.material = M(0x33241a, 0.9);
  });
  // lingkungan hidup
  poleTexList.forEach(tx => { tx.offset.y = -t * 0.32; });
  clouds.forEach((c, i) => { c.position.x = c.userData.x0 + ((t * 0.22 + i * 3.7) % 9) - 4.5; });
  trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 0.9 + i * 1.4) * 0.012; });

  cameraAt(t);
  window.__dbg = { t: +t.toFixed(2), calls: renderer.info.render.calls, tris: renderer.info.render.triangles };
  renderer.render(scene, camera);
  return window.__dbg;
};

window.__audit = function () {
  const actors = [
    ['bayu', bayuMotion, () => true], ['tono', tonoMotion, () => true],
    ...custMotion.map((m, i) => ['cust' + i, m, custVisible[i]]),
  ];
  const maxSpeed = {}, close = [];
  for (let t = 0; t <= TOTAL; t += 0.1) {
    const ps = actors.map(([n, m, vis]) => { const p = m(t); return { n, x: p.x, z: p.z, speed: p.speed, vis: vis(t) }; });
    ps.forEach(p => { if (p.vis) maxSpeed[p.n] = Math.max(maxSpeed[p.n] || 0, p.speed); });
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      if (!ps[i].vis || !ps[j].vis) continue;
      const d = Math.hypot(ps[i].x - ps[j].x, ps[i].z - ps[j].z);
      if (d < 1.02) close.push({ t: +t.toFixed(1), a: ps[i].n, b: ps[j].n, d: +d.toFixed(2) });
    }
  }
  Object.keys(maxSpeed).forEach(k => maxSpeed[k] = +maxSpeed[k].toFixed(2));
  const byPair = {};
  close.forEach(c => { const k = c.a + '-' + c.b; if (!byPair[k]) byPair[k] = { n: 0, min: 9, t0: c.t, t1: c.t };
    byPair[k].n++; byPair[k].min = Math.min(byPair[k].min, c.d); byPair[k].t1 = c.t; });
  return { maxSpeed, closeCount: close.length, byPair };
};
window.renderFrameData = function (t) {
  window.renderFrame(t);
  return renderer.domElement.toDataURL('image/jpeg', 0.92);
};
const floraReady = Promise.all([glbFromB64Tools('flora-mangga'), glbFromB64Tools('flora-beringin')]).then(([mangga, beringin]) => {
  [[mangga, 0, -2.2, 0.62], [beringin, -13.2, -0.6, 0.55], [mangga, 13.2, -0.6, 0.55]].forEach(([gt, x, z, sc], i) => {
    const tr = i === 2 ? gt.scene.clone(true) : gt.scene;
    tr.position.set(x, 0.18, z); tr.scale.setScalar(sc); tr.rotation.y = i * 1.7;
    tr.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    g.add(tr);
  });
}).catch(e => console.error('flora', e));
function glbFromB64Tools(name) {
  const bin = atob(TOOLS_B64[name]); const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return gltfLoader.parseAsync(bytes.buffer, '');
}
Promise.all([buildingsReady, floraReady]).then(() => { window.ready = true; });
