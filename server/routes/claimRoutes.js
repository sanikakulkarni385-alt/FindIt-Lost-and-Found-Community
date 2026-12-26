const express = require("express");
const router = express.Router();

const {
    createClaim,
    getMyClaims,
    getReceivedClaims,
    getAllClaims,
    updateClaimStatus
} = require("../controllers/claimController");

const authMiddleware = require("../middleware/authMiddleware");

// Admin Access Middleware
const adminOnly = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Access denied. Admin only." });
    }
    next();
};

// Admin: Get all community claims
router.get("/admin/all", authMiddleware, adminOnly, getAllClaims);

// Get My Claim Requests
router.get("/my-claims", authMiddleware, getMyClaims);

// Get Claims Received on My Found Items
router.get("/received", authMiddleware, getReceivedClaims);

// Approve or Reject Claim
router.put("/:claimId/status", authMiddleware, updateClaimStatus);

// Submit a Claim Request
router.post("/:itemId", authMiddleware, createClaim);

module.exports = router;
