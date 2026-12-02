# Spinner dan Notice CMS untuk 2FA

2 Desember 2026 · Laravel 13 Phoenix di Laragon lokal.

## Panel Account

- Tombol yang men-submit form memakai indikator `spinner-border spinner-border-sm` yang dipakai form login CMS. Tombol submit dinonaktifkan selama respons ditunggu.
- Notice hijau tampil saat kata sandi terkonfirmasi, 2FA aktif, recovery code diperbarui, dan 2FA dimatikan. Notice merah tampil jika kata sandi atau kode salah dan saat pengiriman terputus. Validasi per input tetap tersedia dan pengguna dapat mencoba lagi setelah gagal.
- QA menahan respons HTTP dan memeriksa bahwa animasi Bootstrap terlihat ketika tombol masih terkunci. Aktivasi diuji dengan TOTP independen dari QR yang dirender Laravel.

## Halaman verifikasi login

- Submit lewat klik atau Enter memakai spinner yang sama. Kode yang ditolak memunculkan Notice merah dan pesan yang terhubung ke input. Gangguan jaringan menampilkan Notice merah dan tombol kembali aktif. Tantangan yang dibatalkan menampilkan Notice merah sebelum kembali ke halaman login.
- Notice hijau mengonfirmasi bahwa faktor kedua telah terverifikasi. Setelah jeda sekitar 1,2 detik pengguna diteruskan ke Dashboard jika kuota tersedia, atau ke Device Limit jika kuota penuh. Pada alur penuh, browser baru masih berstatus tamu sampai pemilihan perangkat selesai. Hanya sesi yang dipilih berakhir.

## Backup dan source

Enam file dicadangkan dan SHA-256 diperiksa sebelum perubahan dan sesudah pengujian. [Manifest backup](backups/20261202_143841_two_factor_feedback/manifest.json).

- [Account controller](<D:/Laragon/www/laravel-13-phoenix/app/Http/Controllers/Web/Account/Account_Controller.php:94>) dan [auth controller](<D:/Laragon/www/laravel-13-phoenix/app/Http/Controllers/Web/Auth/Auth_Controller.php:196>).
- [Shell Account](<D:/Laragon/www/laravel-13-phoenix/resources/views/account/account.blade.php:158>), [panel 2FA](<D:/Laragon/www/laravel-13-phoenix/resources/views/account/two-factor.blade.php:14>), dan [halaman verifikasi](<D:/Laragon/www/laravel-13-phoenix/resources/views/auth/two-factor.blade.php:40>).
- [Skrip submit bersama](<D:/Laragon/www/laravel-13-phoenix/public/assets/js/account/two-factor.js:2>). Referensi source aktif mencakup komponen `notice-toast`, tombol login dari Vue auth, dan pemakaian Notice pada Device Limit.
- Memori Phoenix di drive C dipakai untuk pola Notice dan pembaruan Graphify manual. `graphify query` memetakan `notice-toast.blade.php`, `device-limit.blade.php`, dan `Auth_Controller`. Graphify dipakai untuk penelusuran statis dan pembaruannya menunggu perintah manual.

## Bukti

- Chrome 158 dan Firefox 159 masing-masing lulus enam kelompok skenario dengan nol error JavaScript tak tertangani. Kedua fixture akun, setting 2FA, sesi, dan token pengujian dibersihkan. [Chrome](qa/chromium/results.json) · [Firefox](qa/firefox/results.json).
- Tes browser awal gagal tepat saat mencari spinner yang belum tersedia. [Log sebelum perubahan](qa/baseline-chromium.log).
- PHPUnit lulus 3 tes 2FA dengan 33 assertion serta 6 tes Device Limit dengan 125 assertion. Tes HTTP PHPUnit memakai konfigurasi proses terisolasi supaya cache Laragon tidak memengaruhi mode testing. [2FA](qa/phpunit-2fa.xml) · [Device Limit](qa/phpunit-device-limit.xml).
- Pemeriksaan sintaks PHP dan JavaScript, kompilasi tiga Blade, serta pemeriksaan whitespace lulus. Cakupan pengujian runtime adalah Laragon melalui Chrome dan Firefox, termasuk viewport ponsel yang disimulasikan.
