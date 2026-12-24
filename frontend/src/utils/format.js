export const formatTanggal = (value) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export const formatWaktu = (value) =>
  new Date(value).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });

export const urlFoto = (namaFile) => {
  if (!namaFile) return null;
  if (namaFile.startsWith("http://") || namaFile.startsWith("https://")) {
    return namaFile;
  }
  return `/uploads/${namaFile}`;
};

export const kategoriList = [
  "elektronik",
  "dokumen & buku",
  "pakaian & aksesoris",
  "wadah makanan & minuman",
  "lainnya",
];
