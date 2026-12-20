const multer = require("multer");
const { maxImageSizeBytes } = require("./validators");

const storage = multer.memoryStorage();

const createUploader = (fieldName) =>
  multer({ storage, limits: { fileSize: maxImageSizeBytes } }).single(
    fieldName,
  );

const uploadFotoBarang = createUploader("fotoBarang");
const uploadFotoBukti = createUploader("fotoBukti");

module.exports = { uploadFotoBarang, uploadFotoBukti };
