# Penyamaan pengaturan header frontend dan Live Preview

26 November 2026 · Laravel 13 Phoenix · Laragon

Header publik dan Live Preview sekarang memakai CSS yang sama untuk padding navbar, ukuran dasar `13px`, lebar Container dan Fluid, serta tata letak responsif. Margin kiri dan kanan ikut mengurangi lebar Container setelah batas lebar `1180px` diterapkan. Normalizer dan alur penyimpanan tetap menjadi sumber konfigurasi yang sama.

Di `/home`, slider yang sudah ada menjadi latar header transparan. Warna Custom tetap dipakai. Teks dan ikon hamburger memiliki bayangan kontras pada kondisi transparan agar tetap terbaca pada latar terang, termasuk di `/article`. Kanvas tetap memperagakan hero hutan, Journal, merek contoh dan state Active contoh. Header publik memakai identitas situs dan status Active dari URL.

## Hasil runtime

| Pengukuran | `/home` dan Live Preview |
|---|---|
| Container Desktop pada viewport `1440px` | Lebar `1180px`, jarak kiri dan kanan `130px`, kotak mulai di `0px` dengan margin tersimpan `0px` |
| Tablet `820px` dan Mobile `430px` | Lebar kotak `800px` dan `410px` pada kedua permukaan |
| Warna Normal Sticky tersimpan | `#ffffff` pada kondisi awal dan `#273142` setelah melewati ambang scroll |
| Fixed dan Sticky dengan margin awal `16px` | `16px` setelah scroll ketika memakai margin awal, `6px` setelah scroll dengan Margin After Scroll khusus |
| Sticky Offset `12px` dengan margin setelah scroll `6px` | Pembungkus `12px` dan kotak mulai di `18px` |
| Sticky, margin atas `1em` | `13px` di kedua permukaan |

Konfigurasi aktif di `/home` berstatus Sticky. Tujuh varian Fixed dan Sticky disimpan lewat controller Laravel ke SQLite in-memory, lalu hasilnya dibandingkan di Chromium dengan draft dari endpoint preview. Pengukuran setelan tersimpan dibuka langsung pada Desktop, Tablet, dan Mobile. Tablet dan varian yang memerlukan scroll tambahan mendapat ruang sementara di browser uji. `/article` dibuka langsung untuk mengecek stylesheet yang sama dan keterbacaan pada latar putih. [Hasil konfigurasi aktif](actual.json) · [Varian Fixed dan Sticky](variants.json) · [Pemeriksaan `/article`](article-smoke-after.json)

[Tangkapan `/home` awal](home-desktop-top.png) · [Tangkapan Live Preview](preview-desktop-top.png) · [Header `/article`](article-header.png)

## Source dan verifikasi

- `public/assets/css/frontend/frontend-menu-dropdown.css` menampung aturan header bersama dan kondisi transparan. `public/assets/css/header-navigation/awesome-admin-header-navigation-preview.css` masih menata konten contoh dan elemen demo.
- `public/assets/js/frontend-header-navigation.js` memakai ukuran header untuk sinkronisasi spacer Fixed dan posisi hero yang mendukung header transparan. `resources/views/homepage/homepage.blade.php` menandai slider yang menjadi latar header.
- PHPUnit lolos 44 tes dan 368 assertions. Matriks browser mencakup 156 pemeriksaan pada 77 kontrol. Sintaks, `git diff --check`, dan hash backup diperiksa. Pengujian browser menghasilkan nol request Save. [Matriks kontrol](../header-navigation-canvas-rollback-20261126/settings-frontend-match-final.json)
- Source yang diperiksa mencakup kedua stylesheet, renderer Blade bersama, runtime scroll, controller dan normalizer, layout tema, serta komponen slider. Konteks berasal dari memori Header Navigation 16 Oktober di `E:\AI\Memories` dan laporan perbandingan sebelumnya. Graphify digunakan dalam mode baca dengan query `FrontendHeaderNavigationConfigNormalizer cssVariables frontend_menu_dropdown homepage headerNavigationRequest afterScroll`. Runtime mengonfirmasi hasil pengukuran.

[Backup empat file sebelum perubahan](source-backup-20261126_132255/manifest.json) · [Checkpoint sebelum penambahan kontras](source-backup-20261126_133330-transparent-contrast)
