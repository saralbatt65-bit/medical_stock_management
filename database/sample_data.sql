-- Sample Data for Medical Stock Management Database
-- This file contains sample data for testing purposes

USE medstock;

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

-- Create triggers for audit logging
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