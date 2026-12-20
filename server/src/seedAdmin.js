
import "dotenv/config";
import bcrypt from "bcryptjs";
import Admin from "./models/Admin.js";
import connectDB from "./config/db.js";

const seedAdmin = async () => {
  try {
    await connectDB();

    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD;
    const fullName = process.env.ADMIN_NAME || "MediFind Admin";

    if (!email || !password || password.length < 8) {
      throw new Error("Valid ADMIN_EMAIL and ADMIN_PASSWORD (minimum 8 characters) required.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await Admin.findOneAndUpdate(
      { email },
      {
        $set: {
          fullName,
          email,
          password: hashedPassword,
          role: "admin",
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log("Admin account created/updated successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Admin setup failed:", error.message);
    process.exit(1);
  }
};

seedAdmin();
