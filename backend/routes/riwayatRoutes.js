const express = require("express");
const riwayatController = require("../controllers/riwayatController");
const { requireAuth, requireRole } = require("../utils/authMiddleware");

const router = express.Router();

router.use(requireAuth, requireRole("satpam"));
router.get("/timeline", riwayatController.getTimeline);
router.get("/laporan/:id", riwayatController.getTimelineLaporan);
router.get("/hilang", riwayatController.getHilang);
router.get("/temuan", riwayatController.getTemuan);
router.get("/klaim", riwayatController.getKlaim);
router.get("/ringkasan", riwayatController.getRingkasan);

module.exports = router;
