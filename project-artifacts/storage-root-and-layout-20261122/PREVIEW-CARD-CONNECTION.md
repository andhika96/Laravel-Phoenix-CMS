# Preview kartu profil dengan area koneksi

Kartu menempatkan identitas dan switch di atas, path sejajar dengan Lihat profil, serta hasil tes, waktu, dan Test Connection dalam satu area. Layout halaman, tab, filter, dan pencarian memakai preview yang sudah disetujui.

[Close-up](images/profile-cards-koneksi-closeup.png) · [Desktop](images/profile-cards-koneksi-desktop.png) · [Mobile](images/profile-cards-koneksi-mobile.png)

Chrome menguji viewport 320, 390, 1024, dan 1600 px. Kartu memakai profil contoh dari sandbox. Pemeriksaan mencakup pengelompokan kontrol, overflow, target switch 44 px, perpindahan tab, filter, pencarian, tampilan detail profil, dan pembatalan aktivasi. Request yang menulis konfigurasi diblokir. [Hasil QA](qc/profile-cards-koneksi-preview.json)

Blade Storage Settings dibaca setelah `graphify explain awesome_admin_storage.blade.php` menunjukkan relasi sumber `EXTRACTED` ke Vue, breadcrumb, dan modal. Catatan memori Phoenix dipakai untuk menjaga alur preview. Skrip dan CSS preview dicadangkan dengan penanda `connection_card_preview`. Perubahan pekerjaan ini berada di project-artifacts. Source UI CMS serta graph masih sesuai hash sebelum preview.
