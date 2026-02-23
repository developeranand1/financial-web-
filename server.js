const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");

const User = require("./models/User");
const Bank = require("./models/Bank");
const CreditCard = require("./models/CreditCard");
const ExcelJS = require("exceljs");


connectDB();

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");

app.use(session({
    secret: "banksecret",
    resave: false,
    saveUninitialized: true
}));

// Fixed Admin
const createAdmin = async () => {
    const admin = await User.findOne({ email: "admin@gmail.com" });
    if (!admin) {
        const hash = await bcrypt.hash("admin123@", 10);
        await User.create({
            email: "admin@gmail.com",
            password: hash,
            role: "admin"
        });
        console.log("Admin Created");
    }
};
createAdmin();

// Middleware
function checkAuth(req, res, next) {
    if (!req.session.user) return res.redirect("/");
    next();
}

// Login Page
app.get("/", (req, res) => {
    res.render("login");
});

// Login
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (email === "guest") {
        req.session.user = { role: "guest" };
        return res.redirect("/dashboard");
    }

    const user = await User.findOne({ email });
    if (!user) return res.send("User Not Found");

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.send("Wrong Password");

    req.session.user = user;
    res.redirect("/dashboard");
});

// Dashboard
app.get("/dashboard", checkAuth, async (req, res) => {

    const banks = await Bank.find({ userId: req.session.user._id });
    const cards = await CreditCard.find({ userId: req.session.user._id });

    res.render("dashboard", { banks, cards, user: req.session.user });
});

app.get("/download-bank", checkAuth, async (req, res) => {

    const banks = await Bank.find({ userId: req.session.user._id });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Bank Records");

    sheet.columns = [
        { header: "Bank Name", key: "bankName", width: 20 },
        { header: "Date", key: "date", width: 15 },
        { header: "Income", key: "income", width: 15 },
        { header: "Expense", key: "expense", width: 15 },
        { header: "Balance", key: "balance", width: 15 },
        { header: "Remark", key: "remark", width: 25 }
    ];

    banks.forEach(b => {
        sheet.addRow({
            bankName: b.bankName,
            date: new Date(b.date).toLocaleDateString(),
            income: b.income,
            expense: b.expense,
            balance: b.income - b.expense,
            remark: b.remark
        });
    });

    res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
        "Content-Disposition",
        "attachment; filename=bank-records.xlsx"
    );

    await workbook.xlsx.write(res);
    res.end();
});

app.post("/add-bank", checkAuth, async (req, res) => {

    const { bankName, income, expense, remark, date } = req.body;

    const incomeNum = Number(income);
    const expenseNum = Number(expense);

    if (isNaN(incomeNum) || isNaN(expenseNum)) {
        return res.send("Income and Expense must be numbers!");
    }

    await Bank.create({
        userId: req.session.user._id,
        bankName,

        income: incomeNum,
        expense: expenseNum,
        remark,
        date   // ✅ Now taking date from input
    });

    res.redirect("/dashboard");
});
// Add Card
app.post("/add-card", checkAuth, async (req, res) => {

    const { cardName, totalBill, paidAmount, remark, date } = req.body;

    const totalNum = Number(totalBill);
    const paidNum = Number(paidAmount);

    if (isNaN(totalNum) || isNaN(paidNum)) {
        return res.send("Bill and Paid Amount must be numbers!");
    }

    await CreditCard.create({
        userId: req.session.user._id,
        cardName,

        totalBill: totalNum,
        paidAmount: paidNum,
        remark,
        date
    });

    res.redirect("/dashboard");
});
// Logout
app.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/");
});

app.get("/download-card", checkAuth, async (req, res) => {

    const cards = await CreditCard.find({ userId: req.session.user._id });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Credit Cards");

    sheet.columns = [
        { header: "Card Name", key: "cardName", width: 20 },
        { header: "Date", key: "date", width: 15 },
        { header: "Total Bill", key: "totalBill", width: 15 },
        { header: "Paid Amount", key: "paidAmount", width: 15 },
        { header: "Remaining", key: "remaining", width: 15 },
        { header: "Remark", key: "remark", width: 25 }
    ];

    cards.forEach(c => {
        sheet.addRow({
            cardName: c.cardName,
            date: new Date(c.date).toLocaleDateString(),
            totalBill: c.totalBill,
            paidAmount: c.paidAmount,
            remaining: c.totalBill - c.paidAmount,
            remark: c.remark
        });
    });

    res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
        "Content-Disposition",
        "attachment; filename=credit-cards.xlsx"
    );

    await workbook.xlsx.write(res);
    res.end();
});

// Delete Bank
app.get("/delete-bank/:id", checkAuth, async (req, res) => {
    await Bank.findByIdAndDelete(req.params.id);
    res.redirect("/dashboard");
});

// Delete Card
app.get("/delete-card/:id", checkAuth, async (req, res) => {
    await CreditCard.findByIdAndDelete(req.params.id);
    res.redirect("/dashboard");
});

app.listen(3000, () => console.log("Server Running on 3000"));