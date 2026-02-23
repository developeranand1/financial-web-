const mongoose = require("mongoose");

const bankSchema = new mongoose.Schema({
    userId: String,
    bankName: {
        type: String,
        required: true
    },

    income: {
        type: Number,
        required: true
    },
    expense: {
        type: Number,
        required: true
    },
    remark: String,

    // ✅ Date will come from input field
    date: {
        type: Date,
        required: true
    }
});

module.exports = mongoose.model("Bank", bankSchema);