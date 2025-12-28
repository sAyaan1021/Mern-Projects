# SIH-3 RBAC API Documentation

> Complete API documentation for the SIH-3 FastAPI backend with Role-Based Access Control (RBAC)

---

## Table of Contents

1. [Overview](#overview)
2. [Base URL](#base-url)
3. [Authentication](#authentication)
4. [User Roles & Permissions](#user-roles--permissions)
5. [API Endpoints](#api-endpoints)
   - [Authentication](#1-authentication)
   - [RBAC - Admin](#2-rbac---admin)
   - [RBAC - Institute](#3-rbac---institute)
   - [RBAC - Teacher](#4-rbac---teacher)
   - [Documents](#5-documents)
   - [Marks Management](#6-marks-management)
   - [Attendance Management](#7-attendance-management)
   - [Subjects](#8-subjects)
   - [Academic Years](#9-academic-years)
   - [Exam Types](#10-exam-types)
   - [Students List](#11-students-list)
   - [Teachers](#12-teachers)
   - [Student Skills](#13-student-skills)
   - [Student Certifications](#14-student-certifications)
   - [Beneficiary Schemes](#15-beneficiary-schemes)
   - [Opportunities](#16-opportunities)
   - [Utility](#17-utility)
6. [Error Handling](#error-handling)
7. [Data Models](#data-models)

---

## Overview

The SIH-3 API is a comprehensive education management system with the following features:

- **Multi-level RBAC**: Super Admin > Admin > Institute > Teacher > Student
- **JWT Authentication**: Secure token-based authentication
- **Document Management**: Upload and manage student documents via Cloudinary
- **Marks Management**: Complete marks tracking with grades, percentages, and academic reports
- **Attendance Management**: Date-wise attendance tracking with automatic aggregate calculation
- **Student Skills**: Manage technical skills with proficiency levels for student profiles
- **Student Certifications**: Track and manage student certifications and credentials
- **Beneficiary Schemes**: State and National level scheme management
- **Opportunities**: Get personalized opportunities (colleges, jobs, internships, courses, certifications, challenges) based on student level

---

## Base URL

```
http://localhost:8000
```

For production, replace with your deployed URL.

---

## Authentication

All API endpoints (except utility endpoints) require JWT authentication.

### Headers

```
Authorization: Bearer <access_token>
Content-Type: application/json
```

### Token Expiry

Tokens expire based on the `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` configuration (default: varies by setup).

---

## User Roles & Permissions

| Role | Level | Permissions |
|------|-------|-------------|
| `super_admin` | 1 (Highest) | Full system access, manage national schemes |
| `admin` | 2 | Manage institutes, state-level schemes |
| `institute` | 3 | Manage teachers, subjects, academic years, exam types |
| `teacher` | 4 | Manage students, upload marks, manage documents |
| `student` | 5 (Lowest) | View own marks, upload own documents |

---

## API Endpoints

---

### 1. Authentication

#### POST `/api/v1/auth/login`

Authenticate user and receive JWT token.

**Request Body:**
```json
{
    "username": "admin_user",
    "password": "password123"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `username` | string | Yes* | Username (either username or email required) |
| `email` | string | Yes* | Email address |
| `password` | string | Yes | User password |

**Success Response (200) - Admin/Institute/Teacher:**
```json
{
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "bearer",
    "expires_in": 1800,
    "user": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "username": "admin_user",
        "email": "admin@example.com",
        "role": "admin",
        "is_active": true,
        "is_verified": true,
        "is_superuser": false,
        "created_at": "2024-01-15T10:30:00Z",
        "updated_at": "2024-01-15T10:30:00Z",
        "last_login": "2024-09-15T08:00:00Z",
        "state": "Maharashtra",
        "admin_data": {
            "id": 1,
            "admin_id": "ADM001",
            "first_name": "John",
            "last_name": "Doe",
            "state": "Maharashtra",
            "district": null,
            "is_super_admin": false,
            "total_institutes_managed": 15
        }
    }
}
```

> **Note:** The `state` field is **only populated for admin users** (including `super_admin`). For other roles (student, teacher, institute), this field will be `null` or absent. The `admin_data` object is also only present for admin users.

**Success Response (200) - Student:**
```json
{
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "bearer",
    "expires_in": 1800,
    "user": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "username": "student_jane",
        "email": "jane.smith@school.com",
        "role": "student",
        "is_active": true,
        "is_verified": true,
        "is_superuser": false,
        "created_at": "2024-01-15T10:30:00Z",
        "updated_at": "2024-01-15T10:30:00Z",
        "last_login": "2024-09-15T08:00:00Z",
        "student_data": {
            "id": 1,
            "enrollment_number": "ENR001",
            "first_name": "Jane",
            "last_name": "Smith",
            "current_class": "10th",
            "institute_id": 1,
            "teacher_id": 1,
            "institute_type": "School"
        }
    }
}
```

> **Note:** The `student_data.institute_type` field contains the institute type ("School" or "College") from the student's associated institute. This field is automatically included in the login response for students.

**Error Responses:**

| Code | Description |
|------|-------------|
| 400 | Username or email is required |
| 401 | Incorrect username/email or password |
| 500 | Internal server error |

---

#### POST `/api/v1/auth/create-user-secret`

Create any user with any role (for initial setup). **No authentication required.**

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `secret_key` | string | Yes | Secret key for creating users |

**Request Body:**
```json
{
    "username": "super_admin",
    "email": "superadmin@example.com",
    "password": "password123",
    "role": "super_admin"
}
```

| Field | Type | Required | Options |
|-------|------|----------|---------|
| `username` | string | Yes | Unique username |
| `email` | string | Yes | Valid email address |
| `password` | string | Yes | User password |
| `role` | string | Yes | `student`, `teacher`, `institute`, `admin`, `super_admin` |

**Success Response (200):**
```json
{
    "message": "User created successfully",
    "user": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "username": "super_admin",
        "email": "superadmin@example.com",
        "role": "super_admin",
        "is_active": true,
        "is_verified": true,
        "is_superuser": true,
        "created_at": "2024-09-15T10:30:00Z",
        "updated_at": "2024-09-15T10:30:00Z"
    }
}
```

---

### 2. RBAC - Admin

> Requires: `admin` or `super_admin` role

#### POST `/api/v1/rbac/admin/create-institute`

Create an institute with its associated user account.

**Headers:**
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body:**
```json
{
    "institute_data": {
        "name": "ABC High School",
        "code": "ABC001",
        "email": "abc@school.com",
        "phone": "1234567890",
        "address": "123 School Street, Mumbai",
        "district": "Mumbai",
        "state": "Maharashtra",
        "pincode": "400001",
        "institute_type": "School",
        "affiliation_number": "AFF001",
        "establishment_year": 1990
    },
    "user_data": {
        "username": "institute_abc",
        "email": "institute@abc.com",
        "password": "password123",
        "role": "institute"
    }
}
```

**Institute Data Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Institute name |
| `code` | string | Yes | Unique institute code |
| `email` | string | No | Contact email |
| `phone` | string | No | Contact phone |
| `address` | string | No | Full address |
| `district` | string | Yes | District name |
| `state` | string | Yes | State name |
| `pincode` | string | No | Postal code |
| `institute_type` | string | Yes | Type: Must be either **"School"** or **"College"** |
| `affiliation_number` | string | No | Affiliation number |
| `establishment_year` | integer | No | Year established |

> **Note:** The `institute_type` field is required and must be exactly "School" or "College" (case-sensitive). This value will be included in student login responses.

**Success Response (200):**
```json
{
    "message": "Institute created successfully",
    "institute": {
        "id": 1,
        "name": "ABC High School",
        "code": "ABC001",
        "email": "abc@school.com",
        "phone": "1234567890",
        "address": "123 School Street, Mumbai",
        "district": "Mumbai",
        "state": "Maharashtra",
        "pincode": "400001",
        "institute_type": "School",
        "affiliation_number": "AFF001",
        "establishment_year": 1990,
        "total_students": 0,
        "active_students": 0,
        "total_students_aggregate_marks": 0.0,
        "average_students_aggregate_marks": 0.0,
        "total_students_aggregate_attendance": 0.0,
        "average_students_aggregate_attendance": 0.0,
        "total_teachers_enrolled": 0,
        "active_teachers": 0,
        "average_teacher_experience": 0.0,
        "total_passed_students": 0,
        "pass_percentage": 0.0,
        "user_id": "550e8400-e29b-41d4-a716-446655440000",
        "is_active": true,
        "created_at": "2024-09-15T10:30:00Z",
        "updated_at": "2024-09-15T10:30:00Z"
    },
    "user": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "username": "institute_abc",
        "email": "institute@abc.com",
        "role": "institute"
    }
}
```

---

### 3. RBAC - Institute

> Requires: `institute` role

#### POST `/api/v1/rbac/institute/create-teacher`

Create a teacher under the authenticated institute.

**Request Body:**
```json
{
    "teacher_data": {
        "first_name": "John",
        "last_name": "Doe",
        "email": "john.doe@school.com",
        "phone": "9876543210",
        "date_of_birth": "1985-05-15",
        "gender": "M",
        "address": "456 Teacher Lane",
        "employee_id": "EMP001",
        "joining_date": "2020-01-15",
        "qualification": "M.Sc. Mathematics",
        "specialization": "Mathematics",
        "experience_years": 5,
        "department": "Mathematics",
        "designation": "Senior Teacher",
        "salary": 50000.0,
        "aadhar_number": "123456789012",
        "pan_number": "ABCDE1234F"
    },
    "user_data": {
        "username": "teacher_john",
        "email": "john.doe@school.com",
        "password": "password123",
        "role": "teacher"
    }
}
```

**Teacher Data Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `first_name` | string | Yes | First name |
| `last_name` | string | Yes | Last name |
| `email` | string | Yes | Email address |
| `phone` | string | No | Phone number |
| `date_of_birth` | date | No | Date of birth (YYYY-MM-DD) |
| `gender` | string | No | Gender (M/F/O) |
| `address` | string | No | Full address |
| `employee_id` | string | Yes | Unique employee ID |
| `joining_date` | date | No | Date of joining |
| `qualification` | string | No | Educational qualification |
| `specialization` | string | No | Subject specialization |
| `experience_years` | integer | No | Years of experience (default: 0) |
| `department` | string | No | Department name |
| `designation` | string | No | Job title |
| `salary` | float | No | Monthly salary |
| `aadhar_number` | string | No | 12-digit Aadhar number |
| `pan_number` | string | No | PAN card number |

**Success Response (200):**
```json
{
    "message": "Teacher created successfully",
    "teacher": {
        "id": 1,
        "first_name": "John",
        "last_name": "Doe",
        "email": "john.doe@school.com",
        "phone": "9876543210",
        "date_of_birth": "1985-05-15",
        "gender": "M",
        "address": "456 Teacher Lane",
        "employee_id": "EMP001",
        "joining_date": "2020-01-15",
        "qualification": "M.Sc. Mathematics",
        "specialization": "Mathematics",
        "experience_years": 5,
        "department": "Mathematics",
        "designation": "Senior Teacher",
        "salary": 50000.0,
        "aadhar_number": "123456789012",
        "pan_number": "ABCDE1234F",
        "total_students": 0,
        "average_student_attendance": 0.0,
        "average_student_marks": 0.0,
        "user_id": "550e8400-e29b-41d4-a716-446655440000",
        "institute_id": 1,
        "is_active": true,
        "created_at": "2024-09-15T10:30:00Z",
        "updated_at": "2024-09-15T10:30:00Z"
    },
    "user": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "username": "teacher_john",
        "email": "john.doe@school.com",
        "role": "teacher"
    }
}
```

---

### 4. RBAC - Teacher

> Requires: `teacher` role

#### POST `/api/v1/rbac/teacher/create-student`

Create a student under the authenticated teacher.

**Request Body:**
```json
{
    "student_data": {
        "first_name": "Jane",
        "last_name": "Smith",
        "email": "jane.smith@school.com",
        "phone": "9876543211",
        "date_of_birth": "2010-08-20",
        "gender": "F",
        "address": "789 Student Street",
        "enrollment_number": "ENR001",
        "admission_date": "2024-04-01",
        "current_class": "10th",
        "roll_number": "10A001",
        "parent_name": "Robert Smith",
        "parent_phone": "9876543212",
        "parent_email": "robert.smith@email.com",
        "blood_group": "O+",
        "aadhar_number": "987654321012"
    },
    "user_data": {
        "username": "student_jane",
        "email": "jane.smith@school.com",
        "password": "password123",
        "role": "student"
    }
}
```

**Student Data Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `first_name` | string | Yes | First name |
| `last_name` | string | Yes | Last name |
| `email` | string | Yes | Email address |
| `phone` | string | No | Phone number |
| `date_of_birth` | date | No | Date of birth |
| `gender` | string | No | Gender (M/F/O) |
| `address` | string | No | Full address |
| `enrollment_number` | string | Yes | Unique enrollment number |
| `admission_date` | date | No | Date of admission |
| `current_class` | string | No | Current class (e.g., "10th") |
| `roll_number` | string | No | Roll number |
| `parent_name` | string | No | Parent/Guardian name |
| `parent_phone` | string | No | Parent phone number |
| `parent_email` | string | No | Parent email |
| `blood_group` | string | No | Blood group |
| `aadhar_number` | string | No | 12-digit Aadhar number |
| `class_teacher_id` | integer | No | ID of the class teacher assigned to this student |

**Success Response (200):**
```json
{
    "message": "Student created successfully",
    "student": {
        "id": 1,
        "first_name": "Jane",
        "last_name": "Smith",
        "email": "jane.smith@school.com",
        "enrollment_number": "ENR001",
        "current_class": "10th",
        "roll_number": "10A001",
        "aggregate_attendance": 0.0,
        "aggregate_marks": 0.0,
        "total_subjects": 0,
        "passed_subjects": 0,
        "user_id": "550e8400-e29b-41d4-a716-446655440000",
        "teacher_id": 1,
        "class_teacher_id": 1,
        "institute_id": 1,
        "is_active": true,
        "created_at": "2024-09-15T10:30:00Z",
        "updated_at": "2024-09-15T10:30:00Z"
    },
    "user": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "username": "student_jane",
        "email": "jane.smith@school.com",
        "role": "student"
    }
}
```

---

### 5. Documents

Document management endpoints for uploading and retrieving student documents.

#### POST `/api/v1/documents/upload`

Upload a document (for student or for a student by teacher).

**Request:** `multipart/form-data`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Document name |
| `description` | string | No | Document description |
| `is_public` | boolean | No | Public visibility (default: false for students, true for teachers) |
| `file` | file | Yes | File to upload (image or document) |
| `student_user_id` | UUID | Teachers only | Student's user_id (required for teachers) |

**Example - Student Upload:**
```
POST /api/v1/documents/upload
Content-Type: multipart/form-data

name: Report Card
description: Final exam report card for 2024
is_public: false
file: <binary>
```

**Example - Teacher Upload for Student:**
```
POST /api/v1/documents/upload
Content-Type: multipart/form-data

name: Progress Report
description: Monthly progress report for student
student_user_id: 550e8400-e29b-41d4-a716-446655440000
is_public: true
file: <binary>
```

**Success Response (200):**
```json
{
    "id": 1,
    "name": "Report Card",
    "description": "Final exam report card for 2024",
    "file_url": "https://res.cloudinary.com/xxx/image/upload/v123/documents/abc123.pdf",
    "file_type": "application/pdf",
    "file_size": "256KB",
    "is_public": false,
    "student_id": 1,
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "uploaded_by_user_id": "550e8400-e29b-41d4-a716-446655440000",
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### GET `/api/v1/documents/`

Get all documents visible to the current user.

**Visibility Rules:**
- **Students**: Own documents + public teacher documents (`is_public = true`)
- **Teachers**: Public teacher documents + student documents

**Success Response (200):**
```json
[
    {
        "id": 1,
        "name": "Report Card",
        "description": "Final exam report card",
        "file_url": "https://res.cloudinary.com/xxx/image/upload/documents/abc123.pdf",
        "file_type": "application/pdf",
        "file_size": "256KB",
        "is_public": false,
        "uploaded_by_user_id": "550e8400-e29b-41d4-a716-446655440000",
        "created_at": "2024-09-15T10:30:00Z"
    }
]
```

---

#### GET `/api/v1/documents/{document_id}`

Get a specific document by ID.

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `document_id` | integer | Document ID |

**Access Control:**
- Students can access own documents or public teacher documents
- Teachers can access public teacher documents or student documents

---

#### GET `/api/v1/documents/student/{student_user_id}`

Get all documents for a specific student (higher authority only).

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `student_user_id` | UUID | Student's user ID |

**Access:** Teachers, Institutes, Admins, Super Admins only.

---

### 6. Marks Management

Complete marks management system with automatic grade calculation.

---

#### POST `/api/v1/marks/upload`

Upload single marks entry (Teacher only).

**Request Body:**
```json
{
    "student_id": 1,
    "subject_id": 1,
    "academic_year_id": 1,
    "exam_type_id": 1,
    "marks_obtained": 85.0,
    "max_marks": 100.0,
    "exam_date": "2024-09-15",
    "remarks": "Good performance"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |
| `subject_id` | integer | Yes | Subject ID |
| `academic_year_id` | integer | Yes | Academic Year ID |
| `exam_type_id` | integer | Yes | Exam Type ID |
| `marks_obtained` | float | Yes | Marks obtained |
| `max_marks` | float | Yes | Maximum marks |
| `exam_date` | date | No | Date of exam |
| `remarks` | string | No | Additional remarks |

**Success Response (200):**
```json
{
    "id": 1,
    "student_id": 1,
    "subject_id": 1,
    "academic_year_id": 1,
    "exam_type_id": 1,
    "marks_obtained": 85.0,
    "max_marks": 100.0,
    "percentage": 85.0,
    "grade": "A",
    "is_pass": true,
    "exam_date": "2024-09-15",
    "remarks": "Good performance",
    "teacher_id": 1,
    "institute_id": 1,
    "subject": {
        "id": 1,
        "name": "Mathematics",
        "code": "MATH101",
        "max_marks": 100,
        "is_active": true
    },
    "academic_year": {
        "id": 1,
        "name": "2024-2025",
        "class_name": "10th",
        "start_date": "2024-04-01",
        "end_date": "2025-03-31",
        "is_current": true,
        "is_active": true
    },
    "exam_type": {
        "id": 1,
        "name": "Unit Test 1",
        "code": "UT1",
        "weightage": 0.2,
        "max_marks": 25,
        "is_active": true
    },
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

**Grading System:**
| Percentage | Grade |
|------------|-------|
| 90-100% | A+ |
| 80-89% | A |
| 70-79% | B |
| 60-69% | C |
| 50-59% | D |
| 40-49% | E |
| Below 40% | F (Fail) |

---

#### POST `/api/v1/marks/upload-bulk`

Upload multiple marks entries in bulk (Teacher only).

**Request Body:**
```json
{
    "marks": [
        {
            "student_id": 1,
            "subject_id": 1,
            "academic_year_id": 1,
            "exam_type_id": 1,
            "marks_obtained": 85.0,
            "max_marks": 100.0,
            "exam_date": "2024-09-15",
            "remarks": "Bulk upload test"
        },
        {
            "student_id": 2,
            "subject_id": 1,
            "academic_year_id": 1,
            "exam_type_id": 1,
            "marks_obtained": 90.0,
            "max_marks": 100.0,
            "exam_date": "2024-09-15",
            "remarks": "Bulk upload test"
        }
    ]
}
```

**Success Response (200):**
```json
{
    "message": "Bulk marks uploaded successfully",
    "total": 2,
    "successful": 2,
    "failed": 0,
    "marks": [...]
}
```

---

#### GET `/api/v1/marks/generate-csv-template`

Generate a pre-filled CSV template for marks upload (Teacher only).

**Use Case:**
- Generate a CSV template with all students pre-filled
- Teacher only needs to fill in marks_obtained, exam_date, and remarks
- Reduces errors by pre-filling student IDs and other required fields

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
- Filename format: `marks_template_{subject_name}_{exam_type_name}_{academic_year_name}.csv`

**CSV Template Format:**
The generated CSV includes:
- **Pre-filled columns:** `student_id`, `student_name`, `enrollment_number`, `roll_number`, `subject_id`, `subject_name`, `academic_year_id`, `academic_year_name`, `exam_type_id`, `exam_type_name`, `max_marks`
- **Empty columns (teacher fills):** `marks_obtained`, `exam_date`, `remarks`

**Example CSV Output:**
```csv
student_id,student_name,enrollment_number,roll_number,subject_id,subject_name,academic_year_id,academic_year_name,exam_type_id,exam_type_name,max_marks,marks_obtained,exam_date,remarks
1,John Doe,ENR001,10,1,Mathematics,1,2024-2025,1,Unit Test 1,25,,,
2,Jane Smith,ENR002,11,1,Mathematics,1,2024-2025,1,Unit Test 1,25,,,
3,Bob Johnson,ENR003,12,1,Mathematics,1,2024-2025,1,Unit Test 1,25,,,
```

**Error Responses:**
- **400 Bad Request**: Missing required query parameters
- **403 Forbidden**: Subject, academic year, or exam type does not belong to your institute
- **404 Not Found**: Subject, academic year, exam type not found, or no students found matching criteria

**Note:** After downloading and filling the template, upload it using `POST /api/v1/marks/upload-csv`

---

#### POST `/api/v1/marks/upload-csv`

Upload marks from CSV file (Teacher only).

**Request:** `multipart/form-data`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `file` | file | Yes | CSV file with marks data |

**CSV Format:**

The endpoint supports two CSV formats:

**1. Basic Format (Original):**
```csv
student_id,subject_id,academic_year_id,exam_type_id,marks_obtained,max_marks,exam_date,remarks
1,1,1,1,85,100,2024-09-15,Excellent performance
1,2,1,1,78,100,2024-09-16,Good work
2,1,1,1,72,100,2024-09-15,Needs improvement
```

**2. Extended Format (From generate-csv-template):**
```csv
student_id,student_name,enrollment_number,roll_number,subject_id,subject_name,academic_year_id,academic_year_name,exam_type_id,exam_type_name,max_marks,marks_obtained,exam_date,remarks
1,John Doe,ENR001,10,1,Mathematics,1,2024-2025,1,Unit Test 1,25,85,2024-09-15,Excellent
2,Jane Smith,ENR002,11,1,Mathematics,1,2024-2025,1,Unit Test 1,25,78,2024-09-15,Good work
```

**Note:** The extended format includes additional columns (student_name, enrollment_number, etc.) which are ignored during upload. Only the required fields are processed.

**Required Columns:**
- `student_id` (integer)
- `subject_id` (integer)
- `academic_year_id` (integer)
- `exam_type_id` (integer)
- `marks_obtained` (float)
- `max_marks` (float)

**Optional Columns:**
- `exam_date` (date, YYYY-MM-DD format)
- `remarks` (string)

**Success Response (201):**
Returns array of created marks entries. If some rows fail, successfully processed entries are still returned.

**Error Responses:**
- **400 Bad Request**: Invalid CSV format or missing required columns
- **404 Not Found**: Teacher record not found
- **500 Internal Server Error**: Server error

---

#### PUT `/api/v1/marks/{marks_id}`

Update a marks entry (Teacher only - own entries only).

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `marks_id` | integer | Marks entry ID |

**Request Body:**
```json
{
    "marks_obtained": 90.0,
    "max_marks": 100.0,
    "remarks": "Updated marks - excellent performance"
}
```

---

#### DELETE `/api/v1/marks/{marks_id}`

Delete a marks entry (Teacher only - own entries only).

---

#### GET `/api/v1/marks/student/{student_id}`

Get all marks for a student (Teacher view).

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `student_id` | integer | Student ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year |
| `subject_id` | integer | Filter by subject |
| `exam_type_id` | integer | Filter by exam type |

---

#### GET `/api/v1/marks/my-marks`

Get own marks (Student only).

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year |
| `subject_id` | integer | Filter by subject |
| `exam_type_id` | integer | Filter by exam type |

---

#### GET `/api/v1/marks/my-marks/by-subject`

Get own marks grouped by subject (Student only).

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year (defaults to current) |

**Success Response (200):**
```json
[
    {
        "subject": {
            "id": 1,
            "name": "Mathematics",
            "code": "MATH101",
            "max_marks": 100,
            "is_active": true
        },
        "marks": [...],
        "subject_total": 255.0,
        "subject_max": 300.0,
        "subject_percentage": 85.0
    }
]
```

---

#### GET `/api/v1/marks/my-marks/academic-report`

Get complete academic report (Student only).

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Academic year ID (defaults to current) |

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
        "class_name": "10th",
        "start_date": "2024-04-01",
        "end_date": "2025-03-31",
        "is_current": true,
        "is_active": true
    },
    "subjects": [
        {
            "subject": {
                "id": 1,
                "name": "Mathematics",
                "code": "MATH101",
                "max_marks": 100,
                "is_active": true
            },
            "marks_by_exam": [...],
            "total_marks": 255.0,
            "max_marks": 300.0,
            "percentage": 85.0,
            "grade": "A"
        }
    ],
    "aggregate": {
        "total_marks_obtained": 765.0,
        "total_max_marks": 900.0,
        "aggregate_percentage": 85.0,
        "overall_grade": "A",
        "total_subjects": 3,
        "passed_subjects": 3,
        "pass_percentage": 100.0
    }
}
```

---

#### GET `/api/v1/marks/my-marks/class/{class_name}`

Get own marks for a specific class (Student only).

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `class_name` | string | Class name (e.g., "10th", "12th") |

---

### 7. Attendance Management

Complete date-wise attendance tracking system with automatic aggregate calculation.

#### POST `/api/v1/attendance/mark`

Mark single attendance record (Teacher only).

**Request Body:**
```json
{
    "student_id": 1,
    "attendance_date": "2024-09-15",
    "status": "Present",
    "subject_id": 1,
    "academic_year_id": 1,
    "remarks": "On time"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |
| `attendance_date` | date | Yes | Date of attendance (YYYY-MM-DD) |
| `status` | string | Yes | Status: "Present", "Absent", "Late", "Excused" |
| `subject_id` | integer | No | Subject ID (optional for subject-wise attendance) |
| `academic_year_id` | integer | Yes | Academic Year ID |
| `remarks` | string | No | Teacher remarks |

**Success Response (201):**
```json
{
    "id": 1,
    "student_id": 1,
    "attendance_date": "2024-09-15",
    "status": "Present",
    "is_present": true,
    "subject_id": 1,
    "academic_year_id": 1,
    "remarks": "On time",
    "teacher_id": 1,
    "institute_id": 1,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### POST `/api/v1/attendance/mark-bulk`

Mark attendance for multiple students in bulk (Teacher only).

**Request Body:**
```json
{
    "attendance": [
        {
            "student_id": 1,
            "attendance_date": "2024-09-15",
            "status": "Present",
            "subject_id": 1,
            "academic_year_id": 1
        },
        {
            "student_id": 2,
            "attendance_date": "2024-09-15",
            "status": "Absent",
            "subject_id": 1,
            "academic_year_id": 1,
            "remarks": "Sick leave"
        }
    ]
}
```

---

#### POST `/api/v1/attendance/mark-class`

Mark attendance for entire class on a date (Teacher only).

**Request Body:**
```json
{
    "attendance_date": "2024-09-15",
    "academic_year_id": 1,
    "subject_id": 1,
    "students": [
        {
            "student_id": 1,
            "status": "Present"
        },
        {
            "student_id": 2,
            "status": "Absent",
            "remarks": "Sick leave"
        }
    ],
    "remarks": "Class attendance for Mathematics"
}
```

---

#### GET `/api/v1/attendance/generate-csv-template`

Generate a pre-filled CSV template for attendance upload (Teacher only).

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `academic_year_id` | integer | Yes | Academic Year ID |
| `subject_id` | integer | No | Subject ID (for subject-wise attendance) |
| `class_name` | string | No | Filter students by class |
| `attendance_date` | date | No | Pre-fill attendance date |

**Example:**
```
GET /api/v1/attendance/generate-csv-template?academic_year_id=1&subject_id=1&class_name=10th&attendance_date=2024-09-15
```

**CSV Format:**
- **Pre-filled columns:** `student_id`, `student_name`, `enrollment_number`, `roll_number`, `subject_id`, `academic_year_id`, `attendance_date`
- **Empty columns (teacher fills):** `status`, `remarks`

**Note:** After downloading and filling the template, upload it using `POST /api/v1/attendance/upload-csv`

---

#### POST `/api/v1/attendance/upload-csv`

Upload attendance from CSV file (Teacher only).

**Request:**
- Content-Type: `multipart/form-data`
- Body: CSV file

**CSV Format:**
```
student_id,attendance_date,status,subject_id,academic_year_id,remarks
1,2024-09-15,Present,1,1,On time
2,2024-09-15,Absent,1,1,Sick leave
```

**Required Columns:**
- `student_id` (integer)
- `attendance_date` (date: YYYY-MM-DD)
- `status` (string: Present/Absent/Late/Excused)
- `academic_year_id` (integer)

**Optional Columns:**
- `subject_id` (integer)
- `remarks` (string)

Returns array of created attendance records. If some rows fail, successfully processed entries are still returned.

---

#### PUT `/api/v1/attendance/{attendance_id}`

Update an attendance record (Teacher only - own entries only).

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `attendance_id` | integer | Yes | Attendance entry ID |

**Request Body:**
```json
{
    "status": "Late",
    "remarks": "Updated - student arrived late"
}
```

All fields are optional - only include fields you want to update.

---

#### DELETE `/api/v1/attendance/{attendance_id}`

Delete an attendance record (Teacher only - own entries only).

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `attendance_id` | integer | Yes | Attendance entry ID |

---

#### GET `/api/v1/attendance/student/{student_id}`

Get all attendance for a student (Teacher view).

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year (optional) |
| `subject_id` | integer | Filter by subject (optional) |
| `start_date` | date | Filter from date (optional) |
| `end_date` | date | Filter to date (optional) |

---

#### GET `/api/v1/attendance/class/{class_name}`

Get attendance for entire class (Teacher view).

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `class_name` | string | Yes | Class name (e.g., "10th") |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `attendance_date` | date | Filter by specific date (optional) |
| `start_date` | date | Filter from date (optional) |
| `end_date` | date | Filter to date (optional) |
| `subject_id` | integer | Filter by subject (optional) |

---

#### GET `/api/v1/attendance/date/{attendance_date}`

Get attendance for a specific date (Teacher view).

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `attendance_date` | date | Yes | Date (YYYY-MM-DD) |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `subject_id` | integer | Filter by subject (optional) |
| `academic_year_id` | integer | Filter by academic year (optional) |

---

#### GET `/api/v1/attendance/statistics/student/{student_id}`

Get attendance statistics for a student (Teacher view).

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year (optional) |
| `subject_id` | integer | Filter by subject (optional) |
| `start_date` | date | Filter from date (optional) |
| `end_date` | date | Filter to date (optional) |

**Success Response (200):**
```json
{
    "total_days": 100,
    "present_days": 85,
    "absent_days": 10,
    "late_days": 3,
    "excused_days": 2,
    "attendance_percentage": 90.0,
    "consecutive_absent_days": 0,
    "last_attendance_date": "2024-09-15",
    "first_attendance_date": "2024-04-01",
    "best_month": "2024-05",
    "worst_month": "2024-08"
}
```

---

### Student Endpoints

#### GET `/api/v1/attendance/my-attendance`

Get own attendance records (Student only).

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year (optional) |
| `subject_id` | integer | Filter by subject (optional) |
| `start_date` | date | Filter from date (optional) |
| `end_date` | date | Filter to date (optional) |

---

#### GET `/api/v1/attendance/my-attendance/statistics`

Get own attendance statistics (Student only).

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year (optional) |
| `subject_id` | integer | Filter by subject (optional) |
| `start_date` | date | Filter from date (optional) |
| `end_date` | date | Filter to date (optional) |

**Success Response (200):**
```json
{
    "total_days": 100,
    "present_days": 85,
    "absent_days": 10,
    "late_days": 3,
    "excused_days": 2,
    "attendance_percentage": 90.0,
    "consecutive_absent_days": 0,
    "last_attendance_date": "2024-09-15",
    "first_attendance_date": "2024-04-01",
    "best_month": "2024-05",
    "worst_month": "2024-08"
}
```

---

#### GET `/api/v1/attendance/my-attendance/report`

Get complete attendance report (Student only).

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Academic year ID (optional, defaults to current) |
| `start_date` | date | Filter from date (optional) |
| `end_date` | date | Filter to date (optional) |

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
        "class_name": "10th",
        "start_date": "2024-04-01",
        "end_date": "2025-03-31",
        "is_current": true,
        "is_active": true
    },
    "date_range": {
        "start_date": "2024-04-01",
        "end_date": "2024-09-15"
    },
    "overall_statistics": {
        "total_days": 100,
        "present_days": 85,
        "absent_days": 10,
        "late_days": 3,
        "excused_days": 2,
        "attendance_percentage": 90.0,
        "consecutive_absent_days": 0
    },
    "daily_attendance": [...],
    "subject_wise_breakdown": [
        {
            "subject": {
                "id": 1,
                "name": "Mathematics",
                "code": "MATH101",
                "max_marks": 100,
                "is_active": true
            },
            "total_days": 50,
            "present_days": 45,
            "absent_days": 3,
            "late_days": 1,
            "excused_days": 1,
            "attendance_percentage": 94.0
        }
    ]
}
```

---

### Attendance Analytics Endpoints

Comprehensive attendance analytics endpoints that return detailed data suitable for graphs, charts, and visualizations in the frontend.

#### GET `/api/v1/attendance/analytics/student/{student_id}`

Get comprehensive attendance analytics for a specific student.

**Access Control:**
- **Students**: Can only view their own analytics
- **Teachers**: Can view analytics for students in their institute
- **Institutes**: Can view analytics for students in their institute
- **Admins/Super Admins**: Can view analytics for any student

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
    "date_range": {
        "start_date": "2024-11-01",
        "end_date": "2024-12-04"
    },
    "overall_statistics": {
        "total_days": 31,
        "present_days": 27,
        "absent_days": 4,
        "late_days": 0,
        "excused_days": 0,
        "attendance_percentage": 87.1,
        "consecutive_absent_days": 0,
        "last_attendance_date": "2024-12-04",
        "first_attendance_date": "2024-11-04",
        "best_month": "2024-11",
        "worst_month": "2024-12"
    },
    "subject_wise_analytics": [
        {
            "subject": {
                "id": 1,
                "name": "Mathematics",
                "code": "MATH101",
                "max_marks": 100,
                "is_active": true
            },
            "total_days": 11,
            "present_days": 9,
            "absent_days": 2,
            "late_days": 0,
            "excused_days": 0,
            "attendance_percentage": 81.82,
            "trend": "improving"
        }
    ],
    "monthly_breakdown": [
        {
            "month": "2024-11",
            "total_days": 20,
            "present_days": 18,
            "absent_days": 2,
            "late_days": 0,
            "excused_days": 0,
            "attendance_percentage": 90.0
        },
        {
            "month": "2024-12",
            "total_days": 11,
            "present_days": 9,
            "absent_days": 2,
            "late_days": 0,
            "excused_days": 0,
            "attendance_percentage": 81.82
        }
    ],
    "weekly_breakdown": [
        {
            "week_start": "2024-11-04",
            "week_end": "2024-11-10",
            "week_number": 45,
            "total_days": 5,
            "present_days": 5,
            "absent_days": 0,
            "late_days": 0,
            "excused_days": 0,
            "attendance_percentage": 100.0
        }
    ],
    "day_of_week_breakdown": [
        {
            "day_name": "Monday",
            "day_number": 0,
            "total_days": 5,
            "present_days": 4,
            "absent_days": 1,
            "late_days": 0,
            "excused_days": 0,
            "attendance_percentage": 80.0
        }
    ],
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
        "present_days": 27,
        "absent_days": 4,
        "best_month": "2024-11",
        "worst_month": "2024-12",
        "current_streak": "3 days present",
        "is_at_risk": false
    }
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `overall_statistics` | object | Overall attendance statistics |
| `subject_wise_analytics` | array | Subject-wise breakdown with trends |
| `monthly_breakdown` | array | Monthly attendance data |
| `weekly_breakdown` | array | Weekly attendance patterns |
| `day_of_week_breakdown` | array | Day-of-week attendance patterns |
| `attendance_trend` | array | Daily trend data (for line charts) |
| `longest_present_streak` | integer | Longest consecutive present days |
| `longest_absent_streak` | integer | Longest consecutive absent days |
| `current_streak_type` | string | Current streak type ("present" or "absent") |
| `current_streak_days` | integer | Current streak length |
| `is_at_risk` | boolean | Whether attendance is below 75% |
| `risk_score` | float | Risk score (0-100, higher = more risk) |
| `improvement_needed` | boolean | Whether improvement is needed (< 80%) |
| `summary` | object | Key metrics for quick display |

---

#### GET `/api/v1/attendance/my-analytics`

Get comprehensive attendance analytics for the current student (own analytics).

**Access Control:** Student role only

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year (optional) |
| `start_date` | date | Filter from date (optional, YYYY-MM-DD) |
| `end_date` | date | Filter to date (optional, YYYY-MM-DD) |

**Success Response (200):**
Same response format as `GET /api/v1/attendance/analytics/student/{student_id}`

---

#### GET `/api/v1/attendance/teacher/analytics`

Get aggregated attendance analytics for ALL students under the current teacher.

**Access Control:** Teacher role only

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year (optional) |
| `start_date` | date | Filter from date (optional, YYYY-MM-DD) |
| `end_date` | date | Filter to date (optional, YYYY-MM-DD) |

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
    "date_range": {
        "start_date": "2024-11-01",
        "end_date": "2024-12-04"
    },
    "overall_statistics": {
        "total_days": 775,
        "present_days": 698,
        "absent_days": 62,
        "late_days": 10,
        "excused_days": 5,
        "attendance_percentage": 90.06,
        "consecutive_absent_days": 0,
        "last_attendance_date": "2024-12-04",
        "first_attendance_date": "2024-11-04"
    },
    "subject_wise_aggregated": [
        {
            "subject": {
                "id": 1,
                "name": "Mathematics",
                "code": "MATH101",
                "max_marks": 100,
                "is_active": true
            },
            "total_days": 275,
            "present_days": 250,
            "absent_days": 20,
            "late_days": 3,
            "excused_days": 2,
            "attendance_percentage": 90.91,
            "trend": "stable"
        }
    ],
    "monthly_aggregated": [
        {
            "month": "2024-11",
            "total_days": 500,
            "present_days": 460,
            "absent_days": 35,
            "late_days": 3,
            "excused_days": 2,
            "attendance_percentage": 92.0
        }
    ],
    "weekly_aggregated": [
        {
            "week_start": "2024-11-04",
            "week_end": "2024-11-10",
            "week_number": 45,
            "total_days": 125,
            "present_days": 115,
            "absent_days": 8,
            "late_days": 1,
            "excused_days": 1,
            "attendance_percentage": 92.0
        }
    ],
    "day_of_week_aggregated": [
        {
            "day_name": "Monday",
            "day_number": 0,
            "total_days": 125,
            "present_days": 112,
            "absent_days": 10,
            "late_days": 2,
            "excused_days": 1,
            "attendance_percentage": 89.6
        }
    ],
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
        "total_attendance_records": 775,
        "date_range": {
            "start": "2024-11-04",
            "end": "2024-12-04"
        }
    }
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `overall_statistics` | object | Aggregated statistics (all students combined) |
| `subject_wise_aggregated` | array | Subject-wise aggregated analytics |
| `monthly_aggregated` | array | Monthly aggregated trends |
| `weekly_aggregated` | array | Weekly aggregated patterns |
| `day_of_week_aggregated` | array | Day-of-week aggregated patterns |
| `attendance_trend` | array | Daily aggregated trend (for line charts) |
| `attendance_distribution` | object | Distribution by percentage ranges |
| `at_risk_students_count` | integer | Number of students with attendance < 75% |
| `excellent_students_count` | integer | Number of students with attendance >= 90% |
| `class_wise_breakdown` | array | Class-wise breakdown with average attendance |
| `summary` | object | Key aggregated metrics for quick display |

**Note:** This endpoint returns COMBINED/AGGREGATED data for all students, not individual student data. Suitable for dashboard visualizations showing overall class performance.

---

### 8. Subjects

Subject management endpoints (Institute/Admin only).

#### POST `/api/v1/subjects/`

Create a new subject.

**Request Body:**
```json
{
    "name": "Mathematics",
    "code": "MATH101",
    "description": "Basic Mathematics",
    "max_marks": 100
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `name` | string | Yes | - | Subject name |
| `code` | string | No | - | Subject code |
| `description` | string | No | - | Subject description |
| `max_marks` | integer | No | 100 | Maximum marks |

**Success Response (200):**
```json
{
    "id": 1,
    "name": "Mathematics",
    "code": "MATH101",
    "description": "Basic Mathematics",
    "max_marks": 100,
    "institute_id": 1,
    "is_active": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### GET `/api/v1/subjects/`

Get all subjects for an institute.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `institute_id` | integer | Institute ID (auto-detected for Institute/Teacher) |

---

#### GET `/api/v1/subjects/{subject_id}`

Get subject by ID.

---

#### PUT `/api/v1/subjects/{subject_id}`

Update a subject (Institute only).

**Request Body:**
```json
{
    "name": "Advanced Mathematics",
    "max_marks": 100,
    "is_active": true
}
```

---

#### DELETE `/api/v1/subjects/{subject_id}`

Delete a subject (soft delete - sets `is_active` to false).

---

### 9. Academic Years

Academic year management endpoints (Institute only).

#### POST `/api/v1/academic-years/`

Create a new academic year.

**Request Body:**
```json
{
    "name": "2024-2025",
    "class_name": "10th",
    "start_date": "2024-04-01",
    "end_date": "2025-03-31",
    "is_current": true
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `name` | string | Yes | - | Academic year name (e.g., "2024-2025") |
| `class_name` | string | Yes | - | Class name (e.g., "10th") |
| `start_date` | date | Yes | - | Start date |
| `end_date` | date | Yes | - | End date |
| `is_current` | boolean | No | false | Mark as current academic year |

> **Note:** Setting `is_current=true` will automatically unset other academic years as current.

**Success Response (200):**
```json
{
    "id": 1,
    "name": "2024-2025",
    "class_name": "10th",
    "start_date": "2024-04-01",
    "end_date": "2025-03-31",
    "institute_id": 1,
    "is_current": true,
    "is_active": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### GET `/api/v1/academic-years/`

Get all academic years for an institute.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `institute_id` | integer | Institute ID (auto-detected) |

---

#### GET `/api/v1/academic-years/current`

Get current academic year for an institute.

---

#### PUT `/api/v1/academic-years/{academic_year_id}`

Update an academic year.

---

#### PUT `/api/v1/academic-years/{academic_year_id}/set-current`

Set an academic year as current (unsets others).

---

### 10. Exam Types

Exam type management endpoints (Institute only).

#### POST `/api/v1/exam-types/`

Create a new exam type.

**Request Body:**
```json
{
    "name": "Unit Test 1",
    "code": "UT1",
    "weightage": 0.2,
    "max_marks": 25
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `name` | string | Yes | - | Exam type name |
| `code` | string | No | - | Exam type code |
| `weightage` | float | No | 1.0 | Weightage for grade calculation |
| `max_marks` | integer | No | - | Default maximum marks |

**Success Response (200):**
```json
{
    "id": 1,
    "name": "Unit Test 1",
    "code": "UT1",
    "weightage": 0.2,
    "max_marks": 25,
    "institute_id": 1,
    "is_active": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### GET `/api/v1/exam-types/`

Get all exam types for an institute.

---

#### GET `/api/v1/exam-types/{exam_type_id}`

Get exam type by ID.

---

#### PUT `/api/v1/exam-types/{exam_type_id}`

Update an exam type.

---

#### DELETE `/api/v1/exam-types/{exam_type_id}`

Delete an exam type (soft delete).

---

### 11. Students List

Student listing endpoints with advanced filtering.

#### GET `/api/v1/students/`

Get list of students with filters (Teacher/Institute/Admin only).

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `institute_id` | integer | Filter by institute ID |
| `teacher_id` | integer | Filter by teacher ID |
| `current_class` | string | Filter by class (e.g., "10th") |
| `is_active` | boolean | Filter by active status |
| `search` | string | Search in name, email, enrollment_number |
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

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

---

#### GET `/api/v1/students/{student_id}`

Get student by ID (Teacher/Institute/Admin or own student).

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Access Control:**
- **Students**: Can only see their own record
- **Teachers**: Can see students from their institute
- **Institutes**: Can see students from their institute
- **Admins**: Can see all students

**Success Response (200):**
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
    "aggregate_attendance": 92.5,
    "aggregate_marks": 85.0,
    "is_active": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### GET `/api/v1/students/by-class-teacher/{teacher_id}`

Get all students under a specific class teacher.

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `teacher_id` | integer | Yes | Class teacher ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Access Control:**
- **Teachers**: Can only see students from their institute
- **Institutes**: Can see students from their institute
- **Admins**: Can see all students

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

---

### 12. Teachers

Teacher management endpoints for viewing teachers in an institute.

#### GET `/api/v1/teachers/institute`

Get all teachers in the same institute as the current teacher (including themselves).

> Requires: `teacher` role

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `is_active` | boolean | Filter by active status (optional) |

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

---

#### GET `/api/v1/teachers/institute/{institute_id}`

Get all teachers in a specific institute (Institute/Admin only).

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `institute_id` | integer | Yes | Institute ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `is_active` | boolean | Filter by active status (optional) |

**Access Control:**
- **Teachers**: Can see teachers from their own institute
- **Institutes**: Can see teachers from their own institute
- **Admins**: Can see teachers from any institute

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

---

### 13. Student Skills

CRUD operations for managing student technical skills with proficiency levels.

#### GET `/api/v1/student-skills/`

Get all skills for a student.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | No* | Student ID (required for teachers/institutes/admins, optional for students) |

**Access Control:**
- **Students**: Can only see their own skills (student_id is ignored)
- **Teachers**: Can see skills of students from their institute (student_id required)
- **Institutes**: Can see skills of students from their institute (student_id required)
- **Admins**: Can see skills of any student (student_id required)

**Success Response (200):**
```json
[
    {
        "id": 1,
        "name": "Python",
        "sub_category": "Programming",
        "proficiency": 90.0,
        "student_id": 1,
        "created_at": "2024-09-15T10:30:00Z",
        "updated_at": "2024-09-15T10:30:00Z"
    },
    {
        "id": 2,
        "name": "React",
        "sub_category": "Web Development",
        "proficiency": 88.0,
        "student_id": 1,
        "created_at": "2024-09-15T10:30:00Z",
        "updated_at": "2024-09-15T10:30:00Z"
    }
]
```

---

#### GET `/api/v1/student-skills/{skill_id}`

Get a specific skill by ID.

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `skill_id` | integer | Skill ID |

**Access Control:**
- Students can only access their own skills
- Teachers/Institutes can access skills of students from their institute
- Admins can access any skill

**Success Response (200):**
```json
{
    "id": 1,
    "name": "Python",
    "sub_category": "Programming",
    "proficiency": 90.0,
    "student_id": 1,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### POST `/api/v1/student-skills/`

Create a new skill for a student.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | No* | Student ID (required for teachers/institutes/admins, optional for students) |

**Request Body:**
```json
{
    "name": "Python",
    "sub_category": "Programming",
    "proficiency": 90.0
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Skill name (1-100 characters) |
| `sub_category` | string | Yes | Sub-category (e.g., "Programming", "Web Development", "AI/ML") (1-100 characters) |
| `proficiency` | float | Yes | Proficiency percentage (0-100) |

**Access Control:**
- **Students**: Can only create skills for themselves (student_id is ignored)
- **Teachers**: Can create skills for students from their institute (student_id required)
- **Institutes**: Can create skills for students from their institute (student_id required)
- **Admins**: Can create skills for any student (student_id required)

**Success Response (201):**
```json
{
    "id": 1,
    "name": "Python",
    "sub_category": "Programming",
    "proficiency": 90.0,
    "student_id": 1,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### PUT `/api/v1/student-skills/{skill_id}`

Update a skill.

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `skill_id` | integer | Skill ID |

**Request Body:**
```json
{
    "name": "Python 3",
    "sub_category": "Programming",
    "proficiency": 95.0
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | No | Skill name (1-100 characters) |
| `sub_category` | string | No | Sub-category (1-100 characters) |
| `proficiency` | float | No | Proficiency percentage (0-100) |

**Access Control:**
- Students can only update their own skills
- Teachers/Institutes can update skills of students from their institute
- Admins can update any skill

**Success Response (200):**
```json
{
    "id": 1,
    "name": "Python 3",
    "sub_category": "Programming",
    "proficiency": 95.0,
    "student_id": 1,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T11:00:00Z"
}
```

---

#### DELETE `/api/v1/student-skills/{skill_id}`

Delete a skill.

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `skill_id` | integer | Skill ID |

**Access Control:**
- Students can only delete their own skills
- Teachers/Institutes can delete skills of students from their institute
- Admins can delete any skill

**Success Response (204):**
No content

---

### 14. Student Certifications

CRUD operations for managing student certifications and credentials.

#### GET `/api/v1/student-certifications/`

Get all certifications for a student.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | No* | Student ID (required for teachers/institutes/admins, optional for students) |

**Access Control:**
- **Students**: Can only see their own certifications (student_id is ignored)
- **Teachers**: Can see certifications of students from their institute (student_id required)
- **Institutes**: Can see certifications of students from their institute (student_id required)
- **Admins**: Can see certifications of any student (student_id required)

**Success Response (200):**
```json
[
    {
        "id": 1,
        "title": "AWS Certified Solutions Architect",
        "issuing_organization": "Amazon Web Services",
        "issue_date": "2024-01-15",
        "verification_status": true,
        "certificate_url": "https://example.com/certificate.pdf",
        "credential_id": "AWS-CSA-12345",
        "student_id": 1,
        "created_at": "2024-09-15T10:30:00Z",
        "updated_at": "2024-09-15T10:30:00Z"
    },
    {
        "id": 2,
        "title": "Machine Learning Specialization",
        "issuing_organization": "Stanford Online",
        "issue_date": "2023-11-20",
        "verification_status": true,
        "certificate_url": null,
        "credential_id": null,
        "student_id": 1,
        "created_at": "2024-09-15T10:30:00Z",
        "updated_at": "2024-09-15T10:30:00Z"
    }
]
```

---

#### GET `/api/v1/student-certifications/{certification_id}`

Get a specific certification by ID.

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `certification_id` | integer | Certification ID |

**Access Control:**
- Students can only access their own certifications
- Teachers/Institutes can access certifications of students from their institute
- Admins can access any certification

**Success Response (200):**
```json
{
    "id": 1,
    "title": "AWS Certified Solutions Architect",
    "issuing_organization": "Amazon Web Services",
    "issue_date": "2024-01-15",
    "verification_status": true,
    "certificate_url": "https://example.com/certificate.pdf",
    "credential_id": "AWS-CSA-12345",
    "student_id": 1,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### POST `/api/v1/student-certifications/`

Create a new certification for a student.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | No* | Student ID (required for teachers/institutes/admins, optional for students) |

**Request Body:**
```json
{
    "title": "AWS Certified Solutions Architect",
    "issuing_organization": "Amazon Web Services",
    "issue_date": "2024-01-15",
    "verification_status": true,
    "certificate_url": "https://example.com/certificate.pdf",
    "credential_id": "AWS-CSA-12345"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Certification title (1-200 characters) |
| `issuing_organization` | string | Yes | Organization that issued the certification (1-200 characters) |
| `issue_date` | date | Yes | Date when certification was issued (YYYY-MM-DD) |
| `verification_status` | boolean | No | Whether the certification is verified (default: false) |
| `certificate_url` | string | No | URL to the certificate document (max 500 characters) |
| `credential_id` | string | No | Credential ID or certificate number (max 100 characters) |

**Access Control:**
- **Students**: Can only create certifications for themselves (student_id is ignored)
- **Teachers**: Can create certifications for students from their institute (student_id required)
- **Institutes**: Can create certifications for students from their institute (student_id required)
- **Admins**: Can create certifications for any student (student_id required)

**Success Response (201):**
```json
{
    "id": 1,
    "title": "AWS Certified Solutions Architect",
    "issuing_organization": "Amazon Web Services",
    "issue_date": "2024-01-15",
    "verification_status": true,
    "certificate_url": "https://example.com/certificate.pdf",
    "credential_id": "AWS-CSA-12345",
    "student_id": 1,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### PUT `/api/v1/student-certifications/{certification_id}`

Update a certification.

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `certification_id` | integer | Certification ID |

**Request Body:**
```json
{
    "title": "AWS Certified Solutions Architect - Associate",
    "verification_status": true,
    "certificate_url": "https://example.com/updated-certificate.pdf"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | No | Certification title (1-200 characters) |
| `issuing_organization` | string | No | Organization that issued the certification (1-200 characters) |
| `issue_date` | date | No | Date when certification was issued (YYYY-MM-DD) |
| `verification_status` | boolean | No | Whether the certification is verified |
| `certificate_url` | string | No | URL to the certificate document (max 500 characters) |
| `credential_id` | string | No | Credential ID or certificate number (max 100 characters) |

**Access Control:**
- Students can only update their own certifications
- Teachers/Institutes can update certifications of students from their institute
- Admins can update any certification

**Success Response (200):**
```json
{
    "id": 1,
    "title": "AWS Certified Solutions Architect - Associate",
    "issuing_organization": "Amazon Web Services",
    "issue_date": "2024-01-15",
    "verification_status": true,
    "certificate_url": "https://example.com/updated-certificate.pdf",
    "credential_id": "AWS-CSA-12345",
    "student_id": 1,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T11:00:00Z"
}
```

---

#### DELETE `/api/v1/student-certifications/{certification_id}`

Delete a certification.

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `certification_id` | integer | Certification ID |

**Access Control:**
- Students can only delete their own certifications
- Teachers/Institutes can delete certifications of students from their institute
- Admins can delete any certification

**Success Response (204):**
No content

---

### 15. Beneficiary Schemes

Scheme management for state and national level beneficiary programs.

---

#### Admin Endpoints (State-Level)

> Requires: `admin` role

##### POST `/api/v1/schemes/state`

Create a state-level beneficiary scheme.

**Request Body:**
```json
{
    "title": "Maharashtra State Scholarship Scheme",
    "description": "Financial assistance for meritorious students from Maharashtra state",
    "short_description": "State scholarship for students with 80%+ marks",
    "state": "Maharashtra",
    "district": null,
    "eligibility_criteria": "Student must be from Maharashtra, have minimum 80% aggregate marks, and family income below 5 lakhs per annum",
    "benefits": "Rs. 10,000 per year for undergraduate students",
    "application_process": "1. Fill online application form\n2. Upload required documents\n3. Submit before deadline",
    "required_documents": "Aadhar card, Income certificate, Marksheet, Bank account details",
    "contact_information": "Email: scholarship@maharashtra.gov.in, Phone: 1800-123-4567",
    "official_website": "https://scholarship.maharashtra.gov.in",
    "start_date": "2024-04-01",
    "end_date": "2024-06-30",
    "category": "Scholarship",
    "scheme_code": "MH-SCH-2024",
    "is_featured": true
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Scheme title |
| `description` | string | Yes | Full description |
| `short_description` | string | No | Brief description |
| `state` | string | Yes | State name (admin's assigned state) |
| `district` | string | No | District name (for district-specific schemes) |
| `eligibility_criteria` | string | No | Eligibility requirements |
| `benefits` | string | No | Benefits provided |
| `application_process` | string | No | How to apply |
| `required_documents` | string | No | Documents needed |
| `contact_information` | string | No | Contact details |
| `official_website` | string | No | Official website URL |
| `start_date` | date | No | Application start date |
| `end_date` | date | No | Application end date |
| `category` | string | No | Scheme category |
| `scheme_code` | string | No | Unique scheme code |
| `is_featured` | boolean | No | Featured status |

---

##### PUT `/api/v1/schemes/state/{scheme_id}`

Update a state-level scheme.

---

##### DELETE `/api/v1/schemes/state/{scheme_id}`

Delete a state-level scheme.

---

##### GET `/api/v1/schemes/state/my-schemes`

Get all state-level schemes created by the current admin.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `is_active` | boolean | Filter by active status |
| `is_featured` | boolean | Filter by featured status |
| `category` | string | Filter by category |
| `search` | string | Search in title/description |
| `skip` | integer | Pagination offset |
| `limit` | integer | Pagination limit |

---

#### Super Admin Endpoints (National-Level)

> Requires: `super_admin` role

##### POST `/api/v1/schemes/national`

Create a national-level beneficiary scheme.

**Request Body:**
```json
{
    "title": "National Merit Scholarship Scheme",
    "description": "Central government scholarship for meritorious students across India",
    "short_description": "National scholarship for top 1% students nationwide",
    "state": null,
    "district": null,
    "eligibility_criteria": "Student must be Indian citizen, have minimum 90% aggregate marks in 12th standard",
    "benefits": "Rs. 50,000 per year for undergraduate students, renewable for 4 years",
    "application_process": "1. Register on national scholarship portal\n2. Fill application form\n3. Upload documents\n4. Submit before deadline",
    "required_documents": "Aadhar card, Income certificate, 12th marksheet, Bank account details",
    "contact_information": "Email: scholarship@education.gov.in, Phone: 1800-123-4567",
    "official_website": "https://scholarships.gov.in",
    "start_date": "2024-04-01",
    "end_date": "2024-07-31",
    "category": "Scholarship",
    "scheme_code": "NAT-SCH-2024",
    "is_featured": true
}
```

> **Note:** `state` field must be `null` for national schemes.

---

##### PUT `/api/v1/schemes/national/{scheme_id}`

Update a national-level scheme.

---

##### DELETE `/api/v1/schemes/national/{scheme_id}`

Delete a national-level scheme.

---

##### GET `/api/v1/schemes/national/all`

Get all national-level schemes.

---

#### Student & Teacher Endpoints (View Only)

##### GET `/api/v1/schemes/`

Get all beneficiary schemes with filters.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `level` | string | Filter by level: "state" or "national" |
| `state` | string | Filter by state name |
| `category` | string | Filter by category |
| `is_active` | boolean | Filter by active status |
| `is_featured` | boolean | Filter by featured status |
| `search` | string | Search in title/description |
| `skip` | integer | Pagination offset |
| `limit` | integer | Pagination limit |

---

##### GET `/api/v1/schemes/{scheme_id}`

Get detailed information about a specific scheme.

---

##### GET `/api/v1/schemes/state/{state_name}`

Get all state-level schemes for a specific state.

---

##### GET `/api/v1/schemes/national`

Get all national-level schemes.

---

##### GET `/api/v1/schemes/my-state`

Get schemes relevant to the user's state (auto-detected from institute) + all national schemes.

---

### 16. Opportunities

#### GET `/api/v1/opportunities`

Get personalized opportunities based on student level (school or college).

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `type` | string | Yes | Type of opportunities: `"school"` or `"college"` |

**Authentication:** Required (JWT Bearer token)

**Description:**

This endpoint returns personalized opportunities based on the student's level:
- **school**: Returns top colleges, certificates, and challenges (5 random items from each category)
- **college**: Returns jobs, internships, challenges, certificates, and courses (5 random items from each category)

Each category contains 50 items in the database, and the endpoint randomly selects 5 items from each category to provide variety on each request.

---

##### GET `/api/v1/opportunities?type=school`

Get opportunities for school students.

**Success Response (200):**

```json
{
  "top_colleges": [
    {
      "id": 1,
      "name": "Indian Institute of Technology Delhi",
      "location": "New Delhi",
      "ranking": 1,
      "courses": ["Computer Science", "Mechanical Engineering", "Electrical Engineering", "Civil Engineering"],
      "website": "https://www.iitd.ac.in",
      "description": "Premier engineering institute in India",
      "admission_process": "JEE Advanced",
      "eligibility": "Top 2.5 lakh rankers in JEE Main",
      "fees": "Rs. 2.5 lakhs per year",
      "established_year": 1961
    }
    // ... 4 more colleges
  ],
  "certificates": [
    {
      "id": 1,
      "name": "AWS Certified Solutions Architect",
      "provider": "Amazon Web Services",
      "duration": "3 months",
      "level": "Associate",
      "cost": "$150",
      "description": "Cloud architecture certification",
      "website": "https://aws.amazon.com/certification",
      "skills_covered": ["Cloud Computing", "AWS Services", "Architecture"],
      "exam_format": "Multiple Choice",
      "validity": "3 years"
    }
    // ... 4 more certificates
  ],
  "challenges": [
    {
      "id": 1,
      "name": "International Collegiate Programming Contest (ICPC)",
      "organizer": "ICPC Foundation",
      "type": "ICPC",
      "start_date": "2025-01-15",
      "end_date": "2025-01-17",
      "location": "Moscow, Russia",
      "prize": "$15,000",
      "description": "World's oldest and most prestigious programming contest",
      "website": "https://icpc.global",
      "registration_deadline": "2024-12-01",
      "eligibility": "University students, teams of 3",
      "team_size": "3 members"
    }
    // ... 4 more challenges
  ]
}
```

---

##### GET `/api/v1/opportunities?type=college`

Get opportunities for college students.

**Success Response (200):**

```json
{
  "jobs": [
    {
      "id": 1,
      "title": "Software Engineer",
      "company": "Google",
      "location": "Mountain View, CA",
      "salary": "$150,000 - $200,000",
      "type": "Full-time",
      "description": "Develop and maintain software systems",
      "requirements": ["Bachelor's in CS", "2+ years experience", "Strong algorithms"],
      "skills_required": ["Python", "Java", "C++", "System Design"],
      "experience_required": "2-5 years",
      "application_deadline": "2025-12-31",
      "apply_link": "https://careers.google.com"
    }
    // ... 4 more jobs
  ],
  "internships": [
    {
      "id": 1,
      "title": "Software Engineering Intern",
      "company": "Google",
      "location": "Mountain View, CA",
      "duration": "12 weeks",
      "stipend": "$7,000/month",
      "type": "On-site",
      "description": "Work on real projects with Google engineers",
      "requirements": ["Currently enrolled in CS program", "Strong coding skills"],
      "skills_required": ["Python", "Java", "C++", "Algorithms"],
      "application_deadline": "2025-01-15",
      "apply_link": "https://careers.google.com"
    }
    // ... 4 more internships
  ],
  "challenges": [
    {
      "id": 1,
      "name": "International Collegiate Programming Contest (ICPC)",
      "organizer": "ICPC Foundation",
      "type": "ICPC",
      "start_date": "2025-01-15",
      "end_date": "2025-01-17",
      "location": "Moscow, Russia",
      "prize": "$15,000",
      "description": "World's oldest and most prestigious programming contest",
      "website": "https://icpc.global",
      "registration_deadline": "2024-12-01",
      "eligibility": "University students, teams of 3",
      "team_size": "3 members"
    }
    // ... 4 more challenges
  ],
  "certificates": [
    {
      "id": 1,
      "name": "AWS Certified Solutions Architect",
      "provider": "Amazon Web Services",
      "duration": "3 months",
      "level": "Associate",
      "cost": "$150",
      "description": "Cloud architecture certification",
      "website": "https://aws.amazon.com/certification",
      "skills_covered": ["Cloud Computing", "AWS Services", "Architecture"],
      "exam_format": "Multiple Choice",
      "validity": "3 years"
    }
    // ... 4 more certificates
  ],
  "courses": [
    {
      "id": 1,
      "name": "Machine Learning Specialization",
      "provider": "Stanford University",
      "duration": "11 months",
      "level": "Intermediate",
      "cost": "$49/month",
      "description": "Comprehensive ML course by Andrew Ng",
      "website": "https://www.coursera.org/specializations/machine-learning",
      "skills_covered": ["Machine Learning", "Neural Networks", "Deep Learning", "Python"],
      "format": "Online",
      "certificate": true
    }
    // ... 4 more courses
  ]
}
```

**Error Responses:**

**400 Bad Request:**
```json
{
  "detail": "Invalid type parameter. Must be 'school' or 'college'"
}
```

**401 Unauthorized:**
```json
{
  "detail": "Could not validate credentials"
}
```

**500 Internal Server Error:**
```json
{
  "detail": "Internal server error"
}
```

> **Note:** The endpoint randomly selects 5 items from each category (from a pool of 50 items per category) to provide variety on each request. The data is loaded from YAML files and cached for performance.

---

### 17. Utility

#### GET `/health`

Health check endpoint.

**Success Response (200):**
```json
{
    "status": "healthy"
}
```

---

#### GET `/`

Root endpoint.

**Success Response (200):**
```json
{
    "message": "SIH-3 API is running"
}
```

---

## Error Handling

All errors follow a consistent format:

```json
{
    "detail": "Error message describing what went wrong"
}
```

### Common HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request - Invalid input data |
| 401 | Unauthorized - Invalid or missing authentication |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Resource already exists |
| 422 | Validation Error - Invalid request body |
| 500 | Internal Server Error |

### Validation Error Response (422)

```json
{
    "detail": [
        {
            "loc": ["body", "email"],
            "msg": "value is not a valid email address",
            "type": "value_error.email"
        }
    ]
}
```

---

## Data Models

### User Roles Enum

```python
class UserRole(str, Enum):
    STUDENT = "student"
    TEACHER = "teacher"
    INSTITUTE = "institute"
    ADMIN = "admin"
    SUPER_ADMIN = "super_admin"
```

### Gender Options

| Value | Description |
|-------|-------------|
| M | Male |
| F | Female |
| O | Other |

### Blood Groups

| Value | Description |
|-------|-------------|
| A+ | A Positive |
| A- | A Negative |
| B+ | B Positive |
| B- | B Negative |
| AB+ | AB Positive |
| AB- | AB Negative |
| O+ | O Positive |
| O- | O Negative |

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | - |
| `JWT_SECRET_KEY` | Secret key for JWT encoding | - |
| `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiry time in minutes | 30 |
| `SECRET_CREATE_KEY` | Secret key for user creation endpoint | - |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | - |
| `CLOUDINARY_API_KEY` | Cloudinary API key | - |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | - |

---

## Postman Collection

A complete Postman collection is available at `SIH-3_Postman_Collection.json` in the project root. Import it into Postman and configure the following variables:

| Variable | Description | Example |
|----------|-------------|---------|
| `base_url` | Base API URL | http://localhost:8000 |
| `access_token` | JWT access token | (auto-set after login) |
| `secret_key` | Secret key for user creation | secret-create-key-change-this |

---

## Rate Limiting

Currently, no rate limiting is implemented. For production deployments, consider implementing rate limiting using middleware or a reverse proxy like Nginx.

---

## Versioning

All API endpoints are prefixed with `/api/v1/`. Future versions will use `/api/v2/`, etc.

---

*Last Updated: December 2024*

---

## Opportunities Data Structure

The opportunities endpoint uses YAML files stored in `app/data/` directory:

- **Student data** (`app/data/student/`):
  - `colleges.yaml` - 50 top colleges
  - `certifications.yaml` - 50 certification courses
  - `challenges.yaml` - 50 challenges/hackathons

- **College data** (`app/data/college/`):
  - `jobs.yaml` - 50 job opportunities
  - `internships.yaml` - 50 internship opportunities
  - `challenges.yaml` - 50 challenges/hackathons
  - `certifications.yaml` - 50 certification courses
  - `courses.yaml` - 50 online courses

Each YAML file contains 50 items, and the endpoint randomly selects 5 items from each relevant category on each request to provide variety.
