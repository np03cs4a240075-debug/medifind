import Pharmacy from "../models/Pharmacy.js";

export const getPharmacyProfile = async (req, res) => {
  try {
    if (req.userRole !== "pharmacy") {
      return res.status(403).json({
        message: "Only pharmacy accounts can access this profile.",
      });
    }

    const pharmacy = await Pharmacy.findById(req.user._id).select(
      "-password"
    );

    if (!pharmacy) {
      return res.status(404).json({
        message: "Pharmacy not found.",
      });
    }

    return res.status(200).json({
      pharmacy,
    });
  } catch (error) {
    console.error("Get pharmacy profile error:", error);

    return res.status(500).json({
      message: "Could not retrieve pharmacy profile.",
    });
  }
};

export const updatePharmacyProfile = async (req, res) => {
  try {
    if (req.userRole !== "pharmacy") {
      return res.status(403).json({
        message: "Only pharmacy accounts can update this profile.",
      });
    }

    const allowedFields = [
      "pharmacyName",
      "ownerName",
      "phone",
      "address",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (
          typeof req.body[field] !== "string" ||
          !req.body[field].trim()
        ) {
          return res.status(400).json({
            message: `${field} must be a valid non-empty text.`,
          });
        }

        updates[field] = req.body[field].trim();
      }
    }

    if (req.body.openingHours !== undefined) {
      updates.openingHours = req.body.openingHours;
    }

    if (req.body.location !== undefined) {
      const { latitude, longitude } = req.body.location;

      if (
        typeof latitude !== "number" ||
        typeof longitude !== "number" ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        return res.status(400).json({
          message: "Invalid pharmacy location.",
        });
      }

      updates.location = { latitude, longitude };
    }

    const pharmacy = await Pharmacy.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!pharmacy) {
      return res.status(404).json({
        message: "Pharmacy not found.",
      });
    }

    return res.status(200).json({
      message: "Pharmacy profile updated successfully.",
      pharmacy,
    });
  } catch (error) {
    console.error("Update pharmacy profile error:", error);

    return res.status(500).json({
      message: "Could not update pharmacy profile.",
    });
  }
};