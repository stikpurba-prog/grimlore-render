# Contoh render three.js yang konsisten
    pip install -r requirements.txt && playwright install chromium && npm install
    python render.py cek
    python render.py frame 0 1
    python render.py video      # perlu ffmpeg

Di GitHub: tab Actions > Render video > Run workflow. Jalankan tanpa centang dulu,
unduh `cek`, baru jalankan lagi dengan centang untuk video penuh.
Folder `.github` harus ikut terunggah (sering tersembunyi).
