const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const cloudinary = require("cloudinary").v2;

const folderFotoDefault = "lostundfound";
const direktoriUploads = path.resolve("uploads");
const panjangAcak = 4;

const namaAcak = (file) => {
  const randomPart = crypto.randomBytes(panjangAcak).toString("hex");
  const extension = path.extname(file.originalname).toLowerCase();
  return `${Date.now()}-${randomPart}${extension}`;
};

const unggahCloudinary = (file) =>
  new Promise((resolve, reject) => {
    const folder = process.env.CLOUDINARY_FOLDER || folderFotoDefault;
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: "image", folder },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Unggah Cloudinary gagal"));
          return;
        }
        resolve({ nilai: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(file.buffer);
  });

const simpanLokal = async (file) => {
  await fs.promises.mkdir(direktoriUploads, { recursive: true });
  const filename = namaAcak(file);
  await fs.promises.writeFile(
    path.join(direktoriUploads, filename),
    file.buffer,
  );
  return { nilai: filename, publicId: null };
};

const simpanFoto = (file) => {
  if ((process.env.CLOUDINARY_URL || "").trim()) return unggahCloudinary(file);
  return simpanLokal(file);
};

const hapusFoto = async (hasil) => {
  try {
    if (!hasil) return;
    if (hasil.publicId) {
      await cloudinary.uploader.destroy(hasil.publicId);
      return;
    }
    if (
      !hasil.nilai ||
      hasil.nilai.startsWith("http://") ||
      hasil.nilai.startsWith("https://")
    ) {
      return;
    }
    await fs.promises.unlink(
      path.join(direktoriUploads, path.basename(hasil.nilai)),
    );
  } catch {
    // Penghapusan bersifat best-effort dan tidak boleh menggagalkan respons.
  }
};

module.exports = { simpanFoto, hapusFoto };
