# Hasil implementasi Branding Sidebar Phoenix

1 Desember 2026

## Acuan dan backup

- Acuan UI adalah preview v5 yang disetujui. Acuan perilaku lama dicocokkan dengan form Site Configuration, skrip Vue, controller, layout tema, migrasi lama, dan tes Site Logo Settings.
- Drive E tidak tersedia pada sesi ini. Ringkasan chat 24 November di drive C digunakan untuk orientasi. Graphify ditelusuri melalui SiteLogoSettingsTest, logoSettingsIndex, siteLogo, dan Site_Config. Graphify dipakai dalam mode baca.
- Tujuh file source yang sudah ada dicadangkan sebelum diedit. Salinan ada di folder backups dan daftarnya ada di backup-files.txt. Hash tiap salinan diverifikasi saat dibuat.

## File implementasi

- Controller dan resolver memakai `app/Http/Controllers/Web/Awesome_Admin/Awesome_Admin_Config_Controller.php` dan `app/Support/SiteBranding.php`.
- Migrasi aditif berada di `database/migrations/2026_12_01_000001_add_sidebar_branding_to_site_config_table.php`.
- Form asli memuat partial `resources/views/awesome_admin/sidebar_branding_settings.blade.php` dari `awesome_admin_config.blade.php`. Runtime form tetap memakai `public/assets/js/vue3/manage_config/vueV3-manage-config-2026.js`.
- Partial `resources/views/components/cms/sidebar-branding.blade.php` dipakai oleh layout CMS Aurora, Prism, dan Equinox. Dua stylesheet ditambahkan di `public/assets/css/cms`.
- Tes fitur diperbarui di `tests/Feature/SiteLogoSettingsTest.php`.

## Kompatibilitas

- Kolom lama dan rute file tetap dipakai. Logo lama yang muncul sebagai ikon memakai slot ikon. Logo horizontal memakai slot serta pengaturan lebar terpisah, dengan nilai awal 140 px. Site Name tetap berasal dari General Settings.
- Data tanpa mode baru menjalankan tampilan legacy. Ketika mode gambar disimpan secara eksplisit, aset bawaan Phoenix tersedia jika slotnya kosong. Placeholder pada kartu pilihan berupa SVG generik.
- Upload, klik atau drag-and-drop, hapus, metadata, lima satuan, preview ukuran, batas 5 MB, dan Submit diuji. Penggantian aset menyimpan file baru sebelum menghapus aset lama sesudah commit.

## Bukti kualitas

- `phpunit-branding-final.txt` mencatat 7 tes dan 82 assertion lulus pada MySQL terpisah. Cakupannya termasuk rute lama, kedua slot, validasi, dan rollback ketika penyimpanan gagal.
- Folder `e2e-arunika_aurora`, `e2e-arunika_prism`, dan `e2e-arunika_equinox` memuat hasil browser. Tiap tema lulus delapan kombinasi branding, simpan dan reload dua aset, hapus dan fallback, simpan thumbnail lama, serta layout gelap pada lebar 390 px. Hasil mencatat nol JavaScript page error.
- Migrasi sudah berjalan di Laragon. Skema dan enam default kolom baru terverifikasi. Pemeriksaan snapshot awal memakai nama tabel tanpa prefix sehingga hash sebelum migrasi tidak terbentuk. Binlog menunjukkan nol perubahan nilai pada kolom logo selama pekerjaan. Dua update terpisah yang terlihat hanya menyentuh font_size dan updated_at.
- Laravel dengan database aktif merender rute konfigurasi dengan HTTP 200 melalui uji kernel baca saja. Aset JS dan CSS dari Laragon mengembalikan HTTP 200 dengan hash yang cocok dengan source.
- Pemeriksaan sintaks PHP dan JavaScript serta git diff --check lulus. Database uji sementara dibersihkan.
- Audit awal menemukan perintah route:list gagal merefleksikan rute lama yang menunjuk ke Testing_Controller. Temuan tersebut berada di luar pengujian Branding Sidebar.
