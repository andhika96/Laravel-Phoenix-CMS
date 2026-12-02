# Perpindahan tab Account Settings

2 Desember 2026

## Temuan

Tab sebelumnya membuka URL melalui navigasi biasa. Konten Account Settings dirender ulang ke dokumen baru setiap kali URL itu dibuka. Uji sebelum perubahan mengonfirmasi penanda JavaScript pada dokumen hilang ketika beralih dari General ke Password.

Pada desktop Chromium, tinggi tiga item menu sebelum perbaikan adalah 52,5 px, 52,5 px dan 51,5 px. Padding item berasal dari utilitas Bootstrap yang juga dipakai di antarmuka yang lebih besar.

## Perubahan

- General, Password, dan Signed-in Devices berganti panel di dokumen yang sedang dibuka. URL tab dan tombol Back serta Forward memilih panel yang sesuai.
- Saat Signed-in Devices dibuka, halaman mengambil daftar perangkat terkini. Jika pengambilan gagal, tombol Retry tersedia di panel. URL langsung tetap dilayani oleh Blade.
- Tinggi ketiga item menu diseragamkan menjadi 44 px dalam pengujian. Padding dan ukuran ikon daftar perangkat dirapatkan. [Rujukan navigasi akun](https://dribbble.com/shots/1026605-Account-Settings-Navigation)

## Verifikasi

| Pemeriksaan | Hasil |
| --- | --- |
| Chrome dan Firefox | Nol request dokumen selama perpindahan tab. Pengujian mencakup keyboard, Back dan Forward, draft serta simpan General, daftar sesi terbaru, Retry, logout per perangkat, dan URL langsung tanpa JavaScript. |
| Layout | Tinggi menu 44 px pada desktop 1.920 px dan lebar 320 px. Tema gelap 320 px tidak membuat menu meluber. |
| Regresi sesi | 7 tes dengan 79 asersi lulus. |
| Regresi GeoIP | 4 tes dengan 34 asersi lulus. |
| Pemeriksaan statis | Lint PHP dan JavaScript, kompilasi Blade akun, dan git diff --check lulus. Akun sementara telah dibersihkan. |

[Hasil Chrome](qa/hasil-chromium.json) · [Hasil Firefox](qa/hasil-firefox.json) · [Screenshot desktop](qa/firefox-tabs-desktop.png) · [Screenshot 320 px](qa/firefox-tabs-mobile.png)

## Source dan backup

Source aktif yang dibaca mencakup rute akun, Account_Controller.php, Blade Account Settings dan panel, stylesheet account-devices.css, device-sessions.js serta script Vue form General. Histori fitur Phoenix di drive C menjadi konteks karena E:\AI\Memories tidak tersedia. Query Graphify menelusuri vueV3-account-2026.js dan changeUserEditTab. File akun yang hash-nya berubah diverifikasi langsung di source. Graphify menunggu pembaruan manual.

Lima file lama yang diubah dibackup sebelum perubahan dan checksum salinannya cocok. File baru mencakup settings-tabs.js dan partial device-confirmation.blade.php. [Manifest backup](../backups/account-settings-tabs_20261202_105038/manifest.json)
