-- Create users table for authentication
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin user
-- Username: admin
-- Email: admin@atd.com
-- Password: admin123
INSERT INTO users (username, email, password) 
VALUES ('admin', 'admin@atd.com', '$2b$10$0v4RpSnicI8Jo.DESa/kzuvxkiIuQHNLtnUd5CRcClvKDGDNGahDu')
ON DUPLICATE KEY UPDATE username=username;

-- Test the table
SELECT * FROM users;

