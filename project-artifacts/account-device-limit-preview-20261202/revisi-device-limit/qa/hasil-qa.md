# Hasil QA revisi Device Limit — 2 Desember 2026

## Kolom Options

- Preview dibuka di **Manage User**. Pada kedua baris contoh, **Device Limit** adalah aksi berikutnya tepat di kanan **Edit** pada kolom **Options**.
- Posisi mengikuti tabel aktif di `resources/views/awesome_admin/awesome_admin_user.blade.php:300` dan aksi `modalEditUser(info.id)` pada baris 347. Rute daftar diperiksa di `routes/web/route_awesome_admin.php:241`.
- Tautan **Kelola batas khusus per akun** di preview **Privacy & Security Settings** mengarah ke **Manage User**.

## Modal Device Login Limit

- Masing-masing aksi membuka dialog terpisah. **Edit User** ditampilkan sebagai ringkasan data contoh. **Device Login Limit** memakai nama akun dari baris yang diklik.
- Chrome memverifikasi **Cancel**, Escape, pengembalian fokus ke aksi pembuka, penolakan angka pecahan, penyimpanan batas khusus Dina, pewarisan default bagi Raka, dan pengembalian Dina ke aturan default.
- Pengujian regresi mencakup default situs, daftar sesi saat penuh, pembatalan, konfirmasi, dan login saat slot tersedia. Pengujian selesai dengan kode keluar 0, tanpa error browser atau permintaan ke Phoenix.
- Tampilan diperiksa pada lebar preview 1.024, 736, dan 320 piksel, termasuk modal batas dengan input dan tombol yang terlihat pada mode gelap.
- Referensi untuk dialog yang dibuka dari baris akun. [Change User Role Modal in Admin Panel](https://dribbble.com/shots/26936163-Change-User-Role-Modal-in-Admin-Panel-Web-UI)

## Berkas dan cakupan

- `batas-perangkat-phoenix-v2.html` dan berkas QA merupakan revisi baru. Preview pertama berfungsi sebagai salinan pembanding. Source aplikasi diperiksa secara statis.
- `check-preview.js` dijalankan melalui Playwright CLI memakai Chrome lokal. Tangkapan layar yang diperiksa ada di folder ini.
- Graphify dipakai sebagai peta melalui `graphify query 'Awesome_Admin_User_Controller modalEditUser Manage User' --budget 560`. Pembaruan graph menunggu instruksi manual.
- Folder memori proyek di drive E tidak tersedia. Registri dan ringkasan rollout di drive C memberi konteks pola modal Phoenix dan pengembalian fokus.
