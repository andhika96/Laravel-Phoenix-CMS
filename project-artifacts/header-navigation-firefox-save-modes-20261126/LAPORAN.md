# Verifikasi Header Navigation di Firefox

26 November 2026 · Laravel 13 Phoenix · Laragon

Firefox 161.0 menguji Live Preview dan `/home` dengan viewport desktop identik `1440 × 308px`. Setiap mode disimpan lewat tombol **Save changes**. Status **Saved to database** muncul tiga kali dan isi record diverifikasi setelah setiap simpan. `/home` dibuka ulang untuk setiap mode. Pengukuran diambil pada scroll `0px` dan `100px`.

| Mode | Posisi awal di `/home` | Saat scroll `100px` | Margin empat sisi setelah scroll |
| --- | --- | --- | --- |
| Fixed | Kotak header mulai di `16px` dan gambar slider mulai di `0px`, di belakang header. | Kotak header tetap terlihat di `0px`. | `1rem → 0px` saat **Margin After Scroll** off. |
| Sticky | Kotak header mulai di `16px` dan hero mulai di `108px`, di bawah header. | Kotak header menempel di `0px` dengan **Sticky Offset** `0px`. | `1rem → 0px` saat **Margin After Scroll** off. |
| Stay | Kotak header mulai di `16px` dan hero mulai di `108px`, di bawah header. | Kotak header ikut tergulir dan posisi atasnya menjadi `-84px`. | `1rem`. Kontrol **Margin After Scroll** dinonaktifkan untuk Stay. |

Di Live Preview, margin custom **Fixed** dan **Sticky** mulai dari `1rem` di posisi yang sudah discroll. Mematikan opsi mengubahnya menjadi `0px` saat itu juga. Sebelum scroll, keempat sisi tetap `1rem`. Posisi, tinggi, inset horizontal, margin, warna latar kontainer, dan warna tautan **File Manager** cocok antara Live Preview dan `/home` pada tiga mode. Pengujian memakai **Transparent before scrolling** off.

Pada Fixed, Live Preview memakai latar hutan di tingkat halaman dan blok teks contoh mulai di `108px`. `/home` memakai slider yang mulai di `0px`. Pada Sticky dan Stay, awal blok konten hero yang diukur kedua halaman sama-sama `108px` sebelum scroll.

## Pemulihan

Record awal disalin ke [header-setting-before.json](header-setting-before.json) sebelum pengujian. Sesudah pengujian, record awal dipulihkan dan dibandingkan langsung dengan cadangan, termasuk status aktif, JSON konfigurasi, dan timestamp. Browser memuat ulang Manage Header Navigation dan `/home` untuk mengonfirmasi setelan awal **Fixed**. Pengecekan terpisah setelah browser ditutup kembali menghasilkan `Original row verified, including config and timestamps.`

## Bukti dan sumber

- Pengukuran lengkap, status simpan, dan hasil pemulihan tersedia di [results.json](firefox-runtime/results.json). Hasil lulus di Firefox desktop pada ukuran viewport yang tercatat.
- Tangkapan `/home` tersedia untuk [Fixed sebelum scroll](firefox-runtime/fixed-home-top.png), [Fixed setelah scroll](firefox-runtime/fixed-home-scrolled.png), [Sticky sebelum scroll](firefox-runtime/sticky-home-top.png), [Sticky setelah scroll](firefox-runtime/sticky-home-scrolled.png), [Stay sebelum scroll](firefox-runtime/stay-home-top.png), dan [Stay setelah scroll](firefox-runtime/stay-home-scrolled.png). Tangkapan Live Preview juga ada di folder yang sama.
- Memori proyek yang dirujuk ialah `E:\AI\Memories\20261016-162621-phoenix-header-navigation-refined-polish-handoff.md`. Laporan QA sebelumnya yang ditinjau berada di `project-artifacts/header-navigation-home-hero-overlay-20261126` dan `project-artifacts/header-navigation-firefox-slider-20261126`.
- Graphify digunakan baca saja dengan `graphify query "headerNavigationPayload HeaderNavigationRequest FrontendHeaderNavigationConfigNormalizer cssVariables homepage frontend_menu_dropdown header navigation" --budget 620`. Hasil pencarian menjadi petunjuk ke source aktif. Konfirmasi perilaku menggunakan hasil Firefox dan record database. Pembaruan Graphify tetap manual.
- Source aplikasi yang ditinjau mencakup `app/Http/Controllers/Web/Awesome_Admin/Awesome_Admin_Header_Navigation_Controller.php`, `app/Support/FrontendHeaderNavigationConfigNormalizer.php`, Blade editor dan preview di `resources/views/awesome_admin/header_navigation`, `resources/views/homepage/homepage.blade.php`, `public/assets/js/awesome-admin-header-navigation.js`, `public/assets/js/awesome-admin-header-navigation-fullscreen.js`, `public/assets/js/frontend-header-navigation.js`, dan CSS header frontend serta CSS sample preview.
- File yang dibuat untuk pengujian berada di folder laporan ini. `verify-firefox.mjs` memakai Firefox asli melalui WebDriver BiDi dengan profil sementara. `stored-header.php` menangani cadangan, verifikasi, dan pemulihan record. Pemeriksaan sintaks Node.js dan PHP lulus.
