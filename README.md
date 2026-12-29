# Lost & Found — Production

Lingkungan **live demo dan penggunaan** Website Lost & Found (Kelompok 6 RPL 3D, UIN Syarif Hidayatullah Jakarta).

| | |
|---|---|
| Branch | `Deploy` |
| Aplikasi (live) | https://lnf-live.vercel.app |
| Backend | https://lnf-live-api.vercel.app/ |
| Cek layanan | https://lnf-live-api.vercel.app/api/health |

Alur rilis: perubahan diuji di `staging` (https://lnf-staging.vercel.app), lalu digabung ke branch ini.

## Teknologi
- Backend: Node.js, Express 5, MySQL (TiDB Cloud), JWT, bcryptjs, multer
- Frontend: React, Vite, react-router-dom
- Layanan: Vercel (frontend), Vercel (serverless), Cloudinary (foto), Brevo (email verifikasi), Fonnte (WhatsApp)

## Struktur
```
backend/   routes → controllers → services → models
frontend/  React + Vite
```

## Fitur
FR-01 sampai FR-10: autentikasi, laporan hilang dan temuan, katalog publik, klaim, validasi klaim, loker, verifikasi satpam, notifikasi WhatsApp, konfirmasi penjemputan, berbagi informasi.
Tambahan di branch ini: **riwayat aktivitas satpam** (`/satpam/riwayat`, endpoint `/api/riwayat/*`).

## Alur status
- Temuan: Menunggu Verifikasi → Tersedia / Ditolak → Diklaim → Selesai
- Hilang: Dicari → Selesai
- Klaim: Pending → Disetujui / Ditolak → Selesai

## Setup database dan menjalankan
Dari folder `backend/`:
```bash
npm install
# salin .env.example menjadi .env lalu isi (DB_NAME harus lostundfound)
node scripts/importSchema.js      # buat tabel dan data loker
node scripts/backfillRiwayat.js   # isi riwayat dari data lama (aman diulang)
node scripts/buatSatpam.js        # buat akun satpam
npm start
```
Frontend: `cd frontend && npm install && npm run build`.

## Variabel lingkungan
Backend: `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL=true`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `ALLOWED_EMAIL_DOMAINS`, `APP_BASE_URL`, `FRONTEND_URL`, `CLOUDINARY_URL`, `BREVO_API_KEY`, `MAIL_FROM_EMAIL`, `MAIL_FROM_NAME`, `FONNTE_TOKEN`.
Frontend: `VITE_API_URL`.

## Tim
Faiz Abyakta Santoso, Fandy Ahmad Fahrezy, Muhammad Ghassan Dzul Hannan, Yazid Dio Alamgir.
