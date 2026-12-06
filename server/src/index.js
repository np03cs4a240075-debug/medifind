import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Pharmacy from "./models/Pharmacy.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

// Connect MongoDB
connectDB();

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "medifind-api" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});