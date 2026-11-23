# Jarak tab dan filter di preview mobile

Pratinjau Storage Settings memakai jarak horizontal 20 px antara tab terakhir dan filter tipe storage pada layar hingga 575 px. Filter tetap sejajar di kanan tab. Chrome mengukur lebar filter 73 px pada viewport 320 px dan 104 px pada viewport 390 px. Kedua ukuran lolos uji perataan, pencarian, filter, tab, dan overflow. Layout desktop juga lolos pemeriksaan pada 1024 dan 1600 px.

[320 px](images/profile-cards-jarak-tab-mobile-mobile-320.png) · [390 px](images/profile-cards-jarak-tab-mobile-mobile.png) · [Data QA](qc/profile-cards-jarak-tab-mobile-preview.json)

Blade Storage Settings dicek melalui relasi EXTRACTED Graphify. CSS toolbar preview dan skrip rendering ditinjau terhadap source tersebut. Perubahan berada di `profile-card-spacing-preview.css` dan `manage-users-header-preview.cjs`, yang dicadangkan dengan penanda `mobile_tab_gap`. Memori Phoenix dipakai untuk mempertahankan alur preview. Hash source UI CMS dan graph sama dengan versi sebelum pekerjaan.
