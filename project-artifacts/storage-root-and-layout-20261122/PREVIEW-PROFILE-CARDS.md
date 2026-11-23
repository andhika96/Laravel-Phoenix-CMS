# Preview kartu profil Storage Settings

Kedua preview memakai layout halaman yang sudah disetujui, termasuk breadcrumb, pencarian di samping Tambah profil, dan tab serta filter di panel profil.

- **Ringkasan koneksi.** Identitas dan switch berada di atas. Lokasi tampil tanpa kotak internal. Hasil tes tampil sebagai label teks dan ikon dengan warna status, dengan waktu di sisi kanan. Footer memisahkan Test Connection dan Lihat profil. [Desktop](images/profile-cards-ringkasan-desktop.png) · [Mobile](images/profile-cards-ringkasan-mobile.png)
- **Detail koneksi.** Identitas mempunyai area tersendiri. Lokasi dan Koneksi disusun sebagai dua baris dengan label dan nilai sejajar. Dua tindakan berada di footer dengan lebar seimbang. [Desktop](images/profile-cards-detail-desktop.png) · [Mobile](images/profile-cards-detail-mobile.png)

Referensi tata letak kartu berasal dari [Integrations — Untitled UI](https://dribbble.com/shots/25828596-Integrations-Untitled-UI) dan [AI Workspace Integrations & Connectors Dashboard](https://dribbble.com/shots/27525287-AI-Workspace-Integrations-Connectors-Dashboard-Morn). Struktur disesuaikan dengan data storage dan tema Phoenix.

## Verifikasi

Kedua alternatif berjalan di browser Chromium pada viewport 320, 390, 1024, dan 1600 px. Pengujian memeriksa ukuran kontrol switch 44 px, kartu tanpa overflow horizontal, pencarian dan filter, tab, status tes pada data contoh, modal detail, dan pembatalan aktivasi. Uji browser membatasi permintaan ke GET dan HEAD. Nilai hasil Test Connection dan profil aktif di gambar berasal dari fixture sandbox.

[QA Ringkasan](qc/profile-cards-ringkasan-preview.json) · [QA Detail](qc/profile-cards-detail-preview.json)

## Source dan backup

Source yang dibaca meliputi view Blade Storage Settings, detail dan konfirmasi, serta CSS Storage Settings. Graphify explain menemukan referensi Blade ke breadcrumb, Vue, dan komponen modal sebagai relasi EXTRACTED. Memori Phoenix mengarahkan pekerjaan ke alur preview sebelum implementasi.

Perubahan ada di skrip dan CSS preview dalam project-artifacts. Skrip preview sebelumnya dicadangkan dengan penanda profile_card_preview. Pemeriksaan hash mengonfirmasi file UI CMS asli dan graph masih cocok. Pembaruan Graphify tetap dilakukan manual.
