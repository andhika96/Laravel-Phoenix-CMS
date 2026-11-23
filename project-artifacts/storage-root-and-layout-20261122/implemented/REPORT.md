# Implementasi Storage Settings

Desain yang disetujui sudah dipasang pada route `/awesome_admin/storage`. Breadcrumb berada di atas kartu judul. Kolom pencarian ringkas sejajar dengan Tambah profil. Tab dan dropdown berada dalam panel profil. Garis bawah terbatas pada area tab. Kartu profil menempatkan path sejajar dengan Lihat profil, lalu mengelompokkan hasil tes, waktu, dan Test Connection. Layout mobile menjaga jarak 20 px antara tab dan dropdown.

## Source dan backup

- `resources/views/awesome_admin/awesome_admin_storage.blade.php` menyusun ulang heading, tab, filter, dan isi kartu sambil memakai binding Vue, Notice, breadcrumb, dan modal CMS yang sudah ada.
- `public/assets/css/cms/storage-settings.css` menerapkan perataan dan breakpoint mobile. Pada pemeriksaan awal, tab sempat turun ke dua baris. Theme CMS juga menerapkan ukuran font mobile yang mendorong dropdown keluar dari panel di 320 px. Tab sekarang satu baris, dengan pengaturan font lokal untuk viewport sampai 375 px.
- `public/assets/js/vue3/manage_storage/vueV3-manage-storage-2026.js` menghapus computed filter lama yang tidak lagi diperlukan oleh opsi dropdown tetap. Pencarian, logika switch, dan request Test Connection memakai handler lama.
- Backup ketiga file asli diverifikasi dengan SHA-256. [Manifest backup](backup/manifest.json)
- Perubahan `StorageProfiles.php` untuk Prefix kosong berasal dari pekerjaan sebelumnya dan tetap berada di worktree. Hash membuktikan adapter, controller, route, template Notice, breadcrumb, dan graph cocok dengan baseline.

File yang dibaca mencakup Blade, stylesheet, Vue Storage Settings, route, komponen Notice, aturan ukuran font mobile CMS, dan file preview yang disetujui. Memori yang tersedia ada di drive C dan dipakai untuk alur preview dan komponen modal. Drive E tidak tersedia pada sesi ini. `graphify path` mengonfirmasi relasi view ke stylesheet dan `graphify explain` menunjukkan relasi view ke Vue, keduanya berstatus EXTRACTED. Graphify tetap menunggu pembaruan manual.

## Pengujian

| Lingkungan | Hasil |
| --- | --- |
| Laragon lokal | HTTP 200 dengan sesi admin. Desktop 1440 px, mobile 320, 361, 376, dan 390 px. Semua ukuran lulus. Dua tab berada pada satu baris dengan filter rata kanan. Jarak mobile 20 px. Pencarian, filter, navigasi keyboard, modal tambah, dan detail profil lulus. Pemeriksaan browser tidak menulis konfigurasi storage Laragon. |
| Sandbox Laravel | Enam profil contoh pada 320, 390, 1024, dan 1600 px mode terang, serta 390 dan 1440 px mode gelap. Perataan kartu, pencarian, filter, modal dan pembatalan aktivasi lulus. |
| Test Connection | Request ke route lokal sandbox mendapatkan HTTP 200 dan Notice CMS menampilkan Tulis lulus, Baca lulus, dan Hapus lulus. Browser mencatat nol navigasi halaman. |
| PHPUnit | 9 tes dengan 108 assertion lulus untuk root S3, path dan fallback, dan regresi storage. S3 memakai emulator lokal. Provider eksternal dan deployment belum diverifikasi. |
| Statis | Node syntax check, PHP lint, SHA-256 backup, serta `git diff --check` lulus. |

[Log Laragon](qc/laragon-final.txt) · [Log sandbox](qc/browser-final.txt) · [PHPUnit](qc/phpunit.txt) · [Desktop dengan enam profil](images/sandbox-light-1600.png) · [Mobile Laragon](images/laragon-light-390.png) · [Notice](images/sandbox-notice.png)
