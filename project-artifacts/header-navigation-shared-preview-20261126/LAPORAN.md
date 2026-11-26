# Header Navigation dan audit editor

26 November 2026, Laravel 13 Phoenix, runtime Laragon lokal.

## Preview dan halaman publik

Editor memuat halaman `/home` di dalam iframe. Perubahan draft mengirim konfigurasi ke endpoint preview yang memakai validasi, normalizer, dan Blade header yang sama dengan alur publik. Editor memperbarui markup, CSS variables, dan state scroll header di dalam iframe. Permintaan terbaru mengambil alih ketika pengaturan berubah berturut-turut. Save changes tetap merupakan tindakan yang menyimpan konfigurasi.

Mode Desktop, Tablet, dan Mobile menggunakan viewport masing-masing 1440, 820, dan 430 px. Preview options menyediakan Page top, After scroll, Reset, dan simulasi top bar. Simulasi tersedia saat diperlukan untuk membandingkan posisi Sticky dan Fixed. Kondisi awal menggunakan halaman publik sesuai konfigurasi tersimpan.

## Source yang diubah

| File | Perubahan |
| --- | --- |
| `routes/web/route_awesome_admin.php` | Route POST yang dilindungi sesi dan akses admin untuk render draft. |
| `app/Http/Controllers/Web/Awesome_Admin/Awesome_Admin_Header_Navigation_Controller.php` | Render pengaturan draft melalui Blade publik dengan konteks URL /home. |
| `resources/views/themes/partials/frontend_menu_dropdown.blade.php` | Menerima draft untuk preview dan menggunakan runtime header yang sama. |
| `public/assets/js/frontend-header-navigation.js` | File baru berisi runtime scroll, dropdown, dan spacer yang dipakai header publik dan preview. |
| `resources/views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php` | Menggunakan iframe /home dan satu area live preview. |
| `public/assets/js/awesome-admin-header-navigation.js` | Mengambil state editor untuk render draft dan mengirim perubahan ke preview. |
| `public/assets/js/awesome-admin-header-navigation-fullscreen.js` | Menyesuaikan viewport dan memperbarui header iframe, termasuk kontrol kondisi scroll. |
| `public/assets/css/header-navigation/awesome-admin-header-navigation.css` | Membersihkan aturan preview header yang sudah digantikan CSS frontend. |
| `public/assets/css/header-navigation/awesome-admin-header-navigation-fullscreen.css` | Menyesuaikan area iframe dan kontrol simulasi. |
| `tests/Feature/HeaderNavigationSettingsTest.php` | Menyesuaikan pengujian kontrak iframe, route draft, dan renderer bersama. |

Salinan awal sembilan file existing dibuat dan diperiksa dengan hash. [Backup sebelum edit](source-backup-20261126_100921)

Source terkait yang dibaca meliputi `FrontendHeaderNavigationConfigNormalizer.php`, `HeaderNavigationRequest.php`, `FrontendMenuBuilder.php`, `frontend-menu-dropdown.css`, `Homepage_Controller.php`, `homepage.blade.php`, dan layout frontend yang memanggil partial bersama. Untuk audit modal, source yang dibaca mencakup `Awesome_Admin_Menu_FE_Controller.php`, `awesome_admin_parent_menu_fe.blade.php`, dan `vueV3-manage-frontend-parent-menu-2026.js`. Route `/pages/{uri}` dan `PageBuilderElementorPublishedPageController.php` diperiksa sebagai konteks roadmap.

## Verifikasi

- Regresi terfokus lulus pada **42 tes dan 328 assertions** untuk konfigurasi header, menu builder, dan dropdown. Dua pengujian lama yang memerlukan database berisi skema aplikasi dikecualikan dari eksekusi SQLite in-memory. [Hasil PHPUnit](phpunit-regression.txt)
- Chromium membuka editor dengan sesi admin dan menerima **17 respons HTTP 200** untuk draft. Pengujian mencakup layout, ukuran, margin responsif, posisi Fixed dan Sticky, Sticky Offset, Margin After Scroll, simulasi top bar, warna Normal dan Hover, shadow, transparansi, serta aktivasi. Dropdown yang sedang terbuka bertahan ketika warna draft berubah. Save diuji dengan intercept request, dan konfigurasi publik tetap sama selama pengujian. [Hasil browser](live-preview.json)
- Screenshot header pada viewport yang setara identik pada lebar 1440 px. Pada 820 px ada selisih 24 piksel dan pada 430 px ada selisih 3 piksel di tepi tombol hamburger. Perbedaan maksimum pada satu kanal warna sebesar 1 dari 255. Struktur header, kelas, link, ukuran, dan stylesheet sama pada tiga ukuran yang diperiksa. [Hasil pembanding piksel](pixel-audit.json)
- Saat mulai di atas halaman, konfigurasi tersimpan memakai latar transparan dan warna teks putih di atas area putih. Hal itu terlihat pada halaman publik dan preview. Uji draft tambahan memakai warna yang kontras untuk memastikan perubahan tampil secara visual sebelum Save. [Warna hasil inspeksi browser](ui-audit.json) · [Header sesudah perubahan draft](audit-renderer-visible-draft.png)
- Sintaks PHP dan JavaScript serta `git diff --check` lulus. Pengujian browser dengan Firefox dan penyimpanan ke database aplikasi berada di luar hasil verifikasi sesi ini.

## Temuan UI dan referensi

- `Preview options` menggunakan karakter `⌄` dari pseudo-element CSS. Accordion memakai Font Awesome `fa-angle-down` dan select menggunakan indikatornya sendiri. Area klik toolbar sekitar 30 px tinggi pada pengujian desktop. Enter, Tab, dan Escape pada popover bekerja, termasuk pengembalian fokus ke pemicu. [Tampilan editor saat ini](audit-editor-actual-options.png)
- Modal **Manage Dropdown Menu** dalam tipe **None** tetap menampilkan caret contoh pada Manage Articles, meskipun area di bawahnya menyatakan dropdown dinonaktifkan. Produk dan kontak di sekelilingnya adalah item contoh di markup modal. [Tampilan modal saat ini](audit-dropdown-modal-actual.png)
- Arah yang diajukan memakai chevron yang konsisten pada pemicu toolbar dan accordion, fokus dan status terbuka yang jelas, toolbar perangkat yang mudah dibedakan dari opsi scroll, serta jarak dan hierarki label yang konsisten pada panel Layout, Appearance, dan Behavior.
- Siteliyo memberi referensi untuk panel kontrol yang mudah dipindai. Pixably memberi referensi untuk pemisahan viewport responsif dan pengaturan visual. [Siteliyo di Dribbble](https://dribbble.com/shots/25944493-Siteliyo-No-Code-Website-Editor-UI-Sidebar-Design) · [Pixably di Dribbble](https://dribbble.com/shots/25897602-Pixably-Website-Builder-Dashboard)

Preview desain HTML menunggu persetujuan arah. Cakupannya adalah kontrol dan alur aktual yang sudah tersedia di Manage Header Navigation. Semua goal roadmap menunggu instruksi pengguna.

## Memori dan Graphify

- Memori Header Navigation yang dibaca mencakup handoff 10 Juli 2026, revamp 15 Oktober 2026, dan refined polish 16 Oktober 2026. Handoff dropdown 10 Juli 2026 dan Event Media Grid 30 Agustus 2026 memberi konteks untuk kondisi yang sudah pernah dikerjakan.
- Graphify digunakan untuk penelusuran `renderHeader`, `updateAll`, `updatePreviewScale`, `loadPreviewMenus`, `FrontendHeaderNavigationConfigNormalizer`, `FrontendMenuBuilder`, dan `previewData`. Jalur EXTRACTED dari `updateAll()` ke `renderHeader()` menunjukkan renderer preview lama sebelum perubahan. Hubungan tersebut diperiksa terhadap source aktif. Query berikutnya mencatat peta modal dropdown, homepage, dan Page Builder.
- Graphify menunggu perintah pembaruan manual. Pekerjaan berada di working tree lokal.
