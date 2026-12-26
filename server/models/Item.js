
const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    type: {
        type: String,
        enum: ["lost", "found"],
        required: true
    },

    location: {
        type: String,
        required: true
    },

    date: {
        type: Date,
        required: true
    },

    image: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: ["active", "claimed", "resolved"],
        default: "active"
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }

}, { timestamps: true });

const Item = mongoose.model("Item", itemSchema);

module.exports = Item;
