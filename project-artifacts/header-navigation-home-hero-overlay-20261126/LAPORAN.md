# Header Fixed di atas hero dan margin setelah scroll

26 November 2026 · Laravel 13 Phoenix · Laragon

## Hasil di `/home`

Hero sekarang mulai dari atas viewport saat mode **Fixed**. CSS memakai tinggi spacer yang sudah dihitung oleh runtime header untuk menarik hero ke belakang header. Aturan diterapkan pada area hero yang memang memuat slider. Warna dan margin kotak tetap mengikuti konfigurasi. Saat Firefox membuka `/home`, hero mulai di `0px`, kotak putih mulai di `16px`, dan spacer berukuran `92px`. Pengukuran sebelumnya menempatkan hero di `92px`. Route `/article` masih menempatkan konten mulai di `92px`. [Tangkapan Firefox](firefox-final/home-fixed-over-hero.png) · [Pengukuran](firefox-final/results.json) · [Pengukuran sebelumnya](../header-navigation-home-display-20261126/firefox-read-only/results.json)

## Margin After Scroll

**Margin After Scroll** off sekarang memakai `0px` untuk empat sisi ketika Fixed atau Sticky sudah melewati ambang scroll. Nilai margin awal tetap diterapkan sebelum scroll. Ketika opsi on, browser memakai nilai custom. **Sticky Offset** mengatur posisi header secara terpisah. Dengan transparansi awal off, Stay dan Sticky mulai sebelum hero. Stay memakai margin awal sambil ikut tergulir. Sticky menempel pada offset.

Di Firefox 161.0, opsi di Live Preview diaktifkan, diberi margin atas `1rem` dan nilai berbeda pada tiga sisi lain, lalu dimatikan ketika kanvas sudah discroll. Semua sisi menjadi `0px` untuk Fixed dan Sticky. Lima konfigurasi dari editor diuji kembali di Chromium dengan layout `/home` dan renderer Laravel dari SQLite terisolasi. Semua lulus, termasuk Stay. [Hasil frontend](frontend.json) · [Fixture SQLite](home-fixtures-margin.json)

## Source dan backup

- `public/assets/css/frontend/frontend-menu-dropdown.css` memperluas overlay hero ke mode Fixed. `public/assets/js/frontend-header-navigation.js` membagikan tinggi spacer dan menjaga posisi scroll ketika state margin berubah.
- `app/Support/FrontendHeaderNavigationConfigNormalizer.php` menghasilkan margin nol ketika pilihan after-scroll off. Blade editor memperbarui teks bantuan. Regression test unit menguji empat sisi di tiga profil perangkat.
- Backup SHA-256 dibuat untuk file yang diedit. Pengujian aplikasi meluluskan 44 tes dengan 379 assertions. Sintaks JavaScript dan PHP serta `git diff --check` lulus. Uji publik memakai halaman aktual, uji varian margin memakai database terpisah. [Backup overlay](backups.json) · [Backup margin](source-backup-20261126_141744-margin/manifest.json) · [Hasil PHPUnit](phpunit.txt)

Penelusuran membaca Blade header dan homepage, CSS frontend, runtime header, normalizer, Blade editor, dan tes unit terkait. Memori `20261016-162621-phoenix-header-navigation-refined-polish-handoff.md` dari `E:\AI\Memories` dan laporan frontend terdahulu memberi konteks kanvas. Graphify dipakai dalam mode baca saja dengan query untuk `ph-fe-header-spacer`, `cssVariables`, dan `container_margin_after_scroll`. Runtime dan source aktif menjadi acuan akhir.
