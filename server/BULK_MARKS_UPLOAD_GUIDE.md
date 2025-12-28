# Bulk Marks Upload Guide

## CSV Template Format

Use the provided `bulk_marks_upload_template.csv` file as a template for bulk uploading student marks.

## Required Fields

1. **student_id** (Integer, Required): The ID of the student
2. **subject_id** (Integer, Required): The ID of the subject
3. **academic_year_id** (Integer, Required): The ID of the academic year
4. **exam_type_id** (Integer, Required): The ID of the exam type
5. **marks_obtained** (Float, Required): Marks obtained by the student
6. **max_marks** (Float, Required): Maximum marks for the exam
7. **exam_date** (Date, Optional): Date of the exam in YYYY-MM-DD format
8. **remarks** (String, Optional): Teacher remarks/comments

## CSV Format Rules

- First row must contain column headers (exactly as shown above)
- All required fields must have values
- Optional fields can be left empty
- Date format: YYYY-MM-DD (e.g., 2024-09-15)
- Marks can be decimal values (e.g., 85.5)
- No spaces around commas
- Use UTF-8 encoding

## Example CSV Content

```csv
student_id,subject_id,academic_year_id,exam_type_id,marks_obtained,max_marks,exam_date,remarks
1,1,1,1,85,100,2024-09-15,Excellent performance
1,2,1,1,78,100,2024-09-16,Good work
2,1,1,1,72,100,2024-09-15,Needs improvement
```

## How to Use

1. **Get Required IDs:**
   - Get student IDs from: `GET /api/v1/students/`
   - Get subject IDs from: `GET /api/v1/subjects/`
   - Get academic year IDs from: `GET /api/v1/academic-years/`
   - Get exam type IDs from: `GET /api/v1/exam-types/`

2. **Prepare CSV File:**
   - Open the template file
   - Fill in the data for all students
   - Save as UTF-8 encoded CSV file

3. **Upload CSV:**
   - Use endpoint: `POST /api/v1/marks/upload-csv`
   - Include JWT token in Authorization header
   - Upload the CSV file as form data with key `file`

## API Endpoint

```
POST /api/v1/marks/upload-csv
Authorization: Bearer <teacher_token>
Content-Type: multipart/form-data

Body:
  file: <CSV file>
```

## Response

Returns a list of created marks entries. If there are errors in some rows, they will be logged but the successful entries will still be created.

## Validation Rules

- Marks obtained cannot be negative
- Marks obtained cannot exceed maximum marks
- Student must belong to teacher's institute
- Duplicate entries (same student + subject + academic_year + exam_type) are not allowed
- All IDs must exist in the database

## Notes

- The system automatically calculates:
  - Percentage: (marks_obtained / max_marks) * 100
  - Grade: Based on percentage thresholds
  - Pass/Fail: Based on passing percentage (default: 40%)
- Student aggregate marks are automatically updated after upload
- Errors in individual rows won't stop the entire upload process



