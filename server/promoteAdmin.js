const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./models/User");

async function promoteAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected");

        const email = "sanikakulk55@gmail.com";

        const user = await User.findOne({ email });

        if (!user) {
            console.log("User not found. Register first.");
            return;
        }

        user.role = "admin";
        await user.save();

        console.log("Admin role assigned successfully!");
        console.log("Email:", user.email);
    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

promoteAdmin();