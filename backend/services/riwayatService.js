const riwayatModel = require("../models/riwayatModel");
const AppError = require("../utils/appError");
const { isPositiveInteger } = require("../utils/verifikasiValidators");

const jenisAktivitas = new Set([
  "LAPORAN_HILANG_DIBUAT",
  "LAPORAN_TEMUAN_DIBUAT",
  "TEMUAN_DIVERIFIKASI",
  "TEMUAN_DITOLAK",
  "KLAIM_DIAJUKAN",
  "KLAIM_DISETUJUI",
  "KLAIM_DITOLAK",
  "BARANG_DISERAHKAN",
  "HILANG_DITEMUKAN",
  "HILANG_DITUTUP",
]);
const jenisDaftar = new Set(["hilang", "temuan", "klaim"]);

const getText = (value, nama) => {
  if (value === undefined) return "";
  if (typeof value !== "string") {
    throw new AppError(`Filter ${nama} tidak valid`, 400);
  }
  return value.trim();
};

const getPage = (value, fallback) => {
  if (value === undefined) return fallback;
  if (!isPositiveInteger(value) || Number(value) > 1000000000) {
    throw new AppError("Nomor halaman atau batas tidak valid", 400);
  }
  return Number(value);
};

const getDate = (value, nama) => {
  const date = getText(value, nama);
  if (!date) return "";
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    throw new AppError(`Tanggal ${nama} harus berformat YYYY-MM-DD`, 400);
  }
  return date;
};

const getPagination = (query, batasDefault) => {
  const halaman = getPage(query.halaman, 1);
  const requestedLimit = getPage(query.batas, batasDefault);
  const batas = Math.min(requestedLimit, 50);
  return { halaman, batas, offset: (halaman - 1) * batas };
};

const makeMeta = (halaman, batas, total) => ({
  halaman,
  batas,
  total,
  totalHalaman: batas ? Math.ceil(total / batas) : 1,
});

const getTimeline = async (query) => {
  const pagination = getPagination(query, 20);
  const jenis = getText(query.jenis, "jenis");
  if (jenis && !jenisAktivitas.has(jenis)) {
    throw new AppError("Jenis aktivitas tidak dikenal", 400);
  }
  const filters = {
    jenis,
    cari: getText(query.cari, "cari"),
    dari: getDate(query.dari, "dari"),
    sampai: getDate(query.sampai, "sampai"),
  };
  if (filters.dari && filters.sampai && filters.dari > filters.sampai) {
    throw new AppError("Tanggal dari tidak boleh melewati tanggal sampai", 400);
  }
  const [total, data] = await Promise.all([
    riwayatModel.countTimeline(filters),
    riwayatModel.findTimeline(filters, pagination.batas, pagination.offset),
  ]);
  return {
    data,
    meta: makeMeta(pagination.halaman, pagination.batas, total),
  };
};

const getTimelineLaporan = async (idParam) => {
  if (!isPositiveInteger(idParam)) {
    throw new AppError("ID laporan tidak valid", 400);
  }
  const data = await riwayatModel.findReportTimeline(Number(idParam));
  return {
    data,
    meta: makeMeta(1, data.length, data.length),
  };
};

const getDaftar = async (jenis, query) => {
  if (!jenisDaftar.has(jenis)) {
    throw new AppError("Jenis daftar tidak dikenal", 404);
  }
  const pagination = getPagination(query, 10);
  const filters = {
    cari: getText(query.cari, "cari"),
    status: getText(query.status, "status"),
  };
  const [total, data] = await Promise.all([
    riwayatModel.countDaftar(jenis, filters),
    riwayatModel.findDaftar(
      jenis,
      filters,
      pagination.batas,
      pagination.offset,
    ),
  ]);
  return {
    data,
    meta: makeMeta(pagination.halaman, pagination.batas, total),
  };
};

const getRingkasan = async () => {
  const data = await riwayatModel.getRingkasan();
  const total = Object.values(data)
    .flat()
    .reduce((sum, item) => sum + item.total, 0);
  return { data, meta: makeMeta(1, 0, total) };
};

module.exports = {
  getTimeline,
  getTimelineLaporan,
  getDaftar,
  getRingkasan,
};
