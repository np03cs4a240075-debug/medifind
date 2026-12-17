import User from "../models/User.js";
import Pharmacy from "../models/Pharmacy.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// REGISTER USER
export const registerUser = async (req, res) => {
  try {
    const {
      role,
      fullName,
      pharmacyName,
      ownerName,
      email,
      password,
      phone,
      address,
    } = req.body;

    if (!role || !email || !password || !phone) {
      return res.status(400).json({
        message: "All required fields must be provided.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // CUSTOMER REGISTRATION
    if (role === "patient") {
      if (!fullName) {
        return res.status(400).json({
          message: "Full name is required.",
        });
      }

      const existingUser = await User.findOne({
        email: normalizedEmail,
      });

      const existingPharmacy = await Pharmacy.findOne({
        email: normalizedEmail,
      });

      if (existingUser || existingPharmacy) {
        return res.status(409).json({
          message: "Email already registered.",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = await User.create({
        fullName,
        email: normalizedEmail,
        password: hashedPassword,
        phone,
        role: "patient",
      });

      return res.status(201).json({
        message: "Customer registered successfully.",
        user: {
          id: newUser._id,
          fullName: newUser.fullName,
          email: newUser.email,
          phone: newUser.phone,
          role: "patient",
        },
      });
    }

    // PHARMACY REGISTRATION
    if (role === "pharmacy") {
      if (!pharmacyName || !ownerName || !address) {
        return res.status(400).json({
          message: "Pharmacy name, owner name and address are required.",
        });
      }

      const existingUser = await User.findOne({
        email: normalizedEmail,
      });

      const existingPharmacy = await Pharmacy.findOne({
        email: normalizedEmail,
      });

      if (existingUser || existingPharmacy) {
        return res.status(409).json({
          message: "Email already registered.",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newPharmacy = await Pharmacy.create({
        pharmacyName,
        ownerName,
        email: normalizedEmail,
        password: hashedPassword,
        phone,
        address,
      });

      return res.status(201).json({
        message: "Pharmacy registered successfully.",
        user: {
          id: newPharmacy._id,
          fullName: newPharmacy.ownerName,
          pharmacyName: newPharmacy.pharmacyName,
          email: newPharmacy.email,
          phone: newPharmacy.phone,
          address: newPharmacy.address,
          role: "pharmacy",
        },
      });
    }

    return res.status(400).json({
      message: "Invalid registration role.",
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Registration failed.",
      error: error.message,
    });
  }
};

// LOGIN USER
export const loginUser = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({
        message: "Email, password and account type are required.",
      });
    }

    if (!["patient", "pharmacy"].includes(role)) {
      return res.status(400).json({
        message: "Invalid account type.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Select correct database collection
    const account =
      role === "pharmacy"
        ? await Pharmacy.findOne({ email: normalizedEmail })
        : await User.findOne({
            email: normalizedEmail,
            role: "patient",
          });

    if (!account) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      account.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const token = jwt.sign(
      {
        id: account._id,
        role,
        accountType: role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    const userData =
      role === "pharmacy"
        ? {
            id: account._id,
            fullName: account.ownerName,
            pharmacyName: account.pharmacyName,
            email: account.email,
            phone: account.phone,
            address: account.address,
            role: "pharmacy",
          }
        : {
            id: account._id,
            fullName: account.fullName,
            email: account.email,
            phone: account.phone,
            role: "patient",
          };

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: userData,
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed.",
      error: error.message,
    });
  }
};