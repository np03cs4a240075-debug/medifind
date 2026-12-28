import express from "express";
import { protect } from "../middleware/authMiddleware.js";

import {
  addToWishlist,
  getMyWishlist,
  removeFromWishlist,
  getPharmacyWishlist,
} from "../controllers/wishlistController.js";

const router = express.Router();

router.post("/", protect, addToWishlist);
router.get("/my", protect, getMyWishlist);
router.delete("/:id", protect, removeFromWishlist);
router.get("/pharmacy", protect, getPharmacyWishlist);

export default router;