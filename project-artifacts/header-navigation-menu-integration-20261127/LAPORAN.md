# Goal 1 — Integrasi Manage Dropdown ke Header Navigation

27 November 2026 WIB · Laravel 13 Phoenix · Laragon lokal

## Hasil implementasi

- Tab **Menu** mengelola parent CMS dengan setting None, Bootstrap 5, serta Mega Menu dalam empat layout. Panel memakai kontrol dan gaya yang disetujui pada [preview interaktif](../header-navigation-menu-preview-20261127/index.html). Tombol **Dropdown** dari Manage Parent Menu membuka tab Menu dengan parent terkait.
- Margin, ukuran pointer, dan kedua field lebar mempunyai pemilih px, em, rem, serta pt. Saat satuan berubah, tampilan mempertahankan ukuran. Edit angka menghasilkan ukuran kanonis dalam px hingga dua desimal. Pilihan satuan tersimpan per field dan per parent, lalu dipakai kembali saat editor dibuka.
- Dropdown sebelum Save dirender server dengan partial dan CSS frontend. Preview memakai aset gambar draft yang sudah divalidasi. Save memakai satu transaksi untuk header dan dropdown yang diedit. Versi dropdown yang berubah sejak editor dibuka menghasilkan konflik. Aset lama dibersihkan setelah commit, dan aset baru dibersihkan jika transaksi gagal.
- Container dan Full diukur dari elemen yang berbeda. Margin diterapkan satu kali pada Mega. Ukuran Custom dan alignment tetap dijaga dalam batas viewport. Saat collapse menjadi mobile, panel dropdown mengikuti lebar navigasi.

## Firefox 161.0 pada aplikasi lokal

Enam skenario lulus dengan dua klik Save yang persisten dan nol error JavaScript. Target data nyata adalah parent **About Us** dengan dua submenu. Perbandingan memakai viewport setara dan mengukur jarak dari trigger. Hero, identitas contoh, dan tombol contoh pada halaman preview merupakan bagian dari kanvas editor.

| Skenario | Hasil |
| --- | --- |
| Tab Menu dan tautan dari Manage Parent Menu | Parent aktual dipilih dan dua submenunya terbaca |
| Draft dan Cancel | Bootstrap draft 352 px tampil, satuan bisa diganti, data tersimpan tetap sama setelah Cancel |
| Fixed, Sticky, Stay | Fixed dan Sticky terlihat saat scroll di kanvas, Stay ikut tergulir |
| Save Bootstrap dan warna link | Lebar 360 px, jarak 12 px, warna link cocok dengan /home dan /article. Pilihan pt tampil kembali setelah editor dibuka ulang |
| Mega Menu desktop | Container 1180 px, Full 1408 px, Custom 600 px. Save Featured menampilkan Custom 600 px dan jarak 12 px di kedua frontend. Pilihan rem, susunan submenu, featured item, dan ikon kustom sesuai hasil draft |
| Mega Menu mobile 430 px | Panel 362 px, jarak 12 px dan muat di viewport. Hasil pada /home dan /article cocok dengan Live Preview |

Kedua baris pengaturan dikembalikan persis, termasuk timestamp. Sidik data parent dan submenu diverifikasi sama sebelum dan sesudah uji. Profil Firefox sementara telah dibersihkan. [Harness Firefox](qa/verify-live-firefox.mjs) · [Helper verifikasi pemulihan](qa/stored-settings.php) · [Snapshot awal dan catatan dua Save](../backups/header-navigation-menu-live-qWNL1W/)

## Pemeriksaan pendamping

- PHPUnit **41 tes, 382 assertions** mencakup kontrak lama, preview tanpa write, Save multipart, unggah ikon pada storage terisolasi, versi usang, dan rollback pada kegagalan SQL. [Log PHPUnit](qa/phpunit.txt)
- Chromium lokal memeriksa navigasi keyboard, fokus saat header dirender ulang, PNG valid/tidak valid dalam draft, dan payload upload. Firefox lokal memeriksa ikon kustom pada kedua frontend setelah Save. [Bukti Chromium](admin-menu-chromium-results.json)
- Dua tes kontrak JavaScript, pemeriksaan sintaks, dan git diff --check lulus. [Tes kontrak](admin-menu-contract.test.mjs)
- Riwayat Phoenix dibaca dari memori drive C, karena drive E tidak terpasang pada sesi ini. Graphify query atas FrontendMenuBuilder, FrontendMenuDropdownConfigNormalizer, dan previewHeader mengarahkan pemeriksaan ke source aktif. Graphify digunakan baca saja.

## Source dan backup

- Editor. [Blade editor](../../resources/views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php) · [Panel Menu](../../resources/views/awesome_admin/header_navigation/header_navigation_menu.blade.php) · [CSS Menu](../../public/assets/css/header-navigation/awesome-admin-header-navigation-menu.css) · [JavaScript Menu](../../public/assets/js/awesome-admin-header-navigation-menu.js) · [Editor](../../public/assets/js/awesome-admin-header-navigation.js) · [Live Preview](../../public/assets/js/awesome-admin-header-navigation-fullscreen.js)
- Server. [Controller Header Navigation](../../app/Http/Controllers/Web/Awesome_Admin/Awesome_Admin_Header_Navigation_Controller.php) · [Request](../../app/Http/Requests/Awesome_Admin/HeaderNavigationRequest.php) · [Penyimpanan dropdown](../../app/Support/HeaderNavigationDropdownChanges.php) · [Menu builder](../../app/Support/FrontendMenuBuilder.php) · [Normalizer](../../app/Support/FrontendMenuDropdownConfigNormalizer.php)
- Frontend. [Renderer bersama](../../resources/views/themes/partials/frontend_menu_dropdown.blade.php) · [CSS dropdown](../../public/assets/css/frontend/frontend-menu-dropdown.css) · [Runtime header](../../public/assets/js/frontend-header-navigation.js) · [Entry Manage Parent Menu](../../resources/views/awesome_admin/menu/frontend/awesome_admin_parent_menu_fe.blade.php)
- Tes aplikasi. [Integrasi dropdown](../../tests/Feature/HeaderNavigationDropdownIntegrationTest.php) · [Pengaturan Header Navigation](../../tests/Feature/HeaderNavigationSettingsTest.php) · [Backup source dan tes](../backups/header-navigation-menu-integration-20261127/)

