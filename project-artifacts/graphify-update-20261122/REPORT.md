# Pembaruan Graphify Laravel 13 Phoenix

22 November 2026. Pembaruan manual menggunakan Graphify 0.9.88 dan ekstraksi AST lokal. Cakupan dibandingkan dengan manifest aktif 17 November. Sebanyak 105 file kode diekstrak ulang, empat file stylesheet atau konfigurasi ditambahkan sebagai metadata, dan enam jalur route yang sudah dihapus dikeluarkan dari graf.

| Ukuran graf | Sebelum | Sesudah |
| --- | ---: | ---: |
| Node | 21.355 | 21.767 |
| Relasi | 37.737 | 38.853 |

Graf akhir memuat 1.570 komunitas. Sebanyak 20.539 node pada source yang tidak berubah mempertahankan ID dan lokasi sumbernya. Manifest diverifikasi terhadap 1.708 file kode dan 79 file metadata.

## Cakupan yang diperiksa

- Pemisahan route web dan API v1, termasuk penggunaan route File Manager bersama. [Jalur API File Manager](path-api-file-manager.txt)
- Jalur Storage Settings dari route Awesome Admin ke controller, view Blade, dan Vue. Pemeriksaan 20 referensi literal juga mencakup stylesheet, Notice, breadcrumb, dan partial modal. [Jalur Storage Settings](path-storage.txt) · [Bukti baris sumber](literal-scope.json)
- 23 metode dan properti terhitung Vue diindeks dari AST Options API. `isActiveRevision()` dapat ditemukan pada baris 155 dan dipanggil oleh `canActivate()`. [Graphify explain](explain-storage-toggle.txt)
- Service StorageProfiles dan MediaAdapter serta helper sidebar V2 diperiksa lewat query graf. [Query storage](query-storage.txt) · [Query sidebar V2](query-sidebar-v2.txt)

## Integritas dan provenance

- Verifikasi akhir menemukan nol ID duplikat, nol relasi putus, dan nol selisih hash manifest. Dalam pemrosesan delta, 37 stub impor disisihkan untuk mempertahankan lokasi sumber yang sudah diketahui. Sebanyak 42 relasi keliru ke metode itu sendiri dikeluarkan setelah pengecekan baris panggilan di PHP. Enam self-loop dari snapshot awal masih tercatat, dengan nol self-loop baru. [Bukti akhir](final-structural-qc.json) · [Pemeriksaan AST](ast-provenance-qc.json)
- Relasi berdasarkan confidence berjumlah 37.493 `EXTRACTED`, 1.359 `INFERRED`, dan satu `AMBIGUOUS`. Relasi inferensi dan ambigu tetap memerlukan pemeriksaan source saat dipakai untuk mengambil keputusan. Beberapa partial Blade dan route berbasis deklarasi tersedia sebagai node file dengan relasi literal.
- Backup 16 file output awal diperiksa dengan SHA-256. Backup iterasi juga berada di folder ini. File aplikasi di luar artifact, Git HEAD, dan staged diff telah diperiksa terhadap baseline. [Manifest backup awal](backup-manifest.json.bak_20261122_133953_scope_verification) · [Ringkasan mesin](verification.json)
- Source yang dipindai mengikuti `.graphifyignore` dan pengecualian Phoenix untuk backup, artifact, dependency, output build, cache, dan file sensitif. Partial Blade aktif di `resources/views/awesome_admin/storage` disertakan terpisah karena nama foldernya sama dengan direktori runtime yang dikecualikan. Scan mempertahankan konfigurasi integrasi CKFinder milik proyek dalam cakupan source.
- Memori drive E tidak tersedia. Panduan incremental Phoenix dari memori Codex di drive C digunakan dan diperiksa terhadap `.graphifyignore`, manifest aktif, updater pembaruan 17 November, dan source sekarang.

## Output

- [Data graf](../../graphify-out/graph.json)
- [Visualisasi offline](../../graphify-out/graph.html)
- [Laporan komunitas Graphify](../../graphify-out/GRAPH_REPORT.md)
- [Manifest kode](../../graphify-out/manifest.json) · [Manifest metadata](../../graphify-out/metadata-manifest.json)

Pemeriksaan berada pada tingkat source statis dan integritas graf. Visualisasi memakai salinan JavaScript lokal.
