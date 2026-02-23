const mongoose = require("mongoose");

const cardSchema = new mongoose.Schema({
    userId: String,

    cardName: {
        type: String,
        required: true
    },


    totalBill: {
        type: Number,
        required: true
    },

    paidAmount: {
        type: Number,
        required: true
    },

    remark: {
        type: String
    },

    // ✅ Date will come from input field
    date: {
        type: Date,
        required: true
    }
});

module.exports = mongoose.model("CreditCard", cardSchema);