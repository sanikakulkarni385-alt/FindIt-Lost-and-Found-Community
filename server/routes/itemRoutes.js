
const express = require("express");
const router = express.Router();

const {
    createItem,
    getAllItems,
    getItemById,
    getMyItems,
    updateItem,
    deleteItem,
    getPotentialMatches
} = require("../controllers/itemController");

const authMiddleware = require("../middleware/authMiddleware");

// Create New Item
router.post("/", authMiddleware, createItem);

// Get All Items
router.get("/", getAllItems);

// Get My Items
router.get("/my-items", authMiddleware, getMyItems);

// Smart Matching Route
router.get("/:id/matches", authMiddleware, getPotentialMatches);

// Get Single Item
router.get("/:id", getItemById);

// Update Item
router.put("/:id", authMiddleware, updateItem);

// Delete Item
router.delete("/:id", authMiddleware, deleteItem);

module.exports = router;
