import express from "express";
import { protect } from "../middleware/authMiddleware.js";

import {
  generateMedicineQR,
  getMedicineByQR,
} from "../controllers/qrController.js";

const router = express.Router();

// Generate QR for a medicine batch
router.get(
  "/generate/:medicineId",
  protect,
  generateMedicineQR
);

// Scan QR and retrieve medicine details
router.get(
  "/:qrCodeId",
  protect,
  getMedicineByQR
);

export default router;