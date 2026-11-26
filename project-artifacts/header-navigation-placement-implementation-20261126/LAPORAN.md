# Header placement dan outer background

26 November 2026 · Laravel 13 Phoenix

**Behavior → Header placement** menyediakan **Above content** dan **Overlay content** untuk Sticky dan Stay. Above menjadi default. Konfigurasi Sticky lama yang sudah memakai transparansi sebelum scroll dibaca sebagai Overlay agar tampilan yang tersimpan tetap berlaku sampai pengguna memilih placement sendiri.

**Layout → Outer header background** muncul pada Above content dengan **Background follows container** aktif. **Match first section** membaca warna dasar section pertama, lalu memakai warna halaman sebagai fallback. **Custom color** dipakai sesuai nilai pilihan. Saat Sticky menempel, area warna di posisi awal tetap bergulir bersama halaman. Overlay menarik latar section ke belakang header dan menyediakan ruang bagi isinya. Pada slider homepage, ruang tersebut diterapkan ke caption.

Live Preview dan frontend memakai renderer, CSS posisi dan warna, serta runtime pengukuran header yang sama. **Preview options → First section** memilih contoh Hero banner atau Page content. Warna Match mengikuti section yang sedang ditampilkan.

## Pengujian

| Konfigurasi | Awal konten di Live Preview dan /home | Saat scroll 220px |
| --- | --- | --- |
| Sticky · Above | 104px dalam fixture dengan offset 12px | Header menempel di 12px. Area warna awal ikut keluar. |
| Stay · Above | 92px pada fixture | Header ikut keluar layar. |
| Sticky · Overlay | 0px, dengan isi di bawah header | Header menempel di 12px. |
| Stay · Overlay | 0px, dengan isi di bawah header | Header ikut keluar layar. |

- Firefox 161.0 menyimpan empat konfigurasi melalui **Save changes**, kemudian membuka `/home` dan `/article`. Custom `#392C59` cocok di semua permukaan dalam skenario uji. Match menghasilkan `#152822` untuk hero `/home` dan `#F8FAFB` pada warna yang dicat template artikel. Putaran penuh menangkap perbedaan kalkulasi alat ukur pada artikel karena pembungkusnya transparan. Uji terfokus memakai warna section yang benar-benar dicat. [Matriks Firefox](firefox-live-2/results.json) · [Verifikasi Match](firefox-live-match-confirmed/results.json)
- Verifikasi konfigurasi awal mencakup raw JSON, status aktif, timestamp, serta konfigurasi yang dimuat ulang oleh editor.
- Uji regresi Firefox mencakup Fixed, Sticky, dan Stay dengan simulasi top bar, Reset, dan preview Fixed mobile. [Hasil regresi](firefox-top-bar-regression/results.json)
- PHPUnit meluluskan 47 tes dan 397 assertions. Pemeriksaan sintaks JavaScript, PHP, dan `git diff --check` lulus. Pengujian penyimpanan dan parity memakai viewport desktop. [Hasil PHPUnit](phpunit.txt)

## Source, konteks, dan cadangan

- File utama yang dibaca mencakup enam layout frontend, archive artikel, Blade dan CSS Live Preview, renderer header bersama, normalizer, komponen slider, serta editor JS. [Preview yang disetujui](../header-navigation-placement-preview-20261126/index.html)
- Memori proyek `E:\AI\Memories\20261016-162621-phoenix-header-navigation-refined-polish-handoff.md` memberi acuan UI. Penelusuran lokasi memakai Graphify baca saja dengan query `FrontendHeaderNavigationConfigNormalizer cssVariables frontend_menu_dropdown headerNavigation previewPage homepage`. Source dan pemeriksaan browser menjadi acuan perilaku.
- Daftar file yang dimodifikasi dan salinan awal dengan SHA-256 tersedia di dua manifest. [Backup renderer dan runtime](source-backups.json) · [Backup editor](editor-backup_20261126_160120/manifest.json)
