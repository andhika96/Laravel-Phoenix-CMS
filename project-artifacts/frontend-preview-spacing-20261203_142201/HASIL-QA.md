# QA jarak toolbar Frontend Preview

Toolbar memakai padding 16 px dan jeda vertikal 12 px. Jarak antara pilihan perangkat dan kontrol lebar 20 px pada desktop. Input angka dan satuan berjarak 8 px. Kontrol lebar pindah ke baris berikutnya jika panel sempit. Pada panel sangat sempit, label perangkat tetap satu baris dan target sentuh setinggi 44 px.

## Bukti

- [Chrome sebelum perubahan](qa/before.txt) mengukur padding 13 px, jeda judul 7 px, dan kedua field yang saling menempel.
- [Chrome setelah perubahan](qa/after.txt) lulus pada viewport 1440, 1048, dan 320 px. Perangkat masih dapat dipilih dan nilai draf lebar tetap mengikuti perangkat masing-masing.
- [PHPUnit](qa/phpunit.txt) lulus dengan 7 tes dan 110 assertion. Laragon memberikan HTTP 200 untuk file CSS dengan isi yang sama seperti workspace.
- [Desktop](qa/after-desktop.png) · [Panel sempit](qa/after-compact.png) · [Mobile](qa/after-mobile.png)

## Source dan cadangan

Source yang diperiksa ialah `awesome_admin_config.blade.php`, `frontend_branding_settings.blade.php`, dan `public/assets/css/cms/site-branding-settings.css`. Perubahan hanya ada pada blok `#frontendBrandingSettings` di stylesheet tersebut. [Cadangan CSS sebelum edit](backup/site-branding-settings.css.bak_20261203_142201_preview_spacing)

Memori C memberi konteks branding Phoenix dan pembaruan Graphify manual. Folder memori E tidak tersedia pada sesi ini. Query `site-branding-settings.css awesome_admin_config.blade.php SiteBranding` dipakai sebagai penunjuk. Source aktif digunakan untuk memverifikasi selector. Graphify hanya diperiksa dalam mode baca. Acuan visual berupa tata letak pengaturan [Settings page di Dribbble](https://dribbble.com/shots/24365833-Settings-page-Untitled-UI).

Pengujian interaksi Chrome memakai instance Laravel terisolasi dan hanya mengizinkan GET.
