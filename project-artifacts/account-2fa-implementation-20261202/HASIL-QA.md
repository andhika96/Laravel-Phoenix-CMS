# Hasil implementasi 2FA Laravel 13 Phoenix

2 Desember 2026 · Laragon lokal, `laravel-13-phoenix.aruna`.

## Implementasi

- Menu **Two-Factor Authentication** berada tepat di bawah **Signed-in Devices**. Pengaturan mencakup konfirmasi kata sandi, QR dan kunci manual, aktivasi setelah kode pertama valid, delapan recovery codes, regenerasi, dan penonaktifan.
- Login web memakai handler Vue 3 CMS. Navigasi dan aksi panel Account mengikuti JavaScript native Signed-in Devices. Submit menonaktifkan tombol selama request berlangsung. Aktivasi, regenerasi, dan penonaktifan memakai **Notice** sukses Phoenix. Kesalahan input tampil di dekat field.
- Jalur web dan API menunggu faktor kedua sebelum membaca kuota perangkat atau menerbitkan sesi dan token. Konfirmasi Device Limit mengecek ulang status akun dan bukti verifikasi. API memakai `202 two_factor_required` serta `409 device_limit_reached` ketika kuota penuh sesudah faktor kedua valid. Konfirmasi perangkat API menggunakan `continuation_id` sekali pakai. Klien API akun 2FA perlu mendukung kontrak ini.
- Secret dikunci dengan enkripsi Laravel dan recovery codes disimpan sebagai hash. Pemakaian TOTP dan recovery codes dicatat dalam transaksi. Percobaan login habis dalam lima menit, dibatasi per akun, challenge, dan IP, serta kehilangan validitas ketika konfigurasi atau kredensial berubah. Password grant Passport terverifikasi nonaktif di konfigurasi lokal.
- Migrasi aditif `2026_12_02_000004_create_account_two_factors_table` berstatus **Ran**, batch 42, pada database MySQL Laragon lokal. Pemasangan Composer menambahkan Google2FA 9.1.0, BaconQrCode 3.1.1, dan dasprid/enum 1.0.7. Versi paket lain cocok dengan lockfile awal. Resolver memakai salinan terisolasi untuk advisori lama. Audit lockfile awal dan akhir menunjukkan 17 ID advisori yang sama.

## Backup dan source

Manifest backup memuat 13 file yang sudah ada sebelum implementasi. SHA-256 setiap salinan diverifikasi. Direktori backup juga memuat salinan sebelum koreksi integrasi dan throttle. [Manifest backup](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/account-2fa-implementation-20261202/backups/two_factor_20261202_140840/manifest.json>).

- Controller yang diperbarui mencakup Account, login web, dan login API v1. `AccountDeviceSessions` menerapkan pemeriksaan tambahan saat membuat sesi dan token. Rute Account, web auth dan API auth diperbarui. Bootstrap mencegah input faktor kedua dan ID challenge masuk ke flashed input.
- Berkas baru mencakup model `AccountTwoFactor`, service `TwoFactorAuthentication` dan `TwoFactorLoginChallenge`, migrasi, partial Account, Blade challenge login, stylesheet dan skrip panel, serta tes fitur.
- Integrasi UI menyentuh shell Account, skrip navigasi tab, dan handler Vue login. Jalur utama tersedia melalui [panel Account](<D:/Laragon/www/laravel-13-phoenix/app/Http/Controllers/Web/Account/Account_Controller.php:161>) · [service 2FA](<D:/Laragon/www/laravel-13-phoenix/app/Services/Account/TwoFactorAuthentication.php>) · [login web](<D:/Laragon/www/laravel-13-phoenix/app/Http/Controllers/Web/Auth/Auth_Controller.php:176>) · [login API](<D:/Laragon/www/laravel-13-phoenix/app/Http/Controllers/Api/v1/Auth/Auth_Controller.php:122>).
- Acuan pekerjaan adalah [rencana yang disetujui](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/account-2fa-plan-20261202/PLAN.md>) dan preview interaktif. Riwayat Device Limit dan preferensi Graphify dibaca dari memori drive C. Query `graphify explain` pada `LoginDeviceLimit` dipakai untuk memetakan controller web, API, dan service sebelum source aktual diperiksa. Pembaruan Graphify mengikuti perintah manual pengguna.

## Pengujian aktivasi autentikator

Chrome 158 dan Firefox 159 membaca QR dari halaman Laravel, mendekodenya secara lokal, dan mencocokkan kunci manual serta parameter `otpauth` 6 digit, SHA1, dan 30 detik. Kode dihitung dengan implementasi TOTP independen. Kata sandi atau kode yang salah gagal mengaktifkan fitur. Kode yang benar mengaktifkan 2FA. Respons setup memuat `no-store`. Pemindaian langsung di aplikasi Google Authenticator pada ponsel belum dilakukan.

## Pengujian recovery code

Kedua browser menerima delapan kode dan mengunduh file yang isinya cocok. Kode yang digunakan di web ditolak ketika dicoba kembali lewat API. Regenerasi dan penonaktifan berhasil setelah autentikasi ulang. Pada SQLite terisolasi, tes memastikan penyimpanan hash, penolakan penggunaan ulang langkah TOTP, penyegaran recovery codes, batas percobaan antarchannel, dan pembatalan challenge saat password berubah.

## Pengujian Device Limit

Di kedua browser, login Vue membuka challenge 2FA sebelum halaman Device Limit. Saat kuota penuh, pemilihan sesi baru tersedia setelah faktor kedua valid. Hanya sesi yang dipilih kehilangan akses. Jalur API menolak memberikan kuota atau token lebih awal. Dua konfirmasi API bersamaan menghasilkan satu token dan satu penolakan. Token yang diterbitkan bisa mengakses endpoint akun. Skenario web juga diperiksa dalam mode gelap pada lebar 320 px.

## Bukti

- [Chrome 158](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/account-2fa-implementation-20261202/qa/chromium/results.json>) dan [Firefox 159](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/account-2fa-implementation-20261202/qa/firefox/results.json>) masing-masing lulus empat kelompok skenario dengan nol error JavaScript tak tertangani.
- PHPUnit 2FA lulus **3 tes dan 33 assertion**. Regresi Device Limit lulus **6 tes dan 125 assertion** di SQLite. Fixture regresi disalin ke folder QA dan memuat migrasi 2FA agar tes lama berjalan dengan skema baru. [Unit 2FA](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/account-2fa-implementation-20261202/qa/totp-final.xml>) · [Regresi Device Limit](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/account-2fa-implementation-20261202/qa/device-limit-regression-final.xml>).
- PHP lint, sintaks JavaScript, kompilasi tiga Blade, dan `git diff --check` lulus. Migrasi lokal terverifikasi. Pembersihan fixture memastikan baris akun, 2FA, sesi dan token Passport pengujian telah dihapus.
- [Tampilan Account sesudah aktivasi](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/account-2fa-implementation-20261202/qa/chromium/account-enabled.png>) menggunakan akun sintetis.
