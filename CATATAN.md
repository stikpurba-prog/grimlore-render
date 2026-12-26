# Catatan kesalahan

| Tanggal | Masalah | Penyebab | Perbaikan |
|---|---|---|---|
| 2026-12-26 | GAGAL memuat adegan: mulut tidak ketemu: Firdan di GitHub | GLB ringan aset/09-Firdan.glb keping mulutnya menyatu ke komponen kepala (tidak ada komponen kecil di mulutY 1,32), beda dari GLB lokal; Sinta masih terpisah | index.html: tanpa keping tapi z wajah ketemu, pakai geometri utuh + oval mulut menutup mulut bawaan; tetap gagal bila z tidak ketemu |
