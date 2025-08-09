-- Hospital AI Voice Agent Database Setup
-- MySQL Database Schema

-- Create database
CREATE DATABASE IF NOT EXISTS hospital_booking CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hospital_booking;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    age INT NOT NULL CHECK (age > 0 AND age <= 150),
    phone VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB;

-- Create appointments table
CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    conversation_data JSON,
    appointment_date DATETIME,
    doctor_name VARCHAR(100),
    department VARCHAR(100),
    status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_appointment_date (appointment_date),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB;

-- Insert sample data for testing (optional)
-- You can uncomment these lines if you want sample data

/*
-- Sample users
INSERT INTO users (name, email, password, age, phone) VALUES
('John Doe', 'john.doe@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewgKxLzKEWnmYBYO', 35, '+1234567890'),
('Jane Smith', 'jane.smith@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewgKxLzKEWnmYBYO', 28, '+1234567891'),
('Mike Johnson', 'mike.johnson@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewgKxLzKEWnmYBYO', 42, '+1234567892');

-- Sample appointments
INSERT INTO appointments (user_id, appointment_date, doctor_name, department, status, notes) VALUES
(1, '2024-08-15 10:00:00', 'Dr. Sarah Wilson', 'Cardiology', 'confirmed', 'Regular checkup appointment'),
(2, '2024-08-16 14:30:00', 'Dr. Michael Brown', 'Dermatology', 'pending', 'Skin consultation'),
(3, '2024-08-17 09:15:00', 'Dr. Emily Davis', 'General Medicine', 'pending', 'Follow-up appointment');
*/

-- Create indexes for better performance
CREATE INDEX idx_users_email_password ON users(email, password);
CREATE INDEX idx_appointments_user_status ON appointments(user_id, status);
CREATE INDEX idx_appointments_date_status ON appointments(appointment_date, status);

-- Create a view for upcoming appointments
CREATE VIEW upcoming_appointments AS
SELECT 
    a.id,
    a.user_id,
    u.name as user_name,
    u.email as user_email,
    u.phone as user_phone,
    a.appointment_date,
    a.doctor_name,
    a.department,
    a.status,
    a.notes,
    a.created_at
FROM appointments a
JOIN users u ON a.user_id = u.id
WHERE a.appointment_date >= NOW()
  AND a.status IN ('pending', 'confirmed')
ORDER BY a.appointment_date ASC;

-- Show tables created
SHOW TABLES;

-- Show table structures
DESCRIBE users;
DESCRIBE appointments;