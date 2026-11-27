# Goal 1 — Audit Manage Dropdown dan preview tab Menu

27 November 2026 · Laravel 13 Phoenix

## Cara mencoba

Buka [index.html](index.html) di Firefox dengan Ctrl+O. Preview langsung membuka tab **Menu**. Mulai dari **About Us**, lalu ganti **Dropdown Type** dari Bootstrap 5 ke Mega Menu. Coba **Container**, **Full**, dan **Custom** di Placement & Size. Ubah layout Mega, lalu pindah ke parent lain dan kembali untuk melihat draft tiap menu.

Gunakan About Us atau Manage Articles untuk mencoba submenu. **File Manager** menunjukkan keadaan tanpa submenu. Nama parent mengikuti menu yang terlihat di instalasi lokal. Beberapa submenu dan deskripsi adalah data contoh agar perubahan grid, batas item, dan Featured dapat dicoba tanpa menambah konten CMS.

**Save changes** menyimpan semua perubahan untuk tab browser saat ini. Ubah lagi, klik **Cancel** dan pilih **Leave without saving** untuk kembali ke penyimpanan terakhir. Muat ulang file untuk kembali ke data contoh awal.

### Revisi kontrol input tab Menu

Ketujuh kolom angka memakai stepper Header Navigation dengan tombol minus dan plus, angka rata tengah, serta fokus bawaan editor. Margin to menu, Arrow size, Menu width, dan Dropdown width memiliki pemilih satuan `px`, `em`, `rem`, dan `pt` di kanan. Saat satuan diganti, angka dikonversi agar ukuran tampilan tetap sama. Nilai `em` mengikuti ukuran teks menu di kanvas dan `rem` mengikuti ukuran teks dasar dokumen preview. Ubah angka setelah memilih satuan untuk mengubah ukuran di kanvas. Pilihan satuan disimpan per parent untuk tab preview. Label, pilihan dropdown, dan switch memakai gaya form editor yang sama. Columns dan Max items menumpuk di layar sempit.

## Inventaris kontrol modal aktif

| Bagian | Kontrol | Kondisi dan batasan |
| --- | --- | --- |
| Dropdown Type | None, Bootstrap 5, Mega Menu | None menyembunyikan pengaturan dropdown. |
| Appearance & Indicator | Show arrow pointer | Bootstrap dan Mega. Pointer berada pada panel dropdown, terpisah dari ikon di samping label parent. |
| Appearance & Indicator | Margin to menu, Arrow size | Bootstrap dan Mega. Batas 0–80 px dan 0–32 px. |
| Appearance & Indicator | Dropdown Icon Type | Default, Upload File, Custom Input. |
| Appearance & Indicator | Dropdown Icon, View image | Pemilih PNG/JPEG saat Upload File, batas 3.000 KB. View image muncul saat ada gambar. |
| Appearance & Indicator | Dropdown Icon Custom | Muncul saat Custom Input. Renderer memakai elemen <i> dengan kelas yang lolos normalisasi. |
| Placement & Size | Menu width | Bootstrap, 160–520 px. |
| Placement & Size | Width mode | Mega. Container, Full, Custom. |
| Placement & Size | Dropdown width | Mega Custom, 240–1.440 px. |
| Placement & Size | Dropdown align | Bootstrap dan Mega Custom. Left, Center, Right. |
| Mega Menu Layout | Columns, Cards, Featured, Category Grid | Mega saja. |
| Mega Menu Layout | Columns, Max items | Mega, masing-masing 1–6 dan 1–24. |
| Mega Menu Layout | Image position, Title position, Description position | Mega. Masing-masing Left, Center, Right. |
| Mega Menu Layout | Featured item | Featured saja. Indeks 0–23. Indeks 0 memilih submenu pertama. |
| Mega Menu Layout | Show images, Show description | Mega. Masing-masing mengontrol tampilan media dan deskripsi. |
| Aksi | Close, Cancel, Save Dropdown | Diusulkan bergabung dengan Save changes dan Cancel milik editor header. Header di kanvas dapat membuka dan menutup dropdown dengan klik atau keyboard. |

## Hasil baca source dan keputusan prototipe

- **Lebar dan posisi.** Modal memakai panggung contoh tetap dan memetakan Container serta Full ke lebar yang sama. Frontend mengukur lebar container atau viewport. Pada desktop, Mega Container/Full juga menambahkan jarak dari JavaScript dan CSS. Di prototipe, pilihan lebar memakai kanvas responsif dan jarak Mega viewport dihitung satu kali.
- **Pointer dan trigger.** None atau parent tanpa submenu dirender sebagai tautan biasa di frontend. Prototipe mengikuti perilaku ini. Pointer panel dan ikon pada trigger merupakan dua kontrol yang terpisah.
- **Ikon.** File baru di modal lama baru tampak setelah simpan. Prototipe menampilkan file PNG/JPEG langsung setelah dipilih. Custom Input mengikuti bentuk tag ikon yang diterima frontend dan tidak mengeksekusi HTML. Perubahan ikon di tab preview bersifat lokal.
- **Layout dan batas.** Category Grid di frontend mempunyai label kategori. Featured memakai indeks berbasis nol dan membatasi pilihan ke submenu yang tersedia. Featured juga muncul pada grid seperti renderer saat ini. Max items yang disetel untuk Mega ikut diterapkan pada Bootstrap dalam renderer aktif. Perilaku itu dicatat untuk keputusan saat implementasi.
- **Desktop dan mobile.** Di lebar collapse header, dropdown memakai lebar yang tersedia dan grid satu kolom. Pengaturan lebar/alignment desktop tetap tersimpan saat beralih perangkat. Pada renderer aktif, posisi gambar Right di Cards dan Category Grid tertahan oleh aturan flex kolom. Detail ini perlu diputuskan saat menyamakan hasil implementasi.

## Hasil pengujian prototipe

- Firefox **161.0** membuka file langsung dari disk. **17 dari 17 skenario lulus** dengan **0 error JavaScript**. Skenario mencakup jenis dropdown, empat layout Mega, pointer, jarak, lebar, batas dan posisi konten, ikon kustom dan file PNG, pemisahan draft antar-parent, parent tanpa submenu, Escape, serta Save dan Cancel lokal. Pengujian form mencakup ketujuh stepper, batas nilai, panel selebar 430 px, klik dan keyboard pada pemilih satuan, serta konversi dan perubahan langsung di empat kontrol ukuran. [Hasil Firefox](qa/firefox-results.json)
- Desktop **1.440 px**, tablet **820 px**, dan mobile **430 px** diuji. Saat dropdown terbuka, perpindahan perangkat mempertahankan panel yang terlihat. Pada tablet dan mobile, posisi dropdown memakai lebar navigasi yang tersedia agar panel tidak terpotong. [Bootstrap di desktop](qa/firefox-bootstrap-desktop.png) · [Featured di desktop](qa/firefox-mega-featured-desktop.png) · [Featured di mobile](qa/firefox-mega-mobile.png)
- Pengujian pendamping di Chromium memeriksa tab Layout, Appearance dan Behavior, perpindahan Fixed/Sticky, pilihan First section, penampilan hero hutan dan Journal, serta ketiadaan permintaan eksternal. Foto menggunakan salinan 2.048 px dari aset hero aktif untuk menjaga render background saat dibuka dari disk. [Hasil Chromium](qa/base-interactions.json)

## Sumber dan batas verifikasi

- Modal, state, transport, dan aturan. [Blade modal](../../resources/views/awesome_admin/menu/frontend/awesome_admin_parent_menu_fe.blade.php) · [Vue parent menu](../../public/assets/js/vue3/manage_menu/fe/vueV3-manage-frontend-parent-menu-2026.js) · [Normalizer](../../app/Support/FrontendMenuDropdownConfigNormalizer.php)
- Tampilan editor dan frontend. [Blade Header Navigation](../../resources/views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php) · [Kanvas Live Preview](../../resources/views/awesome_admin/header_navigation/header_navigation_preview.blade.php) · [Renderer menu](../../resources/views/themes/partials/frontend_menu_dropdown.blade.php)
- Graphify dipakai untuk menelusuri FrontendMenuDropdownConfigNormalizer, FrontendMenuBuilder dan previewHeader. Inventaris dan temuan modal diverifikasi melalui source. Riwayat desain diambil dari catatan Phoenix di drive C.
- Referensi pengelompokan kontrol di sidebar. Skala, warna, dan struktur editor mengikuti Phoenix. [Countly Query builder](https://dribbble.com/shots/27026638-Query-builder-Countly-UI) · [Column configuration panel](https://dribbble.com/shots/24661291-Column-configuration-panel)

Approval prototipe menjadi batas sebelum perubahan aplikasi Laravel.

