const express = require('express');
const router = express.Router();
const db = require('../config/db');
const moment = require('moment'); // ✅ Added

const predefinedCategories = [
  "Beauty", "Clothing", "Education", "Electronics", "Entertainment", "Food",
  "Health", "Home", "Insurance", "Shopping", "Social", "Sport", "Tax", "Mobile Phone", "Transportation",
];

// ---------------------- Ensure Tables Exist ---------------------- //
db.run(`CREATE TABLE IF NOT EXISTS budgets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  amount REAL NOT NULL,
  created_at TEXT NOT NULL,
  user_id TEXT NOT NULL
)`);

db.run(`CREATE TABLE IF NOT EXISTS record (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  amount REAL NOT NULL,
  category TEXT NOT NULL,
  date TEXT NOT NULL,
  user_id TEXT NOT NULL
)`);


// ---------------- Fetch Budget Data ----------------
router.get("/data", (req, res) => {
  const { user_id, userId, filter, date, startDate, endDate } = req.query;
  const uid = user_id || userId; // dono me se jo mila usko use karo

  console.log("🔹 Incoming request =>", { uid, filter, date, startDate, endDate });

  if (!uid || !filter) {
    return res.status(400).json({ error: "user_id and filter are required" });
  }

  let query = "";
  let params = [];

  if (filter === "daily") {
    query = `
      SELECT category, SUM(amount) AS amount
      FROM budgets
      WHERE user_id = ?
        AND date(created_at) = date(?)
      GROUP BY category
    `;
    params = [uid, date || new Date().toISOString().split("T")[0]];
    console.log("📅 Daily Query =>", query, params);

  } else if (filter === "weekly") {
    query = `
      SELECT category, SUM(amount) AS amount
      FROM budgets
      WHERE user_id = ?
        AND date(created_at) BETWEEN date(?) AND date(?)
      GROUP BY category
    `;
    params = [uid, startDate, endDate];
    console.log("📅 Weekly Query =>", query, params);

  } else if (filter === "monthly") {
   query = `
    SELECT category, SUM(amount) AS amount
    FROM budgets
    WHERE user_id = ?
      AND date(created_at) BETWEEN date(?) AND date(?)
    GROUP BY category
  `;
  params = [uid, startDate, endDate];
  console.log("📅 Monthly Query =>", query, params);
}

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error("❌ Database error:", err);
      return res.status(500).json({ error: "Database query failed" });
    }

    console.log("✅ Query Result =>", rows);
    res.json({ data: rows });
  });
});

module.exports = router;

// ---------------------- Get All Categories ---------------------- //
router.get('/categories', (req, res) => {
  const userId = req.query.userId;
  if (!userId) return res.status(400).json({ error: 'User ID required' });

  console.log("🔹 [GET /categories] userId:", userId);

  const query = `SELECT DISTINCT category FROM budgets WHERE user_id = ?`;
  db.all(query, [userId], (err, results) => {
    if (err) {
      console.error('❌ Category fetch error:', err.message);
      return res.status(500).json({ error: err.message });
    }
    const userCategories = results.map(r => r.category);
    const allCategories = [...new Set([...predefinedCategories, ...userCategories])];
    console.log("✅ Categories:", allCategories);

    res.json({ data: allCategories });
  });
});

// ---------------------- Save Budget ---------------------- //
router.post('/save-budget', (req, res) => {
  let { category, amount, user_id } = req.body;
  if (!category || !amount || !user_id) {
    return res.status(400).json({ error: 'Category, amount and user_id are required' });
  }

  if (typeof category === 'object' && category !== null) {
    category = category.name;
  }

  console.log("🔹 [POST /save-budget] =>", { user_id, category, amount });

  const query = `INSERT INTO budgets (category, amount, created_at, user_id) 
                 VALUES (?, ?, datetime('now'), ?)`;
  db.run(query, [category, amount, user_id], function (err) {
    if (err) {
      console.error('❌ Save error:', err.message);
      return res.status(500).json({ error: 'Error saving budget' });
    }
    console.log("✅ Budget saved, rowId:", this.lastID);
    res.json({ message: 'Budget saved successfully', data: { id: this.lastID } });
  });
});

// ---------------------- Delete Today's Budget Category ---------------------- //
router.delete('/delete-category', (req, res) => {
  console.log("🔹 DELETE request body:", req.body);
  const { category, user_id } = req.body;

  if (!category || !user_id) {
    return res.status(400).json({ error: 'Category and user_id required' });
  }

  const query = `DELETE FROM budgets WHERE category = ? AND user_id = ?`;

  db.run(query, [category, user_id], function(err) {
    if (err) return res.status(500).json({ error: err.message });

    console.log("✅ Deleted rows:", this.changes);
    res.json({ message: 'Category deleted successfully', data: { deleted: this.changes } });
  });
});


// ---------------------- Expense per Category (daily/weekly/monthly) ---------------------- //
router.get('/expense-per-category', (req, res) => {
  const filter = req.query.filter || 'daily';
  const userId = req.query.userId;
  if (!userId) return res.status(400).json({ error: 'User ID required' });

  console.log("🔹 [GET /expense-per-category] =>", { userId, filter });

  let query = '';
  if (filter === 'weekly') {
    query = `SELECT category, SUM(amount) AS spent FROM record 
             WHERE user_id = ? AND type = 'expense' 
             AND date(date) >= date('now', '-6 days') 
             GROUP BY category`;
  } else if (filter === 'monthly') {
    query = `SELECT category, SUM(amount) AS spent FROM record 
             WHERE user_id = ? AND type = 'expense' 
             AND strftime('%m', date) = strftime('%m', 'now') 
             AND strftime('%Y', date) = strftime('%Y', 'now') 
             GROUP BY category`;
  } else {
    query = `SELECT category, SUM(amount) AS spent FROM record 
             WHERE user_id = ? AND type = 'expense' 
             AND date(date) = date('now') 
             GROUP BY category`;
  }

  db.all(query, [userId], (err, results) => {
    if (err) {
      console.error('❌ Expense fetch error:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }
    console.log("✅ Expense Results:", results);
    res.json({ data: results });
  });
});

module.exports = router;
