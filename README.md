# Lost & Found

Website untuk melaporkan, mencari, dan mengklaim barang hilang dan temuan di lingkungan kampus UIN Syarif Hidayatullah Jakarta. Dibuat oleh **Kelompok 6 Rekayasa Perangkat Lunak 3D**.

## Sinopsis

**Lost & Found** adalah aplikasi web layanan barang hilang dan temuan untuk lingkungan kampus UIN Syarif Hidayatullah Jakarta. Aplikasi ini menghubungkan orang yang menemukan barang, orang yang kehilangan barang, dan satpam yang menyimpan barang tersebut, dalam satu sistem yang tercatat dan bisa dilacak.

### Fitur utama

- **Registrasi dengan email kampus.** Hanya email `@mhs.uinjkt.ac.id` dan `@uinjkt.ac.id` yang bisa mendaftar, dan akun aktif setelah tautan verifikasi di email dibuka.
- **Laporan barang hilang dan temuan.** Civitas mengisi data barang, lokasi, dan tanggal. Laporan temuan wajib disertai foto.
- **Katalog publik.** Siapa pun bisa melihat, mencari, dan memfilter barang berdasarkan kategori tanpa login. Kontak pelapor tidak ditampilkan.
- **Verifikasi dan penyimpanan di loker.** Satpam memeriksa laporan temuan, lalu menerima atau menolaknya. Barang yang diterima disimpan di loker bernomor.
- **Klaim dengan bukti.** Pemilik mengajukan klaim dengan ciri khusus barang dan foto bukti.
- **Validasi klaim dan notifikasi WhatsApp.** Satpam menyetujui atau menolak klaim, dan pengklaim langsung diberi tahu lewat WhatsApp.
- **Konfirmasi penjemputan.** Setelah barang diserahkan, loker dikosongkan dan status laporan menjadi selesai.
- **Berbagi informasi.** Informasi barang di katalog bisa dibagikan.

## Peran

| Peran | Bisa melakukan |
|---|---|
| Pengunjung | Melihat katalog dan berbagi informasi barang |
| Civitas | Membuat laporan hilang dan temuan, mengklaim barang, melihat laporan dan klaim sendiri |
| Satpam | Memverifikasi laporan, mengelola loker, memvalidasi klaim, mengonfirmasi penjemputan |

## Teknologi

Node.js, Express 5, MySQL, JWT, React, Vite.

## Status

- ✅ Source ready
- ✅ Schema ready
- ⬜ Staging: lihat branch `staging`
- ⬜ Production: lihat branch `Deploy`

Branch `main` menjalankan sistem secara lokal. Versi online ada di branch `staging` (https://lnf-staging.vercel.app) dan `Deploy` (https://lnf-live.vercel.app).

## Menjalankan secara lokal

```bash
cd backend
npm install
# salin .env.example menjadi .env lalu isi
node scripts/importSchema.js
npm run dev
```
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173. Satpam masuk lewat `/petugas`.

## Dokumentasi lengkap

Kebutuhan fungsional, skema database, temuan code review, dan hasil pengujian ada di branch [`dokumentasi-lama`](../../tree/dokumentasi-lama).

## Tim

Faiz Abyakta Santoso, Fandy Ahmad Fahrezy, Muhammad Ghassan Dzul Hannan, Yazid Dio Alamgir.
