require("dotenv").config();
const { kirimWA } = require("../services/waService");

const main = async () => {
  const [nomor, pesan] = process.argv.slice(2);

  if (!nomor || !pesan) {
    console.error('Pemakaian: node scripts/tesWA.js <nomor> "<pesan>"');
    return 1;
  }

  const hasil = await kirimWA(nomor, pesan);
  console.log(hasil);
  return hasil.terkirim ? 0 : 1;
};

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((err) => {
    console.error("Gagal mengirim pesan:", err.message);
    process.exitCode = 1;
  });
