# Acuan margin dropdown saat pointer terlihat

27 November 2026 · Laravel 13 Phoenix · Goal 1

**Margin to menu** diukur dari bawah tombol pemicu sampai bagian teratas dropdown yang terlihat. Saat pointer aktif, CSS menambahkan tinggi ujung segitiga di atas panel pada margin panel. Saat pointer mati atau ukurannya 0, pengukuran sampai bibir panel. Perubahan aplikasi ada di stylesheet bersama Live Preview dan frontend. [CSS dropdown](D:/Laragon/www/laravel-13-phoenix/public/assets/css/frontend/frontend-menu-dropdown.css:569)

## Runtime Firefox

Pada kasus screenshot dengan **Margin to menu 26 px** dan **Arrow size 12 px**, jarak dari pemicu ke ujung pointer berubah dari 18,51 px menjadi 26,00 px setelah pembulatan. Ujung pointer berada sekitar **7 px di bawah tepi header** pada layout yang diuji. Pemeriksaan pra-Save mencakup margin 0, 12 dan 26 px, ukuran arrow 0, 12 dan 24 px, serta toggle pointer pada Bootstrap 5 dan Mega Menu. Sambungan pangkal pointer juga lolos pengujian piksel. [Screenshot hasil](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-menu-integration-20261127/qa/pointer-style-firefox-1795765752250.png) · [Reproduksi sebelum perbaikan](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-menu-integration-20261127/qa/pointer-margin-regression-red-20261127_144806.json)

Firefox memverifikasi dua Save lokal dan kecocokan jarak Live Preview dengan `/home` dan `/article`. Pengujian Mega Menu juga memakai viewport 430 px. Database dan fingerprint menu dicocokkan ulang dengan backup pengujian. Sembilan pemeriksaan Firefox lulus. Secara statis, `node --check` dan `git diff --check` lulus. PHPUnit lulus 43 tes dengan 407 assertions. [Hasil Firefox](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-menu-integration-20261127/qa/pointer-margin-regression-verified-20261127_144846.json) · [Harness pengujian](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-menu-integration-20261127/qa/verify-live-firefox.mjs:568)

## Source, cadangan, dan Graphify

- Source aktif yang diperiksa mencakup stylesheet, partial dropdown, posisi pointer, dan normalisasi ukuran. [Partial dropdown](D:/Laragon/www/laravel-13-phoenix/resources/views/themes/partials/frontend_menu_dropdown.blade.php:102) · [Posisi pointer](D:/Laragon/www/laravel-13-phoenix/public/assets/js/frontend-header-navigation.js:129) · [Normalisasi dropdown](D:/Laragon/www/laravel-13-phoenix/app/Support/FrontendMenuDropdownConfigNormalizer.php:75)
- CSS dan harness QA dicadangkan sebelum perubahan serta diperiksa dengan SHA. [Cadangan source](D:/Laragon/www/laravel-13-phoenix/project-artifacts/backups/header-navigation-menu-integration-20261127/pointer-margin_20261127_144721) · [Cadangan pengujian Save](D:/Laragon/www/laravel-13-phoenix/project-artifacts/backups/header-navigation-menu-live-YaaBLj)
- Memori drive C menunjukkan renderer bersama. Drive E tidak terjangkau saat pengecekan. Graphify menelusuri `setArrowPosition`, `positionMegaMenu`, `FrontendMenuDropdownConfigNormalizer`, dan partial dropdown. Temuannya diperiksa terhadap source aktif. Pembaruan graph menunggu instruksi manual.
