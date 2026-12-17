import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Pharmacy from "../models/Pharmacy.js";

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Not authorized. Token missing.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    let account;

    if (decoded.accountType === "pharmacy") {
      account = await Pharmacy.findById(decoded.id).select(
        "-password"
      );
    } else {
      account = await User.findById(decoded.id).select(
        "-password"
      );
    }

    if (!account) {
      return res.status(401).json({
        message: "Account not found.",
      });
    }

    req.user = account;
    req.userRole = decoded.role;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token.",
    });
  }
};