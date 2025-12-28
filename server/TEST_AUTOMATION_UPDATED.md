# Updated Test Automation - Complete Setup

## What's New

The test script now **automatically creates all accounts and entities** from scratch:

### Automatic Creation Flow

1. **Admin User** → Created via secret endpoint
2. **Institute User + Institute** → Created via admin endpoint
3. **Teacher User + Teacher** → Created via institute endpoint  
4. **Student Users + Students** → Created via teacher endpoint (5 students)

### No Manual Setup Required!

The test script handles everything automatically:
- ✅ Creates all users
- ✅ Creates all entities (institute, teacher, students)
- ✅ Sets up master data (academic years, subjects, exam types)
- ✅ Tests complete workflow
- ✅ Handles existing users gracefully

## Configuration

The secret key is configured in the script:
```python
SECRET_KEY = "secret-create-key-change-this"
```

## Test Accounts Created

All accounts use the password: `password123`

- **Admin**: `test_admin` / `admin@test.com`
- **Institute**: `test_institute` / `institute@test.com`
- **Teacher**: `test_teacher` / `teacher@test.com`
- **Students**: `test_student1` through `test_student5` / `student1@test.com` through `student5@test.com`

## Usage

Simply run:
```bash
python test_marks_system.py
```

The script will:
1. Check server health
2. Create all users and entities automatically
3. Set up master data
4. Run comprehensive tests
5. Provide detailed output

## Error Handling

The script handles:
- Existing users (skips creation, uses existing)
- Missing entities (creates as needed)
- API errors (provides clear messages)
- Network issues (graceful failure)

## Output

You'll see color-coded output:
- **Green (✓)**: Success
- **Red (✗)**: Error
- **Blue (ℹ)**: Information
- **Yellow (⚠)**: Warning

## Database State

The script works with:
- **Empty database** - Creates everything from scratch
- **Partially populated database** - Uses existing, creates missing
- **Fully populated database** - Uses existing entities

## Next Steps After Test

After running tests, you can:
1. Use the created accounts for manual testing
2. Clean up test data (optional)
3. Run tests again (will use existing accounts)

## Notes

- All test accounts use predictable credentials
- Test data is clearly labeled (TEST001, ENR001, etc.)
- Script is idempotent (can run multiple times)
- No cleanup required (test data persists)



