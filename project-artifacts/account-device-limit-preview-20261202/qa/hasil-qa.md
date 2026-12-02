# Hasil QA preview batas perangkat Phoenix — 2 Desember 2026

## Privacy & Security Settings

- Menempatkan **Maximum signed-in devices per account** tepat di bawah **Enable Rate Limit Signup** dalam preview `/awesome_admin/config`.
- Chromium memverifikasi tujuh pengaturan dari bagian tersebut, termasuk modal informasi **Management Menu Version**, perubahan status **Offline Reason**, dan nilai contoh rate limit.
- Nilai **3** merupakan contoh. **Submit** dan Enter pada input menerima bilangan bulat positif. Percobaan menyimpan 0 menampilkan pesan validasi dan memakai batas tersimpan ketika simulasi login dibuka.

## Batas khusus per akun dan alur login

- Akun contoh Dina memakai batas khusus 2 saat default situs naik ke 5. Raka mewarisi 5. Memilih **Gunakan default situs** mengembalikan batas Dina ke 5.
- Pada 3 dari 3 sesi, simulasi menampilkan daftar sesi dengan perangkat, aktivitas, perkiraan lokasi, dan fallback lokasi. Membatalkan modal mempertahankan pilihan. Mengonfirmasi perangkat yang dipilih menampilkan pemberitahuan sukses serta 3 dari 3 sesi, termasuk perangkat baru.
- Pada 3 dari 2 sesi, dua perangkat perlu dikonfirmasi keluar agar sesi baru dapat dibuat. Simulasi login langsung berhasil jika slot tersedia, termasuk saat batas dinaikkan ketika daftar sedang ditampilkan.
- Uji browser lokal mencakup lebar preview 1.024, 736, dan 320 piksel serta mode terang dan gelap. Percobaan terakhir melaporkan nol error console dan nol permintaan ke aplikasi Phoenix. Screenshot yang diperiksa meliputi pengaturan desktop, daftar sesi desktop, dan modal konfirmasi di seluler.

## Rujukan dan berkas

- Source aktif yang diperiksa meliputi `resources/views/awesome_admin/awesome_admin_config.blade.php`, `routes/web/route_awesome_admin.php`, dan controller terkait konfigurasi dan akun. Lokasi penempatan diverifikasi langsung dari Blade.
- Graphify dipakai sebagai peta melalui `graphify query 'Awesome_Admin_Config_Controller Site_Config Awesome_Admin_User_Controller' --budget 950`. Snapshot graph mendahului revisi beberapa berkas konfigurasi. Pembaruan graph menunggu instruksi manual.
- `E:\AI\Memories` tak tersedia dalam sesi ini. Registri `MEMORY.md` dan catatan rollout Phoenix di folder memori Codex pada drive C memberi konteks preview terdahulu serta cakupan sesi browser dan aplikasi.
- Referensi visual untuk pengelompokan pengaturan akun dan aksi keamanan. [SaaS Security Settings](https://dribbble.com/shots/27470081-SaaS-Security-Settings-Dashboard-UI) · [Account Security](https://dribbble.com/shots/21227631-Account-Security-UX-Setting)
- Berkas preview terdapat di folder induk hasil QA. Script `check-preview.js`, salinan render, dan tangkapan layar berada di folder ini. Backup preview dan berkas pengujian yang diperbarui tersimpan di `qa/backups` dengan timestamp dan checksum yang diperiksa sebelum perubahan.
- Verifikasi JavaScript memakai parser Node. Verifikasi interaksi memakai Playwright CLI dengan Chrome pada render preview lokal. Seluruh akun dan sesi dalam uji ini memakai data contoh. Tahap ini sebatas preview.
