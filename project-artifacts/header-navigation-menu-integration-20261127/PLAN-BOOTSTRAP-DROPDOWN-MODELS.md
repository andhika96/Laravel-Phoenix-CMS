# Rencana implementasi model dropdown Bootstrap 5

27 November 2026 · Laravel 13 Phoenix · Goal 1

**Tujuan**. Tambahkan lima model berdasarkan referensi pilihan pengguna. Pengaturan model tersimpan per parent menu dan berlaku untuk dropdown Bootstrap 5 yang memiliki submenu. Model Classic tersedia untuk data lama.

**Arsitektur**. Simpan `config_json.bootstrap.model` lewat Preview dan Save yang sudah ada. Normalisasi serta validasi menggunakan satu daftar pilihan. Partial Blade yang sama memberi atribut model ke Live Preview dan frontend. CSS model mengubah geometri. Background serta warna link, ikon vektor, dan state menggunakan variabel tab Appearance.

| Model | Bentuk yang diadaptasi | Referensi |
| --- | --- | --- |
| Compact | Daftar rapat, bingkai tipis, bidang item hampir selebar panel | [Callebe Silva](https://dribbble.com/shots/20256892-Dropdown-Menu-UI-SaaS) |
| Soft Square | Panel dan baris agak persegi dengan highlight yang dekat ke sisi panel | [Imran Hossen](https://dribbble.com/shots/27628899-Dropdown-UI-Design-Modern-Select-Menu-Component) |
| Rounded | Panel lebih membulat, ruang di sekeliling setiap baris, ikon dan label sejajar | [Andree Wenas](https://dribbble.com/shots/27039864-User-Profile-Dropdown-Menu-UI) |
| Divided | Garis tipis di antara item agar pemisah bisa dipakai dengan data submenu yang ada | [Ryan Almeida](https://dribbble.com/shots/26768475-Profile-Dropdown-Menu) |
| Pill | Sorotan berbentuk kapsul, jarak baris lebih lega, pointer menyatu dengan panel saat aktif | [Nicholas Campos](https://dribbble.com/shots/25788034-Daily-UI-027-Dropdown) dan screenshot dari pengguna |

## Pekerjaan

- [x] Tambah cek regresi Laravel untuk legacy Classic, fallback data invalid, lima model, Save per parent, dan hasil render.
- [x] Tambah normalisasi dan validasi model pada request yang sudah ada. Endpoint lama mempertahankan model tersimpan saat payload tidak menyertakan model.
- [x] Tambah pemilih model dengan ilustrasi bentuk kecil di tab Menu. Gunakan event draft yang sudah ada supaya pilihan langsung tampil di Live Preview.
- [x] Adaptasi lima model lewat CSS pada partial dropdown bersama. Pertahankan width, align, margin/pointer, isi submenu, URL dan ikon yang sudah dikonfigurasi. Terapkan variabel Appearance yang sama pada tiap model.
- [x] Verifikasi Firefox untuk lima model sebelum Save, desktop dan mobile, dan state link. Simpan setiap pilihan uji, periksa reload editor serta `/home` dan `/article`, lalu cocokkan kembali database dengan kondisi awal. [Hasil Firefox](qa/bootstrap-models-firefox-20261127_161154.json)
- [x] Catat bukti, backup, dan hasil lint/test. Query Graphify untuk navigasi source, sesuai instruksi pembaruan dilakukan manual.

## Rencana kontrol spacing

1. Tambahkan satu accordion **Dropdown Spacing** untuk semua model Bootstrap 5. Kelompokkan panel padding, panel margin, item padding, item margin, dan divider margin. Ikuti pola Page Builder dengan empat input sisi dalam satu baris, tombol link di ujung, serta pilihan satuan dan reset pada judul kelompok. Divider margin tampil pada Divided ketika ada garis pemisah.
2. Simpan override per parent menu di `config_json.bootstrap.spacing`. Sisi kosong mewarisi jarak bawaan. Nilai nol tetap tersimpan sebagai override. Pilihan satuan mengikuti kontrol dropdown yang sudah ada.
3. Terapkan override melalui Blade dan CSS bersama supaya preview langsung berubah. Pertahankan kalkulasi pointer dan Margin to menu. Margin atas panel menambah jarak tersebut, margin horizontal menghormati alignment dan batas viewport, margin bawah panel memberi ruang pada alur menu mobile. Divider memiliki jarak sendiri, terpisah dari margin item.
4. Uji preset enam model, Save, reset, sisi asimetris, viewport mobile, serta hasil yang dimuat ulang di Live Preview, `/home`, dan `/article`. Pulihkan setelan lokal setelah tes.

## Source yang diperiksa

- Alur pengaturan dan penyimpanan melalui `Awesome_Admin_Header_Navigation_Controller.php`, `HeaderNavigationRequest.php`, `FrontendMenuDropdownConfigNormalizer.php`, dan endpoint lama di `Awesome_Admin_Menu_FE_Controller.php`.
- Alur render melalui `FrontendMenuBuilder.php`, `themes/partials/frontend_menu_dropdown.blade.php`, `frontend-menu-dropdown.css`, dan `frontend-header-navigation.js`.
- Kontrol editor di `header_navigation_menu.blade.php`, `awesome-admin-header-navigation-menu.js`, dan `awesome-admin-header-navigation-menu.css`.

## Perubahan dan backup

- Perubahan model ada di `FrontendMenuDropdownConfigNormalizer.php`, `HeaderNavigationRequest.php`, dan `Awesome_Admin_Menu_FE_Controller.php`.
- Kontrol dan thumbnail ada di Blade, JS, dan CSS khusus tab Menu. Hasil render menggunakan `frontend_menu_dropdown.blade.php` dan `frontend-menu-dropdown.css`.
- Verifikasi diperluas di `FrontendMenuDropdownConfigNormalizerTest.php`, `HeaderNavigationDropdownIntegrationTest.php`, dan `qa/verify-live-firefox.mjs`.
- Salinan file sebelum perubahan disimpan di [folder backup](../backups/header-navigation-menu-integration-20261127/bootstrap-models_20261127_155008).

## Konteks teknis

- Indeks memori dan catatan desain Phoenix di drive C memberikan konteks renderer bersama dan konsistensi kontrol editor. Drive E tidak tersedia di sesi ini.
- Query Graphify `FrontendMenuDropdownConfigNormalizer FrontendMenuBuilder dropdownConfig renderHeaderPreview .update_parentmenu_dropdown()` membantu menemukan normalizer, builder, preview, dan alur penyimpanan. Kontrak dikonfirmasi dari source aktif. Snapshot Graphify menunggu perintah pembaruan manual.
