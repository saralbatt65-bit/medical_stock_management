const express = require('express');
const router = express.Router();
const { getDb } = require('../config/db');

router.get('/stats', async (req, res) => {
    try {
        const db = await getDb();
        const total_medicines = (await db.get('SELECT COUNT(*) as c FROM medicines')).c;
        const low_stock = (await db.get('SELECT COUNT(*) as c FROM medicines WHERE quantity < 50')).c;
        const total_suppliers = (await db.get('SELECT COUNT(*) as c FROM suppliers')).c;
        
        // SQLite date difference calculation
        const expiring_soon = (await db.get("SELECT COUNT(*) as c FROM medicines WHERE (julianday(expiry_date) - julianday('now')) BETWEEN 0 AND 30")).c;

        res.json({
            success: true,
            stats: {
                total_medicines,
                low_stock,
                total_suppliers,
                expiring_soon
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
    }
});

module.exports = router;
