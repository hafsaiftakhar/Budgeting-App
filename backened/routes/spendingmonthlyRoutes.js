const express = require("express");
const router = express.Router();
const db = require("../config/db"); // SQLite connection

// GET /compare-monthly-spending?userId=1
router.get("/compare-monthly-spending", (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    console.log("❌ Missing userId in query");
    return res.status(400).json({ error: "Missing userId" });
  }

  console.log("📩 Monthly spending request for userId:", userId);

  const today = new Date();
  const formatDate = (d) => d.toISOString().split("T")[0]; // YYYY-MM-DD

  // Current month
  const startOfMonth = formatDate(new Date(today.getFullYear(), today.getMonth(), 1));
  const endOfMonth = formatDate(new Date(today.getFullYear(), today.getMonth() + 1, 0));

  // Previous month
  const startOfPrevMonth = formatDate(new Date(today.getFullYear(), today.getMonth() - 1, 1));
  const endOfPrevMonth = formatDate(new Date(today.getFullYear(), today.getMonth(), 0));

  const query = `
    SELECT
      COALESCE(SUM(CASE WHEN date(date) BETWEEN ? AND ? THEN amount END), 0) AS currentMonthExpense,
      COALESCE(SUM(CASE WHEN date(date) BETWEEN ? AND ? THEN amount END), 0) AS lastMonthExpense
    FROM record
    WHERE user_id = ? AND type = 'expense';
  `;

  console.log("🟢 Executing query with params:", startOfMonth, endOfMonth, startOfPrevMonth, endOfPrevMonth, userId);

  db.get(query, [startOfMonth, endOfMonth, startOfPrevMonth, endOfPrevMonth, userId], (err, row) => {
    if (err) {
      console.error("❌ Error fetching monthly transactions:", err.message);
      return res.status(500).json({ error: "Internal server error" });
    }

    const currentMonthExpense = row?.currentMonthExpense || 0;
    const lastMonthExpense = row?.lastMonthExpense || 0;

    let message = "";
    if (currentMonthExpense < lastMonthExpense) {
      message = " Great job! You spent less this month than last month.";
    } else if (currentMonthExpense > lastMonthExpense) {
      message = " Heads up! You spent more this month than last month.";
    } else {
      message = " Steady spending! Same as last month.";
    }

    console.log(` Current Month: ${currentMonthExpense}, 🏦 Last Month: ${lastMonthExpense}`);
    console.log(" Message:", message);

    res.json({ currentMonthExpense, lastMonthExpense, message });
  });
});

module.exports = router;
