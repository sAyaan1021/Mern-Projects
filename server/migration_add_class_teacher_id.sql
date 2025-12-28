-- Migration: Add class_teacher_id column to students table
-- Date: 2024-12-04
-- Description: Adds a class_teacher_id column to link students to their class teacher

-- Step 1: Add the class_teacher_id column
ALTER TABLE students
ADD COLUMN class_teacher_id INTEGER;

-- Step 2: Add foreign key constraint
ALTER TABLE students
ADD CONSTRAINT fk_students_class_teacher
FOREIGN KEY (class_teacher_id) REFERENCES teachers(id)
ON DELETE SET NULL
ON UPDATE CASCADE;

-- Step 3: Create index for better query performance
CREATE INDEX idx_students_class_teacher_id ON students(class_teacher_id);

-- Optional: Add a comment to document the column
COMMENT ON COLUMN students.class_teacher_id IS 'ID of the class teacher assigned to this student';



