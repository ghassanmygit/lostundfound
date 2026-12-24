const riwayatService = require("../services/riwayatService");

const getTimeline = async (req, res) => {
  const { data, meta } = await riwayatService.getTimeline(req.query);
  res.json({ success: true, data, meta });
};

const getTimelineLaporan = async (req, res) => {
  const { data, meta } = await riwayatService.getTimelineLaporan(req.params.id);
  res.json({ success: true, data, meta });
};

const getDaftar = (jenis) => async (req, res) => {
  const { data, meta } = await riwayatService.getDaftar(jenis, req.query);
  res.json({ success: true, data, meta });
};

const getRingkasan = async (req, res) => {
  const { data, meta } = await riwayatService.getRingkasan();
  res.json({ success: true, data, meta });
};

module.exports = {
  getTimeline,
  getTimelineLaporan,
  getHilang: getDaftar("hilang"),
  getTemuan: getDaftar("temuan"),
  getKlaim: getDaftar("klaim"),
  getRingkasan,
};
