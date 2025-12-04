const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { getDb } = require('../config/db');

// Register User
router.post('/register', async (req, res) => {
    try {
        const { fullname, email, password, role } = req.body;
        const db = await getDb();

        // Check if user exists
        const existing = await db.get('SELECT * FROM users WHERE email = ?', [email]);
        if (existing) {
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert
        await db.run(
            'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [fullname, email, hashedPassword, role || 'staff']
        );

        res.json({ success: true, message: 'Registration successful' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Login User
router.post('/login', async (req, res) => {
    try {
        const { email, password, role } = req.body;
        const db = await getDb();

        const user = await db.get('SELECT * FROM users WHERE email = ? AND role = ?', [email, role]);
        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid credentials or role' });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);

        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, name: user.full_name },
            process.env.JWT_SECRET || 'supersecretmedicalkey',
            { expiresIn: '1d' }
        );

        res.json({ success: true, token, user: { id: user.id, name: user.full_name, role: user.role } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
