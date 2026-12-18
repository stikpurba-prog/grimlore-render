# GrimLore Render — Tes Render Three.js di GitHub Actions

Repositori tes untuk me-render adegan Three.js (dokumenter misteri 3D,
"Kasus Kereta Terakhir", cerita fiksi) di mesin GitHub Actions, supaya lebih
cepat daripada render lokal.

## Cara kerja

- Adegan: `scene-v4.html` + `assets.js` + `three.module.js` + `three.core.js`
- Renderer: `render.mjs` (puppeteer-core + chrome-headless-shell, WebGL swiftshader)
- Workflow `.github/workflows/render.yml` jalan otomatis saat push ke `main`
  atau manual lewat tab Actions (workflow_dispatch):
  1. 4 job paralel, masing-masing me-render 253 frame
     (total 1012 frame, 1280x720, 20 fps, durasi 50,6 detik)
  2. Job gabung menyatukan frame jadi `hasil-render.mp4` (tanpa audio)
  3. Hasilnya bisa diunduh di tab Actions sebagai artifact **hasil-render**

Voice over dimux belakangan di mesin lokal.

Catatan: repositori ini publik agar runner GitHub gratis dan lebih kencang
(4 vCPU / 16 GB). Isinya proyek tes fiksi, tidak ada data rahasia.
