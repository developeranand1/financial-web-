const mongoose = require("mongoose");

const connectDB = async () => {
    await mongoose.connect("mongodb+srv://skinternationallaw:AXCFFXuph6rSisNP@cluster0.9oxkzrs.mongodb.net/bankDB");
    console.log("MongoDB Connected");
};

module.exports = connectDB;