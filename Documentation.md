# Dokumentasi Lost & Found

Dokumentasi teknis aplikasi Lost & Found, Kelompok 6 Rekayasa Perangkat Lunak 3D, UIN Syarif Hidayatullah Jakarta.

## 1. Repositori dan lingkungan

https://github.com/ghassanmygit/lostundfound

| Branch | Isi | Lingkungan |
|---|---|---|
| `main` | Versi stabil, berjalan lokal | Lokal |
| `staging` | Versi deploy untuk pengujian (email, foto, dan database online) | https://lnf-staging.vercel.app<br>API: https://lnf-staging-api.vercel.app |
| `Deploy` | Versi production, ditambah fitur riwayat aktivitas satpam | https://lnf-live.vercel.app<br>API: https://lnf-live-api.vercel.app |
| `backend`, `frontend` | Cabang awal pengerjaan | - |

Alur rilis: perubahan diuji di `staging`, lalu digabung ke `Deploy`.

Anggota:

| Nama | NIM |
|---|---|
| Faiz Abyakta Santoso (Ketua) | 1251420135 |
| Fandy Ahmad Fahrezy | 1251420098 |
| Muhammad Ghassan Dzul Hannan | 1251420089 |
| Yazid Dio Alamgir | 1251420097 |

## 2. Kebutuhan fungsional yang dikerjakan

| FR | Nama | Use Case | Status |
|---|---|---|---|
| FR-01 | Autentikasi | UC-01 Registrasi, UC-02 Login | Selesai |
| FR-02 | Manajemen laporan | UC-03 Lapor hilang, UC-04 Lapor temuan | Selesai |
| FR-03 | Katalog dan pencarian | UC-09 (publik, temuan dan hilang) | Selesai |
| FR-04 | Pengajuan klaim | UC-06 | Selesai |
| FR-05 | Validasi klaim | UC-07 | Selesai |
| FR-06 | Manajemen loker | UC-05, UC-08 | Selesai |
| FR-07 | Verifikasi laporan temuan | UC-05 | Selesai |
| FR-08 | Notifikasi WhatsApp | UC-07 | Selesai (saat klaim disetujui atau ditolak) |
| FR-09 | Konfirmasi penjemputan | UC-08 | Selesai |
| FR-10 | Berbagi informasi | UC-09 | Selesai |
| Tambahan | Riwayat aktivitas satpam | - | Selesai (hanya di `Deploy`) |

Fitur tambahan di luar FR:
- Katalog barang hilang (publik, kontak pelapor tidak dikirim).
- Tombol "Sudah ketemu" oleh pemilik laporan hilang.
- Penautan klaim ke laporan hilang (`klaim.id_laporan_hilang`), supaya laporan hilang ikut selesai saat barang diserahkan.
- Kirim ulang tautan verifikasi.
- Halaman login satpam di `/petugas`.
- Halaman riwayat satpam `/satpam/riwayat` (hanya `Deploy`).

## 3. Alur dan status

| Objek | Alur status |
|---|---|
| Laporan temuan | Menunggu Verifikasi → Tersedia atau Ditolak → Diklaim → Selesai |
| Laporan hilang | Dicari → Selesai |
| Klaim | Pending → Disetujui atau Ditolak → Selesai |
| Loker | kosong ↔ terisi |

Aturan penting:
- Registrasi hanya untuk `@mhs.uinjkt.ac.id` dan `@uinjkt.ac.id`. Akun `pending` sampai tautan verifikasi dibuka. Semua pendaftar berperan `civitas`. Akun `satpam` dibuat lewat `backend/scripts/buatSatpam.js`.
- Laporan temuan wajib berfoto dan masuk status Menunggu Verifikasi.
- Satpam memverifikasi dan memilih loker kosong (transaksi dengan penguncian baris), atau menolak dengan alasan wajib.
- Klaim ditolak bila barang tidak Tersedia (404), milik sendiri (403), atau sudah ada klaim Pending yang sama (409).
- Saat klaim disetujui, klaim Pending lain pada barang yang sama otomatis ditolak, dan barang menjadi Diklaim.
- Saat klaim ditolak, barang tetap Tersedia.
- Saat penjemputan dikonfirmasi: loker kosong, laporan dan klaim Selesai, dan laporan hilang terkait ikut Selesai (satu transaksi).
- Kegagalan kirim WhatsApp tidak membatalkan keputusan satpam.

## 4. Arsitektur

Backend berlapis: `routes` → `controllers` → `services` (aturan bisnis dan validasi) → `models` (query berparameter) → database.

| Lapisan | Isi |
|---|---|
| Entry point | `app.js` (CORS, JSON, route, error handler) |
| Routes | `authRoutes`, `laporanRoutes`, `lokerRoutes`, `katalogRoutes`, `klaimRoutes`, `riwayatRoutes` (Deploy) |
| Controllers | auth, laporan, katalog, klaim, verifikasi, validasiKlaim, penjemputan |
| Services | authService, laporanService, katalogService, klaimService, verifikasiService, validasiKlaimService, penjemputanService, waService |
| Models | penggunaModel, laporanModel, lokerModel, klaimModel, katalogModel |
| Utils | validator per fitur, `authMiddleware` (`requireAuth`, `requireRole`), `transaction`, `upload`, `fotoStorage`, `mailer`, `errorHandler`, `appError` |

Layanan pada versi online: Vercel (frontend dan backend), TiDB Cloud (database), Cloudinary (foto), Brevo (email verifikasi), Fonnte (WhatsApp).

## 5. Endpoint API

| Metode dan path | Akses | Fungsi |
|---|---|---|
| `POST /api/auth/registrasi` | Publik | Registrasi |
| `GET /api/auth/verifikasi` | Publik | Verifikasi email |
| `POST /api/auth/kirim-ulang-verifikasi` | Publik | Kirim ulang tautan |
| `POST /api/auth/login` | Publik | Login, mengembalikan token dan role |
| `GET /api/auth/saya` | Login | Profil akun |
| `GET /api/katalog`, `/api/katalog/:id` | Publik | Katalog temuan (`cari`, `kategori`, `halaman`, `batas`) |
| `GET /api/katalog/hilang`, `/hilang/:id` | Publik | Katalog hilang |
| `POST /api/laporan/temuan` | Civitas | Lapor temuan (dengan foto) |
| `POST /api/laporan/hilang` | Civitas | Lapor hilang |
| `GET /api/laporan/saya` | Login | Laporan milik sendiri |
| `POST /api/laporan/:id/ditemukan` | Civitas | "Sudah ketemu" |
| `GET /api/laporan/menunggu` | Satpam | Laporan menunggu verifikasi |
| `POST /api/laporan/:id/verifikasi` | Satpam | Verifikasi dan pilih loker |
| `POST /api/laporan/:id/tolak` | Satpam | Tolak laporan |
| `GET /api/loker/kosong` | Satpam | Loker kosong |
| `POST /api/klaim` | Civitas | Ajukan klaim |
| `GET /api/klaim/saya` | Login | Klaim milik sendiri |
| `GET /api/klaim/pending` | Satpam | Klaim menunggu validasi |
| `POST /api/klaim/:id/setujui`, `/tolak` | Satpam | Putuskan klaim |
| `GET /api/klaim/disetujui` | Satpam | Daftar penjemputan |
| `GET /api/klaim/:id/kandidat-hilang` | Satpam | Laporan hilang pengklaim |
| `POST /api/klaim/:id/serahkan` | Satpam | Konfirmasi penjemputan |
| `GET /api/riwayat/timeline`, `/laporan/:id`, `/hilang`, `/temuan`, `/klaim`, `/ringkasan` | Satpam (Deploy) | Riwayat aktivitas |
| `GET /api/health` | Publik | Cek layanan hidup |

## 6. Skema database

| Tabel | Kolom utama |
|---|---|
| `pengguna` | `id_pengguna`, `nama`, `email` (unik), `password_hash`, `role`, `status_akun`, `no_wa`, `token_verifikasi` |
| `laporan` | `id_laporan`, `id_pelapor`, `jenis_laporan`, `nama_barang`, `kategori`, `deskripsi`, `lokasi_penitipan`, `lokasi_terakhir`, `kontak`, `tanggal`, `foto_barang`, `status`, `alasan_penolakan` |
| `loker` | `id_loker`, `nomor_loker` (unik, L-01 sampai L-20), `status` |
| `penempatan_loker` | `id_penempatan`, `id_laporan`, `id_loker`, `id_satpam`, `tanggal_masuk`, `tanggal_keluar` |
| `klaim` | `id_klaim`, `id_laporan`, `id_laporan_hilang`, `id_pengklaim`, `id_validator`, `foto_bukti`, `ciri_khusus`, `status`, `alasan_penolakan`, `tanggal` |

Kategori barang: elektronik, dokumen & buku, pakaian & aksesoris, wadah makanan & minuman, lainnya.
Skema lengkap: `backend/database/schema.sql`.

## 7. Menjalankan

**Lokal** (dari folder `backend/`):
```bash
npm install
# salin .env.example menjadi .env lalu isi (DB_NAME = lostundfound)
node scripts/importSchema.js
npm run dev
```
Frontend (folder `frontend/`): `npm install` lalu `npm run dev`, buka http://localhost:5173. Vite meneruskan `/api` dan `/uploads` ke http://localhost:3001. Satpam masuk lewat `/petugas`.

**Variabel lingkungan backend**

| Variabel | Keterangan |
|---|---|
| `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Koneksi MySQL |
| `DB_SSL` | `true` untuk TiDB Cloud, kosong untuk lokal |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Kunci dan masa berlaku token (server berhenti bila `JWT_SECRET` atau `DB_NAME` kosong) |
| `ALLOWED_EMAIL_DOMAINS` | Domain email kampus, dipisah koma |
| `APP_BASE_URL`, `FRONTEND_URL` | Dasar tautan verifikasi dan asal CORS |
| `CLOUDINARY_URL`, `CLOUDINARY_FOLDER` | Foto (kosong = folder `uploads/`) |
| `BREVO_API_KEY`, `MAIL_FROM_EMAIL`, `MAIL_FROM_NAME` | Email (kosong = tautan dicetak di terminal) |
| `FONNTE_TOKEN` | WhatsApp (kosong = pesan dicetak sebagai `[WA-SANDBOX]`) |

Frontend: `VITE_API_URL` (kosong = lewat proxy Vite).

**Online** (`staging` dan `Deploy`): frontend dan backend sebagai dua proyek Vercel terpisah. Basis data TiDB Cloud dibuat dengan `node scripts/importSchema.js`. Di `Deploy`, jalankan juga `node scripts/backfillRiwayat.js` (aman diulang) untuk mengisi riwayat dari data lama.

## 8. Pengujian

Pengujian manual API dengan cURL (lingkungan awal Windows, Node.js, MySQL 8.0). Total **92 kasus uji (TC)**; TC-07 sudah tidak berlaku sejak login ditambahkan, jadi 91 aktif. Kategori TC: Normal, Invalid, Edge. Baris bertanda † dijalankan ulang 24 November 2026 di Linux dengan MariaDB dan kode final.

| FR | Jumlah TC | Yang diuji |
|---|---|---|
| FR-01 | 13 | registrasi, verifikasi, login, token |
| FR-02 | 24 | lapor temuan, lapor hilang, laporan saya |
| FR-07 | 16 | verifikasi dan penolakan, loker terisi, hak akses |
| FR-03 | 16 | katalog, pencarian, paging, kolom publik |
| FR-04 | 9 | pengajuan klaim |
| FR-05 | 5 | validasi klaim |
| FR-09 | 5 | penjemputan |
| Tambahan | 4 | privasi kontak, "Sudah ketemu" |

### Kasus uji penting

| TC | FR | Kategori | Skenario | Hasil |
|---|---|---|---|---|
| TC-L01 | FR-01 | Normal | Registrasi email kampus valid | 201, `statusAkun` = `pending` |
| TC-L06 | FR-01 | Invalid | Registrasi `x@gmail.com` | 400, "Gunakan email resmi kampus yang valid" |
| TC-L09 | FR-01 | Invalid | Login sebelum verifikasi | 403, "Akun belum aktif..." |
| TC-L12 | FR-01 | Edge | Email berisi SQL injection | 400, tabel `pengguna` tidak berubah |
| TC-L13 | FR-01 | Edge | Token palsu `abc.def.ghi` | 401, "Sesi tidak valid..." |
| TC-01 | FR-02 | Normal | Lapor temuan valid + foto | 201, status "Menunggu Verifikasi" |
| TC-06 | FR-02 | Invalid | Foto 6 MB | 400, "Ukuran foto maksimal 5 MB" |
| TC-08 | FR-02 | Edge | `namaBarang='; DROP TABLE laporan; --` | 201, disimpan sebagai teks, tabel utuh |
| TC-10b | FR-02 | Edge | `namaBarang` 101 karakter | 400, "Nama barang maksimal 100 karakter" |
| TC-13 | FR-02 | Edge | Token akun A, `idPengguna` akun lain di form | 201, tersimpan atas nama pemilik token |
| TC-H05 | FR-02 | Invalid | Satpam melapor hilang | 403, "Anda tidak punya akses ke fitur ini" |
| TC-T01a | FR-02 | Edge | Ketik 151 huruf di kolom lokasi penitipan | Kolom menolak huruf ke-151 (`maxLength` 150). Production, 29 Des 2026 |
| TC-T01b | FR-02 | Edge | Kirim 151 huruf dengan `maxlength` dihapus lewat DevTools | 400, "Validasi gagal", errors: "Lokasi penitipan maksimal 150 karakter". Production, 29 Des 2026 |
| TC-T02 | FR-02 | Edge | Kirim 150 huruf di kolom lokasi penitipan | Laporan tersimpan. Production, 29 Des 2026 |
| TC-V02 | FR-07 | Normal | Verifikasi laporan ke loker 1 | 200, status "Tersedia" |
| TC-V05 | FR-07 | Invalid | Verifikasi ulang laporan yang sudah diproses | 409, "Laporan sudah diproses (status: Tersedia)" |
| TC-V06 | FR-07 | Invalid | Pilih loker yang sudah terisi | 409, "Loker sudah terisi. Pilih loker lain" |
| TC-V11 | FR-07 | Invalid | Tolak tanpa alasan | 400, "Alasan penolakan wajib diisi" |
| TC-K06 | FR-03 | Normal | Katalog tanpa token | 200, tanpa `idPengguna` dan `kontak` |
| TC-K13 | FR-03 | Edge | `?cari=' OR '1'='1` | 200, data kosong, tidak ada baris bocor |
| TC-K14 | FR-03 | Edge | `?cari=%` dan `?cari=_` | `%` dan `_` dianggap teks biasa |
| TC-KL03 | FR-04 | Invalid | Klaim barang yang dilaporkan sendiri | 403 |
| TC-KL07 | FR-04 | Normal | Klaim valid | 201, status `Pending` |
| TC-KL08 | FR-04 | Invalid | Klaim ganda saat masih Pending | 409 |
| TC-KL14 | FR-05 | Normal | Setujui klaim Pending | 200, status `Disetujui` |
| TC-KL15 | FR-05 | Invalid | Setujui klaim yang sudah diproses | 409 |
| TC-KL12 | FR-09 | Invalid | Serahkan klaim yang masih Pending | 409 |
| TC-KL17 | FR-09 | Invalid | `idLaporanHilang` milik akun lain | 400, seluruh transaksi dibatalkan |
| TC-KL18 | FR-09 | Normal | Serahkan dengan laporan hilang milik pengaju | 200, klaim, temuan, dan hilang `Selesai`, loker `kosong` |
| TC-KL20 | Tambahan | Edge | Cari `kontak` di katalog hilang | Tidak ada field `kontak` |
| TC-T03 | Tambahan | Normal | Klik "Sudah ketemu" pada laporan hilang | Status menjadi "Selesai". Production, 29 Des 2026 |

Uji konkurensi: dua satpam memverifikasi dua laporan ke loker yang sama secara bersamaan. Hanya satu berhasil, satunya mendapat 409, tanpa data ganda.

Setiap query memakai parameter (`?`), sehingga input berbahaya diperlakukan sebagai data. Karakter HTML disimpan apa adanya, dan pencegahan XSS dilakukan saat data ditampilkan.

### Pengujian di staging dan production

| Lingkungan | Tanggal | Langkah | Hasil |
|---|---|---|---|
| Staging | 20/12/2026 | Registrasi, verifikasi email, login, lapor temuan, verifikasi satpam, klaim, persetujuan, penjemputan | Berhasil |
| Production | 24/12/2026 | Alur yang sama + halaman riwayat satpam | Berhasil |

## 9. Temuan code review dan perbaikan

| No | Temuan | Jenis | Perbaikan | Uji ulang |
|---|---|---|---|---|
| 1 | `lokasiPenitipan` tanpa batas panjang (input >150 karakter jadi error server) | Validasi kurang | Cek panjang `isWithinMaxLength` | TC-T01a, TC-T01b, TC-T02 |
| 2 | Angka batas panjang tersebar | DRY, magic number | Satu konstanta dan satu helper | TC-10a, TC-10b |
| 3 | Batas foto "2 MB" di dua tempat dan tidak sesuai UC-04 | DRY | Satu konstanta `maxImageSizeMb` | TC-06 |
| 4 | Status awal "tersedia" (seharusnya Menunggu Verifikasi), ada kode mati | Tidak sesuai kebutuhan | Status diperbaiki, kode mati dihapus | TC-01 |
| 5 | `idPengguna` dipercaya dari form | Keamanan | `requireAuth`, id dari token | TC-12, 13, 14 |
| 6 | `handleKetemu` di dalam `useEffect`, tombol tidak berfungsi | Bug frontend | Pindah ke tingkat komponen | TC-T03 |
| 7 | `getDetailKatalog` tanpa `return` | Bug logika | Tambah `return barang` | TC-K04 |
| 8 | Kolom publik katalog sama untuk temuan dan hilang | Kebocoran data | `publicFields` per jenis | TC-KL20 |
| 9 | Klaim tidak menunjuk laporan hilang | Logika bisnis | `id_laporan_hilang`, validasi, satu transaksi | TC-KL17, TC-KL18 |

## 10. Batasan saat ini

- Belum ada fitur lupa kata sandi dan pembatasan percobaan login.
- Tipe foto dicek dari `mimetype` kiriman klien, bukan dari isi file.
- Loker dan akun satpam dikelola lewat SQL atau skrip, belum lewat antarmuka.
- Batas ukuran foto: 5 MB di versi lokal, 4 MB di versi deploy.
- Di mode lokal (`main`), email verifikasi tidak dikirim sungguhan: tautan dicetak di terminal dengan awalan `[VERIFIKASI]`. Di `staging` dan `Deploy`, email dikirim lewat Brevo.
- Riwayat aktivitas satpam hanya ada di `Deploy`.

## 11. Kontribusi anggota

| Anggota | Kontribusi |
|---|---|
| Faiz Abyakta Santoso | models, routes, pengerjaan laporan |
| Fandy Ahmad Fahrezy | controllers, utils, WhatsApp Gateway, pengujian dan perbaikan, deployment stagging dan production, riwayat aktivitas satpam, pengerjaan laporan |
| Muhammad Ghassan Dzul Hannan | validasi, perbaikan code review, pengujian, frontend (React), fitur klaim, katalog hilang, penyerahan barang, pengerjaan laporan |
| Yazid Dio Alamgir | README, desain logo, service, pengerjaan laporan |
