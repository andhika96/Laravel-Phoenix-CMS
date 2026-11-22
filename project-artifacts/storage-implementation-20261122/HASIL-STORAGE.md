# Storage Settings Phoenix

22 November 2026. Halaman tersedia di Awesome Admin → Storage Settings pada host Laragon Phoenix. DB MySQL lokal menjalankan migrasi khusus konfigurasi storage. Profil awal aktif adalah Local Laravel. Vhost Nginx Phoenix memproses URL media yang dikelola aplikasi sebelum symlink public/storage.

## Perilaku

| Operasi | Hasil |
| --- | --- |
| Baca gambar, ikon, logo, atau file | Laravel memeriksa profil aktif dahulu. Jika objek belum ada di sana, Laravel memeriksa profil yang aktif tepat sebelumnya. URL lama tetap dipakai. Objek S3 diteruskan ke URL akses sementara. |
| Switch A → B → C | C aktif dan B fallback. File yang hanya ada di A berada di luar dua lokasi yang diperiksa. Tidak ada pemindahan massal otomatis. |
| Ganti aset tersimpan | Cek objek lama di profil sebelumnya, lalu profil aktif. Salinan yang ditemukan dicadangkan sementara dan dihapus dalam urutan tersebut. Pengganti ditulis ke profil aktif. Kegagalan tulis atau rollback DB memulihkan objek lama dalam skenario yang diuji. |
| Edit profil aktif | Konfigurasi yang berjalan tetap berlaku sampai revisi tersimpan yang baru lulus Test Connection dan diaktifkan. Mengganti nama atau kredensial pada lokasi fisik yang sama mempertahankan fallback. |
| File Manager v1/v2 | Profil CMS menjadi pilihan awal setelah switch. Tautan privat dan sesi chunk tetap merujuk koneksi asal yang dicatat. |
| CKFinder dan Page Builder | Connector memakai profil CMS dengan ACL dan direktori kerja lokalnya. Rendition memakai sumber dari profil yang terpilih. |

Kunci S3 bersifat opsional jika kredensial server tersedia. Kunci yang dimasukkan dienkripsi dan form baca tidak memuatnya. Endpoint berasal dari konfigurasi server. Test Connection menulis, membaca, dan menghapus objek uji pada prefix terisolasi.

## Pemeriksaan runtime

- [PHPUnit](qc/final-phpunit.txt) mencatat 111 tes dan 1.511 assertion lulus. Mencakup API v1, pengujian storage dengan emulator S3, File Manager, Article, Event, CKFinder, dan rendition. Simulasi gagal tulis memastikan kedua salinan lama pulih. Upload chunk tetap selesai di profil tempat upload dimulai.
- [Site Logo](qc/isolated-site-logo.txt) mencatat 4 tes dan 45 assertion lulus menggunakan SQLite QA. [Tes JavaScript thumbnail Event](qc/node-tests.txt) juga lulus.
- [Browser setelah perbaikan](qc/browser-proof-breadcrumbs.txt) menguji tambah, edit, Test Connection lulus/gagal, aktivasi, pencarian, dan toast bersama. Halaman memakai Vue 3 dan Axios serta mempertahankan posisi scroll tanpa navigasi dokumen. Font kontrol desktop 13 px mengikuti Site Settings pada Aurora. Tombol mobile setinggi minimal 44 px. Tidak ada overflow horizontal atau error JavaScript pada alur tersebut.
- Connector CKFinder diuji lewat HTTP aktual terhadap emulator S3 untuk [upload](qc/ckfinder-upload.json), unduh dengan checksum identik, dan [hapus](qc/ckfinder-delete.json). [Request tanpa sesi](qc/ckfinder-init-anon.json) ditolak.
- [Nginx Laragon](qc/live-proof.json) menyajikan file thumbnail lama dengan hash yang sama melalui Laravel. Route admin mengalihkan tamu ke login. Akses langsung File Manager privat menghasilkan 404. [Migrasi lokal](qc/local-migration-output.txt) dan [cache 428 route](qc/route-cache-match.txt) berhasil.

## Pemeriksaan statis dan jejak perubahan

- Inti profil dan resolver berada di [StorageProfiles.php](../../app/Services/CmsStorage/StorageProfiles.php), [MediaAdapter.php](../../app/Services/CmsStorage/MediaAdapter.php), dan [CmsMediaController.php](../../app/Http/Controllers/Web/CmsMediaController.php). Halaman mewarisi layout CMS tema aktif melalui [Blade Storage Settings](../../resources/views/awesome_admin/awesome_admin_storage.blade.php).
- Halaman aktif menggunakan [breadcrumb Awesome Admin](../../routes/breadcrumbs.php), [komponen toast bersama](../../resources/views/components/notice-toast.blade.php), dan [Vue Storage Settings](../../public/assets/js/vue3/manage_storage/vueV3-manage-storage-2026.js), mengikuti pola halaman CMS. Tiga opsi revamp tersedia di [preview terisolasi](../storage-ui-revamp-preview-20261122/index.html).
- File yang dibaca pada jalur aktif meliputi konfigurasi disk, route_assets.php, controller Article, Event, Cover Image, Account, Site Config dan Menu, AuthThemeImages, service dan controller File Manager V2, CKFinder backend factory dan connector, serta tiga ImageRenditionResolver. [Manifest backup](qc/backup-manifest.json) memuat 21 source awal yang disalin dan diverifikasi dengan SHA-256. [Backup vhost](qc/nginx-local-backup.json) terpisah. [PHP lint](qc/php-lint.txt) lulus.
- Graphify digunakan untuk query jalur FileManagerV2Storage, filesystems.php, controller media, dan CKFinder. Source aktual mengonfirmasi jalur terkait. Snapshot graph tanggal 17 November 2026 dipakai sebagai peta awal dan belum diperbarui sesuai instruksi pembaruan manual. Hash SHA-256 sama dengan sebelumnya.
- Drive E tidak tersedia saat penelusuran. Riwayat Phoenix dari memori drive C dipakai untuk konteks ACL CKFinder, layout, dan tipografi. Kondisi terkini diperiksa pada source dan runtime.

## Batas pemeriksaan

- S3 diuji pada emulator loopback dengan bucket dan kredensial uji. AWS produksi, setiap penyedia S3-compatible, beban trafik, serta penghentian paksa proses di tengah penggantian belum diuji.
- [Tes lama Theme Manager](qc/known-theme-test.txt) membaca pengaturan tema lokal dan mengharapkan Prism. Tema aktif saat ini Aurora.
- Instance Nginx lain memerlukan [blok konfigurasi Nginx](../../docs/deployment/nginx-cms-media.conf) di vhost terkait. Apache memakai .htaccess di folder public.
