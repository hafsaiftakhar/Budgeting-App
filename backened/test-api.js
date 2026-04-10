const sqlite3 = require('sqlite3').verbose();
const path = require('path');

console.log('🔍 Testing Database Connection...');

// Test database connection
const dbPath = path.resolve(__dirname, 'config/budget.db');
console.log('📁 Database path:', dbPath);

// Check if file exists
const fs = require('fs');
if (fs.existsSync(dbPath)) {
    console.log('✅ Database file exists');
    console.log('📊 File size:', fs.statSync(dbPath).size, 'bytes');
} else {
    console.log('❌ Database file does not exist');
    process.exit(1);
}

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('❌ Database connection error:', err.message);
        process.exit(1);
    } else {
        console.log('✅ Connected to the SQLite database.');

        // Check if users table exists
        db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='users'", [], (err, row) => {
            if (err) {
                console.error('❌ Error checking users table:', err.message);
            } else if (row) {
                console.log('✅ Users table exists');

                // Check users
                db.all('SELECT id, email, first_name, last_name FROM users', [], (err, rows) => {
                    if (err) {
                        console.error('❌ Error querying users:', err.message);
                    } else {
                        console.log('📋 Users in database:');
                        if (rows.length === 0) {
                            console.log('   No users found');
                        } else {
                            rows.forEach(user => {
                                console.log(`   ID: ${user.id}, Email: ${user.email}, Name: ${user.first_name} ${user.last_name}`);
                            });
                        }
                    }

                    // Close database
                    db.close((err) => {
                        if (err) {
                            console.error('❌ Error closing database:', err.message);
                        } else {
                            console.log('✅ Database connection closed');
                        }
                    });
                });
            } else {
                console.log('❌ Users table does not exist');
                db.close();
            }
        });
    }
});
