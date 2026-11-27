# Rencana implementasi lima goal frontend Laravel 13 Phoenix

**Tanggal** 27 November 2026 WIB  
**Status** Usulan untuk ditinjau sebelum pengerjaan  
**Tujuan** Menyatukan pengaturan dropdown dengan header, menyediakan footer global, lalu memberi editor kendali atas isi halaman melalui Page Builder dan widget dinamis Article serta Event.  
**Arsitektur** Layout frontend menggabungkan Header, body Page Builder, dan Footer. Konfigurasi header/footer dikelola pada halaman masing-masing. Route Article dan Event tetap menangani akses dan aturan bisnis, sementara Page Builder mengatur cara konten ditampilkan.  
**Stack** Laravel 13, Blade, Vue 3, Vite, Page Builder Elementor v2.4, PHPUnit, Firefox untuk verifikasi utama.  
**Dasar scope** Empat butir awal dalam percakapan memuat dua widget yang dikerjakan terpisah. Article dihitung sebagai goal 4, dan Event sebagai goal 5.

## Urutan dan kriteria perpindahan

| Goal | Hasil yang diterima | Syarat pindah ke goal berikutnya |
| --- | --- | --- |
| 1. Manage Dropdown di Header Navigation | Dropdown tiap parent dapat dikelola di halaman Header Navigation, dengan Live Preview dan hasil Save yang konsisten | Header dan jenis dropdown yang sudah dipakai lulus tes regresi serta diperiksa di browser |
| 2. Manage Footer | Footer global dapat diatur, dipreview, disimpan, dan dirender di halaman frontend | Satu pengaturan footer terbukti bekerja di layout publik dan mengikuti tema/device yang didukung |
| 3. Body frontend dari Page Builder | Halaman biasa dan susunan template halaman dinamis dapat diterbitkan dari Page Builder | Semua route dalam inventaris memiliki hasil yang disetujui, bukti parity, dan cara pemulihan |
| 4. Widget Article | Editor dapat menaruh artikel dinamis dan mengatur tampilan daftar, arsip, atau detail sesuai konteks | Data, hak akses, filter, pagination, dan parity editor/preview/publik lulus |
| 5. Widget Event | Editor dapat menaruh event dinamis, menampilkan jadwal, dan menerbitkan template event | Jadwal, akses, navigasi, dan alur registrasi yang berlaku lulus |

**Pengerjaan berurutan.** Mulai satu goal setelah mendapat arahan. Untuk goal tersebut, cocokkan rancangan panel dan preview dengan pengguna, implementasikan, uji dan tunjukkan hasil, lalu tutup goal setelah seluruh kriteria lulus. Hasil pemeriksaan statis, HTTP, dan browser dicatat sesuai jenis buktinya. Tes yang belum berjalan tetap dicatat sebagai terbuka. Pekerjaan goal berikutnya dimulai setelah goal yang aktif diterima.

## Titik awal yang diperiksa

- **Header dan dropdown.** Header Navigation sudah menyimpan pengaturan global dan memiliki endpoint render draft. Dropdown memiliki konfigurasi tersendiri per kombinasi menu page dan parent code. Renderer Blade publik sudah menggunakan konfigurasi dropdown tersebut. Ini memungkinkan satu pengalaman edit di admin dengan data yang sudah ada.
- **Footer.** Enam layout tema frontend memiliki komponen header bersama lalu body. Layout dan daftar route aktif belum memiliki Manage Footer global. Slot sesudah body tersedia untuk partial bersama.
- **Page Builder.** Route /pages/{uri} memilih renderer v2.3 atau v2.4 untuk halaman terbit. Tiga perubahan lokal yang sudah ada sedang menghubungkan /home ke v2.4 dan menyediakan slider lama sebagai fallback. Lanjutkan integrasi itu saat goal 3 dibuka. Simpan kontrak v2.3 untuk halaman lama.
- **HTTP lokal tanpa login.** /home mengembalikan 200 dengan body Page Builder. /article mengembalikan 200 dengan arsip yang saat ini dirender controller Article. /event mengembalikan 302 menuju login. Pemeriksaan ini membaca respons dan markup.
- **Article dan Event.** Article sudah memiliki arsip, detail, filter, dan akses password. Route grup Event memakai autentikasi dan pemeriksaan akun suspended, serta memiliki occurrence dan registrasi. Widget Event Highlight, Event Highlights Grid dan Event Media Grid sudah ada di v2.4 dan membaca konfigurasi kartu di dokumen. Goal 5 menambah integrasi data Event CMS.
- **Graphify.** Query lokal atas FrontendHeaderNavigationConfigNormalizer, FrontendMenuBuilder, FrontendMenuDropdownConfigNormalizer, PageBuilderElementorV24FrontendRenderingTest, Article, dan Event dipakai untuk menemukan file. Temuan di atas dicek terhadap source aktif. Graphify diperbarui sebelumnya pada commit 3765066d9. Perubahan lokal /home dibaca dari diff aktual.

## Goal 1 — Gabungkan Manage Dropdown ke Manage Header Navigation

**Alur editor.** Pertahankan tab Layout, Appearance dan Behavior. Usulkan tab Menu berisi daftar parent yang dapat dicari atau dipilih, dengan konfigurasi dropdown parent aktif di panel dan header utuh di Live Preview. Saat memilih parent, judul dan item aktif di preview membantu mengidentifikasi target. Editor dapat menguji buka/tutup dropdown, desktop/tablet/mobile dan keadaan setelah scroll. Nama dan ID child tetap mengikuti data menu yang sudah ada.

- [ ] **Inventaris opsi dan buat preview interaktif.** Catat opsi yang benar-benar ada pada None, Bootstrap 5, dan Mega Menu beserta layout Mega yang sudah didukung (Columns, Cards, Featured, dan Category Grid). Bawa pengaturan caret/icon, alignment, warna, label, gambar, dan field yang relevan ke panel yang sesuai. Tampilkan empty state untuk parent tanpa submenu. Uji perpindahan antar-parent dan pertahankan nilai draft yang sudah diisi selama belum dibatalkan.
- [ ] **Sambungkan draft ke renderer header.** Ambil daftar parent dan detail konfigurasi berdasarkan menu page dan parent code. Gunakan normalizer saat preview maupun Save. Preview merender config header dan override dropdown dalam memori dan memakai renderer aktual. Gunakan jalur request preview yang sudah membatalkan request lama. Pulihkan keadaan dropdown yang sedang diuji setelah render ulang agar klik, keyboard, fokus, dan sentuh tetap bisa diuji sambil mengedit.
- [ ] **Simpan perubahan bersama.** Gunakan Save changes untuk perubahan header dan dropdown yang diedit dalam satu transaksi database. Cancel mengembalikan konfigurasi awal semua parent yang diedit. Validasi parent, hak akses, dan versi data saat ada perubahan bersamaan. Untuk icon upload, tampilkan aset sementara dalam preview, siapkan file baru sebelum commit, dan bersihkan file lama setelah commit berhasil. Uji kegagalan upload dan kegagalan simpan.
- [ ] **Alihkan entry point lama setelah lulus.** Pertahankan menu management untuk CRUD dan urutan menu. Ketika seluruh pengaturan modal punya padanan dan konfigurasi lama lulus tes, ubah aksi Manage Dropdown di daftar parent menjadi tautan langsung ke parent yang sama di tab Menu. Pertahankan kompatibilitas endpoint yang masih dipakai selama transisi.

**Source kerja** `routes/web/route_awesome_admin.php`, `app/Http/Controllers/Web/Awesome_Admin/Awesome_Admin_Header_Navigation_Controller.php`, `app/Http/Controllers/Web/Awesome_Admin/Awesome_Admin_Menu_FE_Controller.php`, `app/Support/FrontendMenuBuilder.php`, `app/Support/FrontendMenuDropdownConfigNormalizer.php`, kedua view di `resources/views/awesome_admin/header_navigation/`, modal dalam `resources/views/awesome_admin/menu/frontend/awesome_admin_parent_menu_fe.blade.php`, dan `resources/views/themes/partials/frontend_menu_dropdown.blade.php`.

**Lulus jika** konfigurasi lama terbaca, edit dua parent dalam satu sesi berhasil, cancel dan preview tidak mengubah database, kegagalan tidak meninggalkan pengaturan parsial, dan hasil setelah Save/reload sama dengan preview pada keadaan yang setara. Verifikasi Firefox di /home dan satu route lain, mencakup Fixed, Sticky, Stay, Above/Overlay, margin awal/after scroll, blur, warna link, mobile collapse, dan dropdown. Jalankan `HeaderNavigationSettingsTest`, `FrontendMenuBuilderTest`, dan `FrontendMenuDropdownConfigNormalizerTest` serta tes simpan gabungan.

## Goal 2 — Buat Manage Footer global

**Alur editor.** Usulkan halaman Manage Footer dengan kontrol Layout dan Appearance, serta pengelolaan isi tiap kolom. Versi awal mencakup logo/nama situs, deskripsi, kelompok link navigasi, kontak atau media sosial, dan bagian bawah berisi copyright/legal. Editor dapat memilih blok, mengatur urutan, dan melihat hasil desktop, tablet, serta stack mobile. Mulai dengan satu konfigurasi global dan penyesuaian responsif.

- [ ] **Setujui isi dan perilaku versi awal melalui preview.** Pastikan contoh footer sesuai tema Phoenix, memperlihatkan kolom penuh dan kondisi kosong, dan menjelaskan bagian yang mengambil data situs atau menu yang sudah dikelola di CMS.
- [ ] **Buat setting tersimpan dengan validasi.** Tambahkan aksi admin dan model/normalisasi konfigurasi terversi. Gunakan media picker yang sudah ada, dukung label link yang jelas, validasi URL dan ikon, serta gunakan ID menu ketika editor memilih kelompok menu. Gunakan kondisi default nonaktif saat konfigurasi belum ada. Footer mulai ditampilkan setelah diaktifkan di CMS.
- [ ] **Pasang satu renderer di layout.** Buat partial footer bersama yang digunakan oleh preview dan layout publik setelah body. Scope CSS footer agar tidak mengubah header, isi Page Builder, atau style tema lain. Atur Save, Cancel, dan visibilitas footer supaya konfigurasi dapat dipulihkan dengan cepat.
- [ ] **Verifikasi template dan akses.** Uji semua layout tema untuk markup, lalu lakukan cek visual pada tema aktif dan satu tema pembanding. Uji link internal dan eksternal, kolom kosong, text wrapping, tab order, kontras, dan footer nonaktif.

**Source kerja** `routes/web/route_awesome_admin.php`, entry di `resources/views/awesome_admin/awesome_admin.blade.php`, dan enam `resources/views/themes/<tema>/frontend/frontend_layout.blade.php`. File baru yang diusulkan berada di area `Awesome_Admin` untuk halaman/setting dan `resources/views/themes/partials/frontend_footer.blade.php` untuk renderer.

**Lulus jika** edit dan cancel terbukti, draft footer hanya terlihat di preview, hasil Save konsisten pada /home dan route frontend lain, renderer dimuat sekali per halaman dan layout tetap bekerja tanpa konfigurasi. Uji satu keadaan body sangat pendek dan satu halaman panjang.

## Goal 3 — Jadikan Page Builder pengelola isi halaman frontend

**Target editor.** Editor dapat menerbitkan halaman dan mengatur susunan body publik dari v2.4. Header dan Footer dirender oleh layout global. Di halaman arsip/detail, editor mengatur susunan halaman melalui template Page Builder yang mendapat konteks route; data dan aksi bisnis tetap memakai modul asal. Widget Article dan Event pada goal 4 dan 5 memberi editor kontrol khusus atas kartu, query, dan field kedua modul tersebut.

- [ ] **Buat inventaris berdasarkan route aktif.** Kelompokkan /home, halaman informasi, /pages/{uri}, arsip/detail Article, dan halaman akun/Event yang memakai autentikasi. Untuk setiap route, catat nama route, template aktif, page ID yang akan diterbitkan, SEO, menu, fungsi interaktif, serta fallback dan kriteria lulus. Admin, API, endpoint form, dan aksi transaksi tetap memakai route pemiliknya.
- [ ] **Pisahkan render dokumen dari render body.** Lanjutkan pola embed pada perubahan lokal /home dengan body yang bisa dipakai dari renderer mandiri dan layout tema. Pertahankan markup dokumen tunggal, kontrak CSS/JS, aset widget yang dipakai, font, akses di preview, dan kebijakan custom JavaScript. Pastikan style body tidak bertabrakan dengan Header/Footer serta aset runtime hanya diinisialisasi sekali. Custom JavaScript terbit mengikuti otorisasi yang berlaku dan tetap nonaktif dalam draft/preview sesuai kontrak render.
- [ ] **Tetapkan publikasi per route.** Untuk route khusus seperti /home, ikat route bernama ke ID page terbit yang stabil. Page Builder saat ini dapat mengganti URI ketika nama halaman berubah. Tetapkan satu URL canonical saat body yang sama tersedia di /home dan /pages/home. Pertahankan kompatibilitas URL lama, metadata, dan izin. Uji rename, unpublish, page hilang, dan collision slug. Gunakan fallback lama saat binding belum siap atau sengaja dinonaktifkan.
- [ ] **Pisahkan perubahan draft dan publikasi.** Saat ini status dan body tersimpan di record yang sama. Untuk page yang sudah terikat ke route, pertahankan body terbit saat draft diedit. Gunakan snapshot publikasi atau mekanisme draft yang sudah terbukti saat implementasi. Uji edit draft, publish eksplisit, dan pemulihan hasil terbit dengan dua sesi terpisah.
- [ ] **Luluskan /home sebagai pilot dan lanjutkan halamannya satu per satu.** Cocokkan body pilot terhadap konten yang telah disetujui, termasuk hero, bagian setelahnya, link, media, dan interaksi. Pertahankan slider dan perilaku input yang sudah disetujui jika dipakai di layout hasil migrasi. Periksa marker hero/section pertama yang dipakai Header Navigation untuk Above/Overlay dan Match first section. Mulai migrasi halaman informasi setelah /home lulus.
- [ ] **Hubungkan template body arsip/detail ke route pemilik.** Gunakan konteks route terkontrol. Jika widget khusus belum ada, gunakan slot konten route yang terbatas dan hanya dapat memilih komponen bawaan yang sudah memiliki kontrak, misalnya daftar atau detail yang sekarang dipakai controller. Editor dapat memindahkan slot dan menyusun bagian di sekitarnya. Pertahankan fallback untuk konteks di luar kondisi template. Uji filter/query, unlock Article, autentikasi Event, form, error/empty state, serta akses melalui URL lama.
- [ ] **Tutup inventaris.** Konfirmasi tiap route konten frontend sudah memiliki body atau susunan template yang diterbitkan lewat Page Builder, bukti desktop/mobile, dan fallback yang pernah dicoba. Tandai dengan jelas penggunaan slot di arsip/detail. Kontrol tampilan per kartu/field dinamis masuk penerimaan goal 4 dan 5.

**Source kerja** `routes/web/route_homepage.php`, `routes/web/route_pagebuilder_elementor_public.php`, `app/Http/Controllers/Web/Homepage/Homepage_Controller.php`, `app/Http/Controllers/Web/PageBuilderElementor/PageBuilderElementorPublishedPageController.php`, `app/Http/Controllers/Web/PageBuilderElementorV24/PageBuilderElementorV24Controller.php`, `app/Models/Page_Builder/Page_Builder.php`, `resources/views/homepage/homepage.blade.php`, `resources/views/pagebuilder_elementor_v24/frontend_renderer.blade.php`, dan layout tema.

**Lulus jika** editor dapat menyesuaikan body, melihat draft, dan membuat hasil terbit tampil di URL target dengan data serta akses yang benar. Route lama, canonical, aset, slider, dan form lulus cek menurut inventaris. Uji /home, satu halaman informasi, dan minimal satu konteks arsip serta detail sebelum memperluas. Jalankan `PageBuilderElementorV24FrontendRenderingTest`, lalu uji route/publikasi/fallback yang baru.

## Goal 4 — Widget Article dinamis

**Alur editor.** Awali dengan satu Article widget untuk daftar Grid/List dan pemilihan data. Content mencakup Latest, kategori atau pilihan artikel, jumlah, sort dan visibilitas field yang sudah tersedia seperti thumbnail, judul, ringkasan, tanggal, kategori, dan link. Style mengatur grid, jarak, tipografi, warna, serta state hover. Advanced memakai kontrol standar v2.4. Setelah daftar lulus, gunakan konteks Archive dan Article Detail di template Page Builder dalam goal yang sama.

- [ ] **Sepakati preview dengan data contoh.** Tunjukkan kartu dengan/tanpa gambar, judul panjang, kategori kosong, dan hasil 0. Uji editor di desktop/mobile dan keyboard. Perlihatkan template arsip yang mengikuti filter route dan detail yang menampilkan record aktif.
- [ ] **Gunakan query Article yang sudah berlaku.** Mulai dari `PublicArticleQuery` dan aturan template Article. Simpan konfigurasi dan referensi konten saja. Query server melakukan filter, sort, limit, pagination, dan mengembalikan link canonical. Content yang dilindungi tetap melalui alur unlock route; pastikan preview, payload, hasil detail, dan cache mengikuti akses.
- [ ] **Daftarkan modul v2.4.** Gunakan pola `module.json`, `definition.js`, `Settings.vue`, `Canvas.vue` dan `frontend.blade.php`. Gunakan kontrak data publik yang sama di preview dan frontend. Mulai tanpa cache fragmen untuk modul dinamis sampai invalidasi perubahan konten, jadwal, dan akses terbukti. Archive memakai filter dan pagination route. Detail memakai record yang sudah divalidasi controller. Saat goal ini lulus, ganti slot route Article per template yang sudah dimigrasikan.
- [ ] **Tes fixture representatif dan regresi.** Uji artikel terbit, terjadwal, draft, private, dilindungi password, tanpa cover, kategori kosong, perubahan judul/slug, dua widget dalam satu halaman, dan pagination sambil mempertahankan filter. Verifikasi bahwa perubahan Article di CMS muncul sesuai aturan publikasi.

**Source kerja** `routes/web/route_article.php`, `app/Http/Controllers/Web/Article/ArticleFrontendController.php`, `app/Support/Article/PublicArticleQuery.php`, view `resources/views/article/`, katalog `app/Support/PageBuilderElementorV24/`, dan `resources/pagebuilder_elementor_v24/modules/widgets/`.

**Lulus jika** hasil editor → preview → save/reload → frontend konsisten untuk konfigurasi yang sama, query cocok dengan aturan publikasi, URL arsip/detail lama tetap berlaku, dan template dinamis menangani akses terproteksi. Jalankan `ArticleFrontendRouteTest`, tes Article template, dan tes render/data widget.

## Goal 5 — Widget Event dinamis

**Alur editor.** Gunakan model event dan occurrence yang ada. Usulkan daftar upcoming sebagai default, dengan kategori, pilihan event, dan mode histori atau ongoing jika diperlukan berdasarkan jadwal yang tersedia. Kartu dapat memuat judul, gambar, lokasi, tanggal/jam, dan tautan detail atau CTA sesuai akses. Gunakan pola kontrol v2.4 yang sudah disetujui pada goal 4.

- [ ] **Tetapkan akses pengunjung sebelum desain CTA.** /event saat ini mewajibkan login. Usulan awal mengikuti akses yang berlaku. Jika nanti dipilih katalog yang dapat dilihat tamu, tetapkan scope tampilan dan data publik pada perubahan akses yang eksplisit. Autentikasi registrasi, pembatalan, dan halaman akun tetap berlaku. Tombol mengikuti kebijakan yang dipilih.
- [ ] **Definisikan aturan jadwal.** Tetapkan occurrence yang dipilih untuk kartu, urutan yang stabil, dan aturan event berulang serta state kosong. Ambil waktu dari kontrak penyimpanan existing dan tampilkan zona waktu yang benar. Buat fixture jadwal lewat pergantian hari, multi-occurrence, dibatalkan, lewat, online/onsite apabila field tersedia, dan event publik maupun terbatas.
- [ ] **Implementasikan modul dinamis, lalu template arsip/detail.** Gunakan pola modul dan kontrol yang terbukti pada Article. Ambil data dari Event CMS dan route konteks lewat payload field tampilan yang terbatas. Jadikan komponen Blade dinamis sebagai basis preview dan hasil terbit. Gunakan aturan cache dinamis dari goal 4. Pertahankan widget Event Highlight/Media Grid lama untuk dokumen yang telah memakainya. Setelah lulus, pindahkan template route Event dari slot bawaan ke widget sesuai konteks.
- [ ] **Uji navigasi dan registrasi.** Bandingkan editor dan frontend untuk role yang sama. Verifikasi detail, jadwal, akses guest/login/suspended, dan CTA. Bila alur mengarah ke registrasi, uji kuota, waitlist, pembatalan, dan peralihan status melalui service serta route yang ada.

**Source kerja** `routes/web/route_event.php`, `app/Http/Controllers/Web/Event/Event_Controller.php`, `app/Models/Event/Event.php`, `app/Models/Event/EventOccurrence.php`, dan direktori modul v2.4. Gunakan widget Event yang sudah ada sebagai contoh pola modul dan UI serta periksa kontrak EventRegistrationService sebelum menghubungkan CTA.

**Lulus jika** data daftar/detail dan jadwal sesuai role serta time zone, pilihan editor tersimpan, URL canonical bekerja, dan CTA mengikuti status aktual. Jalankan `EventRoutesTest`, `EventHttpFlowTest`, `EventRegistrationServiceTest`, dan tes render/data widget.

## Verifikasi, rilis, dan pemulihan per goal

| Risiko utama | Bukti sebelum goal ditutup | Pemulihan yang disiapkan |
| --- | --- | --- |
| Header atau menu berubah tanpa sengaja | Save/reload dan snapshot konfigurasi, perbandingan Firefox antara preview dan frontend, akses keyboard dan mobile | Entry lama tetap tersedia selama transisi dan snapshot konfigurasi header/dropdown bisa dipulihkan |
| Footer atau aset Page Builder memengaruhi tema | Pemeriksaan slot layout, console, aset yang terpasang sekali, tampilan pada tema dan device yang diperiksa | Matikan footer atau kembalikan binding body per route |
| Publish salah halaman atau URL berubah | Uji mapping, rename, publish/unpublish, 404, canonical, metadata dan akses langsung dari menu | Kembalikan route ke renderer lama dan pulihkan binding terakhir |
| Data terproteksi terbaca melalui widget | Tes guest/admin, draft/future/private, payload, cache dan akses detail | Lepas widget dari template dan pulihkan template sebelumnya |
| Jadwal/CTA Event keliru | Fixture waktu tetap, occurrence berulang, pembatalan, dan status akun/registrasi | Pulihkan template Event dan pakai alur route yang telah tersedia |

Sebelum mengubah file atau data pada tiap goal, simpan backup yang diberi timestamp di project-artifacts. Simpan hasil uji, konfigurasi fixture yang disanitasi, dan bukti browser di folder kerja goal tersebut. Untuk uji Save pada lingkungan lokal, catat pengaturan awal dan pulihkan setelah skenario selesai. Perbarui Graphify secara incremental setelah pekerjaan selesai dan ada perintah manual dari pengguna.

## Referensi untuk tahap Page Builder

Demo resmi Flexbox menjadi referensi alur panel, kontrol responsif dan interaksi saat pengerjaan dimulai. Pembacaan web pada tahap rencana menampilkan status sesi expired, sehingga perilaku panel yang membutuhkan session menjadi bagian pemeriksaan sebelum implementasi. Dokumentasi Elementor tentang Theme Locations dan Loop Grid mendukung rancangan pemisahan body/arsip/detail dan penggunaan data dinamis yang dipetakan ke widget. Bentuk panel akan mengikuti UI Phoenix yang disetujui. [Demo Elementor Flexbox](https://playground.elementor.com/demo/flexbox/) · [Theme Locations](https://developers.elementor.com/docs/themes/) · [Loop Grid](https://elementor.com/help/loop-grid/)

Catatan riwayat kerja Header Navigation di drive C dipakai sebagai baseline karena drive E tidak terpasang pada sesi ini. Audit sebelumnya atas Page Builder v2.4 memberi konteks mengenai kebutuhan koleksi dinamis dan template arsip/detail. Source aktif, hasil Git, dan pemeriksaan HTTP lokal dipakai untuk kondisi saat ini. Graphify dibaca melalui query lokal. Bukti runtime di dokumen ini mencakup akses HTTP dan markup, sedangkan daftar tes browser dan Save adalah rencana penerimaan per goal.
