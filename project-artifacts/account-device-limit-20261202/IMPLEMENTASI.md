# Implementasi Device Limit

- Gunakan satu batas situs dengan nilai awal 3 dan nilai khusus yang opsional pada akun. Tambahkan input global di Privacy & Security Settings dan aksi **Device Limit** di kanan **Edit** dengan modal tersendiri.
- Hitung sesi browser dan Passport melalui inventaris Signed-in Devices. Kunci baris akun selama pengecekan slot, pencabutan sesi yang dipilih, dan penerbitan sesi baru.
- Setelah kredensial web valid, simpan izin sementara yang terikat ke sesi browser selama lima menit. Pada kuota penuh tampilkan daftar dan konfirmasi. Saat batas berubah, hitung ulang jumlah sesi yang diperlukan sebelum melakukan pencabutan.
- Login API v1 memakai kuota yang sama. Respons penuh berisi daftar sesi dan jumlah yang perlu dipilih. Pengajuan pilihan membawa kredensial yang diverifikasi ulang.
- Uji lewat HTTP dengan sesi file dan database SQLite terisolasi. Uji tampilan serta masuk, penggantian sesi, dan modal pada Laragon menggunakan akun sementara.
