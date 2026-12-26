
const User = require("../models/User");
const Item = require("../models/Item");
const Claim = require("../models/Claim");

// Get Admin Dashboard Statistics
const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalItems = await Item.countDocuments();
        const totalLostItems = await Item.countDocuments({ type: "lost" });
        const totalFoundItems = await Item.countDocuments({ type: "found" });
        const totalClaims = await Claim.countDocuments();
        const pendingClaims = await Claim.countDocuments({ status: "pending" });
        const approvedClaims = await Claim.countDocuments({ status: "approved" });
        const rejectedClaims = await Claim.countDocuments({ status: "rejected" });

        const recentItems = await Item.find()
            .populate("user", "name email")
            .sort({ createdAt: -1 })
            .limit(5);

        res.status(200).json({
            message: "Admin dashboard data fetched successfully",
            statistics: {
                totalUsers,
                totalItems,
                totalLostItems,
                totalFoundItems,
                totalClaims,
                pendingClaims,
                approvedClaims,
                rejectedClaims
            },
            recentItems
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Users (Admin Only)
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Users fetched successfully",
            totalUsers: users.length,
            users
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getDashboardStats,
    getAllUsers
};
