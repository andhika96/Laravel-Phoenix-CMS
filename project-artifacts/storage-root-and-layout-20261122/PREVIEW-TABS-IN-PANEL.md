# Preview Storage Settings dengan tab di dalam panel

Breadcrumb berada di atas kartu heading. Kartu heading menempatkan pencarian yang ringkas di sebelah tombol Tambah profil. Pada lebar 390 dan 320 px, kedua kontrol tetap sejajar pada baris di bawah judul. Tab dan filter berada di dalam panel daftar profil, dengan tab di kiri dan filter di kanan. Garis bawah mengikuti lebar tab. Kartu profil dimulai 16 px di bawah baris tersebut dan heading Profil penyimpanan dihilangkan. Label filter dipersingkat agar muat pada lebar 320 px.

Chrome memverifikasi posisi dan lebar kontrol, batas garis bawah, filter tipe, pencarian, perpindahan tab, dan buka-tutup modal pada lebar 1600, 1024, 390, dan 320 px. Preview memakai halaman Laravel dalam sandbox dengan profil contoh dan memblokir request yang menyimpan konfigurasi. [Hasil QA](qc/tabs-in-panel-preview.json)

File yang dibaca ialah Blade dan stylesheet Storage Settings serta skrip preview sebelumnya. Graphify dipakai untuk melihat relasi view Storage Settings, breadcrumb, dan Vue dengan `graphify explain awesome_admin_storage.blade.php`. Relasi sumber ditampilkan sebagai `EXTRACTED`. Catatan memori Phoenix dipakai untuk mempertahankan alur preview sebelum implementasi.

Perubahan ada di [skrip preview](manage-users-header-preview.cjs) dan [CSS preview](manage-users-header-preview.css). Kedua file dibackup di folder `backup` dengan penanda `tabs_inside_panel` dan `compact_controls`. Hash source UI asli dan graph diverifikasi. Source CMS dan data Graphify menunggu implementasi atau pembaruan terpisah sesuai permintaan.
