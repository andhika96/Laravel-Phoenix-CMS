# Pembaruan incremental Graphify untuk 2FA

2 Desember 2026 · Laravel 13 Phoenix · Graphify 0.9.88.

## Cakupan

- Manifest sebelumnya dibandingkan dengan source aktif. Graphify mengekstrak 20 file kode dan konfigurasi serta mencatat satu stylesheet sebagai metadata berkas. Sembilan file baru muncul di graph. [Daftar input dan hash](preflight.json).
- Peta mencakup rute web dan API, panel Account, verifikasi login, service TOTP dan recovery code, model dan migrasi, integrasi Device Limit, deklarasi paket Composer, dan tes fitur. [Cakupan dan rujukan](scope.json).
- Source Code Account dan halaman verifikasi sama-sama terhubung ke `setSpinner()`. `showNotice()` terhubung ke `notice-toast.blade.php`, yang juga disertakan oleh kedua view. Rujukan selector, dependensi, dan rute diverifikasi terhadap baris source. [Bukti baris source](literal-scope.json).
- Checkpoint Device Limit dan Branding Sidebar serta panduan incremental Phoenix di memori drive C digunakan untuk menyelaraskan alur dan pemeriksaan. Folder memori drive E tidak tersedia bagi sesi ini.

## Hasil pemeriksaan

| Ukuran | Sebelum | Sesudah |
| --- | ---: | ---: |
| Node | 22.070 | 22.150 |
| Relasi | 39.775 | 40.055 |

- **56 rujukan dan 34 simbol** diverifikasi. Graph akhir berisi 38.660 relasi `EXTRACTED` dan 1.395 relasi `INFERRED`. Pemeriksaan graph terbit menemukan nol ID ganda, relasi ganda, endpoint hilang, atau mismatch hash dalam scope. [QC graph aktif](published-qc.json) · [QC penggabungan](final-qc.json).
- Penggabungan mempertahankan 21.643 node bersumber dan 39.225 relasi di luar scope. Dua nama `@extends` yang dipakai beberapa Blade menggunakan kembali node yang sudah ada agar provenance sumber lain tetap akurat. [Pemeriksaan provenance](ast-provenance-qc.json).
- CLI mengonfirmasi relasi langsung dari spinner ke [panel Account](path-spinner-account.txt) dan [halaman verifikasi login](path-spinner-login.txt), serta dari skrip ke [Notice CMS](path-notice-cms.txt). Rute [web](path-verifikasi-web.txt) dan [API](path-verifikasi-api.txt) terhubung ke `verifyTwoFactor()` pada controller masing-masing. [Query service 2FA](query-two-factor-service.txt).
- SHA-256 dari 12 backup keluaran Graphify dan 33 file sumber atau konteks diverifikasi. Perbandingan sebelum dan sesudah menunjukkan hash source, HEAD, dan status kerja Git sama. [Manifest backup](backup-manifest.json).

## Keluaran

- [Graph JSON aktif](<D:/Laragon/www/laravel-13-phoenix/graphify-out/graph.json>)
- [Peta interaktif offline](<D:/Laragon/www/laravel-13-phoenix/graphify-out/graph.html>)
- [Laporan Graphify](<D:/Laragon/www/laravel-13-phoenix/graphify-out/GRAPH_REPORT.md>)

Pemeriksaan ini bersifat statis. Relasi `INFERRED` perlu dikonfirmasi di source sebelum dipakai untuk menyimpulkan perilaku aplikasi. Pengujian browser dan runtime tercatat terpisah di [QA implementasi 2FA](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/account-2fa-implementation-20261202/HASIL-QA.md>) dan [QA spinner serta Notice](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/account-2fa-feedback-20261202/HASIL-QA.md>).
