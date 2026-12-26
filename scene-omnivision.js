(() => {
  // src/three-stub.js
  var SRGBColorSpace = "srgb";
  var CanvasTexture = class {
    constructor(image) {
      this.image = image;
    }
  };

  // src/charparts.ts
  var INK = "#2b2920";
  var SK = {
    T: 0.18,
    S: 0.18,
    FH: 0.035,
    // FACES: thigh, shin, ankle height - legs ~0.8 head heights (RC 0.6-0.9; was 0.30/0.29 = 1.3-1.6)
    HX: 0.06,
    // hip half spacing (front view; narrower body)
    NECK: 0.49,
    HC: 0.205,
    // neck pivot above hips, head centre above neck
    SX: 0.135,
    SY: 0.375,
    // shoulder (front view) relative to hips (arms hug the narrower body)
    UA: 0.215,
    FA: 0.2,
    // upper arm, forearm (hands hang at the hip line, not the knees)
    RX: 0.258,
    RY: 0.252,
    // FACES: head radii - white ball, h:w ~0.96 after SHAPES (RC 0.9-1.05)
    TOP: 0.56,
    BOT: 0.075
    // body top above hips / bottom below hips
  };
  var FACE = "#fdf9f6";
  var OUT = 0.0135;
  var INK_DX = 5e-3;
  var INK_DY = 7e-3;
  var LIMB = "#3a2a2c";
  var LIMB_INK = 0.0105;
  var LOOKS = {
    goldman: { skin: "#f7e4d2", hair: "#3a2a22", hairStyle: "part", hat: "fedora", hatCol: "#6b5240", hatBand: "#2a1f1a", outfit: "suit", main: "#3d4a66", second: "#f4ead6", accent: "#d0532f", pants: "#2c3449", apron: true, glasses: true, shoe: "#2a1d1a" },
    woman: { skin: "#f8e6d6", hair: "#7a3b22", hairStyle: "bob", hat: "cloche", hatCol: "#2f6f73", hatBand: "#f2e3c0", outfit: "dress", main: "#d0532f", second: "#f4ead6", accent: "#7a2f1c", dots: "#f2e3c0", shoe: "#4a2418" },
    man: { skin: "#f2d6bd", hair: "#2a1f1a", hairStyle: "part", hat: "cap", hatCol: "#5a5866", outfit: "overalls", main: "#ece0c6", second: "#4f7fa0", accent: "#f2b234", bigArms: true, mustache: true, wide: 1.18, shoe: "#3a2620" },
    grandma: { skin: "#f8e9dc", hair: "#dedbe4", hairStyle: "bun", outfit: "dress", main: "#8f6aa8", second: "#f7f0e2", accent: "#f2b234", lace: true, glasses: true, scale: 0.95, shoe: "#2a1d1a" },
    youngman: { skin: "#f0d2b6", hair: "#2a1f1a", hairStyle: "slick", hat: "boater", hatCol: "#e8c878", hatBand: "#d0532f", outfit: "vest", main: "#f2b234", second: "#f4ead6", accent: "#2f6f73", pants: "#384a6b", shoe: "#3a2620" },
    youngwoman: { skin: "#fbeadb", hair: "#e0a040", hairStyle: "wave", outfit: "dress", main: "#3f9a8c", second: "#f4ead6", accent: "#2f6f73", dots: "#bfe3d8", scale: 0.97, shoe: "#7a3b22" },
    shopper: { skin: "#f7e4d2", hair: "#4a2a1e", hairStyle: "bob", hat: "cloche", hatCol: "#d0532f", hatBand: "#f2b234", outfit: "dress", main: "#5b7fb5", second: "#f4ead6", accent: "#2c3449", dots: "#e9dcc0", shoe: "#2a1d1a" },
    shopper2: { skin: "#dcae8c", hair: "#1e1612", hairStyle: "part", hat: "fedora", hatCol: "#4a4a58", hatBand: "#d0532f", outfit: "suit", main: "#a8443a", second: "#f4ead6", accent: "#2f6f73", pants: "#3a3a48", mustache: true, shoe: "#2a1d1a" },
    kid: { skin: "#f8e6d6", hair: "#7a4a2a", hairStyle: "kid", hat: "cap", hatCol: "#2f6f73", outfit: "kid", main: "#f2b234", second: "#4a6a9a", accent: "#7a3b22", scale: 0.64, headK: 1.12, shoe: "#3a2620" },
    magee: { skin: "#f4dcc6", hair: "#b8b4b0", hairStyle: "part", hat: "fedora", hatCol: "#8a6a48", hatBand: "#3a2a1e", outfit: "suit", main: "#6b5440", second: "#f4ead6", accent: "#b2391f", pants: "#4a3a2c", glasses: true, mustache: true, shoe: "#2a1d1a" },
    preacher: { skin: "#f2d4b8", hair: "#2a2024", hairStyle: "part", hat: "fedora", hatCol: "#26242c", hatBand: "#4a4650", outfit: "suit", main: "#2b2a33", second: "#f8f4ea", accent: "#f8f4ea", pants: "#24232a", shoe: "#1a1618" },
    rancher: { skin: "#e2b48e", hair: "#6a4a2a", hairStyle: "part", hat: "fedora", hatCol: "#c89a5a", hatBand: "#6a3a1e", outfit: "vest", main: "#8a5a32", second: "#e8d8b8", accent: "#b2391f", pants: "#4a5a7a", mustache: true, wide: 1.1, shoe: "#5a3a22" },
    cop: { skin: "#f0d0b2", hair: "#2a1f1a", hairStyle: "part", hat: "cap", hatCol: "#26324e", outfit: "suit", main: "#2e3c62", second: "#e8eaf0", accent: "#d8b040", pants: "#26324e", mustache: true, shoe: "#16161c" },
    // 7 berikut TIDAK ada di kode asli zip (hanya deskripsi di CHARACTERS.md) - direkonstruksi mengikuti deskripsi itu
    nurse: { skin: "#f8e6d6", hair: "#4a2a1e", hairStyle: "bob", hat: "cloche", hatCol: "#f7f0e2", hatBand: "#2f6f73", outfit: "dress", main: "#f7f0e2", second: "#2f6f73", accent: "#2f6f73", shoe: "#2a1d1a" },
    teacher: { skin: "#f7e4d2", hair: "#3a2a22", hairStyle: "bun", outfit: "dress", main: "#f2b234", second: "#f4ead6", accent: "#a8443a", glasses: true, shoe: "#3a2620" },
    banker: { skin: "#f0d2b6", hair: "#1e1612", hairStyle: "part", hat: "fedora", hatCol: "#26242c", hatBand: "#4a4650", outfit: "suit", main: "#5a5866", second: "#f4ead6", accent: "#d0532f", pants: "#3a3a48", mustache: true, shoe: "#16161c" },
    oldman: { skin: "#f4dcc6", hair: "#dedbe4", hairStyle: "part", hat: "cap", hatCol: "#6b5440", outfit: "vest", main: "#6b5440", second: "#ece0c6", accent: "#8a6a48", pants: "#4a3a2c", glasses: true, scale: 0.94, shoe: "#2a1d1a" },
    paperboy: { skin: "#f8e6d6", hair: "#7a4a2a", hairStyle: "kid", hat: "cap", hatCol: "#d0532f", outfit: "kid", main: "#ece0c6", second: "#5a5866", accent: "#d0532f", scale: 0.68, headK: 1.1, shoe: "#3a2620" },
    mechanic: { skin: "#e2b48e", hair: "#2a1f1a", hairStyle: "part", hat: "cap", hatCol: "#384a6b", outfit: "overalls", main: "#ece0c6", second: "#384a6b", accent: "#d0532f", bigArms: true, wide: 1.16, shoe: "#2a1d1a" },
    baker: { skin: "#fbeadb", hair: "#7a3b22", hairStyle: "wave", outfit: "dress", main: "#e88ca0", second: "#f7f0e2", accent: "#d0532f", dots: "#f7f0e2", apron: true, shoe: "#7a3b22" }
  };
  var SHAPES = {
    // FACES: all heads are balls now (h:w 0.95-1.0, sq 2.0-2.45, widest at the cheeks)
    goldman: { w: 1.03, h: 0.97, jaw: 0.1, sq: 2.2, sk: 0.03, lean: 0.018, tilt: 0.1 },
    // dumpling, proud
    woman: { w: 1, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.014, tilt: 0.18 },
    // round egg, pert cloche
    man: { w: 1.05, h: 0.97, jaw: 0.12, sq: 2.45, sk: 0.02, lean: 0, tilt: -0.13 },
    // squarish ball, strong
    grandma: { w: 1.02, h: 0.96, jaw: 0.14, sq: 2.05, sk: -0.02, lean: 0.022, tilt: 0 },
    // soft pear
    youngman: { w: 1, h: 1, jaw: -0.03, sq: 2.2, sk: 0.04, lean: -0.022, tilt: -0.2 },
    // ball, rakish boater
    youngwoman: { w: 1, h: 0.99, jaw: -0.06, sq: 2, sk: -0.03, lean: 0.018, tilt: 0 },
    // round egg
    shopper: { w: 1.02, h: 0.98, jaw: 0.03, sq: 2.1, sk: 0.025, lean: 0.014, tilt: -0.16 },
    // round
    shopper2: { w: 1.03, h: 0.98, jaw: 0.08, sq: 2.35, sk: -0.03, lean: -0.018, tilt: 0.14 },
    // squarish
    kid: { w: 1.02, h: 0.97, jaw: 0.04, sq: 2, sk: 0.03, lean: 0, tilt: -0.22 },
    // round, cap askew
    magee: { w: 0.99, h: 1, jaw: -0.03, sq: 2.2, sk: -0.04, lean: 0.022, tilt: -0.08 },
    // ball, inventor
    preacher: { w: 0.98, h: 1, jaw: -0.05, sq: 2.3, sk: 0.02, lean: -0.011, tilt: 0 },
    // narrowest ball, stiff
    rancher: { w: 1.05, h: 0.97, jaw: 0.14, sq: 2.45, sk: 0.03, lean: 0.018, tilt: 0.16 },
    // wide square jaw
    cop: { w: 1.03, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0, lean: 0, tilt: 0 },
    // square jaw, upright
    nurse: { w: 1, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.02, lean: -0.01, tilt: 0.1 },
    teacher: { w: 1.01, h: 0.98, jaw: 0.02, sq: 2.05, sk: 0.02, lean: 0.012, tilt: 0 },
    banker: { w: 1.03, h: 0.98, jaw: 0.08, sq: 2.35, sk: -0.02, lean: -0.02, tilt: -0.06 },
    oldman: { w: 1.01, h: 0.97, jaw: 0.1, sq: 2.1, sk: -0.03, lean: 0.024, tilt: -0.08 },
    paperboy: { w: 1.02, h: 0.97, jaw: 0.03, sq: 2, sk: 0.03, lean: 0.01, tilt: -0.18 },
    mechanic: { w: 1.05, h: 0.97, jaw: 0.13, sq: 2.45, sk: 0.02, lean: 0, tilt: 0.08 },
    baker: { w: 1.01, h: 0.98, jaw: -0.02, sq: 2.05, sk: 0.02, lean: 0.014, tilt: 0 }
  };
  function brush(g2, p0, c, p1, w0, wm, w1, col = INK) {
    const N = 18, L = [], R = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t;
      const x = a * p0[0] + b * c[0] + d * p1[0], y = a * p0[1] + b * c[1] + d * p1[1];
      const tx = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]), ty = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]), n = Math.hypot(tx, ty) || 1;
      const tp = t < 0.42 ? t / 0.42 * 0.5 : 0.5 + (t - 0.42) / 0.58 * 0.5;
      const w = (tp < 0.5 ? w0 + (wm - w0) * Math.sin(Math.PI * tp) : w1 + (wm - w1) * Math.sin(Math.PI * tp)) / 2;
      L.push([x - ty / n * w, y + tx / n * w]);
      R.push([x + ty / n * w, y - tx / n * w]);
    }
    g2.beginPath();
    g2.moveTo(...L[0]);
    for (const p of L.slice(1)) g2.lineTo(...p);
    for (const p of R.reverse()) g2.lineTo(...p);
    g2.closePath();
    g2.fillStyle = col;
    g2.fill();
    if (w0 > 4e-3) {
      g2.beginPath();
      g2.arc(p0[0], p0[1], w0 / 2, 0, 7);
      g2.fill();
    }
    if (w1 > 4e-3) {
      g2.beginPath();
      g2.arc(p1[0], p1[1], w1 / 2, 0, 7);
      g2.fill();
    }
  }
  function inkUnder(g2, path, k = 1) {
    g2.save();
    rawInk++;
    g2.beginPath();
    path();
    g2.lineWidth = OUT * INK_W.under;
    g2.strokeStyle = INK;
    g2.stroke();
    rawInk--;
    g2.fillStyle = INK;
    g2.fill();
    g2.restore();
  }
  function poly(g2, pts) {
    g2.moveTo(...pts[0]);
    for (const p of pts.slice(1)) g2.lineTo(...p);
    g2.closePath();
  }
  function headPts(who, view, rx, ry) {
    const S = SHAPES[who], out = [], n = S.sq, N = 72, sk = view === "back" ? -S.sk : S.sk;
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      let x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
      x *= rx * S.w * (1 + S.jaw * y);
      y *= ry * S.h;
      x += sk * rx * (y / ry);
      if (view === "side") x += 0.07 * rx * Math.max(0, y / ry) * Math.max(0, c) - 0.03 * rx * Math.max(0, -y / ry);
      out.push([x, y]);
    }
    return out;
  }
  function sackPts(top, bot, S) {
    const N = 48, h = bot - top, side = (sgn) => {
      const pts = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        let w;
        if (u < S.my) {
          const k = u / S.my;
          w = S.t + (S.m - S.t) * Math.sin(k * Math.PI / 2);
        } else {
          const k = (u - S.my) / (1 - S.my);
          w = S.m + (S.b - S.m) * (1 - Math.cos(k * Math.PI / 2));
        }
        const rs = Math.min(S.us * h, w), rb = Math.min(S.ub * h, w);
        if (u < S.us) w -= rs * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(1 - u / S.us, 2))));
        if (u > 1 - S.ub) w -= rb * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((u - 1 + S.ub) / S.ub, 2))));
        w = Math.max(0, w);
        const bump = Math.sin(Math.PI * Math.min(1, u / 0.95)) ** 1.5;
        w *= sgn > 0 ? 1 + S.fr * bump : 1 - S.bk * bump;
        pts.push([sgn * w + S.lean * (1 - u), top + u * h]);
      }
      return pts;
    };
    const R = side(1), Lf = side(-1).reverse(), hem = [];
    for (let i = 1; i < 8; i++) {
      const x = R[N][0] + (Lf[0][0] - R[N][0]) * (i / 8);
      hem.push([x, bot + S.hem * Math.sin(Math.PI * i / 8)]);
    }
    return [...R, ...hem, ...Lf];
  }
  var rawInk = 0;
  var INK_W = {
    ang: 55,
    // heavy direction on screen (deg, y down)
    min: 0.66,
    // thin-side width  = min * lineWidth  (OUT 13.5 mm -> 8.9 mm = 1.7 % HW, renders ~2.1 % like RC)
    max: 3,
    // heavy-side width = max * lineWidth  (-> 40 mm = 7.7 % HW, RC lower-right 7.5-8 %)
    c0: -0.1,
    // profile: s = clamp((cos(d) - c0) / (1 - c0))^p  -> broad plateau right..bottom, falls off by ~150 deg from the peak
    p: 0.8,
    inner: 0.35,
    // share of the width that lies INSIDE the path (the rest grows outward, like RC's drop under the fill)
    under: 0.2,
    // inkUnder seal stroke (x OUT)
    strLo: 6e-3,
    strHi: 0.0135
    // closed lines thinner than strLo stay uniform (buttons, seams); full contrast from strHi (silhouettes)
  };
  var inkFlip = 1;
  var inkSil = null;
  var hash = (x, y) => {
    const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  function resample(pts, closed, step) {
    const out = [], n = pts.length, m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / step));
      for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
    }
    if (!closed) out.push(pts[n - 1]);
    return out;
  }
  function inkRibbon(g2, sp, lw) {
    let pts = sp.pts.filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-6);
    const closed = sp.closed && pts.length > 2;
    if (pts.length < 2) return;
    pts = resample(pts, closed, 22e-4);
    const n = pts.length;
    if (n < 3) return;
    const s = [0];
    for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const tot = s[n - 1] + (closed ? Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) : 0);
    const idx = (i) => closed ? (i + n * 4) % n : Math.min(n - 1, Math.max(0, i));
    let area = 0;
    if (closed) for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      area += a[0] * b[1] - b[0] * a[1];
    }
    const sgn = closed ? area > 0 ? 1 : -1 : 1, ph = hash(pts[0][0], pts[0][1]) * 6.283;
    const str = Math.min(1, Math.max(0.3, (lw - 3e-3) / 9e-3));
    const Lh = [], Rh = [];
    for (let i = 0; i < n; i++) {
      const a = pts[idx(i - 2)], b = pts[idx(i + 2)];
      let tx = b[0] - a[0], ty = b[1] - a[1];
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl;
      ty /= tl;
      const nx = ty * sgn, ny = -tx * sgn;
      let w, off = 0;
      if (closed) {
        const W2 = INK_W, hx = inkFlip * Math.cos(W2.ang * Math.PI / 180), hy = Math.sin(W2.ang * Math.PI / 180);
        const cs = nx * hx + ny * hy, sh = Math.pow(Math.min(1, Math.max(0, (cs - W2.c0) / (1 - W2.c0))), W2.p);
        const st = Math.min(1, Math.max(0, (lw - W2.strLo) / (W2.strHi - W2.strLo)));
        const sil = inkSil ? inkSil(pts[i][0], pts[i][1]) : 1;
        let f = 1 + (W2.min + (W2.max - W2.min) * sh * sil - 1) * st;
        const u = s[i];
        f *= 1 + 0.07 * Math.sin(6.283 * u / 0.31 + ph) + 0.04 * Math.sin(6.283 * u / 0.117 + 2 * ph);
        const a2 = pts[idx(i - 5)], b2 = pts[idx(i + 5)], c1x = pts[i][0] - a2[0], c1y = pts[i][1] - a2[1], c2x = b2[0] - pts[i][0], c2y = b2[1] - pts[i][1];
        const turn = Math.abs(Math.atan2(c1x * c2y - c1y * c2x, c1x * c2x + c1y * c2y));
        f *= 1 - 0.14 * Math.min(1, turn / 1.2);
        const wmin = lw * (1 + (W2.min - 1) * st);
        w = lw * Math.max(0.45, f);
        off = w / 2 - W2.inner * Math.min(w, wmin * 1.3);
      } else {
        const u = s[i] / (tot || 1), up = u < 0.4 ? u / 0.4 * 0.5 : 0.5 + (u - 0.4) / 0.6 * 0.5;
        w = lw * (0.22 + 1 * Math.pow(Math.sin(Math.PI * up), 0.75));
      }
      Lh.push([pts[i][0] + nx * (off + w / 2), pts[i][1] + ny * (off + w / 2)]);
      Rh.push([pts[i][0] + nx * (off - w / 2), pts[i][1] + ny * (off - w / 2)]);
    }
    g2.beginPath();
    if (closed) {
      g2.moveTo(...Lh[0]);
      for (const p of Lh) g2.lineTo(...p);
      g2.closePath();
      g2.moveTo(...Rh[n - 1]);
      for (let i = n - 1; i >= 0; i--) g2.lineTo(...Rh[i]);
      g2.closePath();
    } else {
      g2.moveTo(...Lh[0]);
      for (const p of Lh) g2.lineTo(...p);
      for (let i = n - 1; i >= 0; i--) g2.lineTo(...Rh[i]);
      g2.closePath();
    }
    g2.fillStyle = g2.strokeStyle;
    g2.fill("nonzero");
  }
  function installInk(g2) {
    let subs = [], cur = null;
    const wrap = (name, fn) => {
      const o = g2[name].bind(g2);
      g2[name] = (...a) => {
        if (!rawInk) fn(...a);
        return o(...a);
      };
    };
    const last = () => cur && cur.pts.length ? cur.pts[cur.pts.length - 1] : [0, 0];
    const add = (x, y) => {
      if (!cur) {
        cur = { pts: [], closed: false };
        subs.push(cur);
      }
      cur.pts.push([x, y]);
    };
    wrap("beginPath", () => {
      subs = [];
      cur = null;
    });
    wrap("moveTo", (x, y) => {
      cur = { pts: [[x, y]], closed: false };
      subs.push(cur);
    });
    wrap("lineTo", (x, y) => add(x, y));
    wrap("quadraticCurveTo", (cx, cy, x, y) => {
      const p = last();
      for (let i = 1; i <= 14; i++) {
        const t = i / 14, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t;
        add(a * p[0] + b * cx + d * x, a * p[1] + b * cy + d * y);
      }
    });
    wrap("bezierCurveTo", (c1x, c1y, c2x, c2y, x, y) => {
      const p = last();
      for (let i = 1; i <= 18; i++) {
        const t = i / 18, u = 1 - t;
        add(u * u * u * p[0] + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x, u * u * u * p[1] + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y);
      }
    });
    const arcs = (x, y, rx, ry, rot, a0, a1, ccw) => {
      let d = a1 - a0;
      if (!ccw && d < 0) d = d % (2 * Math.PI) + 2 * Math.PI;
      if (ccw && d > 0) d = d % (2 * Math.PI) - 2 * Math.PI;
      if (Math.abs(d) > 2 * Math.PI) d = Math.sign(d) * 2 * Math.PI;
      const N = Math.max(8, Math.ceil(Math.abs(d) * 14)), cr = Math.cos(rot), sr = Math.sin(rot);
      const full = Math.abs(Math.abs(d) - 2 * Math.PI) < 1e-3;
      for (let i = 0; i <= N - (full ? 1 : 0); i++) {
        const a = a0 + d * i / N, px = Math.cos(a) * rx, py = Math.sin(a) * ry;
        add(x + px * cr - py * sr, y + px * sr + py * cr);
      }
      if (full && cur) cur.closed = true;
    };
    wrap("arc", (x, y, r, a0, a1, ccw) => arcs(x, y, r, r, 0, a0, a1, !!ccw));
    wrap("ellipse", (x, y, rx, ry, rot, a0, a1, ccw) => arcs(x, y, rx, ry, rot, a0, a1, !!ccw));
    wrap("rect", (x, y, w, h) => {
      cur = { pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], closed: true };
      subs.push(cur);
      cur = null;
    });
    wrap("closePath", () => {
      if (cur) {
        cur.closed = true;
        cur = null;
      }
    });
    const orig = g2.stroke.bind(g2);
    g2.stroke = () => {
      if (rawInk || !subs.length || g2.getLineDash().length) return orig();
      const lw = g2.lineWidth;
      const keep = g2.fillStyle;
      const open = subs.filter((q) => !q.closed && q.pts.length > 1), thick = lw > 95e-4;
      if (open.length && thick && open.length === subs.length) return orig();
      const snap = subs.slice();
      rawInk++;
      for (const q of snap) {
        if (q.pts.length < 2) continue;
        if (!q.closed && thick) {
          g2.beginPath();
          g2.moveTo(...q.pts[0]);
          for (const p of q.pts.slice(1)) g2.lineTo(...p);
          g2.lineWidth = lw;
          orig();
        } else inkRibbon(g2, q, lw);
      }
      rawInk--;
      g2.fillStyle = keep;
      g2.lineWidth = lw;
      subs = snap;
    };
  }
  var cache = /* @__PURE__ */ new Map();
  function mk(key, w, h, ax, ay, ppm, draw) {
    if (inkFlip < 0) key += "|inkM";
    const hit = cache.get(key);
    if (hit) return hit;
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * ppm);
    c.height = Math.ceil(h * ppm);
    const g2 = c.getContext("2d");
    g2.lineJoin = "round";
    g2.lineCap = "round";
    installInk(g2);
    g2.translate(ax * ppm, ay * ppm);
    g2.scale(ppm, ppm);
    draw(g2);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    const p = { key, tex: t, w, h, ax, ay };
    cache.set(key, p);
    return p;
  }
  var inkS = (g2, w = OUT, col = INK) => {
    g2.lineWidth = w;
    g2.strokeStyle = col;
    g2.stroke();
  };
  var fillInk = (g2, col, w = OUT) => {
    g2.fillStyle = col;
    g2.fill();
    inkS(g2, w);
  };
  var SHADE = "#cfc3d6";
  var FACE_SH = { dx: 0.1, dy: -0.045, col: "#d6cbdd", brim: 0.45 };
  var FACE_DYN = true;
  var dynBand = (g2, path, dx, dy, col) => {
    if (!FACE_DYN) celBand(g2, path, dx, dy, col);
  };
  function celBand(g2, path, dx, dy, col = SHADE) {
    g2.save();
    g2.beginPath();
    path();
    g2.clip();
    g2.globalCompositeOperation = "multiply";
    g2.beginPath();
    path();
    g2.translate(dx, dy);
    path();
    g2.translate(-dx, -dy);
    g2.fillStyle = col;
    g2.fill("evenodd");
    g2.restore();
  }
  var ell = (g2, x, y, rx, ry, rot = 0) => g2.ellipse(x, y, Math.max(rx, 1e-4), Math.max(ry, 1e-4), rot, 0, Math.PI * 2);
  function prims(g2, ps, col, grow) {
    rawInk++;
    try {
      primsRaw(g2, ps, col, grow);
    } finally {
      rawInk--;
    }
  }
  function primsRaw(g2, ps, col, grow) {
    g2.fillStyle = col;
    g2.strokeStyle = col;
    for (const p of ps) {
      g2.beginPath();
      if (p.c) {
        g2.arc(p.c[0], p.c[1], p.c[2] + grow, 0, Math.PI * 2);
        g2.fill();
      }
      if (p.k) {
        g2.moveTo(p.k[0], p.k[1]);
        g2.lineTo(p.k[2], p.k[3]);
        g2.lineWidth = p.k[4] + 2 * grow;
        g2.stroke();
      }
      if (p.e) {
        ell(g2, p.e[0], p.e[1], p.e[2] + grow, p.e[3] + grow, p.e[4]);
        g2.fill();
      }
      if (p.t) {
        const [x0, y0, x1, y1, w0, w1] = p.t, d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d, a = w0 / 2 + grow, b = w1 / 2 + grow;
        g2.moveTo(x0 + nx * a, y0 + ny * a);
        g2.lineTo(x1 + nx * b, y1 + ny * b);
        g2.lineTo(x1 - nx * b, y1 - ny * b);
        g2.lineTo(x0 - nx * a, y0 - ny * a);
        g2.closePath();
        g2.fill();
        g2.beginPath();
        g2.arc(x0, y0, a, 0, 7);
        g2.fill();
        g2.beginPath();
        g2.arc(x1, y1, b, 0, 7);
        g2.fill();
      }
      if (p.p) {
        poly(g2, p.p);
        g2.fill();
        if (grow > 0) {
          g2.lineWidth = 2 * grow;
          g2.lineJoin = "round";
          g2.stroke();
        }
      }
    }
  }
  function primTex(key, ps, col, inkW, box, ppm = 900, drop = true) {
    const [x0, y0, x1, y1] = box, pad = inkW * 1.7 + 0.012;
    const dx = inkFlip * Math.cos(INK_W.ang * Math.PI / 180), dy = Math.sin(INK_W.ang * Math.PI / 180);
    return {
      ink: mk(key + ":ink" + (drop ? "" : ":u"), x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g2) => {
        if (!drop) {
          prims(g2, ps, INK, inkW * 0.4);
          return;
        }
        prims(g2, ps, INK, inkW * 0.4);
        g2.save();
        g2.translate(inkW * 0.75 * dx, inkW * 0.75 * dy);
        prims(g2, ps, INK, inkW * 0.5);
        g2.restore();
      }),
      fill: mk(key + ":fill", x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g2) => prims(g2, ps, col, 0))
    };
  }
  var LIMB_W = { leg: [0.032, 0.028], shin: [0.028, 0.023], arm: [0.027, 0.023], fore: [0.023, 0.019], bigU: [0.095, 0.08], bigF: [0.082, 0.062] };
  function limbTex(kind, len, skin = "#f2d6bd") {
    const [w, w1] = LIMB_W[kind];
    const col = kind === "bigU" || kind === "bigF" ? skin : LIMB;
    const ps = [{ t: [0, 0, 0, len, w, w1] }];
    if (kind === "bigU") ps.push({ e: [0.012, len * 0.45, 0.058, 0.08, 0] });
    const t = primTex(`limb:${kind}:${len.toFixed(3)}:${col}`, ps, col, LIMB_INK, [-w, -w / 2, w + 0.06, len + w / 2], 900, false);
    if (kind === "bigU") {
      const k2 = `limb:bigU:${len.toFixed(3)}:${col}:sleeve`;
      const f = t.fill;
      t.fill = mk(k2, f.w, f.h, f.ax, f.ay, 900, (g2) => {
        prims(g2, ps, col, 0);
        g2.save();
        g2.beginPath();
        g2.rect(-0.08, -0.07, 0.17, 0.13);
        g2.clip();
        g2.beginPath();
        g2.moveTo(0, 0);
        g2.lineTo(0, len);
        g2.lineWidth = w + 4e-3;
        g2.strokeStyle = "#ece0c6";
        g2.stroke();
        g2.beginPath();
        g2.moveTo(-w / 2 - 4e-3, 0.055);
        g2.quadraticCurveTo(0, 0.07, w / 2 + 4e-3, 0.055);
        g2.lineWidth = 8e-3;
        g2.strokeStyle = INK;
        g2.stroke();
        g2.restore();
      });
    }
    return t;
  }
  function handTex(kind, big = false, skin = "#f2d6bd") {
    const r = big ? 0.048 : 0.03, col = big ? skin : LIMB;
    const ps = [];
    if (kind === "fist") ps.push({ c: [0, 8e-3, r] });
    if (kind === "open") ps.push({ e: [0, 0.018, r * 1.05, r * 1.3, 0] }, { e: [r * 0.95, 0, r * 0.38, r * 0.62, -0.7] });
    if (kind === "point") ps.push({ c: [0, 6e-3, r] }, { k: [0, 0.01, 0, r + 0.05, r * 0.5] });
    if (kind === "thumb") ps.push({ c: [0, 8e-3, r * 1.05] }, { k: [0, 0, 0, r + 0.035, r * 0.75] });
    return primTex(`hand:${kind}:${big}:${col}`, ps, col, big ? 0.011 : LIMB_INK, [-r * 1.6, -r * 1.4, r * 1.6, r * 1.6 + 0.06]);
  }
  function footTex(view, col, small = false) {
    const k = small ? 0.8 : 1;
    const ps = view === "side" ? [{ p: [[-0.03 * k, -2e-3], [0.025 * k, -6e-3], [0.07 * k, 4e-3], [0.098 * k, 0.012 * k], [0.09 * k, 0.03 * k], [-0.026 * k, 0.03 * k], [-0.034 * k, 0.02 * k]] }, { t: [0, -0.01, 0, 6e-3, 0.025, 0.025] }] : [{ p: [[-0.024 * k, -2e-3], [0.024 * k, -2e-3], [0.044 * k, 0.026 * k], [0.03 * k, 0.034 * k], [-0.03 * k, 0.034 * k], [-0.044 * k, 0.026 * k]] }, { t: [0, -0.01, 0, 6e-3, 0.025, 0.025] }];
    return primTex(`foot2:${view}:${col}:${k}`, ps, col, LIMB_INK, [-0.08, -0.03, 0.11, 0.05]);
  }
  function bodyDims(L, view) {
    const wd = (L.wide ?? 1) * 0.84, dress = L.outfit === "dress";
    return view === "side" ? { wt: 0.27 * wd, wb: (dress ? 0.42 : 0.31) * wd } : { wt: 0.36 * wd, wb: (dress ? 0.52 : 0.41) * wd };
  }
  function sackFor(who, view) {
    const L = LOOKS[who], { wt, wb } = bodyDims(L, view), side = view === "side", ln = view === "front" ? SHAPES[who].lean : view === "back" ? -SHAPES[who].lean : 0.012;
    const fr = side ? 0.1 : 0, bk = side ? 0.07 : 0;
    switch (L.outfit) {
      case "suit":
        return { t: wt / 2, m: wb / 2 * 1.04, my: 0.6, b: wb / 2 * 0.95, us: 0.2, ub: 0.07, hem: 6e-3, lean: ln, fr, bk };
      case "dress":
        return { t: wt / 2 * 0.88, m: wb / 2 * 0.98, my: 0.97, b: wb / 2, us: 0.24, ub: 0.03, hem: 0.016, lean: ln, fr: side ? 0.06 : 0, bk: side ? 0.05 : 0 };
      case "overalls":
        return { t: wt / 2 * 1.04, m: wb / 2 * 1.05, my: 0.45, b: wb / 2 * 0.9, us: 0.17, ub: 0.14, hem: 4e-3, lean: ln, fr: side ? 0.12 : 0, bk };
      case "vest":
        return { t: wt / 2 * 0.98, m: wb / 2 * 1.02, my: 0.58, b: wb / 2 * 0.9, us: 0.26, ub: 0.16, hem: 4e-3, lean: ln, fr, bk };
      default:
        return { t: wt / 2, m: wb / 2 * 1.06, my: 0.55, b: wb / 2 * 0.88, us: 0.32, ub: 0.2, hem: 0, lean: ln, fr, bk };
    }
  }
  function bodyTex(who, view) {
    const L = LOOKS[who], { wt, wb } = bodyDims(L, view), top = -SK.TOP, bot = SK.BOT, W2 = Math.max(wt, wb) * 1.3 + 0.1;
    const pts = sackPts(top, bot, sackFor(who, view));
    return mk(`body:${who}:${view}`, W2, SK.TOP + SK.BOT + 0.1, W2 / 2, SK.TOP + 0.04, 900, (g2) => {
      const P = () => poly(g2, pts);
      inkUnder(g2, P);
      const side = view === "side", back = view === "back", fx = side ? 1 : 0;
      g2.beginPath();
      P();
      g2.fillStyle = L.main;
      g2.fill();
      g2.save();
      g2.beginPath();
      P();
      g2.clip();
      const thin = 75e-4;
      const lineP = (pts2, w = thin, col = INK) => {
        g2.beginPath();
        g2.moveTo(...pts2[0]);
        for (const p of pts2.slice(1)) g2.lineTo(...p);
        g2.lineWidth = w;
        g2.strokeStyle = col;
        g2.stroke();
      };
      const band = (y0, y1, col) => {
        g2.fillStyle = col;
        g2.fillRect(-0.5, y0, 1, y1 - y0);
        lineP([[-0.5, y0], [0.5, y0]]);
      };
      if (L.outfit === "suit") {
        band(bot - 0.085, bot + 0.1, L.pants);
        if (!side && !back) lineP([[0, bot - 0.08], [0, bot]], 5e-3, "rgba(36,23,38,.5)");
        if (L.apron) {
          if (back) {
            lineP([[-0.3, -0.2], [0.3, -0.2]], 0.02, "#efe4cc");
            lineP([[-0.04, -0.2], [-0.07, -0.12]], 0.014, "#efe4cc");
            lineP([[0.04, -0.2], [0.07, -0.12]], 0.014, "#efe4cc");
          } else {
            g2.beginPath();
            if (side) {
              g2.moveTo(-0.02, -0.22);
              g2.lineTo(0.3, -0.22);
              g2.lineTo(0.3, bot + 0.02);
              g2.lineTo(0, bot + 0.02);
              g2.closePath();
            } else {
              g2.moveTo(-0.15, -0.22);
              g2.lineTo(0.15, -0.22);
              g2.lineTo(0.17, bot - 5e-3);
              g2.quadraticCurveTo(0, bot + 0.01, -0.17, bot - 5e-3);
              g2.closePath();
            }
            g2.fillStyle = "#efe4cc";
            g2.fill();
            g2.lineWidth = thin;
            g2.strokeStyle = INK;
            g2.stroke();
            lineP([[-0.3, -0.225], [0.3, -0.225]], 0.014, "#efe4cc");
            lineP([[-0.3, -0.232], [0.3, -0.232]], 4e-3);
            lineP([[-0.3, -0.216], [0.3, -0.216]], 4e-3);
            if (!side) {
              g2.beginPath();
              g2.rect(-0.07, -0.15, 0.14, 0.07);
              g2.lineWidth = 5e-3;
              g2.strokeStyle = "rgba(36,23,38,.6)";
              g2.stroke();
            }
          }
        }
        if (back) {
          lineP([[0, top + 0.06], [0, bot - 0.09]], 5e-3, "rgba(36,23,38,.45)");
          g2.beginPath();
          g2.ellipse(0, top + 0.01, 0.07, 0.035, 0, 0, Math.PI);
          g2.fillStyle = L.second;
          g2.fill();
        } else {
          const cx = fx * 0.085, vw = side ? 0.04 : 0.078;
          g2.beginPath();
          g2.moveTo(cx - vw, top + 0.015);
          g2.lineTo(cx + (side ? 0.01 : 0), top + 0.2);
          g2.lineTo(cx + vw + (side ? 0.06 : 0), top + 0.015);
          g2.closePath();
          fillInk(g2, L.second, thin);
          const tx = cx + (side ? 0.035 : 0);
          g2.beginPath();
          g2.moveTo(tx - 0.02, top + 0.035);
          g2.lineTo(tx + 0.02, top + 0.035);
          g2.lineTo(tx + 0.013, top + 0.062);
          g2.lineTo(tx - 0.013, top + 0.062);
          g2.closePath();
          fillInk(g2, L.accent, 6e-3);
          g2.beginPath();
          g2.moveTo(tx - 0.013, top + 0.062);
          g2.lineTo(tx - 0.027, top + 0.19);
          g2.lineTo(tx, top + 0.225);
          g2.lineTo(tx + 0.027, top + 0.19);
          g2.lineTo(tx + 0.013, top + 0.062);
          g2.closePath();
          fillInk(g2, L.accent, 6e-3);
          lineP([[tx - 0.018, top + 0.12], [tx + 0.022, top + 0.1]], 6e-3, "rgba(255,255,255,.35)");
          lineP([[cx - vw, top + 0.015], [cx - 0.02, top + 0.22]], thin);
          if (!side) lineP([[cx + vw, top + 0.015], [cx + 0.02, top + 0.22]], thin);
          if (!side) {
            lineP([[0, top + 0.21], [0, L.apron ? -0.22 : bot - 0.085]], 5e-3, "rgba(36,23,38,.55)");
            for (const y of [top + 0.27, top + 0.36]) {
              g2.beginPath();
              g2.arc(0.012, y, 0.011, 0, 7);
              fillInk(g2, "#d9c9a8", 4e-3);
            }
          } else for (const y of [top + 0.27, top + 0.36]) {
            g2.beginPath();
            g2.arc(0.115, y, 0.01, 0, 7);
            fillInk(g2, "#d9c9a8", 4e-3);
          }
          if (!side) {
            g2.beginPath();
            g2.moveTo(-0.13, top + 0.16);
            g2.lineTo(-0.095, top + 0.13);
            g2.lineTo(-0.08, top + 0.16);
            g2.closePath();
            fillInk(g2, "#f4ead6", 4e-3);
            lineP([[-0.14, top + 0.163], [-0.07, top + 0.163]], 5e-3);
          }
        }
      } else if (L.outfit === "vest") {
        g2.fillStyle = L.second;
        g2.fillRect(-0.5, top - 0.1, 1, 0.8);
        band(-0.075, bot + 0.1, L.pants);
        g2.beginPath();
        if (back) {
          g2.rect(-0.5, top + 0.06, 1, -0.075 - top - 0.06);
        } else if (side) {
          g2.moveTo(-0.5, top + 0.06);
          g2.lineTo(0.06, top + 0.05);
          g2.lineTo(0.13, top + 0.2);
          g2.lineTo(0.5, top + 0.2);
          g2.lineTo(0.5, -0.075);
          g2.lineTo(-0.5, -0.075);
          g2.closePath();
        } else {
          g2.moveTo(-0.5, top + 0.06);
          g2.lineTo(-0.07, top + 0.04);
          g2.lineTo(0, top + 0.21);
          g2.lineTo(0.07, top + 0.04);
          g2.lineTo(0.5, top + 0.06);
          g2.lineTo(0.5, -0.07);
          g2.lineTo(0.05, -0.07);
          g2.lineTo(0, -0.04);
          g2.lineTo(-0.05, -0.07);
          g2.lineTo(-0.5, -0.07);
          g2.closePath();
        }
        g2.fillStyle = L.main;
        g2.fill();
        g2.lineWidth = thin;
        g2.strokeStyle = INK;
        g2.stroke();
        g2.save();
        g2.clip();
        for (let x = -0.3; x < 0.3; x += 0.022) lineP([[x, top], [x, 0]], 3e-3, "rgba(36,23,38,.12)");
        g2.restore();
        if (!back) {
          const bx = side ? 0.115 : 0;
          if (!side) for (const y of [top + 0.26, top + 0.33, top + 0.4]) {
            g2.beginPath();
            g2.arc(0, y, 9e-3, 0, 7);
            fillInk(g2, "#f4ead6", 4e-3);
          }
          g2.beginPath();
          g2.moveTo(bx, top + 0.045);
          g2.lineTo(bx - 0.05, top + 0.02);
          g2.lineTo(bx - 0.05, top + 0.075);
          g2.closePath();
          fillInk(g2, L.accent, 6e-3);
          g2.beginPath();
          g2.moveTo(bx, top + 0.045);
          g2.lineTo(bx + 0.05, top + 0.02);
          g2.lineTo(bx + 0.05, top + 0.075);
          g2.closePath();
          fillInk(g2, L.accent, 6e-3);
          g2.beginPath();
          g2.arc(bx, top + 0.047, 0.013, 0, 7);
          fillInk(g2, L.accent, 5e-3);
        }
        lineP([[-0.5, -0.06], [0.5, -0.06]], 0.016, "#5a3a24");
        g2.fillStyle = "#e8c060";
        if (!back) g2.fillRect((side ? 0.1 : 0) - 0.014, -0.069, 0.028, 0.018);
      } else if (L.outfit === "overalls") {
        if (!back) {
          g2.beginPath();
          const cx = side ? 0.09 : 0;
          g2.moveTo(cx - 0.08, top + 0.01);
          g2.lineTo(cx - 0.01, top + 0.07);
          g2.lineTo(cx - 0.05, top + 0.09);
          g2.closePath();
          fillInk(g2, "#f6eedc", 6e-3);
          g2.beginPath();
          g2.moveTo(cx + 0.08, top + 0.01);
          g2.lineTo(cx + 0.01, top + 0.07);
          g2.lineTo(cx + 0.05, top + 0.09);
          g2.closePath();
          fillInk(g2, "#f6eedc", 6e-3);
          for (const y of [top + 0.1, top + 0.15]) {
            g2.beginPath();
            g2.arc(cx, y, 8e-3, 0, 7);
            fillInk(g2, "#fff", 4e-3);
          }
        }
        for (let x = -0.3; x < 0.3; x += 0.06) lineP([[x, top], [x, 0]], 6e-3, "rgba(208,83,47,.22)");
        for (let y = top; y < 0; y += 0.06) lineP([[-0.3, y], [0.3, y]], 6e-3, "rgba(208,83,47,.22)");
        band(-0.17, bot + 0.1, L.second);
        const strap = (x0, y0, x1, y1) => {
          g2.beginPath();
          g2.moveTo(x0, y0);
          g2.lineTo(x1, y1);
          g2.lineWidth = 0.05;
          g2.strokeStyle = INK;
          g2.stroke();
          g2.lineWidth = 0.035;
          g2.strokeStyle = L.second;
          g2.stroke();
        };
        if (back) {
          strap(-0.13, top + 0.02, 0.08, -0.17);
          strap(0.13, top + 0.02, -0.08, -0.17);
        } else {
          const bx = side ? 0.06 : 0, bw = side ? 0.1 : 0.12;
          strap(bx - bw + 0.02, top + 0.19, side ? -0.06 : -0.14, top + 0);
          if (!side) strap(bx + bw - 0.02, top + 0.19, 0.14, top + 0);
          g2.beginPath();
          g2.rect(bx - bw, top + 0.17, bw * 2 + (side ? 0.2 : 0), -0.16 - top - 0.17);
          fillInk(g2, L.second, thin);
          g2.beginPath();
          g2.rect(bx - 0.055, top + 0.23, 0.11, 0.08);
          g2.setLineDash([8e-3, 7e-3]);
          g2.lineWidth = 4e-3;
          g2.strokeStyle = "#e8c060";
          g2.stroke();
          g2.setLineDash([]);
          for (const x of side ? [bx - bw + 0.02] : [bx - bw + 0.02, bx + bw - 0.02]) {
            g2.beginPath();
            g2.arc(x, top + 0.19, 0.014, 0, 7);
            fillInk(g2, L.accent, 5e-3);
          }
          if (!side) lineP([[0, -0.1], [0, bot]], 5e-3, "rgba(36,23,38,.45)");
        }
      } else if (L.outfit === "dress") {
        if (L.dots) {
          g2.fillStyle = L.dots;
          let r = 0;
          for (let y = top + 0.03; y < bot; y += 0.055, r++) for (let x = -0.33 + r % 2 * 0.0325; x < 0.34; x += 0.065) {
            g2.beginPath();
            g2.arc(x, y, 85e-4, 0, 7);
            g2.fill();
          }
        }
        g2.fillStyle = L.accent;
        g2.fillRect(-0.5, -0.215, 1, 0.032);
        lineP([[-0.5, -0.215], [0.5, -0.215]], 6e-3);
        lineP([[-0.5, -0.183], [0.5, -0.183]], 6e-3);
        if (!back) {
          g2.beginPath();
          g2.rect((side ? 0.1 : 0) - 0.022, -0.222, 0.044, 0.046);
          fillInk(g2, "#f2e3c0", 5e-3);
        } else {
          g2.beginPath();
          g2.ellipse(-0.035, -0.2, 0.035, 0.02, 0.3, 0, 7);
          fillInk(g2, L.accent, 5e-3);
          g2.beginPath();
          g2.ellipse(0.035, -0.2, 0.035, 0.02, -0.3, 0, 7);
          fillInk(g2, L.accent, 5e-3);
        }
        if (L.apron && !back) {
          g2.beginPath();
          g2.moveTo(-0.13, -0.18);
          g2.lineTo(0.13, -0.18);
          g2.lineTo(0.16, bot - 0.01);
          g2.quadraticCurveTo(0, bot + 5e-3, -0.16, bot - 0.01);
          g2.closePath();
          g2.fillStyle = "#f7f0e2";
          g2.fill();
          g2.lineWidth = thin;
          g2.strokeStyle = INK;
          g2.stroke();
          g2.beginPath();
          g2.rect(-0.06, -0.1, 0.12, 0.06);
          g2.lineWidth = 5e-3;
          g2.strokeStyle = "rgba(36,23,38,.6)";
          g2.stroke();
        }
        for (const x of [-0.12, -0.04, 0.04, 0.12]) lineP([[x * 0.8, -0.16], [x * 1.25, bot - 0.02]], 4e-3, "rgba(36,23,38,.28)");
        g2.beginPath();
        for (let x = -0.3; x <= 0.3; x += 0.03) g2.lineTo(x, bot - 0.04 + Math.sin(x * 100) * 6e-3);
        g2.lineWidth = 5e-3;
        g2.strokeStyle = "rgba(36,23,38,.4)";
        g2.stroke();
        if (!back) {
          const cx = side ? 0.08 : 0;
          const petal = (s) => {
            g2.beginPath();
            g2.moveTo(cx, top + 0.03);
            g2.quadraticCurveTo(cx + s * 0.1, top + 0, cx + s * 0.11, top + 0.055);
            g2.quadraticCurveTo(cx + s * 0.07, top + 0.11, cx, top + 0.06);
            g2.closePath();
            fillInk(g2, L.second, 65e-4);
            if (L.lace) {
              for (let k = 0; k < 4; k++) {
                g2.beginPath();
                g2.arc(cx + s * (0.02 + k * 0.026), top + 0.085 - k * 6e-3, 0.011, 0, Math.PI);
                g2.lineWidth = 4e-3;
                g2.strokeStyle = INK;
                g2.stroke();
              }
            }
          };
          if (!side) petal(-1);
          petal(1);
          if (L.lace) {
            g2.beginPath();
            g2.ellipse(cx + (side ? 0.03 : 0), top + 0.11, 0.022, 0.028, 0, 0, 7);
            fillInk(g2, L.accent, 5e-3);
            g2.beginPath();
            g2.ellipse(cx + (side ? 0.03 : 0), top + 0.11, 0.011, 0.015, 0, 0, 7);
            g2.fillStyle = "#fff6e0";
            g2.fill();
          } else for (const y of [top + 0.13, top + 0.19, top + 0.25]) {
            g2.beginPath();
            g2.arc(cx + (side ? 0.04 : 0), y, 9e-3, 0, 7);
            fillInk(g2, L.second, 4e-3);
          }
        } else {
          g2.beginPath();
          g2.ellipse(0, top + 0.02, 0.09, 0.04, 0, 0, Math.PI);
          fillInk(g2, L.second, 6e-3);
        }
      } else if (L.outfit === "kid") {
        for (let y = top + 0.04; y < -0.1; y += 0.07) {
          g2.fillStyle = "rgba(255,255,255,.35)";
          g2.fillRect(-0.5, y, 1, 0.025);
        }
        band(-0.12, bot + 0.1, L.second);
        const sus = (x0, x1) => {
          g2.beginPath();
          g2.moveTo(x0, top);
          g2.lineTo(x1, -0.12);
          g2.lineWidth = 0.032;
          g2.strokeStyle = INK;
          g2.stroke();
          g2.lineWidth = 0.02;
          g2.strokeStyle = L.accent;
          g2.stroke();
        };
        if (back) {
          sus(-0.12, 0.08);
          sus(0.12, -0.08);
        } else if (side) sus(0, 0.07);
        else {
          sus(-0.1, -0.085);
          sus(0.1, 0.085);
          for (const x of [-0.085, 0.085]) {
            g2.beginPath();
            g2.arc(x, -0.12, 0.012, 0, 7);
            fillInk(g2, "#f2e3c0", 4e-3);
          }
        }
      }
      g2.restore();
      celBand(g2, P, 0.035, -0.02);
      g2.beginPath();
      P();
      inkS(g2);
    });
  }
  function hairFront(g2, L, rx, ry) {
    const st = L.hairStyle, col = L.hair;
    g2.beginPath();
    hairFront2(g2, L, rx, ry);
    g2.fillStyle = col;
    g2.fill();
    const P = () => hairFront2(g2, L, rx, ry);
    dynBand(g2, P, 0.03, 0.02, "#c9bccc");
    g2.beginPath();
    P();
    inkS(g2);
    g2.lineWidth = 55e-4;
    g2.strokeStyle = "rgba(36,23,38,.55)";
    const SC = "rgba(36,23,38,.55)";
    if (st === "part" || st === "slick" || st === "kid") {
      brush(g2, [-rx * 0.26, -ry * 0.86], [rx * 0.25, -ry * 0.82], [rx * 0.62, -ry * 0.48], 2e-3, 9e-3, 1e-3, SC);
      brush(g2, [-rx * 0.05, -ry * 1], [rx * 0.5, -ry * 0.92], [rx * 0.86, -ry * 0.55], 2e-3, 7e-3, 1e-3, SC);
    }
    if (st === "slick") {
      g2.beginPath();
      g2.moveTo(-rx * 0.5, -ry * 0.85);
      g2.quadraticCurveTo(0, -ry * 1.05, rx * 0.5, -ry * 0.88);
      g2.lineWidth = 0.012;
      g2.strokeStyle = "rgba(255,255,255,.35)";
      g2.stroke();
    }
    if (st === "bob" || st === "wave" || st === "bun") {
      brush(g2, [rx * 0.22, -ry * 0.82], [-rx * 0.35, -ry * 0.75], [-rx * 0.85, -ry * 0.2], 2e-3, 8e-3, 1e-3, SC);
      brush(g2, [rx * 0.32, -ry * 0.8], [rx * 0.8, -ry * 0.7], [rx * 0.98, -ry * 0.15], 2e-3, 7e-3, 1e-3, SC);
    }
    if (st === "wave") {
      g2.lineWidth = 7e-3;
      for (const s of [-1, 1]) {
        g2.beginPath();
        g2.moveTo(s * rx * 1.05, -ry * 0.1);
        g2.quadraticCurveTo(s * rx * 0.92, ry * 0.05, s * rx * 1.08, ry * 0.2);
        g2.quadraticCurveTo(s * rx * 1.2, ry * 0.32, s * rx * 1, ry * 0.45);
        g2.stroke();
      }
    }
    if (st === "kid") {
      for (const [x, a] of [[-0.3, -0.5], [0, 0], [0.32, 0.5]]) {
        g2.save();
        g2.translate(rx * x, -ry * 1.04);
        g2.rotate(a);
        g2.beginPath();
        g2.moveTo(-0.025, 0.02);
        g2.lineTo(0, -0.05);
        g2.lineTo(0.025, 0.02);
        g2.closePath();
        fillInk(g2, col, 9e-3);
        g2.restore();
      }
    }
  }
  function hairFront2(g2, L, rx, ry) {
    const st = L.hairStyle;
    if (st === "bob" || st === "wave") {
      g2.moveTo(-rx * 1.14, ry * 0.5);
      g2.quadraticCurveTo(-rx * 1.24, -ry * 0.2, -rx * 1.06, -ry * 0.25);
      g2.ellipse(0, -ry * 0.1, rx * 1.08, ry * 1.02, 0, Math.PI * 1.03, Math.PI * 1.97);
      g2.quadraticCurveTo(rx * 1.24, -ry * 0.2, rx * 1.14, ry * 0.5);
      g2.lineTo(rx * 1.24, ry * 0.66);
      g2.quadraticCurveTo(rx * 0.98, ry * 0.6, rx * 0.8, ry * 0.46);
      g2.quadraticCurveTo(rx * 0.84, -ry * 0.05, rx * 0.6, -ry * 0.48);
      g2.lineTo(rx * 0.28, -ry * 0.74);
      g2.quadraticCurveTo(-rx * 0.1, -ry * 0.36, -rx * 0.68, -ry * 0.28);
      g2.quadraticCurveTo(-rx * 0.86, -ry * 0.05, -rx * 0.8, ry * 0.46);
      g2.quadraticCurveTo(-rx * 0.98, ry * 0.6, -rx * 1.24, ry * 0.66);
      g2.lineTo(-rx * 1.14, ry * 0.5);
    } else if (st === "bun") {
      g2.moveTo(-rx * 1, -ry * 0.02);
      g2.ellipse(0, -ry * 0.06, rx * 1.04, ry * 1, 0, Math.PI * 1, Math.PI * 2);
      g2.quadraticCurveTo(rx * 0.95, -ry * 0.5, rx * 0.45, -ry * 0.55);
      g2.quadraticCurveTo(rx * 0.12, -ry * 0.6, 0, -ry * 0.78);
      g2.quadraticCurveTo(-rx * 0.12, -ry * 0.6, -rx * 0.45, -ry * 0.55);
      g2.quadraticCurveTo(-rx * 0.95, -ry * 0.5, -rx * 1, -ry * 0.02);
    } else {
      const hi = st === "slick" ? 0.08 : L.hat ? 0.24 : 0, k = st === "kid" ? 1.06 : 1.03;
      g2.moveTo(-rx * 1, ry * (0.06 - hi));
      g2.lineTo(-rx * k, -ry * 0.08);
      g2.ellipse(0, -ry * 0.08, rx * k, ry * k, 0, Math.PI * 1, Math.PI * 2);
      g2.lineTo(rx * 0.99, ry * (0.04 - hi));
      g2.quadraticCurveTo(rx * 0.9, -ry * (0.2 + hi), rx * 0.8, -ry * (0.36 + hi));
      g2.quadraticCurveTo(rx * 0.35, -ry * (0.34 + hi), -rx * 0.14, -ry * (0.6 + hi));
      g2.lineTo(-rx * 0.3, -ry * (0.76 + hi));
      g2.quadraticCurveTo(-rx * 0.4, -ry * (0.6 + hi), -rx * 0.52, -ry * (0.47 + hi));
      g2.quadraticCurveTo(-rx * 0.66, -ry * (0.62 + hi), -rx * 0.84, -ry * (0.5 + hi));
      g2.quadraticCurveTo(-rx * 0.92, -ry * (0.25 + hi), -rx * 1, ry * (0.06 - hi));
    }
    g2.closePath();
  }
  function hairSideBack(g2, L, rx, ry, view) {
    const P = () => {
      if (view === "back") {
        if (L.hairStyle === "bob" || L.hairStyle === "wave") {
          g2.moveTo(-rx * 1.14, ry * 0.5);
          g2.ellipse(0, -ry * 0.08, rx * 1.12, ry * 1.04, 0, Math.PI * 0.85, Math.PI * 2.15);
          g2.lineTo(rx * 0.5, ry * 0.42);
          g2.lineTo(0, ry * 0.56);
          g2.lineTo(-rx * 0.5, ry * 0.42);
          g2.closePath();
        } else {
          const lo = L.hat ? 0.36 : 0.4;
          g2.moveTo(-rx * 1, ry * lo);
          g2.ellipse(0, -ry * 0.04, rx * 1.04, ry * 1, 0, Math.PI * 0.97, Math.PI * 2.03);
          g2.quadraticCurveTo(rx * 0.6, ry * (lo + 0.24), rx * 0.12, ry * (lo + 0.3));
          g2.lineTo(0, ry * (lo + 0.38));
          g2.lineTo(-rx * 0.12, ry * (lo + 0.3));
          g2.quadraticCurveTo(-rx * 0.6, ry * (lo + 0.24), -rx * 1, ry * lo);
        }
      } else {
        const long = L.hairStyle === "bob" || L.hairStyle === "wave";
        g2.moveTo(rx * 0.55, -ry * 0.82);
        g2.quadraticCurveTo(rx * 0.1, -ry * 0.45, -rx * 0.12, -ry * 0.2);
        g2.quadraticCurveTo(-rx * 0.3, long ? ry * 0.3 : ry * 0.05, long ? -rx * 0.3 : -rx * 0.45, long ? ry * 0.7 : ry * 0.6);
        if (long) g2.quadraticCurveTo(-rx * 1.1, ry * 0.75, -rx * 1.07, 0);
        else {
          g2.lineTo(-rx * 0.86, ry * 0.56);
          g2.quadraticCurveTo(-rx * 1.02, ry * 0.3, -rx * 1.07, 0);
        }
        g2.ellipse(0, -ry * 0.04, rx * 1.07, ry * 1.04, 0, Math.PI, Math.PI * 1.72);
        g2.lineTo(rx * 0.9, -ry * 0.6);
        g2.quadraticCurveTo(rx * 0.7, -ry * 0.72, rx * 0.55, -ry * 0.82);
      }
      g2.closePath();
    };
    g2.beginPath();
    P();
    g2.fillStyle = L.hair;
    g2.fill();
    dynBand(g2, P, 0.03, 0.02, "#c9bccc");
    g2.beginPath();
    P();
    inkS(g2);
    g2.lineWidth = 55e-4;
    g2.strokeStyle = "rgba(36,23,38,.5)";
    if (view === "back") {
      brush(g2, [rx * 0.05, -ry * 0.75], [-rx * 0.2, -ry * 0.55], [-rx * 0.1, -ry * 0.3], 2e-3, 8e-3, 1e-3, "rgba(255,255,255,.22)");
      return;
    }
    g2.beginPath();
    g2.moveTo(-rx * 0.2, -ry * 0.8);
    g2.quadraticCurveTo(-rx * 0.7, -ry * 0.6, -rx * 0.8, -ry * 0.1);
    g2.stroke();
  }
  function headTex(who, view) {
    const L = LOOKS[who], k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k;
    return mk(`head:${who}:${view}`, rx * 2.8, ry * 3, rx * 1.4, ry * 1.6, 1150, (g2) => {
      if (L.hairStyle === "bun") {
        const bx = view === "side" ? -rx * 0.75 : 0, by = view === "side" ? -ry * 0.75 : -ry * 1.02;
        g2.beginPath();
        g2.arc(bx, by, 0.075 * k, 0, 7);
        fillInk(g2, L.hair);
        g2.beginPath();
        g2.arc(bx, by, 0.045 * k, 0.5, 2.6);
        g2.lineWidth = 5e-3;
        g2.strokeStyle = "rgba(36,23,38,.5)";
        g2.stroke();
      }
      const hp = headPts(who, view, rx, ry), P = () => poly(g2, hp);
      inkUnder(g2, P);
      g2.beginPath();
      P();
      g2.fillStyle = FACE;
      g2.fill();
      dynBand(g2, P, FACE_SH.dx * k, FACE_SH.dy * k, FACE_SH.col);
      if (!FACE_DYN && L.hat && view !== "back" && FACE_SH.brim > 0) {
        g2.save();
        g2.beginPath();
        P();
        g2.clip();
        g2.globalCompositeOperation = "multiply";
        g2.beginPath();
        g2.moveTo(-rx * 1.2, -ry * 1.2);
        g2.lineTo(rx * 1.2, -ry * 1.2);
        g2.lineTo(rx * 1.2, -ry * FACE_SH.brim + ry * 0.06);
        g2.quadraticCurveTo(0, -ry * FACE_SH.brim - ry * 0.05, -rx * 1.2, -ry * FACE_SH.brim + ry * 0.1);
        g2.closePath();
        g2.fillStyle = FACE_SH.col;
        g2.fill();
        g2.restore();
      }
      g2.beginPath();
      P();
      inkS(g2);
      {
        const sw = SHAPES[who].w, sh2 = SHAPES[who].h;
        inkSil = (x, y) => {
          const r = Math.hypot(x / (rx * sw), y / (ry * sh2));
          return Math.min(L.hat ? 0.3 : 1, Math.max(0, (r - 0.9) / 0.1));
        };
        try {
          if (view === "front") hairFront(g2, L, rx, ry);
          else hairSideBack(g2, L, rx, ry, view);
        } finally {
          inkSil = null;
        }
      }
      if (view === "side") {
        g2.beginPath();
        ell(g2, -rx * 0.18, ry * 0.12, 0.03 * k, 0.042 * k);
        fillInk(g2, L.skin, 9e-3);
        g2.beginPath();
        g2.arc(-rx * 0.18, ry * 0.12, 0.016 * k, -1.2, 1.2);
        g2.lineWidth = 5e-3;
        g2.stroke();
      }
      if (view === "back" && L.hairStyle !== "bob" && L.hairStyle !== "wave") for (const sx of [-1, 1]) {
        g2.beginPath();
        ell(g2, sx * rx * 1, ry * 0.12, 0.028 * k, 0.04 * k);
        fillInk(g2, FACE, 9e-3);
      }
      if (view === "back") {
        g2.beginPath();
        g2.moveTo(-0.05, ry * 0.86);
        g2.quadraticCurveTo(0, ry * 0.68, 0.05, ry * 0.75);
        g2.lineWidth = 5e-3;
        g2.strokeStyle = "rgba(36,23,38,.4)";
        g2.stroke();
      }
    });
  }
  function hatTex(who, view) {
    const L = LOOKS[who];
    if (!L.hat) return null;
    const k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k, col = L.hatCol, band = L.hatBand ?? INK, by0 = -ry * 0.58;
    const sd = view === "side" ? 1 : 0;
    const tilt = view === "side" ? L.hat === "cloche" ? 0.04 : 0.07 : view === "back" ? -SHAPES[who].tilt : SHAPES[who].tilt;
    return mk(`hat:${who}:${view}`, rx * 3.2, ry * 2.6, rx * 1.6, ry * 1.85, 1100, (g2) => {
      const by = L.hat === "cloche" ? by0 - 0.025 : L.hat === "cap" ? by0 + 0.01 : by0;
      g2.translate(0, by);
      g2.rotate(tilt);
      g2.translate(0, -by);
      const lens = (cx, hw, th, up, half) => {
        g2.beginPath();
        g2.moveTo(cx - hw, by - up);
        if (!half) g2.quadraticCurveTo(cx, by - th * 1.9, cx + hw, by - up);
        else g2.quadraticCurveTo(cx, by + th * 0.1, cx + hw, by - up);
        g2.quadraticCurveTo(cx, by + th * 2.1, cx - hw, by - up);
        g2.closePath();
        fillInk(g2, col);
      };
      if (L.hat === "fedora") {
        lens(sd * 0.03, rx * 1.42, 0.036, 0.03, false);
        const C = () => {
          g2.moveTo(-rx * 0.78, by);
          g2.lineTo(-rx * 0.68, by - 0.15);
          g2.quadraticCurveTo(-rx * 0.56, by - 0.205, -rx * 0.22, by - 0.19);
          g2.lineTo(-rx * 0.02, by - 0.155);
          g2.lineTo(rx * 0.2, by - 0.195);
          g2.quadraticCurveTo(rx * 0.58, by - 0.205, rx * 0.7, by - 0.15);
          g2.lineTo(rx * 0.8, by);
          g2.closePath();
        };
        inkUnder(g2, C, 0.6);
        g2.beginPath();
        C();
        g2.fillStyle = col;
        g2.fill();
        dynBand(g2, C, 0.04, 0, "#c8bccf");
        g2.save();
        g2.beginPath();
        C();
        g2.clip();
        g2.fillStyle = band;
        g2.beginPath();
        g2.moveTo(-rx, by - 0.05);
        g2.lineTo(rx, by - 0.058);
        g2.lineTo(rx, by - 8e-3);
        g2.lineTo(-rx, by - 8e-3);
        g2.closePath();
        g2.fill();
        g2.restore();
        g2.beginPath();
        C();
        inkS(g2);
        brush(g2, [-rx * 0.12, by - 0.17], [-rx * 0.06, by - 0.13], [-rx * 0.02, by - 0.11], 2e-3, 7e-3, 1e-3);
        lens(sd * 0.03, rx * 1.42, 0.036, 0.03, true);
      } else if (L.hat === "boater") {
        lens(sd * 0.02, rx * 1.34, 0.032, 0.012, false);
        const C = () => {
          g2.moveTo(-rx * 0.74, by);
          g2.lineTo(-rx * 0.66, by - 0.125);
          g2.lineTo(rx * 0.66, by - 0.125);
          g2.lineTo(rx * 0.74, by);
          g2.closePath();
        };
        inkUnder(g2, C, 0.6);
        g2.beginPath();
        C();
        g2.fillStyle = col;
        g2.fill();
        g2.save();
        g2.beginPath();
        C();
        g2.clip();
        g2.fillStyle = band;
        g2.fillRect(-rx, by - 0.062, rx * 2, 0.042);
        g2.lineWidth = 4e-3;
        g2.strokeStyle = "rgba(122,59,34,.45)";
        for (let x = -rx * 0.7; x < rx * 0.7; x += 0.02) {
          g2.beginPath();
          g2.moveTo(x, by - 0.125);
          g2.lineTo(x + 0.01, by - 0.062);
          g2.stroke();
        }
        g2.restore();
        g2.beginPath();
        C();
        inkS(g2);
        g2.beginPath();
        ell(g2, 0, by - 0.125, rx * 0.66, 0.026);
        fillInk(g2, col);
        lens(sd * 0.02, rx * 1.34, 0.032, 0.012, true);
      } else if (L.hat === "cloche") {
        const C = () => {
          g2.moveTo(-rx * 1.12, by + 0.05);
          g2.bezierCurveTo(-rx * 1.2, by - 0.24, rx * 1.14, by - 0.22, rx * 1.14, by + 0.09);
          g2.lineTo(rx * 1.22, by + 0.13);
          g2.quadraticCurveTo(rx * 0.3, by + 0.02, -rx * 1, by + 0.09);
          g2.lineTo(-rx * 1.12, by + 0.05);
          g2.closePath();
        };
        inkUnder(g2, C, 0.6);
        g2.beginPath();
        C();
        g2.fillStyle = col;
        g2.fill();
        dynBand(g2, C, 0.04, 0.02, "#c8bccf");
        g2.save();
        g2.beginPath();
        C();
        g2.clip();
        g2.beginPath();
        g2.moveTo(-rx * 1.2, by + 0.01);
        g2.quadraticCurveTo(0, by - 0.06, rx * 1.2, by + 0.05);
        g2.lineWidth = 0.035;
        g2.strokeStyle = band;
        g2.stroke();
        g2.restore();
        g2.beginPath();
        C();
        inkS(g2);
        const fx = sd ? -rx * 0.45 : rx * 0.62;
        for (let i = 0; i < 5; i++) {
          const a = i * 1.2566;
          g2.beginPath();
          g2.arc(fx + Math.cos(a) * 0.022, by - 0.04 + Math.sin(a) * 0.022, 0.019, 0, 7);
          fillInk(g2, "#f2e3c0", 5e-3);
        }
        g2.beginPath();
        g2.arc(fx, by - 0.04, 0.014, 0, 7);
        fillInk(g2, "#f2b234", 5e-3);
      } else if (L.hat === "cap") {
        const C = sd ? () => {
          g2.moveTo(-rx * 1.06, by + 0.02);
          g2.bezierCurveTo(-rx * 1.2, by - 0.2, rx * 1, by - 0.23, rx * 1.22, by - 0.01);
          g2.quadraticCurveTo(0, by + 0.05, -rx * 1.06, by + 0.02);
          g2.closePath();
        } : () => {
          g2.moveTo(-rx * 1.08, by + 0.02);
          g2.bezierCurveTo(-rx * 1.24, by - 0.17, rx * 1.1, by - 0.21, rx * 1.14, by - 0);
          g2.quadraticCurveTo(0, by + 0.05, -rx * 1.08, by + 0.02);
          g2.closePath();
        };
        inkUnder(g2, C, 0.6);
        g2.beginPath();
        C();
        g2.fillStyle = col;
        g2.fill();
        dynBand(g2, C, 0.04, 0.02, "#c8bccf");
        g2.save();
        g2.beginPath();
        C();
        g2.clip();
        g2.lineWidth = 4e-3;
        g2.strokeStyle = "rgba(36,23,38,.35)";
        for (const a of [-0.6, -0.2, 0.2, 0.6]) {
          g2.beginPath();
          g2.moveTo(sd * rx * 0.1, by - 0.13);
          g2.lineTo(a * rx * 1.4, by + 0.03);
          g2.stroke();
        }
        g2.restore();
        g2.beginPath();
        C();
        inkS(g2);
        g2.beginPath();
        g2.arc(sd * rx * 0.1, by - 0.13, 0.016, 0, 7);
        fillInk(g2, col, 6e-3);
        g2.beginPath();
        if (sd) {
          g2.moveTo(rx * 0.2, by + 0.015);
          g2.lineTo(rx * 1.5, by + 0.07);
          g2.quadraticCurveTo(rx * 1, by + 0.075, rx * 0.25, by + 0.05);
          g2.closePath();
        } else {
          g2.moveTo(-rx * 0.8, by + 0.02);
          g2.quadraticCurveTo(0, by - 5e-3, rx * 0.8, by + 0.02);
          g2.lineTo(rx * 0.66, by + 0.06);
          g2.quadraticCurveTo(0, by + 0.09, -rx * 0.66, by + 0.06);
          g2.closePath();
        }
        fillInk(g2, col);
      }
    });
  }
  var EXPR = {
    neutral: { e: "lid", b: "flat", m: "line" },
    happy: { e: "happy", b: "up", m: "smile" },
    fake: { e: "wide", b: "high", m: "teeth" },
    sad: { e: "dot", b: "worried", m: "frown" },
    smirk: { e: "half", b: "smirk", m: "smirk" },
    worried: { e: "wide", b: "worried", m: "wavy" },
    surprised: { e: "wide", b: "high", m: "o" },
    closed: { e: "closed", b: "flat", m: "smile" },
    wink: { e: "wink", b: "smirk", m: "smirk" },
    angry: { e: "lid", b: "angry", m: "frown" },
    smug: { e: "half", b: "smirk", m: "smile" },
    tired: { e: "tired", b: "worried", m: "pant" },
    proud: { e: "lid", b: "up", m: "smirk" },
    rage: { e: "dot", b: "angry", m: "grit" },
    grin: { e: "wide", b: "up", m: "grin" },
    shock: { e: "wide", b: "high", m: "teeth" }
  };
  var EX = 0.075;
  function eyesTex(k, q = 0) {
    q = Math.max(-2, Math.min(2, Math.round(q)));
    const px = q * 85e-4;
    return mk(`eyes:${k}:${q}`, 0.32, 0.16, 0.16, 0.08, 1300, (g2) => {
      for (const s of [-1, 1]) {
        const x = s * EX;
        let kk = k;
        if (k === "wink") kk = s > 0 ? "happy" : "dot";
        g2.beginPath();
        if (kk === "dot") {
          ell(g2, x, 0, 0.019, 0.027);
          g2.fillStyle = INK;
          g2.fill();
          g2.beginPath();
          g2.arc(x - 6e-3, -0.01, 55e-4, 0, 7);
          g2.fillStyle = "#fff";
          g2.fill();
        } else if (kk === "wide") {
          ell(g2, x, 0, 0.034, 0.038);
          fillInk(g2, "#fff", 8e-3);
          g2.beginPath();
          g2.arc(x + px, 4e-3, 0.014, 0, 7);
          g2.fillStyle = INK;
          g2.fill();
          g2.beginPath();
          g2.arc(x + px - 4e-3, -1e-3, 4e-3, 0, 7);
          g2.fillStyle = "#fff";
          g2.fill();
        } else if (kk === "lid") {
          g2.save();
          g2.beginPath();
          g2.moveTo(x - 0.05, -6e-3 + s * 2e-3);
          g2.lineTo(x + 0.05, -6e-3 - s * 2e-3);
          g2.lineTo(x + 0.05, 0.06);
          g2.lineTo(x - 0.05, 0.06);
          g2.closePath();
          g2.clip();
          g2.beginPath();
          ell(g2, x, 4e-3, 0.0205, 0.03);
          g2.fillStyle = INK;
          g2.fill();
          g2.restore();
          brush(g2, [x - s * 0.031, -75e-4 - 5e-4], [x, -75e-4], [x + s * 0.031, -55e-4], 9e-3, 95e-4, 4e-3);
        } else if (kk === "happy") brush(g2, [x - 0.026, 75e-4], [x, -0.0315], [x + 0.026, 75e-4], 4e-3, 0.013, 4e-3);
        else if (kk === "closed") brush(g2, [x - 0.0224, -3e-3], [x, 0.027], [x + 0.0224, -3e-3], 4e-3, 0.012, 4e-3);
        else if (kk === "blink") {
          g2.moveTo(x - 0.022, 4e-3);
          g2.quadraticCurveTo(x, 0.01, x + 0.022, 4e-3);
          g2.lineWidth = 0.01;
          g2.strokeStyle = INK;
          g2.stroke();
        } else if (kk === "half" || kk === "tired") {
          g2.ellipse(x, 0, 0.02, 0.026, 0, 0, Math.PI);
          g2.closePath();
          g2.fillStyle = INK;
          g2.fill();
          g2.beginPath();
          g2.moveTo(x - 0.03, -1e-3);
          g2.lineTo(x + 0.03, -1e-3);
          g2.lineWidth = 9e-3;
          g2.strokeStyle = INK;
          g2.stroke();
          if (kk === "tired") {
            g2.beginPath();
            g2.arc(x, 0.012, 0.026, Math.PI * 0.2, Math.PI * 0.8);
            g2.lineWidth = 4e-3;
            g2.strokeStyle = "rgba(36,23,38,.6)";
            g2.stroke();
          }
        }
      }
    });
  }
  function browsTex(k) {
    return mk(`brows3:${k}`, 0.36, 0.15, 0.18, 0.075, 1300, (g2) => {
      for (const s of [-1, 1]) {
        const i = s * 0.022, o = s * 0.134, W0 = 0.021, WM = 0.0195, W1 = 8e-3;
        const b = (y0, cy, y1, w0 = W0) => brush(g2, [i, y0], [(i + o) / 2, cy], [o, y1], w0, WM, W1);
        if (k === "flat") b(0.01, -4e-3, -4e-3);
        else if (k === "up") b(2e-3, -0.026, -2e-3);
        else if (k === "high") b(-0.016, -0.044, -0.018);
        else if (k === "worried") b(-0.024, -8e-3, 0.012);
        else if (k === "angry") b(0.022, 2e-3, -0.014, 0.028);
        else if (k === "smirk") {
          if (s > 0) b(-0.012, -0.042, -0.014);
          else b(0.012, 8e-3, 4e-3);
        }
      }
    });
  }
  function mouthTex(m, v) {
    return mk(`mouth2:${m}:${v}`, 0.28, 0.2, 0.14, 0.08, 1300, (g2) => {
      const L = 95e-4;
      g2.strokeStyle = INK;
      g2.lineWidth = L;
      const openD = (w, h, teeth = true) => {
        const P = () => {
          g2.moveTo(-w, -0.012);
          g2.quadraticCurveTo(0, -0.022, w, -0.012);
          g2.quadraticCurveTo(w * 0.95, h, 0, h);
          g2.quadraticCurveTo(-w * 0.95, h, -w, -0.012);
          g2.closePath();
        };
        g2.beginPath();
        P();
        g2.fillStyle = "#6a1e2a";
        g2.fill();
        g2.save();
        g2.beginPath();
        P();
        g2.clip();
        g2.beginPath();
        ell(g2, 0, h, w * 0.65, h * 0.5);
        g2.fillStyle = "#e8737a";
        g2.fill();
        if (teeth) {
          g2.fillStyle = "#fff";
          g2.fillRect(-w, -0.03, w * 2, 0.026);
        }
        g2.restore();
        g2.beginPath();
        P();
        inkS(g2, L);
      };
      const teethBox = (w, h, gap) => {
        const P = () => {
          const r = Math.min(h / 2, 0.02);
          g2.moveTo(-w + r, -h / 2);
          g2.lineTo(w - r, -h / 2);
          g2.quadraticCurveTo(w, -h / 2, w, -h / 2 + r);
          g2.lineTo(w, h / 2 - r);
          g2.quadraticCurveTo(w, h / 2, w - r, h / 2);
          g2.lineTo(-w + r, h / 2);
          g2.quadraticCurveTo(-w, h / 2, -w, h / 2 - r);
          g2.lineTo(-w, -h / 2 + r);
          g2.quadraticCurveTo(-w, -h / 2, -w + r, -h / 2);
          g2.closePath();
        };
        g2.beginPath();
        P();
        g2.fillStyle = gap > 0 ? "#6a1e2a" : "#fff";
        g2.fill();
        g2.save();
        g2.beginPath();
        P();
        g2.clip();
        g2.fillStyle = "#fff";
        if (gap > 0) {
          g2.fillRect(-w, -h / 2, w * 2, (h - gap) / 2);
          g2.fillRect(-w, gap / 2, w * 2, (h - gap) / 2);
        }
        g2.lineWidth = 5e-3;
        g2.strokeStyle = INK;
        const n = Math.round(w / 0.019);
        for (let i = -n + 1; i < n; i++) {
          g2.beginPath();
          g2.moveTo(i * (w / n), -h / 2);
          g2.lineTo(i * (w / n), h / 2);
          g2.stroke();
        }
        g2.beginPath();
        g2.moveTo(-w, gap > 0 ? -gap / 2 : 0);
        g2.lineTo(w, gap > 0 ? -gap / 2 : 0);
        if (gap > 0) {
          g2.moveTo(-w, gap / 2);
          g2.lineTo(w, gap / 2);
        }
        g2.stroke();
        g2.restore();
        g2.beginPath();
        P();
        inkS(g2, L);
      };
      const talkOpen = v !== "M";
      if (m === "teeth" || m === "grit") {
        const w = m === "teeth" ? 0.06 : 0.048;
        teethBox(w, v === "A" ? 0.06 : v === "O" ? 0.055 : 0.042, v === "A" ? 0.022 : v === "O" ? 0.016 : v === "E" ? 8e-3 : 0);
        if (m === "teeth") {
          g2.beginPath();
          g2.moveTo(-w - 0.012, -0.016);
          g2.quadraticCurveTo(-w - 4e-3, -4e-3, -w, 0);
          g2.moveTo(w + 0.012, -0.016);
          g2.quadraticCurveTo(w + 4e-3, -4e-3, w, 0);
          g2.lineWidth = 7e-3;
          g2.stroke();
        }
        return;
      }
      if (talkOpen) {
        if (v === "A") openD(m === "grin" ? 0.058 : 0.036, m === "grin" ? 0.065 : 0.045, m === "grin");
        else if (v === "E") openD(m === "grin" ? 0.06 : 0.038, 0.026, m === "grin");
        else {
          g2.beginPath();
          ell(g2, 3e-3, 0.01, 0.019, 0.025);
          g2.fillStyle = "#6a1e2a";
          g2.fill();
          inkS(g2, L);
        }
        return;
      }
      g2.beginPath();
      if (m === "line") brush(g2, [-0.024, 5e-3], [4e-3, 8e-3], [0.03, -5e-3], 4e-3, 0.0105, 5e-3);
      else if (m === "smile") brush(g2, [-0.03, -2e-3], [0, 0.024], [0.036, -0.016], 4e-3, 0.0115, 5e-3);
      else if (m === "grin") openD(0.058, 0.065);
      else if (m === "frown") brush(g2, [-0.03, 0.01], [-4e-3, -0.012], [0.028, 0.018], 5e-3, 0.011, 4e-3);
      else if (m === "smirk") {
        brush(g2, [-0.026, 8e-3], [8e-3, 0.014], [0.036, -0.012], 4e-3, 0.0105, 6e-3);
        g2.beginPath();
        g2.moveTo(0.032, -0.02);
        g2.quadraticCurveTo(0.043, -0.011, 0.038, -3e-3);
        g2.lineWidth = 55e-4;
        g2.stroke();
      } else if (m === "o") {
        ell(g2, 4e-3, 8e-3, 0.016, 0.021);
        g2.fillStyle = "#6a1e2a";
        g2.fill();
        inkS(g2, L);
      } else if (m === "wavy") {
        g2.moveTo(-0.03, 6e-3);
        for (let i = 1; i <= 5; i++) g2.lineTo(-0.03 + i * 0.0125, (i % 2 ? -5e-3 : 5e-3) - i * 15e-4);
        g2.lineWidth = 94e-4;
        g2.stroke();
      } else if (m === "pant") {
        ell(g2, 0, 0.012, 0.03, 0.026);
        g2.fillStyle = "#6a1e2a";
        g2.fill();
        g2.save();
        g2.clip();
        g2.beginPath();
        ell(g2, 0, 0.034, 0.02, 0.014);
        g2.fillStyle = "#e8737a";
        g2.fill();
        g2.restore();
        g2.beginPath();
        ell(g2, 0, 0.012, 0.03, 0.026);
        inkS(g2, L);
      }
    });
  }
  function accTex(who) {
    const L = LOOKS[who];
    return mk(`acc2:${who}`, 0.44, 0.32, 0.22, 0.16, 1200, (g2) => {
      g2.fillStyle = "rgba(232,110,100,.14)";
      for (const s of [-1, 1]) {
        g2.beginPath();
        ell(g2, s * 0.128, 0.058, 0.03, 0.018);
        g2.fill();
      }
      if (L.mustache) {
        const P = () => {
          g2.moveTo(0, 0.045);
          g2.bezierCurveTo(-0.02, 0.03, -0.065, 0.03, -0.07, 0.065);
          g2.quadraticCurveTo(-0.035, 0.062, 0, 0.07);
          g2.quadraticCurveTo(0.035, 0.062, 0.07, 0.065);
          g2.bezierCurveTo(0.065, 0.03, 0.02, 0.03, 0, 0.045);
          g2.closePath();
        };
        g2.beginPath();
        P();
        fillInk(g2, L.hair === "#dedbe4" ? "#bfbac6" : L.hair, 7e-3);
      }
      if (L.glasses) {
        rawInk++;
        for (const s of [-1, 1]) {
          g2.beginPath();
          g2.arc(s * EX, 6e-3, 0.043, 0, 7);
          g2.lineWidth = 0.0105;
          g2.strokeStyle = INK;
          g2.stroke();
          g2.fillStyle = "rgba(255,255,255,.12)";
          g2.fill();
        }
        g2.beginPath();
        g2.moveTo(-EX + 0.043, 1e-3);
        g2.quadraticCurveTo(0, -0.011, EX - 0.043, 1e-3);
        g2.lineWidth = 9e-3;
        g2.stroke();
        rawInk--;
      }
    });
  }

  // src/sheet.js
  var CAST = [
    ["goldman", "Goldman \u2014 pemilik toko", 0],
    ["woman", "Woman \u2014 pembeli", 0],
    ["man", "Man \u2014 pekerja kuat", 0],
    ["grandma", "Grandma \u2014 nenek", 0],
    ["youngman", "Youngman \u2014 pemuda", 0],
    ["youngwoman", "Youngwoman \u2014 pemudi", 0],
    ["shopper", "Shopper \u2014 pembeli lelah", 0],
    ["shopper2", "Shopper2 \u2014 tuan pembeli", 0],
    ["kid", "Kid \u2014 anak", 0],
    ["magee", "Magee \u2014 penemu tua", 0],
    ["preacher", "Preacher \u2014 pendeta", 0],
    ["rancher", "Rancher \u2014 peternak", 0],
    ["cop", "Cop \u2014 polisi", 0],
    ["nurse", "Nurse \u2014 perawat *", 1],
    ["teacher", "Teacher \u2014 guru *", 1],
    ["banker", "Banker \u2014 bankir *", 1],
    ["oldman", "Oldman \u2014 kakek *", 1],
    ["paperboy", "Paperboy \u2014 loper koran *", 1],
    ["mechanic", "Mechanic \u2014 mekanik *", 1],
    ["baker", "Baker \u2014 pembuat roti *", 1]
  ];
  var cv = document.getElementById("cv");
  var g = cv.getContext("2d");
  var W = cv.width;
  var H = cv.height;
  function part(p, px, py, theta, ppm, sx = 1, sy = 1) {
    if (!p) return;
    g.save();
    g.translate(px, py);
    g.rotate(-theta);
    g.drawImage(p.tex.image, -p.ax * ppm * sx, -p.ay * ppm * sy, p.w * ppm * sx, p.h * ppm * sy);
    g.restore();
  }
  function inkfill(t, px, py, theta, ppm, sy = 1) {
    part(t.ink, px, py, theta, ppm, 1, sy);
    part(t.fill, px, py, theta, ppm, 1, sy);
  }
  function child(px, py, theta, dx, dy, ppm) {
    const c = Math.cos(theta), s = Math.sin(theta);
    return [px + (dx * c - dy * s) * ppm, py - (dx * s + dy * c) * ppm];
  }
  function drawChar(who, cx, groundY, ppm) {
    const L = LOOKS[who], S = L.scale ?? 1, hk = L.headK ?? 1, big = !!L.bigArms;
    const u = ppm * S;
    g.save();
    g.fillStyle = "rgba(36,23,38,0.20)";
    g.beginPath();
    g.ellipse(cx, groundY + 6, 0.27 * u, 0.045 * u, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    const hipY = SK.T + SK.S + SK.FH;
    const hips = [cx, groundY - hipY * u];
    const thigh = limbTex("leg", SK.T), shin = limbTex("shin", SK.S);
    const foot = footTex("front", L.shoe ?? "#2a1d1a", L.outfit === "dress");
    const ua = limbTex(big ? "bigU" : "arm", SK.UA, FACE), fa = limbTex(big ? "bigF" : "fore", SK.FA, FACE);
    const hand = handTex("fist", big, FACE);
    for (const sg of [-1, 1]) {
      const hip = child(hips[0], hips[1], 0, sg * SK.HX, 0, u);
      const th = sg * 0.035;
      inkfill(thigh, hip[0], hip[1], th, u);
      const knee = child(hip[0], hip[1], th, 0, -SK.T, u);
      inkfill(shin, knee[0], knee[1], th, u);
      const ankle = child(knee[0], knee[1], th, 0, -SK.S, u);
      inkfill(foot, ankle[0], ankle[1], 0, u);
    }
    part(bodyTex(who, "front"), hips[0], hips[1], 0, u);
    for (const sg of [-1, 1]) {
      const sh = child(hips[0], hips[1], 0, sg * SK.SX, SK.SY, u);
      const a0 = sg * 0.09, a1 = sg * 0.08;
      inkfill(ua, sh[0], sh[1], a0, u);
      const el = child(sh[0], sh[1], a0, 0, -SK.UA, u);
      inkfill(fa, el[0], el[1], a0 + a1, u);
      const wr = child(el[0], el[1], a0 + a1, 0, -SK.FA, u);
      inkfill(hand, wr[0], wr[1], a0 + a1, u);
    }
    const neck = child(hips[0], hips[1], 0, 0, SK.NECK, u);
    const head = child(neck[0], neck[1], 0, 0, SK.HC * hk, u);
    part(headTex(who, "front"), head[0], head[1], 0, u);
    const ex = EXPR.neutral;
    const face = (p, dy) => {
      const q = child(head[0], head[1], 0, 0, dy * hk, u);
      part(p, q[0], q[1], 0, u * hk);
    };
    face(eyesTex(ex.e, 0), -4e-3);
    face(browsTex(ex.b), 0.066);
    face(mouthTex(ex.m, "M"), -0.112);
    face(accTex(who), 0);
    part(hatTex(who, "front"), head[0], head[1], 0, u);
  }
  function bg() {
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#f7ecd7");
    grad.addColorStop(1, "#ecd9b8");
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
  }
  function sheet() {
    bg();
    g.fillStyle = "#241726";
    g.textAlign = "center";
    g.font = "bold 54px Arial, sans-serif";
    g.fillText("OMNIVISION \u2014 20 KARAKTER", W / 2, 72);
    g.font = "28px Arial, sans-serif";
    g.fillStyle = "#5a4a3a";
    g.fillText("13 dari kode asli zip  \u2022  7 bertanda * direkonstruksi dari deskripsi CHARACTERS.md (tidak ada di kode)", W / 2, 116);
    const cols = 5, rows = 4, top = 140;
    const cw = W / cols, ch = (H - top) / rows;
    CAST.forEach(([who, label], i) => {
      const cx = i % cols * cw + cw / 2;
      const cellTop = top + Math.floor(i / cols) * ch;
      g.save();
      g.fillStyle = "rgba(255,252,244,0.75)";
      g.strokeStyle = "rgba(36,23,38,0.25)";
      g.lineWidth = 2;
      const m = 10;
      g.beginPath();
      g.roundRect(i % cols * cw + m, cellTop + m, cw - 2 * m, ch - 2 * m, 18);
      g.fill();
      g.stroke();
      g.restore();
      drawChar(who, cx, cellTop + ch - 78, 235);
      g.fillStyle = "#241726";
      g.font = "bold 27px Arial, sans-serif";
      g.textAlign = "center";
      g.fillText(label, cx, cellTop + ch - 34);
    });
  }
  function portrait(i) {
    bg();
    const [who, label, recon] = CAST[i];
    drawChar(who, W / 2, H - 300, 980);
    g.fillStyle = "#241726";
    g.textAlign = "center";
    g.font = "bold 72px Arial, sans-serif";
    g.fillText(label, W / 2, H - 170);
    g.font = "34px Arial, sans-serif";
    g.fillStyle = "#5a4a3a";
    g.fillText(recon ? "rekonstruksi dari deskripsi CHARACTERS.md" : "dari kode asli di zip", W / 2, H - 110);
  }
  window.renderFrame = (t) => {
    const f = Math.round(t * 30);
    if (f <= 0) sheet();
    else portrait(Math.min(19, f - 1));
  };
  window.ready = true;
  sheet();
})();
