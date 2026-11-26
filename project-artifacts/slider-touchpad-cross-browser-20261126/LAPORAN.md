# Uji swipe cepat slider `/home`

26 November 2026 · Laravel 13 Phoenix · Laragon

## Perbaikan

Baseline Firefox dan Chrome mengabaikan swipe kedua dan ketiga, serta perubahan arah yang datang sebelum jeda `250ms`. Pada loop, browser berpindah dari slide 3 ke 1 tetapi kehilangan input balik ke 3. Pengecekan source menunjukkan Splide juga dapat menolak perintah berikutnya ketika animasi masih berjalan. [Baseline Firefox](firefox-before/results.json) · [Baseline Chrome](chrome-before.json)

Handler slider vertikal desktop kini membedakan ekor momentum, percepatan baru searah, dan perubahan arah yang disengaja. Perpindahan yang masuk saat animasi belum selesai menunggu dalam antrean hingga tiga langkah. Carousel menyelesaikan satu animasi sebelum memulai langkah berikutnya. [`waitForTransition` di dokumentasi Splide](https://splidejs.com/guides/options/#waitfortransition)

## Pengujian `/home`

Sebelas skenario mencakup momentum panjang, pantulan kecil berlawanan arah, beberapa swipe cepat, balik arah langsung, dua arah loop, swipe kedua saat transisi berlangsung, dan wheel mode baris. Rangkaian roda piksel untuk loop serta balik arah juga dikirim lewat driver browser. Input touchpad fisik direpresentasikan sebagai rangkaian event wheel di browser.

| Browser | Versi | Hasil |
|---|---|---|
| Firefox | 160.0.1 | 11/11. [Matriks](firefox-after/results.json) · [Wheel driver](firefox-trusted/results.json) |
| Chrome | 158.0.8127.38 | 11/11. [Matriks](chrome-verified.json) · [Wheel driver](chrome-trusted.json) |
| Microsoft Edge | 158.0.4370.33 | 11/11. [Matriks](edge-verified.json) · [Wheel driver](edge-trusted.json) |
| Brave | 1.100.59, Chromium 158.0.8127.92 | 11/11. [Matriks](brave-verified.json) · [Wheel driver](brave-trusted.json) · [Provenance binary](browser-runtime/brave/official-artifact.json) |
| UC Browser | 1.1.0.15, Chromium 130.0.6723.44 | 11/11. [Matriks](uc-verified.json) · [Provenance binary](../browser-runtime/uc/portable-artifacts.json) · [Unduhan vendor](https://www.ucweb.com/desktop/) |
| Chromium (Playwright) | 152.0.7977.8 | 11/11. [Matriks](chromium-verified.json) |
| WebKit (Playwright di Windows) | 26.5 | 11/11. [Matriks](webkit-after.json) · [Wheel driver](webkit-trusted.json) · [Cakupan WebKit Playwright](https://playwright.dev/docs/browsers#webkit) |

Urutan yang terukur antara lain `1 → 2 → 3 → 1` untuk tiga swipe searah, `1 → 2 → 1` untuk swipe lalu balik cepat, serta `3 → 1 → 3` untuk loop dua arah. Semua skenario di tabel menyelesaikan transisi yang diharapkan tanpa pembatalan, perpindahan halaman, atau area track kosong berdasarkan sampel geometri per frame.

Enam pemeriksaan regresi tambahan di Firefox juga lulus, termasuk drag mouse dan klik indikator slide sesudah drag. [Regresi Firefox](../header-navigation-firefox-slider-20261126/rapid-wheel-regression/slider-firefox.json)

## Source dan backup

File yang diubah adalah `resources/views/components/slider/desktop/phoenix-slider-vertical-desktop.blade.php`. Source yang ditelusuri mencakup `app/View/Components/PhoenixSlider.php`, template slider vertikal aktif, dan runtime Splide 4.1.4. [Manifest backup](source-backup-20261126_135720/manifest.json)

Memori proyek Header Navigation 16 Oktober di `E:\AI\Memories` dan laporan slider sebelumnya memberi konteks. Graphify dipakai untuk penelusuran dengan query `PhoenixSlider phoenix-slider-vertical-desktop CoverImage slider wheel homepage` dalam mode baca saja. Pengujian browser memakai route publik `/home`. Pemeriksaan sintaks PHP dan `git diff --check` lulus.
