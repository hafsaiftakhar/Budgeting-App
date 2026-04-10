const express = require("express");
const router = express.Router();
const db = require('../config/db'); // SQLite connection

// Monthly Report
router.get("/monthly", (req, res) => {
  const { month, year, user_id } = req.query;
  if (!month || !year || !user_id) {
    return res.status(400).json({ success: false, message: "Month, year, and user_id are required" });
  }

  const formattedMonth = `${year}-${month.toString().padStart(2, "0")}`; // Fixed template literal

  const query = `
    SELECT category, type, SUM(amount) AS amount
    FROM record
    WHERE strftime('%Y-%m', date) = ? AND user_id = ?
    GROUP BY category, type
  `;

  db.all(query, [formattedMonth, user_id], (err, results) => {
    if (err) {
      console.error("Monthly Report Error:", err.message);
      return res.status(500).json({ success: false, message: "Database error" });
    }
    res.json({ success: true, report: results });
  });
});

// Weekly Report
router.get("/weekly", (req, res) => {
  const { start_date, end_date, user_id } = req.query;
  if (!start_date || !end_date || !user_id) {
    return res.status(400).json({ success: false, message: "Start date, end date, and user_id are required" });
  }

  const query = `
    SELECT category, type, SUM(amount) AS amount
    FROM record
    WHERE date BETWEEN ? AND ? AND user_id = ?
    GROUP BY category, type
  `;

  db.all(query, [start_date, end_date, user_id], (err, results) => {
    if (err) {
      console.error("Weekly Report Error:", err.message);
      return res.status(500).json({ success: false, message: "Database error" });
    }
    res.json({ success: true, report: results });
  });
});

// Custom Date Range Report
router.get("/custom", (req, res) => {
  const { start_date, end_date, user_id } = req.query;
  if (!start_date || !end_date || !user_id) {
    return res.status(400).json({ success: false, message: "Start date, end date, and user_id are required" });
  }

  const query = `
    SELECT category, type, SUM(amount) AS amount
    FROM record
    WHERE date BETWEEN ? AND ? AND user_id = ?
    GROUP BY category, type
  `;

  db.all(query, [start_date, end_date, user_id], (err, results) => {
    if (err) {
      console.error("Custom Report Error:", err.message);
      return res.status(500).json({ success: false, message: "Database error" });
    }
    res.json({ success: true, report: results });
  });
});

module.exports = router;
