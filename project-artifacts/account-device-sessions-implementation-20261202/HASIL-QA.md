# Signed-in Devices di Laravel 13 Phoenix

2 Desember 2026

## Implementasi

- Account Settings menempatkan Signed-in Devices tepat di bawah Password. Daftar menggabungkan sesi browser dan aplikasi API v1 milik akun yang sedang dipakai.
- Logout satu sesi atau semua sesi memerlukan konfirmasi. Aksi semua sesi mencakup perangkat saat ini. Token akses dan refresh token Passport terkait dicabut di server.
- Form Password memeriksa kata sandi saat ini. Checkbox keluar dari semua perangkat kosong secara default. Saat dicentang, perubahan kata sandi dan pencabutan sesi disimpan dalam satu transaksi. Perangkat saat ini menampilkan jeda 3 detik dan modal setelah transaksi berhasil.
- Modal menggunakan komponen Bootstrap CMS dan mengikuti mode serta aksen aktif. Halaman konfirmasi yang sama menyediakan tautan masuk ulang saat JavaScript dimatikan. [Rujukan daftar perangkat](https://dribbble.com/shots/26129034-Account-Dashboard-UI-Manage-Linked-Devices-Sessions) · [Rujukan modal](https://dribbble.com/shots/27571247-Password-changed-successfully-Success-State-UI-Design)
- Matomo Device Detector yang sudah terpasang memberi label perangkat dari User-Agent. Sesi web lama masuk daftar ketika melakukan request berikutnya. Logout semua juga mengakhiri sesi lama yang belum tercatat.

## Source dan backup

Source aktif yang diperiksa mencakup rute akun dan autentikasi di routes/web dan routes/api, bootstrap/app.php, config/auth.php, config/passport.php, controller login web dan API v1, controller serta request akun, Account.php, ApiV1Json.php, layout tema CMS, dan implementasi guard serta model token Passport.

Sembilan file lama yang diubah memiliki salinan sebelum perubahan dengan SHA-256 yang cocok. Daftar lengkapnya ada di [manifest backup](../backups/account-device-sessions_20261202_095345/manifest.json).

File source baru mencakup middleware TrackWebAccountSession, model AccountSession, service AccountDeviceSessions, migrasi create_account_sessions_table, view devices, password dan relogin, CSS account-devices, serta JS device-sessions.

E:\AI\Memories tidak dapat diakses. Konteks diambil dari riwayat proyek Phoenix di drive C dan PLAN.md yang disetujui. Query Graphify mencakup Account_Controller, UpdateForUserAccountRequest, account.blade.php, Auth_Controller, bootstrap, dan Passport. Hash enam file relevan cocok dengan manifest sebelum perubahan. Graphify tetap menunggu pembaruan manual.

## Verifikasi runtime

| Pemeriksaan | Hasil |
| --- | --- |
| Migrasi MySQL Laragon | Migrasi khusus fitur berjalan pada batch 39. Tabel account_sessions dan kolom session_version tersedia. |
| PHPUnit dengan SQLite terisolasi dan sesi file | 7 tes, 79 asersi lulus. Cakupan termasuk kepemilikan sesi, logout perangkat aktif, sesi lama, revokasi access dan refresh token, validasi, serta rollback transaksi. |
| Chrome, Firefox, dan WebKit Windows | Masing-masing 6 skenario E2E lulus pada host Laragon dengan sesi dan token Passport sungguhan. Cakupan termasuk layout 320 px, pembatalan, logout satu dan semua, checkbox, modal gelap, akses keyboard, serta fallback tanpa JavaScript. |
| Dua perubahan kata sandi bersamaan | Respons HTTP 200 dan 401. Kata sandi dari request yang berhasil dapat dipakai untuk masuk. Akun lain tetap aktif. |
| Aksi logout tanpa token CSRF yang valid | Ditolak dengan HTTP 419. |
| Bersih setelah QA | Seluruh akun sementara beserta metadata sesi dan token terkait telah dihapus. |

[PHPUnit](qa/hasil-phpunit.xml) · [Chrome](qa/hasil-browser-chromium.json) · [Firefox](qa/hasil-browser-firefox.json) · [WebKit](qa/hasil-browser-webkit.json) · [Permintaan bersamaan](qa/hasil-permintaan-bersamaan.json)

[Daftar perangkat](qa/chromium-device-list.png) · [Tampilan 320 px](qa/chromium-device-list-phone.png) · [Konfirmasi logout](qa/chromium-sign-out-confirmation.png) · [Form Password](qa/chromium-password-form.png) · [Modal masuk ulang](qa/chromium-password-relogin-dark.png)

## Pemeriksaan statis

- Lint PHP dan JavaScript, kompilasi empat Blade akun, serta git diff --check lulus.
- Tiga pemeriksaan tampilan shell Prism lulus. Tes statis arunika-prism-mobile-sidebar-static gagal pada pola tombol tutup drawer. File tes dan seluruh source yang dibacanya cocok dengan HEAD.

Verifikasi dilakukan lokal. Ponsel dan tablet menggunakan emulasi browser dan User-Agent. Pengujian API memakai bearer token pada API v1 Phoenix.
