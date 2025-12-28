-- SQL Queries to Insert Super Admin User and Admin Record
-- Replace the placeholder values with your actual data

-- Step 1: Generate a UUID for the user (or use a specific one)
-- You can generate one using: SELECT gen_random_uuid();

-- Step 2: Hash your password using bcrypt
-- You can use Python to generate the hash:
-- from app.core.security import get_password_hash
-- hashed = get_password_hash("your_password_here")
-- Or use an online bcrypt generator

-- ============================================
-- INSERT SUPER ADMIN USER
-- ============================================
-- Replace these values:
-- - 'user_uuid_here' with a UUID (e.g., gen_random_uuid())
-- - 'super_admin' with your desired username
-- - 'superadmin@example.com' with your email
-- - 'bcrypt_hash_here' with your bcrypt hashed password
-- - '2024-01-01 00:00:00' with current timestamp

INSERT INTO users (
    id,
    username,
    email,
    hashed_password,
    role,
    is_active,
    is_verified,
    is_superuser,
    created_at,
    updated_at
) VALUES (
    gen_random_uuid(),  -- Or use a specific UUID: '550e8400-e29b-41d4-a716-446655440000'
    'super_admin',      -- Change this to your desired username
    'superadmin@example.com',  -- Change this to your email
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqB5Q5Q5Q5',  -- Replace with your bcrypt hash (for password: 'password123')
    'super_admin',
    true,
    true,
    true,
    NOW(),
    NOW()
)
RETURNING id;

-- Save the returned UUID from above query, then use it in the next query
-- Or use a CTE (Common Table Expression) to do both in one transaction:

-- ============================================
-- COMPLETE TRANSACTION (Both inserts together)
-- ============================================
BEGIN;

-- Insert User
WITH new_user AS (
    INSERT INTO users (
        id,
        username,
        email,
        hashed_password,
        role,
        is_active,
        is_verified,
        is_superuser,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        'super_admin',              -- CHANGE THIS
        'superadmin@example.com',   -- CHANGE THIS
        '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqB5Q5Q5Q5',  -- CHANGE THIS (bcrypt hash)
        'super_admin',
        true,
        true,
        true,
        NOW(),
        NOW()
    )
    RETURNING id
)
-- Insert Admin Record using the same user_id
INSERT INTO admins (
    first_name,
    last_name,
    email,
    admin_id,
    state,
    is_super_admin,
    is_active,
    user_id,
    total_institutes_managed,
    created_at,
    updated_at
)
SELECT 
    'Super',                        -- CHANGE THIS
    'Admin',                        -- CHANGE THIS
    'superadmin@example.com',      -- CHANGE THIS (should match user email)
    'SUPER_ADMIN_001',             -- CHANGE THIS (unique admin_id)
    'All States',                  -- CHANGE THIS (or specific state name)
    true,                          -- Must be true for super admin
    true,
    new_user.id,                   -- Uses the user_id from the CTE
    0,
    NOW(),
    NOW()
FROM new_user;

COMMIT;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Check if user was created:
SELECT id, username, email, role, is_superuser, is_verified 
FROM users 
WHERE role = 'super_admin';

-- Check if admin record was created:
SELECT a.id, a.admin_id, a.first_name, a.last_name, a.email, a.is_super_admin, a.user_id, u.username
FROM admins a
JOIN users u ON a.user_id = u.id
WHERE a.is_super_admin = true;

-- ============================================
-- NOTES:
-- ============================================
-- 1. Password Hash: You need to generate a bcrypt hash for your password.
--    Example Python code:
--    from app.core.security import get_password_hash
--    print(get_password_hash("your_password"))
--
-- 2. UUID: You can use gen_random_uuid() or specify a specific UUID
--
-- 3. Required fields for Admin:
--    - first_name, last_name, email, admin_id, state (all required)
--    - is_super_admin must be true
--    - user_id must match the user.id from users table
--
-- 4. Optional fields you can add:
--    - phone, date_of_birth, gender, address
--    - designation, department, joining_date
--    - district, aadhar_number, pan_number


