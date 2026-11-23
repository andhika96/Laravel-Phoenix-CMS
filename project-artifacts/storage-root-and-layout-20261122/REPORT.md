# Storage Settings — 22 November 2026

## Preview tampilan

Preview mengikuti susunan Manage Users. Breadcrumb berada di atas kartu. Di dalam kartu, judul dan tombol Tambah profil berada di baris pertama. Filter tipe storage dan pencarian berada di baris kedua. Tab Profil storage dan Konfigurasi aktif berada pada baris tersendiri di bawah kartu, dengan jarak 16 px dari kartu heading dan panel isi. Panel isi mempunyai heading dan pemisah sendiri. Tab Konfigurasi aktif menyembunyikan filter dan pencarian karena kontrol tersebut berlaku untuk daftar profil.

Preview menggunakan halaman Laravel dengan Vue dan data uji SQLite. Perubahan markup dan CSS dimuat oleh skrip Playwright di browser pengujian. Source tampilan sempat diubah saat membuat percobaan awal. Tiga file tersebut dikembalikan dari backup dan hash SHA-256 cocok dengan kondisi awal.

- Tampilan akhir [desktop](images/header-tabs-separate-desktop.png), [mobile](images/header-tabs-separate-mobile.png), dan [Konfigurasi aktif](images/header-tabs-separate-configuration.png).
- Chrome pada 1600, 1024, 390, dan 320 px memverifikasi tab berada di luar kartu heading, jarak antarbagian, pencarian, filter tipe, pergantian tab, dan modal CMS. Seluruh lebar lolos pemeriksaan overflow horizontal. [Bukti browser](qc/manage-users-tabs-separate-preview.json)
- Laragon dengan sesi admin mengembalikan HTTP 200 dan menyajikan layout asli. Kedua tab dan modal dapat dibuka. Pemeriksaan ini membaca profil tanpa menyimpan atau mengaktifkan konfigurasi. [Bukti smoke test](qc/laragon-after-preview-restore.json)

## Prefix kosong pada S3

Field Prefix yang sengaja dikosongkan disimpan sebagai prefix kosong. Flysystem menulis key seperti `articles/112026/date_22/cover.png` dan `avatars/112026/date_22/profile.png` langsung di root bucket. Klien lama yang menghilangkan field Prefix tetap mendapat default `phoenix`. Prefix yang diisi tetap dihormati.

PHPUnit lulus 9 tes dan 108 assertion dengan database SQLite terisolasi dan klien AWS S3 yang terhubung ke emulator Moto lokal. Pengujian melalui route Storage Settings memverifikasi upload ke root, nilai path database dan URL aset yang sama, serta fallback Local ke S3 dan prefix S3 lama ke root bucket. Pengujian regresi juga mencakup File Manager, otorisasi route, dan rollback. Pemeriksaan terhadap provider S3 eksternal masih di luar bukti ini. [Log pengujian](qc/backend-isolated-after-ui-restore.txt)

Percobaan ulang pertama memakai cache konfigurasi Laravel milik environment lokal sehingga tiga request pengujian mendapat HTTP 419. Setelah proses tes diarahkan ke path cache terisolasi, aplikasi berjalan dengan environment testing dan suite lulus. Cache konfigurasi Laragon dipertahankan.

## Pemeriksaan source dan backup

- Satu file source berubah, yaitu `app/Services/CmsStorage/StorageProfiles.php`. PHP lint dan `git diff --check` lulus.
- Source yang dibaca meliputi view Storage Settings dan modal editor, view Manage Users, stylesheet Storage Settings, Vue Storage Settings, service profil dan media, serta controller dan route CMS terkait.
- Backup awal mencakup `StorageProfiles.php`, `editor.blade.php`, `awesome_admin_storage.blade.php`, dan `storage-settings.css`. [Manifest Prefix](backup/root-prefix-manifest.json) · [Manifest layout](backup/layout-manifest.json) · [Verifikasi pemulihan](qc/preview-only-source.json)
- Konteks memori memakai catatan Phoenix tentang preview, modal CMS, dan penggunaan Graphify sebagai peta statis dari `C:/Users/aruna/.codex/memories/MEMORY.md`. Folder `E:/AI/Memories` tidak tersedia di sesi ini.
- Graphify menuntun penelusuran relasi view Storage Settings ke stylesheet dan menemukan referensi controller untuk `awesome_admin_user.blade.php` melalui `graphify explain` dengan relasi `EXTRACTED`. Isi file aktif diperiksa secara langsung. Graphify tetap pada versi sebelumnya sesuai alur pembaruan manual.
