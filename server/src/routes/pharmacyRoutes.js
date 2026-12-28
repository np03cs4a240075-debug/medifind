import express from "express";
import { protect } from "../middleware/authMiddleware.js";

import {
  getPharmacyProfile,
  updatePharmacyProfile,
} from "../controllers/pharmacyController.js";

const router = express.Router();

router.get("/profile", protect, getPharmacyProfile);
router.put("/profile", protect, updatePharmacyProfile);

export default router;