const express = require("express");
const router = express.Router();
const db = require("../config/db"); // SQLite connection

router.get("/compare-weekly-spending", (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: "Missing userId" });

  const today = new Date();
  const day = today.getDay(); // 0=Sun, 1=Mon
  const diffToMonday = day === 0 ? 6 : day - 1;

  // Current week Monday
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - diffToMonday);

  // Previous week
  const startOfLastWeek = new Date(startOfWeek);
  startOfLastWeek.setDate(startOfWeek.getDate() - 7);

  const endOfLastWeek = new Date(startOfWeek);
  endOfLastWeek.setDate(startOfWeek.getDate() - 1);

  const formatDate = (d) => d.toISOString().split("T")[0];

  const query = `
    SELECT
      COALESCE(SUM(CASE WHEN date(date) BETWEEN ? AND ? THEN amount END), 0) AS currentWeekExpense,
      COALESCE(SUM(CASE WHEN date(date) BETWEEN ? AND ? THEN amount END), 0) AS lastWeekExpense
    FROM record
    WHERE user_id = ? AND type = 'expense';
  `;

  console.log(" Executing weekly query");

  db.get(
    query,
    [
      formatDate(startOfWeek),
      formatDate(today),
      formatDate(startOfLastWeek),
      formatDate(endOfLastWeek),
      userId,
    ],
    (err, row) => {
      if (err) {
        console.error(" Error fetching weekly transactions:", err.message);
        return res.status(500).json({ error: "Internal server error" });
      }

      const currentWeekExpense = row?.currentWeekExpense || 0;
      const lastWeekExpense = row?.lastWeekExpense || 0;

      let message = "";
      if (currentWeekExpense < lastWeekExpense) {
        message = " Great job! You spent less this week than last week.";
      } else if (currentWeekExpense > lastWeekExpense) {
        message = " Heads up! You spent more this week than last week.";
      } else {
        message = "Steady spending! Same as last week.";
      }

      console.log(" Weekly response:", { currentWeekExpense, lastWeekExpense, message });

      res.json({ currentWeekExpense, lastWeekExpense, message });
    }
  );
});

module.exports = router;
