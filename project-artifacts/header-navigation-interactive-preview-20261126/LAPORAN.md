# Preview interaktif Manage Header Navigation

26 November 2026, Laravel 13 Phoenix.

## Hasil

[Buka file preview HTML](header-navigation-preview.html). File ini dapat dibuka dengan Firefox langsung dari disk. Preview memakai markup dan kontrol yang diambil dari halaman admin aktual serta salinan header, gambar, dan slider dari `/home`.

Perapihan mencakup chevron dengan arah yang mengikuti keadaan buka, kelompok perangkat Desktop, Tablet, dan Mobile, tombol Preview options setinggi 40 px di desktop, informasi ukuran dan skala pada toolbar, serta hierarki dan jarak panel Layout, Appearance, dan Behavior. Font, aksen tema Arunika Prism, dan panel 300 px berasal dari halaman aktif.

Warna transparan awal pada snapshot diatur ke Custom dengan teks gelap agar header terbaca di atas area putih. Pengaturan tersebut bisa dicoba kembali melalui Behavior. Save changes menyimpan draft di memori tab preview dan Cancel mengembalikan state yang disimpan selama tab tersebut masih terbuka. Muat ulang membuka kembali snapshot awal.

HTML menggunakan CSS dan JavaScript editor asli dengan transport lokal untuk draft dan Save. Adapter HTML menerapkan konfigurasi pada struktur header dari Laravel. Implementasi aplikasi dan semua goal roadmap menunggu instruksi berikutnya.

## Bukti Firefox

- Firefox **160.0.1** membuka versi akhir melalui `file://`. Sebanyak 59 input dan select serta tujuh grup opsi tersedia. Tidak ada error browser maupun permintaan HTTP dari halaman preview selama uji.
- Enter, Tab, dan Escape bekerja pada Preview options. Chevron berputar ketika opsi terbuka. Tombol panah dan Home menavigasi tab pengaturan.
- Pergantian Desktop, Tablet, dan Mobile, posisi logo dan menu, ukuran header, margin responsif, color picker, warna draft, dan dropdown frontend yang sudah ada diuji.
- Fixed dan Sticky menunjukkan posisi berbeda saat top bar simulasi discroll. Sticky Offset 12 px, Margin After Scroll 6 px, dan Reset diverifikasi.
- Aktivasi, Save changes lokal, Cancel, Keep editing, dan pembatalan draft diuji. Ukuran jendela 430 px menampilkan ketiga label perangkat, dengan toolbar di dalam viewport.

[Hasil pengujian](qa/firefox-results.json) · [Desktop](qa/firefox-desktop.png) · [Preview options](qa/firefox-options.png) · [Layout](qa/firefox-layout.png) · [Layar sempit](qa/firefox-narrow-editor.png)

## Source dan referensi yang diperiksa

- Blade editor `resources/views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php`, CSS dan JavaScript editor di `public/assets`, serta stylesheet tema yang dimuat.
- Renderer `resources/views/themes/partials/frontend_menu_dropdown.blade.php`, `app/Support/FrontendHeaderNavigationConfigNormalizer.php`, `public/assets/css/frontend/frontend-menu-dropdown.css`, dan `public/assets/js/frontend-header-navigation.js`.
- Halaman publik `/home`, markup slider, dan aset Font Awesome, Bootstrap, serta Coloris yang digunakan runtime.
- Handoff `20261015-171349-phoenix-header-navigation-revamp-handoff.md` dan `20261016-162621-phoenix-header-navigation-refined-polish-handoff.md` di `E:\AI\Memories` untuk preferensi tata letak dan kontrol. Graphify dipakai untuk menelusuri normalizer, pengumpulan state, dan alur render preview. Node lama diperiksa terhadap source aktif. Pembaruan Graphify menunggu instruksi manual.
- Referensi yang disetujui untuk susunan panel dan toolbar. [Siteliyo](https://dribbble.com/shots/25944493-Siteliyo-No-Code-Website-Editor-UI-Sidebar-Design) · [Pixably](https://dribbble.com/shots/25897602-Pixably-Website-Builder-Dashboard)

Seluruh file pekerjaan dibuat di folder project-artifacts ini. Revisi antara untuk build, HTML, dan bukti pengujian dicadangkan sebelum ditimpa. [Backup revisi](qa/backups)
