const express = require("express");
const router = express.Router();

const upload = require("../middleware/uploadMiddleware");
const { uploadImage } = require("../controllers/uploadController");

const authMiddleware = require("../middleware/authMiddleware");

// Upload Image
router.post("/", authMiddleware, upload.any(), uploadImage);

module.exports = router;