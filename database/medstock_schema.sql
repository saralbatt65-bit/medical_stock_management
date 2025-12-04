-- Medical Stock Management Database Schema
-- Database: medstock

-- Drop existing database and create new one
DROP DATABASE IF EXISTS medstock;
CREATE DATABASE medstock;
USE medstock;

-- Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Suppliers table
CREATE TABLE suppliers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    company VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Categories table
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT
);

-- Medicines table
CREATE TABLE medicines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    batch_number VARCHAR(50) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    expiry_date DATE NOT NULL,
    supplier_id INT,
    price_per_unit DECIMAL(10, 2) NOT NULL,
    category_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Sales table
CREATE TABLE sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    medicine_id INT NOT NULL,
    quantity_sold INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    sold_by INT,
    sold_to VARCHAR(100),
    sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE,
    FOREIGN KEY (sold_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Create indexes for better performance
CREATE INDEX idx_medicines_name ON medicines(name);
CREATE INDEX idx_medicines_expiry ON medicines(expiry_date);
CREATE INDEX idx_medicines_quantity ON medicines(quantity);
CREATE INDEX idx_medicines_supplier ON medicines(supplier_id);
CREATE INDEX idx_medicines_category ON medicines(category_id);
CREATE INDEX idx_sales_date ON sales(sale_date);
CREATE INDEX idx_sales_medicine ON sales(medicine_id);
CREATE INDEX idx_suppliers_name ON suppliers(name);
CREATE INDEX idx_users_email ON users(email);

-- Create views for common queries
CREATE VIEW medicine_details AS
SELECT 
    m.id,
    m.name,
    m.batch_number,
    m.quantity,
    m.expiry_date,
    s.name AS supplier_name,
    s.company AS supplier_company,
    c.name AS category_name,
    m.price_per_unit,
    DATEDIFF(m.expiry_date, CURDATE()) AS days_until_expiry
FROM medicines m
LEFT JOIN suppliers s ON m.supplier_id = s.id
LEFT JOIN categories c ON m.category_id = c.id;

CREATE VIEW expiring_medicines AS
SELECT 
    m.id,
    m.name,
    m.batch_number,
    m.quantity,
    m.expiry_date,
    s.name AS supplier_name,
    DATEDIFF(m.expiry_date, CURDATE()) AS days_until_expiry
FROM medicines m
LEFT JOIN suppliers s ON m.supplier_id = s.id
WHERE m.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
ORDER BY m.expiry_date;

CREATE VIEW expired_medicines AS
SELECT 
    m.id,
    m.name,
    m.batch_number,
    m.quantity,
    m.expiry_date,
    s.name AS supplier_name,
    DATEDIFF(CURDATE(), m.expiry_date) AS days_expired
FROM medicines m
LEFT JOIN suppliers s ON m.supplier_id = s.id
WHERE m.expiry_date < CURDATE()
ORDER BY m.expiry_date;

CREATE VIEW low_stock_medicines AS
SELECT 
    m.id,
    m.name,
    m.batch_number,
    m.quantity,
    c.name AS category_name
FROM medicines m
LEFT JOIN categories c ON m.category_id = c.id
WHERE m.quantity < 50
ORDER BY m.quantity;

-- Create stored procedures for common operations
DELIMITER //

CREATE PROCEDURE AddMedicine(
    IN p_name VARCHAR(100),
    IN p_batch_number VARCHAR(50),
    IN p_quantity INT,
    IN p_expiry_date DATE,
    IN p_supplier_id INT,
    IN p_price_per_unit DECIMAL(10,2),
    IN p_category_id INT
)
BEGIN
    INSERT INTO medicines (name, batch_number, quantity, expiry_date, supplier_id, price_per_unit, category_id)
    VALUES (p_name, p_batch_number, p_quantity, p_expiry_date, p_supplier_id, p_price_per_unit, p_category_id);
END //

CREATE PROCEDURE UpdateMedicine(
    IN p_id INT,
    IN p_name VARCHAR(100),
    IN p_batch_number VARCHAR(50),
    IN p_quantity INT,
    IN p_expiry_date DATE,
    IN p_supplier_id INT,
    IN p_price_per_unit DECIMAL(10,2),
    IN p_category_id INT
)
BEGIN
    UPDATE medicines 
    SET name = p_name, 
        batch_number = p_batch_number, 
        quantity = p_quantity, 
        expiry_date = p_expiry_date, 
        supplier_id = p_supplier_id, 
        price_per_unit = p_price_per_unit, 
        category_id = p_category_id
    WHERE id = p_id;
END //

CREATE PROCEDURE DeleteMedicine(IN p_id INT)
BEGIN
    DELETE FROM medicines WHERE id = p_id;
END //

CREATE PROCEDURE AddSupplier(
    IN p_name VARCHAR(100),
    IN p_company VARCHAR(100),
    IN p_email VARCHAR(100),
    IN p_phone VARCHAR(20),
    IN p_address TEXT
)
BEGIN
    INSERT INTO suppliers (name, company, email, phone, address)
    VALUES (p_name, p_company, p_email, p_phone, p_address);
END //

CREATE PROCEDURE UpdateSupplier(
    IN p_id INT,
    IN p_name VARCHAR(100),
    IN p_company VARCHAR(100),
    IN p_email VARCHAR(100),
    IN p_phone VARCHAR(20),
    IN p_address TEXT
)
BEGIN
    UPDATE suppliers 
    SET name = p_name, 
        company = p_company, 
        email = p_email, 
        phone = p_phone, 
        address = p_address
    WHERE id = p_id;
END //

CREATE PROCEDURE DeleteSupplier(IN p_id INT)
BEGIN
    DELETE FROM suppliers WHERE id = p_id;
END //

DELIMITER ;

-- Create triggers for audit logging
CREATE TABLE audit_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(50),
    operation ENUM('INSERT', 'UPDATE', 'DELETE'),
    record_id INT,
    old_values TEXT,
    new_values TEXT,
    changed_by VARCHAR(100),
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);