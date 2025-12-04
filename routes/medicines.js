const express = require('express');
const router = express.Router();
const { getDb } = require('../config/db');

// Get all medicines (with supplier and category info)
router.get('/', async (req, res) => {
    try {
        const db = await getDb();
        const query = `
            SELECT 
                m.id, 
                m.name, 
                m.batch_number, 
                m.quantity, 
                m.expiry_date, 
                s.name AS supplier_name,
                c.name AS category_name
            FROM medicines m
            LEFT JOIN suppliers s ON m.supplier_id = s.id
            LEFT JOIN categories c ON m.category_id = c.id
        `;
        const medicines = await db.all(query);
        res.json({ success: true, medicines });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Add new medicine
router.post('/', async (req, res) => {
    try {
        const { name, batch_number, quantity, expiry_date, supplier_id, price_per_unit, category_id } = req.body;
        const db = await getDb();
        await db.run(`
            INSERT INTO medicines (name, batch_number, quantity, expiry_date, supplier_id, price_per_unit, category_id)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [name, batch_number, quantity, expiry_date, supplier_id || null, price_per_unit, category_id || null]);
        res.json({ success: true, message: 'Medicine added successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Delete medicine
router.delete('/:id', async (req, res) => {
    try {
        const db = await getDb();
        await db.run('DELETE FROM medicines WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Medicine deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
