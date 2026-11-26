# Perbandingan Header Navigation tersimpan di `/home` dan Live Preview

26 November 2026 · Laravel 13 Phoenix · Laragon · Chromium 152

## Konfigurasi tersimpan dan hasil runtime

Header aktif dengan mode **Sticky**, **Sticky Offset 0px**, **Container**, **Background follows container**, animasi scroll, serta **Transparent before scrolling → Custom**. Keempat sisi Container margin memakai `0px`. **Margin After Scroll** off dan memakai margin awal. Setelan dibaca dari editor pada dua sesi dan nilainya cocok. `/home` dibuka langsung tanpa sesi admin.

| Pengukuran Desktop pada viewport `1440 × 398` | Live Preview | `/home` |
|---|---|---|
| Warna teks link Normal di bagian atas | `#ffffff`, latar hutan | `#ffffff`, latar putih |
| Warna teks link Normal pada scroll `120px` | `#273142` | `#273142` |
| Margin atas efektif sebelum dan sesudah scroll | `0px → 0px` | `0px → 0px` |
| Posisi atas pembungkus Sticky sebelum dan sesudah scroll | `0px` | `0px` |
| Jarak atas viewport ke kotak header | `0px` | `8px` |
| Lebar kotak Container dan jarak tepi kiri/kanan | `1180px`, `130px` per sisi | `1320px`, `60px` per sisi |
| Link bertanda Active | Manage Articles dipakai sebagai contoh | Tidak ada link yang cocok dengan URL `/home` |

Warna putih di bagian atas menghasilkan kontras 1:1 pada latar putih `/home`. Saat digulir, animasi menerapkan warna Normal dan kotak header tampil putih dengan teks gelap. Source kanvas menetapkan padding vertikal navbar `0`, lebar maksimum Container `1180px`, dan font dasar `13px`. Browser membaca padding `8px`, Container `1320px`, serta font dasar `16px` pada header `/home`. Nilai margin yang sama menghasilkan jarak visual berbeda.

Desktop diuji dengan scroll bawaan halaman. Pada viewport Mobile `430 × 398`, halaman publik yang dimuat belum memiliki area scroll sebelum pengujian. Browser uji diberi ruang sementara untuk melewati ambang scroll. Hasilnya warna Normal berubah dari `#ffffff` ke `#273142` pada kedua permukaan, kotak preview `410px`, dan kotak `/home` `430px`. [Pengukuran runtime](actual.json)

[Tampilan awal Live Preview](preview-desktop-top.png) · [Tampilan awal `/home`](home-desktop-top.png) · [`/home` setelah scroll](home-desktop-after.png)

## Uji Fixed dan Sticky terisolasi

Tujuh konfigurasi diuji dengan route preview aktual dan header publik yang dirender Laravel dari SQLite in-memory. Pengujian memakai viewport Desktop yang sama dan nilai warna tersimpan. Posisi serta nilai margin CSS dibandingkan pada kondisi awal dan setelah scroll. [Matriks runtime](variants.json)

| Skenario uji | Live Preview | `/home` |
|---|---|---|
| Fixed dan Sticky, Margin After Scroll off | Margin atas `16px → 16px` | Margin atas `16px → 16px` |
| Fixed dan Sticky, Margin After Scroll khusus | Margin atas `16px → 6px` | Margin atas `16px → 6px` |
| Fixed setelah scroll dengan margin khusus `6px` | Pembungkus `0px`, kotak `6px` | Pembungkus `0px`, kotak `14px` |
| Sticky Offset `12px` setelah scroll dengan margin khusus `6px` | Pembungkus `12px`, kotak `18px` | Pembungkus `12px`, kotak `26px` |
| Sticky, margin atas `1em` | `13px` | `16px` |

Margin dari konfigurasi dipakai pada Fixed dan Sticky saat kondisi scroll aktif. Satuan `em` bergantung pada ukuran font elemen, sehingga persamaan nilai `1em` menghasilkan jarak piksel yang berbeda.

## Source dan batas pemeriksaan

Source yang dibaca mencakup `FrontendHeaderNavigationConfigNormalizer.php`, `Awesome_Admin_Header_Navigation_Controller.php`, Blade editor dan `frontend_menu_dropdown.blade.php`, `frontend-header-navigation.js`, `frontend-menu-dropdown.css`, serta `awesome-admin-header-navigation-preview.css`. Dua memori Header Navigation tanggal 16 dan 20 Oktober di `E:\AI\Memories` dipakai untuk membedakan kanvas historis dan model tema. Laporan pemulihan kanvas sebelumnya memberi konteks sumber CSS khusus preview.

Graphify dipakai dalam mode baca saja dengan query `graphify query 'FrontendHeaderNavigationConfigNormalizer cssVariables current headerNavigationPayload header include scroll margin homepage frontend_menu_dropdown' --budget 900`. Hasil aktual dikonfirmasi pada source dan pengukuran browser. Pengujian menghasilkan nol request Save ke CMS dan nol error JavaScript. Source UI, Live Preview, dan frontend diperiksa tanpa perubahan. File baru hanya berisi bukti dan skrip QA, sehingga backup source baru tidak diperlukan. Bukti mencakup warna Normal dan penanda Active pada konfigurasi tersimpan dan varian uji di Chromium.
