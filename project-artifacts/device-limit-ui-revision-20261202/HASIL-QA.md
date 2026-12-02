# Hasil QA revisi Device Limit dan Branding Sidebar

Laravel 13 Phoenix pada Laragon lokal, 2 Desember 2026.

## Pemilihan perangkat saat batas sesi penuh

Halaman sebelumnya mengambil latar, permukaan panel, dan warna teks dari Midnight Story. Halaman pemilihan perangkat sekarang membaca `localStorage.theme`, sebagaimana CMS. Mode terang berlaku saat belum ada pilihan yang tersimpan. Aksen dan aset logo memakai konfigurasi login. Logo dan nama situs berada di tengah sebagai satu grup, dengan jarak terukur **20,8 px** di atas panel. Modal konfirmasi menggunakan warna panel yang sama.

Judul desktop sebelumnya mencapai **24,8 px CSS** dan logo mengambil ukuran **32 px** dari konfigurasi Midnight Story. Judul kini **20 px CSS** di desktop dan **18 px** pada lebar 320 px. Deskripsi dan tombol memakai **13 px**, judul modal **16 px**, dan tinggi tombol setidaknya **44 px**. Logo pada halaman ini tampil **52 px** dengan setelan saat ini. Aset dan pengaturan ukuran template login dipakai sebagai dasar ketika nilainya lebih besar.

Chrome 158 dan Firefox 159 menampilkan latar terang `rgb(248, 249, 250)` serta panel putih ketika belum ada pilihan CMS, dengan preferensi sistem gelap disimulasikan. Tampilan desktop diambil pada skala piksel **1,35×**, mendekati screenshot referensi pengguna. Mode gelap yang tersimpan menampilkan panel `rgb(33, 37, 41)` dan tetap muat pada lebar **320 px**.

## Tombol Cancel

Cancel berupa tautan yang semula memakai alur teks biasa di dalam kotak setinggi 44 px. Ruang ekstra jatuh di bawah label. Utilitas flex Bootstrap memusatkan label di kedua sumbu. Uji browser mengukur jarak label ke pusat tombol, kesejajaran label dan tepi bawah dengan **Review selection**, serta margin bawah **0 px** di desktop dan pada lebar 320 px. Cancel mengembalikan pengguna ke halaman login.

## Notice setelah menyimpan Device Limit di Manage User

Pesan **Device limit saved.** memakai komponen toast **Notice** bawaan. Chrome dan Firefox menerima `shown.bs.toast` untuk setiap penyimpanan yang diuji, termasuk menyimpan batas khusus dan kembali ke default. Tombol tutup, pembatalan draf, dan nilai yang tersimpan diperiksa lewat browser.

## Notice setelah melanjutkan login ke Dashboard

Dashboard menampilkan pesan sukses dengan komponen **Notice** yang sama. Pengujian memastikan browser yang baru masuk memperoleh akses, sesi browser atau token Passport yang dipilih benar-benar kehilangan akses, dan sesi lain tetap aktif. Uji perebutan slot terakhir menghasilkan tepat satu login berhasil dan satu login tertunda.

## Ukuran Branding Sidebar dan regresi Logo Settings

Di Chrome dan Firefox, Branding Sidebar dan Privacy & Security Settings sama-sama terukur dengan lebar **1.222 px** pada viewport uji, padding **24 px**, radius **10 px**, judul **16,8 px**, serta label form **13 px**. Browser menjalankan live preview nama situs, logo, ikon saja, ikon dengan nama, jarak ikon dan teks, serta keadaan Expanded dan Collapsed. PHPUnit mencakup unggah, ubah ukuran, penghapusan, validasi, dan penyimpanan aset.

## Tampilan Sidebar Preview

CSS di dalam live preview dikembalikan ke versi sebelum revisi ukuran. Judul preview kembali **15 px**, area berpola memakai padding **19 × 13 px** dan tinggi minimum **322 px**, header mini sidebar kembali **61 px**, dan baris menu memiliki tinggi minimum **32 px**. Judul section dan form tetap mengikuti ukuran Site Settings yang terukur di atas.

## Berkas yang diubah dan dibackup

- [notice-toast.blade.php](<D:/Laragon/www/laravel-13-phoenix/resources/views/components/notice-toast.blade.php>) — Menerima pesan flash Blade dan tetap mendukung pemanggil Vue.
- [awesome_admin_user.blade.php](<D:/Laragon/www/laravel-13-phoenix/resources/views/awesome_admin/awesome_admin_user.blade.php>) — Memasang komponen Notice pada form pengelolaan pengguna yang sudah ada.
- [vueV3-manage-user-2026.js](<D:/Laragon/www/laravel-13-phoenix/public/assets/js/vue3/manage_user/vueV3-manage-user-2026.js>) — Menampilkan pesan penyimpanan dengan instance Bootstrap Toast yang sama.
- [admin-device-limit.js](<D:/Laragon/www/laravel-13-phoenix/public/assets/js/account/admin-device-limit.js>) — Mengirim pemberitahuan setelah modal tutup dan mengakhiri toast sebelumnya saat membuka modal.
- [dashboard.blade.php](<D:/Laragon/www/laravel-13-phoenix/resources/views/dashboard/dashboard.blade.php>) — Menyalurkan pesan sukses penggantian sesi ke komponen Notice.
- [device-limit.blade.php](<D:/Laragon/www/laravel-13-phoenix/resources/views/auth/device-limit.blade.php>) — Membaca mode CMS yang tersimpan dan memakai utilitas Bootstrap untuk memusatkan label Cancel.
- [device-limit.css](<D:/Laragon/www/laravel-13-phoenix/public/assets/css/auth/device-limit.css>) — Memperbesar logo, merapikan skala teks, serta menyelaraskan warna panel dan modal dengan mode CMS.
- [sidebar_branding_settings.blade.php](<D:/Laragon/www/laravel-13-phoenix/resources/views/awesome_admin/sidebar_branding_settings.blade.php>) — Memakai struktur kartu dan judul standar Site Settings.
- [site-branding-settings.css](<D:/Laragon/www/laravel-13-phoenix/public/assets/css/cms/site-branding-settings.css>) — Menyelaraskan formulir dengan Site Settings dan mengembalikan gaya lama untuk panel live preview.

Sembilan berkas di atas dibackup dengan hash SHA-256 sebelum revisi awal. Penyesuaian mode dan penyimpanan berulang mendapat backup tambahan, termasuk skrip QA. [Manifest revisi awal](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/backups/ui_revision_20261202_124515/manifest.json>) · [Manifest penyesuaian mode](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/backups/cms_mode_20261202_130559/manifest.json>)

Perubahan tambahan juga memiliki backup dari kondisi sebelum masing-masing edit. [Manifest pemulihan Sidebar Preview](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/backups/restore_preview_20261202_131323/manifest.json>) · [Manifest tipografi Device Limit](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/backups/device_typography_20261202_131515/manifest.json>) · [Manifest perapian Cancel](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/backups/cancel_alignment_20261202_131835/manifest.json>)

## Sumber yang diperiksa

- Source aktif mencakup partial di atas, layout login default, layout CMS Arunika Lucent dan JavaScript pengubah tema, halaman relogin, halaman konfigurasi admin, serta helper `AuthAppearance`, `AuthThemeCatalog` dan `SiteBranding`. Alur sesi dikonfirmasi lewat `TrackWebAccountSession` dan `AccountDeviceSessions`.
- Konteks Branding Sidebar serta sesi web dan Passport dicek di memori Codex drive C. Folder memori utama di drive E tidak tersedia bagi sesi ini.
- Query Graphify `graphify query 'Awesome_Admin_Config_Controller SiteBranding awesome_admin_user dashboard AuthAppearance auth_layout notice' --budget 940` membantu menemukan jalur konfigurasi dan notice. Snapshot tertanggal 1 Desember digunakan sebagai peta, lalu setiap keputusan diperiksa terhadap source aktif. Pembaruan Graphify menunggu perintah manual.
- Referensi visual berasal dari [Manage Linked Devices & Sessions](https://dribbble.com/shots/26129034-Account-Dashboard-UI-Manage-Linked-Devices-Sessions) dan [SaaS Security Settings](https://dribbble.com/shots/27470081-SaaS-Security-Settings-Dashboard-UI).

## Verifikasi dan bukti

- Sembilan skenario browser lulus di masing-masing Chrome dan Firefox tanpa error JavaScript yang tidak tertangani. Fixture akun, sesi dan token pengujian dibersihkan dengan pemeriksaan basis data setelah setiap run.
- PHPUnit Logo Settings lulus **7 pengujian dan 82 assertion** pada SQLite terisolasi. Satu percobaan CLI sempat mendapat 401 karena memuat cache konfigurasi Laragon. Percobaan akhir memakai path cache khusus QA dan koneksi SQLite dikonfirmasi sebelum PHPUnit dijalankan.
- PHPUnit Device Limit lulus **6 pengujian dan 125 assertion** pada SQLite in-memory.
- Kompilasi sintaks lima Blade, `node --check` pada kedua skrip aplikasi yang diubah, serta `git diff --check` lulus.
- Validasi runtime dilakukan lewat browser lokal. Ukuran ponsel disimulasikan pada viewport 320 px.

- [Mode terang di Firefox](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/qa/firefox/default-quota-full.png>)
- [Posisi Cancel dan Review selection di Firefox](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/qa/firefox/device-limit-actions.png>)
- [Mode gelap 320 px di Firefox](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/qa/firefox/full-login-mobile-dark.png>)
- [Modal konfirmasi 320 px di Firefox](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/qa/firefox/confirm-login-mobile-dark.png>)
- [Notice Manage User](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/qa/firefox/manage-user-notice.png>)
- [Notice Dashboard](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/qa/firefox/dashboard-success-web-replacement.png>)
- [Branding Sidebar](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/qa/firefox/branding-sidebar-desktop.png>)
- [Sidebar Preview Expanded](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/qa/firefox/sidebar-preview-expanded.png>)
- [Sidebar Preview Collapsed](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/qa/firefox/sidebar-preview-collapsed.png>)
- [Hasil browser Chrome](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/qa/hasil-browser.json>)
- [Hasil browser Firefox](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/qa/firefox/hasil-browser.json>)
- [Hasil PHPUnit Branding Sidebar](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/qa/site-logo-phpunit.xml>)
- [Hasil PHPUnit Device Limit](<D:/Laragon/www/laravel-13-phoenix/project-artifacts/device-limit-ui-revision-20261202/qa/device-limit-phpunit.xml>)

