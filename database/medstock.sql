-- Medical Stock Management Database Schema
-- Database: medstock

-- Create database
CREATE DATABASE IF NOT EXISTS medstock;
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
('Multivitamin', 'MV99001', 45, '2026-03-12', 4, 1.10, 5);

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
(5, 5, 45.00, 1, 'Michael Brown');