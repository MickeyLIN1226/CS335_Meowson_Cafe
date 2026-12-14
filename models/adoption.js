const mongoose = require("mongoose");

const adoptionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    address: {
        type: String,
        required: true
    },

    phone: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true
    },

    visitedCafe: {
        type: String,
        required: true
    },

    reason: {
        type: String,
    },

    catName: {
        type: String,
    },

    catId: {
        type: String
    },

    catExperience: {
        type: String,
        required: true
    },

    submittedAt: {
        type: Date,
        default: Date.now
    }
}, { bufferCommands: false });

module.exports = mongoose.model("Adoption", adoptionSchema);
