require("dotenv").config();
["JWT_SECRET", "DB_NAME"].forEach((nama) => {
  if (!process.env[nama]) {
    console.error(`${nama} belum diisi di file .env`);
    process.exit(1);
  }
});
const path = require("path");
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const laporanRoutes = require("./routes/laporanRoutes");
const lokerRoutes = require("./routes/lokerRoutes");
const katalogRoutes = require("./routes/katalogRoutes");
const klaimRoutes = require("./routes/klaimRoutes");
const riwayatRoutes = require("./routes/riwayatRoutes");
const errorHandler = require("./utils/errorHandler");

const app = express();
const port = process.env.PORT || 3001;
const metodeCors = ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"];
const headerCors = ["Authorization", "Content-Type"];

app.use(express.json());

const asalDiizinkan = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((asal) => asal.trim())
  .filter(Boolean);
if (asalDiizinkan.length > 0) {
  app.use(
    cors({
      origin: asalDiizinkan,
      methods: metodeCors,
      allowedHeaders: headerCors,
    }),
  );
}

app.get("/", (req, res) => {
  res.json({ message: "Lost & Found API berjalan" });
});

app.use("/api/auth", authRoutes);
app.use("/api/laporan", laporanRoutes);
app.use("/api/loker", lokerRoutes);
app.use("/api/katalog", katalogRoutes);
app.use("/api/klaim", klaimRoutes);
app.use("/api/riwayat", riwayatRoutes);
app.use("/uploads", express.static(path.resolve("uploads")));

app.get("/api/health", (req, res) => {
  res.json({ success: true });
});

app.use((req, res) => {
  console.warn(`[404] ${req.method} ${req.originalUrl}`);
  const pesan = req.originalUrl.startsWith("/uploads/")
    ? "File tidak ditemukan"
    : "Endpoint tidak ditemukan";
  res.status(404).json({ success: false, message: pesan });
});

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`);
});

module.exports = app;
