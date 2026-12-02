# Device Limit di Firefox — 2 Desember 2026

Enam skenario end-to-end lulus di Firefox 159.0 yang dijalankan dengan Playwright pada situs Laravel 13 Phoenix di Laragon. Pengujian memakai akun sementara dan profil browser terisolasi. Log browser mencatat nol error JavaScript yang tidak tertangani. [Hasil pengujian](hasil-browser.json)

## Batas default

- Field di **Privacy & Security Settings** menampilkan batas situs **3**. Satu sesi Firefox dan dua sesi aplikasi API v1 mengisi ketiga slot.
- Percobaan login keempat dari Firefox membuka daftar pemilihan dengan teks **3 of 3 active sessions**. Permintaan ke halaman akun dari browser baru menerima HTTP 401 sebelum pemilihan selesai. Membatalkan langkah ini mempertahankan akses sesi yang sudah masuk. [Tampilan kuota penuh](default-quota-full.png)

## Modal Device Limit per akun

- **Device Limit** tampil tepat di kanan **Edit** pada kolom **Options**. Modal memuat akun sesuai baris yang diklik.
- **Cancel** membuang isian batas 2. Setelah **Save**, membuka ulang modal menampilkan batas khusus **2**. Mengembalikan akun ke **Use site default** memungkinkan login ketiga sesuai batas situs. [Tampilan modal](manage-user-device-limit-modal.png)

## Login penuh, pencabutan sesi, dan pesan sukses

- Untuk akun dengan batas **2**, Firefox menampilkan daftar **2 of 2 active sessions** dan dialog peninjauan. Setelah memilih sesi Firefox lama dan menekan **Sign out and continue**, Dashboard di browser baru menampilkan **The selected devices were signed out. You are now signed in.** [Pesan sukses Dashboard](dashboard-success-web-replacement.png)
- Sesi Firefox yang dipilih menerima HTTP 401 pada halaman terlindungi dan diarahkan ke login saat halaman itu dibuka kembali. Sesi kedua pada akun yang sama dan sesi baru menerima HTTP 200.
- Skenario terpisah membuktikan token aplikasi Passport terpilih menerima HTTP 401. Pengujian juga mencakup mode gelap pada lebar 320 piksel, fokus pada **Back** di dialog peninjauan, dan satu login berhasil dari dua permintaan bersamaan untuk slot terakhir. [Dialog konfirmasi gelap](confirm-login-mobile-dark.png)

## Berkas dan cakupan

- Skrip QA `check-local-browser.cjs` menambahkan pemeriksaan batas default melalui browser dan verifikasi pencabutan sesi Firefox. Skrip tersebut dan laporan QA sebelumnya dicadangkan dengan timestamp serta checksum. [Backup QA](backups/)
- Memori Codex pada drive C memberi konteks sesi file dan Passport. Folder memori proyek di drive E tidak tersedia. Source Laravel tidak memerlukan perubahan untuk uji ini. Pembaruan Graphify menunggu instruksi manual.
- Akun uji, baris sesi, dan token Passport sementara sudah dihapus oleh fixture QA. Runtime Firefox QA berukuran sekitar 375 MB masih tersedia di `browser-runtime`. Shell menolak pembersihan folder dengan pesan `blocked by policy`. Screenshot dan log pengujian tersimpan di folder ini.
