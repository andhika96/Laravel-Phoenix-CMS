# Uji Save Header Navigation dan perbaikan slider `/home`

26 November 2026 · Laravel 13 Phoenix · Laragon · Firefox 160.0.1

## Header Navigation

Kedua skenario diubah lewat kontrol editor pada Firefox, dilihat di Live Preview, lalu disimpan dengan klik **Save changes** yang mengirim request aplikasi. Setelah tiap penyimpanan, `/home` dimuat ulang. Pembandingan dilakukan pada viewport yang sama dengan scroll bawaan halaman.

| Mode | Teks sebelum → setelah scroll | Margin atas sebelum → setelah scroll | Top kotak setelah scroll |
|---|---|---|---|
| Fixed | `#ffe69a` → `#195f32` | `16px` → `6px` | `6px` |
| Sticky | `#aae7ff` → `#6532a9` | `20px` → `8px` | `20px` dengan Sticky Offset `12px` |

Live Preview dan `/home` cocok untuk nilai tersebut, empat sisi margin, lebar, dan koordinat kotak. Baris database Header Navigation dipulihkan dari salinan awal dan diperiksa ulang, termasuk JSON, status aktif, dan timestamp. Editor juga dimuat ulang untuk memverifikasi konfigurasinya. [Hasil Firefox](header-firefox-final/header-firefox.json) · [Backup konfigurasi](header-setting-before.json)

## Slider desktop vertikal

Sebelum perbaikan, Firefox menerima 25 event wheel piksel yang merepresentasikan satu gestur touchpad. Slider berpindah 25 kali dan membatalkan 22 transisi. Tinggi track tetap `450px`. [`wheel.json` sebelum perbaikan](firefox-wheel-independent/wheel.json)

Slider vertikal desktop sekarang mengelompokkan event wheel piksel sampai gestur selesai, menerapkan ambang gerakan, dan membiarkan transisi berjalan hingga selesai. Roda mouse yang mengirim langkah satuan baris tetap mendapat jalurnya. Solusi menjaga interaksi drag dan navigasi dengan tombol bulat. [Panduan opsi Splide](https://splidejs.com/guides/options/#waitfortransition)

Firefox meluluskan enam skenario. Rangkaian 25 event dan rangkaian 35 event dengan momentum yang berlanjut sesudah durasi animasi masing-masing memindahkan satu slide dan menyelesaikan satu transisi tanpa pembatalan. Wheel piksel tunggal, event wheel mode baris, drag pointer, dan klik navigasi masing-masing menghasilkan satu perpindahan. Jeda antar-event terukur mencapai 184 ms pada percobaan awal, sehingga jeda yang membedakan gestur diatur ke 250 ms. [Hasil Firefox sesudah perbaikan](slider-firefox-stable/slider-firefox.json)

Source yang berubah adalah `resources/views/components/slider/desktop/phoenix-slider-vertical-desktop.blade.php`. Varian slider yang terpasang di `/home` desktop dipilih oleh `app/View/Components/PhoenixSlider.php`. Bukti touchpad memakai rangkaian input wheel piksel tepercaya dari WebDriver Firefox, dan drag mouse memakai driver pointer Firefox. [Backup source awal](source-backup-20261126_134150/phoenix-slider-vertical-desktop.blade.php.bak_before_wheel_and_retry) · [Checkpoint penyesuaian jeda](source-backup-20261126_134648-wheel-timing/phoenix-slider-vertical-desktop.blade.php.bak_before_idle_tuning)

## Konteks dan pemeriksaan

Source yang diperiksa mencakup controller dan request Header Navigation, model dan normalizer konfigurasi, Blade editor, komponen PhoenixSlider, dan template slider. Memori yang digunakan adalah `20261016-162621-phoenix-header-navigation-refined-polish-handoff.md` dari `E:\AI\Memories` dan laporan parity yang tersedia di project. Graphify dipakai sebagai peta dengan query `FrontendHeaderNavigationConfigNormalizer HeaderNavigationRequest PhoenixSlider cover image splide frontend header`. Status Graphify tetap baca saja. Pemeriksaan syntax dan `git diff --check` lulus, begitu juga 44 tes terfokus Laravel dengan 368 assertions.
