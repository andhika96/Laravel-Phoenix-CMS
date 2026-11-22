# Preview Revamp Storage Settings

22 November 2026. Tiga desain pengganti menggunakan layout tema Aurora, ukuran teks Site Config, dan empat profil contoh Local/S3 yang sama.

| Opsi | Cara pakai | Desktop | Mobile |
| --- | --- | --- | --- |
| A. Panel koneksi | Lokasi aktif dan sebelumnya terlihat di sebelah daftar. Tes dan edit tersedia per baris. | [A desktop](images/operations-desktop.png) | [A mobile](images/operations-mobile.png) |
| B. Kartu profil | Setiap kartu mengelompokkan lokasi, status, tes terakhir, dan tindakan profil. | [B desktop](images/cards-desktop.png) | [B mobile](images/cards-mobile.png) |
| C. Tab konfigurasi | Pergantian storage dikerjakan di tab Konfigurasi aktif. Daftar, edit, dan tes untuk semua profil tersedia di tab Profil tersimpan. | [C desktop](images/tabs-desktop.png) dan [daftar profil](images/tabs-profiles-desktop.png) | [C mobile](images/tabs-mobile.png) |

[Pembanding](index.html) menyediakan pilihan layout dan ukuran layar. [Dialog profil S3](images/s3-editor-redesign.png) memakai kelas ukuran CRUD dan footer Bootstrap Phoenix. [Hasil tes](images/shared-notice-redesign.png) memakai partial toast CMS yang juga digunakan Manage Appearance.

## Verifikasi

- Browser Chrome membuka Blade dan Vue di server loopback dengan DB SQLite contoh terpisah. Pada masing-masing opsi, breadcrumb menuju Awesome Admin, pencarian profil berjalan, formulir S3 terbuka, dan Escape mengembalikan fokus ke tombol pemicu. Dialog aktivasi diuji dengan membatalkannya.
- Test Connection untuk profil Local di sandbox menampilkan status proses pada tombol dan toast yang berisi hasil tulis, baca, dan hapus, tanpa navigasi dokumen. Pengukuran desktop dan mobile membuktikan kontrol mengikuti font layout tanpa overflow. [Bukti Chrome](browser-proof-redesign.json)
- Bagian revamp disimpan dalam folder ini. Halaman aktif menggunakan perbaikan breadcrumb dan versi Vue/notice yang telah diperiksa ulang. [Pemeriksaan halaman aktif di fixture](../storage-implementation-20261122/qc/browser-proof-breadcrumbs.txt)
- [Backup sebelum revamp](../storage-implementation-20261122/qc/revamp-backup.json) dipakai untuk mengembalikan draf Blade dan Vue dari source aktif sebelum preview. Penelusuran memakai Manage SMTP, Manage Appearance, registri breadcrumb, dan Graphify sebagai peta awal. Snapshot Graphify belum diperbarui sesuai instruksi pembaruan manual.
