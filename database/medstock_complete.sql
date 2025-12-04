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

-- Insert sample categories
INSERT INTO categories (name, description) VALUES
('analgesics', 'Pain relievers'),
('antibiotics', 'Antibacterial medications'),
('antipyretics', 'Fever reducers'),
('antiseptics', 'Disinfectants'),
('vitamins', 'Vitamin supplements'),
('supplements', 'Nutritional supplements'),
('others', 'Other medical supplies');

-- Insert sample suppliers
INSERT INTO suppliers (name, company, email, phone, address) VALUES
('John Smith', 'MediSupply Distributors', 'john@medisupply.com', '+1 (555) 123-4567', '123 Healthcare Ave, Medical District, MD 12345'),
('Sarah Johnson', 'PharmaHealth Ltd', 'sarah@pharmahealth.com', '+1 (555) 987-6543', '456 Pharma Street, Health City, HC 67890'),
('Michael Brown', 'Global Meds Inc', 'michael@globalmeds.com', '+1 (555) 456-7890', '789 Global Blvd, Medicine Town, MT 11223'),
('Emily Davis', 'HealthPlus Suppliers', 'emily@healthplus.com', '+1 (555) 321-0987', '321 Wellness Way, Care Village, CV 44556');

-- Insert sample medicines
INSERT INTO medicines (name, batch_number, quantity, expiry_date, supplier_id, price_per_unit, category_id) VALUES
('Paracetamol', 'PC12345', 150, '2026-05-15', 1, 0.50, 1),
('Amoxicillin', 'AM67890', 75, '2025-12-30', 2, 1.25, 2),
('Ibuprofen', 'IB54321', 200, '2026-08-22', 3, 0.75, 1),
('Vitamin C', 'VC98765', 30, '2025-11-10', 4, 0.90, 5),
('Insulin', 'IN11223', 5, '2025-10-20', 1, 8.50, 7),
('Cetirizine', 'CE44556', 85, '2027-01-15', 2, 0.65, 3),
('Aspirin', 'AS77889', 120, '2025-09-30', 3, 0.40, 1),
('Multivitamin', 'MV99001', 45, '2026-03-12', 4, 1.10, 5),
('Doxycycline', 'DX22334', 60, '2025-08-20', 1, 2.25, 2),
('Omeprazole', 'OM55667', 90, '2025-12-01', 2, 0.85, 7);

-- Insert sample users
INSERT INTO users (full_name, email, password_hash, role, phone) VALUES
('Admin User', 'admin@medstock.com', '$2y$10$examplehash', 'admin', '+1 (555) 123-4567'),
('Staff User', 'staff@medstock.com', '$2y$10$examplehash', 'staff', '+1 (555) 987-6543');

-- Insert sample sales
INSERT INTO sales (medicine_id, quantity_sold, total_amount, sold_by, sold_to) VALUES
(1, 20, 12.50, 1, 'John Doe'),
(2, 15, 22.75, 2, 'Jane Smith'),
(3, 30, 18.00, 1, 'Robert Johnson'),
(4, 10, 15.50, 2, 'Emily Davis'),
(5, 5, 45.00, 1, 'Michael Brown'),
(1, 25, 15.63, 2, 'Sarah Wilson'),
(2, 10, 15.17, 1, 'David Miller'),
(3, 15, 9.00, 2, 'Lisa Anderson');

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

DELIMITER //

CREATE TRIGGER medicine_audit_insert
AFTER INSERT ON medicines
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (table_name, operation, record_id, new_values, changed_by)
    VALUES ('medicines', 'INSERT', NEW.id, 
            CONCAT('Name: ', NEW.name, ', Batch: ', NEW.batch_number, ', Quantity: ', NEW.quantity), 
            USER());
END //

CREATE TRIGGER medicine_audit_update
AFTER UPDATE ON medicines
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (table_name, operation, record_id, old_values, new_values, changed_by)
    VALUES ('medicines', 'UPDATE', NEW.id, 
            CONCAT('Name: ', OLD.name, ', Quantity: ', OLD.quantity), 
            CONCAT('Name: ', NEW.name, ', Quantity: ', NEW.quantity), 
            USER());
END //

CREATE TRIGGER medicine_audit_delete
AFTER DELETE ON medicines
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (table_name, operation, record_id, old_values, changed_by)
    VALUES ('medicines', 'DELETE', OLD.id, 
            CONCAT('Name: ', OLD.name, ', Batch: ', OLD.batch_number, ', Quantity: ', OLD.quantity), 
            USER());
END //

DELIMITER ;