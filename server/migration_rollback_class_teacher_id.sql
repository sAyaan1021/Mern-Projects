-- Rollback Migration: Remove class_teacher_id column from students table
-- Use this if you need to revert the class_teacher_id column addition

-- Step 1: Drop the index first
DROP INDEX IF EXISTS idx_students_class_teacher_id;

-- Step 2: Drop the foreign key constraint
ALTER TABLE students
DROP CONSTRAINT IF EXISTS fk_students_class_teacher;

-- Step 3: Drop the column
ALTER TABLE students
DROP COLUMN IF EXISTS class_teacher_id;



