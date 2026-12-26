const express = require("express");
const router = express.Router();

const {
    getDashboardStats,
    getAllUsers
} = require("../controllers/adminController");

const authMiddleware = require("../middleware/authMiddleware");

// Admin Access Middleware
const adminOnly = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Access denied. Admin only."
        });
    }
    next();
};

// Admin Dashboard
router.get("/dashboard", authMiddleware, adminOnly, getDashboardStats);

// Get All Users
router.get("/users", authMiddleware, adminOnly, getAllUsers);

module.exports = router;