# Testing Guide for Student Marks Management System

## Overview

This directory contains comprehensive test automation scripts for the Student Marks Management System. The test suite covers the complete workflow from user authentication to marks upload and viewing.

## Prerequisites

1. **Python 3.8+** installed
2. **Server running** on `http://localhost:8000`
3. **Test users created** with appropriate roles:
   - Admin user
   - Institute user
   - Teacher user
   - Student users (at least 3-5)

## Installation

1. Install test dependencies:
```bash
pip install -r requirements_test.txt
```

## Test Users Setup

Before running tests, ensure you have test users created. You can either:

### Option 1: Use Existing Users
Update the credentials in `test_marks_system.py` or `test_config.json` with your actual user credentials.

### Option 2: Create Test Users via API
Use the secret endpoint to create users:
```bash
# Create Admin
curl -X POST "http://localhost:8000/api/v1/auth/create-user-secret?secret_key=YOUR_SECRET_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin_user",
    "email": "admin@test.com",
    "password": "password123",
    "role": "admin"
  }'

# Create Institute
curl -X POST "http://localhost:8000/api/v1/auth/create-user-secret?secret_key=YOUR_SECRET_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "institute_user",
    "email": "institute@test.com",
    "password": "password123",
    "role": "institute"
  }'

# Create Teacher
curl -X POST "http://localhost:8000/api/v1/auth/create-user-secret?secret_key=YOUR_SECRET_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "teacher_user",
    "email": "teacher@test.com",
    "password": "password123",
    "role": "teacher"
  }'

# Create Students
curl -X POST "http://localhost:8000/api/v1/auth/create-user-secret?secret_key=YOUR_SECRET_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student_user",
    "email": "student@test.com",
    "password": "password123",
    "role": "student"
  }'
```

## Running Tests

### Basic Test Run

```bash
python test_marks_system.py
```

### With Custom Configuration

1. Edit `test_config.json` with your credentials
2. Update `test_marks_system.py` to read from config file (optional)

## Test Coverage

The test suite covers:

### Phase 1: Authentication
- ✓ Login as Admin
- ✓ Login as Institute
- ✓ Login as Teacher
- ✓ Login as Student

### Phase 2: Master Data Setup
- ✓ Create Academic Year
- ✓ Create Subjects (5 subjects)
- ✓ Create Exam Types (4 exam types)

### Phase 3: Student Management
- ✓ Get Students List
- ✓ Filter Students

### Phase 4: Marks Upload
- ✓ Upload Single Marks Entry
- ✓ Bulk Upload Marks (JSON)
- ✓ Bulk Upload Marks (CSV)

### Phase 5: Student Viewing
- ✓ View All Marks
- ✓ View Marks by Subject
- ✓ Get Academic Report
- ✓ View Marks by Class

### Phase 6: Teacher Viewing
- ✓ View Student Marks
- ✓ Filter Marks by Subject
- ✓ Filter Marks by Exam Type
- ✓ Filter Marks by Academic Year

### Phase 7: Updates and Deletes
- ✓ Update Marks Entry
- ✓ Delete Marks Entry

### Phase 8: Filters and Queries
- ✓ Students List Filters (class, search, active)
- ✓ Marks Filters (subject, exam type, academic year)

## Test Output

The test script provides color-coded output:
- **Green (✓)**: Success
- **Red (✗)**: Error
- **Blue (ℹ)**: Information
- **Yellow (⚠)**: Warning

## Expected Results

On successful completion, you should see:
- All phases completed
- Summary with counts of created entities
- Exit code 0

## Troubleshooting

### Server Not Running
```
Error: Cannot connect to server
```
**Solution**: Start the FastAPI server:
```bash
uvorn app.main:app --reload
```

### Authentication Failed
```
Error: Failed to login as [role]
```
**Solution**: 
1. Verify user credentials in the script
2. Ensure users exist in the database
3. Check user is_active status

### No Students Found
```
Error: No students found
```
**Solution**: Create students first using the RBAC endpoints:
```bash
POST /api/v1/rbac/teacher/create-student
```

### Duplicate Entry Error
```
Error: Marks entry already exists
```
**Solution**: The test may have run before. Delete existing test data or modify the test to use different exam types.

## Customization

### Change Base URL

Edit the `BASE_URL` variable in `test_marks_system.py`:
```python
BASE_URL = "http://your-server:8000"
```

### Add More Test Cases

Extend the test functions in `test_marks_system.py`:
```python
def test_custom_scenario(token: str):
    # Your test code here
    pass
```

### Test Specific Endpoints

You can run individual test functions:
```python
# In test_marks_system.py
if __name__ == "__main__":
    token = login_user("teacher_user", "password123", "Teacher")
    test_upload_single_marks(token, student_id, subject_id, ...)
```

## Performance Testing

For load testing, you can:
1. Modify the bulk upload to handle more students
2. Add concurrent request testing
3. Measure response times

Example:
```python
import time

start = time.time()
response = make_request("POST", "/marks/upload-bulk", ...)
end = time.time()
print(f"Bulk upload took {end - start:.2f} seconds")
```

## Integration with CI/CD

Add to your CI/CD pipeline:
```yaml
# .github/workflows/test.yml
- name: Run API Tests
  run: |
    python test_marks_system.py
```

## Notes

- Tests create real data in the database
- Consider using a test database
- Clean up test data after testing (optional cleanup script)
- Tests are designed to be idempotent where possible

## Support

For issues or questions:
1. Check server logs
2. Verify database connectivity
3. Ensure all migrations are applied
4. Check API documentation at `/docs`



