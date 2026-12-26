// Uji gradasi v2 PERBAIKAN MULUT Warga Kampung Claude — karakter saja, tanpa background berat.
// GLB Claude terbukti identik byte-per-byte dengan GLB terkunci kita (28/28), jadi
// perbaikan dilakukan di material/vertex-colour saat muat, file asli tidak diubah.
// Gradasi: tiap vertex diwarnai ulang dari warna aslinya — atas lebih terang hangat,
// bawah lebih dalam, sisi depan sedikit lebih terang, plus variasi halus deterministik
// per posisi supaya kain/rambut tidak rata satu warna. Hue asli dipertahankan,
// tidak pucat, tidak neon. Tangan: sekali naik-tahan-lentur satu sumbu-turun (aturan 82),
// kamera CUT ke pembicara di tengah frame, kaki tidak terpotong (aturan 79/81).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const FPS = 30, DUR = 6;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdfe9f2);
const camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 0.1, 100);

scene.add(new THREE.HemisphereLight(0xcfe4f7, 0x6a7a58, 0.85));
const sun = new THREE.DirectionalLight(0xffe9c4, 2.4);
sun.position.set(3.5, 5, 4); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -2, near: 1, far: 20 });
sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight(0xbcd6ff, 0.7); rim.position.set(-3, 2.5, -3.5); scene.add(rim);
const fill = new THREE.DirectionalLight(0xfff2e0, 0.35); fill.position.set(-2.5, 1.5, 4); scene.add(fill);

// tanah polos + bayangan kontak saja
const ground = new THREE.Mesh(new THREE.CircleGeometry(6, 48),
  new THREE.MeshStandardMaterial({ color: 0xc9cfc4, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

// ---------- gradasi vertex colour ----------
const hash3 = (x, y, z) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
function gradasiMesh(mesh, nodeName, kulitMulut) {
  const geo = mesh.geometry;
  const pos = geo.attributes.position, col = geo.attributes.color, nor = geo.attributes.normal;
  if (!pos || !col) return;
  // Buang SELURUH komponen chip mulut bawaan (geometrinya menonjol seperti
  // bibir/lidah; dicat kulit saja masih benjolan). Komponen dicari dari vertex
  // berwarna mulut, wajah di belakangnya komponen terpisah dan tetap utuh.
  if (nodeName === 'Kepala' && geo.index) {
    const idx = geo.index.array;
    const parent = new Int32Array(pos.count).map((_, i) => i);
    const find = (a) => { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; };
    for (let f = 0; f < idx.length; f += 3) {
      const a = find(idx[f]), b = find(idx[f + 1]), c = find(idx[f + 2]);
      parent[b] = a; parent[c] = a;
    }
    const isMulut = (i) => Math.abs(pos.getX(i)) < 0.055 && pos.getY(i) > 0.11 && pos.getY(i) < 0.19
      && pos.getZ(i) > 0.13 && col.getX(i) > col.getY(i) * 1.55;
    const komponenMulut = new Set();
    for (let i = 0; i < pos.count; i++) if (isMulut(i)) komponenMulut.add(find(i));
    const keep = [];
    for (let f = 0; f < idx.length; f += 3)
      if (!komponenMulut.has(find(idx[f]))) keep.push(idx[f], idx[f + 1], idx[f + 2]);
    geo.setIndex(keep);
  }
  geo.computeBoundingBox();
  const bb = geo.boundingBox, h = Math.max(bb.max.y - bb.min.y, 1e-4);
  const kulit = /Kepala|Lengan|Siku/.test(nodeName);
  const rambutKuat = nodeName === 'Kepala';
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const t = (y - bb.min.y) / h;                       // 0 bawah .. 1 atas bagian ini
    let r = col.getX(i), g = col.getY(i), b = col.getZ(i);
    // Sembunyikan mulut bawaan GLB (chip merah/gelap menganga di y lokal 0,12-0,18):
    // cat ulang jadi kulit wajah. Mulut digambar ulang sbg garis senyum / oval bicara
    // anak Kepala di posisi wajah yang benar (lihat loadActor).
    if (nodeName === 'Kepala' && kulitMulut && Math.abs(x) < 0.055 && y > 0.11 && y < 0.19 && z > 0.13 && r > g * 1.8) {
      r = kulitMulut[0]; g = kulitMulut[1]; b = kulitMulut[2];
    }
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    // gradasi vertikal halus: bawah dalam, atas terang hangat
    let f = 0.80 + 0.42 * Math.pow(t, 1.25);
    // sisi menghadap depan (+z lokal) sedikit lebih terang, belakang lebih dalam
    const nz = nor ? nor.getZ(i) : 0;
    f *= 1 + 0.10 * nz;
    // variasi halus deterministik: kain/rambut tidak rata; kulit lebih lembut
    const variasi = (hash3(Math.round(x * 40), Math.round(y * 40), Math.round(z * 40)) - 0.5);
    f *= 1 + variasi * (kulit ? 0.035 : 0.09);
    // lipatan kain vertikal halus (rok/hijab/baju): pita sudut mengelilingi badan
    if (!kulit) {
      const sudut = Math.atan2(x, z + 0.001);
      f *= 1 + 0.055 * Math.sin(sudut * 9 + t * 2.0) + 0.03 * Math.sin(sudut * 17);
    }
    // helai rambut: vertex gelap di Kepala diberi garis terang-gelap mengikuti sudut
    const gelap = lum < 0.22;
    if (rambutKuat && gelap) {
      const sudut = Math.atan2(x, z + 0.001);
      f *= 1 + 0.16 * Math.max(0, Math.sin(sudut * 14 + y * 6)) + 0.10 * t;
    }
    // saturasi naik sedikit supaya tidak pucat, tanpa neon; hue TIDAK digeser
    const sat = kulit ? 1.05 : 1.12;
    r = lum + (r - lum) * sat; g = lum + (g - lum) * sat; b = lum + (b - lum) * sat;
    const warm = Math.pow(t, 3) * 0.045;
    let R = r * f * 1.22 + warm, G = g * f * 1.20 + warm * 0.7, B = b * f * 1.18 + warm * 0.3;
    // pipi merona lembut: kulit wajah depan sisi kiri-kanan
    if (rambutKuat && !gelap && z > 0.08 && Math.abs(x) > 0.07 && Math.abs(x) < 0.20 && y > 1.24 && y < 1.42) {
      const blush = 0.16 * Math.sin(Math.PI * (Math.abs(x) - 0.07) / 0.13);
      R += blush; G -= blush * 0.35; B -= blush * 0.25;
    }
    col.setXYZ(i, Math.min(1, R), Math.min(1, G), Math.min(1, B));
  }
  col.needsUpdate = true;
  const m = mesh.material.clone();
  m.vertexColors = true;
  m.roughness = kulit ? 0.52 : 0.82;      // kulit lebih halus, kain lebih doff
  m.metalness = 0;
  mesh.material = m;
}

const loader = new GLTFLoader();
const FOLDER = '../paket/warga-kampung/warga/'; // lokal; di GitHub model ditanam di model-data.js
const TOKOH = [
  // mulutLokal: koordinat ANAK Kepala. Kepala dunia y=1,20 (Pinggul 0,74+Badan 0,06+Kepala 0,40).
  // Mulut bawaan GLB terukur: x +-0,02..0,036, y lokal 0,135..0,171, z 0,166..0,19; hidung y 0,20..0,23.
  // v1 SALAH: oval y=mulutY-1,42=-0,10..-0,13 -> dunia 1,07..1,10 = leher/dada ("Kok malah di badan").
  { file: '09-Firdan', x: 0, bicara: [0.8, 2.8], sisi: 'Kanan', mulutLokal: [0, 0.150, 0.188], kulitMulut: [0.89, 0.61, 0.36] },
  { file: '26-Sinta', x: 0, bicara: [3.8, 5.8], sisi: 'Kiri', mulutLokal: [0, 0.150, 0.184], kulitMulut: [0.93, 0.68, 0.45] },
];
const A = {};
async function loadActor(def) {
  const b64 = (typeof window !== 'undefined' && window.GLB_DATA) ? window.GLB_DATA[def.file] : null;
  const gltf = b64
    ? await loader.parseAsync(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer, '')
    : await loader.loadAsync(FOLDER + def.file + '.glb');
  const root = gltf.scene, nodes = {}, rest = {};
  root.traverse(o => {
    if (o.name) nodes[o.name] = o;
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; gradasiMesh(o, o.name || (o.parent ? o.parent.name : ''), def.kulitMulut); }
  });
  for (const n of ['Kepala', 'Badan', 'LenganKanan', 'SikuKanan', 'LenganKiri', 'SikuKiri'])
    if (nodes[n]) rest[n] = nodes[n].quaternion.clone();
  // MULUT anak Kepala, tengah wajah bawah hidung, menempel permukaan wajah.
  // Diam: garis senyum melengkung mengikuti lengkung wajah (tabung sepanjang kurva).
  const [mx, my, mz] = def.mulutLokal;
  // Patch kulit menutup lubang bekas chip mulut bawaan, sewarna wajah.
  const patch = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(def.kulitMulut[0] * 0.80, def.kulitMulut[1] * 0.76, def.kulitMulut[2] * 0.68), roughness: 0.55 }));
  patch.position.set(mx, my, mz - 0.009); patch.scale.set(0.031, 0.021, 0.009);
  if (nodes.Kepala) nodes.Kepala.add(patch);
  const titikSenyum = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16, x = -0.031 + 0.062 * u;
    titikSenyum.push(new THREE.Vector3(mx + x, my + 0.003 - 0.010 * Math.sin(Math.PI * u), mz + 0.004 - 2.0 * x * x));
  }
  const senyum = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titikSenyum), 24, 0.0032, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x6b2d1e, roughness: 0.6 }));
  if (nodes.Kepala) nodes.Kepala.add(senyum);
  // Bicara: oval gelap tengah, setengah tertanam di permukaan wajah (tidak melayang).
  const oval = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16),
    new THREE.MeshStandardMaterial({ color: 0x4a1420, roughness: 0.5 }));
  oval.position.set(mx, my - 0.002, mz);
  oval.scale.set(0.030, 0.008, 0.010);
  oval.visible = false; if (nodes.Kepala) nodes.Kepala.add(oval);
  const holder = new THREE.Group(); holder.add(root); scene.add(holder);
  const mixer = new THREE.AnimationMixer(root);
  const actions = {};
  for (const c of gltf.animations) { actions[c.name] = mixer.clipAction(c); actions[c.name].play(); actions[c.name].setEffectiveWeight(0); }
  if (actions.Diam) actions.Diam.setEffectiveWeight(1);
  return { def, root, holder, nodes, rest, oval, senyum, mixer, actions };
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const smooth = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const _q = new THREE.Quaternion(), _e = new THREE.Euler();

function pose(a, t, tampil) {
  a.holder.visible = tampil;
  if (!tampil) return;
  a.holder.position.set(0, 0, 0);
  a.holder.rotation.y = 0.30;   // tiga-perempat, hadap lawan semu
  a.mixer.update(0);
  if (a.actions.Diam) a.actions.Diam.time = (t + a.def.x) % 3.167;
  a.mixer.update(0);
  // kunci lengan/badan/kepala Diam supaya tidak bergerak sendiri (aturan 82)
  for (const n in a.rest) a.nodes[n].quaternion.copy(a.rest[n]);
  const b = a.def.bicara;
  const bicara = b && t >= b[0] && t <= b[1];
  let level = 0;
  if (bicara) {
    const lt = t - b[0], sisa = b[1] - t;
    level = smooth(lt / 0.35) * smooth(sisa / 0.35);    // naik sekali, tahan, turun sekali
    const lentur = Math.sin(2 * Math.PI * 0.6 * lt) * 0.045 * level; // satu sumbu, kecil
    const s = a.def.sisi;
    _e.set((-0.35 + lentur) * level, 0, 0); _q.setFromEuler(_e);
    a.nodes['Lengan' + s].quaternion.multiply(_q);
    _e.set((-0.55 + lentur * 1.4) * level, 0, 0); _q.setFromEuler(_e);
    a.nodes['Siku' + s].quaternion.multiply(_q);
    _e.set(0.03 + 0.018 * Math.sin(2 * Math.PI * 0.6 * lt), -0.26, 0, 'YXZ'); _q.setFromEuler(_e);
    a.nodes.Kepala.quaternion.multiply(_q);
  } else {
    _e.set(0.02, -0.18, 0, 'YXZ'); _q.setFromEuler(_e);
    a.nodes.Kepala.quaternion.multiply(_q);
  }
  // mulut hanya pembicara, cepat mengikuti amplop dummy
  const env = bicara ? clamp01(0.5 + 0.5 * Math.sin(2 * Math.PI * 3.1 * t)) : 0;
  a.oval.visible = !!bicara;          // oval hanya pembicara
  a.senyum.visible = !bicara;         // diam: garis senyum, bukan oval menganga
  if (bicara) a.oval.scale.set(0.028 * (1 - 0.12 * env), 0.006 + 0.012 * env, 0.010);
  // kedip bawaan dipertahankan lewat skala Mata
  if (a.nodes.Mata) {
    const f = (t + Math.abs(a.def.x)) % 3.167;
    a.nodes.Mata.scale.y = (f > 2.5 && f < 2.72) ? 1 - 0.88 * Math.sin(Math.PI * (f - 2.5) / 0.22) : 1;
  }
}

window.renderFrame = (frame) => {
  const t = frame / FPS;
  // kamera CUT pembicara tengah frame, tokoh lebih besar, kaki utuh:
  // Firdan diam 0-0,8 lalu bicara 0,8-2,8; CUT Sinta diam 3,0-3,8 bicara 3,8-5,8.
  let tampil;
  if (t < 3.0) { tampil = ['09-Firdan']; camera.position.set(0.42, 1.00, 2.72); camera.lookAt(0, 0.87, 0); }
  else { tampil = ['26-Sinta']; camera.position.set(-0.42, 0.98, 2.72); camera.lookAt(0, 0.85, 0); }
  for (const k in A) pose(A[k], t, tampil.includes(k));
  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  return { t };
};
// Still zoom wajah+badan untuk sheet mulut: sudut depan/34/sisi, mode diam/bicara.
// Kamera dekat wajah (target y dunia 1,36) lalu badan terlihat di bawah untuk bukti
// tidak ada oval gelap di badan.
window.renderStill = (file, mode, sudut) => {
  const a = A[file];
  const t = mode === 'bicara' ? a.def.bicara[0] + 0.55 : a.def.bicara[0] - 0.4;
  for (const k in A) pose(A[k], t, k === file);
  a.holder.rotation.y = 0;
  _e.set(0.02, 0, 0, 'YXZ'); _q.setFromEuler(_e);
  a.nodes.Kepala.quaternion.copy(a.rest.Kepala).multiply(_q);
  const ang = { depan: 0, t34: 0.62, sisi: 1.35 }[sudut];
  const d = 1.05;
  camera.position.set(Math.sin(ang) * d, 1.34, Math.cos(ang) * d);
  camera.lookAt(0, 1.24, 0);
  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  return { file, mode, sudut };
};
window.infoSistem = () => ({ tokoh: Object.keys(A), durasi: DUR, fps: FPS });
(async () => {
  for (const def of TOKOH) A[def.file] = await loadActor(def);
  window.renderFrame(0);
  window.ready = true;
})();
