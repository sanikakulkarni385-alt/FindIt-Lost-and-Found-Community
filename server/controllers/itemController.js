
const Item = require("../models/Item");

// Create New Item
const createItem = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            type,
            location,
            date,
            image
        } = req.body;

        const newItem = new Item({
            title,
            description,
            category,
            type,
            location,
            date,
            image,
            user: req.user.id
        });

        await newItem.save();

        res.status(201).json({
            message: "Item reported successfully",
            item: newItem
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get All Items with Search and Filters
const getAllItems = async (req, res) => {
    try {
        const {
            search,
            category,
            type,
            location,
            status
        } = req.query;

        let filter = {};

        // Search by title or description
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        // Filter by category
        if (category) {
            filter.category = category;
        }

        // Filter by type
        if (type) {
            filter.type = type;
        }

        // Filter by location
        if (location) {
            filter.location = {
                $regex: location,
                $options: "i"
            };
        }

        // Filter by status
        if (status) {
            filter.status = status;
        }

        const items = await Item.find(filter)
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get Single Item
const getItemById = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate("user", "name email");

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        res.status(200).json({ item });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get My Items
const getMyItems = async (req, res) => {
    try {
        const items = await Item.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Update Item
const updateItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (item.user.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Not authorized to update this item"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "category",
            "location",
            "date",
            "image",
            "status"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                item[field] = req.body[field];
            }
        });

        await item.save();

        res.status(200).json({
            message: "Item updated successfully",
            item
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Delete Item
const deleteItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (item.user.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Not authorized to delete this item"
            });
        }

        await item.deleteOne();

        res.status(200).json({
            message: "Item deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Smart Matching System
const getPotentialMatches = async (req, res) => {
    try {
        // Find original item
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        // Determine opposite item type
        const oppositeType =
            item.type === "lost" ? "found" : "lost";

        // Find other users' active opposite reports
        const otherItems = await Item.find({
            type: oppositeType,
            status: "active",
            _id: { $ne: item._id },
            user: { $ne: item.user }
        }).populate("user", "name");

        // Compare items
        const matches = otherItems.map((otherItem) => {
            let score = 0;
            let reasons = [];

            // Category comparison
            if (
                item.category.toLowerCase() ===
                otherItem.category.toLowerCase()
            ) {
                score += 2;
                reasons.push("Category matches");
            }

            // Title keyword comparison
            const words = item.title
                .toLowerCase()
                .split(/\s+/)
                .filter(word => word.length > 2);

            const otherText = (
                otherItem.title + " " +
                otherItem.description
            ).toLowerCase();

            const matchedWords = [
                ...new Set(words)
            ].filter(word => otherText.includes(word));

            score += Math.min(matchedWords.length, 3);

            if (matchedWords.length > 0) {
                reasons.push("Title keywords match");
            }

            // Location comparison
            if (
                item.location.toLowerCase().includes(
                    otherItem.location.toLowerCase()
                ) ||
                otherItem.location.toLowerCase().includes(
                    item.location.toLowerCase()
                )
            ) {
                score += 1;
                reasons.push("Location matches");
            }

            return {
                item: otherItem,
                matchScore: score,
                reasons
            };
        });

        // Filter and sort matches
        const filteredMatches = matches
            .filter(match => match.matchScore >= 3)
            .sort((a, b) => b.matchScore - a.matchScore);

        res.status(200).json({
            originalItem: item.title,
            totalMatches: filteredMatches.length,
            matches: filteredMatches
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Export All Functions
module.exports = {
    createItem,
    getAllItems,
    getItemById,
    getMyItems,
    updateItem,
    deleteItem,
    getPotentialMatches
};
