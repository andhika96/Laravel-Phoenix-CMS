# Revisi Preview Storage Settings

22 November 2026. Revisi mencakup A · Panel Koneksi dan C · Tab Konfigurasi. Opsi B tetap menggunakan [tampilan kartu sebelumnya](../storage-ui-revamp-preview-20261122/images/cards-desktop.png).

## Desain

| Opsi | Perubahan | Tangkapan layar |
| --- | --- | --- |
| A · Panel Koneksi | Storage aktif dan sebelumnya berada dalam satu alur. Test Connection dan Edit masing-masing ada di dekat koneksinya. Profil lain tampil di daftar terpisah. Switch memakai modal standar Phoenix. | [Desktop](images/connections-desktop.png) · [Mobile](images/connections-mobile.png) · [Modal switch](images/connections-modal.png) |
| C · Tab Konfigurasi | Tab Konfigurasi menyusun storage aktif, fallback, dan tujuan baru per baris pengaturan. Tab Daftar profil menampilkan lokasi, peran, hasil tes, dan tindakan di kolom yang sejajar. | [Desktop](images/tabs-desktop.png) · [Mobile](images/tabs-mobile.png) · [Daftar profil](images/tabs-profiles-desktop.png) |

Pemisahan daftar dan aksi mengambil inspirasi dari [Settings - Integrations page oleh Maciej Gutkowski](https://dribbble.com/shots/20429680-Settings-Integrations-page). Tab bergaris dan fokus per tampilan mengacu pada [Integrations settings page oleh Jordan Hughes](https://dribbble.com/shots/16506804-Integrations-settings-page-Untitled-UI).

Preview mengambil layout, font, warna, breadcrumb, modal CRUD, dan toast dari Phoenix. Source rujukan meliputi [Manage SMTP](../../resources/views/awesome_admin/awesome_admin_smtp.blade.php), [Manage Appearance](../../resources/views/awesome_admin/awesome_admin_appearance.blade.php), dan [komponen toast](../../resources/views/components/notice-toast.blade.php). Tombol dan input mewarisi ukuran kontrol dari tema.

## Verifikasi

- [Bukti Chrome](qc/browser-proof.json) memuat pengujian dua layout di desktop 1440 px dan mobile 390 px, pencarian, perpindahan tab lewat keyboard, modal tambah dan ganti storage, pengembalian fokus, serta Test Connection tanpa navigasi atau perpindahan scroll. Tes gagal memblokir tombol aktivasi.
- [Galeri pembanding](index.html) memuat screenshot desktop dan mobile. Kontrol interaktif terhubung ke server loopback 18736 dengan database SQLite contoh terpisah. Uji koneksi memakai profil Local fixture dan dialog pergantian dibatalkan.
- [Daftar checksum](qc/source-checksums.json) dipakai untuk memeriksa source aktif dan preview B. Perubahan berada di folder preview ini. Graphify dipakai untuk mencari pola Manage SMTP dan komponen CMS, lalu diverifikasi dari source. Snapshot graph mengikuti pembaruan manual.
