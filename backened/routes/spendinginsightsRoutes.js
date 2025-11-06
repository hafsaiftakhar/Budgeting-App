const express = require("express");
const router = express.Router();
const db = require("../config/db"); // SQLite connection

// ✅ GET /compare-spending?userId=1
router.get("/compare-spending", (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    console.log("❌ Missing userId in query");
    return res.status(400).json({ error: "Missing userId" });
  }

  console.log("📩 Received request with userId:", userId);

  const query = `
    SELECT 
      COALESCE(SUM(CASE WHEN date(date) = date('now', 'localtime') THEN amount END), 0) AS todayExpense,
      COALESCE(SUM(CASE WHEN date(date) = date('now', '-1 day', 'localtime') THEN amount END), 0) AS yesterdayExpense
    FROM record
    WHERE user_id = ? AND type = 'expense';
  `;

  console.log("🟢 Executing query:\n", query);

  db.get(query, [userId], (err, row) => {
    if (err) {
      console.error("❌ Error fetching transactions:", err.message);
      return res.status(500).json({ error: "Internal server error" });
    }

    console.log("📊 Query result row:", row);

    const todayExpense = row?.todayExpense || 0;
    const yesterdayExpense = row?.yesterdayExpense || 0;

    console.log(`💰 Today Expense: ${todayExpense}, 🏦 Yesterday Expense: ${yesterdayExpense}`);

    let message = "";
    if (todayExpense < yesterdayExpense) {
      message = "✅ Great job! You spent less today than yesterday.";
    } else if (todayExpense > yesterdayExpense) {
      message = "⚠️ Heads up! You spent more today than yesterday.";
    } else {
      message = "➖ Steady spending! Same as yesterday.";
    }

    console.log("📢 Final response message:", message);

    res.json({ todayExpense, yesterdayExpense, message });
  });
});

module.exports = router;
