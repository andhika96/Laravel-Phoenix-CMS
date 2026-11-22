# Implementasi tampilan Storage Settings Phoenix

22 November 2026. Desain kartu yang disetujui tersedia pada [Storage Settings di Laragon](http://laravel-13-phoenix.aruna/awesome_admin/storage).

## Tampilan halaman dan modal

- Tab Profil storage memuat filter Semua profil, Local Laravel, dan S3, pencarian, serta kartu dengan nama, lokasi, status, Test Connection, dan Lihat profil. Tab Konfigurasi aktif memuat storage aktif, profil sebelumnya, dan kontrol untuk mengaktifkan profil tujuan. Jarak dari bagian atas kartu ke lokasi berukuran 16 px, jeda di sekitar baris hasil tes 14 px, dan tombol berjarak 10 px dari garis pemisah pada ukuran layar yang diuji. Grid menyelaraskan isi kartu dalam tiap baris ketika judul profil membungkus. [Desktop](images/storage-profiles-desktop.png) · [Mobile](images/storage-profiles-mobile.png) · [Konfigurasi aktif](images/storage-active-desktop.png)
- Modal menggunakan `ph-modal-dialog`, pola panel `bg-body-secondary p-3 rounded`, label, kontrol, dan tombol footer yang mengacu pada Manage User dan Manage Article. Form S3 mengelompokkan konfigurasi dan kredensial. Pada mobile field masuk satu kolom dan bagian isi dapat digulir dengan tombol footer tetap terjangkau. [Form di Laragon](images/storage-live-editor.png) · [Form mobile](images/storage-editor-mobile.png) · [Modal hapus](images/storage-confirmation-delete.png)
- Halaman memakai instance Vue 3 dan Axios yang sudah dipakai Storage Settings. Komponen Notice dan breadcrumb berasal dari CMS. Profil aktif dengan perubahan tertunda terlihat di kartu dan modal detail. Tautan `?edit=new` dan `?edit={id}` membuka modal sesuai tujuan. [Notice Test Connection](images/storage-test-notice.png) · [Status revisi](images/storage-pending-revision.png)

## File dan cadangan

- Tiga file aktif diperbarui. [Blade Storage Settings](../../resources/views/awesome_admin/awesome_admin_storage.blade.php) · [CSS Storage Settings](../../public/assets/css/cms/storage-settings.css) · [Vue Storage Settings](../../public/assets/js/vue3/manage_storage/vueV3-manage-storage-2026.js)
- Empat partial Blade ditambahkan untuk form, detail, konfirmasi, dan ringkasan profil. [Editor](../../resources/views/awesome_admin/storage/editor.blade.php) · [Detail](../../resources/views/awesome_admin/storage/details.blade.php) · [Konfirmasi](../../resources/views/awesome_admin/storage/confirmation.blade.php) · [Ringkasan profil](../../resources/views/awesome_admin/storage/destination-summary.blade.php)
- Cadangan awal ketiga file aktif diverifikasi dengan SHA-256. Cadangan iterasi jarak dan modal, snapshot SQLite, dan tangkapan layar terdahulu tersedia di folder `backup`. [Manifest cadangan awal](backup/manifest.json)
- Hash route, controller, service storage atau media, komponen Notice, breadcrumbs, dan Graphify cocok dengan baseline. Perbandingan status Git di luar folder artifact menampilkan empat partial baru. Tiga file aktif sudah berstatus untracked sebelum implementasi. [Baseline hash](qc/backend-before.json)

## Pemeriksaan runtime

- **Laragon melalui Chrome.** Sesi admin membuka route Storage Settings dan menerima HTTP 200. Kartu, breadcrumbs, tab konfigurasi, dan form S3 terlihat. Form dibatalkan dengan jumlah mutasi storage nol. [Hasil smoke test](qc/laragon-live-readonly.json) · [Tampilan Laragon](images/storage-live-laragon.png)
- **Sandbox Laravel melalui Chrome.** Route dan controller aktual memakai SQLite, filesystem, dan sesi terisolasi. Pada lebar 1440, 1024, 390, dan 320 px, kolom berjumlah 3, 2, 1, dan 1. Kontrol mobile pada halaman memiliki tinggi minimal 44 px. Pencarian, filter, modal, fokus, tautan edit, dan ukuran judul kelompok form lolos. Tidak ada overflow horizontal, reload dari tindakan storage, atau error JavaScript.
- **Operasi storage.** Tambah, edit, hapus, dan validasi server berjalan di sandbox. Test Connection menampilkan spinner dan Notice bawaan. Uji Local serta S3 emulator mencakup hasil lulus dan gagal. Revisi aktif memerlukan tes baru. Aktivasi revisi pada lokasi fisik sama mempertahankan fallback, sedangkan switch ke Local menjadikan S3 profil sebelumnya. [Bukti browser](qc/browser-proof.json)
- **Regresi backend.** PHPUnit lulus 7 tes dengan 67 assertion, mencakup prioritas baca storage aktif, fallback ke profil sebelumnya, penggantian aset dan rollback, izin route, kredensial, emulator S3, dan File Manager. `node --check` untuk JavaScript serta `php -l` untuk router QA lulus. [Hasil PHPUnit](qc/phpunit-storage.txt)
- **Cakupan.** Uji tampilan dijalankan di Chrome dengan tema Aurora pada sandbox dan tema aktif Laragon saat smoke test. Provider S3 diuji dengan emulator lokal. Pengujian provider eksternal dan deployment produksi berada di luar cakupan verifikasi ini.

## Referensi teknis

- Memori drive E tidak tersedia. Memori lokal Codex memuat keputusan menerapkan preview yang sudah disetujui, memakai modal bersama, dan mengikuti tipografi Site Config. Perilaku dan tampilan diperiksa ulang pada source dan browser.
- Query Graphify memakai kata kunci `StorageProfiles CmsStorage StorageSettingsApp AwesomeAdminStorageController upload previous activate` dan `awesome_admin_user.blade.php manage_article ph-modal-dialog`. Snapshot 17 November menemukan jalur File Manager dan Manage User. Route Storage Settings, controller, dan service terbaru dikonfirmasi lewat source aktif. Pembaruan Graphify menunggu perintah manual.
- Source yang dibaca meliputi file UI dan backend Storage Settings, komponen Notice, stylesheet bersama CMS, [Manage User](../../resources/views/awesome_admin/awesome_admin_user.blade.php), [Manage Article](../../resources/views/manage_article/manage_article.blade.php), serta pengujian storage dari artifact implementasi sebelumnya.
