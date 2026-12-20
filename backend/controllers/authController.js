const authService = require("../services/authService");
const AppError = require("../utils/appError");

const registrasi = async (req, res) => {
  const pengguna = await authService.registrasi(req.body);
  res.status(201).json({
    success: true,
    message: "Registrasi berhasil. Silakan verifikasi email Anda",
    data: pengguna,
  });
};

const verifikasiEmail = async (req, res) => {
  const frontendUrl = (process.env.FRONTEND_URL || "")
    .split(",")[0]
    .trim()
    .replace(/\/+$/, "");

  if (!frontendUrl) {
    await authService.verifikasiEmail(req.query.token);
    res.json({
      success: true,
      message: "Akun berhasil diaktifkan. Silakan login",
    });
    return;
  }

  try {
    await authService.verifikasiEmail(req.query.token);
    res.redirect(302, `${frontendUrl}/verifikasi-email?status=berhasil`);
  } catch (err) {
    const status =
      err instanceof AppError && err.statusCode === 400 ? "gagal" : "galat";
    res.redirect(302, `${frontendUrl}/verifikasi-email?status=${status}`);
  }
};

const login = async (req, res) => {
  const hasil = await authService.login(req.body);
  res.json({ success: true, message: "Login berhasil", data: hasil });
};

const kirimUlangVerifikasi = async (req, res) => {
  await authService.kirimUlangVerifikasi(req.body);
  res.json({
    success: true,
    message:
      "Jika email terdaftar dan belum aktif, tautan verifikasi baru telah dikirim",
  });
};

const profilSaya = (req, res) => {
  res.json({ success: true, data: req.user });
};

module.exports = {
  registrasi,
  verifikasiEmail,
  kirimUlangVerifikasi,
  login,
  profilSaya,
};
