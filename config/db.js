const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');
const bcrypt = require('bcrypt');

const dbPath = path.resolve(__dirname, '../database/medstock.sqlite');

let dbPromise;

async function setupDatabase() {
    const db = await open({
        filename: dbPath,
        driver: sqlite3.Database
    });

    console.log('Connected to SQLite database at', dbPath);

    // Create Tables
    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT DEFAULT 'staff',
            phone TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS suppliers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            company TEXT NOT NULL,
            email TEXT,
            phone TEXT,
            address TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            description TEXT
        );

        CREATE TABLE IF NOT EXISTS medicines (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            batch_number TEXT NOT NULL,
            quantity INTEGER NOT NULL DEFAULT 0,
            expiry_date DATE NOT NULL,
            supplier_id INTEGER,
            price_per_unit REAL NOT NULL,
            category_id INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL,
            FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS sales (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            medicine_id INTEGER NOT NULL,
            quantity_sold INTEGER NOT NULL,
            total_amount REAL NOT NULL,
            sold_by INTEGER,
            sold_to TEXT,
            sale_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE,
            FOREIGN KEY (sold_by) REFERENCES users(id) ON DELETE SET NULL
        );
    `);
    
    // Setup demo data if empty
    const adminExists = await db.get("SELECT * FROM users WHERE role = 'admin'");
    if (!adminExists) {
        const hashedPassword = await bcrypt.hash('admin@saral', 10);
        await db.run(
            "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)",
            ['Admin User', 'admin@medstock.com', hashedPassword, 'admin']
        );
        console.log('Default admin created: admin@medstock.com / admin@saral');
        
        // Setup initial default categories
        await db.run("INSERT INTO categories (name, description) VALUES ('Analgesics', 'Painkillers')");
        await db.run("INSERT INTO categories (name, description) VALUES ('Antibiotics', 'Bacterial infections')");
        await db.run("INSERT INTO categories (name, description) VALUES ('Vitamins', 'Supplements')");
        
        // Setup default supplier
        await db.run("INSERT INTO suppliers (name, company, email, phone) VALUES (?, ?, ?, ?)",
            ['John Doe', 'MediSupply', 'contact@medisupply.com', '1234567890']);
            
        // Setup demo medicines
        await db.run(`INSERT INTO medicines (name, batch_number, quantity, expiry_date, supplier_id, price_per_unit, category_id)
            VALUES 
            ('Paracetamol', 'BATCH01', 150, date('now', '+1 year'), 1, 15.50, 1),
            ('Amoxicillin', 'BATCH02', 75, date('now', '+6 months'), 1, 45.00, 2),
            ('Vitamin C', 'BATCH03', 300, date('now', '+2 years'), 1, 10.00, 3),
            ('Ibuprofen', 'BATCH04', 30, date('now', '+2 months'), 1, 20.00, 1)
        `);
    }

    return db;
}

dbPromise = setupDatabase();

module.exports = {
    getDb: () => dbPromise
};
