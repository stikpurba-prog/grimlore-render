import * as THREE from 'three';
// rig-karakter-v15.js — BENTUK KEPALA beda nyata tiap karakter (user
// 2026-12-20 14:16 WIB: "Coba buat kan render kepala nya saja kok bulat
// semua kepala nya"). Diagnosis v14: faceProfile mengompresi parameter
// (0,70+0,30f) sehingga beda antar karakter tinggal ±3% dan siluet bola
// + massa rambut seragam menelan semuanya. V15: kompresi dilonggarkan
// (0,42+0,58f), rentang parameter diperlebar, parameter baru temple
// (pelipis), hollow (pipi cekung), foreheadH (tinggi dahi), chinProj
// (dagu maju dari samping), depth (kedalaman kepala); sudut rahang +
// tulang pipi ditegaskan; rambut/hijab mengikuti lebar-tinggi kepala
// jauh lebih setia. Aturan v14 (profil samping, telinga, poni, siku,
// fitur rata tidak menonjol) dan outfit/badan tidak diubah.
// rig-karakter-v14.js — perbaikan LIMA cacat profil samping dari video tes
// animasi v2 (user 2026-12-20 14:10 WIB "Perbaiki kelimanya sekalian"):
// 1 ekor mullet jatuh ke tengkuk ujung lancip tidak rata (bukan tirai),
// 2 tepi poni bergelombang bertekstur (bukan garis helm), sisi fade naik
//   membuka telinga, 3 telinga pipih besar di posisi mata-hidung agak ke
//   belakang + lekuk dalam (bukan knob di pipi), 4 profil wajah berstruktur
//   (dahi-lekuk mata-hidung-bibir-dagu) dari deformasi geometri halus,
//   depan tetap rata tidak menonjol, mulut bibir wajar bukan kait,
// 5 sambungan siku menyatu (jembatan kulit + profil tumpang tindih),
//   tidak bersegmen seperti boneka. Tampak depan v13 dipertahankan.
// rig-karakter-v13.js — penataan ulang proporsi wajah (user 2026-12-20 11:35
// WIB: wajah kurang pas, ditanya bagian mana jawab "Semua"): kepala tidak
// lagi siluet telur memanjang — bagian bawah wajah dipendekkan, pelipis/
// tulang pipi/rahang/dagu dibentuk berstruktur, fitur dipindah ke
// proporsi sepertiga wajah yang seimbang. Tetap beda-beda tiap karakter.
// rig-karakter-v12.js — tekstur helai rambut DINAIKKAN sampai terbaca
// (user 2026-12-20 11:31 WIB menilai v11: "Bagus tapi nggak ada tekstur"):
// permukaan tetap satu massa rata menyatu TANPA geometri potongan/clump
// dan tepi tetap bersih rata (protes v10), tapi tekstur canvas 512px
// garis helai rapat searah sisiran per gaya + variasi tone + bump halus +
// sheen, jadi helai terbaca di ukuran HP tanpa terbaca potongan.
// rig-karakter-v11.js — rambut rata menyatu TANPA potongan terlihat (user
// 2026-12-20 11:26 WIB: "Ak mau rambutnya nggak ada potongan itu terlihat
// masih ada potongan dan nggak rata"): geometri untaian/clump v10 dihapus,
// rambut = permukaan massa halus menyatu per gaya, kesan helai hanya dari
// tekstur sangat halus + sheen. Tepi poni/samping/ekor bersih rata.
// rig-karakter-v10.js — rambut seperti asli (user 2026-12-20 11:18 WIB:
// "Rambutnya update seperti asli"): untaian rambut geometri runcing berlapis
// mengikuti arah sisiran tiap gaya + tekstur garis helai canvas + kilau
// sheen halus, hairline natural beranak rambut, fade/taper bergradasi.
// Bukan massa/clump polos seperti helm lagi.
// rig-karakter-v9.js — bentuk wajah beda-beda tiap karakter (user 2026-12-20
// 11:16 WIB memilih "Beda-beda tiap karakter"): parameter face
// {width,height,forehead,cheek,jaw,chin,chinLen,square} mendeformasi
// siluet kepala; fitur wajah, telinga, rambut/hijab/topi menyesuaikan.
// rig-karakter-v8.js — perbaikan pundak tuntas (user 2026-12-20 11:12 WIB:
// "Pundak nya perbaiki pundaknya jelek"): pivot bahu digeser masuk, lengan
// baju dirampingkan elips mengikuti lengan atas (bukan puff/bantalan),
// slope torso leher->bahu dibuat satu garis landai bersih. Clipping pakaian
// v7 tetap dijaga (jarak aman kain dari kulit dipertahankan).
// rig-karakter-v7.js — perbaikan clipping pakaian (user 2026-12-20 11:07 WIB:
// "Lihat bajunya kepotong badan"): semua pakaian diberi jarak aman dari
// permukaan badan — pusat lengan kulit diselaraskan dengan lengan baju,
// radius kain diperbesar secukupnya, ripple kain hanya ke luar (tidak pernah
// menyusut menembus badan), pinggul celana dirampingkan di bawah kaos,
// kelim/kerah/manset diperbesar menutup tepi terbuka. Pilihan user
// 2026-12-20 10:57 WIB: "Tangan bulat,
// tanpa jari terpisah". Tangan = satu bentuk organik membulat (mitten halus),
// tanpa jari terpisah, tanpa celah antar jari, tanpa kuku; ibu jari hanya
// tonjolan halus menyatu di sisi dalam. Koreksi v5 tetap berlaku:
//  1. Sisi telapak menghadap ke BELAKANG saat rileks (punggung tangan yang
//     terlihat dari depan).
//  2. Pundak TANPA tonjolan: bola deltoid/lengan baju dihapus, bahu menyatu
//     halus dari leher ke lengan mengikuti slope torso.
//  3. Mata/hidung/mulut TIDAK menonjol keluar: mata inset rata di permukaan
//     wajah, hidung bayangan bentuk sangat tipis, mulut garis rata; profil
//     tampak samping bersih.
//  4. Terparameterisasi untuk semua karakter: outfit acak, ukuran badan
//     berbeda (tinggi/pendek/gemuk/kurus), warna kulit bervariasi, gaya
//     rambut/hijab/topi, laki/perempuan, muda/tua.
// Dimas tetap: kepala v2 + badan v3 + kaos krem MENYOS + celana pendek denim.
// Struktur sendi & userData sama dengan v4 -> kompatibel animasi-core.js
// (termasuk pivotTurnPose: putar di tempat, tanpa goyangan).

const _mats = new Map();
const MAT = (c, r = 0.92) => {
  const k = c + '|' + r;
  if (!_mats.has(k)) _mats.set(k, new THREE.MeshLambertMaterial({ color: c, roughness: r, metalness: 0 }));
  return _mats.get(k);
};
function shade(hex, f) {
  const r = Math.min(255, Math.round(((hex >> 16) & 255) * f));
  const g = Math.min(255, Math.round(((hex >> 8) & 255) * f));
  const b = Math.min(255, Math.round((hex & 255) * f));
  return (r << 16) | (g << 8) | b;
}
const css = hex => '#' + hex.toString(16).padStart(6, '0');
function add(parent, geo, c, x = 0, y = 0, z = 0, r = 0.92) {
  const m = new THREE.Mesh(geo, MAT(c, r));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
function profileGeo(pts, { seg = 24, ripple = 0, rippleFreq = 7, rippleY = null, flatFront = 0 } = {}) {
  const pos = [], uv = [], idx = [], rings = pts.length;
  const yMin = pts[0][0], yMax = pts[rings - 1][0];
  for (let i = 0; i < rings; i++) {
    const [y, rx, rz, cz = 0] = pts[i];
    const rAmt = rippleY ? ripple * Math.max(0, 1 - Math.abs(y - rippleY[0]) / rippleY[1]) : ripple;
    for (let j = 0; j <= seg; j++) {
      const a = j / seg * Math.PI * 2;
      const rip = 1 + rAmt * (0.5 + 0.5 * Math.sin(a * rippleFreq + y * 3.1)); // ripple hanya ke luar, tidak menembus badan
      let x = Math.cos(a) * rx * rip, z = Math.sin(a) * rz * rip + cz;
      if (flatFront && z > 0 && y < 0.05) z *= 1 - flatFront * Math.max(0, 1 - Math.abs(x) / (rx * 0.75)) * Math.max(0, 1 - (y + 0.3) / 0.35);
      pos.push(x, y, z);
      uv.push(j / seg, (y - yMin) / Math.max(0.0001, yMax - yMin));
    }
  }
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < seg; j++) {
    const a = i * (seg + 1) + j, b = a + seg + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function taperTube(parent, points, radii, c, { seg = 10, flat = 1, rough = 0.92 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const frames = curve.computeFrenetFrames(24, false);
  const pos = [], idx = [], N = 24;
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = curve.getPointAt(t);
    const ri = t * (radii.length - 1), r0 = Math.floor(ri), fr = ri - r0;
    const rad = radii[r0] * (1 - fr) + radii[Math.min(r0 + 1, radii.length - 1)] * fr;
    const nrm = frames.normals[Math.min(i, 24)], bin = frames.binormals[Math.min(i, 24)];
    for (let j = 0; j <= seg; j++) {
      const a = j / seg * Math.PI * 2;
      const off = new THREE.Vector3()
        .addScaledVector(nrm, Math.cos(a) * rad)
        .addScaledVector(bin, Math.sin(a) * rad * flat);
      pos.push(p.x + off.x, p.y + off.y, p.z + off.z);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < seg; j++) {
    const a = i * (seg + 1) + j, b = a + seg + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return add(parent, g, c, 0, 0, 0, rough);
}

// ---- rambut rata menyatu: massa halus + tekstur helai sangat halus + sheen ----
function mixHex(a, b, t) {
  const r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t);
  const g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t);
  const bl = Math.round((a & 255) * (1 - t) + (b & 255) * t);
  return (r << 16) | (g << 8) | bl;
}
const _hairTexCache = new Map(), _hairMatCache = new Map();
// Tekstur helai v12: canvas 512, garis helai rapat searah sisiran (flow),
// variasi tone gelap-terang + highlight sheen, plus bump dari pola yang
// sama supaya cahaya menangkap arah helai. Permukaan tetap rata menyatu:
// tidak ada geometri potongan, garis tekstur mengalir kontinu.
function hairTexture(base, repeat = 1, flow = 'lurus') {
  const key = base + '|' + repeat + '|' + flow;
  if (_hairTexCache.has(key) || typeof document === 'undefined') return _hairTexCache.get(key) || null;
  const S = 512;
  const cv = document.createElement('canvas'); cv.width = S; cv.height = S;
  const g = cv.getContext('2d');
  const bv = document.createElement('canvas'); bv.width = S; bv.height = S;
  const b = bv.getContext('2d');
  g.fillStyle = css(shade(base, 0.97)); g.fillRect(0, 0, S, S);
  b.fillStyle = '#808080'; b.fillRect(0, 0, S, S);
  let seed = (base * 2654435761 + flow.length * 97) >>> 0;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const diag = flow === 'sapu' ? 90 : flow === 'belah' ? 26 : 0; // sapuan ke belakang / menyamping
  // pita tone lebar lembut: variasi gelap-terang antar kelompok helai
  for (let i = 0; i < 90; i++) {
    const x = rnd() * S, w = 14 + rnd() * 42, f = 0.78 + rnd() * 0.5;
    g.strokeStyle = css(shade(base, f)); g.globalAlpha = 0.10 + rnd() * 0.10;
    g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - diag, -20);
    g.quadraticCurveTo(x + (rnd() - 0.5) * 24, S / 2, x + diag, S + 20); g.stroke();
  }
  // garis helai rapat: inti tekstur yang harus terbaca di HP
  const N = flow === 'keriting' ? 1500 : 1250;
  for (let i = 0; i < N; i++) {
    const x = rnd() * S, drift = (rnd() - 0.5) * 22;
    const dark = rnd() < (flow === 'keriting' ? 0.38 : 0.55);
    const f = dark ? 0.42 + rnd() * 0.35
      : flow === 'keriting' ? 1.7 + rnd() * 1.5 : 1.25 + rnd() * 0.75;
    const a = (flow === 'keriting' ? 0.18 : 0.13) + rnd() * 0.20, w = 0.9 + rnd() * 1.7;
    g.strokeStyle = css(shade(base, f)); g.globalAlpha = a; g.lineWidth = w; g.lineCap = 'round';
    b.strokeStyle = dark ? '#4d4d4d' : '#b3b3b3'; b.globalAlpha = a * 0.9; b.lineWidth = w; b.lineCap = 'round';
    for (const ctx of [g, b]) {
      ctx.beginPath();
      if (flow === 'keriting') {
        // helai keriting: gelombang rapat turun, bukan cincin geometri
        const amp = 5 + rnd() * 7, per = 34 + rnd() * 30, ph = rnd() * 6.28, y0 = rnd() * S - 60;
        ctx.moveTo(x + Math.sin(ph) * amp, y0);
        for (let y = y0; y < y0 + 190; y += 12) ctx.lineTo(x + Math.sin(ph + (y - y0) / per * 6.28) * amp, y);
      } else {
        ctx.moveTo(x - diag, -16);
        ctx.quadraticCurveTo(x + drift, S / 2, x + diag + drift * 0.4, S + 16);
      }
      ctx.stroke();
    }
  }
  // highlight sheen jarang: kilau mengikuti arah sisiran
  for (let i = 0; i < 110; i++) {
    const x = rnd() * S;
    g.strokeStyle = css(shade(base, 1.85)); g.globalAlpha = 0.08 + rnd() * 0.13;
    g.lineWidth = 2.2 + rnd() * 4.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - diag, -16);
    g.quadraticCurveTo(x + (rnd() - 0.5) * 20, S / 2, x + diag, S + 16); g.stroke();
  }
  g.globalAlpha = 1; b.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, 1);
  const bump = new THREE.CanvasTexture(bv);
  bump.anisotropy = 8; bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(repeat, 1);
  const out = { map: t, bump };
  _hairTexCache.set(key, out);
  return out;
}
function hairMat(base, tone = 1, repeat = 1, flow = 'lurus') {
  tone = Math.round(tone / 0.09) * 0.09; // kuantisasi: cache tekstur kepakai
  const c = shade(base, tone), key = c + '|' + repeat + '|' + flow;
  if (!_hairMatCache.has(key)) {
    const tex = hairTexture(c, repeat, flow);
    _hairMatCache.set(key, new THREE.MeshPhysicalMaterial({
      map: tex ? tex.map : null, bumpMap: tex ? tex.bump : null, bumpScale: 0.55,
      color: tex ? 0xffffff : c, roughness: 0.56, metalness: 0,
      sheen: 0.9, sheenRoughness: 0.42, sheenColor: new THREE.Color(shade(base, 1.9)),
      specularIntensity: 0.4,
    }));
  }
  return _hairMatCache.get(key);
}
// Massa rambut utama: satu permukaan halus menyatu, tekstur helai terbaca.
// V14 (cacat samping #1/#2): tepi poni TIDAK garis lurus helm — garis
// rambut depan bergelombang halus berujung variasi; sisi bawah diangkat
// (fade) supaya telinga terbuka dan rambut samping tidak jatuh lurus
// seperti tirai; belakang bawah ditarik menempel tengkuk. Gelombang hanya
// di TEPI, permukaan tetap rata menyatu tanpa potongan (aturan v11/v12).
function hairCap(parent, base, { tone = 0.72, y = 0.19, z = -0.055, sx = 0.965, sy = 0.86, sz = 0.985, flow = 'lurus', fade = 0.5 } = {}) {
  const g = new THREE.SphereGeometry(0.485, 56, 40);
  const p = g.attributes.position, v = new THREE.Vector3();
  const clamp01 = t => Math.max(0, Math.min(1, t));
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const nx = v.x / 0.485, ny = v.y / 0.485, nz = v.z / 0.485;
    let px = v.x * sx, py = v.y * sy, pz = v.z * sz;
    // poni: gelombang tepi depan (5-6 ujung lembut, tidak simetris kaku)
    const front = clamp01((nz - 0.20) / 0.65);
    const fringeBand = Math.exp(-(((ny + 0.02) / 0.40) ** 2));
    const wave = 0.042 * Math.sin(px * 34 + 0.8) + 0.022 * Math.sin(px * 67 + 2.1) + 0.016 * Math.sin(pz * 36 + 1.0);
    py += wave * front * fringeBand;
    pz += 0.010 * Math.sin(px * 51 + 1.3) * front * fringeBand;
    // fade samping: rambut bawah sisi diangkat + ditipiskan ke kepala,
    // garis rambut samping miring naik ke belakang, telinga terbuka
    const side = clamp01((Math.abs(nx) - 0.45) / 0.5) * (1 - front * 0.75);
    if (ny < 0.18) {
      const lift = side * fade * (0.18 - ny) * 0.42;
      py += lift;
      px *= 1 - side * fade * clamp01((0.05 - ny) / 0.8) * 0.10;
    }
    // belakang bawah menempel tengkuk (tidak menggantung lurus menjauh)
    const back = clamp01((-nz - 0.35) / 0.6);
    if (ny < 0) pz += back * (-ny) * 0.055;
    p.setXYZ(i, px, py, pz);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, hairMat(base, tone, 4, flow));
  m.position.set(0, y, z); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
function hairEll(parent, r, base, x, y, z, sx, sy, sz, tone = 1, flow = 'lurus') {
  const g = new THREE.SphereGeometry(r, 36, 26);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); p.setXYZ(i, v.x * sx, v.y * sy, v.z * sz); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, hairMat(base, tone, 3, flow));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}

// Massa rambut profil (ekor kuncir/belakang panjang): permukaan menyatu
// meruncing halus, ujung bawah bersih rata.
function hairProfile(parent, pts, base, tone = 0.97, flow = 'lurus') {
  const m = new THREE.Mesh(profileGeo(pts, { seg: 44 }), hairMat(base, tone, 3, flow));
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
const det = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; // acak deterministik

function sculpt(parent, r, c, x, y, z, fn, rough = 0.9) {
  const g = new THREE.SphereGeometry(r, 44, 32);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const [nx, ny, nz] = fn(v.x, v.y, v.z);
    p.setXYZ(i, nx, ny, nz);
  }
  g.computeVertexNormals();
  return add(parent, g, c, x, y, z, rough);
}
const ell = (parent, r, c, x, y, z, sx, sy, sz, rough = 0.92) =>
  sculpt(parent, r, c, x, y, z, (a, b, d) => [a * sx, b * sy, d * sz], rough);

// Tekstur atasan: polos / garis / batik / tulisan dada.
const _texCache = new Map();
function topTexture(o) {
  const key = JSON.stringify([o.top, o.accent, o.pattern, o.text]);
  if (_texCache.has(key) || typeof document === 'undefined') return _texCache.get(key) || null;
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
  const g = cv.getContext('2d');
  g.fillStyle = css(o.top); g.fillRect(0, 0, 2048, 1024);
  // serat kain halus dua arah (dinaikkan sedikit di v12, tetap tidak ramai)
  g.globalAlpha = 0.07; g.fillStyle = '#7a6a50';
  for (let y = 0; y < 1024; y += 5) g.fillRect(0, y, 2048, 1);
  g.globalAlpha = 0.045; g.fillStyle = '#ffffff';
  for (let x = 0; x < 2048; x += 5) g.fillRect(x, 0, 1, 1024);
  g.globalAlpha = 1;
  if (o.pattern === 'batik') {
    g.strokeStyle = css(o.accent); g.fillStyle = css(o.accent); g.globalAlpha = 0.85; g.lineWidth = 7;
    for (let row = 0; row < 8; row++) for (let col = 0; col < 16; col++) {
      const x = col * 128 + (row % 2) * 64, y = row * 128 + 64;
      g.beginPath(); g.moveTo(x, y - 42); g.lineTo(x + 42, y); g.lineTo(x, y + 42); g.lineTo(x - 42, y); g.closePath(); g.stroke();
      g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill();
      g.beginPath(); g.arc(x + 64, y - 64, 6, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  } else if (o.pattern === 'stripes') {
    g.fillStyle = css(o.accent);
    [0.30, 0.38, 0.72].forEach(v => g.fillRect(0, (1 - v) * 1024, 2048, 26));
  } else if (o.pattern === 'dots') {
    g.fillStyle = css(o.accent); g.globalAlpha = 0.8;
    for (let row = 0; row < 9; row++) for (let col = 0; col < 18; col++) {
      g.beginPath(); g.arc(col * 118 + (row % 2) * 59, row * 118 + 50, 13, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  }
  if (o.text) {
    const cx = 512, cy = (1 - 0.665) * 1024;
    g.save();
    g.translate(cx * 2, 0); g.scale(-1, 1);
    g.translate(cx, cy); g.rotate(-0.045); g.transform(1, 0, -0.16, 1, 0, 0);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = 190;
    const setFont = () => { g.font = `900 ${fs}px 'Arial Black','Noto Sans',sans-serif`; };
    setFont();
    const w = g.measureText(o.text).width;
    if (w > 0) { fs = Math.floor(fs * 690 / w); setFont(); }
    try { g.letterSpacing = '6px'; } catch (e) { /* canvas lama */ }
    g.fillStyle = '#d94f2a'; g.fillText(o.text, 12, 13);
    g.lineWidth = Math.max(4, fs * 0.045); g.strokeStyle = '#16211a'; g.lineJoin = 'round';
    g.strokeText(o.text, 0, 0);
    g.fillStyle = '#1e2b1f'; g.fillText(o.text, 0, 0);
    const tw = g.measureText(o.text).width;
    g.fillStyle = '#d94f2a'; g.fillRect(-tw / 2, fs * 0.52, tw, Math.max(7, fs * 0.07));
    g.restore();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  _texCache.set(key, t);
  return t;
}

export const DIMAS_V15 = {
  skin: 0xc08252, hair: 0x33241a, hairStyle: 'mullet', female: false, old: false,
  height: 1, bulk: 1,
  // Dimas: oval natural seimbang (wajah utama)
  face: { label: 'oval seimbang', width: 1.00, height: 1.02, forehead: 0.95, temple: 0.93, cheek: 1.00, jaw: 0.93, chin: 0.76, chinLen: 1.00, square: 0.15, hollow: 0.10, foreheadH: 1.00, chinProj: 1.00, depth: 1.00 },
  topType: 'tee', top: 0xf6f0e2, accent: 0x2e3b2c, hem: null, pattern: 'plain', text: null,
  bottomType: 'shorts', bottom: 0x33527e, shoe: 0xb23a30, shoeType: 'shoes',
};

export function buildCharacter(opts = {}) {
  const o = { ...DIMAS_V15, ...opts };
  const SKIN = o.skin, SKIN_D = shade(o.skin, 0.82);
  const HAIR = o.old && !opts.hair ? 0x9a938a : o.hair;
  const TOP = o.top, ACC = o.accent, BOT = o.bottom, BOT_D = shade(o.bottom, 0.8), BOT_L = shade(o.bottom, 1.18);
  const longSleeve = ['shirt', 'hoodie', 'batik', 'blouse-long'].includes(o.topType);
  // Perempuan muda/dewasa: lebih feminin/sexy tapi sopan (user 2026-12-20
  // 11:09 WIB "Yang character wanitanya kok nggak ada yang sexy") — pinggang
  // ramping, pinggul berisi, dada terbentuk halus di balik pakaian, wajah
  // cantik rata, outfit pas badan. Ibu tua (old) tidak diubah.
  const fem = o.female && !o.old;
  const root = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 1.18; root.add(hips);

  // ---- pinggul bawahan ----
  const hipMat = o.bottomType === 'dress' ? TOP : BOT;
  add(hips, profileGeo(fem ? [
    [-0.22, 0.33, 0.25], [-0.14, 0.42, 0.31], [-0.02, 0.44, 0.322],
    [0.10, 0.428, 0.312], [0.22, 0.40, 0.295], [0.30, 0.368, 0.272],
  ] : [
    [-0.13, 0.28, 0.21], [-0.06, 0.40, 0.30], [0.04, 0.435, 0.33],
    [0.14, 0.43, 0.325], [0.24, 0.405, 0.305], [0.30, 0.38, 0.285],
  ], { flatFront: 0.55, ripple: 0.008, rippleFreq: 9 }), hipMat, 0, 0, 0, 0.96);
  if (o.bottomType === 'skirt' || o.bottomType === 'dress' || o.bottomType === 'skirt-short') {
    const skirtC = o.bottomType === 'dress' ? TOP : BOT;
    const skirtD = o.bottomType === 'dress' ? shade(TOP, 0.82) : BOT_D;
    const short = o.bottomType === 'skirt-short';
    add(hips, profileGeo(short ? [
      [-0.44, 0.515, 0.42], [-0.32, 0.50, 0.405], [-0.14, 0.475, 0.378],
      [0.05, 0.44, 0.34], [0.24, 0.40, 0.30],
    ] : fem ? [
      [-0.62, 0.50, 0.41], [-0.45, 0.49, 0.395], [-0.20, 0.472, 0.375],
      [0.05, 0.44, 0.34], [0.24, 0.40, 0.30],
    ] : [
      [-0.62, 0.535, 0.435], [-0.45, 0.515, 0.415], [-0.20, 0.485, 0.385],
      [0.05, 0.45, 0.348], [0.24, 0.41, 0.31],
    ], { ripple: 0.008, rippleFreq: 9 }), skirtC, 0, 0, 0, 0.96);
    add(hips, profileGeo(short
      ? [[-0.47, 0.53, 0.435], [-0.425, 0.525, 0.43], [-0.38, 0.515, 0.42]]
      : [[-0.65, 0.515, 0.425], [-0.60, 0.51, 0.42], [-0.55, 0.50, 0.41]]), skirtD, 0, 0, 0, 0.96).castShadow = false;
    if (o.bottomType === 'dress') // sabuk pinggang dress
      add(hips, profileGeo([[0.16, 0.448, 0.338], [0.23, 0.44, 0.33], [0.30, 0.42, 0.315]]), ACC, 0, 0, 0, 0.9).castShadow = false;
  } else {
    add(hips, profileGeo([[0.0, 0.448, 0.342], [0.07, 0.452, 0.345], [0.15, 0.44, 0.335]]), BOT_D, 0, 0, 0, 0.96).castShadow = false;
    taperTube(hips, [[0, 0.14, 0.34], [0, 0.0, 0.345], [0, -0.16, 0.315]], [0.012, 0.012, 0.01], BOT_D);
    [-1, 1].forEach(s => taperTube(hips, [[0.16 * s, 0.14, 0.335], [0.30 * s, 0.08, 0.285], [0.385 * s, -0.02, 0.215]],
      [0.014, 0.014, 0.012], BOT_D));
  }

  // ---- torso: slope bahu halus menyatu (tanpa tonjolan pundak) ----
  const torso = new THREE.Group(); torso.position.y = 0.1; hips.add(torso);
  const waistRx = o.female ? 0.385 : 0.415, chestRx = o.female ? 0.465 : 0.485;
  // catatan: torso fem memakai profil khusus di bawah (pinggang 0,365)
  const bulkTop = o.topType === 'hoodie' ? 1.06 : 1;
  {
    // Slope bahu v8: dari dada ke leher satu garis landai bersih, titik-titik
    // atas dirapatkan supaya tidak ada patahan leher -> bahu -> lengan.
    const pts = (fem ? [
      [-0.12, 0.452, 0.345, 0], [-0.02, 0.462, 0.352, 0], [0.14, 0.425, 0.325, -0.005],
      [0.36, 0.368, 0.29, -0.01], [0.56, 0.425, 0.335, 0.01], [0.78, 0.475, 0.385, 0.035],
      [0.92, 0.468, 0.36, 0.02], [1.02, 0.462, 0.34, 0.01], [1.10, 0.422, 0.308, 0.005],
      [1.17, 0.335, 0.265, 0], [1.22, 0.24, 0.21, 0], [1.26, 0.185, 0.172, 0],
    ] : [
      [-0.12, 0.475, 0.362, 0], [-0.02, 0.50, 0.38, 0], [0.14, 0.48, 0.37, 0],
      [0.36, waistRx + 0.022, 0.345, 0], [0.58, 0.478, 0.37, 0], [0.80, chestRx + 0.02, 0.385, 0],
      [0.93, 0.495, 0.375, 0], [1.02, 0.50, 0.362, 0], [1.10, 0.45, 0.33, 0],
      [1.17, 0.358, 0.285, 0], [1.22, 0.252, 0.218, 0], [1.26, 0.192, 0.178, 0],
    ]).map(([y, rx, rz, cz]) => [y, rx * bulkTop, rz * bulkTop, cz]);
    const geo = profileGeo(pts, { ripple: 0.007, rippleFreq: 8, rippleY: [0.22, 0.30] });
    const tex = topTexture(o);
    const mat = tex ? new THREE.MeshLambertMaterial({ map: tex, roughness: 0.96, metalness: 0 }) : MAT(TOP, 0.96);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true; m.receiveShadow = true; torso.add(m);
  }
  add(torso, profileGeo(fem
    ? [[-0.125, 0.484, 0.372], [-0.05, 0.49, 0.376], [0.03, 0.48, 0.368]]
    : [[-0.125, 0.49, 0.375], [-0.05, 0.512, 0.39], [0.03, 0.514, 0.392]]),
    o.hem || shade(TOP, 0.9), 0, 0, 0, 0.96).castShadow = false;
  // dada terbentuk halus dari profil torso (cz maju di dada), tanpa tempelan
  if (o.topType === 'hoodie') {
    const hood = ell(torso, 0.24, shade(TOP, 0.88), 0, 1.16, -0.20, 1.05, 0.85, 0.75, 0.96); hood.rotation.x = 0.35;
    ell(torso, 0.20, shade(TOP, 0.92), 0, 0.16, 0.33, 1.25, 0.75, 0.42, 0.96); // kantong kanguru rata
    [-0.07, 0.07].forEach(x => taperTube(torso, [[x, 1.14, 0.27], [x * 1.3, 0.94, 0.385], [x * 1.5, 0.78, 0.395]],
      [0.014, 0.014, 0.012], ACC));
  }
  if (['shirt', 'batik'].includes(o.topType)) {
    taperTube(torso, [[0, 1.16, 0.30], [0, 0.8, 0.398], [0, 0.36, 0.358], [0, 0.02, 0.392]],
      [0.011, 0.011, 0.011, 0.01], shade(TOP, 0.72));
    [1.02, 0.82, 0.62, 0.42, 0.22].forEach(y => {
      const z = y > 0.7 ? 0.40 : 0.375;
      ell(torso, 0.021, ACC, 0, y, z, 1, 1, 0.35, 0.8).castShadow = false; // kancing rata
    });
    ell(torso, 0.09, shade(TOP, 0.93), -0.22, 0.78, 0.35, 1, 1.1, 0.16, 0.96).castShadow = false; // saku dada rata
  }
  const collar = add(torso, new THREE.TorusGeometry(0.192, 0.042, 14, 36),
    o.topType === 'tee' ? ACC : shade(TOP, 0.85), 0, 1.24, 0.01, 0.96);
  collar.rotation.x = Math.PI / 2 - 0.10; collar.scale.set(1, 0.86, 1);

  // ---- kaki ----
  function leg(side) {
    const hip = new THREE.Group(); hip.position.set(0.21 * side, -0.10, 0); hips.add(hip);
    add(hip, profileGeo([
      [-0.62, 0.115, 0.115], [-0.50, 0.14, 0.14], [-0.30, 0.168, 0.164],
      [-0.08, 0.182, 0.174], [0.06, 0.174, 0.165], [0.14, 0.14, 0.136],
    ]), SKIN, 0, 0, 0, 0.88);
    if (o.bottomType === 'shorts') {
      add(hip, profileGeo([
        [-0.40, 0.186, 0.186], [-0.34, 0.203, 0.20], [-0.18, 0.22, 0.215],
        [-0.02, 0.23, 0.222], [0.08, 0.222, 0.212], [0.16, 0.18, 0.174],
      ], { ripple: 0.01, rippleFreq: 7, rippleY: [-0.36, 0.22] }), BOT, 0, 0, 0, 0.96);
      add(hip, profileGeo([[-0.425, 0.192, 0.192], [-0.385, 0.20, 0.20], [-0.33, 0.205, 0.203]]), BOT_D, 0, 0, 0, 0.96);
      taperTube(hip, [[0, -0.04, 0.228], [0, -0.20, 0.222], [0, -0.34, 0.206]], [0.011, 0.011, 0.009], BOT_L);
      taperTube(hip, [[0.16 * side, -0.02, 0.155], [0.20 * side, -0.14, 0.105], [0.205 * side, -0.26, 0.055]],
        [0.012, 0.012, 0.01], BOT_D);
    } else if (o.bottomType === 'long') {
      add(hip, profileGeo([
        [-0.60, 0.162, 0.162], [-0.48, 0.182, 0.178], [-0.28, 0.213, 0.208],
        [-0.06, 0.225, 0.22], [0.08, 0.218, 0.21], [0.16, 0.18, 0.174],
      ], { ripple: 0.008, rippleFreq: 7 }), BOT, 0, 0, 0, 0.96);
      taperTube(hip, [[0, -0.04, 0.228], [0, -0.30, 0.216], [0, -0.52, 0.182]], [0.01, 0.01, 0.009], BOT_L);
    }
    const knee = new THREE.Group(); knee.position.y = -0.56; hip.add(knee);
    if (o.bottomType !== 'long') ell(knee, 0.125, SKIN, 0, -0.01, 0.01, 1, 1, 1, 0.88);
    add(knee, profileGeo(o.bottomType === 'long' ? [
      [-0.56, 0.112, 0.112], [-0.46, 0.132, 0.132], [-0.28, 0.158, 0.154],
      [-0.08, 0.155, 0.15], [0.05, 0.142, 0.137],
    ] : [
      [-0.56, 0.095, 0.095], [-0.46, 0.115, 0.115], [-0.28, 0.142, 0.138],
      [-0.08, 0.138, 0.133], [0.05, 0.125, 0.12],
    ]), o.bottomType === 'long' ? BOT : SKIN, 0, 0, 0, 0.9);
    if (o.bottomType === 'long')
      add(knee, profileGeo([[-0.575, 0.12, 0.12], [-0.53, 0.124, 0.124], [-0.48, 0.13, 0.13]]), BOT_D, 0, 0, 0, 0.96);
    const ankle = new THREE.Group(); ankle.position.y = -0.54; knee.add(ankle);
    ell(ankle, 0.075, SKIN, 0, 0.01, 0, 1, 1, 1, 0.88);
    if (o.shoeType === 'heels') {
      sculpt(ankle, 0.15, o.shoe, 0, -0.10, 0.07, (x, y, z) => [x * 0.82, Math.max(y * 0.8, -0.055), z * 1.5], 0.7);
      ell(ankle, 0.055, shade(o.shoe, 0.8), 0, -0.16, -0.075, 0.8, 1.15, 0.8, 0.7); // hak wedges
      ell(ankle, 0.075, SKIN, 0, -0.045, 0.10, 0.9, 0.7, 1.3, 0.88);
    } else if (o.shoeType === 'sandals') {
      sculpt(ankle, 0.15, 0x6e4a2f, 0, -0.135, 0.07, (x, y, z) => [x * 0.9, Math.max(y, -0.03) * 0.42, z * 1.55], 0.95);
      sculpt(ankle, 0.135, SKIN, 0, -0.085, 0.08, (x, y, z) => [x * 0.85, Math.max(y * 0.7, -0.05), z * 1.45], 0.88);
      taperTube(ankle, [[-0.085, -0.045, 0.10], [0, -0.01, 0.13], [0.085, -0.045, 0.10]], [0.02, 0.022, 0.02], 0x8a5a36);
      taperTube(ankle, [[0, -0.02, 0.13], [0, -0.07, 0.22]], [0.016, 0.014], 0x8a5a36);
    } else {
      sculpt(ankle, 0.16, 0xf2ede2, 0, -0.115, 0.07, (x, y, z) => [x * 0.92, Math.max(y, -0.035) * 0.55, z * 1.55], 0.9);
      sculpt(ankle, 0.155, o.shoe, 0, -0.045, 0.06, (x, y, z) => {
        const toe = z > 0.05 ? 1 - (z - 0.05) * 1.1 : 1;
        return [x * 0.9, Math.max(y * toe, -0.06), z * 1.5];
      }, 0.88);
      ell(ankle, 0.085, shade(o.shoe, 1.12), 0, -0.055, 0.245, 1.05, 0.62, 0.9, 0.88);
      [0.0, 0.075, 0.15].forEach((z, i) => {
        taperTube(ankle, [[-0.065, 0.045 - i * 0.014, z], [0, 0.062 - i * 0.014, z + 0.012], [0.065, 0.045 - i * 0.014, z]],
          [0.015, 0.016, 0.015], 0xf7ead2, { rough: 0.9 });
      });
    }
    return { hip, knee, ankle };
  }
  const legL = leg(-1), legR = leg(1);

  // ---- lengan v8: pundak natural tuntas (user: "pundaknya jelek") ----
  // Pivot bahu digeser MASUK (0,51 -> 0,455; fem 0,435) dan lengan baju
  // dirampingkan ELIPS (rx < rz) mengikuti lengan atas: tidak ada lagi
  // gembungan bantalan/puff sleeve, garis bahu mengalir dari slope torso
  // turun ke lengan dalam satu slope. Jarak aman kain-kulit v7 dipertahankan
  // (radius kain selalu >= kulit + ~0,02) supaya baju tidak kepotong badan.
  function arm(side) {
    const shX = fem ? 0.435 : 0.455;
    const sh = new THREE.Group(); sh.position.set(shX * side, 1.04, 0.01); torso.add(sh);
    const slv = fem ? 0.92 : 1; // lengan baju perempuan lebih ramping
    const sleeveEnd = longSleeve ? -1.00 : -0.42;
    const sleevePts = (longSleeve ? [
      [-1.02, 0.118, 0.128], [-0.88, 0.13, 0.14], [-0.66, 0.14, 0.152],
      [-0.44, 0.15, 0.164], [-0.20, 0.156, 0.172], [-0.02, 0.152, 0.17],
      [0.06, 0.142, 0.158], [0.12, 0.118, 0.132], [0.17, 0.075, 0.088],
    ] : [
      [-0.42, 0.148, 0.164], [-0.32, 0.154, 0.17], [-0.16, 0.158, 0.174],
      [-0.02, 0.152, 0.17], [0.06, 0.142, 0.158], [0.12, 0.118, 0.132], [0.17, 0.075, 0.088],
    ]).map(([y, rx, rz]) => [y, rx * slv * bulkTop, rz * slv * bulkTop]);
    add(sh, profileGeo(sleevePts,
      { ripple: 0.008, rippleFreq: 6, rippleY: [sleeveEnd + 0.06, 0.2] }), TOP, 0, 0, 0, 0.96);
    add(sh, profileGeo((longSleeve
      ? [[-1.035, 0.124, 0.134], [-0.99, 0.13, 0.14], [-0.94, 0.136, 0.146]]
      : [[-0.435, 0.154, 0.17], [-0.39, 0.158, 0.174], [-0.345, 0.16, 0.176]])
      .map(([y, rx, rz]) => [y, rx * slv * bulkTop, rz * slv * bulkTop])),
      o.topType === 'tee' ? ACC : shade(TOP, 0.85), 0, 0, 0, 0.96).castShadow = false;
    // lengan kulit di bawah lengan baju (warna sama persis wajah); pusat sama
    // dengan lengan baju, radius lebih kecil -> tidak menembus kain.
    // siku menyatu v14 (cacat #5): profil lengan atas memanjang MELEWATI
    // pivot siku dan profil lengan bawah naik melewatinya, bola sendi
    // lebih besar, plus jembatan kulit di belakang siku yang ikut
    // lengan bawah — saat menekuk tidak ada celah/segmen terpisah
    // seperti boneka (v13 ada takik kosong di belakang siku).
    const armC = longSleeve ? TOP : SKIN;
    add(sh, profileGeo([
      [-0.84, 0.082, 0.09], [-0.74, 0.102, 0.11], [-0.60, 0.126, 0.136], [-0.46, 0.136, 0.148],
      [-0.30, 0.132, 0.144], [-0.10, 0.118, 0.13],
    ].map(([y, rx, rz]) => [y, rx * (fem ? 0.92 : 1), rz * (fem ? 0.92 : 1)])),
      armC, 0, 0, 0, 0.9);
    const elbow = new THREE.Group(); elbow.position.set(0.012 * side, -0.68, 0); sh.add(elbow);
    ell(elbow, 0.116, armC, 0, -0.01, -0.008, 0.98, 1.32, 1.02, 0.9);
    taperTube(elbow, [[0, 0.22, -0.030], [0, 0.04, -0.052], [0, -0.16, -0.028], [0, -0.30, -0.005]],
      [0.096, 0.112, 0.108, 0.096].map(r => r * (fem ? 0.92 : 1)), armC, { rough: 0.9 });
    add(elbow, profileGeo([
      [-0.54, 0.082, 0.088], [-0.46, 0.096, 0.103], [-0.38, 0.112, 0.12],
      [-0.20, 0.13, 0.14], [-0.04, 0.122, 0.132], [0.06, 0.108, 0.117], [0.14, 0.088, 0.096],
    ].map(([y, rx, rz]) => [y, rx * (fem ? 0.92 : 1), rz * (fem ? 0.92 : 1)])),
      armC, 0, 0, 0, 0.9);
    const wrist = new THREE.Group(); wrist.position.y = -0.48; elbow.add(wrist);
    ell(wrist, 0.088, SKIN, 0, 0, 0, 1, 1.18, 0.92, 0.88);
    // TANGAN BULAT tanpa jari terpisah (pilihan user 2026-12-20 10:57 WIB):
    // satu bentuk organik membulat (mitten halus) — pangkal menyatu ke
    // pergelangan, melebar halus di tengah, ujung membulat penuh. Tidak ada
    // jari terpisah, celah antar jari, maupun kuku. Grup dalam tetap diputar
    // 180° di Y -> sisi telapak menghadap ke BELAKANG, punggung tangan yang
    // terlihat dari depan; sisi telapak sedikit lebih rata, punggung tangan
    // sedikit lebih cembung. Wrist luar bebas dirotasi animasi-core untuk
    // gestur/bawa barang; bentuk bulat ini memeluk pegangan karung/ember
    // tanpa terlihat patah. handAnchor dipertahankan untuk pegangan prop.
    const hand = new THREE.Group(); hand.rotation.y = Math.PI; wrist.add(hand);
    sculpt(hand, 0.115, SKIN, 0, -0.155, 0.002, (x, y, z) => {
      const t = THREE.MathUtils.clamp(-y / 0.115, -1, 1); // 1 = ujung bawah
      // lebar: sempit di pergelangan, melebar di pangkal jari, membulat di ujung
      const widen = 0.92 + 0.24 * Math.max(0, 1 - Math.abs(t - 0.25) * 1.6);
      // ujung sedikit melengkung ke arah telapak (+z lokal = ke belakang)
      const curl = 0.030 * Math.max(0, t) ** 2;
      return [x * widen, y * 1.58, z * (z > 0 ? 0.60 : 0.80) + curl];
    }, 0.88);
    // ibu jari: tonjolan halus MENYATU di sisi dalam, bukan jari terpisah —
    // membantu baca pegangan saat membawa barang.
    const thumb = new THREE.Group(); thumb.position.set(0.088 * side, -0.10, 0.030); hand.add(thumb);
    thumb.rotation.z = -0.55 * side;
    ell(thumb, 0.052, SKIN, 0, -0.045, 0, 0.72, 1.35, 0.72, 0.88);
    const fingers = []; // sengaja kosong: tidak ada jari terpisah (API v5 dipertahankan)
    const handAnchor = new THREE.Object3D(); handAnchor.position.set(0, -0.13, -0.03); wrist.add(handAnchor);
    return { sh, elbow, wrist, hand, fingers, thumb, handAnchor };
  }
  const armL = arm(-1), armR = arm(1);

  // ---- leher + kepala ----
  add(torso, profileGeo([[1.06, 0.31, 0.26], [1.18, 0.21, 0.185], [1.32, 0.16, 0.155], [1.48, 0.155, 0.15]]),
    o.hairStyle === 'hijab' ? (o.hijab || ACC) : SKIN, 0, 0, 0, 0.9);
  const headG = new THREE.Group(); headG.position.y = 1.52; torso.add(headG);
  const head = new THREE.Group(); head.scale.setScalar(1.15); headG.add(head);
  // ---- bentuk wajah beda-beda tiap karakter (user: "Beda-beda tiap
  // karakter") ---- parameter face mendeformasi siluet kepala: width/height
  // keseluruhan, forehead/cheek/jaw/chin = lebar relatif di tiap ketinggian
  // wajah, chinLen = panjang dagu, square = rahang kotak (dasar rahang rata).
  const F = { width: 1, height: 1, forehead: 1, temple: null, cheek: 1, jaw: 0.92, chin: 0.76, chinLen: 1, square: 0, hollow: 0, foreheadH: 1, chinProj: 1, depth: 1, ...(o.face || {}) };
  if (F.temple == null) F.temple = F.forehead * 0.96;
  head.position.y = 0.03 + (F.height * F.chinLen - 1) * 0.10;
  // v13: profil lebar berstruktur — pelipis lebih sempit, tulang pipi
  // terlebar, sudut rahang terbentuk, dagu menyempit membulat. Bukan satu
  // siluet telur lurus dari dahi ke dagu seperti v12.
  // v15: anchor siluet dipertegas — pelipis, dahi, tulang pipi, cekungan
  // pipi, sudut rahang, dagu masing-masing punya lebar sendiri yang
  // benar-benar terbaca, bukan variasi ±3% seperti v14.
  const faceAnchors = [
    [1.0, F.forehead * 0.86], [0.80, F.temple], [0.54, F.forehead],
    [0.28, (F.forehead + F.cheek) / 2 * 0.99], [0.02, F.cheek],
    [-0.28, (F.cheek + F.jaw) / 2 * (1 - 0.10 * F.hollow)], [-0.55, F.jaw],
    [-0.80, (F.jaw + F.chin) / 2], [-0.95, F.chin], [-1.0, F.chin * 0.80],
  ];
  const faceProfile = ny => {
    // v15: kompresi dilonggarkan jauh (v14 0,70+0,30f membuat semua
    // kepala terbaca bulat sama — protes user). 0,30+0,70f menjaga dagu
    // tidak runcing gasing tapi beda siluet antar karakter nyata.
    // (Putaran 1 0,30+0,70f kebablasan: Joko/Bu Lastri pancake.)
    const soft = f => 0.42 + 0.58 * f;
    for (let i = 0; i < faceAnchors.length - 1; i++) {
      const [y1, f1] = faceAnchors[i], [y2, f2] = faceAnchors[i + 1];
      if (ny <= y1 && ny >= y2) {
        const t = (y1 - ny) / Math.max(0.0001, y1 - y2);
        return soft(f1 + (f2 - f1) * (0.5 - 0.5 * Math.cos(t * Math.PI)));
      }
    }
    return soft(ny > 1 ? F.forehead * 0.86 : F.chin * 0.80);
  };
  const headCY = 0.3; // pusat kepala lokal
  // profil samping v14 (cacat #4): struktur dahi -> lekuk mata -> hidung
  // -> bawah hidung -> bibir -> dagu dibentuk dari deformasi geometri
  // halus di garis tengah wajah. Dari DEPAN tetap rata (tonjolan hanya
  // punggung hidung sempit natural, bukan fitur bola menonjol — aturan
  // lama user dijaga); dari SAMPING siluetnya terbaca wajah manusia.
  const profileZ = (x, ny) => {
    const g = (cy, sy, sx, amt) => amt * Math.exp(-(((ny - cy) / sy) ** 2) - ((x / sx) ** 2));
    return g(0.48, 0.26, 0.34, 0.012)    // dahi
      + g(0.20, 0.13, 0.30, 0.007)       // alis
      + g(0.02, 0.12, 0.30, -0.009)      // lekuk mata
      + g(-0.12, 0.14, 0.11, 0.020)      // pangkal/batang hidung
      + g(-0.31, 0.13, 0.105, 0.046)     // ujung hidung
      + g(-0.44, 0.09, 0.13, -0.012)     // bawah hidung
      + g(-0.53, 0.09, 0.15, 0.020)      // bibir atas
      + g(-0.61, 0.06, 0.15, -0.009)     // garis mulut
      + g(-0.69, 0.09, 0.15, 0.021)      // bibir bawah
      + g(-0.80, 0.09, 0.19, -0.007)     // lekuk bawah bibir
      + g(-0.76, 0.18, 0.24, 0.028 * F.chinProj) // rahang bawah
      + g(-0.90, 0.20, 0.22, 0.048 * F.chinProj); // dagu maju (v15: per karakter)
  };
  // volume wajah halus: pipi berisi wajar, dagu sedikit maju, rongga mata
  // sangat dangkal — struktur terbaca tanpa fitur menonjol keluar.
  const faceBulge = (x, ny) => {
    const ax = Math.abs(x) / 0.47;
    const cheek = Math.exp(-(((ax - 0.58) / 0.30) ** 2) - (((ny + 0.10) / 0.32) ** 2)) * 0.014;
    const chin = Math.exp(-((x / 0.20) ** 2) - (((ny + 0.90) / 0.20) ** 2)) * 0.014;
    const brow = Math.exp(-((x / 0.34) ** 2) - (((ny - 0.42) / 0.20) ** 2)) * 0.008;
    const socket = Math.exp(-(((ax - 0.38) / 0.24) ** 2) - (((ny - 0.16) / 0.20) ** 2)) * -0.007;
    return cheek + chin + brow + socket;
  };
  sculpt(head, 0.47, SKIN, 0, headCY, 0, (x, y, z) => {
    const ny = THREE.MathUtils.clamp(y / 0.47, -1, 1);
    const ax = Math.abs(x) / 0.47;
    // sudut rahang + tulang pipi sedikit ditegaskan di sisi wajah
    // v15: sudut rahang + tulang pipi ditegaskan di sisi wajah (v14
    // dorongannya 0,012/0,006 — tidak terbaca sama sekali), pipi cekung
    // ditarik masuk di bawah tulang pipi untuk wajah kurus/tua.
    const sideBoost = 1
      + Math.exp(-(((ny + 0.55) / 0.18) ** 2)) * (ax ** 3) * (0.030 + 0.075 * F.square) * F.jaw
      + Math.exp(-(((ny - 0.02) / 0.20) ** 2)) * (ax ** 3) * 0.028 * F.cheek
      - Math.exp(-(((ny + 0.30) / 0.16) ** 2)) * (ax ** 2) * 0.11 * F.hollow;
    let nx = x * 0.92 * F.width * faceProfile(ny) * sideBoost;
    // v13: bagian bawah wajah sedikit dipendekkan (x0,95) dan atas
    // dipertahankan (x1,08) — v12 memanjangkan seluruh kepala x1,12
    // sehingga area bawah mulut kosong panjang dan wajah terbaca telur.
    // (Putaran 1 x0,82 kebablasan: wajah pendek-lebar belah ketupat.)
    let ny2 = y * (y >= 0 ? 1.10 : 0.98) * F.height;
    // v15: tinggi dahi per karakter — bagian atas wajah memanjang/
    // memendek di atas garis mata tanpa menggeser fitur.
    if (ny > 0.22) ny2 += (ny - 0.22) * 0.47 * 0.30 * (F.foreheadH - 1);
    if (y < 0) ny2 *= 1 + (F.chinLen - 1) * Math.min(1, -ny * 1.4); // dagu memanjang/memendek
    if (F.square && ny < -0.82) { // rahang kotak: dasar rahang diratakan
      const yBot = -0.47 * 0.98 * F.height * F.chinLen;
      ny2 = Math.max(ny2, yBot * (1 - 0.16 * F.square));
    }
    let nz = z * 0.94 * F.depth; // v15: kedalaman kepala per karakter
    if (z > 0) nz += faceBulge(x, ny) * (z / 0.47)
      + profileZ(x, ny) * Math.pow(Math.max(0, z / 0.47), 1.5); // struktur profil v14
    return [nx, ny2, nz];
  }, 0.88);
  // permukaan wajah depan (untuk menempel fitur rata mengikuti bentuk baru)
  const surfZ = (x, yHead) => {
    const dyRaw = yHead - headCY;
    const dy = dyRaw >= 0
      ? dyRaw / (0.47 * 1.10 * F.height)
      : dyRaw / (0.47 * 0.98 * F.height * (0.7 + 0.3 * F.chinLen));
    const rx = 0.47 * 0.92 * F.width * faceProfile(THREE.MathUtils.clamp(dy, -1, 1));
    const q = 1 - (x / Math.max(0.05, rx)) ** 2 - dy * dy;
    const base = 0.47 * 0.94 * F.depth * Math.sqrt(Math.max(0.02, q));
    return base + faceBulge(x, THREE.MathUtils.clamp(dy, -1, 1)) * Math.min(1, base / 0.44)
      + profileZ(x, THREE.MathUtils.clamp(dy, -1, 1)) * Math.pow(Math.min(1, base / 0.44), 1.5);
  };
  if (o.hairStyle !== 'hijab') {
    // telinga v14 (cacat #3): bentuk telinga pipih menempel sisi kepala,
    // lebih besar dan memanjang vertikal, pusat agak KE BELAKANG dari
    // garis tengah kepala sejajar mata-hidung — bukan knob bola kecil
    // yang nongol di pipi seperti v13. Lekuk dalam gelap tipis di sisi
    // luar supaya terbaca telinga dari samping.
    const earX = 0.47 * 0.92 * F.width * faceProfile(-0.15) - 0.026;
    [-1, 1].forEach(s => {
      const earY = headCY - 0.07 + (F.height - 1) * 0.08;
      const ear = ell(head, 0.108, SKIN, earX * s, earY, -0.070,
        0.30, 1.05 * (0.9 + 0.1 * F.height), 0.68, 0.88);
      ear.rotation.x = 0.10; // daun telinga sedikit miring natural
      const inner = ell(head, 0.052, shade(SKIN, 0.72), (earX + 0.006) * s, earY + 0.012, -0.063,
        0.18, 0.95, 0.62, 0.9);
      inner.rotation.x = 0.10; inner.castShadow = false;
      // rim helix: garis tepi telinga supaya terbaca telinga, bukan oval polos
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.060, 0.013, 8, 24),
        new THREE.MeshLambertMaterial({ color: shade(SKIN, 0.94), roughness: 0.88 }));
      rim.position.set((earX + 0.020) * s, earY + 0.006, -0.068);
      rim.rotation.y = Math.PI / 2; rim.rotation.x = 0.10;
      rim.scale.set(1, 1.38, 0.82); rim.castShadow = false; head.add(rim);
    });
  }

  // rambut / hijab / topi — diskala mengikuti bentuk kepala baru supaya
  // tidak kepotong/melayang di wajah lebar/sempit/panjang/pendek.
  const hair = new THREE.Group();
  hair.position.y = 0.32 + (F.height - 1) * 0.38 + (F.foreheadH - 1) * 0.07;
  // v15: rambut mengikuti lebar/tinggi/kedalaman kepala jauh lebih setia
  // (v14 skala x 0,55+0,45w meredam beda lebar kepala jadi massa seragam).
  hair.scale.set(F.width * (0.90 + 0.10 * F.cheek), 0.70 + 0.30 * F.height + 0.10 * (F.foreheadH - 1), F.depth);
  head.add(hair);
  // Rambut RATA MENYATU tanpa potongan terlihat (user 2026-12-20 11:26 WIB):
  // tiap gaya dibangun dari sedikit massa halus besar bertone sama yang
  // saling menembus dalam, jadi tidak ada garis potongan untaian/clump dan
  // tepi poni/samping/ekor bersih rata. Kesan helai hanya dari tekstur
  // sangat halus + sheen di permukaan.
  // arah aliran tekstur helai mengikuti gaya sisiran tiap karakter
  const FLOW = { mullet: 'sapu', quiff: 'sapu', bun: 'sapu', curtain: 'belah',
    curly: 'keriting', cap: 'lurus', crop: 'lurus', ponytail: 'lurus',
    wolf: 'lurus', long: 'lurus' }[o.hairStyle] || 'lurus';
  // fade samping v14: gaya pendek (mullet/crop/quiff/curly) sisi naik
  // membuka telinga; gaya panjang fade ringan saja (panel samping menutup).
  const FADE = { mullet: 1, crop: 1, quiff: 0.95, curly: 0.9, cap: 0.7,
    curtain: 0.4, wolf: 0.35, ponytail: 0.45, bun: 0.5, long: 0.3 }[o.hairStyle] ?? 0.5;
  const cap = (tone = 0.96, y = 0.19, z = -0.055, sx = 0.965, sy = 0.90, sz = 0.985) =>
    hairCap(hair, HAIR, { tone, y, z, sx, sy, sz, flow: FLOW, fade: FADE });
  const mass = (r, x, y, z, sx, sy, sz, tone = 0.97) => hairEll(hair, r, HAIR, x, y, z, sx, sy, sz, tone, FLOW);
  const backMass = (y = 0.02, sy = 0.95, z = -0.33) => mass(0.35, 0, y, z, 1.0, sy, 0.56, 0.96);
  const sidePanels = (y = -0.06, sy = 1.30, z = -0.08, sz = 0.95, sx = 0.23) => [-1, 1].forEach(side =>
    mass(0.20, side * 0.44, y, z - 0.04, sx, sy, sz, 0.96));

  if (o.hairStyle === 'hijab') {
    const HC = o.hijab || ACC;
    ell(hair, 0.50, HC, 0, 0.10, -0.10, 0.98, 1.06, 0.98, 0.96);            // kubah hijab
    ell(hair, 0.46, HC, 0, -0.28, -0.12, 1.02, 0.80, 0.92, 0.96);           // drape leher/bahu belakang
    add(hair, profileGeo([[-0.78, 0.505, 0.435], [-0.56, 0.495, 0.425], [-0.36, 0.465, 0.395]]), HC, 0, 0, -0.04, 0.96);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.045, 12, 40),
      new THREE.MeshLambertMaterial({ color: shade(HC, 0.9), roughness: 0.96 }));
    rim.position.set(0, 0.02, 0.10); rim.scale.set(0.92 * F.width, 1.08 * (0.75 + 0.25 * F.height), 0.6); rim.castShadow = true; hair.add(rim);
  } else if (o.hairStyle === 'cap') {
    // cepak abu-abu rata menyatu di bawah topi: fade gradasi halus + tengkuk pendek
    cap(0.94, 0.12, -0.05, 0.96, 0.92, 0.98);
    backMass(-0.02, 0.80, -0.32);
    const capC = o.cap || ACC;
    ell(hair, 0.50, capC, 0, 0.24, -0.03, 0.97, 0.76, 0.99, 0.95);
    const brim = ell(hair, 0.30, shade(capC, 0.85), 0, 0.31, 0.46, 1.05, 0.16, 0.85, 0.95); brim.rotation.x = 0.10;
    ell(hair, 0.045, shade(capC, 0.8), 0, 0.615, -0.03, 1, 0.7, 1, 0.95);
  } else if (o.hairStyle === 'mullet') {
    // mullet v14 (cacat #1): atas bertekstur + poni bergelombang, samping
    // fade pendek membuka telinga, ekor belakang JATUH KE TENGKUK saja
    // (bukan lembaran lurus selebar kepala sampai di bawah dagu seperti
    // v13) — massa meruncing menyempit ke bawah, menempel leher, ujung
    // lancip tidak rata (tengah lebih panjang dari sisi), tone sama
    // menyatu tanpa garis potongan.
    cap(0.96, 0.20, -0.055, 0.965, 0.94, 0.985);
    // ekor: massa profil depth konstan lalu meruncing ke ujung tengkuk
    hairProfile(hair, [
      [-0.58, 0.07, 0.045, -0.39], [-0.52, 0.19, 0.11, -0.39], [-0.40, 0.27, 0.15, -0.385],
      [-0.22, 0.325, 0.18, -0.37], [0.0, 0.34, 0.19, -0.35], [0.22, 0.315, 0.185, -0.32],
      [0.40, 0.25, 0.16, -0.28],
    ], HAIR, 0.96, FLOW);
    // ujung ekor tidak rata: tiga lancip menyatu, tengah terpanjang
    [[-0.16, -0.50], [0, -0.54], [0.16, -0.50]].forEach(([tx, ty]) => {
      const tip = mass(0.07, tx, ty, -0.39, 0.55, 1.5, 0.5, 0.96);
      tip.rotation.x = -0.08;
    });
  } else if (o.hairStyle === 'crop') {
    cap(0.96, 0.20, -0.055, 0.965, 0.94, 0.985);
    backMass(0.02, 0.85);
  } else if (o.hairStyle === 'curtain') {
    // middle part rata menyatu: belah tengah halus, panel menyapu ke samping
    cap(0.96, 0.18, -0.06, 0.97, 0.92, 0.98);
    sidePanels(-0.02, 1.05);
    backMass(0.0, 1.0);
    taperTube(hair, [[0, 0.60, 0.34], [0, 0.63, 0.05], [0, 0.58, -0.28]], [0.010, 0.012, 0.010], SKIN_D, { flat: 0.5, rough: 0.9 }).castShadow = false; // belahan tengah halus
  } else if (o.hairStyle === 'quiff') {
    // quiff rata menyatu: volume atas menyapu ke belakang, sisi fade gradasi
    cap(0.96, 0.18, -0.06, 0.96, 0.90, 0.98);
    const q = mass(0.42, 0, 0.40, 0.04, 1.0, 0.60, 0.98); q.rotation.x = -0.24;
    backMass(0.02, 0.88);
  } else if (o.hairStyle === 'bun') {
    // sanggul abu-abu rata menyatu: sapuan bersih ke belakang + sanggul halus
    cap(0.96, 0.17, -0.08, 0.96, 0.92, 0.96);
    const sweep = mass(0.41, 0, 0.36, 0.03, 1.0, 0.54, 0.90); sweep.rotation.x = 0.16;
    sidePanels(0.0, 1.05, -0.12);
    backMass(0.0, 0.92, -0.34);
    mass(0.185, 0, 0.50, -0.35, 1, 0.95, 1); // sanggul satu massa halus
  } else if (o.hairStyle === 'ponytail') {
    // kuncir tinggi rata menyatu: curtain bangs + ekor satu massa jatuh halus
    cap(0.96, 0.18, -0.06, 0.97, 0.92, 0.98);
    sidePanels(-0.02, 1.22, -0.06, 0.72, 0.21);
    mass(0.16, 0, 0.57, -0.29, 1, 0.95, 1); // pangkal kuncir
    hairProfile(hair, [
      [-0.74, 0.045, 0.04, -0.42], [-0.70, 0.095, 0.075, -0.43], [-0.38, 0.125, 0.10, -0.48],
      [0.05, 0.14, 0.11, -0.50], [0.38, 0.135, 0.11, -0.45], [0.60, 0.10, 0.09, -0.35],
    ], HAIR, 0.96, FLOW); // ekor kuncir menyatu, ujung rata bersih
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.032, 10, 22),
      new THREE.MeshLambertMaterial({ color: o.accent || 0x7e2424, roughness: 0.7 }));
    tie.position.set(0, 0.59, -0.31); tie.rotation.x = 1.15; tie.castShadow = true; hair.add(tie);
  } else if (o.hairStyle === 'wolf') {
    // wolf cut rata menyatu: curtain bangs + layer panjang jatuh satu
    // permukaan per sisi/belakang, ujung bawah bersih rata.
    cap(0.96, 0.19, -0.06, 0.97, 0.96, 0.98);
    sidePanels(-0.34, 1.85, -0.10);
    hairProfile(hair, [
      [-1.00, 0.13, 0.06, -0.33], [-0.94, 0.30, 0.13, -0.34], [-0.86, 0.375, 0.16, -0.34], [-0.55, 0.405, 0.19, -0.33],
      [-0.10, 0.41, 0.21, -0.31], [0.28, 0.37, 0.22, -0.27], [0.48, 0.28, 0.20, -0.22],
    ], HAIR, 0.96, FLOW);
  } else if (o.hairStyle === 'curly') {
    // curly crop rata menyatu: volume atas membulat penuh satu permukaan
    // (kesan keriting dari tekstur halus + siluet bervolume), fade gradasi.
    cap(0.95, 0.20, -0.05, 0.98, 0.90, 0.99);
    const vol = mass(0.44, 0, 0.36, -0.02, 1.02, 0.66, 0.98); vol.rotation.x = -0.08;
    backMass(0.04, 0.88);
  } else {
    cap(0.96, 0.18, -0.05, 0.96, 0.95, 0.98);
    sidePanels(0.0, 1.10, -0.10);
    backMass(0.0, 0.95);
    if (o.hairStyle === 'long') {
      hairProfile(hair, [
        [-0.96, 0.13, 0.06, -0.32], [-0.90, 0.30, 0.13, -0.33], [-0.82, 0.375, 0.16, -0.33], [-0.50, 0.40, 0.19, -0.32],
        [-0.05, 0.405, 0.21, -0.30], [0.30, 0.36, 0.22, -0.26],
      ], HAIR, 0.96, FLOW);
      sidePanels(-0.34, 1.80, -0.10);
    }
  }

  // ---- wajah RATA: mata/hidung/mulut tidak menonjol keluar ----
  // Posisi fitur menyesuaikan bentuk wajah baru: jarak mata mengikuti lebar
  // wajah, jarak vertikal mengikuti tinggi/dagu, z ditempel ke permukaan
  // wajah (surfZ) supaya tetap rata di wajah sempit/lebar/panjang/pendek.
  const faceY = 0.30 + (F.height - 1) * 0.14; // mata di garis tengah wajah
  const face = new THREE.Group(); face.position.y = faceY; head.add(face);
  const vUp = 0.85 + 0.15 * F.height;              // skala vertikal fitur atas
  const vLow = F.height * (0.8 + 0.2 * F.chinLen); // skala vertikal fitur bawah
  const eyeX = 0.175 * (0.32 + 0.68 * F.width);
  const eyes = [], pupils = [], brows = [];
  [-eyeX, eyeX].forEach(x => {
    const eye = new THREE.Group();
    eye.position.set(x, 0.02 * vUp, surfZ(x, faceY + 0.02 * vUp) - 0.026); face.add(eye);
    ell(eye, 0.068, 0xffffff, 0, 0, 0, 1.25, 0.92, 0.20, 0.5).castShadow = false;      // putih mata rata
    const iris = ell(eye, 0.047, 0x4a2e1c, 0, 0, 0.010, 1, 1.05, 0.28, 0.45); iris.castShadow = false;
    ell(eye, 0.02, 0x17100c, 0, 0, 0.020, 1, 1, 0.3, 0.45).castShadow = false;
    const hl = ell(eye, 0.011, 0xffffff, 0.014, 0.018, 0.028, 1, 1, 0.4, 0.3);
    hl.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); hl.castShadow = false;
    const lid = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.011, 8, 22, Math.PI * 0.95),
      new THREE.MeshLambertMaterial({ color: SKIN_D, roughness: 0.88 }));
    lid.position.set(0, 0.020, 0.020); lid.scale.set(1.32, 0.88, 0.5); lid.castShadow = false; eye.add(lid);
    if (o.female) [-0.05, 0, 0.05].forEach(dx =>
      taperTube(eye, [[dx, 0.052, 0.022], [dx * 1.25, 0.082, 0.018]], [0.007, 0.004], 0x241a12, { rough: 0.95 }).castShadow = false);
    eyes.push(eye); pupils.push(iris);
    const bw = 0.85 + 0.15 * F.width; // lebar alis mengikuti lebar wajah
    const browPts = (fem
      ? [[-0.085, 0.102], [-0.028, 0.132], [0.048, 0.127], [0.095, 0.099]]
      : [[-0.080, 0.099], [-0.022, 0.124], [0.048, 0.120], [0.090, 0.097]])
      .map(([dx, dy]) => {
        const px = x + dx * bw, py = dy * vUp;
        return [px, py, surfZ(px, faceY + py) - 0.006];
      });
    const brow = taperTube(face, browPts,
      fem ? [0.009, 0.014, 0.013, 0.007] : [0.012, 0.018, 0.017, 0.010], o.old ? 0x8a8378 : HAIR, { flat: 0.55, rough: 0.95 });
    brow.castShadow = false; brows.push(brow);
  });
  // hidung: bayangan bentuk sangat tipis, hampir rata dengan wajah
  const noseY = -0.110 * vLow;
  ell(face, 0.048, shade(SKIN, 0.92), 0, noseY, surfZ(0, faceY + noseY) - 0.034, 0.62, 1.55 * vLow, 0.30, 0.88).castShadow = false;
  [-0.030, 0.030].forEach(x => {
    const ny3 = -0.172 * vLow;
    ell(face, 0.014, shade(SKIN, 0.72), x * (0.8 + 0.2 * F.width), ny3, surfZ(x, faceY + ny3) - 0.016, 1, 0.65, 0.35, 0.9).castShadow = false;
  });
  // mulut: garis rata di permukaan, tanpa bibir timbul; lebar mengikuti rahang
  if (fem) [-1, 1].forEach(sg => {
    const bx = 0.285 * F.width * (0.85 + 0.15 * F.cheek) * sg, by = -0.130 * vLow;
    ell(face, 0.075, 0xd98a72, bx, by, surfZ(bx, faceY + by) - 0.020, 1, 0.62, 0.22, 0.9).castShadow = false; // pipi merona tipis rata
  });
  const mouthW = 0.8 + 0.2 * F.jaw;
  // bibir v14 (cacat #4): dua massa bibir pipih wajar mengikuti tonjolan
  // profil — dari samping terbaca bibir atas/bawah, dari depan rata
  // lembut. Garis senyum lebih tipis dan menempel permukaan (v13 garisnya
  // menggantung di luar siluet terbaca kait kecil dari samping).
  const lipC = fem ? 0xc46a5e : shade(SKIN, 0.78);
  [[-0.228, 0.052, 0.34], [-0.272, 0.058, 0.40]].forEach(([ly0, lr, lsz]) => {
    const ly = ly0 * vLow;
    ell(face, lr, lipC, 0, ly, surfZ(0, faceY + ly) - 0.030, 1.55 * mouthW, 0.42, lsz, 0.85).castShadow = false;
  });
  const smileY = -0.180 * vLow; // pusat busur; garis mulut ~0,085 di bawahnya
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.095, fem ? 0.013 : 0.011, 8, 24, Math.PI * 0.8),
    new THREE.MeshLambertMaterial({ color: fem ? 0xa84a44 : 0x74452f, roughness: 0.8 }));
  smile.position.set(0, smileY, surfZ(0, faceY + smileY - 0.085) - 0.008); smile.rotation.z = Math.PI + Math.PI * 0.1;
  smile.scale.set(mouthW, 1, 0.32); smile.castShadow = false; face.add(smile);
  const moY = -0.205 * vLow;
  const mouthOpen = ell(face, 0.058, 0x6e3a2c, 0, moY, surfZ(0, faceY + moY) - 0.022, 1.15 * mouthW, 0.9, 0.22, 0.88);
  mouthOpen.castShadow = false; mouthOpen.visible = false;
  const tgY = -0.232 * vLow;
  const tongue = ell(face, 0.035, 0xc47a72, 0, tgY, surfZ(0, faceY + tgY) - 0.020, 1.25 * mouthW, 0.5, 0.22, 0.88);
  tongue.castShadow = false; tongue.visible = false;

  // ukuran badan berbeda: skala root, kepala dikontra-skala supaya tidak gepeng
  root.scale.set(0.92 * o.bulk, 0.92 * o.height, 0.92 * o.bulk);
  head.scale.set(1.15 / o.bulk, 1.15 / o.height, 1.15 / o.bulk);
  const userData = { hips, torso, headG, hair, legL, legR, armL, armR, eyes, pupils, brows, smile, mouthOpen, tongue, opts: o };
  userData.setExpr = name => {
    const e = { netral: [0, 0, 1], senang: [0.3, 0.02, 0.8], kaget: [0.95, 0.07, 1.18], usaha: [0.5, -0.04, 0.6], ngobrol: [0.65, 0.03, 1] }[name] || [0, 0, 1];
    mouthOpen.visible = e[0] > 0.25; tongue.visible = e[0] > 0.6; smile.visible = e[0] <= 0.4;
    mouthOpen.scale.set(1.15 * mouthW, 0.25 + e[0] * 0.9, 0.22);
    smile.scale.set(mouthW * (name === 'senang' ? 1.22 : 1), name === 'senang' ? 1.22 : 1, 0.45);
    brows.forEach((b, i) => {
      b.position.y = e[1];
      b.rotation.z = name === 'usaha' ? (i === 0 ? -0.32 : 0.32) : (name === 'kaget' ? (i === 0 ? 0.1 : -0.1) : 0);
    });
    eyes.forEach(ey => { ey.scale.set(0.75 + 0.35 * F.width, e[2] * (0.90 + 0.10 * F.height), 1); });
  };
  root.userData = userData;
  return root;
}

export function buildDimasV15() { return buildCharacter({ ...DIMAS_V15, text: 'MENYOS', hem: 0xe7dcc4 }); }
// alias kompatibilitas nama v5/v6/v7/v8/v9/v10
export const DIMAS_V14 = DIMAS_V15;
export const DIMAS_V13 = DIMAS_V15;
export const DIMAS_V12 = DIMAS_V15;
export const DIMAS_V11 = DIMAS_V15;
export const DIMAS_V10 = DIMAS_V15;
export const DIMAS_V9 = DIMAS_V15;
export const DIMAS_V8 = DIMAS_V15;
export const DIMAS_V7 = DIMAS_V15;
export const DIMAS_V6 = DIMAS_V15;
export const DIMAS_V5 = DIMAS_V15;
export const buildDimasV14 = buildDimasV15;
export const buildDimasV13 = buildDimasV15;
export const buildDimasV12 = buildDimasV15;
export const buildDimasV11 = buildDimasV15;
export const buildDimasV10 = buildDimasV15;
export const buildDimasV9 = buildDimasV15;
export const buildDimasV8 = buildDimasV15;
export const buildDimasV7 = buildDimasV15;
export const buildDimasV6 = buildDimasV15;
export const buildDimasV5 = buildDimasV15;

// Cast penduduk: outfit acak, ukuran badan beda, warna kulit bervariasi,
// dan bentuk wajah beda-beda tiap karakter (parameter face di tiap entri).
export const CAST = [
  { name: 'Sinta', female: true, hairStyle: 'hijab', hijab: 0x8a4a7e, skin: 0xc98d5f, height: 0.98, bulk: 0.92,
    face: { label: 'oval lembut', width: 0.96, height: 1.00, forehead: 0.98, temple: 0.94, cheek: 0.97, jaw: 0.86, chin: 0.70, chinLen: 1.02, square: 0, hollow: 0.05, foreheadH: 1.05, chinProj: 0.92, depth: 0.96 },
    topType: 'blouse-long', top: 0xd98aa6, accent: 0x8a4a7e, pattern: 'dots', bottomType: 'skirt', bottom: 0x6e3a5e, shoe: 0x4a3049 },
  { name: 'Raka', hairStyle: 'curtain', hair: 0x241a14, skin: 0xa96f42, height: 1.10, bulk: 0.86,
    face: { label: 'panjang kurus', width: 0.88, height: 1.12, forehead: 0.91, temple: 0.86, cheek: 0.88, jaw: 0.80, chin: 0.64, chinLen: 1.12, square: 0, hollow: 0.70, foreheadH: 1.15, chinProj: 0.95, depth: 0.92 },
    topType: 'hoodie', top: 0x3e6b8a, accent: 0xf2ede2, bottomType: 'long', bottom: 0x2e3440, shoe: 0xe8e2d4 },
  { name: 'Bu Lastri', female: true, old: true, hairStyle: 'bun', hair: 0x8d877d, skin: 0xb57a4a, height: 0.88, bulk: 1.16,
    face: { label: 'bulat pendek lembut', width: 1.08, height: 0.92, forehead: 1.01, temple: 0.99, cheek: 1.06, jaw: 0.98, chin: 0.84, chinLen: 0.88, square: 0.10, hollow: 0, foreheadH: 0.85, chinProj: 0.85, depth: 1.02 },
    topType: 'batik', top: 0x8a4a2e, accent: 0xe8c88a, pattern: 'batik', bottomType: 'skirt', bottom: 0x4a3428, shoeType: 'sandals' },
  { name: 'Pak Wiryo', old: true, hairStyle: 'cap', hair: 0x8f8a82, cap: 0x5e6b4a, skin: 0x9c6a3e, height: 0.94, bulk: 0.90,
    face: { label: 'kurus tulang pipi dagu tegas', width: 0.90, height: 1.08, forehead: 0.96, temple: 0.85, cheek: 0.94, jaw: 0.86, chin: 0.80, chinLen: 1.05, square: 0.55, hollow: 1.00, foreheadH: 1.10, chinProj: 1.20, depth: 0.94 },
    topType: 'shirt', top: 0xd8cfb8, accent: 0x6e5a3e, bottomType: 'long', bottom: 0x5a4a38, shoeType: 'sandals' },
  { name: 'Joko', hairStyle: 'quiff', hair: 0x2b1d13, skin: 0x8a5a34, height: 0.98, bulk: 1.14,
    face: { label: 'bulat penuh terlebar', width: 1.13, height: 0.94, forehead: 1.03, temple: 1.01, cheek: 1.10, jaw: 1.04, chin: 0.88, chinLen: 0.90, square: 0.05, hollow: 0, foreheadH: 0.85, chinProj: 0.88, depth: 1.05 },
    topType: 'batik', top: 0x2e5e4e, accent: 0xd8b46a, pattern: 'batik', bottomType: 'shorts', bottom: 0x3a3a42, shoe: 0x2e2e36 },
  { name: 'Rina', female: true, hairStyle: 'ponytail', hair: 0x4a2c1c, skin: 0xd9a06b, height: 0.99, bulk: 0.90,
    face: { label: 'heart dagu runcing kecil', width: 0.92, height: 1.06, forehead: 1.08, temple: 1.02, cheek: 1.00, jaw: 0.72, chin: 0.52, chinLen: 1.08, square: 0, hollow: 0.15, foreheadH: 1.10, chinProj: 0.90, depth: 0.94 },
    topType: 'blouse', top: 0xc23a3a, accent: 0x7e2424, pattern: 'plain', bottomType: 'skirt-short', bottom: 0x2e2a30, shoe: 0x8a2a2a, shoeType: 'heels' },
  { name: 'Udin', hairStyle: 'curly', hair: 0x1c130d, skin: 0x7c4f2c, height: 1.06, bulk: 0.98,
    face: { label: 'rahang kotak tegas', width: 1.04, height: 0.98, forehead: 1.03, temple: 1.01, cheek: 0.98, jaw: 1.13, chin: 1.04, chinLen: 0.96, square: 1.00, hollow: 0.10, foreheadH: 1.05, chinProj: 1.10, depth: 1.02 },
    topType: 'tee', top: 0xf2b83e, accent: 0x2e3b2c, pattern: 'plain', text: null, bottomType: 'long', bottom: 0x33527e, shoe: 0x3e6b8a },
  { name: 'Dewi', female: true, hairStyle: 'wolf', hair: 0x3d2618, skin: 0xc98d5f, height: 1.02, bulk: 0.92,
    face: { label: 'oval penuh pipi lembut', width: 1.03, height: 1.00, forehead: 0.98, temple: 0.96, cheek: 1.05, jaw: 0.92, chin: 0.76, chinLen: 0.98, square: 0, hollow: 0, foreheadH: 1.00, chinProj: 0.95, depth: 0.98 },
    topType: 'blouse-long', top: 0x3e8a7e, accent: 0x1e4a42, pattern: 'plain', bottomType: 'skirt-short', bottom: 0x33527e, shoe: 0x8a4a5e, shoeType: 'heels' },
];
