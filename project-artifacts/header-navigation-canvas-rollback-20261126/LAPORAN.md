# Pemulihan seluruh kanvas Live Preview

26 November 2026 · Laravel 13 Phoenix · Laragon

## Acuan dan hasil

Acuannya adalah kanvas contoh hutan dan Journal sebelum preview sempat beralih ke konten `/home`. Salinan source pukul 10.09 dan tangkapan pengujian Sticky memuat tanda **PH**, nama **Phoenix CMS**, menu contoh tanpa ikon pendahulu, dan tombol **Get started**. Hero **Room for bigger ideas.**, featured story, tiga catatan serta footer contoh diperiksa terhadap markup lama. [Tangkapan kanvas lama](../header-navigation-sticky-offset-20261126/preview-sticky-at-25px.png)

Markup contoh, tipografi, lebar Container/Fluid, dan susunan header kembali mengikuti kanvas tersebut. Pada Tablet dan Mobile, tombol Get started disembunyikan dan menu dapat dibuka dari hamburger. Warna serta radius tombol contoh mengambil nilai Active dan Link radius dari konfigurasi yang dipratinjau. State Active contoh tetap dapat diuji dari panel **Appearance**.

**After scroll** kembali bergulir ke separuh panjang area scroll. Pada pemeriksaan desktop, posisinya berubah dari angka tetap `160px` menjadi `215px`, tepat separuh area scroll pada konfigurasi uji. **Page top** dan **Reset** kembali ke posisi nol. Top bar tersedia melalui pilihan simulasi dan mati saat halaman dibuka, mengikuti kondisi yang disepakati pada koreksi sebelumnya. [Hasil sebelum perubahan](canvas-before.json) · [Hasil sesudah perubahan](canvas-after.json)

## Cakupan verifikasi

| Lingkup | Hasil |
|---|---|
| Chromium 152 | 156 pemeriksaan lulus pada 77 kontrol. Cakupan meliputi sembilan susunan logo/menu, Container/Fluid, Height dan unit, radius, padding, margin responsif, warna Normal/Hover/Focus/Active, shadow, transparansi, scroll, Sticky Offset, Margin After Scroll, dropdown, aktivasi, serta alur Save dan Cancel. [Matriks lengkap](settings-after.json) |
| Firefox 160.0.1 | Hero dan header contoh terbuka pada kondisi awal. Seluruh isi Journal hingga footer bisa dicapai. Warna Normal kembali ke `#273142` sesudah scroll. Simulasi top bar, Sticky/Fixed/Stay, blur, Reset dan menu mobile lulus. [Hasil Firefox](firefox-color-check/firefox-results.json) · [Hero](firefox-color-check/desktop-initial.png) · [Journal dan footer](firefox-color-check/journal-settled.png) · [Mobile](firefox-color-check/mobile-expanded.png) |
| Laravel dan SQLite in-memory | 82 pemeriksaan lulus untuk validasi payload dan penyimpanan ulang 80 konfigurasi hasil perubahan kontrol di Chromium. [Hasil penyimpanan](home-fixtures-after.json) |
| PHPUnit dan pemeriksaan statis | 44 tes lulus dengan 368 assertions. PHP lint, sintaks JavaScript, pemeriksaan hash backup dan `git diff --check` lulus. |

Pengujian browser membuka `/home` lokal dan menemukan merek publik **LaraPhoenix CMS**. Elemen contoh ada di kanvas admin. Pengujian simpan konfigurasi dari browser memakai respons simulasi dan percobaan penyimpanan dilakukan secara terpisah di SQLite. Perbandingan visual berfokus pada kanvas contoh di lingkungan lokal.

## Source, backup dan acuan teknis

| File yang diubah | Perubahan |
|---|---|
| `resources/views/themes/partials/frontend_menu_dropdown.blade.php` | Logo PH dan Get started dirender untuk kanvas contoh melalui flag preview yang sudah ada. Setting tetap memakai normalizer dan renderer header yang aktif. |
| `public/assets/css/header-navigation/awesome-admin-header-navigation-preview.css` | Gaya dan susunan header contoh, scrollbar, serta lebar kanvas diterapkan pada iframe preview. |
| `public/assets/js/awesome-admin-header-navigation-fullscreen.js` | Preset After scroll menghitung titik tengah di area scroll kanvas. |

Ketiga source dicadangkan sebelum perubahan dan diverifikasi dengan SHA-256. Hash Blade panel, kedua stylesheet panel, JavaScript kontrol panel, Blade konten kanvas, normalizer, CSS header publik, dan runtime header publik cocok dengan kondisi awal pekerjaan. [Manifest backup](source-backup-20261126_122126/manifest.json) · [Hash awal](source-before.json)

Penelusuran membaca source yang tercantum di tabel, Blade editor dan kanvas, CSS dan runtime header publik, dan pembanding Blade, CSS, serta JavaScript pra-update yang relevan. Memori dari `E:\AI\Memories` mencakup handoff revamp tanggal 15 Oktober, refined polish tanggal 16 Oktober, dan delta prototipe tanggal 20 Oktober. Graphify dipakai sebagai peta dengan query `graphify query 'header navigation preview headerNavigationPayload previewHeader updateAll device stage cssVariables sizing' --budget 840`. Source aktif dan browser menentukan hasil verifikasi. Graphify berada dalam mode baca saja sesuai instruksi pembaruan manual.
