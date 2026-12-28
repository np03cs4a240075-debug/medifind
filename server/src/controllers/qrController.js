
import Medicine from "../models/Medicine.js";
import QRCode from "qrcode";
import { randomUUID } from "crypto";

// Calculate medicine expiry status
const getExpiryStatus = (expiryDate) => {
  if (!expiryDate) return "Expiry date not provided";

  const expiry = new Date(expiryDate);
  const now = new Date();

  return expiry < now ? "Expired" : "Not Expired";
};

// Return complete medicine details
const formatMedicineDetails = (medicine) => ({
  id: medicine._id,
  medicineName: medicine.medicineName || "",
  genericName: medicine.genericName || "",
  category: medicine.category || "",
  manufacturer: medicine.manufacturer || "",
  description: medicine.description || "",
  batchNumber: medicine.batchNumber || "",
  qrCodeId: medicine.qrCodeId || "",
  quantity: medicine.quantity ?? 0,
  price: medicine.price ?? 0,
  expiryDate: medicine.expiryDate || null,
  expiryStatus: getExpiryStatus(medicine.expiryDate),
  pharmacy: medicine.pharmacy
    ? {
        _id: medicine.pharmacy._id,
        pharmacyName: medicine.pharmacy.pharmacyName || "",
        phone: medicine.pharmacy.phone || "",
        address: medicine.pharmacy.address || "",
      }
    : null,
});

// GENERATE QR CODE FOR A MEDICINE BATCH
export const generateMedicineQR = async (req, res) => {
  try {
    if (req.userRole !== "pharmacy") {
      return res.status(403).json({
        message: "Only pharmacies can generate medicine QR codes.",
      });
    }

    const medicine = await Medicine.findOne({
      _id: req.params.medicineId,
      pharmacy: req.user._id,
    }).populate("pharmacy", "pharmacyName address phone");

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found in your inventory.",
      });
    }

    if (!medicine.qrCodeId) {
      medicine.qrCodeId = randomUUID();
      await medicine.save();
    }

    const qrCodeDataUrl = await QRCode.toDataURL(
      medicine.qrCodeId,
      {
        errorCorrectionLevel: "H",
        width: 350,
        margin: 2,
      }
    );

    return res.status(200).json({
      message: "QR code generated successfully.",
      qrCode: qrCodeDataUrl,
      qrCodeId: medicine.qrCodeId,
      medicine: formatMedicineDetails(medicine),
    });
  } catch (error) {
    console.error("QR generation error:", error);

    return res.status(500).json({
      message: "Could not generate QR code.",
    });
  }
};

// GET MEDICINE DETAILS USING QR CODE
export const getMedicineByQR = async (req, res) => {
  try {
    if (req.userRole !== "pharmacy") {
      return res.status(403).json({
        message: "Only pharmacy accounts can scan inventory QR codes.",
      });
    }

    const medicine = await Medicine.findOne({
      qrCodeId: req.params.qrCodeId,
      pharmacy: req.user._id,
    }).populate("pharmacy", "pharmacyName address phone");

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine batch QR code not found in your inventory.",
      });
    }

    return res.status(200).json({
      message: "Medicine details retrieved successfully.",
      medicine: formatMedicineDetails(medicine),
    });
  } catch (error) {
    console.error("QR lookup error:", error);

    return res.status(500).json({
      message: "Could not retrieve medicine details.",
    });
  }
};
