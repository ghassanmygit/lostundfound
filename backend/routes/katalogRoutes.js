const express = require("express");
const katalogController = require("../controllers/katalogController");

const router = express.Router();

// Katalog bersifat publik: hanya kolom aman yang dikirim (tanpa kontak/pelapor).
router.get("/hilang", katalogController.getKatalogHilang);
router.get("/hilang/:id", katalogController.getDetailKatalogHilang);
router.get("/", katalogController.getKatalog);
router.get("/:id", katalogController.getDetailKatalog);

module.exports = router;