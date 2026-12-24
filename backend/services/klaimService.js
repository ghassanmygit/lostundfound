const klaimModel = require("../models/klaimModel");
const laporanModel = require("../models/laporanModel");
const riwayatModel = require("../models/riwayatModel");
const AppError = require("../utils/appError");
const { validateKlaim } = require("../utils/klaimValidators");
const { simpanFoto, hapusFoto } = require("../utils/fotoStorage");
const { withTransaction } = require("../utils/transaction");

const statusKlaimPending = "Pending";
// Hanya barang yang sudah diverifikasi Satpam (tampil di katalog) yang bisa diklaim.
const statusBarangTersedia = "Tersedia";
const statusHilangDicari = "Dicari";

const createKlaim = async (idPengklaim, data, file) => {
  const { isValid, errors } = validateKlaim(data, file);
  if (!isValid) throw new AppError("Validasi gagal", 400, errors);

  const idLaporan = Number(data.idLaporan);
  const idLaporanHilang = data.idLaporanHilang
    ? Number(data.idLaporanHilang)
    : null;

  const hasil = await simpanFoto(file);
  let idKlaim;
  try {
    idKlaim = await withTransaction(async (connection) => {
      const barang = await laporanModel.findLaporanById(idLaporan, connection);
      if (
        !barang ||
        barang.jenisLaporan !== "temuan" ||
        barang.status !== statusBarangTersedia
      ) {
        throw new AppError("Barang tidak ditemukan di katalog", 404);
      }
      if (barang.idPengguna === idPengklaim) {
        throw new AppError(
          "Anda tidak dapat mengklaim barang yang Anda laporkan sendiri",
          403,
        );
      }

      const sudahMengajukan = await klaimModel.existsKlaimByStatus(
        idLaporan,
        idPengklaim,
        statusKlaimPending,
        connection,
      );
      if (sudahMengajukan) {
        throw new AppError(
          "Anda sudah mengajukan klaim untuk barang ini dan masih menunggu validasi",
          409,
        );
      }

      // Laporan hilang yang ditautkan harus milik pengklaim sendiri dan masih dicari.
      if (idLaporanHilang) {
        const hilang = await laporanModel.findLaporanById(
          idLaporanHilang,
          connection,
        );
        if (
          !hilang ||
          hilang.idPengguna !== idPengklaim ||
          hilang.jenisLaporan !== "hilang" ||
          hilang.status !== statusHilangDicari
        ) {
          throw new AppError("Laporan hilang yang dipilih tidak valid", 400);
        }
      }

      const id = await klaimModel.insertKlaim({
        idLaporan,
        idPengklaim,
        idLaporanHilang,
        fotoBukti: hasil.nilai,
        ciriKhusus: data.ciriKhusus.trim(),
        status: statusKlaimPending,
        connection,
      });
      await riwayatModel.insertAktivitas(connection, {
        jenisAktivitas: "KLAIM_DIAJUKAN",
        idLaporan,
        idKlaim: id,
        idPelaku: idPengklaim,
      });
      return id;
    });
  } catch (err) {
    await hapusFoto(hasil);
    throw err;
  }

  return klaimModel.tanpaKolomNotifikasi(
    await klaimModel.findKlaimById(idKlaim),
  );
};

const getKlaimSaya = (idPengklaim) =>
  klaimModel.findKlaimByPengklaim(idPengklaim);

module.exports = { createKlaim, getKlaimSaya };
