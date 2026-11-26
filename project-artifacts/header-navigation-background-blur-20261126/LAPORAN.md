# Background blur untuk Header Navigation

26 November 2026 · Laravel 13 Phoenix · Laragon

**Appearance → Background blur** memiliki sakelar dan intensitas terpisah untuk **Before scrolling** dan **After scrolling**. Keduanya off pada konfigurasi baru dan konfigurasi lama yang belum punya setting blur. Intensitas dapat diatur dari `1px` sampai `32px`. Nilai awal slider `12px` dan nilai yang dipilih tetap tersimpan saat sakelar dimatikan. Opacity mengikuti color picker. Warna dengan opacity di bawah 100% memperlihatkan efek pada gambar di belakang header.

Blur mengikuti **Background follows container**. Lapisan CSS terpisah mempertahankan koordinat viewport untuk dropdown berposisi Fixed. Fixed dan Sticky beralih ke nilai after-scroll ketika scroll melewati `32px`. **Animate on scroll** menentukan transisi blur. Stay memakai nilai sebelum scroll dan kontrol After scrolling dinonaktifkan di editor.

## Pengujian

- Firefox 161.0 menguji update langsung di Live Preview, menyimpan dua konfigurasi melalui **Save changes**, memeriksa database, dan memuat ulang `/home`. Fixed lebar penuh cocok pada `7px → 21px`. Sticky kontainer cocok pada `10px → 20px` dengan animasi off, di desktop `1440px` dan emulasi mobile `430px`. Mode Stay tetap memakai `10px` pada Live Preview setelah scroll. Opsi off dan on, pemulihan nilai slider, serta baca ulang setting setelah simpan juga lulus. [Hasil Firefox](firefox-final/results.json)
- Chrome 158.0.8127.38 mengonfirmasi efek visual pada latar Live Preview dan `/home`. Pada sampel 6.400 piksel, 6.354 piksel di area header Live Preview dan 6.400 piksel di area header `/home` berubah antara blur on dan off. Kedua sampel di bawah header tetap identik. Pengujian piksel memakai pengaturan sementara di browser. [Live Preview dengan blur](chromium-visual/preview-on.png) · [Live Preview tanpa blur](chromium-visual/preview-off.png) · [Halaman depan dengan blur](chromium-visual/home-on.png) · [Hasil perbandingan piksel](chromium-visual/pixel-comparison.json)
- Pengukuran CSS dan penyimpanan di Firefox memakai WebDriver. Tangkapan layar WebDriver Firefox tidak merekam backdrop filter, sehingga perbandingan piksel memakai Chrome. [Catatan Mozilla](https://bugzilla.mozilla.org/show_bug.cgi?id=1657997)
- PHPUnit lulus 46 tes dengan 391 assertions. Tes mencakup normalisasi Header Navigation, renderer/menu frontend, pengaturan header, kondisi default off, dan pembatasan intensitas. Sintaks JavaScript dan PHP serta `git diff --check` lulus. [Hasil PHPUnit](phpunit.txt)
- Cadangan record awal dibandingkan kembali setelah uji Save changes. JSON, status aktif, dan timestamp sama persis dengan [cadangan record](header-setting-before.json). Firefox memuat ulang editor dan `/home` serta mengonfirmasi konfigurasi awal.

## Simulate a scrolling top bar dan Active on frontend

Simulasi menyisipkan bar setinggi `80px` sebelum header di iframe Live Preview. Firefox mengukur bar pada `0–80px`. Header Fixed berada pada `0–92px`, sehingga area keduanya bertumpuk. Header Sticky dan Stay berada pada `80–172px` saat halaman di posisi awal. Jika header Fixed transparan, teks top bar terlihat di area logo dan menu.

**Active on frontend** menentukan apakah konfigurasi custom digunakan di situs publik setelah Save changes. Saat off, renderer tetap menampilkan navigasi dasar. Editor tetap menyimpan nilai konfigurasi sehingga dapat dipakai kembali saat fitur diaktifkan. Kondisi off divalidasi lewat renderer Live Preview dan source Blade yang sama dengan `/home`.

## Source dan cadangan

- File yang diperbarui ialah `app/Support/FrontendHeaderNavigationConfigNormalizer.php`, `public/assets/css/frontend/frontend-menu-dropdown.css`, `public/assets/js/awesome-admin-header-navigation.js`, `resources/views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php`, dan `tests/Unit/FrontendHeaderNavigationConfigNormalizerTest.php`. Kelimanya dicadangkan sebelum pengeditan dan hash SHA-256 diverifikasi. [Manifest backup](source-backups.json)
- Penelusuran membaca controller Header Navigation, `HeaderNavigationRequest`, partial `themes/partials/frontend_menu_dropdown.blade.php`, runtime frontend dan fullscreen editor, komponen hero, CSS panel, dan tes Header Navigation. Source dan verifikasi browser menjadi acuan perilaku saat ini.
- Memori proyek yang dirujuk ialah `E:\AI\Memories\20261016-162621-phoenix-header-navigation-refined-polish-handoff.md`. Graphify dipakai baca saja dengan `graphify query "FrontendHeaderNavigationConfigNormalizer cssVariables normalize HeaderNavigationRequest headerNavigationPayload saveHeaderNavigation previewHeader frontend_menu_dropdown" --budget 680`. Pembaruan Graphify mengikuti instruksi manual.
- Referensi visual digunakan untuk pasangan slider intensitas dan nilai numerik. Kontrol tetap menggunakan komponen asli panel proyek. [Referensi Dribbble](https://dribbble.com/shots/25951270-WebCull-Background-Blur-Slider)
