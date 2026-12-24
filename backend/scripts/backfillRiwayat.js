require("dotenv").config();
const db = require("../utils/db");

const backfills = [
  `INSERT INTO riwayat_aktivitas
    (jenis_aktivitas, id_laporan, id_pelaku, waktu)
   SELECT CASE jenis_laporan
       WHEN 'hilang' THEN 'LAPORAN_HILANG_DIBUAT'
       WHEN 'temuan' THEN 'LAPORAN_TEMUAN_DIBUAT'
     END,
     id_laporan, id_pelapor, tanggal
   FROM laporan l
   WHERE jenis_laporan IN ('hilang', 'temuan')
     AND NOT EXISTS (
       SELECT 1 FROM riwayat_aktivitas r
       WHERE r.id_laporan = l.id_laporan
         AND r.jenis_aktivitas = CASE l.jenis_laporan
           WHEN 'hilang' THEN 'LAPORAN_HILANG_DIBUAT'
           WHEN 'temuan' THEN 'LAPORAN_TEMUAN_DIBUAT'
         END
         AND r.waktu = l.tanggal
         AND r.id_pelaku = l.id_pelapor
     )`,
  `INSERT INTO riwayat_aktivitas
    (jenis_aktivitas, id_laporan, id_klaim, id_pelaku, waktu)
   SELECT 'KLAIM_DIAJUKAN', id_laporan, id_klaim, id_pengklaim, tanggal
   FROM klaim k
   WHERE NOT EXISTS (
     SELECT 1 FROM riwayat_aktivitas r
     WHERE r.jenis_aktivitas = 'KLAIM_DIAJUKAN'
       AND r.id_klaim = k.id_klaim
       AND r.waktu = k.tanggal
   )`,
  `INSERT INTO riwayat_aktivitas
    (jenis_aktivitas, id_laporan, id_pelaku, waktu)
   SELECT 'TEMUAN_DIVERIFIKASI', id_laporan, id_satpam, tanggal_masuk
   FROM penempatan_loker p
   WHERE NOT EXISTS (
     SELECT 1 FROM riwayat_aktivitas r
     WHERE r.jenis_aktivitas = 'TEMUAN_DIVERIFIKASI'
       AND r.id_laporan = p.id_laporan
       AND r.waktu = p.tanggal_masuk
       AND r.id_pelaku = p.id_satpam
   )`,
  `INSERT INTO riwayat_aktivitas
    (jenis_aktivitas, id_laporan, id_pelaku, waktu)
   SELECT 'BARANG_DISERAHKAN', id_laporan, NULL, tanggal_keluar
   FROM penempatan_loker p
   WHERE tanggal_keluar IS NOT NULL
     AND NOT EXISTS (
       SELECT 1 FROM riwayat_aktivitas r
       WHERE r.jenis_aktivitas = 'BARANG_DISERAHKAN'
         AND r.id_laporan = p.id_laporan
         AND r.waktu = p.tanggal_keluar
         AND r.id_pelaku IS NULL
     )`,
];

const main = async () => {
  try {
    for (const sql of backfills) {
      await db.query(sql);
    }
    console.log("Backfill riwayat aktivitas selesai");
  } finally {
    await db.end();
  }
};

main().catch((err) => {
  console.error("Gagal melakukan backfill riwayat aktivitas:", err.message);
  process.exitCode = 1;
});
