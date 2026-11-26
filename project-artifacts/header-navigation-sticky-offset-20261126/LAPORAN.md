# Sticky Offset, Margin After Scroll, dan preview

Laravel 13 Phoenix, 26 November 2026

## Implementasi

- **Sticky Offset** tersedia di tab Behavior saat mode Sticky. Nilai default `0px` dipakai juga untuk konfigurasi lama. Offset mengatur posisi pembungkus header dan Container margin mengatur jarak kotak navigasi.
- **Margin After Scroll** mewarisi Container margin untuk perangkat yang sedang tampil selama sakelar mati. Saat pertama diaktifkan, nilai awalnya diambil dari profil Container margin. Setelah itu, keempat sisi dapat diatur secara mandiri untuk Desktop, Tablet, dan Mobile.
- Pergantian margin berlaku pada Fixed dan Sticky setelah scroll melewati 32 px. Margin juga dapat berganti saat Animate on scroll dimatikan. Pada Stay, margin awal berlaku selama scroll.
- Preview menampilkan top bar 80 px yang bergerak bersama konten. Di posisi scroll 25 px, pembungkus Sticky masih 55 px dari atas preview dan pembungkus Fixed berada di 0 px. [Sticky pada scroll 25 px](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-sticky-offset-20261126/preview-sticky-at-25px.png) · [Fixed pada scroll 25 px](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-sticky-offset-20261126/preview-fixed-at-25px.png)
- Pada frontend, penyesuaian posisi scroll oleh browser dijeda saat margin kustom berubah, lalu dipulihkan setelah layout selesai. Pengujian melewati ambang di kedua arah menghasilkan margin atas 24 px pada scroll 32 px, 6 px pada scroll 33 px, dan 24 px setelah kembali ke 32 px. [CSS Scroll Anchoring W3C](https://www.w3.org/TR/css-scroll-anchoring-1/#exclusion-via-overflow-anchor)

Referensi visual untuk posisi pita di atas navigasi berasal dari contoh announcement bar. [BeePops di Dribbble](https://dribbble.com/shots/27719957-BeePops-Healthy-Snack-Brand-E-Commerce-Website-Design)

## Verifikasi

- Editor aktif diuji di Chromium dengan konfigurasi Desktop dan Mobile, termasuk offset, empat sisi margin, posisi top bar, ambang scroll, Reset, dan payload Save. Regresi editor lulus 51 dari 51 pemeriksaan. [Posisi dan margin preview](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-sticky-offset-20261126/01-sticky-preview.json) · [Regresi editor](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-sticky-offset-20261126/02-editor-runtime.json)
- Request Save editor dicegat. Controller menyimpan payload tersebut dalam SQLite in-memory, lalu konfigurasi hasil baca ulang dimuat kembali di editor untuk membuktikan pemulihan offset dan profil Mobile. Sebelas pemeriksaan controller dan persistensi lulus. [Persistensi](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-sticky-offset-20261126/03-isolated-backend.json) · [Editor setelah dibuka ulang](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-sticky-offset-20261126/03-editor-reload.json)
- Frontend tema aktif Calm Green lulus 33 pemeriksaan browser. Pengujian membuka halaman aktif dan mengganti hanya partial header dalam respons browser untuk menguji konfigurasi hasil render SQLite. [Pengukuran frontend](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-sticky-offset-20261126/04-frontend-measurements.json)
- PHPUnit terfokus lulus 40 tes dengan 317 assertion. Pemeriksaan sintaks PHP dan JavaScript serta `git diff --check` lulus. Cakupan browser adalah Chromium. [Log PHPUnit](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-sticky-offset-20261126/phpunit-focused.txt)

## Source dan backup

- [Blade editor](D:/Laragon/www/laravel-13-phoenix/resources/views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php) · [JS editor](D:/Laragon/www/laravel-13-phoenix/public/assets/js/awesome-admin-header-navigation.js) · [CSS editor](D:/Laragon/www/laravel-13-phoenix/public/assets/css/header-navigation/awesome-admin-header-navigation.css)
- [Normalizer](D:/Laragon/www/laravel-13-phoenix/app/Support/FrontendHeaderNavigationConfigNormalizer.php) · [Blade frontend](D:/Laragon/www/laravel-13-phoenix/resources/views/themes/partials/frontend_menu_dropdown.blade.php) · [CSS frontend](D:/Laragon/www/laravel-13-phoenix/public/assets/css/frontend/frontend-menu-dropdown.css) · [Unit test](D:/Laragon/www/laravel-13-phoenix/tests/Unit/FrontendHeaderNavigationConfigNormalizerTest.php)
- Tujuh file disalin sebelum perubahan dan hash backup diperiksa. [Backup awal](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-sticky-offset-20261126/source-backup-20261126_094944)
- Referensi lokal mencakup riwayat responsive controls, editor fullscreen, dan Save interception. [Revamp Oktober](E:/AI/Memories/20261015-171349-phoenix-header-navigation-revamp-handoff.md) · [Poles Oktober](E:/AI/Memories/20261016-162621-phoenix-header-navigation-refined-polish-handoff.md) · [Audit sebelumnya](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-audit-20261126/LAPORAN.md)
- Query Graphify menelusuri `applyStoredBox()`, `boxControlJson()`, `switchResponsiveBoxMode()`, `updateScrolledState()`, normalizer, dan menu builder. Hubungan `updateAll() → updateScrolledState()` berlabel `EXTRACTED` dan dikonfirmasi dengan source aktif. Pembaruan Graphify menunggu perintah manual.

## Halaman depan aktif

- GET `/` menampilkan layar login. GET `/home` menampilkan Homepage publik dan GET `/article` menampilkan arsip artikel publik. Kedua halaman publik merender header dengan `data-header-navigation="active"`. [Rute login](D:/Laragon/www/laravel-13-phoenix/routes/web/route_auth.php:16) · [Rute homepage](D:/Laragon/www/laravel-13-phoenix/routes/web/route_homepage.php:12) · [Layout Calm Green](D:/Laragon/www/laravel-13-phoenix/resources/views/themes/calm_green/frontend/frontend_layout.blade.php:44)
- Preview dan frontend membaca konfigurasi yang sama melalui alur editor dan normalizer. Menu berasal dari FrontendMenuBuilder. Preview membangun header sendiri dalam JavaScript dengan logo contoh, tombol Get started, dan top bar simulasi. Frontend merender header Blade dengan nama situs dan state link aktif dari URL.
