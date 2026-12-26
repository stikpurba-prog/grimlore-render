// Uji karakter tangan v3 — latar v2 apa adanya, tangan cara Claude per frasa, kamera CUT ke pembicara.
// Satu sistem kode untuk 4 tokoh uji (Firdan, Sinta, Mbah Saripah, Pian), hanya beda
// parameter. Deterministik: semua pose dari frame/30, tanpa jam dinding/acak, pose
// animasi dievaluasi ulang tiap frame lalu gerak tambahan diterapkan relatif.
// Preview mentah tanpa VO, bukan episode, belum cocok/belum lock.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const FPS = 30, DUR = 8, FRAMES = FPS * DUR;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap; // bayangan pekat (aturan 76)
renderer.shadowMap.autoUpdate = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdfe9f2); // latar polos satu warna, tanpa background
const camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 0.1, 1200);

// langit gradasi pagi cerah (pola sheet Episode 1)
const skyUniforms = {
  topColor: { value: new THREE.Color(0x4a90c8) },
  midColor: { value: new THREE.Color(0x9cc8e8) },
  horizonColor: { value: new THREE.Color(0xf2ecd8) },
  sunDir: { value: new THREE.Vector3(55, 80, -20).normalize() },
};
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 18),
  new THREE.ShaderMaterial({
    uniforms: skyUniforms, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 topColor, midColor, horizonColor, sunDir;
      varying vec3 vDir;
      void main(){ float h = clamp(vDir.y, -0.08, 1.0);
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.20, h));
        col = mix(col, topColor, smoothstep(0.16, 0.72, h));
        float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
        col += vec3(1.0, 0.72, 0.42) * (pow(s, 60.0) * 0.45 + pow(s, 6.0) * 0.15);
        gl_FragColor = vec4(col, 1.0); }`,
  }));
// skyDome tidak ditambahkan: tanpa background (v4 karakter saja)

const hemi = new THREE.HemisphereLight(0xbfe0f5, 0x5a7048, 0.78); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe9c4, 2.5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -28; sun.shadow.camera.right = 28;   // area 56 m (aturan 76)
sun.shadow.camera.top = 28; sun.shadow.camera.bottom = -28;
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.camera.near = 10; sun.shadow.camera.far = 320;
sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.03; sun.shadow.radius = 1;
sun.position.set(90 + 55, 80, -20); sun.target.position.set(90, 0, 2);
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight(0xd8e8ff, 0.35);
fill.position.set(55, 30, 47); fill.target.position.set(90, 1, 2);
scene.add(fill, fill.target);

// ---------- tekstur canvas deterministik (seed tetap) ----------
function canvasTex(draw, w = 512, h = 512, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const grassTex = canvasTex((g, w, h) => {
  g.fillStyle = '#5d8148'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) {
    const x = rnd() * w, y = rnd() * h, r = 14 + rnd() * 46;
    const gr = g.createRadialGradient(x, y, 1, x, y, r);
    const c = ['86,132,64', '68,114,52', '104,150,76', '78,124,58'][i % 4];
    gr.addColorStop(0, `rgba(${c},0.55)`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  for (let i = 0; i < 8000; i++) {
    g.fillStyle = ['#4c7a3c', '#689450', '#76a25c', '#567f46'][i % 4];
    g.fillRect(rnd() * w, rnd() * h, 2, 5 + rnd() * 6);
  }
}, 512, 512, 90, 40);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(560, 240),
  new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.position.set(135, -0.02, 0);
ground.receiveShadow = true; // ground rumput tidak ditambahkan (v4)

const asphaltTex = canvasTex((g, w, h) => {
  g.fillStyle = '#5c5f66'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * w, y = rnd() * h, r = 10 + rnd() * 42;
    const gr = g.createRadialGradient(x, y, 1, x, y, r);
    const c = ['104,108,116', '80,84,92', '116,118,122', '70,74,82'][i % 4];
    gr.addColorStop(0, `rgba(${c},0.5)`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(34,36,42,0.75)';
  for (let i = 0; i < 26; i++) {
    g.lineWidth = 1 + rnd() * 2; g.beginPath();
    let x = rnd() * w, y = rnd() * h; g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 90; y += (rnd() - 0.3) * 70; g.lineTo(x, y); }
    g.stroke();
  }
}, 512, 512, 2, 26);
function shadowAll(root) {
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
}
function road(x, z, w, len, rotY = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, len),
    new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 1 }));
  m.position.set(x, 0.02, z); m.rotation.y = rotY;
  m.receiveShadow = true; m.castShadow = true; scene.add(m); return m;
}
const GROUND_Y = 0.07; // permukaan paving taman baca
const pavingTex = canvasTex((g, w, h) => {
  g.fillStyle = '#6d5f47'; g.fillRect(0, 0, w, h); // nat tanah gelap
  const tones = ['#96835f', '#8a7757', '#a08a64', '#7f6f52', '#93805f', '#86755a'];
  let y = 0, row = 0;
  while (y < h) {
    const bh = 52 + rnd() * 46; // tinggi baris batu bervariasi
    let x = -rnd() * 70;
    while (x < w) {
      const bw = 74 + rnd() * 96; // lebar batu bervariasi, tidak kotak teratur
      g.fillStyle = tones[Math.floor(rnd() * tones.length)];
      const j = () => (rnd() - 0.5) * 7; // sudut batu tidak siku persis
      g.beginPath();
      g.moveTo(x + 4 + j(), y + 4 + j()); g.lineTo(x + bw - 4 + j(), y + 4 + j());
      g.lineTo(x + bw - 4 + j(), y + bh - 4 + j()); g.lineTo(x + 4 + j(), y + bh - 4 + j());
      g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,244,214,0.10)'; // kilau atas batu
      g.fillRect(x + 6, y + 5, bw - 12, 5);
      x += bw;
    }
    y += bh; row++;
  }
  for (let i = 0; i < 90; i++) { // noda tanah/lembab
    const x = rnd() * w, yy = rnd() * h, r = 12 + rnd() * 52;
    const gr = g.createRadialGradient(x, yy, 1, x, yy, r);
    const c = i % 3 ? '74,62,40' : '96,104,58';
    gr.addColorStop(0, `rgba(${c},0.34)`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, yy, r, 0, 7); g.fill();
  }
  for (let i = 0; i < 7000; i++) {
    g.fillStyle = ['rgba(58,48,30,0.30)', 'rgba(226,208,168,0.28)', 'rgba(90,110,60,0.30)'][i % 3];
    g.fillRect(rnd() * w, rnd() * h, 2, 2 + rnd() * 3);
  }
}, 512, 512, 7, 4);
function paving(x, z, w, d, color = 0xa89a7e) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d),
    new THREE.MeshStandardMaterial({ map: pavingTex, roughness: 1 }));
  m.position.set(x, 0.035, z); m.receiveShadow = true; m.castShadow = true;
  scene.add(m); return m;
}

// ---------- aset GLB yang sudah ada ----------
const loader = new GLTFLoader();
const R = '../../asset-ringan/', P = '../../asset-pohon/', T = '../../asset-ringan-v5/tokoh/';
async function loadBuilding(file, x, z, rotY, scale = 1) {
  const gltf = await loader.loadAsync(R + file);
  const o = gltf.scene; shadowAll(o);
  o.position.set(x, 0, z); o.rotation.y = rotY; o.scale.setScalar(scale);
  scene.add(o); return o;
}
const treeTpl = {};
async function loadTrees(spots) {
  for (const [file, x, z, s, r] of spots) {
    if (!treeTpl[file]) {
      const gltf = await loader.loadAsync(P + file);
      treeTpl[file] = gltf.scene; shadowAll(treeTpl[file]);
    }
    const o = treeTpl[file].clone(true);
    o.position.set(x, 0, z); o.rotation.y = r; o.scale.setScalar(s);
    scene.add(o);
  }
}
function fence(x1, z1, x2, z2, h = 1.05) {
  const g = new THREE.Group();
  const len = Math.hypot(x2 - x1, z2 - z1);
  const kayu = new THREE.MeshStandardMaterial({ color: 0x8a6b48, roughness: 0.9 });
  const n = Math.max(2, Math.round(len / 1.4));
  for (let i = 0; i <= n; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.09), kayu);
    post.position.set(x1 + (x2 - x1) * i / n, h / 2, z1 + (z2 - z1) * i / n);
    g.add(post);
  }
  for (const yy of [h * 0.82, h * 0.42]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.05), kayu);
    rail.position.set((x1 + x2) / 2, yy, (z1 + z2) / 2);
    rail.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    g.add(rail);
  }
  const pickets = Math.round(len / 0.28);
  for (let i = 0; i <= pickets; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.045, h * 0.9, 0.03), kayu);
    p.position.set(x1 + (x2 - x1) * i / pickets, h * 0.45, z1 + (z2 - z1) * i / pickets);
    p.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    g.add(p);
  }
  shadowAll(g); scene.add(g); return g;
}
// papan pinjaman taman baca (sama dengan sheet Episode 1)
const papanTex = canvasTex((g, w, h) => {
  g.fillStyle = '#f7f3e6'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1e5c46'; g.fillRect(0, 0, w, 118);
  g.fillStyle = '#ffffff'; g.textAlign = 'center';
  g.font = 'bold 54px sans-serif'; g.fillText('TAMAN BACA GODUGU', w / 2, 58);
  g.font = 'bold 38px sans-serif'; g.fillStyle = '#ffe9b0';
  g.fillText('Papan Pinjaman Buku · Petugas: Sinta', w / 2, 102);
  g.textAlign = 'left'; g.fillStyle = '#243028'; g.font = 'bold 36px sans-serif';
  g.fillText('Nama', 36, 168); g.fillText('Buku', 330, 168); g.fillText('Catatan', 700, 168);
  g.strokeStyle = '#8aa294'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(24, 186); g.lineTo(w - 24, 186); g.stroke();
  g.font = '37px sans-serif';
  for (let i = 0; i < 8; i++) {
    const y = 238 + i * 52;
    if (i % 2 === 0) { g.fillStyle = 'rgba(30,92,70,0.08)'; g.fillRect(20, y - 38, w - 40, 50); }
    g.fillStyle = '#243028';
    g.fillText('Firdan', 36, y); g.fillText('Si Kancil', 330, y);
    g.strokeStyle = 'rgba(70,90,110,0.55)'; g.lineWidth = 3; g.beginPath();
    let x = 706; g.moveTo(x, y - 8);
    for (let k = 0; k < 9; k++) { x += 22; g.quadraticCurveTo(x - 11, y - 22 + (k % 3) * 9, x, y - 8); }
    g.stroke();
  }
  g.fillStyle = '#1e5c46'; g.font = 'bold 34px sans-serif';
  g.fillText('… 14 kali', 36, 238 + 8 * 52);
}, 1024, 720);
function papanPinjaman(x, z, rotY) {
  const g = new THREE.Group();
  const kayu = new THREE.MeshStandardMaterial({ color: 0x6e5236, roughness: 0.9 });
  for (const dx of [-1.05, 1.05]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.5, 0.11), kayu);
    post.position.set(dx, 1.25, -0.06); g.add(post);
  }
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.62, 1.92, 0.07),
    new THREE.MeshStandardMaterial({ color: 0x1e5c46, roughness: 0.7 }));
  frame.position.y = 1.78; g.add(frame);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.46, 1.76),
    new THREE.MeshStandardMaterial({ map: papanTex, roughness: 0.85 }));
  board.position.set(0, 1.78, 0.045); g.add(board);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.07, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x9a4a34, roughness: 0.85 }));
  roof.position.set(0, 2.82, 0.08); roof.rotation.x = 0.18; g.add(roof);
  shadowAll(g); board.castShadow = false;
  g.position.set(x, 0, z); g.rotation.y = rotY; scene.add(g); return g;
}
const tikarTex = canvasTex((g, w, h) => {
  const cols = ['#c84b3a', '#e8dcc0', '#2e7a6a', '#e8dcc0', '#d98a3a', '#e8dcc0'];
  const sw = w / 12;
  for (let i = 0; i < 12; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(i * sw, 0, sw, h); }
  g.fillStyle = 'rgba(60,40,20,0.18)';
  for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 2);
}, 512, 384);
function bookMesh(w = 0.34, d = 0.46, cover = 0x2e7a6a) {
  const g = new THREE.Group();
  const pages = new THREE.Mesh(new THREE.BoxGeometry(w, 0.045, d),
    new THREE.MeshStandardMaterial({ color: 0xf5efdd, roughness: 0.95 }));
  pages.position.y = 0.028; g.add(pages);
  const cov = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.018, d + 0.02),
    new THREE.MeshStandardMaterial({ color: cover, roughness: 0.6 }));
  cov.position.y = 0.062; g.add(cov);
  const covB = cov.clone(); covB.position.y = 0.006; g.add(covB);
  shadowAll(g); return g;
}
function bench(x, z, rotY, len = 1.9) {
  const g = new THREE.Group();
  const kayu = new THREE.MeshStandardMaterial({ color: 0x7d5c3a, roughness: 0.9 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.42), kayu);
  seat.position.y = 0.46; g.add(seat);
  for (const dx of [-len / 2 + 0.18, len / 2 - 0.18]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.46, 0.38), kayu);
    leg.position.set(dx, 0.23, 0); g.add(leg);
  }
  shadowAll(g); g.position.set(x, 0, z); g.rotation.y = rotY; scene.add(g); return g;
}

async function buildSet() {
  // v4 khusus karakter: TANPA background. Hanya bidang tanah polos satu
  // warna untuk bayangan kontak kaki. Tanpa rumah/pohon/paving/papan/prop.
  const tanah = new THREE.Mesh(new THREE.PlaneGeometry(60, 60),
    new THREE.MeshStandardMaterial({ color: 0xc9d6e2, roughness: 1 }));
  tanah.rotation.x = -Math.PI / 2; tanah.position.set(90, 0.06, 2);
  tanah.receiveShadow = true; scene.add(tanah);
}

// ================= SISTEM ANIMASI 28 TOKOH =================
// Parameter per tokoh dari Tahap A Claude. Kode gerak sama untuk semua.
const PARAM = {
  firdan: { file: '09-Firdan', nama: 'Firdan', tinggi: 1.70, siklus: 1.00, jarakSiklus: 1.18, mulutY: 1.32, ayunPaha: 1.0, tolehMaks: 0.95, miringMaks: 0.21, tundukMaks: 0.30, gesturSisi: 1, gesturBahu: -0.35, gesturSiku: -0.55, gesturZ: 0.0 },
  sinta: { file: '26-Sinta', nama: 'Sinta', tinggi: 1.63, siklus: 1.00, jarakSiklus: 1.14, mulutY: 1.29, ayunPaha: 1.0, tolehMaks: 1.047, miringMaks: 0.209, tundukMaks: 0.262, gesturSisi: -1, gesturBahu: -0.32, gesturSiku: -0.52, gesturZ: 0.0 },
  saripah: { file: '18-Mbah-Saripah', nama: 'Mbah Saripah', tinggi: 1.58, siklus: 1.35, jarakSiklus: 0.55, mulutY: 1.26, ayunPaha: 0.60, tolehMaks: 0.85, miringMaks: 0.17, tundukMaks: 0.30, gesturAmp: 0.55, gesturSisi: 1, gesturTempo: 0.7, gesturZ: 0.03 },
  pian: { file: '11-Pian', nama: 'Pian', tinggi: 1.59, siklus: 1.00, jarakSiklus: 1.21, mulutY: 1.21, ayunPaha: 1.0, tolehMaks: 0.95, miringMaks: 0.21, tundukMaks: 0.30, gesturAmp: 1.1, gesturSisi: 1, gesturTempo: 1.1, gesturZ: 0.06 },
};
const faseDariNama = (nama) => { // deterministik dari nama, tanpa acak
  let h = 0; for (let i = 0; i < nama.length; i++) h = (h * 31 + nama.charCodeAt(i)) % 9973;
  return (h % 1000) / 1000 * 3.167;
};

// Pisahkan keping mulut bawaan dari mesh Kepala: segitiga berwarna merah
// pekat (r > 3g) di kotak mulut -> mesh sendiri yang bisa disembunyikan.
function pisahMulut(kepala) {
  const geo = kepala.geometry;
  const pos = geo.attributes.position, col = geo.attributes.color;
  const idx = geo.index.array;
  const isMouthVert = (i) => {
    const r = col.getX(i), g = col.getY(i);
    return r > 3 * g && Math.abs(pos.getX(i)) < 0.06 &&
      pos.getY(i) > 0.12 && pos.getY(i) < 0.19 && pos.getZ(i) > 0.15;
  };
  const headIdx = [], mouthIdx = [];
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t], b = idx[t + 1], c = idx[t + 2];
    if (isMouthVert(a) && isMouthVert(b) && isMouthVert(c)) mouthIdx.push(a, b, c);
    else headIdx.push(a, b, c);
  }
  const mouthGeo = geo.clone();
  mouthGeo.setIndex(mouthIdx);
  mouthGeo.computeBoundingBox();
  const mc = mouthGeo.boundingBox.getCenter(new THREE.Vector3());
  mouthGeo.translate(-mc.x, -mc.y, -mc.z); // poros di tengah mulut, bisa dipipihkan
  const headGeo = geo.clone();
  headGeo.setIndex(headIdx);
  kepala.geometry = headGeo;
  const mouthPatch = new THREE.Mesh(mouthGeo, kepala.material);
  mouthPatch.position.copy(mc);
  mouthPatch.scale.set(0.92, 0.42, 1); // diam: garis mulut tertutup, bukan terbuka
  mouthPatch.castShadow = false; mouthPatch.receiveShadow = false;
  kepala.add(mouthPatch);
  return { mouthPatch, trisMulut: mouthIdx.length / 3, trisKepala: headIdx.length / 3 };
}

async function loadActor(key) {
  const p = PARAM[key];
  const b64 = (typeof window !== 'undefined' && window.GLB_DATA) ? window.GLB_DATA[p.file] : null;
  const gltf = b64
    ? await loader.parseAsync(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer, '')
    : await loader.loadAsync(T + p.file + '-ringan.glb');
  const root = gltf.scene;
  const box = new THREE.Box3().setFromObject(root);
  const hAsli = box.max.y - box.min.y, skala = p.tinggi / hAsli;
  root.scale.setScalar(skala);
  const baseY = -box.min.y * skala;
  root.position.y = baseY;
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true;
    // resep warna v6: dikali per kanal, tanpa emissive putih (aturan 77)
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    o.material = mats.map(m => { const c = m.clone();
      if (c.color) { c.color.r *= 1.5; c.color.g *= 1.4; c.color.b *= 1.3; }
      if ('emissive' in c) { c.emissive.setRGB(0, 0, 0); c.emissiveIntensity = 0; }
      return c; });
    if (!Array.isArray(o.material) || o.material.length === 1) o.material = o.material[0];
  } });
  const nodes = {};
  root.traverse(o => { if (o.name) nodes[o.name] = o; });
  const mulut = pisahMulut(nodes.Kepala);
  // oval mulut bicara: anak Kepala, mengikuti amplop suara dummy
  const oval = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14),
    new THREE.MeshStandardMaterial({ color: 0x4a1420, roughness: 0.55 }));
  oval.position.set(0, 0.146, 0.186);
  oval.scale.set(0.030, 0.008, 0.011);
  oval.visible = false; oval.castShadow = false; oval.receiveShadow = false;
  nodes.Kepala.add(oval);
  const holder = new THREE.Group(); holder.add(root);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24),
    new THREE.MeshBasicMaterial({ color: 0x0a1408, transparent: true, opacity: 0.17, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = GROUND_Y + 0.008; blob.scale.set(0.82, 1, 1);
  holder.add(blob); // bayangan kontak menapak (aturan 73)
  scene.add(holder);
  const mixer = new THREE.AnimationMixer(root);
  const actions = {};
  for (const clip of gltf.animations) {
    const act = mixer.clipAction(clip);
    act.enabled = true; act.setLoop(THREE.LoopRepeat, Infinity);
    act.play(); act.setEffectiveWeight(0);
    actions[clip.name] = act;
  }
  const rest = {};
  for (const n of ['Kepala', 'Badan', 'LenganKanan', 'SikuKanan', 'LenganKiri', 'SikuKiri',
                   'PahaKanan', 'PahaKiri', 'LututKanan', 'LututKiri', 'Pinggul', 'Mata'])
    rest[n] = nodes[n].quaternion.clone();
  return { key, p, holder, root, baseY, skala, mixer, actions, nodes, rest,
           oval, mouthPatch: mulut.mouthPatch, trisMulut: mulut.trisMulut,
           fase: faseDariNama(p.nama), animasi: gltf.animations.map(c => c.name) };
}

// ---------- koreografi uji (kalimat teknis, bukan naskah) ----------
// walk: [t0,t1,dariX,dariZ,keX,keZ]; bicara: [[t0,t1],...]
const SKRIP = {
  firdan: { walk: [0, 0.01, 89.7, 2.7, 89.7, 2.7], bicara: [[0.5, 3.5]] },
  sinta: { walk: [0, 0.01, 91.2, 2.5, 91.2, 2.5], bicara: [[4.0, 7.0]] },
};
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;
function lerpAngle(a, b, u) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
  return a + d * u;
}
const hadapKe = (dari, ke) => Math.atan2(ke.x - dari.x, ke.z - dari.z);

// posisi + heading + jarak tempuh + bobot jalan pada waktu t (deterministik)
function gerakJalan(actor, t) {
  const [t0, t1, x0, z0, x1, z1] = SKRIP[actor.key].walk;
  const dist = Math.hypot(x1 - x0, z1 - z0);
  const u = clamp01((t - t0) / (t1 - t0));
  // profil kecepatan trapesium: naik 18%, rata, melambat 18% saat berhenti
  const e = u < 0.18 ? smooth(u / 0.18) * 0.09
    : u > 0.82 ? 0.91 + smooth((u - 0.82) / 0.18) * 0.09
    : 0.09 + (u - 0.18) / 0.64 * 0.82;
  const pos = { x: lerp(x0, x1, e), z: lerp(z0, z1, e) };
  const headingJalan = Math.atan2(x1 - x0, z1 - z0);
  return { pos, headingJalan, jarak: dist * e, u, t0, t1 };
}
// siapa yang bicara pada t -> amplop suara dummy deterministik
function amplopBicara(actor, t) {
  for (const [t0, t1] of SKRIP[actor.key].bicara) {
    if (t < t0 || t > t1) continue;
    const tt = t - t0;
    let env = (0.55 + 0.45 * Math.sin(2 * Math.PI * 3.1 * tt)) *
              (0.72 + 0.28 * Math.sin(2 * Math.PI * 0.9 * tt + 1));
    if ((tt % 0.9) > 0.78) env *= 0.15; // jeda antar frasa
    env *= smooth(tt / 0.15) * smooth((t1 - t) / 0.15);
    return clamp01(env);
  }
  return 0;
}
const sedangBicara = (key, t) => SKRIP[key].bicara.some(([a, b]) => t >= a && t <= b);

const A = {};
const POS = {}; // posisi terkini tiap tokoh (untuk arah pandang)
function targetPandang(key, t) {
  // pendengar menoleh ke yang bicara; yang bicara menoleh ke lawan utama
  const urutan = ['firdan', 'sinta'];
  for (const k of urutan) if (k !== key && sedangBicara(k, t)) return POS[k];
  if (key === 'firdan') return POS.sinta;
  if (key === 'sinta') return POS.firdan;
  return POS.firdan;
}
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
const _box = new THREE.Box3();
const stats = {}; // minY telapak sebelum koreksi, per tokoh

// Level gestur 0..1: naik di awal kalimat, bergerak kecil per frasa ~1,5 dtk,
// lalu TURUN DIAM antar frasa/kalimat. Deterministik dari t.
function levelGestur(actor, t) {
  // Aturan 82: SATU kali per kalimat. Naik 0,35 dtk sekali, TAHAN diam
  // selama kalimat, turun 0,35 dtk sekali di akhir. Tanpa frasa berulang,
  // tanpa sinus tangan.
  for (const [t0, t1] of SKRIP[actor.key].bicara) {
    if (t < t0 || t > t1) continue;
    return clamp01(smooth((t - t0) / 0.35) * smooth((t1 - t) / 0.35));
  }
  return 0;
}
function poseActor(actor, t) {
  const p = actor.p, n = actor.nodes;
  const g = gerakJalan(actor, t);
  POS[actor.key] = g.pos;
  actor.holder.position.set(g.pos.x, 0, g.pos.z);

  // heading badan: arah jalan, lalu berputar ke lawan bicara setelah berhenti
  const lawan = actor.key === 'firdan' ? { x: 91.2, z: 2.5 }
    : actor.key === 'sinta' ? { x: 89.7, z: 2.7 }
    : { x: 90.4, z: 2.6 };
  const headingAkhir = hadapKe(g.pos, lawan);
  const putar = smooth((t - g.t1) / 0.7);
  const heading = t <= g.t1 ? g.headingJalan : lerpAngle(g.headingJalan, headingAkhir, putar);
  actor.holder.rotation.y = heading;
  const sembunyi = SKRIP[actor.key].sembunyiSampai;
  actor.holder.visible = sembunyi === undefined || t >= sembunyi;

  // bobot Jalan/Diam: masuk 0,25 dtk, berbaur ke Diam 8-10 frame saat berhenti
  let wJalan = 0;
  if (t > g.t0 && t < g.t1 + 0.3) {
    wJalan = smooth((t - g.t0) / 0.25) * (1 - smooth((t - (g.t1 - 0.02)) / 0.30));
  }
  const diam = actor.actions.Diam, jalan = actor.actions.Jalan;
  diam.setEffectiveWeight(1 - wJalan);
  jalan.setEffectiveWeight(wJalan);
  if (actor.actions.Lambai) actor.actions.Lambai.setEffectiveWeight(0);
  diam.time = (t + actor.fase) % diam.getClip().duration;
  // waktu Jalan dari jarak tempuh, bukan waktu (anti meluncur)
  jalan.time = (actor.fase + (g.jarak / p.jarakSiklus) * p.siklus) % jalan.getClip().duration;
  actor.mixer.update(0); // pose animasi dievaluasi ulang dari frame ini
  // Aturan 82: kunci lengan+Badan pose Diam supaya tidak ikut bergerak.
  // Tangan hanya bergerak sekali naik, tahan, sekali turun.
  for (const nm of ['LenganKanan','SikuKanan','LenganKiri','SikuKiri','Badan','Kepala'])
    n[nm].quaternion.copy(actor.rest[nm]);

  // --- gerak tambahan relatif terhadap pose animasi ---
  const env = amplopBicara(actor, t);
  const bicara = env > 0.02;
  // napas Badan (idle hidup), mengecil saat jalan
  const napas = Math.sin(2 * Math.PI * 0.22 * t + actor.fase * 4) * (1 - 0.6 * wJalan);
  n.Badan.scale.set(1 + 0.008 * napas, 1 + 0.013 * napas, 1 + 0.008 * napas);
  // kepala: menoleh ke target pandang (dibatasi), angguk bicara, lirikan idle
  const tgt = targetPandang(actor.key, t);
  let yaw = 0;
  if (tgt && wJalan < 0.5) {
    let d = hadapKe(g.pos, tgt) - heading;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    yaw = Math.max(-p.tolehMaks, Math.min(p.tolehMaks, d)) * (1 - wJalan);
  }
  const lirikan = 0; // kepala diam menoleh lawan (v4)
  const levelK = levelGestur(actor, t); // kepala ikut frasa, bukan sinus
  const angguk = 0; // tanpa angguk berulang (v4)
  const pitch = Math.max(-0.12, Math.min(p.tundukMaks, 0.03 + angguk));
  const tilt = 0;
  _e.set(pitch, yaw + lirikan, tilt, 'YXZ'); _q.setFromEuler(_e);
  n.Kepala.quaternion.multiply(_q);
  // gestur bicara natural kampung (aturan 78): tangan naik-turun KECIL di depan
  // pinggang/dada mengikuti frasa, berhenti diam antar frasa. TIDAK berputar
  // melingkar, tidak mengaduk, tidak ayun terus: satu sumbu saja (depan-belakang
  // kecil), lengan dekat torso, sela kecil, siku menekuk wajar.
  const level = levelGestur(actor, t);
  if (level > 0.003) {
    // SATU tangan saja (v3): kecil, dekat badan, depan pinggang/dada bawah.
    // Tangan satunya diam di sisi badan dari pose Diam — tidak ikut maju.
    const sisi = p.gesturSisi > 0 ? 'Kanan' : 'Kiri';
    _e.set(p.gesturBahu * level, 0, 0); _q.setFromEuler(_e);
    n['Lengan' + sisi].quaternion.multiply(_q);       // bahu maju kecil (Claude -30 drjt)
    _e.set(p.gesturSiku * level, 0, 0); _q.setFromEuler(_e);
    n['Siku' + sisi].quaternion.multiply(_q);         // siku menekuk (Claude -45 drjt), tangan depan badan
  }
  // ayunan paha dikecilkan (Mbah Saripah 60%: rok tidak tertembus)
  if (p.ayunPaha < 1) {
    for (const nama of ['PahaKanan', 'PahaKiri'])
      n[nama].quaternion.slerp(actor.rest[nama], 1 - p.ayunPaha);
  }
  // kedip: bawaan Diam (Mata pipih ~2,5-2,7 dtk), dipertahankan jalan/bicara
  const faseDiam = (t + actor.fase) % 3.167;
  let mataY = 1;
  if (faseDiam > 2.5 && faseDiam < 2.72) {
    const u = (faseDiam - 2.5) / 0.22;
    mataY = 1 - 0.88 * Math.sin(Math.PI * clamp01(u));
  }
  n.Mata.scale.set(1, mataY, 1);
  // mulut: bicara -> keping bawaan sembunyi, oval gelap ikut amplop;
  // diam -> mulut bawaan tampil, oval sembunyi. Hanya yang bicara bergerak.
  actor.mouthPatch.visible = !bicara;
  actor.oval.visible = bicara;
  if (bicara) actor.oval.scale.set(0.030 * (1 - 0.20 * env), 0.006 + 0.020 * env, 0.011);

  // koreksi tinggi Pinggul dari telapak terendah (anti tenggelam/terangkat)
  actor.root.position.y = actor.baseY;
  actor.holder.updateMatrixWorld(true);
  let minY = Infinity;
  for (const nama of ['LututKanan', 'LututKiri']) {
    _box.setFromObject(n[nama]);
    minY = Math.min(minY, _box.min.y);
  }
  const s = stats[actor.key] || (stats[actor.key] = { min: 1e9, max: -1e9, n: 0 });
  s.min = Math.min(s.min, minY - GROUND_Y); s.max = Math.max(s.max, minY - GROUND_Y); s.n++;
  const koreksi = Math.max(-0.05, Math.min(0.145, GROUND_Y - minY)); // batas aman v2
  actor.root.position.y = actor.baseY + koreksi;
  return { env, wJalan, minY };
}

// kamera tiga-perempat -> orbit ke shot profil samping di akhir
// Kamera aturan 79: tiap ganti pembicara kamera bergerak TEGAS (0,3-0,45 dtk)
// ke shot dekat tiga-perempat pembicara, mendarat di awal kalimat, lalu
// creep-in kecil selama bicara. Lawan bicara boleh sebagian frame.
// Aturan 81: dialog langsung CUT ke pembicara di awal kalimat, shot dekat
// tiga-perempat, creep-in sangat kecil selama shot, ganti pembicara cut lagi.
// Tidak ada geser/orbit antar shot. Jalan: shot lebar tetap, tokoh yang bergerak.
const SHOT = [
  [0.0,  [90.4, 1.55, 6.1],  [90.4, 1.53, 6.0],  [90.4, 0.95, 2.6]],    // dua tokoh
  [0.5,  [91.7, 1.45, 4.35], [91.67, 1.44, 4.29], [89.68, 1.02, 2.7]], // CUT Firdan bicara
  [4.0,  [89.5, 1.43, 4.35],[89.53, 1.42, 4.29], [91.18, 1.0, 2.52]], // CUT Sinta bicara
  [7.0,  [90.4, 1.55, 6.1],  [90.4, 1.53, 6.0],  [90.4, 0.95, 2.6]],    // CUT penutup
];
function poseKamera(t) {
  let i = 0;
  while (i < SHOT.length - 1 && t >= SHOT[i + 1][0]) i++;
  const [t0, p0, p1, l0] = SHOT[i];
  const t1 = i < SHOT.length - 1 ? SHOT[i + 1][0] : DUR;
  const u = clamp01((t - t0) / Math.max(0.001, t1 - t0)); // creep kecil saja
  camera.position.set(lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), lerp(p0[2], p1[2], u));
  camera.lookAt(l0[0], l0[1], l0[2]);
}

window.renderFrame = (frame) => {
  const t = frame / FPS;
  // posisi dulu untuk semua (arah pandang), baru pose
  for (const k in A) POS[k] = gerakJalan(A[k], t).pos;
  const info = {};
  for (const k in A) info[k] = poseActor(A[k], t);
  poseKamera(t);
  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  return { frame, t: +t.toFixed(3),
    env: Object.fromEntries(Object.entries(info).map(([k, v]) => [k, +v.env.toFixed(3)])),
    tangan: Object.fromEntries(Object.entries(A).map(([k, a]) => {
      const sisi = a.p.gesturSisi > 0 ? 'SikuKanan' : 'SikuKiri';
      const b = new THREE.Box3().setFromObject(a.nodes[sisi]);
      const c = b.getCenter(new THREE.Vector3());
      return [k, [c.x, c.y, c.z].map(v => +v.toFixed(4))]; })),
    tris: renderer.info.render.triangles, calls: renderer.info.render.calls };
};
window.infoSistem = () => ({
  frames: FRAMES, fps: FPS, durasi: DUR,
  tokoh: Object.fromEntries(Object.entries(A).map(([k, a]) => [k, {
    nama: a.p.nama, tinggi: a.p.tinggi, siklus: a.p.siklus, jarakSiklus: a.p.jarakSiklus,
    mulutY: a.p.mulutY, ayunPaha: a.p.ayunPaha, trisMulutBawaan: a.trisMulut,
    animasi: a.animasi, faseIdle: +a.fase.toFixed(3) }])),
  telapakSebelumKoreksi: Object.fromEntries(Object.entries(stats).map(([k, s]) =>
    [k, { minCm: +(s.min * 100).toFixed(1), maxCm: +(s.max * 100).toFixed(1), sampel: s.n }])),
});

(async () => {
  await buildSet();
  for (const k of ['firdan', 'sinta']) A[k] = await loadActor(k);
  window.renderFrame(0);
  window.ready = true;
})();
