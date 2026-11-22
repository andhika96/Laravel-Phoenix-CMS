# Implementasi Storage Settings

- Tambahkan konfigurasi multi-profil di DB dengan pointer revisi aktif dan revisi yang aktif tepat sebelumnya.
- Pakai disk public sebagai titik integrasi untuk path media CMS dan route storage sebagai titik resolusi URL. Batasi fallback ke dua revisi. Pertahankan direktori lokal untuk font, cache, dan data internal.
- Ganti penulisan thumbnail berbasis path fisik dengan stream/encode ke disk. Pertahankan rollback penggantian dan uji data lama, kedua salinan media, serta kegagalan.
- Hubungkan CKFinder sambil mempertahankan ACL dan cache lokal. Pakai revisi yang dipilih untuk sesi File Manager agar upload yang sedang berjalan bisa selesai di koneksi awal.
- Implementasikan form tema CMS, uji koneksi, dan aktivasi sebagai operasi terpisah. Verifikasi Local, penyedia kompatibel S3, dan browser sebelum menyatakan selesai.
