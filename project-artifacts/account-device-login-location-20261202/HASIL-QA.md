# Perkiraan lokasi login di Phoenix

2 Desember 2026

## Implementasi

Signed-in Devices menampilkan perkiraan lokasi di bawah browser dan OS. Lokasi diambil sekali saat login web atau saat token API v1 dibuat. Tampilan menggunakan kota, provinsi dan negara yang tersedia, dengan label Location unavailable bila tidak ada hasil. Sesi lama yang belum memiliki data lokasi tetap menampilkan fallback. UI akun memakai ikon dan komponen tema yang sudah ada. [Rujukan daftar sesi](https://dribbble.com/shots/27470081-SaaS-Security-Settings-Dashboard-UI)

Phoenix memakai paket GeoIP2 yang sudah ada dan jalur database MaxMind dari config/geoip.php. Lookup dilakukan lokal dengan IP publik yang dikenali Laravel. Tabel sesi menyimpan nama kota, provinsi dan negara. Aktivitas berikutnya memperbarui waktu aktivitas sesuai perilaku sebelumnya.

## Database dan backup

GeoLite2-City rilis 1 Desember 2026 menggantikan database rilis 29 Juli 2025. Arsip diperoleh dari MaxMind, lalu edisi, tanggal build dan keterbacaan database diperiksa sebelum penggantian atomik. Checksum file aktif dan file backup diverifikasi. [Bukti penggantian](qa/maxmind-update.json) · [Dokumentasi pembaruan MaxMind](https://dev.maxmind.com/geoip/updating-databases/)

Source lama yang dibackup dan diubah mencakup AccountDeviceSessions.php, TrackWebAccountSession.php dan devices.blade.php. Migrasi 2026_12_02_000002_add_sign_in_location_to_account_sessions_table.php menambahkan tiga kolom nullable dan telah berjalan pada batch 40 di MySQL Laragon. [Manifest backup source](../backups/account-device-login-location_20261202_103154/manifest.json)

Source yang diperiksa mencakup config/geoip.php, resolver MaxMind dan Reader dari vendor, route login, middleware sesi, service sesi, Blade daftar perangkat, serta migrasi inventaris sesi. E:\AI\Memories tidak dapat diakses. Konteks riwayat Phoenix di drive C dipakai sebelum verifikasi source. Query GeoIP memakai bagian Graphify yang cocok dengan hash config. Service dan Blade baru diperiksa langsung karena belum terindeks. Graphify menunggu pembaruan manual.

## Hasil uji

| Pemeriksaan | Hasil |
| --- | --- |
| PHPUnit lokasi | 4 tes dan 34 asersi lulus. Meliputi hasil kota, fallback negara, sesi lama, IP privat dan tidak terdaftar, database hilang atau tidak valid, serta rendering fallback provinsi. |
| Regresi sesi | 7 tes dan 79 asersi lulus. Meliputi logout satu perangkat, logout semua, dan perubahan kata sandi. |
| Chrome di Laragon | Daftar menampilkan kota dari GeoLite2-City aktif pada sesi web dan Passport, provinsi Bali dari fixture, negara dari lookup IPv6, serta Location unavailable pada sesi loopback. Tata letak tema gelap 320 px juga lulus. |
| Syntax dan skema | PHP, Blade, JavaScript dan status migrasi diperiksa. Akun sementara browser dihapus setelah uji. |

[Hasil PHPUnit lokasi](qa/hasil-geoip-phpunit.xml) · [Hasil regresi sesi](qa/hasil-regresi-sesi.xml) · [Hasil browser](qa/hasil-browser-lokasi.json) · [Tampilan desktop](qa/lokasi-desktop.png) · [Tampilan 320 px gelap](qa/lokasi-320-gelap.png)

Pengujian kota dan negara memakai lookup database lokal dengan IP sampel. Bali digunakan sebagai fixture tampilan provinsi. Akurasi untuk login fisik dari jaringan Jakarta dan Bali belum diukur.
