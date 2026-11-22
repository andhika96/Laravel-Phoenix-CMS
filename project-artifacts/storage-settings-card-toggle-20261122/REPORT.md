# Sakelar dan tata letak kartu Storage Settings

22 November 2026. Revisi tersedia pada [Storage Settings di Laragon](http://laravel-13-phoenix.aruna/awesome_admin/storage).

## Tampilan

- Sakelar Bootstrap CMS berada di kanan atas kartu. Nama, jenis storage, dan label peran berada dalam kelompok di kiri. Lokasi, hasil tes, dan tindakan berada di baris yang sejajar. Jarak antarkartu berukuran 20 px pada desktop dan 18 px pada mobile. [Desktop](images/storage-cards-desktop.png) · [Mobile](images/storage-cards-mobile.png)
- Sakelar menampilkan revisi yang sedang dipakai. Profil tujuan harus lulus Test Connection. Klik atau ketuk membuka modal konfirmasi CMS, dan status baru mengikuti respons Laravel. Profil yang sedang dipakai hanya dapat diganti dengan mengaktifkan profil lain. Revisi tertunda memiliki status tersendiri sampai tes dan aktivasi selesai. [Konfirmasi](images/card-confirmation.png) · [Notice dan hasil aktivasi](images/card-activation-success.png)
- Tab Konfigurasi aktif tetap menyediakan ringkasan profil aktif dan sebelumnya beserta pilihan tujuan. Aksi dari kartu dan tab memakai fungsi Vue, endpoint, dan modal konfirmasi yang sama.

## Verifikasi

- **Laragon melalui Chrome.** Halaman dibuka sebagai admin dan merespons HTTP 200. Satu kartu Local Laravel aktual tampil dengan sakelar aktif. Pemeriksaan browser membuat nol permintaan mutasi storage. [Tampilan Laragon](images/storage-live-laragon.png) · [Bukti HTTP dan browser](qc/laragon-live-readonly.json)
- **Kartu pada sandbox Laravel.** Pengukuran pada 1440, 1024, 390, dan 320 px menghasilkan kisi 3, 2, 1, dan 1 kolom dengan isi setiap baris sejajar dan tanpa overflow horizontal. Target ketuk sakelar berukuran 44 px. Klik, ketuk mobile, keyboard, pembatalan, pengembalian fokus, dan konfirmasi diuji. [Bukti pengujian sakelar](qc/browser-proof.json)
- **Aktivasi dan alur lama.** Tes mencakup penguncian profil gagal atau belum dites, sakelar yang menunggu respons, perpindahan profil aktif ke fallback, revisi tersimpan, Notice, dan sesi kedua dengan revisi usang yang ditolak dengan HTTP 422. Regresi browser juga mencakup filter, pencarian, tambah, edit, hapus, Test Connection, modal, dan tautan edit. [Regresi browser](qc/browser-regression.json)
- **Backend.** PHPUnit lulus 7 tes dan 67 assertion, mencakup resolusi media, fallback, pemulihan file ketika penggantian gagal, dan File Manager. Provider S3 diuji lewat emulator lokal. Validasi browser memakai Chrome. [Hasil PHPUnit](qc/phpunit-storage.txt)

## File dan cadangan

- Perubahan aplikasi ada pada tiga file. [Blade halaman](../../resources/views/awesome_admin/awesome_admin_storage.blade.php) · [CSS kartu](../../public/assets/css/cms/storage-settings.css) · [Vue Storage Settings](../../public/assets/js/vue3/manage_storage/vueV3-manage-storage-2026.js)
- Backup dibuat sebelum perubahan dan diperiksa dengan SHA-256. Hash controller, route, service storage, modal, Notice, breadcrumbs, dan Graphify cocok dengan keadaan sebelum pekerjaan. [Manifest backup](backup/manifest.json) · [Hash baseline](qc/protected-before.json)
- Memori drive E tidak tersedia. Catatan Codex di drive C digunakan untuk konteks modal bersama dan tipografi Site Config, lalu diperiksa terhadap source aktif dan tampilan browser.
- Query Graphify memakai kata kunci `StorageProfiles StorageSettingsController Vue3 Manage Themes form switch`. Snapshot menemukan referensi tema dan storage File Manager. Verifikasi aksi aktivasi memakai source terbaru di Blade, Vue, controller StorageSettingsController, dan service StorageProfiles. Pola sakelar diperiksa pada Manage Appearance, template Manage Article, dan CSS Bootstrap CMS. Pembaruan Graphify menunggu perintah manual.
