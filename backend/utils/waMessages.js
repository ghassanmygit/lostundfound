const sapaan = (nama) => (nama ? `Halo ${nama}, ` : "Halo, ");

const pesanKlaimDisetujui = ({ nama, namaBarang, nomorLoker }) => {
  const loker = nomorLoker ? ` Barang ada di loker ${nomorLoker}.` : "";
  return (
    `${sapaan(nama)}klaim Anda untuk "${namaBarang}" disetujui. ` +
    `Silakan ambil barang di pos satpam dan bawa kartu identitas kampus.${loker}`
  );
};

const pesanKlaimDitolak = ({ nama, namaBarang, alasan }) =>
  `${sapaan(nama)}klaim Anda untuk "${namaBarang}" tidak disetujui. ` +
  `Alasan: ${alasan}. ` +
  "Anda boleh mengajukan klaim baru dengan bukti yang lebih spesifik.";

module.exports = { pesanKlaimDisetujui, pesanKlaimDitolak };
