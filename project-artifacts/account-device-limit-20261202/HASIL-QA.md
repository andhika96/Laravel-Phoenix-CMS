# Device Limit Phoenix — 2 Desember 2026

## Batas default

- **Maximum signed-in devices per account** tampil di **Privacy & Security Settings**, tepat di bawah **Enable Rate Limit Signup**. Tautannya membuka **Manage User**.
- Migrasi MySQL Laragon batch 41 menambahkan batas situs dengan nilai awal **3** dan kolom batas khusus akun yang boleh kosong. Batas berlaku untuk gabungan sesi browser dan API v1.
- PHPUnit melalui rute konfigurasi menolak angka 0, menyimpan angka 2 pada database pengujian, dan membuktikan dua akun berbeda mewarisi nilai baru. Chrome pada MySQL lokal menguji tiga sesi gabungan, respons penuh pada percobaan keempat, dan penggantian token API dengan pilihan sesi.

## Batas khusus per akun

- **Device Limit** berada di kanan **Edit** pada kolom **Options**. Modal **Device Login Limit** menampilkan akun sesuai baris yang dipilih dan menyimpan batas melalui rute tersendiri.
- Chrome membuktikan **Cancel** membuang perubahan, **Save** menyimpan batas 2 untuk akun contoh, dan **Use site default** membuka slot sesuai batas 3. PHPUnit memeriksa isolasi antara akun, penolakan angka pecahan, dan tanggapan 403 untuk pengguna tanpa peran admin.
- QA browser awal menemukan pesan sukses terpasang pada area tabel yang ditunda Vue. Memindahkannya ke area halaman yang selalu ada memperbaiki pembukaan modal. Alur itu lulus pada uji browser berikutnya.

## Login saat penuh

- Kredensial valid membuka pemilihan perangkat dengan izin sementara lima menit. Akun baru dapat mengakses halaman terlindungi setelah konfirmasi dan penyimpanan sesi baru.
- Chrome memeriksa tata letak gelap 320 px, fokus awal pada **Back**, HTTP 419 untuk pengiriman tanpa token CSRF, pesan sukses di Dashboard, dan pencabutan token Passport yang dipilih. Token atau sesi lain tetap bisa mengakses aplikasi.
- PHPUnit memeriksa pemilihan sesi akun lain, sesi kedaluwarsa, perubahan kata sandi selama pemilihan, dan pelepasan beberapa sesi ketika batas diturunkan. Test mencakup pencabutan access token dan refresh token.
- Dua permintaan bersamaan untuk satu slot terakhir pada Laragon menghasilkan satu login berhasil dan satu login menunggu pilihan.
- API v1 mengembalikan HTTP 409 dengan kode `device_limit_reached`, daftar sesi, dan jumlah pilihan yang diperlukan. Pengiriman ulang menggunakan kredensial dan `device_ids` untuk verifikasi serta penerbitan token baru.

## Source, backup, dan bukti

- Source aktif yang diperiksa meliputi controller, rute, dan view login web, login API v1, konfigurasi dan Manage User, model Account dan AccountSession, middleware sesi, service Signed-in Devices, serta view Dashboard. Implementasi guard, session blocking, dan CSRF diperiksa di dependensi Laravel yang terpasang.
- Enam belas berkas lama disalin sebelum perubahan. SHA-256 setiap salinan diverifikasi. [Manifest backup](backups/device_login_limit_20261202_120436/manifest.json)
- Berkas source baru mencakup `LoginDeviceLimit.php`, migrasi `2026_12_02_000003_add_device_login_limits.php`, partial `device-limit-modal.blade.php`, view `auth/device-limit.blade.php`, `admin-device-limit.js`, `login-device-limit.js`, dan `assets/css/auth/device-limit.css`. Berkas lama yang disentuh tercantum di manifest backup.
- `E:\AI\Memories` tidak tersedia. Riwayat perangkat di memori Codex pada drive C dipakai untuk konteks. Query `graphify query 'AccountDeviceSessions AccountSession TrackWebAccountSession Auth_Controller Awesome_Admin_Config_Controller' --budget 890` dipakai sebagai peta. Graph mendahului source sesi terbaru. Source dan runtime lokal dipakai untuk verifikasi. Pembaruan graph menunggu instruksi manual.
- Lint PHP dan JavaScript, parsing enam view Blade, serta `git diff --check` lulus. Pemeriksaan global `route:list --except-vendor` bertemu referensi lama ke `Testing_Controller` yang belum tersedia. Empat rute baru diverifikasi dari registrasi dan permintaan HTTP.
- PHPUnit lulus **17 tes dan 238 asersi** dari tiga suite terarah. [Device Limit](qa/hasil-phpunit.xml) · [Signed-in Devices](qa/signed-in-devices-final.xml) · [Lokasi login](qa/login-location-final.xml)
- Chrome lulus lima skenario E2E. Pengujian lanjutan di Firefox 159.0 lulus enam skenario, termasuk pencabutan sesi Firefox dan tampilan pesan sukses di Dashboard. Akun uji, baris sesi, dan token Passport sementara dihapus setelah pengujian. Verifikasi seluler memakai emulasi browser dan User-Agent. [Hasil Chrome](qa/hasil-browser.json) · [Hasil Firefox](qa/firefox/HASIL-QA-FIREFOX.md)

[Input batas default](qa/privacy-security-device-limit.png) · [Aksi di kanan Edit](qa/manage-user-options.png) · [Modal Device Login Limit](qa/manage-user-device-limit-modal.png) · [Konfirmasi gelap seluler](qa/confirm-login-mobile-dark.png)
