# Sambungan arrow pointer dropdown

27 November 2026 · Laravel 13 Phoenix · Goal 1

## Perubahan

Area isi di pangkal pointer menutup border atas dropdown di titik sambungan. Bagian yang masuk ke panel memakai warna isi panel. Ketebalan outline di sisi miring tetap berasal dari Pointer border width. Perubahan aplikasi ada di stylesheet bersama. [CSS dropdown](D:/Laragon/www/laravel-13-phoenix/public/assets/css/frontend/frontend-menu-dropdown.css:593)

## Verifikasi di Firefox

- Bootstrap 5 dan Mega Menu diuji sebelum Save pada **0, 0,5, 3, dan 4 px**. Sebelum perbaikan, scanner piksel menemukan baris abu-abu di antara isi pointer dan panel. Pada run terakhir, lima piksel vertikal di tengah setiap sambungan sama persis dengan warna panel. [Bootstrap 5 pada 3 px](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-menu-integration-20261127/qa/pointer-join-bootstrap-3px-1795765227580.png) · [Mega Menu pada 3 px](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-menu-integration-20261127/qa/pointer-join-mega-3px-1795765228431.png)
- Save juga diuji pada Bootstrap dengan warna kustom dan Mega Menu pada 3 px. Perbandingan mencakup Live Preview, `/home` dan `/article`, dengan pengukuran piksel Mega Menu pada desktop dan viewport 430 px. Pemeriksaan akhir mengonfirmasi kedua setelan database serta fingerprint menu kembali sesuai backup awal. [Screenshot 3 px di /home](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-menu-integration-20261127/qa/pointer-join-home-mega-1795765248472.png) · [Hasil delapan pemeriksaan Firefox](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-menu-integration-20261127/qa/pointer-join-firefox-verified-20261127_144017.json)
- Verifikasi statis dan regresi mencakup `node --check`, `git diff --check`, serta PHPUnit 43 tes dan 407 assertions. [Harness verifikasi](D:/Laragon/www/laravel-13-phoenix/project-artifacts/header-navigation-menu-integration-20261127/qa/verify-live-firefox.mjs:370)

## Source, cadangan, dan Graphify

- Source yang diperiksa mencakup positioning pointer, partial dropdown bersama, dan pemuatan CSS di layout frontend. [frontend-header-navigation.js](D:/Laragon/www/laravel-13-phoenix/public/assets/js/frontend-header-navigation.js:129) · [frontend_menu_dropdown.blade.php](D:/Laragon/www/laravel-13-phoenix/resources/views/themes/partials/frontend_menu_dropdown.blade.php:95) · [frontend_layout.blade.php](D:/Laragon/www/laravel-13-phoenix/resources/views/themes/default/frontend/frontend_layout.blade.php:20)
- CSS dan harness dicadangkan dan dicocokkan dengan SHA sebelum perubahan. [Cadangan source](D:/Laragon/www/laravel-13-phoenix/project-artifacts/backups/header-navigation-menu-integration-20261127/pointer-join_20261127_143756) · [Cadangan database pengujian Save](D:/Laragon/www/laravel-13-phoenix/project-artifacts/backups/header-navigation-menu-live-VX57eG)
- Memori drive C menunjukkan jalur renderer bersama. Drive E tidak terjangkau saat pemeriksaan. Graphify ditelusuri lewat `setArrowPosition`, `frontend_menu_dropdown`, dan `FrontendMenuDropdownConfigNormalizer`, kemudian diperiksa terhadap source aktif. Pembaruan graph menunggu instruksi manual.
