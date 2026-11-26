# Audit dan perbaikan Header Navigation

Laravel 13 Phoenix, 26 November 2026

Editor yang diuji ada di [Header Navigation](https://laravel-13-phoenix.aruna/awesome_admin/header-navigation). Pemeriksaan frontend memakai tema aktif Calm Green pada [Home](https://laravel-13-phoenix.aruna/home) dan [Articles](https://laravel-13-phoenix.aruna/article).

## Margin saat scroll

Pengujian Chromium memakai margin atas 24 px, kanan 32 px, bawah 16 px, dan kiri 48 px. Sebelum perubahan, jarak atas menjadi 0 px setelah scroll pada Fixed dan Sticky walaupun computed margin tetap 24 px. Margin anak dan kotak header menyatu, sehingga jarak vertikal tidak ikut menempel. Kedua pilihan editor juga menghasilkan `position: sticky`.

| Mode | Posisi CSS sesudah perbaikan | Margin atas pada awal halaman | Margin atas setelah scroll 220 px | Margin bawah pada kotak header |
| --- | --- | --- | --- | --- |
| Fixed | `fixed` | 24 px | 24 px | 16 px |
| Sticky | `sticky` | 24 px | 24 px | 16 px |
| Stay | `relative` | 24 px | Header ikut bergerak bersama konten | 16 px |

Matriks mencakup Desktop, Tablet, dan Mobile untuk Container dan Fluid. Pada frontend uji `/article`, Fixed menyediakan ruang sebesar 148 px sebelum konten, sesuai tinggi header beserta margin dan padding. Judul artikel berada pada titik yang sama seperti pada Stay.

[Pengukuran sebelum](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-audit-20261126/before/01-margin.json) · [Pengukuran sesudah](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-audit-20261126/01-margin.json) · [Fixed setelah scroll](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-audit-20261126/01-fixed-scrolled.png)

## Fungsi yang diperiksa

| Area | Hasil |
| --- | --- |
| Arrangement | Sembilan kombinasi logo dan menu dalam preview, pilihan Container dan Fluid, serta Background follows container terverifikasi. Frontend juga diuji dengan logo tengah, menu terbelah, dan Leaf Reverse. |
| Sizing | Height, radius, padding, margin, unit, stepper, dan link antarsisi diuji di editor. Height `6rem` tersimpan sebagai `6rem`. Height persen mengikuti tinggi viewport yang terlihat di preview dan frontend. |
| Responsive | Media query Tablet dan Mobile sekarang menerapkan profilnya. Pada contoh pengujian, Desktop memakai 24 px, Tablet 17 px, dan Mobile 12 px untuk margin atas. Pada Fluid desktop 1440 px, margin kiri dan kanan 40 px menghasilkan container 1360 px. |
| Appearance | Background, warna teks, color picker, menu Normal, Hover, Focus, Active, link border, bentuk Default dan Leaf, dan pengaturan shadow lulus pemeriksaan editor. Pada frontend, link halaman aktif memakai warna dan shadow yang dipilih. |
| Scroll | Fixed, Sticky, Stay, Animate on scroll, transparent start Auto dan Custom, After scroll, wheel, dan Reset diperiksa. Warna after-scroll dengan alpha 0 menghapus efek shadow atau blur pada keadaan scroll yang relevan. |
| Navigasi menu | Dropdown preview membuka submenu dari data aktual dan menutup lewat Escape. Hamburger preview berfungsi di Mobile termasuk ketika logo dan menu berada di tengah. Bootstrap dan Mega dropdown serta hamburger frontend diuji terpisah. |
| Save dan keluar | Aktivasi, Configuration JSON, Save berhasil dan gagal, Cancel, Back to CMS, Keep editing, dan Leave without saving diuji. Request Save dari browser dicegat. Payload yang ditangkap disimpan dan dibaca ulang melalui controller aktif menggunakan SQLite in-memory. |

## Perubahan source dan backup

- [JS preview](D:/Laragon/www/laravel-13-phoenix/public/assets/js/awesome-admin-header-navigation.js) · [CSS editor](D:/Laragon/www/laravel-13-phoenix/public/assets/css/header-navigation/awesome-admin-header-navigation.css) · [Blade editor](D:/Laragon/www/laravel-13-phoenix/resources/views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php)
- [Blade frontend](D:/Laragon/www/laravel-13-phoenix/resources/views/themes/partials/frontend_menu_dropdown.blade.php) · [CSS frontend](D:/Laragon/www/laravel-13-phoenix/public/assets/css/frontend/frontend-menu-dropdown.css)
- [Controller](D:/Laragon/www/laravel-13-phoenix/app/Http/Controllers/Web/Awesome_Admin/Awesome_Admin_Header_Navigation_Controller.php) · [Normalizer](D:/Laragon/www/laravel-13-phoenix/app/Support/FrontendHeaderNavigationConfigNormalizer.php) · [Unit test](D:/Laragon/www/laravel-13-phoenix/tests/Unit/FrontendHeaderNavigationConfigNormalizerTest.php)
- Source sebelum perubahan sudah disalin dan hash salinannya diperiksa. [Backup awal](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-audit-20261126/source-backup-20261126_091615)
- CSS fullscreen, route Awesome Admin, request validation, model setting, dan FrontendMenuBuilder dibaca untuk menelusuri alur aktif.

## Verifikasi

- Regresi mencakup 18 skenario scroll di preview, 51 pemeriksaan editor, 9 pemeriksaan controller dan persistensi SQLite, serta 26 pemeriksaan browser frontend. [Ringkasan regresi](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-audit-20261126/09-regression-summary.json)
- Uji tambahan mengukur Height 10% dan 30% pada preview dan memastikan dropdown merespons klik pertama setelah perubahan warna. [Bukti interaksi](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-audit-20261126/06-preview-interaction.json)
- PHPUnit terfokus lulus 38 tes dengan 304 assertion. Pemeriksaan sintaks PHP dan JavaScript serta `git diff --check` lulus. [Log PHPUnit terfokus](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-audit-20261126/07-phpunit-focused.txt)
- Suite PHPUnit penuh berhenti pada `ArticleMinimalReadingListFilterTest` karena SQLite in-memory tersebut tidak memiliki tabel `language`. Pemeriksaan browser memakai Chromium dan tema aktif Calm Green. [Log suite penuh](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-audit-20261126/08-phpunit-full-sqlite.txt)

## Memori dan Graphify

Riwayat Oktober memberikan konteks tentang responsive controls, preview, dan pengujian Save dengan request interception. Riwayat Juli mendokumentasikan kontrak preview menu dan konfigurasi frontend. [Poles Oktober](E:/AI/Memories/20261016-162621-phoenix-header-navigation-refined-polish-handoff.md) · [Revamp Oktober](E:/AI/Memories/20261015-171349-phoenix-header-navigation-revamp-handoff.md) · [Implementasi Juli](E:/AI/Memories/2026-07-10-225954-awesome-admin-header-navigation-production-handoff.md)

Graphify dipakai untuk menemukan `updateHeaderClasses()`, `applyColorsAndSizes()`, `updateAll()`, `updateScrolledState()`, dan `FrontendHeaderNavigationConfigNormalizer`. Relasi panggilan pada jalur `updateAll() → updateScrolledState()` berlabel `EXTRACTED`. Relasi ke controller yang berlabel `INFERRED` diperiksa langsung di source dan pengujian. Graphify menunggu perintah pembaruan manual.
