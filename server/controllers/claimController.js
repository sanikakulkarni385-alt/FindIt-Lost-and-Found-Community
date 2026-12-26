const Claim = require("../models/Claim");
const Item = require("../models/Item");
const Notification = require("../models/Notification");

// Create Claim Request
const createClaim = async (req, res) => {
    try {
        const { message } = req.body;
        const { itemId } = req.params;

        if (!message || !message.trim()) {
            return res.status(400).json({ message: "Claim message is required" });
        }

        const item = await Item.findById(itemId);
        if (!item) return res.status(404).json({ message: "Item not found" });
        if (item.type !== "found") {
            return res.status(400).json({ message: "Claims can only be made on found items" });
        }
        if (item.status !== "active") {
            return res.status(400).json({ message: "This item is no longer available for claims" });
        }
        if (item.user.toString() === req.user.id) {
            return res.status(403).json({ message: "You cannot claim your own item" });
        }

        const existingClaim = await Claim.findOne({
            item: itemId,
            claimant: req.user.id,
            status: "pending"
        });
        if (existingClaim) {
            return res.status(409).json({ message: "You already have a pending claim for this item" });
        }

        const claim = await Claim.create({
            item: itemId,
            claimant: req.user.id,
            message: message.trim()
        });

        try {
            await Notification.create({
                user: item.user,
                title: "New Claim Request",
                message: `Someone submitted a claim for your item: ${item.title}`,
                type: "claim",
                relatedItem: item._id
            });
        } catch (notificationError) {
            console.log("Notification Error:", notificationError.message);
        }

        res.status(201).json({ message: "Claim request submitted successfully", claim });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get My Claim Requests
const getMyClaims = async (req, res) => {
    try {
        const claims = await Claim.find({ claimant: req.user.id })
            .populate("item", "title category location type")
            .sort({ createdAt: -1 });

        res.status(200).json({ totalClaims: claims.length, claims });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Claims Received on My Found Items
const getReceivedClaims = async (req, res) => {
    try {
        const myItems = await Item.find({
            user: req.user.id,
            type: "found"
        }).select("_id");

        const itemIds = myItems.map(item => item._id);
        const claims = await Claim.find({ item: { $in: itemIds } })
            .populate("item", "title category location")
            .populate("claimant", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({ totalClaims: claims.length, claims });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Claims (Admin Only)
const getAllClaims = async (req, res) => {
    try {
        const claims = await Claim.find()
            .populate({
                path: "item",
                select: "title category location type status user",
                populate: { path: "user", select: "name email" }
            })
            .populate("claimant", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "All claims fetched successfully",
            totalClaims: claims.length,
            claims
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Approve or Reject Claim Request (Item Owner or Admin)
const updateClaimStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { claimId } = req.params;

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({ message: "Status must be approved or rejected" });
        }

        const claim = await Claim.findById(claimId);
        if (!claim) return res.status(404).json({ message: "Claim request not found" });

        const item = await Item.findById(claim.item);
        if (!item) return res.status(404).json({ message: "Item not found" });

        const isAdmin = req.user.role === "admin";
        const isOwner = item.user.toString() === req.user.id;

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                message: "Only the item owner or an admin can update this claim"
            });
        }

        if (claim.status !== "pending") {
            return res.status(400).json({ message: "This claim has already been processed" });
        }
        if (item.status !== "active") {
            return res.status(400).json({ message: "This item is no longer available" });
        }

        claim.status = status;
        await claim.save();

        if (status === "approved") {
            item.status = "claimed";
            await item.save();

            await Claim.updateMany(
                { item: item._id, _id: { $ne: claim._id }, status: "pending" },
                { $set: { status: "rejected" } }
            );
        }

        try {
            await Notification.create({
                user: claim.claimant,
                title: status === "approved" ? "Claim Approved" : "Claim Rejected",
                message: `Your claim request for "${item.title}" was ${status}.`,
                type: status === "approved" ? "claim_approved" : "claim_rejected",
                relatedItem: item._id
            });
        } catch (notificationError) {
            console.log("Notification Error:", notificationError.message);
        }

        res.status(200).json({ message: `Claim ${status} successfully`, claim });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createClaim,
    getMyClaims,
    getReceivedClaims,
    getAllClaims,
    updateClaimStatus
};
