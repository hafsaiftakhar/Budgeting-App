const express = require('express');
const router = express.Router();
const db = require('../config/db'); // SQLite connection

// ✅ Get user-specific backup
const getBackup = (req, res) => {
  const userId = req.query.user_id;
  console.log('🔍 GET /backup called with user_id:', userId);

  if (!userId) {
    console.warn('⚠️ No user_id provided');
    return res.status(400).json({ error: 'user_id is required' });
  }

  const budgetsQuery = `SELECT * FROM budgets WHERE user_id = ?;`;
  const transactionsQuery = `SELECT * FROM record WHERE user_id = ? ORDER BY date DESC;`;

  db.serialize(() => {
    console.log('📦 Fetching budgets...');
    db.all(budgetsQuery, [userId], (err, budgets) => {
      if (err) {
        console.error('❌ Backup fetch error (budgets):', err.message);
        return res.status(500).json({ error: 'Database error fetching budgets' });
      }
      console.log(`✅ Fetched ${budgets.length} budgets`);

      console.log('📦 Fetching transactions...');
      db.all(transactionsQuery, [userId], (err2, transactions) => {
        if (err2) {
          console.error('❌ Backup fetch error (transactions):', err2.message);
          return res.status(500).json({ error: 'Database error fetching transactions' });
        }
        console.log(`✅ Fetched ${transactions.length} transactions`);

        res.json({ budgets, transactions });
      });
    });
  });
};

// ✅ Restore user-specific backup
const restoreBackup = (req, res) => {
  const { user_id, data } = req.body;
  console.log('🔄 POST /backup/restore called for user_id:', user_id);

  if (!user_id) {
    console.warn('⚠️ No user_id provided');
    return res.status(400).json({ error: 'user_id is required' });
  }

  if (!data || !Array.isArray(data.budgets) || !Array.isArray(data.transactions)) {
    console.warn('⚠️ Invalid backup data received:', data);
    return res.status(400).json({ error: 'Invalid backup data' });
  }

  const { budgets, transactions } = data;

  db.serialize(() => {
    console.log('🗑 Deleting old user data...');
    db.run('BEGIN TRANSACTION');

    db.run('DELETE FROM budgets WHERE user_id = ?', [user_id], (err) => {
      if (err) console.error('❌ Error deleting budgets:', err.message);
      else console.log('✅ Old budgets deleted');
    });

    db.run('DELETE FROM record WHERE user_id = ?', [user_id], (err) => {
      if (err) console.error('❌ Error deleting transactions:', err.message);
      else console.log('✅ Old transactions deleted');
    });

    console.log('➕ Inserting budgets...');
    const insertBudget = db.prepare(
      `INSERT INTO budgets (user_id, category, amount, created_at) VALUES (?, ?, ?, ?)`
    );
    for (const b of budgets) {
      insertBudget.run([user_id, b.category, b.amount, b.created_at], (err) => {
        if (err) console.error('❌ Insert budget error:', err.message);
      });
    }
    insertBudget.finalize(() => console.log(`✅ Inserted ${budgets.length} budgets`));

    console.log('➕ Inserting transactions...');
    const insertTransaction = db.prepare(
      `INSERT INTO record (user_id, type, amount, category, date) VALUES (?, ?, ?, ?, ?)`
    );
    for (const t of transactions) {
      insertTransaction.run([user_id, t.type, t.amount, t.category, t.date], (err) => {
        if (err) console.error('❌ Insert transaction error:', err.message);
      });
    }
    insertTransaction.finalize(() => console.log(`✅ Inserted ${transactions.length} transactions`));

    db.run('COMMIT', (err) => {
      if (err) {
        console.error('❌ Restore commit error:', err.message);
        return res.status(500).json({ error: 'Restore failed' });
      }

      console.log('🎉 Backup restored successfully!');
      res.json({
        message: 'Backup restored successfully',
        budgetsRestored: budgets.length,
        transactionsRestored: transactions.length,
        restoredAt: new Date().toISOString(),
      });
    });
  });
};

// Routes
router.get('/', getBackup);
router.post('/restore', restoreBackup);

module.exports = router;
