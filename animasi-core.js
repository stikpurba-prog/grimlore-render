// animasi-core.js — modul animasi karakter reusable (cerita bisnis, 2026-12-20)
// Tujuan: gerakan terasa hidup, bukan robot/boneka. Prinsip yang diterapkan:
//  - semua transisi pose pakai easing/spring teredam, tidak ada snap/linear
//  - overlapping action & follow-through (lengan bawah, pergelangan, jari, kepala, prop)
//  - weight & anticipation (jongkok sebelum angkat, condong sebelum belok, settle overshoot)
//  - secondary motion terus jalan: napas, kedip, lirik, ayunan mikro
//  - kaki menapak: fase langkah dari jarak tempuh, amplitudo pinggul dihitung dari
//    panjang langkah supaya kecepatan kaki tumpu ≈ kecepatan tanah (anti-skating)
// Modul ini murni matematika pose (tanpa three.js) supaya bisa diporting ke
// template warung/lele/github-render setelah user menyetujui tesnya.

export const clamp01 = v => Math.max(0, Math.min(1, v));
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
export const smoother = v => { v = clamp01(v); return v * v * v * (v * (v * 6 - 15) + 10); };
export const easeIO = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
export const easeOut = v => 1 - Math.pow(1 - clamp01(v), 3);
export const easeIn = v => { v = clamp01(v); return v * v * v; };
// overshoot lalu menetap (settle) — untuk berhenti, gestur, taruh barang
export const easeOutBack = (v, c = 1.7) => { v = clamp01(v); return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
// anticipation: mundur kecil dulu, lalu melesat melewati target dan menetap
export function anticipation(v, back = 0.14) {
  v = clamp01(v);
  if (v < 0.3) return -back * Math.sin(v / 0.3 * Math.PI * 0.5);
  return -back + (1 + back) * easeOutBack((v - 0.3) / 0.7, 1.4);
}
export const seg = (t, a, b) => easeIO((t - a) / (b - a));
export const segS = (t, a, b) => smoother((t - a) / (b - a));
export const pulse = (t, a, b) => Math.sin(clamp01((t - a) / (b - a)) * Math.PI);
export const cyc = (t, p, ph = 0) => (((t / p + ph) % 1) + 1) % 1;

// Track keyframe [t, nilai] dengan interpolasi smootherstep antar key.
// Key yang melewati target lalu kembali = anticipation/overshoot/settle terbaca.
export function track(keys) {
  return t => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [ta, va] = keys[i], [tb, vb] = keys[i + 1];
      if (t <= tb) return lerp(va, vb, smoother((t - ta) / (tb - ta)));
    }
    return keys[keys.length - 1][1];
  };
}
// Track sudut yaw (wrap-aware)
export function yawTrack(keys) {
  const wrap = d => { while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
  return t => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [ta, va] = keys[i], [tb, vb] = keys[i + 1];
      if (t <= tb) return va + wrap(vb - va) * smoother((t - ta) / (tb - ta));
    }
    return keys[keys.length - 1][1];
  };
}

// Pegas teredam yang disimulasikan di muka (deterministik, renderFrame idempoten).
// inputFn(t) = target; hasil = fungsi sampling nilai pegas di waktu t.
// Dipakai untuk follow-through: forearm, pergelangan, kepala, rambut, karung, ember, air.
export function springTrack(inputFn, { omega = 9, zeta = 0.55, tEnd = 20, dt = 1 / 240, x0 = null } = {}) {
  const n = Math.ceil(tEnd / dt) + 1;
  const xs = new Float32Array(n);
  let x = x0 !== null ? x0 : inputFn(0), v = 0;
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    xs[i] = x;
    const target = inputFn(t);
    const a = omega * omega * (target - x) - 2 * zeta * omega * v;
    v += a * dt; x += v * dt;
  }
  return t => {
    const f = clamp(t, 0, tEnd) / dt, i = Math.min(n - 2, Math.floor(f));
    return lerp(xs[i], xs[i + 1], f - i);
  };
}

// Kedip natural: interval tidak beraturan, kelopak menutup cepat membuka lebih lambat.
// Mengembalikan 1 (terbuka) .. 0.08 (tertutup).
export function blinkAt(t, seed = 0) {
  // jadwal kedip pseudo-acak deterministik
  let bt = 0.9 + seed, k = 0;
  while (bt < t + 0.3) {
    const dur = 0.21;
    if (t >= bt && t <= bt + dur) {
      const u = (t - bt) / dur;
      return u < 0.38 ? lerp(1, 0.08, easeIn(u / 0.38)) : lerp(0.08, 1, easeOut((u - 0.38) / 0.62));
    }
    k++;
    bt += 2.1 + 1.5 * Math.abs(Math.sin(k * 12.9898 + seed * 7.3)) + (k % 5 === 3 ? 0.9 : 0);
  }
  return 1;
}

// Lirik mata: target pandangan berpindah sesekali (saccade cepat + diam), bukan sinus terus.
// Mengembalikan {x: -1..1, y: -1..1}
const GAZE_KEYS = [
  [0, 0.2, 0], [0.7, 0.2, 0], [0.85, -0.7, 0.15], [1.7, -0.7, 0.15], [1.85, 0.55, -0.1],
  [2.6, 0.55, -0.1], [2.75, 0, 0.05], [4.5, 0.1, 0], [6.0, 0.35, -0.15], [7.5, 0, 0],
  [9.0, -0.5, 0.1], [10.4, 0, -0.55], [11.4, 0, -0.2], [13.0, 0.15, 0], [14.4, 0.5, -0.4],
  [15.6, 0, 0], [17.2, 0, 0.05], [18.4, -0.4, 0.1], [19.2, 0.3, 0], [20, 0, 0.05],
];
export function gazeAt(t) {
  let x = 0, y = 0;
  for (let i = 0; i < GAZE_KEYS.length - 1; i++) {
    const [ta, xa, ya] = GAZE_KEYS[i], [tb, xb, yb] = GAZE_KEYS[i + 1];
    if (t >= ta && t <= tb) {
      // saccade: sebagian besar perpindahan di 30% awal interval
      const u = clamp01((t - ta) / Math.max(tb - ta, 0.001));
      const k = smoother(clamp01(u / 0.32));
      x = lerp(xa, xb, k); y = lerp(ya, yb, k);
      break;
    }
  }
  return { x, y };
}

// ---------- GAIT (jalan) ----------
// Siklus langkah satu kaki, p=0 tumit mendarat di depan.
// Fase tumpu (stance) 0..0.60, fase ayun (swing) 0.60..1.
// Key: [p, pinggul (rad, + = kaki ke depan), lutut (rad tekuk), engkel (rad, + = ujung kaki turun)]
const GAIT_KEYS = [
  [0.00, 1.00, 0.07, -0.30], // heel strike: tumit dulu, ujung kaki terangkat
  [0.12, 0.72, 0.20, 0.02],  // telapak rata, lutut menyerap berat
  [0.30, 0.00, 0.11, 0.10],  // mid-stance: badan lewat di atas kaki tumpu
  [0.45, -0.62, 0.24, 0.38], // tumit terangkat (heel rise)
  [0.60, -1.00, 0.48, 0.62], // toe-off: ujung kaki mendorong
  [0.74, -0.28, 0.98, 0.02], // ayun: lutut menekuk dalam, kaki terangkat bersih
  [0.88, 0.68, 0.34, -0.16], // kaki menjulur ke depan, lutut melurus
  [1.00, 1.00, 0.07, -0.30],
];
export function gaitLeg(p, hipAmp) {
  p = cyc(p, 1);
  for (let i = 0; i < GAIT_KEYS.length - 1; i++) {
    const a = GAIT_KEYS[i], b = GAIT_KEYS[i + 1];
    if (p >= a[0] && p <= b[0]) {
      const u = (p - a[0]) / (b[0] - a[0]);
      // stance: gerak hampir linear (kecepatan kaki konstan = anti-skating);
      // swing: easing halus. Blend keduanya berdasarkan fase.
      const lin = u, eased = smoother(u);
      const k = p < 0.60 ? lerp(lin, eased, 0.15) : eased;
      return {
        hip: lerp(a[1], b[1], k) * hipAmp,
        knee: lerp(a[2], b[2], k),
        ankle: lerp(a[3], b[3], k),
      };
    }
  }
  return { hip: hipAmp, knee: 0.07, ankle: -0.3 };
}
// Panjang langkah & amplitudo pinggul dari kecepatan tanah.
// sin(hipAmp) = 0.6 * step / legLen  ->  kecepatan kaki tumpu rata-rata = kecepatan tanah.
export function strideFor(speed, legLen = 0.94) {
  const step = clamp(0.34 + 0.42 * speed, 0.3, 0.78); // langkah memendek saat pelan/berhenti
  const hipAmp = Math.asin(clamp(0.6 * step / legLen, 0, 0.85)) * 0.88; // koreksi hasil ukur: sapuan kaki tumpu disesuaikan ke kecepatan tanah
  return { step, hipAmp, cycleLen: 2 * step };
}

// Pose jalan lengkap dari fase siklus (0..1 = satu siklus penuh dua kaki).
// Mengembalikan sudut semua sendi + bob/sway/rotasi pinggul & bahu.
export function walkPose(phase, hipAmp, loadK = 0) {
  const pL = phase, pR = phase + 0.5;
  const legL = gaitLeg(pL, hipAmp), legR = gaitLeg(pR, hipAmp);
  const w = Math.sin(phase * Math.PI * 2);          // seirama kaki kiri
  const w2 = Math.sin(phase * Math.PI * 4);         // 2x per siklus (bob)
  const armAmp = 0.42 * (hipAmp / 0.48) * (1 - 0.35 * loadK);
  return {
    legL, legR,
    // lengan ayun lawan kaki, rapat badan (rz kecil = sela kecil saja)
    armLx: -w * armAmp, armRx: w * armAmp,          // + = lengan ke depan
    armLz: -0.09 - Math.max(0, w) * 0.025, armRz: 0.09 + Math.max(0, -w) * 0.025,
    // siku: lebih menekuk saat lengan maju (target; lag pegas ditambah di scene)
    elbowL: 0.34 + Math.max(0, -w) * 0.38, elbowR: 0.34 + Math.max(0, w) * 0.38,
    // pinggul: bob 2x/siklus (terendah saat double-support), sway ke kaki tumpu,
    // yaw mengikuti kaki depan, roll turun ke sisi kaki ayun
    bob: -0.012 + Math.abs(Math.cos(phase * Math.PI * 2)) * 0.042,
    hipSway: w * 0.038,
    hipYaw: w * 0.13,
    hipRoll: w * 0.055,
    // bahu counter-rotation lawan pinggul + lean depan santai (nambah saat bawa beban)
    shoulderYaw: -w * 0.16,
    lean: 0.055 + loadK * 0.14 + w2 * 0.012,
    torsoRoll: -w * 0.03,
    // kepala stabil melawan bob (target; lag pegas di scene)
    headPitch: -0.03 - w2 * 0.02,
    headYaw: w * 0.045,
    headRoll: -w * 0.035,
  };
}

// Secondary motion idle/napas — selalu jalan di semua beat.
// amp dikecilkan saat jalan (badan sudah bergerak), dibesarkan saat diam/usaha.
export function breathPose(t, effortK = 0) {
  const rate = lerp(0.24, 0.42, effortK);           // napas lebih cepat saat usaha
  const ph = t * rate * Math.PI * 2;
  const br = Math.sin(ph) + 0.25 * Math.sin(ph * 2 + 0.6); // tarik napas ≠ buang napas
  return {
    chest: br * lerp(0.016, 0.034, effortK),        // dada mengembang
    shoulderLift: Math.max(0, br) * lerp(0.012, 0.05, effortK),
    headBob: br * 0.008,
  };
}
export function idlePose(t) {
  // pindah tumpuan berat pelan + ayunan mikro tidak beraturan (jumlah sinus tak seirama)
  const shift = Math.sin(t * 0.55) * 0.6 + Math.sin(t * 0.23 + 1.7) * 0.4;
  return {
    weightShift: shift,                              // -1..1, kaki tumpu berganti
    hipSway: shift * 0.045,
    hipRoll: shift * 0.045,
    torsoRoll: -shift * 0.028,
    torsoYaw: Math.sin(t * 0.31 + 0.5) * 0.05,
    armSwayL: Math.sin(t * 0.9 + 0.4) * 0.045 + Math.sin(t * 0.37) * 0.03,
    armSwayR: Math.sin(t * 0.83 + 2.2) * 0.045 + Math.sin(t * 0.41 + 1) * 0.03,
    headTilt: Math.sin(t * 0.47 + 1.2) * 0.04,
    fingerCurl: 0.38 + Math.sin(t * 1.1) * 0.07 + Math.sin(t * 0.53 + 2) * 0.05,
  };
}

// Belok pivot di tempat (koreksi user 2026-12-20: "Putar di tempat nggak papa
// tapi kok kayak goyang gitu aneh"). Badan TEGAK STABIL: roll/sway = 0.
// Kepala/mata lihat arah baru duluan, bahu menyusul, pinggul terakhir.
// Kaki: langkah kecil memutar bergantian, tumit kaki tumpu terangkat.
// p = progres 0..1, totalYaw = total putaran (rad, bertanda arah).
export function pivotTurnPose(p, totalYaw) {
  const lead = smoother(clamp01(p * 1.35));            // kepala duluan
  const mid = smoother(clamp01((p - 0.12) / 0.88));    // bahu menyusul
  const lag = smoother(clamp01((p - 0.25) / 0.75));    // pinggul terakhir
  const steps = Math.max(2, Math.round(Math.abs(totalYaw) / (Math.PI / 5)));
  const ph = p * steps;                                 // fase langkah kecil
  const liftL = Math.max(0, Math.sin(ph * Math.PI)) * (p > 0.03 && p < 0.97 ? 1 : 0);
  const liftR = Math.max(0, Math.sin((ph + 1) * Math.PI)) * (p > 0.03 && p < 0.97 ? 1 : 0);
  return {
    headYaw: totalYaw * lead, shoulderYaw: totalYaw * mid, hipYaw: totalYaw * lag,
    bodyRoll: 0, bodyPitch: 0.02 * Math.sin(p * Math.PI), // tegak, tanpa goyang kiri-kanan
    bob: 0.012 * Math.abs(Math.sin(ph * Math.PI)),
    stepL: { lift: liftL * 0.16, heel: liftL * 0.55, swing: Math.sin(ph * Math.PI) * 0.22 },
    stepR: { lift: liftR * 0.16, heel: liftR * 0.55, swing: Math.sin((ph + 1) * Math.PI) * 0.22 },
    armSway: 0.05 * Math.sin(p * Math.PI), // lengan rileks, ayun sangat kecil
  };
}
