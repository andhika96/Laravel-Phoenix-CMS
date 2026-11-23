# Penyempurnaan jarak kartu Storage Settings

Desain tetap memakai area status dan tindakan koneksi di bagian bawah. Padding serta jarak nama, jenis storage, lokasi, dan area koneksi diselaraskan. Lokasi dan Lihat profil, serta area koneksi, berada pada ketinggian yang sama pada kartu dalam satu baris. Pada viewport 320 px, waktu tes tampil utuh di bawah status dan tombol agar tetap terbaca.

[Close-up](images/profile-cards-koneksi-rapi-closeup.png) · [Desktop](images/profile-cards-koneksi-rapi-desktop.png) · [Mobile](images/profile-cards-koneksi-rapi-mobile.png) · [Mobile 320 px](images/profile-cards-koneksi-rapi-mobile-320.png)

Referensi Dribbble meliputi [Integrations settings — Surfe UI](https://dribbble.com/shots/22965885-Integrations-settings-Surfe-UI) untuk penempatan switch di bagian identitas, dan [Vulto Marketplace UI](https://dribbble.com/shots/25815656-Vulto-Marketplace-UI-Design) untuk pemisahan informasi dan tindakan. Preview menggunakan elemen dan warna tema Phoenix.

Chrome memverifikasi viewport 320, 390, 1024, dan 1600 px, termasuk perataan baris path dan area koneksi, overflow, target switch 44 px, buka detail profil, pembatalan aktivasi, filter, dan pencarian. [Bukti QA](qc/profile-cards-koneksi-rapi-preview.json)

File yang diperiksa meliputi Blade dan CSS Storage Settings serta skrip dan CSS preview sebelumnya. Graphify explain mengonfirmasi relasi EXTRACTED ke Vue, breadcrumb, dan modal. Memori Phoenix dipakai untuk menjaga alur preview. Skrip preview lama dicadangkan dengan penanda `card_spacing`. Perubahan hanya berada di project-artifacts. Hash source UI CMS dan graph diperiksa kembali dan keduanya masih cocok dengan versi awal.
