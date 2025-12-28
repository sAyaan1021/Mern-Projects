# Teacher API Documentation

Complete documentation for all teacher-related APIs in the system. This document covers all endpoints that teachers can access and use.

---

## Table of Contents

1. [Introduction](#introduction)
2. [Authentication](#authentication)
3. [Teacher Management](#teacher-management)
4. [Student Management](#student-management)
5. [Marks Management](#marks-management)
6. [Attendance Management](#attendance-management)
7. [Scheme Viewing](#scheme-viewing)
8. [Error Responses](#error-responses)

---

## Introduction

### Overview

Teachers are key users in the system who can:
- View and manage students in their institute
- Create new student records
- Upload and manage student marks (single, bulk, or CSV)
- Mark and manage student attendance (single, bulk, class, or CSV)
- View student academic performance and attendance reports
- View beneficiary schemes available to their state
- View other teachers in their institute

### Base URL

All API endpoints are prefixed with `/api/v1`

### Authentication

All teacher endpoints require authentication using a Bearer token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### Teacher Permissions

- **Student Management**: Can create students and view students from their institute
- **Marks Management**: Can upload, update, and delete marks entries (only their own entries)
- **Attendance Management**: Can mark, update, and delete attendance entries (only their own entries)
- **View Access**: Can view teachers, students, attendance, and schemes within their institute/state scope

---

## Authentication

### POST `/api/v1/auth/login`

Authenticate as a teacher and receive JWT access token.

**Use Case**: Teacher logs into the system to access their dashboard and perform operations.

**Request Body:**
```json
{
    "username": "teacher_john",
    "password": "password123"
}
```

**Alternative (using email):**
```json
{
    "email": "john.doe@school.com",
    "password": "password123"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `username` | string | Yes* | Username (either username or email required) |
| `email` | string | Yes* | Email address |
| `password` | string | Yes | User password |

**Success Response (200):**
```json
{
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "bearer",
    "expires_in": 1800,
    "user": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "username": "teacher_john",
        "email": "john.doe@school.com",
        "role": "teacher",
        "is_active": true,
        "is_verified": true,
        "is_superuser": false,
        "created_at": "2024-01-15T10:30:00Z",
        "updated_at": "2024-01-15T10:30:00Z",
        "last_login": "2024-09-15T08:00:00Z"
    }
}
```

**Error Responses:**

- **400 Bad Request**: Missing username/email or password
- **401 Unauthorized**: Incorrect credentials
- **500 Internal Server Error**: Server error during login

---

## Teacher Management

### GET `/api/v1/teachers/institute`

Get all teachers in the same institute as the current teacher (including themselves).

**Use Case**: 
- View list of all colleagues in the same institute
- Check teacher availability and contact information
- See teacher statistics (total students, experience, etc.)

**Requires**: Teacher role authentication

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `is_active` | boolean | Filter by active status (optional) |

**Example Request:**
```
GET /api/v1/teachers/institute?is_active=true
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
[
    {
        "id": 1,
        "employee_id": "EMP001",
        "first_name": "John",
        "last_name": "Doe",
        "email": "john.doe@school.com",
        "specialization": "Mathematics",
        "experience_years": 5,
        "total_students": 25,
        "user_id": "550e8400-e29b-41d4-a716-446655440000",
        "is_active": true,
        "institute_id": 1
    },
    {
        "id": 2,
        "employee_id": "EMP002",
        "first_name": "Jane",
        "last_name": "Smith",
        "email": "jane.smith@school.com",
        "specialization": "Physics",
        "experience_years": 3,
        "total_students": 20,
        "user_id": "550e8400-e29b-41d4-a716-446655440001",
        "is_active": true,
        "institute_id": 1
    }
]
```

**Error Responses:**

- **404 Not Found**: Teacher record not found for current user
- **400 Bad Request**: Invalid query parameters
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/teachers/institute/{institute_id}`

Get all teachers in a specific institute.

**Use Case**: 
- View teachers from a specific institute (must be same as teacher's institute)
- Filter by active status

**Requires**: Teacher role authentication (can only view own institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `institute_id` | integer | Yes | Institute ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `is_active` | boolean | Filter by active status (optional) |

**Example Request:**
```
GET /api/v1/teachers/institute/1?is_active=true
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
[
    {
        "id": 1,
        "employee_id": "EMP001",
        "first_name": "John",
        "last_name": "Doe",
        "email": "john.doe@school.com",
        "specialization": "Mathematics",
        "experience_years": 5,
        "total_students": 25,
        "user_id": "550e8400-e29b-41d4-a716-446655440000",
        "is_active": true,
        "institute_id": 1
    }
]
```

**Error Responses:**

- **403 Forbidden**: Access denied - trying to view teachers from different institute
- **404 Not Found**: Teacher record not found or institute not found
- **400 Bad Request**: Invalid parameters
- **500 Internal Server Error**: Server error

---

## Student Management

### POST `/api/v1/rbac/teacher/create-student`

Create a new student under the authenticated teacher.

**Use Case**: 
- Register a new student in the system
- Assign student to a class teacher
- Create student account with login credentials

**Requires**: Teacher role authentication

**Request Body:**
```json
{
    "student_data": {
        "first_name": "Jane",
        "last_name": "Smith",
        "email": "jane.smith@school.com",
        "phone": "9876543210",
        "date_of_birth": "2010-05-15",
        "gender": "F",
        "address": "123 Student Street",
        "enrollment_number": "ENR001",
        "admission_date": "2024-01-15",
        "current_class": "10th",
        "roll_number": "10",
        "parent_name": "John Smith",
        "parent_phone": "9876543211",
        "parent_email": "parent@example.com",
        "blood_group": "O+",
        "aadhar_number": "123456789012",
        "class_teacher_id": 1
    },
    "user_data": {
        "username": "jane_smith",
        "email": "jane.smith@school.com",
        "password": "password123",
        "role": "student"
    }
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `student_data` | object | Yes | Student information |
| `student_data.first_name` | string | Yes | Student's first name |
| `student_data.last_name` | string | Yes | Student's last name |
| `student_data.email` | string | Yes | Student's email |
| `student_data.enrollment_number` | string | Yes | Unique enrollment number |
| `student_data.current_class` | string | No | Current class/grade |
| `student_data.class_teacher_id` | integer | No | ID of class teacher |
| `user_data` | object | Yes | User account information |
| `user_data.username` | string | Yes | Username for login |
| `user_data.email` | string | Yes | Email (must match student_data.email) |
| `user_data.password` | string | Yes | Password for login |
| `user_data.role` | string | Yes | Must be "student" |

**Success Response (201):**
```json
{
    "id": 1,
    "first_name": "Jane",
    "last_name": "Smith",
    "email": "jane.smith@school.com",
    "enrollment_number": "ENR001",
    "current_class": "10th",
    "teacher_id": 1,
    "class_teacher_id": 1,
    "institute_id": 1,
    "aggregate_attendance": 0.0,
    "aggregate_marks": 0.0,
    "total_subjects": 0,
    "passed_subjects": 0,
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "is_active": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

**Error Responses:**

- **400 Bad Request**: Invalid data, missing required fields, or role must be "student"
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/students/`

Get list of students with filters.

**Use Case**: 
- View all students in the institute
- Filter students by class, teacher, or search by name
- Paginate through student list

**Requires**: Teacher role authentication (can only see students from their institute)

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `institute_id` | integer | Institute ID (auto-set to teacher's institute) |
| `teacher_id` | integer | Filter by teacher ID (defaults to current teacher) |
| `current_class` | string | Filter by class/grade |
| `is_active` | boolean | Filter by active status |
| `search` | string | Search by name or enrollment number |
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Example Request:**
```
GET /api/v1/students/?current_class=10th&is_active=true&skip=0&limit=50
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
[
    {
        "id": 1,
        "enrollment_number": "ENR001",
        "first_name": "Jane",
        "last_name": "Smith",
        "email": "jane.smith@school.com",
        "current_class": "10th",
        "aggregate_attendance": 92.5,
        "aggregate_marks": 85.0,
        "user_id": "550e8400-e29b-41d4-a716-446655440000",
        "is_active": true,
        "teacher_id": 1,
        "class_teacher_id": 1,
        "institute_id": 1
    },
    {
        "id": 2,
        "enrollment_number": "ENR002",
        "first_name": "Bob",
        "last_name": "Johnson",
        "email": "bob.johnson@school.com",
        "current_class": "10th",
        "aggregate_attendance": 88.0,
        "aggregate_marks": 78.5,
        "user_id": "550e8400-e29b-41d4-a716-446655440001",
        "is_active": true,
        "teacher_id": 1,
        "class_teacher_id": 1,
        "institute_id": 1
    }
]
```

**Error Responses:**

- **404 Not Found**: Teacher record not found
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/students/{student_id}`

Get detailed information about a specific student.

**Use Case**: 
- View complete student profile
- Check student academic performance
- Access student contact and parent information

**Requires**: Teacher role authentication (can only see students from their institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Example Request:**
```
GET /api/v1/students/1
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
{
    "id": 1,
    "first_name": "Jane",
    "last_name": "Smith",
    "email": "jane.smith@school.com",
    "phone": "9876543210",
    "date_of_birth": "2010-05-15",
    "gender": "F",
    "address": "123 Student Street",
    "enrollment_number": "ENR001",
    "admission_date": "2024-01-15",
    "current_class": "10th",
    "roll_number": "10",
    "parent_name": "John Smith",
    "parent_phone": "9876543211",
    "parent_email": "parent@example.com",
    "blood_group": "O+",
    "aadhar_number": "123456789012",
    "aggregate_attendance": 92.5,
    "aggregate_marks": 85.0,
    "total_subjects": 5,
    "passed_subjects": 5,
    "teacher_id": 1,
    "class_teacher_id": 1,
    "institute_id": 1,
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "is_active": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

**Error Responses:**

- **403 Forbidden**: Student does not belong to your institute
- **404 Not Found**: Student not found or teacher record not found
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/students/by-class-teacher/{teacher_id}`

Get all students under a specific class teacher.

**Use Case**: 
- View all students assigned to a particular class teacher
- Manage class roster
- Check class teacher's student list

**Requires**: Teacher role authentication (can only see students from their institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `teacher_id` | integer | Yes | Class teacher ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Example Request:**
```
GET /api/v1/students/by-class-teacher/1?skip=0&limit=50
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
[
    {
        "id": 1,
        "enrollment_number": "ENR001",
        "first_name": "Jane",
        "last_name": "Smith",
        "email": "jane.smith@school.com",
        "current_class": "10th",
        "aggregate_attendance": 92.5,
        "aggregate_marks": 85.0,
        "user_id": "550e8400-e29b-41d4-a716-446655440000",
        "is_active": true,
        "teacher_id": 1,
        "class_teacher_id": 1,
        "institute_id": 1
    }
]
```

**Error Responses:**

- **403 Forbidden**: Teacher does not belong to your institute
- **404 Not Found**: Teacher not found or current teacher record not found
- **400 Bad Request**: Invalid parameters
- **500 Internal Server Error**: Server error

---

## Marks Management

### POST `/api/v1/marks/upload`

Upload a single marks entry for a student.

**Use Case**: 
- Record marks for a single exam/test
- Add marks for a specific subject and exam type
- Track student performance for individual assessments

**Requires**: Teacher role authentication

**Request Body:**
```json
{
    "student_id": 1,
    "subject_id": 5,
    "academic_year_id": 1,
    "exam_type_id": 2,
    "marks_obtained": 85.0,
    "max_marks": 100.0,
    "exam_date": "2024-09-15",
    "remarks": "Good performance"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |
| `subject_id` | integer | Yes | Subject ID |
| `academic_year_id` | integer | Yes | Academic year ID |
| `exam_type_id` | integer | Yes | Exam type ID (e.g., Mid-term, Final, Quiz) |
| `marks_obtained` | float | Yes | Marks obtained by student |
| `max_marks` | float | Yes | Maximum marks for the exam |
| `exam_date` | date | No | Date of examination (YYYY-MM-DD) |
| `remarks` | string | No | Additional remarks or notes |

**Success Response (201):**
```json
{
    "id": 1,
    "student_id": 1,
    "subject_id": 5,
    "academic_year_id": 1,
    "exam_type_id": 2,
    "marks_obtained": 85.0,
    "max_marks": 100.0,
    "percentage": 85.0,
    "grade": "A",
    "is_pass": true,
    "exam_date": "2024-09-15",
    "remarks": "Good performance",
    "teacher_id": 1,
    "institute_id": 1,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z",
    "subject": {
        "id": 5,
        "name": "Mathematics",
        "code": "MATH101"
    },
    "academic_year": {
        "id": 1,
        "name": "2024-2025",
        "start_date": "2024-04-01",
        "end_date": "2025-03-31"
    },
    "exam_type": {
        "id": 2,
        "name": "Mid-term Exam",
        "code": "MID"
    }
}
```

**Error Responses:**

- **400 Bad Request**: Invalid data, missing required fields, or student/subject not found
- **404 Not Found**: Teacher record not found
- **500 Internal Server Error**: Server error

---

### POST `/api/v1/marks/upload-bulk`

Upload multiple marks entries in bulk.

**Use Case**: 
- Record marks for multiple students at once
- Upload marks for multiple subjects/exams in a single request
- Efficiently process batch mark entries

**Requires**: Teacher role authentication

**Request Body:**
```json
{
    "marks": [
        {
            "student_id": 1,
            "subject_id": 5,
            "academic_year_id": 1,
            "exam_type_id": 2,
            "marks_obtained": 85.0,
            "max_marks": 100.0,
            "exam_date": "2024-09-15",
            "remarks": "Good performance"
        },
        {
            "student_id": 2,
            "subject_id": 5,
            "academic_year_id": 1,
            "exam_type_id": 2,
            "marks_obtained": 78.0,
            "max_marks": 100.0,
            "exam_date": "2024-09-15",
            "remarks": "Satisfactory"
        },
        {
            "student_id": 1,
            "subject_id": 6,
            "academic_year_id": 1,
            "exam_type_id": 2,
            "marks_obtained": 92.0,
            "max_marks": 100.0,
            "exam_date": "2024-09-16",
            "remarks": "Excellent"
        }
    ]
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `marks` | array | Yes | Array of marks entries (each entry follows same structure as single upload) |

**Success Response (201):**
```json
[
    {
        "id": 1,
        "student_id": 1,
        "subject_id": 5,
        "academic_year_id": 1,
        "exam_type_id": 2,
        "marks_obtained": 85.0,
        "max_marks": 100.0,
        "percentage": 85.0,
        "grade": "A",
        "is_pass": true,
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2024-09-15T10:30:00Z",
        "updated_at": "2024-09-15T10:30:00Z"
    },
    {
        "id": 2,
        "student_id": 2,
        "subject_id": 5,
        "academic_year_id": 1,
        "exam_type_id": 2,
        "marks_obtained": 78.0,
        "max_marks": 100.0,
        "percentage": 78.0,
        "grade": "B",
        "is_pass": true,
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2024-09-15T10:30:00Z",
        "updated_at": "2024-09-15T10:30:00Z"
    }
]
```

**Error Responses:**

- **400 Bad Request**: Invalid data, missing required fields
- **404 Not Found**: Teacher record not found
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/marks/generate-csv-template`

Generate a pre-filled CSV template for marks upload.

**Use Case**: 
- Generate a ready-to-fill CSV template with all students pre-populated
- Eliminate manual ID lookup errors
- Streamline bulk marks entry process
- Get template with student names for easy identification

**Requires**: Teacher role authentication

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `subject_id` | integer | Yes | Subject ID |
| `academic_year_id` | integer | Yes | Academic Year ID |
| `exam_type_id` | integer | Yes | Exam Type ID |
| `class_name` | string | No | Filter students by class (e.g., "10th") |
| `class_teacher_id` | integer | No | Filter students by class teacher ID |

**Example Request:**
```
GET /api/v1/marks/generate-csv-template?subject_id=1&academic_year_id=1&exam_type_id=1&class_name=10th
Authorization: Bearer <teacher_token>
```

**Response:**
- Content-Type: `text/csv`
- File download with pre-filled CSV template
- Filename: `marks_template_{subject_name}_{exam_type_name}_{academic_year_name}.csv`

**CSV Template Structure:**

The generated CSV includes the following columns:

**Pre-filled Columns (Read-only):**
- `student_id` - Student ID
- `student_name` - Full name of student
- `enrollment_number` - Student enrollment number
- `roll_number` - Student roll number
- `subject_id` - Subject ID
- `subject_name` - Subject name (for reference)
- `academic_year_id` - Academic year ID
- `academic_year_name` - Academic year name (for reference)
- `exam_type_id` - Exam type ID
- `exam_type_name` - Exam type name (for reference)
- `max_marks` - Maximum marks (from exam type or subject)

**Empty Columns (Teacher fills):**
- `marks_obtained` - Marks obtained by student
- `exam_date` - Exam date (YYYY-MM-DD format)
- `remarks` - Teacher remarks/comments

**Example CSV Output:**
```csv
student_id,student_name,enrollment_number,roll_number,subject_id,subject_name,academic_year_id,academic_year_name,exam_type_id,exam_type_name,max_marks,marks_obtained,exam_date,remarks
1,John Doe,ENR001,10,1,Mathematics,1,2024-2025,1,Unit Test 1,25,,,
2,Jane Smith,ENR002,11,1,Mathematics,1,2024-2025,1,Unit Test 1,25,,,
3,Bob Johnson,ENR003,12,1,Mathematics,1,2024-2025,1,Unit Test 1,25,,,
```

**Workflow:**
1. Call this endpoint to generate template
2. Download the CSV file
3. Fill in `marks_obtained`, `exam_date`, and `remarks` columns
4. Upload the filled CSV using `POST /api/v1/marks/upload-csv`

**Error Responses:**

- **400 Bad Request**: Missing required query parameters or invalid class teacher ID
- **403 Forbidden**: Subject, academic year, or exam type does not belong to your institute
- **404 Not Found**: Subject, academic year, exam type not found, or no students found matching criteria
- **500 Internal Server Error**: Server error

---

### POST `/api/v1/marks/upload-csv`

Upload marks from a CSV file.

**Use Case**: 
- Import marks from spreadsheet applications
- Bulk upload marks from exported data
- Efficiently process large numbers of mark entries
- Upload filled CSV template generated by `generate-csv-template` endpoint

**Requires**: Teacher role authentication

**Request Format**: `multipart/form-data`

**Request Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `file` | file | Yes | CSV file containing marks data |

**CSV File Format:**

The endpoint supports two CSV formats:

**1. Basic Format (Original):**
```csv
student_id,subject_id,academic_year_id,exam_type_id,marks_obtained,max_marks,exam_date,remarks
1,5,1,2,85.0,100.0,2024-09-15,Good performance
2,5,1,2,78.0,100.0,2024-09-15,Satisfactory
```

**2. Extended Format (From generate-csv-template):**
```csv
student_id,student_name,enrollment_number,roll_number,subject_id,subject_name,academic_year_id,academic_year_name,exam_type_id,exam_type_name,max_marks,marks_obtained,exam_date,remarks
1,John Doe,ENR001,10,1,Mathematics,1,2024-2025,1,Unit Test 1,25,85,2024-09-15,Excellent
2,Jane Smith,ENR002,11,1,Mathematics,1,2024-2025,1,Unit Test 1,25,78,2024-09-15,Good work
```

**Note:** The extended format includes additional reference columns (student_name, enrollment_number, etc.) which are ignored during processing. Only the required fields are used.

**Required Columns:**

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |
| `subject_id` | integer | Yes | Subject ID |
| `academic_year_id` | integer | Yes | Academic year ID |
| `exam_type_id` | integer | Yes | Exam type ID |
| `marks_obtained` | float | Yes | Marks obtained |
| `max_marks` | float | Yes | Maximum marks |

**Optional Columns:**

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| `exam_date` | date | No | Exam date (YYYY-MM-DD) |
| `remarks` | string | No | Remarks |

**Example Request:**
```
POST /api/v1/marks/upload-csv
Authorization: Bearer <teacher_token>
Content-Type: multipart/form-data

file: <CSV file>
```

**Success Response (201):**
```json
[
    {
        "id": 1,
        "student_id": 1,
        "subject_id": 5,
        "academic_year_id": 1,
        "exam_type_id": 2,
        "marks_obtained": 85.0,
        "max_marks": 100.0,
        "percentage": 85.0,
        "grade": "A",
        "is_pass": true,
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2024-09-15T10:30:00Z",
        "updated_at": "2024-09-15T10:30:00Z"
    }
]
```

**Note**: If some rows fail to process, the endpoint will still return successfully processed entries. Check server logs for any errors.

**Error Responses:**

- **400 Bad Request**: Invalid CSV format or missing required columns
- **404 Not Found**: Teacher record not found
- **500 Internal Server Error**: Server error

---

### PUT `/api/v1/marks/{marks_id}`

Update an existing marks entry.

**Use Case**: 
- Correct marks if there was an error
- Update remarks or exam date
- Modify marks after re-evaluation

**Requires**: Teacher role authentication (can only update own entries)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `marks_id` | integer | Yes | Marks entry ID |

**Request Body:**
```json
{
    "marks_obtained": 88.0,
    "max_marks": 100.0,
    "exam_date": "2024-09-16",
    "remarks": "Updated after re-evaluation"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `marks_obtained` | float | No | Updated marks obtained |
| `max_marks` | float | No | Updated maximum marks |
| `exam_date` | date | No | Updated exam date |
| `remarks` | string | No | Updated remarks |

**Success Response (200):**
```json
{
    "id": 1,
    "student_id": 1,
    "subject_id": 5,
    "academic_year_id": 1,
    "exam_type_id": 2,
    "marks_obtained": 88.0,
    "max_marks": 100.0,
    "percentage": 88.0,
    "grade": "A",
    "is_pass": true,
    "exam_date": "2024-09-16",
    "remarks": "Updated after re-evaluation",
    "teacher_id": 1,
    "institute_id": 1,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T11:00:00Z"
}
```

**Error Responses:**

- **403 Forbidden**: You can only update marks entries you created
- **404 Not Found**: Marks entry not found or teacher record not found
- **400 Bad Request**: Invalid data
- **500 Internal Server Error**: Server error

---

### DELETE `/api/v1/marks/{marks_id}`

Delete a marks entry.

**Use Case**: 
- Remove incorrect marks entries
- Delete duplicate entries
- Clean up test data

**Requires**: Teacher role authentication (can only delete own entries)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `marks_id` | integer | Yes | Marks entry ID |

**Example Request:**
```
DELETE /api/v1/marks/1
Authorization: Bearer <teacher_token>
```

**Success Response (204):**
No content

**Error Responses:**

- **403 Forbidden**: You can only delete marks entries you created
- **404 Not Found**: Marks entry not found or teacher record not found
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/marks/student/{student_id}`

Get all marks for a specific student.

**Use Case**: 
- View complete marks history for a student
- Filter marks by academic year, subject, or exam type
- Track student performance over time

**Requires**: Teacher role authentication (can only view students from their institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year |
| `subject_id` | integer | Filter by subject |
| `exam_type_id` | integer | Filter by exam type |

**Example Request:**
```
GET /api/v1/marks/student/1?academic_year_id=1&subject_id=5
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
[
    {
        "id": 1,
        "student_id": 1,
        "subject_id": 5,
        "academic_year_id": 1,
        "exam_type_id": 2,
        "marks_obtained": 85.0,
        "max_marks": 100.0,
        "percentage": 85.0,
        "grade": "A",
        "is_pass": true,
        "exam_date": "2024-09-15",
        "remarks": "Good performance",
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2024-09-15T10:30:00Z",
        "updated_at": "2024-09-15T10:30:00Z",
        "subject": {
            "id": 5,
            "name": "Mathematics",
            "code": "MATH101"
        },
        "academic_year": {
            "id": 1,
            "name": "2024-2025"
        },
        "exam_type": {
            "id": 2,
            "name": "Mid-term Exam"
        }
    }
]
```

**Error Responses:**

- **403 Forbidden**: Student does not belong to your institute
- **404 Not Found**: Student not found or teacher record not found
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/marks/student/{student_id}/comprehensive`

Get comprehensive marks data for a student.

**Use Case**: 
- Generate detailed academic reports
- Analyze student performance across all subjects
- View performance indicators and statistics
- Identify areas needing improvement

**Requires**: Teacher role authentication (can only view students from their institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Academic year ID (optional, defaults to current) |

**Example Request:**
```
GET /api/v1/marks/student/1/comprehensive?academic_year_id=1
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
{
    "student_id": 1,
    "student_name": "Jane Smith",
    "enrollment_number": "ENR001",
    "current_class": "10th",
    "academic_year": {
        "id": 1,
        "name": "2024-2025",
        "start_date": "2024-04-01",
        "end_date": "2025-03-31"
    },
    "subject_wise_performance": [
        {
            "subject": {
                "id": 5,
                "name": "Mathematics",
                "code": "MATH101"
            },
            "total_marks_obtained": 170.0,
            "total_max_marks": 200.0,
            "average_percentage": 85.0,
            "marks_by_exam_type": [
                {
                    "exam_type": {
                        "id": 1,
                        "name": "Quiz",
                        "code": "QUIZ"
                    },
                    "marks_obtained": 85.0,
                    "max_marks": 100.0,
                    "percentage": 85.0,
                    "grade": "A"
                },
                {
                    "exam_type": {
                        "id": 2,
                        "name": "Mid-term Exam",
                        "code": "MID"
                    },
                    "marks_obtained": 85.0,
                    "max_marks": 100.0,
                    "percentage": 85.0,
                    "grade": "A"
                }
            ]
        }
    ],
    "exam_type_performance": [
        {
            "exam_type": {
                "id": 2,
                "name": "Mid-term Exam",
                "code": "MID"
            },
            "total_marks_obtained": 425.0,
            "total_max_marks": 500.0,
            "average_percentage": 85.0,
            "exam_count": 5,
            "passed_exams": 5,
            "failed_exams": 0,
            "best_subject": "Mathematics",
            "worst_subject": "English"
        }
    ],
    "aggregate_metrics": {
        "total_marks_obtained": 850.0,
        "total_max_marks": 1000.0,
        "aggregate_percentage": 85.0,
        "overall_grade": "A",
        "total_subjects": 5,
        "passed_subjects": 5,
        "pass_percentage": 100.0
    },
    "grade_distribution": {
        "A": 3,
        "B": 2,
        "C": 0,
        "D": 0,
        "F": 0
    },
    "performance_indicators": {
        "best_subject": "Mathematics",
        "worst_subject": "English",
        "subjects_needing_improvement": ["English"],
        "consistent_performer": true,
        "improving_trend": true
    },
    "completion_statistics": {
        "total_exams_expected": 25,
        "total_exams_completed": 20,
        "completion_percentage": 80.0
    }
}
```

**Error Responses:**

- **403 Forbidden**: Student does not belong to your institute
- **404 Not Found**: Student not found or teacher record not found
- **400 Bad Request**: Invalid academic year
- **500 Internal Server Error**: Server error

---

## Attendance Management

### Overview

The attendance system allows teachers to:
- Mark attendance for individual students or entire classes
- Track both class-level (general) and subject-wise attendance
- Upload attendance via CSV files
- View attendance records, statistics, and reports
- Update and delete attendance entries (only their own)

### Attendance Types

The system supports two types of attendance:

1. **Class-Level Attendance** (`subject_id = null`): General daily attendance for the class
2. **Subject-Wise Attendance** (`subject_id = 1`): Attendance for specific subjects (e.g., Mathematics, Physics)

### Attendance Status Values

- **Present**: Student was present
- **Absent**: Student was absent
- **Late**: Student was late (counts as present for percentage calculation)
- **Excused**: Student had valid excuse (counts as present for percentage calculation)

---

### POST `/api/v1/attendance/mark`

Mark attendance for a single student.

**Use Case**: 
- Record attendance for an individual student
- Mark subject-specific attendance
- Add attendance with remarks

**Requires**: Teacher role authentication

**Request Body:**
```json
{
    "student_id": 5,
    "attendance_date": "2025-12-04",
    "status": "Present",
    "academic_year_id": 1,
    "subject_id": null,
    "remarks": "On time"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |
| `attendance_date` | date | Yes | Date of attendance (YYYY-MM-DD) |
| `status` | string | Yes | One of: "Present", "Absent", "Late", "Excused" |
| `academic_year_id` | integer | Yes | Academic year ID |
| `subject_id` | integer | No | Subject ID (null for class-level attendance) |
| `remarks` | string | No | Teacher remarks or notes |

**Success Response (201):**
```json
{
    "id": 1,
    "student_id": 5,
    "attendance_date": "2025-12-04",
    "status": "Present",
    "is_present": true,
    "subject_id": null,
    "academic_year_id": 1,
    "remarks": "On time",
    "teacher_id": 1,
    "institute_id": 1,
    "created_at": "2025-12-04T17:46:21.455524",
    "updated_at": "2025-12-04T17:46:21.455524",
    "subject": null,
    "academic_year": {
        "id": 1,
        "name": "2024-2025",
        "class_name": "10th",
        "start_date": "2025-04-01",
        "end_date": "2026-03-31",
        "is_current": true,
        "is_active": true
    }
}
```

**Error Responses:**

- **400 Bad Request**: Invalid status, missing required fields, duplicate entry, or student/subject not found
- **403 Forbidden**: Teacher does not have access to mark attendance for this student
- **404 Not Found**: Teacher record not found
- **500 Internal Server Error**: Server error

---

### POST `/api/v1/attendance/mark-bulk`

Mark attendance for multiple students in bulk.

**Use Case**: 
- Record attendance for multiple students at once
- Efficiently process batch attendance entries
- Mark attendance for different students on different dates

**Requires**: Teacher role authentication

**Request Body:**
```json
{
    "attendance": [
        {
            "student_id": 1,
            "attendance_date": "2025-12-04",
            "status": "Present",
            "academic_year_id": 1,
            "subject_id": null,
            "remarks": "On time"
        },
        {
            "student_id": 2,
            "attendance_date": "2025-12-04",
            "status": "Absent",
            "academic_year_id": 1,
            "subject_id": null,
            "remarks": "Sick leave"
        },
        {
            "student_id": 3,
            "attendance_date": "2025-12-04",
            "status": "Late",
            "academic_year_id": 1,
            "subject_id": 1,
            "remarks": "Traffic delay"
        }
    ]
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `attendance` | array | Yes | Array of attendance entries (each entry follows same structure as single mark) |

**Success Response (201):**
```json
[
    {
        "id": 1,
        "student_id": 1,
        "attendance_date": "2025-12-04",
        "status": "Present",
        "is_present": true,
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2025-12-04T17:46:21.455524",
        "updated_at": "2025-12-04T17:46:21.455524"
    },
    {
        "id": 2,
        "student_id": 2,
        "attendance_date": "2025-12-04",
        "status": "Absent",
        "is_present": false,
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2025-12-04T17:46:23.557286",
        "updated_at": "2025-12-04T17:46:23.557286"
    }
]
```

**Note**: If some entries fail to process, the endpoint will still return successfully processed entries. Check server logs for any errors.

**Error Responses:**

- **400 Bad Request**: Invalid data, missing required fields
- **404 Not Found**: Teacher record not found
- **500 Internal Server Error**: Server error

---

### POST `/api/v1/attendance/mark-class`

Mark attendance for an entire class on a specific date.

**Use Case**: 
- Mark morning roll call for entire class
- Record class-level attendance for all students at once
- Efficiently mark attendance for subject classes

**Requires**: Teacher role authentication

**Request Body:**
```json
{
    "attendance_date": "2025-12-04",
    "academic_year_id": 1,
    "subject_id": null,
    "students": [
        {
            "student_id": 1,
            "status": "Present"
        },
        {
            "student_id": 2,
            "status": "Absent",
            "remarks": "Sick leave"
        },
        {
            "student_id": 3,
            "status": "Late",
            "remarks": "Traffic"
        }
    ],
    "remarks": "Class attendance for 2025-12-04"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `attendance_date` | date | Yes | Date of attendance (YYYY-MM-DD) |
| `academic_year_id` | integer | Yes | Academic year ID |
| `subject_id` | integer | No | Subject ID (null for class-level attendance) |
| `students` | array | Yes | Array of student attendance objects |
| `students[].student_id` | integer | Yes | Student ID |
| `students[].status` | string | Yes | One of: "Present", "Absent", "Late", "Excused" |
| `students[].remarks` | string | No | Student-specific remarks (optional) |
| `remarks` | string | No | General remarks for the class (applied to all students if individual remarks not provided) |

**Success Response (201):**
```json
[
    {
        "id": 1,
        "student_id": 1,
        "attendance_date": "2025-12-04",
        "status": "Present",
        "is_present": true,
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2025-12-04T17:46:21.455524",
        "updated_at": "2025-12-04T17:46:21.455524"
    },
    {
        "id": 2,
        "student_id": 2,
        "attendance_date": "2025-12-04",
        "status": "Absent",
        "is_present": false,
        "remarks": "Sick leave",
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2025-12-04T17:46:23.557286",
        "updated_at": "2025-12-04T17:46:23.557286"
    }
]
```

**Error Responses:**

- **400 Bad Request**: Invalid data, missing required fields
- **404 Not Found**: Teacher record not found
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/attendance/generate-csv-template`

Generate a pre-filled CSV template for attendance upload.

**Use Case**: 
- Generate a ready-to-fill CSV template with all students pre-populated
- Eliminate manual ID lookup errors
- Streamline bulk attendance entry process
- Get template with student names for easy identification

**Requires**: Teacher role authentication

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `academic_year_id` | integer | Yes | Academic Year ID |
| `subject_id` | integer | No | Subject ID (for subject-wise attendance) |
| `class_name` | string | No | Filter students by class (e.g., "10th") |
| `attendance_date` | date | No | Pre-fill attendance date (YYYY-MM-DD) |

**Example Request:**
```
GET /api/v1/attendance/generate-csv-template?academic_year_id=1&class_name=10th&attendance_date=2025-12-04
Authorization: Bearer <teacher_token>
```

**Response:**
- Content-Type: `text/csv`
- File download with pre-filled CSV template
- Filename: `attendance_template_{academic_year_name}_{subject_name}_{class_name}.csv`

**CSV Template Structure:**

The generated CSV includes the following columns:

**Pre-filled Columns (Read-only):**
- `student_id` - Student ID
- `student_name` - Full name of student
- `enrollment_number` - Student enrollment number
- `roll_number` - Student roll number
- `attendance_date` - Attendance date (if provided)
- `subject_id` - Subject ID (if provided)
- `academic_year_id` - Academic year ID

**Empty Columns (Teacher fills):**
- `status` - Attendance status (Present, Absent, Late, Excused)
- `remarks` - Teacher remarks/comments

**Example CSV Output:**
```csv
student_id,student_name,enrollment_number,roll_number,attendance_date,status,subject_id,academic_year_id,remarks
1,John Doe,ENR001,10,2025-12-04,,,1,
2,Jane Smith,ENR002,11,2025-12-04,,,1,
3,Bob Johnson,ENR003,12,2025-12-04,,,1,
```

**Workflow:**
1. Call this endpoint to generate template
2. Download the CSV file
3. Fill in `status` and `remarks` columns
4. Upload the filled CSV using `POST /api/v1/attendance/upload-csv`

**Error Responses:**

- **400 Bad Request**: Missing required query parameters
- **403 Forbidden**: Academic year or subject does not belong to your institute
- **404 Not Found**: Academic year, subject not found, or no students found matching criteria
- **500 Internal Server Error**: Server error

---

### POST `/api/v1/attendance/upload-csv`

Upload attendance from a CSV file.

**Use Case**: 
- Import attendance from spreadsheet applications
- Bulk upload attendance from exported data
- Efficiently process large numbers of attendance entries
- Upload filled CSV template generated by `generate-csv-template` endpoint

**Requires**: Teacher role authentication

**Request Format**: `multipart/form-data`

**Request Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `file` | file | Yes | CSV file containing attendance data |

**CSV File Format:**

**Required Columns:**

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |
| `attendance_date` | date | Yes | Attendance date (YYYY-MM-DD) |
| `status` | string | Yes | One of: "Present", "Absent", "Late", "Excused" |
| `academic_year_id` | integer | Yes | Academic year ID |

**Optional Columns:**

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| `subject_id` | integer | No | Subject ID (null for class-level attendance) |
| `remarks` | string | No | Remarks |

**Example CSV:**
```csv
student_id,student_name,enrollment_number,roll_number,attendance_date,status,subject_id,academic_year_id,remarks
1,John Doe,ENR001,10,2025-12-04,Present,,1,On time
2,Jane Smith,ENR002,11,2025-12-04,Absent,,1,Sick leave
3,Bob Johnson,ENR003,12,2025-12-04,Late,,1,Traffic
```

**Note:** Additional columns like `student_name`, `enrollment_number`, etc. are ignored during processing. Only the required fields are used.

**Example Request:**
```
POST /api/v1/attendance/upload-csv
Authorization: Bearer <teacher_token>
Content-Type: multipart/form-data

file: <CSV file>
```

**Success Response (201):**
```json
[
    {
        "id": 1,
        "student_id": 1,
        "attendance_date": "2025-12-04",
        "status": "Present",
        "is_present": true,
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2025-12-04T17:46:21.455524",
        "updated_at": "2025-12-04T17:46:21.455524"
    },
    {
        "id": 2,
        "student_id": 2,
        "attendance_date": "2025-12-04",
        "status": "Absent",
        "is_present": false,
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2025-12-04T17:46:23.557286",
        "updated_at": "2025-12-04T17:46:23.557286"
    }
]
```

**Note**: If some rows fail to process, the endpoint will still return successfully processed entries. Check server logs for any errors.

**Error Responses:**

- **400 Bad Request**: Invalid CSV format or missing required columns
- **404 Not Found**: Teacher record not found
- **500 Internal Server Error**: Server error

---

### PUT `/api/v1/attendance/{attendance_id}`

Update an existing attendance record.

**Use Case**: 
- Correct attendance if there was an error
- Update status (e.g., change Absent to Excused)
- Update remarks or attendance date
- Modify attendance after verification

**Requires**: Teacher role authentication (can only update own entries)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `attendance_id` | integer | Yes | Attendance entry ID |

**Request Body:**
```json
{
    "status": "Excused",
    "attendance_date": "2025-12-04",
    "remarks": "Updated after verification - medical certificate provided"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `status` | string | No | Updated status (must be one of: "Present", "Absent", "Late", "Excused") |
| `attendance_date` | date | No | Updated attendance date |
| `remarks` | string | No | Updated remarks |

**Success Response (200):**
```json
{
    "id": 1,
    "student_id": 5,
    "attendance_date": "2025-12-04",
    "status": "Excused",
    "is_present": true,
    "subject_id": null,
    "academic_year_id": 1,
    "remarks": "Updated after verification - medical certificate provided",
    "teacher_id": 1,
    "institute_id": 1,
    "created_at": "2025-12-04T17:46:21.455524",
    "updated_at": "2025-12-04T18:00:00.000000"
}
```

**Error Responses:**

- **400 Bad Request**: Invalid status or invalid data
- **403 Forbidden**: You can only update attendance entries you created
- **404 Not Found**: Attendance entry not found or teacher record not found
- **500 Internal Server Error**: Server error

---

### DELETE `/api/v1/attendance/{attendance_id}`

Delete an attendance record.

**Use Case**: 
- Remove incorrect attendance entries
- Delete duplicate entries
- Clean up test data

**Requires**: Teacher role authentication (can only delete own entries)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `attendance_id` | integer | Yes | Attendance entry ID |

**Example Request:**
```
DELETE /api/v1/attendance/1
Authorization: Bearer <teacher_token>
```

**Success Response (204):**
No content

**Error Responses:**

- **403 Forbidden**: You can only delete attendance entries you created
- **404 Not Found**: Attendance entry not found or teacher record not found
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/attendance/student/{student_id}`

Get all attendance records for a specific student.

**Use Case**: 
- View complete attendance history for a student
- Filter attendance by academic year, subject, or date range
- Track student attendance patterns over time
- Generate attendance reports for parents

**Requires**: Teacher role authentication (can only view students from their institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year |
| `subject_id` | integer | Filter by subject |
| `start_date` | date | Filter from date (YYYY-MM-DD) |
| `end_date` | date | Filter to date (YYYY-MM-DD) |

**Example Request:**
```
GET /api/v1/attendance/student/5?academic_year_id=1&start_date=2025-11-01&end_date=2025-12-04
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
[
    {
        "id": 1,
        "student_id": 5,
        "attendance_date": "2025-12-04",
        "status": "Present",
        "is_present": true,
        "subject_id": null,
        "academic_year_id": 1,
        "remarks": "On time",
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2025-12-04T17:46:21.455524",
        "updated_at": "2025-12-04T17:46:21.455524",
        "subject": null,
        "academic_year": {
            "id": 1,
            "name": "2024-2025",
            "class_name": "10th",
            "start_date": "2025-04-01",
            "end_date": "2026-03-31",
            "is_current": true,
            "is_active": true
        }
    },
    {
        "id": 2,
        "student_id": 5,
        "attendance_date": "2025-12-03",
        "status": "Absent",
        "is_present": false,
        "subject_id": null,
        "academic_year_id": 1,
        "remarks": "Sick leave",
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2025-12-04T17:46:23.557286",
        "updated_at": "2025-12-04T17:46:23.557286",
        "subject": null,
        "academic_year": {
            "id": 1,
            "name": "2024-2025",
            "class_name": "10th",
            "start_date": "2025-04-01",
            "end_date": "2026-03-31",
            "is_current": true,
            "is_active": true
        }
    }
]
```

**Error Responses:**

- **403 Forbidden**: Student does not belong to your institute
- **404 Not Found**: Student not found or teacher record not found
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/attendance/class/{class_name}`

Get attendance records for an entire class.

**Use Case**: 
- View attendance for all students in a class
- Filter by date range or specific date
- Filter by subject for subject-wise attendance
- Generate class attendance reports

**Requires**: Teacher role authentication (can only view classes from their institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `class_name` | string | Yes | Class name (e.g., "10th") |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `attendance_date` | date | Filter by specific date (YYYY-MM-DD) |
| `start_date` | date | Filter from date (YYYY-MM-DD) |
| `end_date` | date | Filter to date (YYYY-MM-DD) |
| `subject_id` | integer | Filter by subject |

**Example Request:**
```
GET /api/v1/attendance/class/10th?attendance_date=2025-12-04
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
[
    {
        "id": 1,
        "student_id": 1,
        "attendance_date": "2025-12-04",
        "status": "Present",
        "is_present": true,
        "subject_id": null,
        "academic_year_id": 1,
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2025-12-04T17:46:21.455524",
        "updated_at": "2025-12-04T17:46:21.455524"
    },
    {
        "id": 2,
        "student_id": 2,
        "attendance_date": "2025-12-04",
        "status": "Absent",
        "is_present": false,
        "subject_id": null,
        "academic_year_id": 1,
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2025-12-04T17:46:23.557286",
        "updated_at": "2025-12-04T17:46:23.557286"
    }
]
```

**Error Responses:**

- **404 Not Found**: Teacher record not found
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/attendance/date/{attendance_date}`

Get attendance records for a specific date.

**Use Case**: 
- View all attendance marked on a particular date
- Filter by subject or academic year
- Generate daily attendance reports
- Check attendance coverage for a date

**Requires**: Teacher role authentication (can only view attendance from their institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `attendance_date` | date | Yes | Attendance date (YYYY-MM-DD) |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `subject_id` | integer | Filter by subject |
| `academic_year_id` | integer | Filter by academic year |

**Example Request:**
```
GET /api/v1/attendance/date/2025-12-04?subject_id=1
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
[
    {
        "id": 1,
        "student_id": 1,
        "attendance_date": "2025-12-04",
        "status": "Present",
        "is_present": true,
        "subject_id": 1,
        "academic_year_id": 1,
        "teacher_id": 1,
        "institute_id": 1,
        "created_at": "2025-12-04T17:46:21.455524",
        "updated_at": "2025-12-04T17:46:21.455524",
        "subject": {
            "id": 1,
            "name": "Mathematics",
            "code": "MATH101",
            "max_marks": 100,
            "is_active": true
        }
    }
]
```

**Error Responses:**

- **404 Not Found**: Teacher record not found
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/attendance/statistics/student/{student_id}`

Get attendance statistics for a specific student.

**Use Case**: 
- View comprehensive attendance statistics
- Calculate attendance percentages
- Track attendance patterns and trends
- Identify students with low attendance
- Generate attendance summaries for reports

**Requires**: Teacher role authentication (can only view students from their institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year |
| `subject_id` | integer | Filter by subject |
| `start_date` | date | Filter from date (YYYY-MM-DD) |
| `end_date` | date | Filter to date (YYYY-MM-DD) |

**Example Request:**
```
GET /api/v1/attendance/statistics/student/5?academic_year_id=1&start_date=2025-11-01&end_date=2025-12-04
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
{
    "total_days": 31,
    "present_days": 27,
    "absent_days": 4,
    "late_days": 0,
    "excused_days": 0,
    "attendance_percentage": 87.1,
    "consecutive_absent_days": 0,
    "last_attendance_date": "2025-12-04",
    "first_attendance_date": "2025-11-04",
    "best_month": "2025-11",
    "worst_month": "2025-12"
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `total_days` | integer | Total number of attendance records |
| `present_days` | integer | Days marked as "Present" |
| `absent_days` | integer | Days marked as "Absent" |
| `late_days` | integer | Days marked as "Late" |
| `excused_days` | integer | Days marked as "Excused" |
| `attendance_percentage` | float | Overall attendance percentage (Present days / Total days * 100) |
| `consecutive_absent_days` | integer | Current streak of consecutive absences (from most recent date backwards) |
| `last_attendance_date` | date | Most recent attendance date |
| `first_attendance_date` | date | First attendance date |
| `best_month` | string | Month with highest attendance percentage (YYYY-MM format) |
| `worst_month` | string | Month with lowest attendance percentage (YYYY-MM format) |

**Error Responses:**

- **403 Forbidden**: Student does not belong to your institute
- **404 Not Found**: Student not found or teacher record not found
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/attendance/analytics/student/{student_id}`

Get comprehensive attendance analytics for a specific student.

**Use Case**: 
- View detailed attendance analytics for a student
- Generate graphs and visualizations
- Analyze attendance patterns and trends
- Identify areas needing improvement
- Track subject-wise performance

**Requires**: Teacher role authentication (can only view students from their institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year (optional) |
| `start_date` | date | Filter from date (optional, YYYY-MM-DD) |
| `end_date` | date | Filter to date (optional, YYYY-MM-DD) |

**Example Request:**
```
GET /api/v1/attendance/analytics/student/5?academic_year_id=1&start_date=2025-11-01&end_date=2025-12-04
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
{
    "student_id": 5,
    "student_name": "John Doe",
    "enrollment_number": "ENR005",
    "current_class": "10th",
    "academic_year": {
        "id": 1,
        "name": "2024-2025",
        "class_name": "10th",
        "start_date": "2024-04-01",
        "end_date": "2025-03-31",
        "is_current": true,
        "is_active": true
    },
    "overall_statistics": {
        "total_days": 31,
        "present_days": 27,
        "absent_days": 4,
        "attendance_percentage": 87.1,
        "consecutive_absent_days": 0,
        "best_month": "2024-11",
        "worst_month": "2024-12"
    },
    "subject_wise_analytics": [
        {
            "subject": {
                "id": 1,
                "name": "Mathematics",
                "code": "MATH101"
            },
            "total_days": 11,
            "present_days": 9,
            "attendance_percentage": 81.82,
            "trend": "improving"
        }
    ],
    "monthly_breakdown": [
        {
            "month": "2024-11",
            "total_days": 20,
            "present_days": 18,
            "attendance_percentage": 90.0
        }
    ],
    "weekly_breakdown": [...],
    "day_of_week_breakdown": [...],
    "attendance_trend": [
        {
            "date": "2024-11-04",
            "attendance_percentage": 100.0,
            "present_count": 1,
            "total_count": 1
        }
    ],
    "longest_present_streak": 15,
    "longest_absent_streak": 2,
    "current_streak_type": "present",
    "current_streak_days": 3,
    "is_at_risk": false,
    "risk_score": 12.9,
    "improvement_needed": false,
    "summary": {
        "total_days": 31,
        "attendance_percentage": 87.1,
        "best_month": "2024-11",
        "worst_month": "2024-12",
        "is_at_risk": false
    }
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `overall_statistics` | object | Overall attendance statistics |
| `subject_wise_analytics` | array | Subject-wise breakdown with trends (improving/declining/stable) |
| `monthly_breakdown` | array | Monthly attendance data (for bar charts) |
| `weekly_breakdown` | array | Weekly attendance patterns |
| `day_of_week_breakdown` | array | Day-of-week patterns (for identifying patterns) |
| `attendance_trend` | array | Daily trend data (for line charts) |
| `longest_present_streak` | integer | Longest consecutive present days |
| `longest_absent_streak` | integer | Longest consecutive absent days |
| `current_streak_type` | string | Current streak type ("present" or "absent") |
| `current_streak_days` | integer | Current streak length |
| `is_at_risk` | boolean | Whether attendance is below 75% |
| `risk_score` | float | Risk score (0-100, higher = more risk) |
| `improvement_needed` | boolean | Whether improvement is needed (< 80%) |
| `summary` | object | Key metrics for quick display |

**Error Responses:**

- **403 Forbidden**: Student does not belong to your institute
- **404 Not Found**: Student not found or teacher record not found
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/attendance/teacher/analytics`

Get aggregated attendance analytics for ALL students under the current teacher.

**Use Case**: 
- View overall class performance dashboard
- Generate aggregated charts and visualizations
- Identify at-risk students
- Track class-wide attendance trends
- Analyze subject-wise performance across all students
- Monitor attendance distribution

**Requires**: Teacher role authentication

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year (optional) |
| `start_date` | date | Filter from date (optional, YYYY-MM-DD) |
| `end_date` | date | Filter to date (optional, YYYY-MM-DD) |

**Example Request:**
```
GET /api/v1/attendance/teacher/analytics?academic_year_id=1&start_date=2025-11-01&end_date=2025-12-04
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
{
    "teacher_id": 1,
    "teacher_name": "John Teacher",
    "total_students": 25,
    "academic_year": {
        "id": 1,
        "name": "2024-2025",
        "class_name": "10th",
        "start_date": "2024-04-01",
        "end_date": "2025-03-31",
        "is_current": true,
        "is_active": true
    },
    "overall_statistics": {
        "total_days": 775,
        "present_days": 698,
        "absent_days": 62,
        "late_days": 10,
        "excused_days": 5,
        "attendance_percentage": 90.06
    },
    "subject_wise_aggregated": [
        {
            "subject": {
                "id": 1,
                "name": "Mathematics",
                "code": "MATH101"
            },
            "total_days": 275,
            "present_days": 250,
            "attendance_percentage": 90.91,
            "trend": "stable"
        }
    ],
    "monthly_aggregated": [
        {
            "month": "2024-11",
            "total_days": 500,
            "present_days": 460,
            "attendance_percentage": 92.0
        }
    ],
    "weekly_aggregated": [...],
    "day_of_week_aggregated": [...],
    "attendance_trend": [
        {
            "date": "2024-11-04",
            "attendance_percentage": 92.0,
            "present_count": 23,
            "total_count": 25
        }
    ],
    "attendance_distribution": {
        "90-100": 15,
        "80-90": 7,
        "75-80": 2,
        "60-75": 1,
        "0-60": 0
    },
    "at_risk_students_count": 3,
    "excellent_students_count": 15,
    "class_wise_breakdown": [
        {
            "class_name": "10th",
            "total_students": 25,
            "average_attendance": 90.06
        }
    ],
    "summary": {
        "total_students": 25,
        "average_attendance_percentage": 90.06,
        "at_risk_students": 3,
        "excellent_students": 15,
        "total_attendance_records": 775
    }
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `total_students` | integer | Total number of students under teacher |
| `overall_statistics` | object | Aggregated statistics (all students combined) |
| `subject_wise_aggregated` | array | Subject-wise aggregated analytics (combined across all students) |
| `monthly_aggregated` | array | Monthly aggregated trends (for bar charts) |
| `weekly_aggregated` | array | Weekly aggregated patterns |
| `day_of_week_aggregated` | array | Day-of-week aggregated patterns |
| `attendance_trend` | array | Daily aggregated trend (for line charts) |
| `attendance_distribution` | object | Distribution by percentage ranges (e.g., "90-100": 15 students) |
| `at_risk_students_count` | integer | Number of students with attendance < 75% |
| `excellent_students_count` | integer | Number of students with attendance >= 90% |
| `class_wise_breakdown` | array | Class-wise breakdown with average attendance |
| `summary` | object | Key aggregated metrics for quick display |

**Note:** This endpoint returns **COMBINED/AGGREGATED data** for all students, not individual student data. Suitable for dashboard visualizations showing overall class performance.

**Error Responses:**

- **404 Not Found**: Teacher record not found
- **500 Internal Server Error**: Server error

---

## Scheme Viewing

### GET `/api/v1/schemes/`

Get all beneficiary schemes with filters.

**Use Case**: 
- View available schemes for students
- Filter schemes by category, state, or search terms
- Browse national and state-level schemes

**Requires**: Teacher role authentication (can view their state's schemes + all national schemes)

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `level` | string | Filter by level: "national" or "state" |
| `state` | string | Filter by state name |
| `category` | string | Filter by category |
| `is_active` | boolean | Filter by active status |
| `is_featured` | boolean | Filter by featured status |
| `search` | string | Search in scheme name/description |
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Example Request:**
```
GET /api/v1/schemes/?level=state&category=Education&is_active=true
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
[
    {
        "id": 1,
        "name": "State Education Scholarship",
        "description": "Scholarship for meritorious students",
        "level": "state",
        "state": "Maharashtra",
        "category": "Education",
        "eligibility_criteria": "Students with 80%+ marks",
        "benefits": "Monthly stipend of ₹5000",
        "application_process": "Apply online through portal",
        "required_documents": ["Marksheet", "Income Certificate"],
        "contact_info": "education@state.gov.in",
        "is_active": true,
        "is_featured": true,
        "created_at": "2024-01-15T10:30:00Z",
        "updated_at": "2024-09-15T10:30:00Z"
    }
]
```

**Error Responses:**

- **403 Forbidden**: Trying to access schemes from different state
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/schemes/{scheme_id}`

Get detailed information about a specific scheme.

**Use Case**: 
- View complete scheme details
- Check eligibility criteria and benefits
- Access application process and required documents

**Requires**: Teacher role authentication (can view their state's schemes + all national schemes)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `scheme_id` | integer | Yes | Scheme ID |

**Example Request:**
```
GET /api/v1/schemes/1
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
{
    "id": 1,
    "name": "State Education Scholarship",
    "description": "Scholarship for meritorious students in the state",
    "level": "state",
    "state": "Maharashtra",
    "category": "Education",
    "eligibility_criteria": "Students with 80%+ marks in previous academic year",
    "benefits": "Monthly stipend of ₹5000 for one year",
    "application_process": "1. Register on portal\n2. Fill application form\n3. Upload documents\n4. Submit application",
    "required_documents": [
        "Marksheet",
        "Income Certificate",
        "Aadhar Card",
        "Bank Account Details"
    ],
    "contact_info": "education@state.gov.in, Phone: 1800-XXX-XXXX",
    "website_url": "https://schemes.state.gov.in/education",
    "is_active": true,
    "is_featured": true,
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

**Error Responses:**

- **403 Forbidden**: Scheme is not available for your state
- **404 Not Found**: Scheme not found
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/schemes/state/{state_name}`

Get all state-level schemes for a specific state.

**Use Case**: 
- View all schemes available in teacher's state
- Filter by category or search terms
- Browse state-specific benefits

**Requires**: Teacher role authentication (can only view their own state's schemes)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `state_name` | string | Yes | State name |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category |
| `is_active` | boolean | Filter by active status |
| `is_featured` | boolean | Filter by featured status |
| `search` | string | Search in scheme name/description |
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Example Request:**
```
GET /api/v1/schemes/state/Maharashtra?category=Education&is_active=true
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
[
    {
        "id": 1,
        "name": "State Education Scholarship",
        "description": "Scholarship for meritorious students",
        "level": "state",
        "state": "Maharashtra",
        "category": "Education",
        "is_active": true,
        "is_featured": true
    }
]
```

**Error Responses:**

- **403 Forbidden**: You can only view schemes for your state
- **500 Internal Server Error**: Server error

---

### GET `/api/v1/schemes/national`

Get all national-level schemes.

**Use Case**: 
- View all national schemes available to all states
- Browse central government schemes
- Check nationwide benefits

**Requires**: Teacher role authentication

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category |
| `is_active` | boolean | Filter by active status |
| `is_featured` | boolean | Filter by featured status |
| `search` | string | Search in scheme name/description |
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Example Request:**
```
GET /api/v1/schemes/national?category=Education&is_active=true
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
[
    {
        "id": 10,
        "name": "National Merit Scholarship",
        "description": "Central government scholarship for top performers",
        "level": "national",
        "state": null,
        "category": "Education",
        "is_active": true,
        "is_featured": true
    }
]
```

**Error Responses:**

- **500 Internal Server Error**: Server error

---

### GET `/api/v1/schemes/my-state`

Get schemes relevant to the teacher's state (auto-detected from institute) plus all national schemes.

**Use Case**: 
- Quick access to all relevant schemes
- View both state and national schemes in one call
- Get personalized scheme recommendations

**Requires**: Teacher role authentication

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category |
| `is_active` | boolean | Filter by active status |
| `is_featured` | boolean | Filter by featured status |
| `search` | string | Search in scheme name/description |
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Example Request:**
```
GET /api/v1/schemes/my-state?category=Education
Authorization: Bearer <teacher_token>
```

**Success Response (200):**
```json
[
    {
        "id": 1,
        "name": "State Education Scholarship",
        "description": "Scholarship for meritorious students",
        "level": "state",
        "state": "Maharashtra",
        "category": "Education",
        "is_active": true
    },
    {
        "id": 10,
        "name": "National Merit Scholarship",
        "description": "Central government scholarship",
        "level": "national",
        "state": null,
        "category": "Education",
        "is_active": true
    }
]
```

**Error Responses:**

- **500 Internal Server Error**: Server error

---

## Error Responses

### Common Error Response Format

All error responses follow this structure:

```json
{
    "detail": "Error message describing what went wrong"
}
```

### HTTP Status Codes

| Status Code | Description | Common Scenarios |
|-------------|-------------|-----------------|
| **200** | OK | Successful GET, PUT requests |
| **201** | Created | Successful POST requests (creation) |
| **204** | No Content | Successful DELETE requests |
| **400** | Bad Request | Invalid request data, missing required fields |
| **401** | Unauthorized | Missing or invalid authentication token |
| **403** | Forbidden | Access denied (wrong institute, not owner, etc.) |
| **404** | Not Found | Resource not found (student, teacher, marks entry, etc.) |
| **500** | Internal Server Error | Server-side error |

### Common Error Scenarios

#### 401 Unauthorized
```json
{
    "detail": "Not authenticated"
}
```

#### 403 Forbidden
```json
{
    "detail": "Access denied. Student does not belong to your institute"
}
```

#### 404 Not Found
```json
{
    "detail": "Student with id 999 not found"
}
```

#### 400 Bad Request
```json
{
    "detail": "Missing required field: student_id"
}
```

---

## Best Practices

### Authentication
- Always include the Bearer token in the Authorization header
- Tokens expire after a set time - refresh by logging in again
- Keep tokens secure and never expose them in client-side code

### Request Handling
- Always validate data before sending requests
- Use appropriate HTTP methods (GET for retrieval, POST for creation, PUT for updates, DELETE for deletion)
- Include proper Content-Type headers (application/json for JSON, multipart/form-data for file uploads)

### Error Handling
- Check HTTP status codes before processing responses
- Handle 401 errors by re-authenticating
- Handle 403 errors by checking permissions
- Log errors for debugging purposes

### Performance
- Use pagination (skip/limit) for large lists
- Use filters to reduce response size
- Cache frequently accessed data when appropriate

---

## Support

For additional support or questions about the Teacher API:
- Check the main API documentation: `API_DOCUMENTATION.md`
- Review the Postman collection: `SIH-3_Postman_Collection.json`
- Contact the development team

---

**Last Updated**: 2024-12-04
**API Version**: v1

