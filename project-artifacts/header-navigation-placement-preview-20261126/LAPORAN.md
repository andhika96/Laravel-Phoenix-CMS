# Preview Header Navigation untuk Sticky dan Stay

26 November 2026 · Laravel 13 Phoenix

Buka [index.html](index.html) di Firefox. File ini memakai CSS, JavaScript, dan gambar lokal di folder yang sama. Pilihan preview berjalan langsung di browser.

## Pilihan yang ditampilkan

- **Behavior** menyediakan **Sticky** dan **Stay**. **Header placement** memakai pilihan **Above content** sebagai default, dengan **Overlay content** sebagai pilihan kedua.
- **Above content** menempatkan section pertama setelah tinggi header. Pada Sticky, kotak header menempel mengikuti **Sticky Offset**, sementara area warna awal ikut tergulir. Pada Stay, kotak header dan area warnanya ikut tergulir bersama halaman.
- **Overlay content** menempatkan latar section pertama di belakang header. Judul dan isi section diberi ruang berdasarkan tinggi header agar tetap terbaca di bawah menu.
- **Layout → Outer header background** tersedia saat **Background follows container** aktif dan posisi **Above content** dipilih. **Match first section** memakai warna dasar section. **Custom color** memakai pilihan warna sendiri dan mulai dari hitam pada prototipe. Pilihan warna dijaga saat pengguna mencoba placement lain.
- **Preview options → First section** menyediakan contoh **Hero banner** dan **Page content**. Contoh hero memakai dasar `#152822`. Contoh halaman memakai `#F1F4F2`. Pilihan ini membantu membandingkan latar gelap dan terang.

## Verifikasi

Firefox 161.0 membuka file HTML lokal dan menguji Sticky serta Stay pada kedua placement. Pengukuran memeriksa posisi section, warna dasar yang cocok, warna custom, posisi saat scroll, keterbacaan judul pada overlay, serta preview mobile. [Hasil Firefox](firefox/results.json)

[Sticky dengan latar yang mengikuti section](firefox/sticky-above-match.png) · [Sticky dengan hero di belakang header](firefox/sticky-overlay-hero.png) · [Stay dengan warna custom di halaman konten](firefox/stay-above-custom-page.png)

## Referensi proyek

- Source yang dibaca mencakup `resources/views/awesome_admin/header_navigation/header_navigation_preview.blade.php`, Blade panel Header Navigation, CSS fullscreen dan content preview, dan JavaScript fullscreen editor. Hero hutan dan contoh jurnal memakai konten Live Preview yang ada. Asset gambar disalin dari `public/assets/images/trees-on-forest-at-daytime-1083515.jpg`.
- Memori yang dirujuk ialah `E:\AI\Memories\20261016-162621-phoenix-header-navigation-refined-polish-handoff.md`. Graphify dipakai baca saja dengan `graphify query "previewPage headerNavigation frontend_menu_dropdown frontend header navigation preview" --budget 470`.
- Pekerjaan berada di folder prototipe ini. File source aplikasi di atas dibaca sebagai acuan.
- Referensi sidebar berasal dari rancangan yang dipakai pada diskusi desain editor sebelumnya. [Settings sidebar](https://dribbble.com/shots/21204331-Settings-sidebar)
