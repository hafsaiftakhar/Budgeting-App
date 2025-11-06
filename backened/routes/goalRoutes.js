const express = require("express");
const router = express.Router();
const db = require("../config/db"); // SQLite connection

// ✅ Create goals table (with user_id as foreign key)
db.run(`
  CREATE TABLE IF NOT EXISTS goals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    targetAmount REAL NOT NULL,
    currentProgress REAL NOT NULL,
    deadline TEXT NOT NULL,
    achieved INTEGER NOT NULL DEFAULT 0,
    user_id INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )
`, (err) => {
  if (err) {
    console.error("Error creating goals table:", err.message);
  } else {
    console.log("✅ Goals table ready.");
  }
});

// 📌 Get all goals for a specific user
router.get("/goals", (req, res) => {
  const userId = req.query.user_id || req.query.userId || req.headers["user-id"];

  if (!userId) {
    return res.status(400).json({ error: "User ID is required" });
  }

  const sql = "SELECT * FROM goals WHERE user_id = ? ORDER BY deadline ASC";
  db.all(sql, [userId], (err, rows) => {
    if (err) {
      console.error("Error fetching goals:", err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// 📌 Add new goal
router.post("/goals", (req, res) => {
  const { name, targetAmount, currentProgress = 0, deadline, user_id } = req.body;

  if (!name || !targetAmount || !deadline || !user_id) {
    return res.status(400).json({ error: "Name, targetAmount, deadline, and user_id are required" });
  }

  const achieved = parseFloat(currentProgress) >= parseFloat(targetAmount) ? 1 : 0;

  const sql = `
    INSERT INTO goals (name, targetAmount, currentProgress, deadline, achieved, user_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.run(sql, [name, targetAmount, currentProgress, deadline, achieved, user_id], function (err) {
    if (err) {
      console.error("Error adding goal:", err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json({ id: this.lastID, name, targetAmount, currentProgress, deadline, achieved, user_id });
  });
});

// 📌 Update entire goal (PUT)
router.put("/goals/:id", (req, res) => {
  const { name, targetAmount, currentProgress, deadline, achieved, user_id } = req.body;

  if (!user_id) {
    return res.status(400).json({ error: "User ID is required" });
  }

  const sql = `
    UPDATE goals
    SET name = ?, targetAmount = ?, currentProgress = ?, deadline = ?, achieved = ?
    WHERE id = ? AND user_id = ?
  `;
  db.run(sql, [name, targetAmount, currentProgress, deadline, achieved, req.params.id, user_id], function (err) {
    if (err) {
      console.error("Error updating goal:", err.message);
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Goal not found or not yours" });
    }
    db.get("SELECT * FROM goals WHERE id = ? AND user_id = ?", [req.params.id, user_id], (err, row) => {
      if (err) {
        console.error("Error fetching updated goal:", err.message);
        return res.status(500).json({ error: err.message });
      }
      res.json(row);
    });
  });
});

// 📌 Update progress only (PATCH)
router.patch("/goals/:id/progress", (req, res) => {
  const { currentProgress, achieved, user_id } = req.body;

  if (!user_id) {
    return res.status(400).json({ error: "User ID is required" });
  }

  const sql = `
    UPDATE goals
    SET currentProgress = ?, achieved = ?
    WHERE id = ? AND user_id = ?
  `;
  db.run(sql, [currentProgress, achieved, req.params.id, user_id], function (err) {
    if (err) {
      console.error("Error updating goal progress:", err.message);
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Goal not found or not yours" });
    }
    db.get("SELECT * FROM goals WHERE id = ? AND user_id = ?", [req.params.id, user_id], (err, row) => {
      if (err) {
        console.error("Error fetching goal after progress update:", err.message);
        return res.status(500).json({ error: err.message });
      }
      res.json(row);
    });
  });
});

// 📌 Delete a goal
router.delete("/goals/:id", (req, res) => {
  const user_id = req.query.user_id || req.body.user_id;

  if (!user_id) {
    return res.status(400).json({ error: "User ID is required" });
  }

  const sql = "DELETE FROM goals WHERE id = ? AND user_id = ?";
  db.run(sql, [req.params.id, user_id], function (err) {
    if (err) {
      console.error("Error deleting goal:", err.message);
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Goal not found or not yours" });
    }
    res.json({ message: "Goal deleted successfully." });
  });
});

module.exports = router;
