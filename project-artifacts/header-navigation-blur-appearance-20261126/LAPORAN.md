# Perbaikan Background blur di Manage Header Navigation

26 November 2026 · Laravel 13 Phoenix

Firefox mereproduksi kasus putih solid `#ffffff` pada **After scroll**. Setelah scroll `70px`, nilai filter sudah `blur(32px)` dan opacity warna masih 100%, sehingga latar yang difilter tertutup. Sesudah perbaikan, renderer memakai opacity 75% untuk warna solid pada tahap blur yang aktif. Color picker dan payload tetap menyimpan warna yang dipilih. Warna semi-transparan memakai opacity inputnya.

**Before scrolling** dan **After scrolling** masing-masing punya kelompok tersendiri dengan padding `12px`, jarak antarkelompok `12px`, dan jarak sakelar ke slider `10px`. Nilai intensitas punya kolom tersendiri. Bantuan di panel menjelaskan opacity otomatis.

## Verifikasi

- Firefox 161.0 mengukur Fixed lebar penuh dengan `#ffffff`, blur `8px` dan `32px` setelah scroll `70px`. Matikan blur mengembalikan warna ke opacity 100%. Warna `#ffffffcc` tetap 80%. Sticky dengan background kontainer dan animasi scroll off menggunakan blur yang dipilih dan mempertahankan opacity warna `rgba(..., .6)`. Mode transparan penuh juga lulus. [Sebelum perbaikan](before-fix/results.json) · [Hasil akhir Firefox](firefox-final/results.json)
- Chrome 158.0.8127.38 membandingkan dua tangkapan Live Preview dengan warna yang sama pada opacity 75%. Menyalakan filter `32px` mengubah 5.063 dari 5.120 piksel sampel di area header. Sampel di bawah header tetap identik. `/home` memakai hasil CSS dan kelas draft yang disuntikkan sementara di browser dan memberikan opacity serta blur yang sama. [Tangkapan UI dan efek](chrome-visual-final/after-scroll-blur.png) · [Hasil perbandingan](chrome-visual-final/pixel-comparison.json) · [Pengukuran renderer](chrome-visual-final/results.json)
- PHPUnit lulus 46 tes dan 391 assertions. Sintaks PHP dan `git diff --check` lulus. [Hasil PHPUnit](phpunit.txt)

## Source dan cadangan

- File yang diperbarui ialah `app/Support/FrontendHeaderNavigationConfigNormalizer.php`, `public/assets/css/frontend/frontend-menu-dropdown.css`, `public/assets/css/header-navigation/awesome-admin-header-navigation-fullscreen.css`, dan `resources/views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php`. Keempat file dicadangkan sebelum diedit dan SHA-256 cadangan diperiksa. [Manifest backup](source-backups.json)
- Penelusuran juga membaca runtime header bersama, JavaScript editor, dan laporan pengujian blur terdahulu. Memori proyek yang dirujuk ialah `E:\AI\Memories\20261016-162621-phoenix-header-navigation-refined-polish-handoff.md`.
- Graphify dipakai dalam mode baca saja dengan query `FrontendHeaderNavigationConfigNormalizer cssVariables header background blur updateAll appearance headerNavigationPayload`. Source aktif dan browser menjadi acuan perilaku. Pembaruan mengikuti instruksi manual.
- Referensi rancangan dipakai untuk mengelompokkan kontrol slider dan nilai. Sintaks CSS mengambil kanal opacity dari warna dasar. [Referensi Dribbble](https://dribbble.com/shots/25951270-WebCull-Background-Blur-Slider) · [CSS relative colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Colors/Using_relative_colors)
