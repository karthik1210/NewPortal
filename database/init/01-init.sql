-- Insurance Portal Database Initialization Script

-- Create database if not exists (handled by Docker)
-- CREATE DATABASE IF NOT EXISTS insurance_portal;

-- Use the database
\c insurance_portal;

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Sample patient data for testing
INSERT INTO patients (id, name, mobile_number, email, date_of_birth, address, is_active, created_at, updated_at) 
VALUES 
    ('PAT001', 'John Doe', '9876543210', 'john.doe@example.com', '1990-01-15', '123 Main St, City, State', true, NOW(), NOW()),
    ('PAT002', 'Jane Smith', '9876543211', 'jane.smith@example.com', '1985-05-20', '456 Oak Ave, City, State', true, NOW(), NOW()),
    ('PAT003', 'Robert Johnson', '9876543212', 'robert.johnson@example.com', '1992-08-10', '789 Pine Rd, City, State', true, NOW(), NOW()),
    ('PAT004', 'Emily Davis', '9876543213', 'emily.davis@example.com', '1988-12-03', '321 Elm St, City, State', true, NOW(), NOW()),
    ('PAT005', 'Michael Wilson', '9876543214', 'michael.wilson@example.com', '1995-03-25', '654 Maple Dr, City, State', true, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_patients_mobile ON patients(mobile_number);
CREATE INDEX IF NOT EXISTS idx_patients_email ON patients(email);
CREATE INDEX IF NOT EXISTS idx_patients_active ON patients(is_active);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_patient ON auth_sessions(patient_id);
CREATE INDEX IF NOT EXISTS idx_auth_sessions_token ON auth_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_auth_sessions_expires ON auth_sessions(expires_at);

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO insurance_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO insurance_user;
