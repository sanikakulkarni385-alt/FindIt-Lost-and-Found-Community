
const express = require("express");
const router = express.Router();

const { register, login } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

// Registration Route
router.post("/register", register);

// Login Route
router.post("/login", login);

// Protected Route
router.get("/profile", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "Protected route accessed successfully!",
        user: req.user
    });
});

module.exports = router;
