# Implementasi UI Manage Header Navigation

26 November 2026, Laravel 13 Phoenix lokal.

UI yang disetujui di Firefox dipasang pada halaman Manage Header Navigation. Toolbar menampilkan skala dan ukuran viewport, pemilih perangkat dikelompokkan, dan Preview options memakai chevron yang sama dengan accordion. Panel Layout, Appearance, dan Behavior memakai jarak, tipografi, dan penanda aktif seperti HTML acuan.

Tipografi disamakan di lingkup editor Arunika Prism karena HTML acuan memakai font bawaan tema, sedangkan halaman admin memuat font CMS dari pengaturan dokumen. Aksen editor tetap menggunakan token tema. Preview halaman memakai renderer dan CSS `/home`. Konfigurasi yang sedang tersimpan memakai teks putih ketika header transparan. Pembanding screenshot memakai draft dengan warna teks seperti contoh HTML.

## Source dan backup

- `public/assets/css/header-navigation/awesome-admin-header-navigation-fullscreen.css` berisi perapihan yang digabungkan dengan aturan fullscreen yang sudah ada.
- `public/assets/js/awesome-admin-header-navigation-fullscreen.js` menempatkan informasi skala di toolbar dan menyinkronkan `aria-expanded` pada Preview options.

Kedua source dicadangkan dan diperiksa hash SHA-256 sebelum perubahan. Hash juga diperiksa untuk pekerjaan yang sudah ada di working tree dan HTML acuan. [Backup awal](source-backup-20261126_105536) · [Manifest](source-backup-20261126_105536/manifest.json)

## Verifikasi

Firefox **160.0.1** membandingkan editor lokal pada 1600 × 1000 dan 430 × 930 dengan HTML acuan pada pengaturan yang sama. Lima keadaan, yaitu Appearance, Preview options terbuka, Layout dan Sizing terbuka, Behavior, dan editor sempit, menghasilkan **0 perbedaan pada properti tata letak dan gaya kontrol yang diukur**. Tab, Enter, dan Escape bekerja pada Preview options. [Hasil inspeksi Firefox](qa/sizing/firefox-parity.json)

| Screenshot Firefox | Piksel berbeda | Posisi |
| --- | ---: | --- |
| Appearance desktop | 0 | Seluruh viewport |
| Preview options terbuka | 0 | Seluruh viewport |
| Layout dan Sizing terbuka | 1.605 | Scrollbar native inspector |
| Behavior | 0 | Seluruh viewport |
| Editor sempit | 356 | Scrollbar native iframe |

Selisih maksimum pada salah satu kanal warna adalah 9 di scrollbar Layout dan 2 di scrollbar iframe. Toolbar dan inspector pada editor sempit identik secara piksel. [Perbandingan piksel](qa/sizing/pixel-comparison.json) · [Screenshot halaman aktif](qa/sizing/live-options.png)

Chromium menguji 17 render draft dengan HTTP 200, 3 ukuran preview, Sticky Offset, Margin After Scroll, top bar simulasi, dropdown, pengaturan responsif, dan aktivasi. Satu request Save diuji dengan intercept. Antarmuka tetap menggunakan `/home` dan konfigurasi tersimpan pada pembukaan biasa. [Regresi browser](qa/regression/live-preview.json) · [State awal halaman aktif](qa/live-default-state.json)

PHPUnit terfokus lulus **42 tes dan 328 assertions**. Dua pengujian yang memerlukan skema database aplikasi berada di luar filter SQLite in-memory. Sintaks JavaScript dan `git diff --check` lulus. [Hasil PHPUnit](qa/phpunit.txt)

## Konteks yang dibaca

- Memori `20261015-171349-phoenix-header-navigation-revamp-handoff.md` dan `20261016-162621-phoenix-header-navigation-refined-polish-handoff.md` di `E:\AI\Memories` menjelaskan panel, tipografi, perangkat, dan guard perubahan draft.
- Graphify dipakai menelusuri `awesome-admin-header-navigation-fullscreen.js`, `updatePreviewScale`, `selectInspectorTab`, dan `headerNavigationPayload`. Lokasi lama diverifikasi dari source aktif. Pembaruan Graphify menunggu perintah manual.
- Blade editor, stylesheet fullscreen, skrip fullscreen, aturan font dan warna Arunika Prism, serta CSS dan HTML acuan diperiksa. Cakupan perubahan mengikuti UI editor yang sudah ada. Semua goal roadmap menunggu instruksi pengguna.
