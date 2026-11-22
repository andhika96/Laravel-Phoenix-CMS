# Preview Storage Settings Phoenix

22 November 2026. Preview memakai layout Aurora, breadcrumbs Storage Settings, typography Site Config, Vue 3, dan Bootstrap dari CMS. Enam profil contoh mengisi tiga kolom desktop, dua kolom pada lebar menengah, dan satu kolom mobile.

## Revisi kartu

Ikon, nama, jenis storage, dan peran ada di baris atas. Lokasi berada dalam bidang tersendiri. Hasil tes dan waktunya berbagi satu baris. Tombol Test Connection selalu di kiri dan Lihat profil di kanan. Profil aktif memakai garis tepi sesuai warna tema. Tab bergaris, filter jenis storage, dan kisi kartu mengikuti arah pada [referensi pengguna](https://dribbble.com/shots/16506804-Integrations-settings-page-Untitled-UI).

- [Kartu desktop](images/storage-profiles-desktop.png) dan [kartu mobile](images/storage-profiles-mobile.png)
- [Konfigurasi aktif desktop](images/storage-active-desktop.png) dan [konfigurasi aktif mobile](images/storage-active-mobile.png)
- [Modal detail](images/storage-detail-modal.png), [modal tambah](images/storage-editor-modal.png), dan [Notice Test Connection](images/storage-test-notice.png)
- [Preview interaktif](http://127.0.0.1:18737/awesome_admin/storage)

## Konteks dan file

- Memori proyek pada drive E tidak tersedia. Memori lokal Codex memuat keputusan preview sebelum implementasi, penggunaan modal Phoenix bersama, dan ukuran font dari Site Config. Pola tersebut diverifikasi kembali pada source aktif dan browser.
- Graphify dibaca untuk menemukan hubungan antara halaman konfigurasi CMS, Vue 3, breadcrumb, dan Notice. Query yang dipakai berisi `Manage Themes Integrations card Vue3 breadcrumb CMS settings notice-toast Bootstrap`. Source aktif menjadi dasar penyusunan preview. Graphify tetap di hash awal dan menunggu perintah update manual.
- Source yang diperiksa meliputi `resources/views/awesome_admin/awesome_admin_storage.blade.php`, `resources/views/awesome_admin/awesome_admin_smtp.blade.php`, `resources/views/components/notice-toast.blade.php`, `resources/views/themes/arunika_aurora/components/menu.blade.php`, `routes/breadcrumbs.php`, `public/assets/css/cms/storage-settings.css`, `public/assets/css/cms/cms-bootstrap-theme.css`, `public/assets/css/shared/phoenix-shared.css`, `public/assets/js/vue3/manage_storage/vueV3-manage-storage-2026.js`, `app/Services/CmsStorage/StorageProfiles.php`, dan `config/filesystems.php`. Sidebar preview memakai data demo melalui helper dan model menu V2 yang sudah ada.
- File preview berada di folder ini. [Blade](cards.blade.php), [CSS](cards.css), [Vue](cards.js), [router](router.php), partial modal dan ringkasan profil, serta [skrip verifikasi browser](capture.cjs) hanya digunakan oleh sandbox. Database SQLite, media, sesi, dan log sandbox juga berada di folder ini.
- Backup router dan database sebelum isolasi konfigurasi tersedia di `qc`. Backup Blade, CSS, skrip, fixture, dan screenshot sebelum revisi kartu memakai sufiks `.bak_20261122_114642_recompose_cards` di folder yang sama. Status Git dan 60 hash file yang dipantau cocok dengan baseline, termasuk source Storage Settings aktif, Graphify, dan preview sebelumnya.

## Verifikasi

- **Runtime Chrome** pada 1440, 1024, dan 390 px. Kisi berisi 3, 2, dan 1 kolom. Lokasi, hasil tes, dan tindakan sejajar dalam setiap baris kartu. Tidak ada overflow horizontal atau error JavaScript. Font kontrol desktop 13 px dan kontrol mobile minimal 44 px.
- **Interaksi Vue** meliputi filter Local dan S3, pencarian, keadaan kosong, tab dengan keyboard, fokus dan Escape pada modal, serta konfirmasi hapus dan switch yang dibatalkan. Profil dengan tes gagal menonaktifkan tombol aktivasi.
- **Test Connection Local Laravel** mengirim request ke endpoint Laravel melalui Axios. Uji tulis, baca, dan hapus lulus di disk sandbox. Spinner ada di tombol dan hasil muncul lewat komponen Notice CMS. Jumlah navigasi halaman nol. [Log verifikasi browser](qc/browser-proof.json)
- **Statis** melalui `php -l router.php`, `node --check cards.js`, dan `node --check capture.cjs`. Semua lulus.
- **Batas verifikasi** adalah sandbox Aurora pada Chrome. Tes koneksi layanan S3 eksternal, simpan, hapus, dan aktivasi nyata belum diuji pada revisi tampilan ini. Konfigurasi S3 preview mengarah ke emulator lokal. Screenshot memakai akun, profil, dan menu contoh.
