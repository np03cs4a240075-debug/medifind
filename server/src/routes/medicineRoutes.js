
import express from "express";

import {
  addMedicine,
  getMyMedicines,
  updateMedicine,
  deleteMedicine,
  searchMedicines,
  updatePharmacyLocation,
  getNearbyMedicines,
} from "../controllers/medicineController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public customer routes
router.get("/search", searchMedicines);
router.get("/nearby", getNearbyMedicines);

// Protected pharmacy routes
router.put("/pharmacy/location", protect, updatePharmacyLocation);

router.post("/", protect, addMedicine);
router.get("/", protect, getMyMedicines);
router.put("/:id", protect, updateMedicine);
router.delete("/:id", protect, deleteMedicine);

export default router;
