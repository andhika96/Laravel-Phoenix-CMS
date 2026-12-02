# Pembaruan incremental Graphify Phoenix

2 Desember 2026

## Source dan cakupan

- Device Limit mencakup rute login web dan API, model dan service sesi yang dipakai untuk menghitung kuota, pengaturan default, pengaturan per akun, halaman pemilihan perangkat, serta Notice yang tampil setelah menyimpan batas atau masuk. Source ditelusuri dari laporan implementasi dan diperiksa pada working tree aktif.
- Branding Sidebar mencakup resolver, migrasi, form dan live preview, JavaScript pengaturan, pengujian Site Logo, serta pemakaian partial dan stylesheet pada Aurora, Equinox, dan Prism.
- Pembaruan membaca **47 berkas kode** dengan extractor lokal dan mencatat **4 stylesheet** beserta SHA-256 sebagai metadata. Ada **25 berkas** yang baru muncul di graph. Berkas yang hash-nya sudah cocok dipakai sebagai konteks. Daftar input, rujukan, dan simbol tersedia di [scope.json](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/graphify-update-20261202-device-limit-branding/scope.json>) dan [preflight.json](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/graphify-update-20261202-device-limit-branding/preflight.json>).
- Konteks pembaruan diambil dari memori Codex drive C dan panduan incremental Phoenix. Folder memori di drive E tidak tersedia bagi sesi ini. Snapshot lama diperiksa dengan query untuk service dan resolver serta pengaturan Site Logo. Source aktif menentukan cakupan akhir.

## Perubahan graph

| Ukuran | Sebelum | Sesudah |
| --- | ---: | ---: |
| Node | 21.898 | 22.070 |
| Relasi | 39.284 | 39.775 |

Pemeriksaan mempertahankan **21.525 node bersumber** dan **38.724 relasi** di luar berkas yang diperbarui. Graph akhir memiliki **38.390 EXTRACTED** dan **1.385 INFERRED**.

## Backup dan verifikasi

- **12 keluaran Graphify** dibackup dan dicocokkan dengan SHA-256 sebelum ditimpa. Hash backup dicek ulang sesudah penerbitan. [Manifest backup](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/graphify-update-20261202-device-limit-branding/backup-manifest.json>).
- Pemeriksaan pada graph aktif memastikan **43 rujukan dengan bukti baris source** dan **16 simbol utama** terindeks. Tidak ditemukan ID ganda, relasi ganda, endpoint relasi yang hilang, atau mismatch hash pada scope. Sebanyak **53 hash source** diverifikasi, termasuk konteks yang dipakai untuk memeriksa rujukan. [Bukti baris source](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/graphify-update-20261202-device-limit-branding/literal-scope.json>) · [QC graph aktif](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/graphify-update-20261202-device-limit-branding/published-qc.json>).
- Graphify menemukan impor kelas batas perangkat dari login web, API, dan controller admin. Query nama pendek dapat cocok dengan metode service, jadi hasil final memakai `path::symbol`. [Query LoginDeviceLimit](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/graphify-update-20261202-device-limit-branding/query-device-limit-qualified.txt>).
- Graphify menemukan jalur langsung dari partial sidebar ke resolver serta dari konfigurasi admin ke CSS preview. [Jalur resolver](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/graphify-update-20261202-device-limit-branding/path-sidebar-branding-resolver.txt>) · [Jalur CSS](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/graphify-update-20261202-device-limit-branding/path-branding-settings-css.txt>).
- HEAD, hash perubahan staged, status source, dan hash source dalam scope sama sebelum dan sesudah operasi. Peta HTML memakai `./vis-network.min.js` lokal. [Hasil pemeriksaan lengkap](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/graphify-update-20261202-device-limit-branding/final-qc.json>).

## Keluaran dan batas verifikasi

- [Graph JSON](<D:/Laragon/www/laravel-13-phoenix/graphify-out/graph.json>)
- [Graph interaktif offline](<D:/Laragon/www/laravel-13-phoenix/graphify-out/graph.html>)
- [Laporan Graphify](<D:/Laragon/www/laravel-13-phoenix/graphify-out/GRAPH_REPORT.md>)

Verifikasi ini bersifat statis. HTML menampilkan agregasi komunitas, sementara detail node dapat dicari lewat CLI dan JSON. Stylesheet dicatat sebagai metadata berkas dengan rujukan literal dari Blade. Relasi INFERRED memerlukan pengecekan source sebelum dipakai untuk menyimpulkan perilaku aplikasi.
