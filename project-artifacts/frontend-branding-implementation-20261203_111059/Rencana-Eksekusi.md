# Rencana implementasi Branding Frontend

Desain disetujui dari `project-artifacts/branding-frontend-preview-20261203_105625/branding-frontend.html`.

1. Tambahkan mode dan file logo frontend di `site_config`. Simpan melalui aksi admin khusus dan gunakan penyimpanan aset publik Phoenix.
2. Terapkan panel di bawah Branding Sidebar dengan mode Nama situs dan Logo, penggantian file, batal, simpan, serta preview Desktop, Tablet, dan Mobile.
3. Gunakan cabang render identitas frontend yang sama di Live Preview Header Navigation dan header publik. Setelan lama memakai Nama situs.
4. Buktikan isolasi data, validasi, pemuatan aset publik, dan kesamaan render melalui PHPUnit serta Chrome pada database dan storage QA. Terapkan migration terkait di database Laragon lokal setelah backup dan verifikasi.
