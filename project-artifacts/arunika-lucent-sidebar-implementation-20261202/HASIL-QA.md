# Tombol akun Lucent dan safe triangle

2 Desember 2026 · Laravel 13 Phoenix · Laragon lokal.

## Arunika Lucent

Pada sidebar desktop yang diciutkan, tombol **⋮** berada tepat di bawah ikon Settings. Layout memindahkan dropdown Bootstrap yang sama ke posisi tersebut. Dropdown membuka ke kanan dan menyesuaikan tinggi dengan ruang yang tersedia. Pada sidebar terbuka dan drawer mobile, tombol kembali ke posisi di samping identitas akun. Profile, Settings, Dark Mode, Theme Color, dan Logout tersedia dari dropdown yang sama.

Chrome 158 memverifikasi lima skenario pada CMS yang berjalan. Pengujian mencakup posisi tombol, semua aksi dropdown, pergantian dark mode dan panel warna, perpindahan kursor ke label tunggal, lintasan diagonal ke submenu, perpindahan desktop dan mobile, serta klik Logout. Sesudah Logout, endpoint account mengembalikan 401 untuk akun uji. Playwright mencatat nol error JavaScript pada skenario tersebut. Akun, data 2FA, sesi, dan token pengujian dibersihkan. [Hasil runtime](chrome-results.json) · [Tampilan sidebar ciut](collapsed-account.png).

## Safe triangle lintas tema

Enam layout CMS yang tersedia memuat satu skrip dan stylesheet. Arunika Aurora, Equinox, Lucent, dan Prism memakai panel yang sudah dirender oleh tema. Default dan Calm Green memakai wrapper collapse yang sudah ada. Saat sidebar desktop ciut, arah kursor menuju tepi panel menahan submenu asal sepanjang lintasan diagonal. Gerakan vertikal sengaja membuka menu tujuan. Label menu tunggal tetap dapat dihampiri. Enter membuka submenu dan Escape mengembalikan fokus ke pemicunya.

Empat skenario lulus di setiap layout pada Chrome 158. Blade dirender oleh Laravel memakai override tema yang berlaku hanya dalam request pengujian. Pengaturan tema situs tetap memakai Lucent. Pengujian menambahkan tetangga dan menggandakan tautan yang sudah dirender di DOM browser agar lintasan benar-benar melewati ikon lain. Fixture ini berlaku selama pengujian. [Matriks browser](chrome-all-themes-results.json) · [Log enam layout](chrome-all-six-final.log).

Manage Themes menawarkan empat tema Arunika. Default dan Calm Green masih memiliki layout di source dan ikut diuji. Entri historis simple dan simple_part_2 ada di tabel tema, sementara folder layout CMS keduanya sudah tidak tersedia di checkout.

## Pengujian statis dan temuan lama

- 17 tes terarah lulus. Sintaks JavaScript, kompilasi enam layout Blade dan satu partial, serta `git diff --check` lulus.
- Pemeriksaan lebih luas menghasilkan 96 lulus dari 102 kasus. Enam kegagalan yang sama muncul ketika tes membaca source sebelum perubahan dari backup. Kasus tersebut mencakup kontrol drawer Aurora dan Equinox, ikon toggle Aurora, serta layout, swatch dan drawer Prism. [Baseline](static-baseline-before-edits.tap) · [Hasil setelah perubahan](static-after.tap).
- Default dan Calm Green masih merujuk empat berkas JavaScript lama yang tidak tersedia. Kedua layout lulus semua skenario hover dalam harness. Pemeriksaan runtime penuh kedua tema lama berada di luar cakupan pengujian ini.

## Source, Graphify, dan backup

- [Skrip safe triangle](<D:/Laragon/www/laravel-13-phoenix/public/assets/js/themes/sidebar-hover.js>) · [Aturan panel hover](<D:/Laragon/www/laravel-13-phoenix/public/assets/css/cms/sidebar-hover.css>) · [Partial aset bersama](<D:/Laragon/www/laravel-13-phoenix/resources/views/components/cms/sidebar-hover-assets.blade.php>). Keenam layout memasang partial ini, dan empat skrip Arunika memakai implementasi bersama untuk menggantikan handler hover lama. Dua tes statis diselaraskan dengan selektor dan lokasi baru.
- [Layout Lucent](<D:/Laragon/www/laravel-13-phoenix/resources/views/themes/arunika_lucent/cms/cms_layout.blade.php:201>) · [Pemindahan dropdown](<D:/Laragon/www/laravel-13-phoenix/public/assets/js/themes/arunika_lucent/arunika_lucent.js:213>) · [Posisi dan ukuran dropdown](<D:/Laragon/www/laravel-13-phoenix/public/assets/css/themes/arunika_lucent/arunika_lucent.css:5145>).
- Memori Lucent dari drive C digunakan untuk konteks gaya dan kontrol akun. Query `graphify explain` pada `lucentSidebarToggle` dan `graphify query` pada `getPopover`, `ph-custom-tooltip`, dan `ph-floating-submenu` dipakai untuk penelusuran. Source aktif menjadi acuan akhir. Hash graph tetap sama dengan checkpoint 2FA.
- Checksum cadangan diperiksa sebelum edit dan sesudah implementasi. Manifest mencakup empat salinan tahap Lucent dan 12 salinan tahap lintas tema, termasuk berkas yang disentuh di kedua tahap. [Backup Lucent](backups/20261202_155434_lucent_sidebar/manifest.json) · [Backup lintas tema](backups/20261202_160350_shared_sidebar_hover/manifest.json).
