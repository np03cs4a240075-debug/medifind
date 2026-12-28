
import Wishlist from "../models/Wishlist.js";
import Medicine from "../models/Medicine.js";

// CUSTOMER: Add medicine to wishlist
export const addToWishlist = async (req, res) => {
  try {
    if (req.userRole !== "patient") {
      return res.status(403).json({
        message: "Only customers can add wishlist items.",
      });
    }

    const { medicineId } = req.body;

    if (!medicineId) {
      return res.status(400).json({
        message: "Medicine ID is required.",
      });
    }

    const medicine = await Medicine.findById(medicineId);

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found.",
      });
    }

    const existing = await Wishlist.findOne({
      customer: req.user._id,
      medicine: medicine._id,
    });

    if (existing) {
      return res.status(200).json({
        message: "Medicine is already in your wishlist.",
        wishlist: existing,
      });
    }

    const wishlist = await Wishlist.create({
      customer: req.user._id,
      medicine: medicine._id,
      medicineName: medicine.medicineName,
      genericName: medicine.genericName || "",
      category: medicine.category || "",
    });

    return res.status(201).json({
      message: "Medicine added to wishlist.",
      wishlist,
    });
  } catch (error) {
    console.error("Add wishlist error:", error);

    return res.status(500).json({
      message: "Could not add medicine to wishlist.",
    });
  }
};

// CUSTOMER: Get own wishlist
export const getMyWishlist = async (req, res) => {
  try {
    if (req.userRole !== "patient") {
      return res.status(403).json({
        message: "Only customers can view their wishlist.",
      });
    }

    const wishlist = await Wishlist.find({
      customer: req.user._id,
    })
      .populate({
        path: "medicine",
        populate: {
          path: "pharmacy",
          select: "pharmacyName address",
        },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: wishlist.length,
      wishlist,
    });
  } catch (error) {
    console.error("Get wishlist error:", error);

    return res.status(500).json({
      message: "Could not retrieve wishlist.",
    });
  }
};

// CUSTOMER: Remove wishlist item
export const removeFromWishlist = async (req, res) => {
  try {
    if (req.userRole !== "patient") {
      return res.status(403).json({
        message: "Only customers can remove wishlist items.",
      });
    }

    const item = await Wishlist.findOneAndDelete({
      _id: req.params.id,
      customer: req.user._id,
    });

    if (!item) {
      return res.status(404).json({
        message: "Wishlist item not found.",
      });
    }

    return res.status(200).json({
      message: "Medicine removed from wishlist.",
    });
  } catch (error) {
    console.error("Remove wishlist error:", error);

    return res.status(500).json({
      message: "Could not remove wishlist item.",
    });
  }
};

// PHARMACY: View customer interests matching own inventory
export const getPharmacyWishlist = async (req, res) => {
  try {
    if (req.userRole !== "pharmacy") {
      return res.status(403).json({
        message: "Only pharmacies can view customer interests.",
      });
    }

    const pharmacyMedicines = await Medicine.find({
      pharmacy: req.user._id,
    }).select("medicineName genericName category quantity expiryDate");

    const medicineIds = pharmacyMedicines.map(
      (medicine) => medicine._id
    );

    const interests = await Wishlist.aggregate([
      {
        $match: {
          medicine: { $in: medicineIds },
        },
      },
      {
        $group: {
          _id: "$medicine",
          interestedCustomers: { $sum: 1 },
          latestInterest: { $max: "$createdAt" },
        },
      },
      {
        $sort: {
          interestedCustomers: -1,
        },
      },
    ]);

    const results = interests.map((interest) => {
      const medicine = pharmacyMedicines.find(
        (item) => item._id.toString() === interest._id.toString()
      );

      return {
        medicineId: medicine._id,
        medicineName: medicine.medicineName,
        genericName: medicine.genericName,
        category: medicine.category,
        interestedCustomers: interest.interestedCustomers,
        latestInterest: interest.latestInterest,
        availableQuantity: medicine.quantity,
        expiryDate: medicine.expiryDate,
        stockStatus:
          medicine.quantity === 0
            ? "Out of Stock"
            : medicine.quantity <= 10
              ? "Low Stock"
              : "In Stock",
      };
    });

    return res.status(200).json({
      count: results.length,
      wishlistInterests: results,
    });
  } catch (error) {
    console.error("Pharmacy wishlist error:", error);

    return res.status(500).json({
      message: "Could not retrieve customer interests.",
    });
  }
};
