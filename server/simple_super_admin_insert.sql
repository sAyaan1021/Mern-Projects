-- Simple SQL Query to Insert Super Admin
-- Run this in a PostgreSQL transaction

BEGIN;

-- Step 1: Insert the User (replace values as needed)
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
    gen_random_uuid(),  -- Generates a new UUID
    'super_admin',      -- Your username
    'superadmin@example.com',  -- Your email
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqB5Q5Q5Q5',  -- REPLACE WITH YOUR BCRYPT HASH
    'super_admin',
    true,
    true,
    true,
    NOW(),
    NOW()
);

-- Step 2: Insert the Admin record using the user_id from above
-- Replace 'YOUR_USER_UUID_HERE' with the UUID from the users table
-- You can find it by running: SELECT id FROM users WHERE username = 'super_admin';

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
) VALUES (
    'Super',                    -- First name
    'Admin',                    -- Last name
    'superadmin@example.com',   -- Email (should match user email)
    'SUPER_ADMIN_001',         -- Unique admin ID
    'All States',              -- State name
    true,                      -- Must be true for super admin
    true,
    (SELECT id FROM users WHERE username = 'super_admin' LIMIT 1),  -- Gets the user_id automatically
    0,
    NOW(),
    NOW()
);

COMMIT;

-- Verify the insertion
SELECT 
    u.id as user_id,
    u.username,
    u.email,
    u.role,
    a.id as admin_id,
    a.admin_id as admin_code,
    a.first_name,
    a.last_name,
    a.is_super_admin
FROM users u
JOIN admins a ON u.id = a.user_id
WHERE u.username = 'super_admin';


