# Rencana Two-Factor Authentication Laravel 13 Phoenix

2 Desember 2026 · Usulan untuk ditinjau sebelum implementasi.

**Tujuan** — Pengguna dapat mengaktifkan autentikasi dua faktor dengan Google Authenticator atau aplikasi TOTP lain melalui menu **Two-Factor Authentication**, tepat di bawah **Signed-in Devices**. Setiap login baru pada akun yang mengaktifkannya memerlukan kode aplikasi atau recovery code.

## Pilihan paket

| Paket | Peran dan keputusan |
| --- | --- |
| [pragmarx/google2fa](https://packagist.org/packages/pragmarx/google2fa) + [bacon/bacon-qr-code](https://packagist.org/packages/bacon/bacon-qr-code) | Rekomendasi untuk Phoenix. Google2FA 9.x menghasilkan secret dan memverifikasi TOTP, termasuk pemeriksaan langkah waktu yang sudah digunakan. BaconQrCode 3.x merender QR secara lokal. Phoenix tetap mengatur aktivasi, recovery, dan login web serta Passport. |
| [Laravel Fortify](https://github.com/laravel/docs/blob/13.x/fortify.md) | Pilihan resmi Laravel dengan aktivasi, challenge, dan recovery codes siap pakai. Untuk Phoenix, pengarahan login dan penyelesaian challenge perlu disesuaikan dengan controller dan Device Limit yang sudah ada. |
| [Laragear Two Factor](https://packagist.org/packages/laragear/two-factor) | Paket khusus Laravel yang mendeklarasikan dukungan Illuminate 13 dan PHP ^8.3. Pilihan jika ingin memakai model dan kebijakan recovery dari paket. Alur autentikasi Phoenix tetap perlu diintegrasikan. |

Lockfile berisi Laravel **13.35.0**, Passport **13.9.0**, dan Socialite **5.31.0**. Paket TOTP dan QR di atas belum tercatat di lockfile. Persyaratan versi publik cocok dengan versi PHP 8.4 di Laragon. Resolusi dependensi Composer dan ekstensi yang diperlukan renderer SVG (`iconv` dan `xmlwriter`) diperiksa pada lingkungan implementasi sebelum instalasi. [Metadata Google2FA](https://packagist.org/packages/pragmarx/google2fa) · [Metadata BaconQrCode](https://packagist.org/packages/bacon/bacon-qr-code).

## Jalur aktif Phoenix

- [Account Controller](<D:/Laragon/www/laravel-13-phoenix/app/Http/Controllers/Web/Account/Account_Controller.php:30>) merender shell Account. Signed-in Devices mendukung respons parsial melalui `X-Account-Panel` dan deep link. [Shell Account](<D:/Laragon/www/laravel-13-phoenix/resources/views/account/account.blade.php:19>) · [Navigasi tab](<D:/Laragon/www/laravel-13-phoenix/public/assets/js/account/settings-tabs.js:49>).
- Controller login web memvalidasi kredensial lalu memanggil `signInWeb()`. Login API v1 memanggil `issueApiToken()`. Keduanya memakai [AccountDeviceSessions](<D:/Laragon/www/laravel-13-phoenix/app/Services/Account/AccountDeviceSessions.php:114>) untuk kuota dan sesi. [Login web](<D:/Laragon/www/laravel-13-phoenix/app/Http/Controllers/Web/Auth/Auth_Controller.php:85>) · [Login API](<D:/Laragon/www/laravel-13-phoenix/app/Http/Controllers/Api/v1/Auth/Auth_Controller.php:48>).
- Controller web sudah memiliki tahap tertunda ketika kuota penuh, dengan cache 5 menit dan pemeriksaan status akun serta perubahan kredensial. Vue sudah menangani redirect Device Limit. Dua mekanisme ini menjadi titik sambung setelah verifikasi 2FA. [Kelanjutan Device Limit](<D:/Laragon/www/laravel-13-phoenix/app/Http/Controllers/Web/Auth/Auth_Controller.php:205>) · [Vue login](<D:/Laragon/www/laravel-13-phoenix/public/assets/js/vue3/auth/vueV3-auth-2026.js:122>).
- Graphify `explain` untuk `LoginDeviceLimit` dan query `confirmLoginDevices Signed-in Devices Account_Controller AccountDeviceSessions` dipakai untuk menemukan jalur. Detail di atas dicocokkan dengan source aktif. Rute experimental tidak dimuat oleh `web.php` dan contoh Azure berada di blok komentar. Inventaris rute runtime dan grant Passport termasuk dalam pemeriksaan sebelum rilis. [Rute web](<D:/Laragon/www/laravel-13-phoenix/routes/web.php:3>) · [Rute login](<D:/Laragon/www/laravel-13-phoenix/routes/web/route_auth.php:14>) · [Rute API](<D:/Laragon/www/laravel-13-phoenix/routes/api/route_v1_auth.php:5>).

## Rancangan UI Account

Tambahkan deep link **`/account/two-factor`**. Navigasi memakai pola Account yang ada dengan tautan, `aria-current`, pergantian panel, serta Back dan Forward.

```text
Account Settings
├─ General
├─ Password
├─ Signed-in Devices
└─ Two-Factor Authentication

Two-Factor Authentication
Authenticator app                                 Not set up
Use an authenticator app to verify new sign-ins.
[Set up authenticator]
```

| Kondisi | Tampilan dan aksi |
| --- | --- |
| Belum aktif | Kartu **Authenticator app**, status **Not set up**, tombol **Set up authenticator**. |
| Mulai setup | Konfirmasi kata sandi saat ini. Tampilkan QR di permukaan terang agar mudah dipindai dalam kedua tema, dengan aksi **Enter setup key manually** dan **Copy key** untuk perangkat yang sama. |
| Verifikasi | Satu input angka 6 digit dengan label **Authentication code**, mendukung paste dan autofill `one-time-code`, serta tombol **Verify and enable**. Kesalahan muncul di dekat input tanpa menghilangkan QR. |
| Berhasil | Tampilkan delapan **Recovery codes** pada respons sukses, dengan **Copy codes**, **Download codes**, dan **Done**. Keluar dari panel menghapus kode dari tampilan. Gunakan Notice bawaan Phoenix sesudah aktivasi. |
| Sudah aktif | Status **Enabled**, informasi waktu aktivasi dan jumlah recovery codes tersisa. Sediakan **Generate new recovery codes** dan **Turn off 2FA** dengan konfirmasi autentikasi ulang. Secret lama tidak ditampilkan di halaman status. |
| Login | Halaman fokus **Verify your sign-in** memakai layout auth Phoenix, satu input kode, tautan **Use a recovery code**, dan **Back to sign in** yang membatalkan percobaan. |

Gunakan kartu, tipografi, warna tema, focus ring, tombol, dan pola konfirmasi Phoenix. Di layar sempit, QR dan input tersusun vertikal. Status punya label teks, target sentuh minimal 44 px, dan pembaca layar menerima pesan validasi lewat area status. Inspirasi visual diambil dari susunan kartu keamanan dan urutan setup QR. [SaaS Security Settings](https://dribbble.com/shots/27470081-SaaS-Security-Settings-Dashboard-UI) · [Two-factor authentication setup](https://dribbble.com/shots/19227304-Two-factor-authentication-setup).

## Kontrak keamanan

- Pakai TOTP 6 digit per 30 detik dengan parameter kompatibel Google Authenticator. Render QR `otpauth://` di server. Simpan secret aktif dalam bentuk terenkripsi dan secret setup sementara di sesi server dengan batas waktu. Aktivasi baru sah setelah kode pertama terverifikasi. Respons yang memuat QR, secret, atau recovery codes memakai `Cache-Control: no-store`. Jauhkan nilai rahasia dari URL HTTP, log, payload analitik, dan browser storage. [RFC 6238](https://www.rfc-editor.org/rfc/rfc6238) · [Google Authenticator Key URI Format](https://github.com/google/google-authenticator/wiki/Key-Uri-Format).
- Simpan hash recovery codes. Delapan kode aktif saat setup. Pemakaian menghapus satu kode secara atomik dan regenerasi mengganti seluruh set. Perubahan 2FA meminta kata sandi saat ini dan faktor kedua yang valid untuk akun aktif. Bukti faktor kedua yang baru dipenuhi saat login, misalnya lewat recovery code terakhir, dapat dipakai ulang untuk tindakan pengelolaan selama maksimum 5 menit pada sesi yang sama.
- Catat langkah waktu TOTP terakhir yang diterima dalam transaksi, dengan satu toleransi interval per arah sebagai nilai awal yang harus diuji. Satu langkah hanya dapat dipakai sekali di seluruh jalur web, API, dan konfirmasi pengelolaan akun. Terapkan rate limit per challenge serta per akun dan IP yang tetap berlaku saat challenge baru dibuat. Usulan awal lima kegagalan per challenge dengan kedaluwarsa lima menit.
- Simpan percobaan login di server dengan identitas akun, sidik jari kredensial dan versi sesi, referensi konfigurasi 2FA, tahap verifikasi, serta waktu kedaluwarsa. Kaitkan challenge web ke sesi tamu dan gunakan ID acak sekali pakai untuk API. Password mentah tidak disimpan. Batalkan state saat pengguna membatalkan, memulai ulang, kedaluwarsa, atau kredensial maupun 2FA berubah. Periksa status dan versi sekali lagi saat finalisasi dengan penguncian akun yang sudah dipakai Device Limit.
- Usulan cakupan awal adalah opt-in dengan satu secret aktif per akun. Login baru memerlukan 2FA setelah diaktifkan, sedangkan sesi yang sudah ada dikelola lewat Signed-in Devices. Reset kata sandi mempertahankan status 2FA. Pemulihan kehilangan autentikator dan seluruh recovery codes mengikuti prosedur dukungan akun yang terverifikasi.

## Urutan login

```mermaid
flowchart TD
    A[Validasi kredensial dan kebijakan login] --> B{2FA aktif}
    B -->|Ya| C[Verifikasi TOTP atau recovery code]
    B -->|Belum| D[Periksa kuota Signed-in Devices]
    C -->|Valid| D
    D -->|Kuota penuh| E[Pilih sesi yang akan dikeluarkan]
    D -->|Ada slot| F[Finalisasi sesi web atau token Passport]
    E -->|Konfirmasi valid| F
```

Web memakai kandidat GET dan POST `/auth/login/2fa`. Respons XHR tahap pertama menambahkan status `two_factor_required` agar frontend membuka challenge. Jika kuota penuh sesudah 2FA, halaman pemilihan memakai kelanjutan dari challenge yang sudah valid. Validasi pemilihan yang dapat dicoba ulang mempertahankan state terverifikasi sampai masa berlakunya habis.

Untuk API, usulan kontrak awal adalah HTTP 202 dengan `two_factor_required` dan ID challenge ketika akun memerlukan 2FA. Verifikasi lewat POST `/api/v1/auth/login/2fa`. Jika kuota penuh, respons 409 muncul setelah challenge benar dan membawa kelanjutan singkat untuk konfirmasi perangkat. Akun tanpa 2FA memakai kontrak login yang sudah ada. Persiapkan klien API untuk kontrak baru sebelum membuka aktivasi akun. Passport menerbitkan token setelah seluruh verifikasi dan pemilihan perangkat selesai.

## Tahapan implementasi dan kriteria lulus

1. **Paket dan penyimpanan** — Backup source yang akan disentuh. Uji resolusi Composer, catat versi final, dan buat migrasi aditif untuk satu rekaman 2FA per akun. Simpan secret aktif terenkripsi, waktu konfirmasi, langkah TOTP terakhir, identitas konfigurasi untuk membatalkan challenge lama, dan hash recovery codes. Tambahkan service 2FA di `app/Services/Account`. Tes aktivasi hanya sesudah kode valid, replay tidak dapat dipakai ulang, dan kode recovery dikonsumsi atomik.
2. **Panel dan pengelolaan di Account** — Tambah route di `routes/web/route_account.php`, partial di `resources/views/account/two-factor.blade.php`, dan integrasi shell serta skrip tab yang ada. Pakai partial Notice yang sama. Tes konfirmasi password, setup terputus, manual key, download, regenerasi, penonaktifan, deep link, Back dan Forward, serta akses hanya untuk pemilik akun.
3. **Challenge dan integrasi Device Limit** — Hubungkan controller auth web dan API v1, `AccountDeviceSessions`, serta Vue login. Pertahankan reCAPTCHA dan throttling tahap kredensial. Tes akun biasa, validasi kode, kedaluwarsa, pembatalan, perubahan password, suspended, dan kuota penuh. Sebelum 2FA sukses, pastikan tidak ada token/sesi baru, daftar perangkat untuk proses login, atau sesi yang dikeluarkan. Tes percobaan paralel dan pilihan perangkat yang sudah berubah.
4. **Uji penerimaan dan pilot** — Jalankan PHPUnit di lingkungan terisolasi serta uji Chrome dan Firefox dalam mode terang, gelap, dan viewport 320 px. Pindai QR pada minimal satu perangkat nyata dengan Google Authenticator. Verifikasi manual key dengan satu aplikasi TOTP lain. Jalankan regresi login, Device Limit, Signed-in Devices, dan reset password. Pilot pada akun uji dengan klien API yang mendukung 2FA sebelum aktivasi tersedia umum.

Status saat ini adalah rancangan. Bukti yang sudah diperiksa adalah jalur source, lockfile, dan metadata paket. Hasil login 2FA, resolusi Composer, kompatibilitas aplikasi authenticator, serta perilaku browser masuk dalam pengujian implementasi.
