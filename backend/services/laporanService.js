const laporanModel = require("../models/laporanModel");
const riwayatModel = require("../models/riwayatModel");
const AppError = require("../utils/appError");
const {
  validateLaporanTemuan,
  validateLaporanHilang,
} = require("../utils/validators");
const { withTransaction } = require("../utils/transaction");
const { validateIdLaporan } = require("../utils/verifikasiValidators");
const { simpanFoto, hapusFoto } = require("../utils/fotoStorage");

const jenisLaporanTemuan = "temuan";
const jenisLaporanHilang = "hilang";
const statusTemuanAwal = "Menunggu Verifikasi";
const statusHilangAwal = "Dicari";
const statusSelesai = "Selesai";

const trimOrNull = (value) =>
  typeof value === "string" && value.trim() ? value.trim() : null;

const createLaporanTemuan = async (idPengguna, data, file) => {
  const { isValid, errors } = validateLaporanTemuan(data, file);
  if (!isValid) throw new AppError("Validasi gagal", 400, errors);

  const hasil = await simpanFoto(file);
  let idLaporan;
  try {
    idLaporan = await withTransaction(async (connection) => {
      const id = await laporanModel.insertLaporan({
        idPengguna,
        jenisLaporan: jenisLaporanTemuan,
        namaBarang: data.namaBarang.trim(),
        kategori: data.kategori,
        deskripsi: trimOrNull(data.deskripsi),
        lokasiPenitipan: data.lokasiPenitipan.trim(),
        fotoBarang: hasil.nilai,
        status: statusTemuanAwal,
        connection,
      });
      await riwayatModel.insertAktivitas(connection, {
        jenisAktivitas: "LAPORAN_TEMUAN_DIBUAT",
        idLaporan: id,
        idPelaku: idPengguna,
      });
      return id;
    });
  } catch (err) {
    await hapusFoto(hasil);
    throw err;
  }

  return laporanModel.findLaporanById(idLaporan);
};

const createLaporanHilang = async (idPengguna, data, file) => {
  const { isValid, errors } = validateLaporanHilang(data, file);
  if (!isValid) throw new AppError("Validasi gagal", 400, errors);

  const hasil = file ? await simpanFoto(file) : null;
  let idLaporan;
  try {
    idLaporan = await withTransaction(async (connection) => {
      const id = await laporanModel.insertLaporan({
        idPengguna,
        jenisLaporan: jenisLaporanHilang,
        namaBarang: data.namaBarang.trim(),
        kategori: data.kategori,
        deskripsi: trimOrNull(data.deskripsi),
        lokasiTerakhir: data.lokasiTerakhir.trim(),
        kontak: data.kontak.trim(),
        fotoBarang: hasil ? hasil.nilai : null,
        status: statusHilangAwal,
        connection,
      });
      await riwayatModel.insertAktivitas(connection, {
        jenisAktivitas: "LAPORAN_HILANG_DIBUAT",
        idLaporan: id,
        idPelaku: idPengguna,
      });
      return id;
    });
  } catch (err) {
    await hapusFoto(hasil);
    throw err;
  }

  return laporanModel.findLaporanById(idLaporan);
};

const getLaporanSaya = (idPengguna) =>
  laporanModel.findLaporanByPelapor(idPengguna);

const tandaiHilangDitemukan = async (idPengguna, idLaporanParam) => {
  const errors = validateIdLaporan(idLaporanParam);
  if (errors.length > 0) throw new AppError("Validasi gagal", 400, errors);
  const idLaporan = Number(idLaporanParam);

  await withTransaction(async (connection) => {
    const laporan = await laporanModel.findLaporanForUpdate(
      connection,
      idLaporan,
    );
    if (!laporan || laporan.idPengguna !== idPengguna) {
      throw new AppError("Laporan tidak ditemukan", 404);
    }
    if (laporan.jenisLaporan !== jenisLaporanHilang) {
      throw new AppError(
        "Hanya laporan hilang yang dapat ditandai ketemu",
        409,
      );
    }
    if (laporan.status !== statusHilangAwal) {
      throw new AppError(
        `Laporan sudah diproses (status: ${laporan.status})`,
        409,
      );
    }
    await laporanModel.updateStatusLaporan(
      connection,
      idLaporan,
      statusSelesai,
    );
    await riwayatModel.insertAktivitas(connection, {
      jenisAktivitas: "HILANG_DITEMUKAN",
      idLaporan,
      idPelaku: idPengguna,
    });
  });

  return laporanModel.findLaporanById(idLaporan);
};

module.exports = {
  createLaporanTemuan,
  createLaporanHilang,
  getLaporanSaya,
  tandaiHilangDitemukan,
};
