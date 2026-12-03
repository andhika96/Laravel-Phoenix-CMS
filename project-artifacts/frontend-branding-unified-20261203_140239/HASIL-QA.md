# Hasil QA Branding Frontend

## Perubahan

Form Site Config menyimpan pengaturan umum, Branding Sidebar, dan Branding Frontend lewat satu POST di `/awesome_admin/config`. Tombol Batal membaca ulang nilai tersimpan. Jika penyimpanan gagal, file yang baru ditulis dibersihkan dan file lama tetap tersedia. Penghapusan file lama dijalankan setelah transaksi berhasil.

Setiap perangkat memulai dari 100% lebar asli logo. Nilai persen yang sudah tersimpan memakai acuan lebar asli saat dirender. Ukuran khusus per perangkat masih ditampilkan di toolbar preview. Header publik dan Live Preview memakai parsial, stylesheet, dan pengukuran gambar yang sama. Header mengecilkan logo secara proporsional jika ruang terbatas.

## Pengujian

- PHPUnit mencatat 65 tes dan 820 assertion lulus. Cakupan meliputi penyimpanan gabungan, validasi profil perangkat, penggantian dan penghapusan file, rollback, serta perilaku Site Config, Header Navigation, dan tema terkait. [Log PHPUnit](qa/phpunit-final.txt)
- Chrome 158 pada instance Laravel dengan SQLite dan penyimpanan khusus pengujian mengirim satu POST saat menekan Enter maupun mengklik Simpan perubahan. Batal mengembalikan draf tanpa POST. File dan dimensi logo dari Live Preview dan /home identik di Desktop 1440 px, Tablet 820 px, dan Mobile 430 px. [Log Chrome](qa/browser-verified.txt)
- Fixture 176 × 44 px tampil 176 × 44 px pada 100% di tiga perangkat. Profil 160 px, 7 rem, dan 50% menghasilkan 160 × 40 px, 112 × 28 px, dan 88 × 22 px. Fixture 1400 × 700 px menjadi 128 × 64 px pada ketiga perangkat. Logo yang sangat lebar tetap satu baris dengan tombol navigasi di viewport publik 320 px.
- Validasi sintaks PHP, JavaScript, dan `git diff --check` lulus. Rute POST Site Config dan keberadaan tiga kolom Branding Frontend dikonfirmasi pada Laragon lokal. /home Laragon merespons 200 dengan nama situs dari pengaturan yang tersimpan. [Sintaks](qa/syntax.txt) · [Rute dan kolom lokal](qa/local-config-contract.txt) · [Respons /home Laragon](qa/laragon-home.json)

## Source dan cadangan

- Memori utama di E tidak tersedia pada sesi ini. Registri memori C memberi konteks tentang penggunaan parsial header bersama dan pembaruan Graphify manual.
- Query Graphify `SiteBranding Awesome_Admin_Config_Controller HeaderNavigationPreview` memetakan controller dan helper. Source aktif yang dibaca juga mencakup `frontend_menu_dropdown.blade.php`, controller dan CSS preview Header Navigation, serta JavaScript render draf. Graphify dipakai sebagai penunjuk dan tidak diperbarui.
- Sepuluh file berikut dicadangkan sebelum perubahan. Hash SHA-256 cadangan diverifikasi melalui [manifest cadangan](backup/manifest.json).

- `app/Http/Controllers/Web/Awesome_Admin/Awesome_Admin_Config_Controller.php`
- `app/Support/SiteBranding.php`
- `routes/web/route_awesome_admin.php`
- `public/assets/js/frontend-header-navigation.js`
- `public/assets/css/frontend/frontend-menu-dropdown.css`
- `public/assets/js/vue3/manage_config/vueV3-manage-config-2026.js`
- `resources/views/awesome_admin/awesome_admin_config.blade.php`
- `resources/views/awesome_admin/frontend_branding_settings.blade.php`
- `public/assets/css/cms/site-branding-settings.css`
- `tests/Feature/FrontendBrandingSettingsTest.php`

## Batas verifikasi

Uji browser dengan unggahan memakai data fixture. Database Laragon memakai kolom yang sudah ada dan tidak menerima unggahan uji atau migrasi. Pengujian deployment dan suite penuh berada di luar pemeriksaan ini. Daftar global dari `route:list --except-vendor` terhenti pada controller API Testing yang tidak ditemukan. Rute Site Config diverifikasi langsung lewat router dan melalui runtime.
