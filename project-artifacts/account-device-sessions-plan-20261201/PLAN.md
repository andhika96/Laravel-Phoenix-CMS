# Rencana Perangkat yang Login di Laravel 13 Phoenix

1 Desember 2026

## Hasil yang ingin dicapai

- Di halaman **Akun → Perangkat yang login**, pengguna melihat sesi web dan sesi aplikasi yang masih aktif untuk akunnya sendiri. Ponsel, tablet, komputer, laptop, dan perangkat yang tidak bisa dikenali tetap terwakili.
- Pengguna dapat mengakhiri satu sesi atau semua sesi. Aksi **Keluar dari semua perangkat** mencakup sesi yang sedang dipakai.
- Form ubah kata sandi menyediakan pilihan **Keluar dari semua perangkat setelah kata sandi diganti**. Jika pilihan dicentang, sesi hanya dicabut setelah penyimpanan kata sandi berhasil. Perangkat yang dipakai menampilkan keberhasilan, menjalankan transisi singkat, lalu menampilkan modal masuk ulang.

## Alur aktif yang menjadi acuan

- Laragon saat ini menggunakan guard `web`, penyimpanan sesi `file`, dan masa hidup sesi 120 menit. Tabel `sessions` tersedia, tetapi driver lokal tidak menggunakannya sebagai inventaris sesi.
- Login web melakukan regenerasi sesi di [Auth_Controller.php](D:/Laragon/www/laravel-13-phoenix/app/Http/Controllers/Web/Auth/Auth_Controller.php:78). Logout web saat ini mengakhiri sesi pada request yang bersangkutan. [Logout web](D:/Laragon/www/laravel-13-phoenix/app/Http/Controllers/Web/Auth/Auth_Controller.php:317)
- Login API yang dirutekan membuat token Passport. Halaman perangkat perlu mencakup token akun yang masih berlaku agar mencakup perangkat yang memakai aplikasi atau klien API. [Rute autentikasi API](D:/Laragon/www/laravel-13-phoenix/routes/api/route_v1_auth.php:6) · [Controller login API](D:/Laragon/www/laravel-13-phoenix/app/Http/Controllers/Api/v1/Auth/Auth_Controller.php:46)
- Ubah kata sandi memakai form Akun dan cabang `submitType=password`. Saat ini validator memeriksa panjang dan konfirmasi kata sandi baru. [Form](D:/Laragon/www/laravel-13-phoenix/resources/views/account/account.blade.php:110) · [Validasi](D:/Laragon/www/laravel-13-phoenix/app/Http/Requests/Account/UpdateForUserAccountRequest.php:47) · [Penyimpanan](D:/Laragon/www/laravel-13-phoenix/app/Http/Controllers/Web/Account/Account_Controller.php:59)

## Halaman Perangkat yang login

| Bagian | Perilaku |
| --- | --- |
| Identitas | Ikon perangkat, label browser atau aplikasi, OS jika tersedia, serta status **Perangkat ini** pada sesi yang membuka halaman. |
| Waktu | Waktu masuk dan aktivitas terakhir, diurutkan dari yang terbaru. Status aktif mengikuti masa hidup sesi web atau masa berlaku token. |
| Aksi per baris | **Keluar** membuka konfirmasi singkat dengan nama perangkat. Setelah berhasil, baris dihapus dari daftar. Jika barisnya perangkat ini, arahkan ke masuk ulang. |
| Aksi semua perangkat | **Keluar dari semua perangkat** meminta konfirmasi yang menyebutkan perangkat ini. Setelah cabut berhasil, tampilkan modal masuk ulang. |
| Data terbatas | Tampilkan **Perangkat tidak dikenali** jika browser tidak memberi cukup informasi. Desktop dan laptop yang sulit dibedakan tampil sebagai **Komputer**. |
| Responsif | Daftar mendatar pada layar lebar dan baris bertumpuk pada ponsel. Aksi, status aktif, dan label **Perangkat ini** tetap mudah ditemukan. |

Satu baris mewakili satu sesi browser, profil browser, atau sesi aplikasi. Beberapa tab yang berbagi sesi tampil sebagai satu baris. Dua browser di perangkat fisik yang sama dapat tampil sebagai baris terpisah. Klasifikasi perangkat membantu pengguna mengenali sesi dan hanya dipakai untuk tampilan.

## Rangkaian implementasi

### 1. Inventaris sesi yang dapat dicabut

- Buat tabel `account_sessions` dengan ID publik acak, ID akun, jenis sesi, referensi kredensial internal, metadata perangkat, waktu masuk, aktivitas terakhir, kedaluwarsa, dan status cabut. Simpan pengenal sesi web sebagai hash, dan referensikan ID internal token Passport tanpa menyimpan nilai token.
- Daftarkan sesi web setelah login berhasil dan regenerasi sesi selesai. Daftarkan sesi API saat token dikeluarkan. Audit jalur login, signup otomatis, pemulihan, dan SSO yang aktif agar setiap jalur yang menghasilkan sesi tercakup.
- Middleware pada rute terautentikasi memeriksa status cabut dan versi sesi akun, lalu memperbarui aktivitas dengan batas frekuensi. Penanganan token juga mengikuti status Passport. Jadwalkan pembersihan metadata sesi yang sudah kedaluwarsa mengikuti kebijakan retensi aplikasi.
- Pada peluncuran awal, sesi web lama terdaftar saat perangkat berikutnya mengakses aplikasi. Cabut semua melewati masa transisi ini dengan menaikkan versi sesi akun, sehingga sesi lama yang belum tercatat juga kehilangan akses. Token Passport lama diambil dari catatan token yang masih berlaku.

### 2. Aksi keluar satu atau semua perangkat

- Siapkan halaman `GET /account/devices`, aksi `DELETE /account/devices/{device}`, dan aksi `POST /account/devices/logout-all` di pengaturan akun. Pasang autentikasi, CSRF pada aksi web yang mengubah data, dan pembatasan percobaan sesuai pola aplikasi.
- Cari sesi menurut ID dan pemilik dari akun yang terautentikasi. ID milik akun lain menghasilkan respons 404. Aksi yang diulang untuk sesi yang sudah dicabut memberikan hasil konsisten.
- Cabut hanya sesi yang dipilih. Untuk Passport, cabut access token dan refresh token terkait jika tersedia. Cabut semua juga menaikkan versi sesi akun, mencabut token yang dimiliki akun, serta mengganti remember token bila dipakai.
- Akhiri sesi web saat ini dengan invalidasi sesi dan regenerasi CSRF jika sesi itu termasuk yang dicabut. Perangkat lain kehilangan akses pada request berikutnya. Pemeriksaan kepemilikan dan status sesi dilakukan di server.

### 3. Pilihan sesudah ubah kata sandi

- Di bawah kolom konfirmasi, tambahkan checkbox **Keluar dari semua perangkat setelah kata sandi berhasil diganti**. Usulan awal checkbox kosong agar keputusan eksplisit. Subteksnya menyebutkan perangkat yang sedang dipakai ikut keluar.
- Gunakan input bertipe password dan verifikasi kata sandi saat ini pada alur perubahan yang terautentikasi. Gunakan kebijakan kekuatan kata sandi dan konfirmasi yang berlaku pada alur akun.
- Jika checkbox kosong, simpan kata sandi dengan respons sukses biasa. Jika dicentang, simpan hash baru dan perubahan status sesi dalam transaksi. Jika penyimpanan gagal, sesi tetap aktif dan form menampilkan pesan error.
- Setelah commit berhasil, invalidasi sesi saat ini dan kembalikan respons sukses yang meminta masuk ulang. Cabut akses di server pada tahap ini. Usulan jeda **3 detik** dipakai browser untuk memperlihatkan keberhasilan sebelum membuka modal masuk ulang.

### 4. Modal masuk ulang mengikuti tema aktif

- Gunakan modal CMS Bootstrap yang sudah distandarkan Phoenix, dengan warna tema aktif, permukaan terang atau gelap, dan ukuran responsif. Gunakan satu ikon gembok dengan tanda centang dan satu tombol utama. [Acuan desain konfirmasi](https://dribbble.com/shots/27571247-Password-changed-successfully-Success-State-UI-Design)
- Judul **Kata sandi berhasil diganti**. Isi **Akun Anda sudah keluar dari semua perangkat. Masuk kembali dengan kata sandi baru.** Tombol utama **Masuk kembali**, menuju halaman login yang aktif.
- Selama jeda, kunci aksi yang memerlukan autentikasi dan tampilkan status keberhasilan. Saat modal muncul, pindahkan fokus ke dialog, pastikan tombol dapat dipakai lewat keyboard, dan hormati preferensi pengurangan animasi. Beri pengguna waktu membaca modal tanpa menutupnya otomatis.
- Untuk alur tanpa JavaScript, gunakan halaman konfirmasi publik selepas sesi berakhir. Aksi lanjut tetap menuju login.

## Pengujian sebelum peluncuran

- Uji minimal dua sesi browser untuk akun A, satu sesi browser akun B, serta satu token API milik akun A. Cabut satu sesi A dan pastikan sesi lainnya tetap bekerja. Cabut semua A dan pastikan akun B tetap bekerja.
- Uji bahwa perangkat aktif sebelum peluncuran bisa masuk inventaris, dan opsi keluar semua tetap mencabut sesi lama yang belum pernah muncul di daftar.
- Uji kata sandi benar dan salah, konfirmasi gagal, transaksi gagal, checkbox dipilih atau kosong, dua request bersamaan, dan pengulangan aksi cabut. Pastikan modal hanya muncul setelah respons sukses yang menyatakan sesi diakhiri.
- Uji Chrome, Firefox, Safari atau emulasinya, ponsel, tablet, komputer, token aplikasi, dan User-Agent yang kosong. Uji light mode, dark mode, warna tema, keyboard, teks panjang, dan layar 320 px.
- Verifikasi pengguna kemudian dapat masuk dengan kata sandi baru, kata sandi lama ditolak, token lama gagal dipakai, dan request dengan sesi yang dicabut tidak bisa melakukan aksi terproteksi.

## Rujukan teknis

Gunakan kontrak logout Laravel dan revokasi token Passport sebagai acuan backend. `logoutOtherDevices` mempertahankan sesi saat ini sehingga kebutuhan keluar semua tetap perlu mencakup invalidasi sesi pemanggil. [Autentikasi Laravel](https://laravel.com/framework/docs/13.x/authentication) · [Revokasi token Passport](https://laravel.com/framework/docs/13.x/passport#revoking-tokens)
