const db = require("../utils/db");

const joinsRiwayat = `FROM riwayat_aktivitas r
  JOIN laporan l ON l.id_laporan = r.id_laporan
  LEFT JOIN pengguna pelaku ON pelaku.id_pengguna = r.id_pelaku
  LEFT JOIN klaim k ON k.id_klaim = r.id_klaim
  LEFT JOIN pengguna pengklaim ON pengklaim.id_pengguna = k.id_pengklaim
  LEFT JOIN pengguna pelapor ON pelapor.id_pengguna = l.id_pelapor
  LEFT JOIN penempatan_loker pl ON pl.id_penempatan = (
    SELECT p2.id_penempatan FROM penempatan_loker p2
    WHERE p2.id_laporan = l.id_laporan
    ORDER BY p2.tanggal_masuk DESC, p2.id_penempatan DESC LIMIT 1
  )
  LEFT JOIN loker lk ON lk.id_loker = pl.id_loker`;
const kolomRiwayat = `r.id_aktivitas AS idAktivitas,
  r.jenis_aktivitas AS jenisAktivitas, r.id_laporan AS idLaporan,
  r.id_klaim AS idKlaim, r.keterangan,
  DATE_FORMAT(
    DATE_SUB(r.waktu, INTERVAL TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(), NOW()) SECOND),
    '%Y-%m-%dT%H:%i:%s.000Z'
  ) AS waktu,
  COALESCE(target.nama_barang, l.nama_barang) AS namaBarang,
  pelaku.nama AS namaPelaku, lk.nomor_loker AS nomorLoker`;

const polaCari = (cari) => `%${cari.replace(/[!%_]/g, "!$&")}%`;

const insertAktivitas = async (
  connection,
  {
    jenisAktivitas,
    idLaporan,
    idKlaim = null,
    idPelaku = null,
    keterangan = null,
  },
) => {
  await connection.execute(
    `INSERT INTO riwayat_aktivitas
      (jenis_aktivitas, id_laporan, id_klaim, id_pelaku, keterangan, waktu)
     VALUES (?, ?, ?, ?, ?, NOW())`,
    [jenisAktivitas, idLaporan, idKlaim, idPelaku, keterangan],
  );
};

const whereTimeline = ({ jenis, cari, dari, sampai }) => {
  const conditions = [];
  const params = [];
  if (jenis) {
    conditions.push("r.jenis_aktivitas = ?");
    params.push(jenis);
  }
  if (cari) {
    const pola = polaCari(cari);
    conditions.push(`(
      l.nama_barang LIKE ? ESCAPE '!' OR pelaku.nama LIKE ? ESCAPE '!'
      OR pengklaim.nama LIKE ? ESCAPE '!' OR pelapor.nama LIKE ? ESCAPE '!'
    )`);
    params.push(pola, pola, pola, pola);
  }
  if (dari) {
    conditions.push(`r.waktu >= DATE_SUB(
      DATE_ADD(?, INTERVAL TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(), NOW()) SECOND),
      INTERVAL 7 HOUR
    )`);
    params.push(dari);
  }
  if (sampai) {
    conditions.push(`r.waktu < DATE_SUB(
      DATE_ADD(
        DATE_ADD(?, INTERVAL 1 DAY),
        INTERVAL TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(), NOW()) SECOND
      ),
      INTERVAL 7 HOUR
    )`);
    params.push(sampai);
  }
  return {
    where: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
};

const findTimeline = async (filters, limit, offset) => {
  const { where, params } = whereTimeline(filters);
  const [rows] = await db.query(
    `SELECT ${kolomRiwayat} ${joinsRiwayat}
     LEFT JOIN laporan target ON target.id_laporan = l.id_laporan
     ${where}
     ORDER BY r.waktu DESC, r.id_aktivitas DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );
  return rows;
};

const countTimeline = async (filters) => {
  const { where, params } = whereTimeline(filters);
  const [rows] = await db.query(
    `SELECT COUNT(*) AS total ${joinsRiwayat} ${where}`,
    params,
  );
  return rows[0].total;
};

const findReportTimeline = async (idLaporan) => {
  const [rows] = await db.query(
    `SELECT ${kolomRiwayat} ${joinsRiwayat}
     LEFT JOIN laporan target ON target.id_laporan = ?
     WHERE r.id_laporan = ? OR EXISTS (
       SELECT 1 FROM klaim terkait
       WHERE terkait.id_klaim = r.id_klaim
         AND (terkait.id_laporan = ? OR terkait.id_laporan_hilang = ?)
     )
     ORDER BY r.waktu ASC, r.id_aktivitas ASC`,
    [idLaporan, idLaporan, idLaporan, idLaporan],
  );
  return rows;
};

const whereDaftar = (jenis, { cari, status }) => {
  const conditions = ["l.jenis_laporan = ?"];
  const params = [jenis];
  if (status) {
    conditions.push("l.status = ?");
    params.push(status);
  }
  if (cari) {
    const pola = polaCari(cari);
    conditions.push(`(
      l.nama_barang LIKE ? ESCAPE '!' OR pelapor.nama LIKE ? ESCAPE '!'
      OR l.lokasi_penitipan LIKE ? ESCAPE '!'
      OR l.lokasi_terakhir LIKE ? ESCAPE '!'
    )`);
    params.push(pola, pola, pola, pola);
  }
  return { where: `WHERE ${conditions.join(" AND ")}`, params };
};

const daftarLaporan = `SELECT l.id_laporan AS idLaporan,
  l.nama_barang AS namaBarang, l.kategori, l.deskripsi,
  l.jenis_laporan AS jenisLaporan, l.lokasi_penitipan AS lokasiPenitipan,
  l.lokasi_terakhir AS lokasiTerakhir, l.kontak,
  l.foto_barang AS fotoBarang, l.status,
  l.alasan_penolakan AS alasanPenolakan, l.tanggal,
  pelapor.nama AS namaPelapor, COALESCE(l.kontak, pelapor.no_wa) AS kontakPelapor,
  lk.nomor_loker AS nomorLoker
  FROM laporan l
  LEFT JOIN pengguna pelapor ON pelapor.id_pengguna = l.id_pelapor
  LEFT JOIN penempatan_loker pl ON pl.id_penempatan = (
    SELECT p2.id_penempatan FROM penempatan_loker p2
    WHERE p2.id_laporan = l.id_laporan
    ORDER BY p2.tanggal_masuk DESC, p2.id_penempatan DESC LIMIT 1
  )
  LEFT JOIN loker lk ON lk.id_loker = pl.id_loker`;

const daftarKlaim = `SELECT k.id_klaim AS idKlaim,
  k.id_laporan AS idLaporan, k.id_laporan_hilang AS idLaporanHilang,
  l.nama_barang AS namaBarang, l.kategori,
  COALESCE(l.lokasi_penitipan, lh.lokasi_terakhir) AS lokasi,
  l.foto_barang AS fotoBarang, k.foto_bukti AS fotoBukti,
  k.ciri_khusus AS ciriKhusus, k.status, k.alasan_penolakan AS alasanPenolakan,
  k.tanggal, pengklaim.nama AS namaPengklaim,
  pengklaim.no_wa AS kontakPengklaim, pelapor.nama AS namaPelapor,
  COALESCE(l.kontak, pelapor.no_wa) AS kontakPelapor,
  lk.nomor_loker AS nomorLoker
  FROM klaim k
  LEFT JOIN laporan l ON l.id_laporan = k.id_laporan
  LEFT JOIN laporan lh ON lh.id_laporan = k.id_laporan_hilang
  LEFT JOIN pengguna pengklaim ON pengklaim.id_pengguna = k.id_pengklaim
  LEFT JOIN pengguna pelapor ON pelapor.id_pengguna = l.id_pelapor
  LEFT JOIN penempatan_loker pl ON pl.id_penempatan = (
    SELECT p2.id_penempatan FROM penempatan_loker p2
    WHERE p2.id_laporan = l.id_laporan
    ORDER BY p2.tanggal_masuk DESC, p2.id_penempatan DESC LIMIT 1
  )
  LEFT JOIN loker lk ON lk.id_loker = pl.id_loker`;

const findDaftar = async (jenis, filters, limit, offset) => {
  if (jenis === "klaim") {
    const conditions = [];
    const params = [];
    if (filters.status) {
      conditions.push("k.status = ?");
      params.push(filters.status);
    }
    if (filters.cari) {
      const pola = polaCari(filters.cari);
      conditions.push(`(
        l.nama_barang LIKE ? ESCAPE '!' OR pengklaim.nama LIKE ? ESCAPE '!'
        OR pelapor.nama LIKE ? ESCAPE '!' OR lh.nama_barang LIKE ? ESCAPE '!'
      )`);
      params.push(pola, pola, pola, pola);
    }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const [rows] = await db.query(
      `${daftarKlaim} ${where}
       ORDER BY k.tanggal DESC, k.id_klaim DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset],
    );
    return rows;
  }

  const { where, params } = whereDaftar(jenis, filters);
  const [rows] = await db.query(
    `${daftarLaporan} ${where}
     ORDER BY l.tanggal DESC, l.id_laporan DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );
  return rows;
};

const countDaftar = async (jenis, filters) => {
  if (jenis === "klaim") {
    const conditions = [];
    const params = [];
    if (filters.status) {
      conditions.push("k.status = ?");
      params.push(filters.status);
    }
    if (filters.cari) {
      const pola = polaCari(filters.cari);
      conditions.push(`(
        l.nama_barang LIKE ? ESCAPE '!' OR pengklaim.nama LIKE ? ESCAPE '!'
        OR pelapor.nama LIKE ? ESCAPE '!' OR lh.nama_barang LIKE ? ESCAPE '!'
      )`);
      params.push(pola, pola, pola, pola);
    }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const [rows] = await db.query(
      `SELECT COUNT(*) AS total FROM klaim k
       LEFT JOIN laporan l ON l.id_laporan = k.id_laporan
       LEFT JOIN laporan lh ON lh.id_laporan = k.id_laporan_hilang
       LEFT JOIN pengguna pengklaim ON pengklaim.id_pengguna = k.id_pengklaim
       LEFT JOIN pengguna pelapor ON pelapor.id_pengguna = l.id_pelapor
       ${where}`,
      params,
    );
    return rows[0].total;
  }
  const { where, params } = whereDaftar(jenis, filters);
  const [rows] = await db.query(
    `SELECT COUNT(*) AS total FROM laporan l
     LEFT JOIN pengguna pelapor ON pelapor.id_pengguna = l.id_pelapor
     ${where}`,
    params,
  );
  return rows[0].total;
};

const hitungPerStatus = async (tabel) => {
  const [rows] = await db.query(
    `SELECT status, COUNT(*) AS total FROM ${tabel} GROUP BY status`,
  );
  return rows;
};

const getRingkasan = async () => {
  const [hilang, temuan, klaim] = await Promise.all([
    hitungPerStatus("laporan WHERE jenis_laporan = 'hilang'"),
    hitungPerStatus("laporan WHERE jenis_laporan = 'temuan'"),
    hitungPerStatus("klaim"),
  ]);
  return { hilang, temuan, klaim };
};

module.exports = {
  insertAktivitas,
  findTimeline,
  countTimeline,
  findReportTimeline,
  findDaftar,
  countDaftar,
  getRingkasan,
};
