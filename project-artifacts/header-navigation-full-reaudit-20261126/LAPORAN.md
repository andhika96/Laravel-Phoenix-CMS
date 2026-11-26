# Audit ulang Manage Header Navigation

26 November 2026 · Laravel 13 Phoenix · Laragon

## Hasil di Live Preview

Kanvas memakai hero hutan **Room for bigger ideas.**, Journal, featured story, tiga catatan, dan footer contoh. Top bar simulasi aktif saat kanvas dibuka dan bisa dimatikan dari **Preview options**. Saat kanvas digulir 25 px, posisi atas Sticky dengan top bar diukur pada 55 px dan Fixed pada 0 px. Setelah top bar lewat, Sticky menempel pada offset 17 px yang dipilih dalam pengujian. Nilai awal **Sticky Offset** adalah `0px`.

Kondisi sebelum renderer bersama memberi `backdrop-filter: blur(12px)` saat header lebar penuh masuk keadaan setelah scroll. Aturan `inner-bg` pada versi itu mematikan efek di luar kotak header. Ketentuan untuk mode **Background follows container** sudah dikembalikan. Periksa [hasil sebelum perubahan](preview-rollback-before.json) dan [hasil setelah perubahan](preview-rollback-after.json). Blur header berasal dari CSS saat **Animate on scroll** bekerja. Kontrol **Link shadow → Blur** mengubah bayangan tautan.

**Margin After Scroll** mewarisi margin awal saat opsi dimatikan. Dalam tes, Sticky mewarisi margin atas `20px`, lalu berubah menjadi `4px` setelah margin khusus diaktifkan. Fixed juga membaca `4px`. Stay membaca margin awal `20px` dan ikut tergulir. Margin khusus untuk Fixed dan Sticky juga bekerja saat animasi scroll dimatikan.

Respons penyimpanan kini mempertahankan status **Unsaved changes** jika editor menerima edit baru sambil menunggu respons. Pada tes dengan jeda 800 ms, nilai `#173b5e` terkirim sementara editor sudah memuat `#162c43`. Sebelum perbaikan, statusnya menyatakan **Saved to database**. Status kembali sukses setelah nilai terbaru disimpan.

## Cakupan pemeriksaan

| Bagian | Kontrol dan perilaku yang diuji |
|---|---|
| Layout | Sembilan kombinasi posisi logo dan menu, Container dan Fluid, Background follows container, Height dan unitnya, Header radius, Header padding, Link radius, Container margin, mode Desktop/Tablet/Mobile, tombol pengait sisi, stepper, bentuk Default dan Leaf dengan kedua arah |
| Appearance | Warna latar awal dan setelah scroll, warna teks header dan menu, pemilihan warna lewat swatch, Normal, Active, Hover dan Focus, tautan warna border, warna border terpisah, Link shadow aktif dan nonaktif, X, Y, Blur, Spread, unit, warna dan Inset |
| Behavior | Active on frontend, Fixed, Sticky dan Stay, Animate on scroll, Sticky Offset, Transparent before scrolling, Auto, semua warna Custom, Margin After Scroll dan keempat sisinya, profil perangkat, serta Configuration |
| Kanvas dan penyimpanan | Perangkat dan Fit, Scroll position, simulasi top bar, Reset, Escape, klik menu dan dropdown, menu mobile, Save berhasil dan gagal, edit saat Save masih berlangsung, Cancel, Back to CMS, dan konfirmasi Discard |

## Bukti pengujian

| Pemeriksaan | Hasil |
|---|---|
| Chromium 152 pada editor Laragon dan Live Preview sebelum Save | 156 pemeriksaan lulus dan 77 kontrol tercatat. Semua tiga klik Save ditangkap oleh pengujian browser. [Matriks kontrol](settings-pass3.json) |
| Laravel dengan SQLite in-memory | 82 pemeriksaan lulus, termasuk validasi payload, metadata dua jenis dropdown, dan Save lalu baca ulang untuk 80 konfigurasi dari editor. [Hasil penyimpanan](home-fixtures-pass3.json) |
| Chromium pada markup `/home` dengan header yang dihasilkan dari konfigurasi SQLite | 80 konfigurasi cocok pada posisi, kelas, state scroll, margin, warna, dan variabel CSS yang diukur. Harness menambah ruang scroll secara lokal pada 12 kasus. [Perbandingan runtime](home-parity-pass3.json) |
| Firefox 160.0.1 | Hero, Journal, top bar, peralihan Sticky/Fixed/Stay, blur Container dan lebar penuh, lebar perangkat, Reset, menu mobile dan respons `/home` lulus. [Hasil Firefox](firefox-final/firefox-results.json) · [Tangkapan kanvas](firefox-final/desktop-initial.png) · [Sticky setelah scroll](firefox-final/desktop-sticky-container.png) |
| PHPUnit dan sintaks | 44 tes Laravel lulus dengan 368 assertions pada settings, normalizer, menu builder, dan normalizer dropdown. Pemeriksaan sintaks JavaScript dan PHP serta `git diff --check` selesai tanpa kesalahan. |

Perbandingan mengukur header pada viewport yang sama. Kanvas menyediakan konten contoh dan penanda Active untuk menguji style. `/home` asli memakai konten dari halaman publik dan status Active sesuai URL. `/home` asli juga dibuka langsung di Chromium dan Firefox. Pada puncak halaman publik, pengaturan tersimpan **Transparent before scrolling → Custom → Text** menghasilkan teks putih dengan latar halaman putih. Menu mobile berhasil dibuka. Pada desktop `1440 × 800` isi `/home` asli belum cukup tinggi untuk menggulir. Pengujian scroll `/home` menggunakan ruang tambahan di browser saat diperlukan.

## Source dan backup

| File yang diubah | Perubahan |
|---|---|
| `public/assets/css/frontend/frontend-menu-dropdown.css` | Mematikan blur luar pada keadaan scrolled dengan Background follows container. |
| `public/assets/css/header-navigation/awesome-admin-header-navigation-preview.css` | Gaya top bar simulasi sesuai kanvas lama. |
| `public/assets/js/awesome-admin-header-navigation-fullscreen.js` | Top bar aktif saat iframe siap dan status edit diperiksa kembali setelah Save. |
| `public/assets/js/awesome-admin-header-navigation.js` | Event sukses dikirim setelah tombol Save aktif kembali. |

Backup berisi empat file tersebut dan satu checkpoint tambahan untuk JavaScript fullscreen. Salinan diperiksa dengan SHA-256. [Backup kanvas dan blur](source-backup-20261126_115413/) · [Backup status Save](source-backup-20261126_120144-save-status/)

Source yang ditelusuri meliputi Blade editor dan kanvas, `themes/partials/frontend_menu_dropdown.blade.php`, layout tema frontend, `homepage/homepage.blade.php`, controller Manage Header Navigation dan Homepage, `HeaderNavigationRequest.php`, `FrontendHeaderNavigationConfigNormalizer.php`, JavaScript renderer frontend serta editor, stylesheet dan route terkait. Pemeriksaan hash pada file yang sudah dikerjakan sebelum audit menemukan perubahan pada empat file di tabel.

Memori `E:\AI\Memories` yang dipakai adalah `20261015-171349-phoenix-header-navigation-revamp-handoff.md`, `20261016-162621-phoenix-header-navigation-refined-polish-handoff.md`, dan `20261020-delta-revamp-prototype-header-navigation-01a13d7b-be06-7ed0-84c9-61ca9b6b0bcc.md`. CSS kanvas sebelum renderer bersama dipakai untuk membandingkan aturan blur dan top bar.

Graphify dipakai dengan `graphify query 'FrontendHeaderNavigationConfigNormalizer cssVariables HeaderNavigationRequest headerNavigationPayload previewHeader updateAll' --budget 900` dan `graphify path 'updateAll()' 'headerNavigationPayload()'`. Jalur JavaScript terbaru belum terpetakan di graph. Diagnosis dikonfirmasi di source aktif dan browser. Status Graphify tetap baca saja sesuai instruksi pembaruan manual.
