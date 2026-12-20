

import Medicine from "../models/Medicine.js";
import Pharmacy from "../models/Pharmacy.js";

// Check whether logged-in account is a pharmacy
const isPharmacy = (req) => Boolean(req.user?.pharmacyName);

// ADD MEDICINE
export const addMedicine = async (req, res) => {
  try {
    if (!isPharmacy(req)) {
      return res.status(403).json({
        message: "Only pharmacy accounts can add medicines.",
      });
    }

    const {
      medicineName,
      genericName,
      category,
      manufacturer,
      description,
      batchNumber,
      price,
      quantity,
      expiryDate,
    } = req.body;

    if (
      !medicineName?.trim() ||
      !category?.trim() ||
      price === undefined ||
      quantity === undefined
    ) {
      return res.status(400).json({
        message: "Medicine name, category, price and quantity are required.",
      });
    }

    const numericPrice = Number(price);
    const numericQuantity = Number(quantity);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        message: "Please enter a valid medicine price.",
      });
    }

    if (!Number.isInteger(numericQuantity) || numericQuantity < 0) {
      return res.status(400).json({
        message: "Please enter a valid stock quantity.",
      });
    }

    const medicine = await Medicine.create({
      medicineName: medicineName.trim(),
      genericName,
      category: category.trim(),
      manufacturer,
      description,
      batchNumber,
      price: numericPrice,
      quantity: numericQuantity,
      expiryDate: expiryDate || null,
      pharmacy: req.user._id,
    });

    return res.status(201).json({
      message: "Medicine added successfully.",
      medicine,
    });
  } catch (error) {
    console.error("Add medicine error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// GET LOGGED-IN PHARMACY'S MEDICINES
export const getMyMedicines = async (req, res) => {
  try {
    if (!isPharmacy(req)) {
      return res.status(403).json({
        message: "Only pharmacy accounts can view this inventory.",
      });
    }

    const medicines = await Medicine.find({
      pharmacy: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      count: medicines.length,
      medicines,
    });
  } catch (error) {
    console.error("Get medicines error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE MEDICINE
export const updateMedicine = async (req, res) => {
  try {
    if (!isPharmacy(req)) {
      return res.status(403).json({
        message: "Only pharmacy accounts can update medicines.",
      });
    }

    const medicine = await Medicine.findOne({
      _id: req.params.id,
      pharmacy: req.user._id,
    });

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found.",
      });
    }

    const allowedFields = [
      "medicineName",
      "genericName",
      "category",
      "manufacturer",
      "description",
      "batchNumber",
      "price",
      "quantity",
      "expiryDate",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        medicine[field] = req.body[field];
      }
    }

    if (
      medicine.price === undefined ||
      !Number.isFinite(Number(medicine.price)) ||
      Number(medicine.price) < 0
    ) {
      return res.status(400).json({
        message: "Please enter a valid medicine price.",
      });
    }

    if (
      !Number.isInteger(Number(medicine.quantity)) ||
      Number(medicine.quantity) < 0
    ) {
      return res.status(400).json({
        message: "Please enter a valid stock quantity.",
      });
    }

    await medicine.save();

    return res.status(200).json({
      message: "Medicine updated successfully.",
      medicine,
    });
  } catch (error) {
    console.error("Update medicine error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// DELETE MEDICINE
export const deleteMedicine = async (req, res) => {
  try {
    if (!isPharmacy(req)) {
      return res.status(403).json({
        message: "Only pharmacy accounts can delete medicines.",
      });
    }

    const medicine = await Medicine.findOneAndDelete({
      _id: req.params.id,
      pharmacy: req.user._id,
    });

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found.",
      });
    }

    return res.status(200).json({
      message: "Medicine deleted successfully.",
    });
  } catch (error) {
    console.error("Delete medicine error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// CUSTOMER MEDICINE SEARCH
export const searchMedicines = async (req, res) => {
  try {
    const search = req.query.search?.trim();

    if (!search) {
      return res.status(400).json({
        message: "Please enter a medicine name to search.",
      });
    }

    const medicines = await Medicine.find({
      $or: [
        {
          medicineName: {
            $regex: search,
            $options: "i",
          },
        },
        {
          genericName: {
            $regex: search,
            $options: "i",
          },
        },
      ],
      quantity: { $gt: 0 },
    })
      .populate(
        "pharmacy",
        "pharmacyName ownerName phone address location"
      )
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      count: medicines.length,
      medicines,
    });
  } catch (error) {
    console.error("Medicine search error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE PHARMACY LOCATION
export const updatePharmacyLocation = async (req, res) => {
  try {
    if (!isPharmacy(req)) {
      return res.status(403).json({
        message: "Only pharmacy accounts can update location.",
      });
    }

    const { latitude, longitude } = req.body;

    if (
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({
        message: "Valid numeric latitude and longitude are required.",
      });
    }

    const pharmacy = await Pharmacy.findByIdAndUpdate(
      req.user._id,
      {
        location: {
          latitude,
          longitude,
        },
      },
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
      message: "Pharmacy location saved successfully.",
      pharmacy,
    });
  } catch (error) {
    console.error("Update pharmacy location error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// HAVERSINE DISTANCE CALCULATION
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const earthRadiusKm = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadiusKm * c;
};

// FIND NEARBY PHARMACIES WITH AVAILABLE MEDICINES
export const getNearbyMedicines = async (req, res) => {
  try {
    const latitude = Number(req.query.latitude);
    const longitude = Number(req.query.longitude);

    const radius =
      req.query.radius === undefined
        ? 5
        : Number(req.query.radius);

    const search = req.query.search?.trim();

    if (
      req.query.latitude === undefined ||
      req.query.longitude === undefined ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({
        message: "Valid latitude and longitude are required.",
      });
    }

    if (
      !Number.isFinite(radius) ||
      radius <= 0 ||
      radius > 100
    ) {
      return res.status(400).json({
        message: "Radius must be between 0 and 100 kilometres.",
      });
    }

    const medicineFilter = {
      quantity: { $gt: 0 },
    };

    if (search) {
      medicineFilter.$or = [
        {
          medicineName: {
            $regex: search,
            $options: "i",
          },
        },
        {
          genericName: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    const medicines = await Medicine.find(medicineFilter).populate(
      "pharmacy",
      "pharmacyName ownerName phone address location"
    );

    const nearbyMedicines = medicines
      .filter((medicine) => {
        const location = medicine.pharmacy?.location;

        return (
          location &&
          Number.isFinite(location.latitude) &&
          Number.isFinite(location.longitude)
        );
      })
      .map((medicine) => {
        const location = medicine.pharmacy.location;

        const distance = calculateDistance(
          latitude,
          longitude,
          location.latitude,
          location.longitude
        );

        return {
          ...medicine.toObject(),
          distance: Number(distance.toFixed(2)),
        };
      })
      .filter((medicine) => medicine.distance <= radius)
      .sort((a, b) => a.distance - b.distance);

    return res.status(200).json({
      count: nearbyMedicines.length,
      customerLocation: {
        latitude,
        longitude,
      },
      search: search || null,
      radiusKm: radius,
      medicines: nearbyMedicines,
    });
  } catch (error) {
    console.error("Nearby medicine search error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};
