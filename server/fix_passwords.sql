-- Fix all admin user passwords to 'password123'
-- This hash was generated using: get_password_hash("password123")
-- Run this in your database to update all admin passwords

-- First, let's see what we're updating
SELECT id, username, email, role, is_active, is_verified 
FROM users 
WHERE role = 'admin';

-- Update all admin passwords to 'password123'
-- The hash below is for 'password123' generated with bcrypt
UPDATE users 
SET hashed_password = '$2b$12$GEA.YrnYJWRYbXFss/pEle8uXCQBM2beVwJrMsKhJGkQt47Q9QdEe'
WHERE role = 'admin';

-- Verify the update
SELECT id, username, email, role, is_active, is_verified,
       LEFT(hashed_password, 30) as password_hash_preview
FROM users 
WHERE role = 'admin';


