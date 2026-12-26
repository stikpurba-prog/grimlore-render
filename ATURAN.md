# Aturan untuk yang mengubah kode ini (baca dulu)
1. `gambar(frame)` harus menghasilkan gambar yang sama untuk nomor frame yang sama.
   Waktu = frame / fps. Dilarang: THREE.Clock, Date.now, Math.random tanpa seed, setAnimationLoop.
2. Posisi, gerakan, dan kamera diatur di `cerita.json`, bukan ditanam di kode.
3. Semua aset dimuat dulu, baru `window.siap = true`.
4. Versi library dikunci (package.json, requirements.txt).
5. Urutan kerja: `python render.py cek` -> lihat hasil/cek.jpg -> minta persetujuan -> render penuh.
6. Ubah satu hal per revisi. Jangan menulis ulang bagian yang sudah benar.
7. Kalau menambah jenis kesalahan baru yang bisa dicek otomatis, tambahkan di `periksa()`.
8. Catat kesalahan dan perbaikannya di CATATAN.md.
