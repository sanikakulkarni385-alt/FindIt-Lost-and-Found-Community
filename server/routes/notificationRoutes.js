
const express = require("express");
const router = express.Router();

const {
    getMyNotifications,
    markAsRead,
    markAllAsRead
} = require("../controllers/notificationController");

const authMiddleware = require("../middleware/authMiddleware");

// Get My Notifications
router.get("/", authMiddleware, getMyNotifications);

// Mark All Notifications as Read
router.put("/read-all", authMiddleware, markAllAsRead);

// Mark Single Notification as Read
router.put("/:id/read", authMiddleware, markAsRead);

module.exports = router;
