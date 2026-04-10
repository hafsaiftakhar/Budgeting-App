const express = require('express');
const nodemailer = require('nodemailer');
const sqlite3 = require('sqlite3').verbose();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const router = express.Router();

const JWT_SECRET = 'MyVeryStrongSecret123$!';

// SQLite connection
const db = require('../config/db');

// Ensure users table exists
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

// Global OTP store
global.otpStore = global.otpStore || {};
const otpStore = global.otpStore;

// Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'hafsaiftakhar123@gmail.com',
    pass: 'ikjk nvua nfui flcu', // use app password
  },
});

transporter.verify((err, success) => {
  if (err) console.log('Nodemailer Error:', err);
  else console.log('Server ready to send emails');
});

// ------------------- SIGNUP -------------------
// ------------------- SIGNUP -------------------
router.post('/signup', async (req, res) => {
  console.log('📥 /signup route called with body:', req.body);

  const { first_name, last_name, email, password } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();

  if (!first_name || !last_name || !email || !password) {
    console.log('❌ Missing fields in signup');
    return res.status(400).json({ message: 'All fields are required' });
  }

  if (password.length < 6) {
    console.log('❌ Password too short');
    return res.status(400).json({ message: 'Password must be at least 6 characters long' });
  }

  try {
    db.get('SELECT * FROM users WHERE email = ?', [normalizedEmail], async (err, user) => {
      if (err) {
        console.error('💥 Database error during signup:', err);
        return res.status(500).json({ message: 'Database error' });
      }
      if (user) {
        console.log('❌ Email already exists:', normalizedEmail);
        return res.status(400).json({ message: 'Email already exists' });
      }

      console.log('✅ Email is new, hashing password...');
      const hashedPassword = await bcrypt.hash(password, 10);

      db.run(
        'INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)',
        [first_name, last_name, normalizedEmail, hashedPassword],
        function (err) {
          if (err) {
            console.error('💥 Failed to insert user:', err);
            return res.status(500).json({ message: 'Signup failed' });
          }

          const userId = this.lastID;
          console.log('✅ User inserted with ID:', userId);

          // Generate OTP for signup
          const otp = Math.floor(100000 + Math.random() * 900000).toString();
          otpStore[normalizedEmail] = { otp, expiresAt: Date.now() + 10 * 60 * 1000 };
          console.log('🔑 OTP generated for signup:', otp);

          // Send OTP email
          transporter.sendMail({
            from: 'hafsaiftakhar123@gmail.com',
            to: normalizedEmail,
            subject: 'Signup OTP Verification',
            text: `Welcome! Your OTP code is ${otp}. Valid for 10 minutes.`,
          }, (error) => {
            if (error) {
              console.error('💌 Failed to send OTP email:', error);
            } else {
              console.log('📧 OTP email sent successfully to:', normalizedEmail);
            }
          });

          res.status(201).json({
            message: 'User created successfully. OTP sent to your email.',
            userId,
            email: normalizedEmail,
          });
        }
      );
    });
  } catch (error) {
    console.error('💥 Unexpected error in /signup:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ------------------- LOGIN -------------------
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();

  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

  try {
    db.get('SELECT * FROM users WHERE email = ?', [normalizedEmail], async (err, user) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (!user) return res.status(400).json({ message: 'Invalid email or password' });

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) return res.status(400).json({ message: 'Invalid email or password' });

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });

      res.json({
        message: 'Login successful',
        userId: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: normalizedEmail,
        token,
      });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ------------------- FORGOT PASSWORD -------------------

router.post('/forgot-password', (req, res) => {

  const { email } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();
  console.log('🔹 Forgot-password email received:', req.body.email);
  console.log('🔹 Normalized email:', normalizedEmail);
  if (!email) return res.status(400).json({ message: 'Email is required' });

  db.get('SELECT * FROM users WHERE email = ?', [normalizedEmail], (err, user) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (!user) return res.status(400).json({ message: 'Email not found' });

    // Generate OTP for reset
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore[`reset_${normalizedEmail}`] = { otp, expiresAt: Date.now() + 10 * 60 * 1000 };
    console.log('🔑 OTP generated for password reset:', otp);

    transporter.sendMail({
      from: 'hafsaiftakhar123@gmail.com',
      to: normalizedEmail,
      subject: 'Password Reset OTP',
      text: `Your password reset OTP is ${otp}. Valid for 10 minutes.`,
    }, (error) => {
      if (error) return res.status(500).json({ message: 'Failed to send OTP email' });


      res.json({ message: 'Password reset OTP sent to your email' });
      console.log('📧 Password reset OTP email sent successfully to:', normalizedEmail);
    });
  });
});

// ------------------- RESET PASSWORD -------------------
// ------------------- RESET PASSWORD -------------------
router.post('/reset-password', async (req, res) => {
  const { email, otp, newPassword } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();
  console.log('🔹 /reset-password called with:', { email, otp, newPassword });

  const stored = otpStore[`reset_${normalizedEmail}`];
  console.log('🔹 Stored OTP in otpStore:', stored);

  // Check for missing fields
  if (!email || !otp || !newPassword) {
    console.warn('⚠️ Missing fields in request');
    return res.status(400).json({ message: 'All fields are required' });
  }

  // Check if OTP exists
  if (!stored) {
    console.warn('⚠️ OTP not found or expired for:', normalizedEmail);
    return res.status(400).json({ message: 'OTP not found or expired' });
  }

  // Check if OTP matches
  if (stored.otp !== otp) {
    console.warn('⚠️ Invalid OTP provided:', otp, 'Expected:', stored.otp);
    return res.status(400).json({ message: 'Invalid OTP' });
  }

  // Check if OTP is expired
  if (Date.now() > stored.expiresAt) {
    console.warn('⚠️ OTP expired for:', normalizedEmail);
    delete otpStore[`reset_${normalizedEmail}`];
    return res.status(400).json({ message: 'OTP expired' });
  }

  try {
    console.log('🔑 OTP verified, hashing new password...');
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    console.log('🔑 Password hashed successfully');

    db.run(
      'UPDATE users SET password = ? WHERE email = ?',
      [hashedPassword, normalizedEmail],
      function (err) {
        if (err) {
          console.error('💥 Database error while updating password:', err);
          return res.status(500).json({ message: 'Failed to reset password' });
        }

        if (this.changes === 0) {
          console.warn('⚠️ No user found to update password for:', normalizedEmail);
          return res.status(404).json({ message: 'User not found' });
        }

        console.log('✅ Password updated successfully for:', normalizedEmail);
        delete otpStore[`reset_${normalizedEmail}`];
        res.json({ message: 'Password reset success' });
      }
    );
  } catch (error) {
    console.error('💥 Error during password reset:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Resend OTP
router.post('/otp/resend', (req, res) => {
  const { email, type } = req.body; // type: 'signup' or 'reset'
  const normalizedEmail = email?.trim().toLowerCase();
  if (!email || !type) return res.status(400).json({ message: 'Email and type are required' });

  db.get('SELECT * FROM users WHERE email = ?', [normalizedEmail], (err, user) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (!user && type === 'reset') return res.status(400).json({ message: 'Email not found' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const key = type === 'signup' ? normalizedEmail : `reset_${normalizedEmail}`;
    otpStore[key] = { otp, expiresAt: Date.now() + 10 * 60 * 1000 };

    const subject = type === 'signup' ? 'Signup OTP' : 'Password Reset OTP';
    transporter.sendMail({
      from: 'hafsaiftakhar123@gmail.com',
      to: normalizedEmail,
      subject,
      text: `Your OTP code is ${otp}. Valid for 10 minutes.`,
    }, (error) => {
      if (error) return res.status(500).json({ message: 'Failed to send OTP email' });
      res.json({ message: 'OTP sent successfully' });
    });
  });
});

// Verify OTP
// Verify OTP
router.post('/otp/verify', (req, res) => {
  const { email, otp, type } = req.body; // type: 'signup' or 'reset'
  const normalizedEmail = email?.trim().toLowerCase();
  if (!email || !otp || !type)
    return res.status(400).json({ message: 'Email, OTP, and type are required' });

  const key = type === 'signup' ? normalizedEmail : `reset_${normalizedEmail}`;
  const stored = otpStore[key];

  if (!stored)
    return res.status(400).json({ message: 'No OTP found. Please request again.' });

  if (Date.now() > stored.expiresAt) {
    delete otpStore[key];
    return res.status(400).json({ message: 'OTP expired.' });
  }

  if (String(stored.otp) !== String(otp))
    return res.status(400).json({ message: 'Invalid OTP' });

  // Only delete OTP for signup, not for reset
  if (type === 'signup') delete otpStore[key];

  res.json({
    message: type === 'signup'
      ? 'Signup OTP verified successfully'
      : 'Reset password OTP verified successfully'
  });
});
// ------------------- CHANGE PASSWORD -------------------
router.post('/change-password', async (req, res) => {
  const { email, oldPassword, newPassword } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();

  if (!email || !oldPassword || !newPassword) {
    return res.status(400).json({ message: 'Email, old password, and new password are required' });
  }

  try {
    db.get('SELECT * FROM users WHERE email = ?', [normalizedEmail], async (err, user) => {
      if (err) {
        console.error('Database error during change-password:', err);
        return res.status(500).json({ message: 'Database error' });
      }
      if (!user) return res.status(404).json({ message: 'User not found' });

      // Compare old password
      const isMatch = await bcrypt.compare(oldPassword, user.password);
      if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password in DB
      db.run(
        'UPDATE users SET password = ? WHERE email = ?',
        [hashedPassword, normalizedEmail],
        function (updateErr) {
          if (updateErr) {
            console.error('Failed to update password:', updateErr);
            return res.status(500).json({ message: 'Failed to update password' });
          }

          if (this.changes === 0) return res.status(404).json({ message: 'No user updated' });

          res.json({ message: 'Password changed successfully' });
        }
      );
    });
  } catch (error) {
    console.error('Error in change-password route:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});



module.exports = router;
