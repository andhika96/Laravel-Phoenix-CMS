# Implementasi Branding Frontend

Desain yang disetujui ada di project-artifacts/branding-frontend-intrinsic-width-preview-20261203_135327. Form Site Config menerima perubahan umum dan Branding Frontend melalui satu tombol simpan. Tombol Batal membaca ulang pengaturan tersimpan. Logo memakai 100% dari lebar aslinya sebagai default per perangkat dan mengecil proporsional saat ruang header terbatas.

- Gunakan POST yang sudah melayani form Site Config. Gabungkan validasi dan penyimpanan pada transaksi yang sama. Uji bahwa unggahan yang gagal tidak meninggalkan file baru atau menghapus aset yang masih dipakai.
- Pakai perangkat Desktop, Tablet, dan Mobile yang sudah ada. Pindahkan ukuran dan satuan ke baris kontrol preview. Gunakan lebar intrinsik gambar di komponen header bersama, termasuk setelah Live Preview merender ulang header.
- Jalankan PHP tests yang terkait dan Chrome pada instance Laravel dengan SQLite dan storage khusus pengujian. Bandingkan file, lebar, dan tinggi pada header preview dan /home untuk ketiga breakpoint.
