# Simulasi top bar di Live Preview

26 November 2026 · Laravel 13 Phoenix

Sebelum perbaikan, Firefox mengukur header Fixed di `0–92px` dan top bar di `0–80px`. Logo dan menu header transparan bertumpuk dengan bar. Live Preview sekarang menempatkan Fixed di bawah batas bawah top bar yang masih terlihat. Saat bar keluar dari viewport, header Fixed kembali ke `0px`. Aturan CSS dimuat oleh iframe Live Preview.

## Hasil Firefox 161.0

| Mode | Saat halaman di atas | Setelah scroll 40px | Setelah top bar keluar dari viewport |
| --- | --- | --- | --- |
| Fixed | Header mulai di `80px`. | Header mulai di `40px`. | Header menempel di `0px`. |
| Sticky | Header mulai di `80px`. | Header mulai di `40px`. | Header menempel di `12px`, sesuai Sticky Offset yang diuji. |
| Stay | Header mulai di `80px`. | Header mulai di `40px`. | Header ikut tergulir keluar. Pada scroll `240px`, batas atasnya di `-160px`. |

Firefox juga menguji Fixed pada preview mobile `430px`, draft yang dirender ulang saat scroll, pilihan **After scroll**, tombol **Reset**, dan posisi Fixed saat simulasi dimatikan. Perubahan simulasi menghasilkan payload konfigurasi editor yang identik. Verifikasi memakai draft di Live Preview.

[Pengukuran sebelum perbaikan](before-fix/results.json) · [Pengukuran akhir](after-fix/results.json) · [Tangkapan Fixed dengan simulasi aktif](after-fix/fixed-page-top.png)

## Source, cadangan, dan pemeriksaan

- File yang diperbarui ialah `public/assets/js/awesome-admin-header-navigation-fullscreen.js` dan `public/assets/css/header-navigation/awesome-admin-header-navigation-preview.css`. SHA-256 kedua cadangan diverifikasi. [Manifest cadangan](source-backups.json)
- Penelusuran membaca runtime header bersama, CSS posisi frontend, Blade preview, dan tes Header Navigation. Memori yang dirujuk ialah `E:\AI\Memories\20261016-162621-phoenix-header-navigation-refined-polish-handoff.md`. Pengukuran awal dari pekerjaan blur dipakai sebagai konteks dan direproduksi ulang di Firefox.
- Graphify dipakai baca saja dengan `graphify query "headerPreviewSimulation updatePreviewViewport renderPreview insertDraft resetPreview headerPreviewPage header-navigation-fullscreen.js" --budget 620`. Pembaruan mengikuti instruksi manual.
- Pemeriksaan sintaks JavaScript dan `git diff --check` lulus. PHPUnit meluluskan 40 tes dan 350 assertions. [Hasil PHPUnit](phpunit.txt)
