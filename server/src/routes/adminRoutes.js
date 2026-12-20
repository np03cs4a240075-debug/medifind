
import express from "express";
import { adminLogin } from "../controllers/adminController.js";
import { adminProtect } from "../middleware/adminMiddleware.js";

const router = express.Router();

// Admin Login
router.post("/login", adminLogin);

// Protected Admin Profile
router.get("/profile", adminProtect, (req, res) => {
  res.status(200).json({
    message: "Admin access verified.",
    admin: req.admin,
  });
});

export default router;
