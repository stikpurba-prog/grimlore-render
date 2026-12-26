# Paket GitHub uji gradasi v2 mulut

Scene sama dengan uji lokal yang disetujui Yiandraa "Ya sip render di github":
Firdan diam 0-0,8 bicara 0,8-2,8, CUT Sinta diam 3,0-3,8 bicara 3,8-5,8,
180 frame 30 fps deterministik frame/30, render GitHub 1280x720.
Model Firdan+Sinta ditanam base64 di uji-gradasi-v2/model-data.js karena
push snapshot hanya teks UTF-8. three.module.js dan addons/ memakai yang
sudah ada di root repo grimlore-render.
Workflow: .github/workflows/uji-gradasi-v2.yml, jalan saat push branch
uji-gradasi-v2 path uji-gradasi-v2/** atau workflow_dispatch.
Hasil artifact uji-gradasi-v2: MP4 hasil-github, cek 6 frame, log, info.
