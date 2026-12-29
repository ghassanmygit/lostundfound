# Lost & Found — Staging

Lingkungan **pengujian** Website Lost & Found (Kelompok 6 RPL 3D, UIN Syarif Hidayatullah Jakarta). Setiap perubahan diuji di sini sebelum masuk ke `production`.

| | |
|---|---|
| Branch | `staging` |
| Frontend | https://lnf-staging.vercel.app |
| Backend | https://lnf-staging-api.vercel.app |
| Cek layanan | https://lnf-staging-api.vercel.app/api/health |

## Teknologi
- Backend: Node.js, Express 5, MySQL (TiDB Cloud), JWT, bcryptjs, multer
- Frontend: React, Vite, react-router-dom
- Layanan: Vercel (frontend), Vercel (serverless), Cloudinary (foto), Brevo (email verifikasi), Fonnte (WhatsApp)

## Struktur
```
backend/   routes → controllers → services → models
frontend/  React + Vite
```

## Fitur (FR-01 sampai FR-10)
Autentikasi, laporan hilang dan temuan, katalog publik, klaim, validasi klaim, loker, verifikasi satpam, notifikasi WhatsApp, konfirmasi penjemputan, dan berbagi informasi.

## Alur status
- Temuan: Menunggu Verifikasi → Tersedia / Ditolak → Diklaim → Selesai
- Hilang: Dicari → Selesai
- Klaim: Pending → Disetujui / Ditolak → Selesai

## Menjalankan lokal
```bash
cd backend && npm install
# salin .env.example menjadi .env lalu isi
npm run dev

cd frontend && npm install && npm run dev
```

## Variabel lingkungan (backend)
`PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `ALLOWED_EMAIL_DOMAINS`, `APP_BASE_URL`, `FRONTEND_URL`, `CLOUDINARY_URL`, `BREVO_API_KEY`, `MAIL_FROM_EMAIL`, `MAIL_FROM_NAME`, `FONNTE_TOKEN`.
Frontend: `VITE_API_URL`.
Kosong = mode lokal/sandbox (lihat `backend/.env.example`).

## Catatan staging
- Akun satpam dibuat dengan `node scripts/buatSatpam.js`.
- Fitur riwayat aktivitas satpam belum ada di staging.
- WhatsApp: [isi: sandbox atau aktif].

## Tim
Faiz Abyakta Santoso, Fandy Ahmad Fahrezy, Muhammad Ghassan Dzul Hannan, Yazid Dio Alamgir.
