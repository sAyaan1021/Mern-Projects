# Institute API Documentation

> Complete API documentation for Institute role users in the SIH-3 FastAPI backend

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Base URL](#base-url)
4. [API Endpoints](#api-endpoints)
   - [RBAC - Teacher Management](#1-rbac---teacher-management)
   - [Teacher Management](#2-teacher-management)
   - [Student Management](#3-student-management)
   - [Subject Management](#4-subject-management)
   - [Academic Year Management](#5-academic-year-management)
   - [Exam Type Management](#6-exam-type-management)
   - [Attendance Management](#7-attendance-management)
   - [Marks Management](#8-marks-management)
   - [Student Skills](#9-student-skills)
   - [Student Certifications](#10-student-certifications)
   - [Documents](#11-documents)
   - [Beneficiary Schemes](#12-beneficiary-schemes)
   - [Opportunities](#13-opportunities)
5. [Institute Statistics](#institute-statistics)
6. [Access Control](#access-control)
7. [Error Handling](#error-handling)

---

## Overview

The Institute role is a mid-level administrative role in the SIH-3 system with the following permissions:

- **Create, update, and delete teachers** under the institute
- **Create, view, update, and delete students** in the institute
- **Manage subjects, academic years, and exam types** for the institute
- **View attendance and marks** for all students in the institute
- **Manage student skills and certifications** for institute students
- **View beneficiary schemes** (state and national level)
- **Access opportunities** for students

**Role Level:** 3 (Super Admin > Admin > **Institute** > Teacher > Student)

---

## Authentication

All API endpoints require JWT authentication.

### Headers

```
Authorization: Bearer <access_token>
Content-Type: application/json
```

### Token Expiry

Tokens expire based on the `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` configuration.

---

## Base URL

```
http://localhost:8000
```

For production, replace with your deployed URL.

---

## API Endpoints

---

### 1. RBAC - Teacher & Student Management

#### POST `/api/v1/rbac/institute/create-teacher`

Create a teacher under the authenticated institute.

**Requires:** `institute` role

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

**Success Response (201):**
```json
{
    "id": 1,
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@school.com",
    "phone": "9876543210",
    "employee_id": "EMP001",
    "specialization": "Mathematics",
    "experience_years": 5,
    "institute_id": 1,
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "is_active": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### POST `/api/v1/rbac/institute/create-student`

Create a student under the authenticated institute.

**Requires:** `institute` role

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `teacher_id` | integer | No | Optional teacher ID to assign the student to |

**Request Body:**
```json
{
    "student_data": {
        "first_name": "Alice",
        "last_name": "Johnson",
        "email": "alice@school.com",
        "phone": "9876543210",
        "date_of_birth": "2008-05-15",
        "gender": "F",
        "address": "123 Student Street",
        "enrollment_number": "ENR001",
        "admission_date": "2024-01-15",
        "current_class": "10th",
        "roll_number": "1",
        "parent_name": "John Johnson",
        "parent_phone": "9876543211",
        "parent_email": "parent@example.com",
        "blood_group": "O+",
        "aadhar_number": "123456789012",
        "class_teacher_id": 1
    },
    "user_data": {
        "username": "student_alice",
        "email": "alice@school.com",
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
| `email` | EmailStr | Yes | Email address |
| `phone` | string | No | Phone number |
| `date_of_birth` | date | No | Date of birth (YYYY-MM-DD) |
| `gender` | string | No | Gender (M/F/O) |
| `address` | string | No | Full address |
| `enrollment_number` | string | Yes | Unique enrollment number |
| `admission_date` | date | No | Date of admission |
| `current_class` | string | No | Current class |
| `roll_number` | string | No | Roll number |
| `parent_name` | string | No | Parent/Guardian name |
| `parent_phone` | string | No | Parent phone number |
| `parent_email` | EmailStr | No | Parent email |
| `blood_group` | string | No | Blood group |
| `aadhar_number` | string | No | 12-digit Aadhar number |
| `class_teacher_id` | integer | No | Class teacher ID (must belong to same institute) |

**Success Response (201):**
```json
{
    "id": 1,
    "enrollment_number": "ENR001",
    "first_name": "Alice",
    "last_name": "Johnson",
    "email": "alice@school.com",
    "phone": "9876543210",
    "date_of_birth": "2008-05-15",
    "gender": "F",
    "address": "123 Student Street",
    "current_class": "10th",
    "roll_number": "1",
    "institute_id": 1,
    "teacher_id": 1,
    "class_teacher_id": 1,
    "aggregate_marks": 0.0,
    "aggregate_attendance": 0.0,
    "is_active": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 400 | Invalid request data or validation error |
| 404 | Teacher or class teacher not found (if provided) |

---

### 2. Teacher Management

#### GET `/api/v1/teachers/institute/{institute_id}`

Get all teachers in a specific institute.

**Requires:** `institute` role (can only view own institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `institute_id` | integer | Yes | Institute ID (must match authenticated institute) |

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

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Access denied - trying to view teachers from different institute |
| 404 | Institute not found |

---

#### GET `/api/v1/teachers/{teacher_id}`

Get teacher by ID.

**Requires:** `institute` role (can only view teachers from own institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `teacher_id` | integer | Yes | Teacher ID |

**Success Response (200):**
```json
{
    "id": 1,
    "employee_id": "EMP001",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@school.com",
    "phone": "9876543210",
    "date_of_birth": "1985-05-15",
    "gender": "M",
    "address": "456 Teacher Lane",
    "joining_date": "2020-01-15",
    "qualification": "M.Sc. Mathematics",
    "specialization": "Mathematics",
    "experience_years": 5,
    "department": "Mathematics",
    "designation": "Senior Teacher",
    "salary": 50000.0,
    "aadhar_number": "123456789012",
    "pan_number": "ABCDE1234F",
    "total_students": 25,
    "average_student_attendance": 92.5,
    "average_student_marks": 85.3,
    "institute_id": 1,
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "is_active": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Teacher does not belong to your institute |
| 404 | Teacher not found |

---

#### PUT `/api/v1/teachers/{teacher_id}`

Update a teacher.

**Requires:** `institute` role (can only update teachers from own institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `teacher_id` | integer | Yes | Teacher ID |

**Request Body:**
```json
{
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@school.com",
    "phone": "9876543210",
    "qualification": "Ph.D. Mathematics",
    "specialization": "Advanced Mathematics",
    "experience_years": 6,
    "department": "Mathematics",
    "designation": "Head of Department",
    "salary": 60000.0,
    "is_active": true
}
```

**Request Fields (all optional):**

| Field | Type | Description |
|-------|------|-------------|
| `first_name` | string | First name |
| `last_name` | string | Last name |
| `email` | EmailStr | Email address |
| `phone` | string | Phone number |
| `date_of_birth` | date | Date of birth (YYYY-MM-DD) |
| `gender` | string | Gender (M/F/O) |
| `address` | string | Full address |
| `joining_date` | date | Date of joining |
| `qualification` | string | Educational qualification |
| `specialization` | string | Subject specialization |
| `experience_years` | integer | Years of experience |
| `department` | string | Department name |
| `designation` | string | Job title |
| `salary` | float | Monthly salary |
| `aadhar_number` | string | 12-digit Aadhar number |
| `pan_number` | string | PAN card number |
| `is_active` | boolean | Active status |

**Success Response (200):**
```json
{
    "id": 1,
    "employee_id": "EMP001",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@school.com",
    "phone": "9876543210",
    "qualification": "Ph.D. Mathematics",
    "specialization": "Advanced Mathematics",
    "experience_years": 6,
    "department": "Mathematics",
    "designation": "Head of Department",
    "salary": 60000.0,
    "institute_id": 1,
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "is_active": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T11:00:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 400 | Invalid request data |
| 403 | Teacher does not belong to your institute |
| 404 | Teacher not found |

---

#### DELETE `/api/v1/teachers/{teacher_id}`

Delete a teacher (soft delete - sets `is_active` to false).

**Requires:** `institute` role (can only delete teachers from own institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `teacher_id` | integer | Yes | Teacher ID |

**Success Response (204):**
No content

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Teacher does not belong to your institute |
| 404 | Teacher not found |

---

### 3. Student Management

#### GET `/api/v1/students/`

Get list of students with filters.

**Requires:** `institute` role

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `institute_id` | integer | Auto-set to institute's ID |
| `teacher_id` | integer | Filter by teacher ID (optional) |
| `current_class` | string | Filter by class name (optional) |
| `is_active` | boolean | Filter by active status (optional) |
| `search` | string | Search in name, email, enrollment_number (optional) |
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "enrollment_number": "ENR001",
        "first_name": "Alice",
        "last_name": "Johnson",
        "email": "alice@school.com",
        "current_class": "10th",
        "roll_number": 1,
        "institute_id": 1,
        "teacher_id": 1,
        "is_active": true
    }
]
```

**Note:** Automatically filters to show only students from the authenticated institute.

---

#### GET `/api/v1/students/{student_id}`

Get student by ID.

**Requires:** `institute` role (can only view students from own institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Success Response (200):**
```json
{
    "id": 1,
    "enrollment_number": "ENR001",
    "first_name": "Alice",
    "last_name": "Johnson",
    "email": "alice@school.com",
    "phone": "9876543210",
    "date_of_birth": "2008-05-15",
    "gender": "F",
    "address": "123 Student Street",
    "current_class": "10th",
    "roll_number": 1,
    "institute_id": 1,
    "teacher_id": 1,
    "aggregate_marks": 85.5,
    "aggregate_attendance": 92.3,
    "is_active": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Student does not belong to your institute |
| 404 | Student not found |

---

#### GET `/api/v1/students/by-class-teacher/{teacher_id}`

Get all students under a specific class teacher.

**Requires:** `institute` role (can only view students from own institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `teacher_id` | integer | Yes | Class teacher ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "enrollment_number": "ENR001",
        "first_name": "Alice",
        "last_name": "Johnson",
        "email": "alice@school.com",
        "current_class": "10th",
        "roll_number": 1,
        "institute_id": 1,
        "teacher_id": 1,
        "is_active": true
    }
]
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Teacher does not belong to your institute |
| 404 | Teacher not found |

---

#### PUT `/api/v1/students/{student_id}`

Update a student.

**Requires:** `institute` role (can only update students from own institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Request Body:**
```json
{
    "first_name": "Alice",
    "last_name": "Johnson",
    "email": "alice.new@school.com",
    "phone": "9876543210",
    "current_class": "11th",
    "roll_number": "5",
    "parent_name": "John Johnson",
    "parent_phone": "9876543211",
    "is_active": true
}
```

**Request Fields (all optional):**

| Field | Type | Description |
|-------|------|-------------|
| `first_name` | string | First name |
| `last_name` | string | Last name |
| `email` | EmailStr | Email address |
| `phone` | string | Phone number |
| `date_of_birth` | date | Date of birth (YYYY-MM-DD) |
| `gender` | string | Gender (M/F/O) |
| `address` | string | Full address |
| `admission_date` | date | Date of admission |
| `current_class` | string | Current class |
| `roll_number` | string | Roll number |
| `aggregate_attendance` | float | Aggregate attendance percentage |
| `aggregate_marks` | float | Aggregate marks percentage |
| `total_subjects` | integer | Total subjects |
| `passed_subjects` | integer | Passed subjects count |
| `parent_name` | string | Parent/Guardian name |
| `parent_phone` | string | Parent phone number |
| `parent_email` | EmailStr | Parent email |
| `blood_group` | string | Blood group |
| `aadhar_number` | string | 12-digit Aadhar number |
| `teacher_id` | integer | Teacher ID (must belong to same institute) |
| `class_teacher_id` | integer | Class teacher ID (must belong to same institute) |
| `is_active` | boolean | Active status |

**Success Response (200):**
```json
{
    "id": 1,
    "enrollment_number": "ENR001",
    "first_name": "Alice",
    "last_name": "Johnson",
    "email": "alice.new@school.com",
    "phone": "9876543210",
    "current_class": "11th",
    "roll_number": "5",
    "institute_id": 1,
    "teacher_id": 1,
    "aggregate_marks": 85.5,
    "aggregate_attendance": 92.3,
    "is_active": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T11:00:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 400 | Invalid request data or validation error |
| 403 | Student does not belong to your institute |
| 404 | Student not found |

---

#### DELETE `/api/v1/students/{student_id}`

Delete a student (soft delete - sets `is_active` to false).

**Requires:** `institute` role (can only delete students from own institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Success Response (204):**
No content

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Student does not belong to your institute |
| 404 | Student not found |

---

### 4. Subject Management

#### POST `/api/v1/subjects/`

Create a new subject.

**Requires:** `institute` role

**Request Body:**
```json
{
    "name": "Mathematics",
    "code": "MATH101",
    "description": "Basic Mathematics",
    "max_marks": 100
}
```

**Request Fields:**

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `name` | string | Yes | - | Subject name |
| `code` | string | No | - | Subject code |
| `description` | string | No | - | Subject description |
| `max_marks` | integer | No | 100 | Maximum marks |

**Success Response (201):**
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

**Note:** Subject is automatically assigned to the authenticated institute.

---

#### GET `/api/v1/subjects/`

Get all subjects for the institute.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `institute_id` | integer | Auto-detected for Institute role |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "name": "Mathematics",
        "code": "MATH101",
        "description": "Basic Mathematics",
        "max_marks": 100,
        "institute_id": 1,
        "is_active": true
    }
]
```

---

#### GET `/api/v1/subjects/{subject_id}`

Get subject by ID.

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

#### PUT `/api/v1/subjects/{subject_id}`

Update a subject.

**Requires:** `institute` role (can only update own institute's subjects)

**Request Body:**
```json
{
    "name": "Advanced Mathematics",
    "max_marks": 100,
    "is_active": true
}
```

**Success Response (200):**
```json
{
    "id": 1,
    "name": "Advanced Mathematics",
    "code": "MATH101",
    "description": "Basic Mathematics",
    "max_marks": 100,
    "institute_id": 1,
    "is_active": true,
    "updated_at": "2024-09-15T11:00:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Subject does not belong to your institute |
| 404 | Subject not found |

---

#### DELETE `/api/v1/subjects/{subject_id}`

Delete a subject (soft delete - sets `is_active` to false).

**Requires:** `institute` role (can only delete own institute's subjects)

**Success Response (204):** No content

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Subject does not belong to your institute |
| 404 | Subject not found |

---

### 5. Academic Year Management

#### POST `/api/v1/academic-years/`

Create a new academic year.

**Requires:** `institute` role

**Request Body:**
```json
{
    "name": "2024-2025",
    "class_name": "10th",
    "start_date": "2024-04-01",
    "end_date": "2025-03-31",
    "is_current": false
}
```

**Request Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Academic year name (e.g., "2024-2025") |
| `class_name` | string | Yes | Class name (e.g., "10th", "12th") |
| `start_date` | date | Yes | Start date (YYYY-MM-DD) |
| `end_date` | date | Yes | End date (YYYY-MM-DD) |
| `is_current` | boolean | No | Set as current academic year (default: false) |

**Success Response (201):**
```json
{
    "id": 1,
    "name": "2024-2025",
    "class_name": "10th",
    "start_date": "2024-04-01",
    "end_date": "2025-03-31",
    "is_current": false,
    "institute_id": 1,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### GET `/api/v1/academic-years/`

Get all academic years for the institute.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `institute_id` | integer | Auto-detected for Institute role |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "name": "2024-2025",
        "class_name": "10th",
        "start_date": "2024-04-01",
        "end_date": "2025-03-31",
        "is_current": true,
        "institute_id": 1
    }
]
```

---

#### GET `/api/v1/academic-years/current`

Get current academic year for the institute.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `institute_id` | integer | Auto-detected for Institute role |

**Success Response (200):**
```json
{
    "id": 1,
    "name": "2024-2025",
    "class_name": "10th",
    "start_date": "2024-04-01",
    "end_date": "2025-03-31",
    "is_current": true,
    "institute_id": 1,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 404 | No current academic year found |

---

#### PUT `/api/v1/academic-years/{academic_year_id}`

Update an academic year.

**Requires:** `institute` role (can only update own institute's academic years)

**Request Body:**
```json
{
    "name": "2024-2025 Updated",
    "end_date": "2025-04-30"
}
```

**Success Response (200):**
```json
{
    "id": 1,
    "name": "2024-2025 Updated",
    "class_name": "10th",
    "start_date": "2024-04-01",
    "end_date": "2025-04-30",
    "is_current": true,
    "institute_id": 1,
    "updated_at": "2024-09-15T11:00:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Academic year does not belong to your institute |
| 404 | Academic year not found |

---

#### PUT `/api/v1/academic-years/{academic_year_id}/set-current`

Set an academic year as current.

**Requires:** `institute` role

**Success Response (200):**
```json
{
    "id": 1,
    "name": "2024-2025",
    "class_name": "10th",
    "start_date": "2024-04-01",
    "end_date": "2025-03-31",
    "is_current": true,
    "institute_id": 1,
    "updated_at": "2024-09-15T11:00:00Z"
}
```

**Note:** Setting a new academic year as current will automatically set the previous current year to `is_current: false`.

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Academic year does not belong to your institute |
| 404 | Academic year not found |

---

### 6. Exam Type Management

#### POST `/api/v1/exam-types/`

Create a new exam type.

**Requires:** `institute` role

**Request Body:**
```json
{
    "name": "Unit Test 1",
    "code": "UT1",
    "description": "First unit test",
    "weightage": 10.0
}
```

**Request Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Exam type name |
| `code` | string | No | Exam type code |
| `description` | string | No | Description |
| `weightage` | float | No | Weightage percentage (default: 0.0) |

**Success Response (201):**
```json
{
    "id": 1,
    "name": "Unit Test 1",
    "code": "UT1",
    "description": "First unit test",
    "weightage": 10.0,
    "institute_id": 1,
    "is_active": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### GET `/api/v1/exam-types/`

Get all exam types for the institute.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `institute_id` | integer | Auto-detected for Institute role |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "name": "Unit Test 1",
        "code": "UT1",
        "description": "First unit test",
        "weightage": 10.0,
        "institute_id": 1,
        "is_active": true
    }
]
```

---

#### GET `/api/v1/exam-types/{exam_type_id}`

Get exam type by ID.

**Success Response (200):**
```json
{
    "id": 1,
    "name": "Unit Test 1",
    "code": "UT1",
    "description": "First unit test",
    "weightage": 10.0,
    "institute_id": 1,
    "is_active": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### PUT `/api/v1/exam-types/{exam_type_id}`

Update an exam type.

**Requires:** `institute` role (can only update own institute's exam types)

**Request Body:**
```json
{
    "name": "Unit Test 1 - Updated",
    "weightage": 15.0
}
```

**Success Response (200):**
```json
{
    "id": 1,
    "name": "Unit Test 1 - Updated",
    "code": "UT1",
    "description": "First unit test",
    "weightage": 15.0,
    "institute_id": 1,
    "is_active": true,
    "updated_at": "2024-09-15T11:00:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Exam type does not belong to your institute |
| 404 | Exam type not found |

---

#### DELETE `/api/v1/exam-types/{exam_type_id}`

Delete an exam type.

**Requires:** `institute` role (can only delete own institute's exam types)

**Success Response (204):** No content

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Exam type does not belong to your institute |
| 404 | Exam type not found |

---

### 7. Attendance Management

#### GET `/api/v1/attendance/student/{student_id}`

Get attendance records for a specific student.

**Requires:** `institute` role (can only view students from own institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year (optional) |
| `subject_id` | integer | Filter by subject (optional, null for class-level) |
| `start_date` | date | Filter from date (optional, YYYY-MM-DD) |
| `end_date` | date | Filter to date (optional, YYYY-MM-DD) |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "student_id": 1,
        "attendance_date": "2024-09-15",
        "status": "present",
        "subject_id": null,
        "academic_year_id": 1,
        "remarks": "On time",
        "created_at": "2024-09-15T10:30:00Z"
    }
]
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Student does not belong to your institute |
| 404 | Student not found |

---

#### GET `/api/v1/attendance/class/{class_name}`

Get attendance for a specific class.

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `class_name` | string | Yes | Class name (e.g., "10th") |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year (optional) |
| `attendance_date` | date | Filter by date (optional, YYYY-MM-DD) |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "student_id": 1,
        "attendance_date": "2024-09-15",
        "status": "present",
        "subject_id": null,
        "academic_year_id": 1,
        "remarks": "On time",
        "created_at": "2024-09-15T10:30:00Z"
    }
]
```

---

#### GET `/api/v1/attendance/date/{attendance_date}`

Get attendance records for a specific date.

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `attendance_date` | date | Yes | Date (YYYY-MM-DD) |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year (optional) |
| `class_name` | string | Filter by class (optional) |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "student_id": 1,
        "attendance_date": "2024-09-15",
        "status": "present",
        "subject_id": null,
        "academic_year_id": 1,
        "remarks": "On time",
        "created_at": "2024-09-15T10:30:00Z"
    }
]
```

---

#### GET `/api/v1/attendance/statistics/student/{student_id}`

Get attendance statistics for a student.

**Requires:** `institute` role (can only view students from own institute)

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
    "student_id": 1,
    "total_days": 100,
    "present_days": 92,
    "absent_days": 5,
    "late_days": 3,
    "excused_days": 0,
    "attendance_percentage": 92.0,
    "consecutive_absent_days": 0,
    "best_month": "September",
    "worst_month": "August",
    "date_range": {
        "start_date": "2024-04-01",
        "end_date": "2024-09-15"
    }
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Student does not belong to your institute |
| 404 | Student not found |

---

#### GET `/api/v1/attendance/analytics/student/{student_id}`

Get comprehensive attendance analytics for a student.

**Requires:** `institute` role (can only view students from own institute)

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
    "student_id": 1,
    "overall_statistics": {
        "total_days": 100,
        "present_days": 92,
        "absent_days": 5,
        "late_days": 3,
        "attendance_percentage": 92.0
    },
    "subject_wise_breakdown": [
        {
            "subject_id": 1,
            "subject_name": "Mathematics",
            "total_days": 30,
            "present_days": 28,
            "attendance_percentage": 93.3
        }
    ],
    "monthly_trends": [
        {
            "month": "September",
            "present_days": 20,
            "total_days": 22,
            "attendance_percentage": 90.9
        }
    ],
    "attendance_trends": {
        "dates": ["2024-09-01", "2024-09-02", ...],
        "percentages": [90.0, 91.0, ...]
    },
    "risk_indicators": {
        "is_at_risk": false,
        "consecutive_absent_days": 0,
        "recent_trend": "improving"
    }
}
```

**Note:** This endpoint returns detailed analytics suitable for graphs, charts, and visualizations.

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Student does not belong to your institute |
| 404 | Student not found |

---

#### GET `/api/v1/attendance/teacher/analytics`

Get aggregated attendance analytics for a teacher's classes.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `teacher_id` | integer | Teacher ID (optional, defaults to all teachers in institute) |
| `academic_year_id` | integer | Filter by academic year (optional) |
| `class_name` | string | Filter by class (optional) |
| `start_date` | date | Filter from date (optional, YYYY-MM-DD) |
| `end_date` | date | Filter to date (optional, YYYY-MM-DD) |

**Success Response (200):**
```json
{
    "teacher_id": 1,
    "total_students": 25,
    "average_attendance_percentage": 88.5,
    "class_wise_breakdown": [
        {
            "class_name": "10th",
            "total_students": 25,
            "average_attendance": 88.5,
            "excellent_students_count": 15,
            "good_students_count": 8,
            "needs_attention_count": 2
        }
    ],
    "summary": {
        "total_days_tracked": 100,
        "overall_attendance_percentage": 88.5
    }
}
```

---

### 8. Marks Management

#### GET `/api/v1/marks/student/{student_id}`

Get marks for a specific student.

**Requires:** `institute` role (can only view students from own institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Filter by academic year (optional) |
| `subject_id` | integer | Filter by subject (optional) |
| `exam_type_id` | integer | Filter by exam type (optional) |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "student_id": 1,
        "subject_id": 1,
        "subject_name": "Mathematics",
        "academic_year_id": 1,
        "exam_type_id": 1,
        "exam_type_name": "Unit Test 1",
        "marks_obtained": 85,
        "max_marks": 100,
        "percentage": 85.0,
        "grade": "A",
        "is_pass": true,
        "exam_date": "2024-09-15",
        "created_at": "2024-09-15T10:30:00Z"
    }
]
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Student does not belong to your institute |
| 404 | Student not found |

---

#### GET `/api/v1/marks/student/{student_id}/comprehensive`

Get comprehensive marks data for a student.

**Requires:** `institute` role (can only view students from own institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `academic_year_id` | integer | Specific academic year ID (optional, defaults to current) |

**Success Response (200):**
```json
{
    "student": {
        "id": 1,
        "enrollment_number": "ENR001",
        "first_name": "Alice",
        "last_name": "Johnson",
        "current_class": "10th",
        "roll_number": 1
    },
    "academic_year": {
        "id": 1,
        "name": "2024-2025",
        "class_name": "10th"
    },
    "subjects": [
        {
            "subject_id": 1,
            "subject_name": "Mathematics",
            "subject_code": "MATH101",
            "overall_metrics": {
                "total_marks_obtained": 255,
                "total_max_marks": 300,
                "overall_percentage": 85.0,
                "overall_grade": "A",
                "is_pass": true
            },
            "exam_type_breakdown": [
                {
                    "exam_type_id": 1,
                    "exam_type_name": "Unit Test 1",
                    "exam_type_code": "UT1",
                    "marks_obtained": 85,
                    "max_marks": 100,
                    "percentage": 85.0,
                    "grade": "A",
                    "is_pass": true,
                    "exam_date": "2024-09-15"
                }
            ],
            "performance_indicators": {
                "total_exams": 3,
                "passed_exams": 3,
                "failed_exams": 0,
                "best_exam_percentage": 90.0,
                "best_exam_type": "Unit Test 3",
                "worst_exam_percentage": 80.0,
                "worst_exam_type": "Unit Test 1"
            },
            "all_marks": [
                {
                    "id": 1,
                    "marks_obtained": 85,
                    "max_marks": 100,
                    "percentage": 85.0,
                    "grade": "A",
                    "exam_date": "2024-09-15"
                }
            ]
        }
    ],
    "overall_aggregate": {
        "total_marks_obtained": 850,
        "total_max_marks": 1000,
        "overall_percentage": 85.0,
        "overall_grade": "A"
    },
    "grade_distribution": {
        "A+": 2,
        "A": 3,
        "B+": 1,
        "B": 0,
        "C": 0,
        "D": 0,
        "F": 0
    },
    "performance_indicators": {
        "best_subject": "Mathematics",
        "worst_subject": "English",
        "subjects_needing_improvement": ["English"],
        "excellent_subjects": ["Mathematics", "Physics"]
    }
}
```

**Note:** This endpoint returns complete marks data including subject-wise detailed performance with exam type breakdowns, suitable for comprehensive academic reports.

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Student does not belong to your institute |
| 404 | Student not found |

---

### 9. Student Skills

#### GET `/api/v1/student-skills/`

Get all skills for a student.

**Requires:** `institute` role (student_id required)

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID (required for institutes) |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "student_id": 1,
        "skill_name": "Python Programming",
        "proficiency_level": "intermediate",
        "description": "Good understanding of Python basics",
        "certified": true,
        "created_at": "2024-09-15T10:30:00Z"
    }
]
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Student does not belong to your institute |
| 404 | Student not found |

---

#### GET `/api/v1/student-skills/{skill_id}`

Get a specific skill by ID.

**Requires:** `institute` role (can only access skills of students from own institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `skill_id` | integer | Yes | Skill ID |

**Success Response (200):**
```json
{
    "id": 1,
    "student_id": 1,
    "skill_name": "Python Programming",
    "proficiency_level": "intermediate",
    "description": "Good understanding of Python basics",
    "certified": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Student does not belong to your institute |
| 404 | Skill not found |

---

#### POST `/api/v1/student-skills/`

Create a skill for a student.

**Requires:** `institute` role (student_id required)

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID (required for institutes) |

**Request Body:**
```json
{
    "skill_name": "JavaScript",
    "proficiency_level": "beginner",
    "description": "Learning JavaScript basics",
    "certified": false
}
```

**Request Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `skill_name` | string | Yes | Skill name |
| `proficiency_level` | string | Yes | Level: "beginner", "intermediate", "advanced", "expert" |
| `description` | string | No | Description |
| `certified` | boolean | No | Is certified (default: false) |

**Success Response (201):**
```json
{
    "id": 2,
    "student_id": 1,
    "skill_name": "JavaScript",
    "proficiency_level": "beginner",
    "description": "Learning JavaScript basics",
    "certified": false,
    "created_at": "2024-09-15T11:00:00Z",
    "updated_at": "2024-09-15T11:00:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 400 | student_id query parameter is required |
| 403 | Student does not belong to your institute |
| 404 | Student not found |

---

#### PUT `/api/v1/student-skills/{skill_id}`

Update a student skill.

**Requires:** `institute` role (can only update skills of students from own institute)

**Request Body:**
```json
{
    "proficiency_level": "advanced",
    "certified": true
}
```

**Success Response (200):**
```json
{
    "id": 1,
    "student_id": 1,
    "skill_name": "Python Programming",
    "proficiency_level": "advanced",
    "description": "Good understanding of Python basics",
    "certified": true,
    "updated_at": "2024-09-15T11:00:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Student does not belong to your institute |
| 404 | Skill not found |

---

#### DELETE `/api/v1/student-skills/{skill_id}`

Delete a student skill.

**Requires:** `institute` role (can only delete skills of students from own institute)

**Success Response (204):** No content

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Student does not belong to your institute |
| 404 | Skill not found |

---

### 10. Student Certifications

#### GET `/api/v1/student-certifications/`

Get all certifications for a student.

**Requires:** `institute` role (student_id required)

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID (required for institutes) |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "student_id": 1,
        "certification_name": "Python Developer Certificate",
        "issuing_organization": "Python Institute",
        "issue_date": "2024-08-15",
        "expiry_date": null,
        "certificate_number": "PYT-2024-001",
        "certificate_url": "https://example.com/certificate.pdf",
        "created_at": "2024-09-15T10:30:00Z"
    }
]
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 400 | student_id query parameter is required |
| 403 | Student does not belong to your institute |
| 404 | Student not found |

---

#### GET `/api/v1/student-certifications/{certification_id}`

Get a specific certification by ID.

**Requires:** `institute` role (can only access certifications of students from own institute)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `certification_id` | integer | Yes | Certification ID |

**Success Response (200):**
```json
{
    "id": 1,
    "student_id": 1,
    "certification_name": "Python Developer Certificate",
    "issuing_organization": "Python Institute",
    "issue_date": "2024-08-15",
    "expiry_date": null,
    "certificate_number": "PYT-2024-001",
    "certificate_url": "https://example.com/certificate.pdf",
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Student does not belong to your institute |
| 404 | Certification not found |

---

#### POST `/api/v1/student-certifications/`

Create a certification for a student.

**Requires:** `institute` role (student_id required)

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_id` | integer | Yes | Student ID (required for institutes) |

**Request Body:**
```json
{
    "certification_name": "Web Development Certificate",
    "issuing_organization": "Web Dev Academy",
    "issue_date": "2024-09-01",
    "expiry_date": "2026-09-01",
    "certificate_number": "WEB-2024-001",
    "certificate_url": "https://example.com/certificate.pdf"
}
```

**Request Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `certification_name` | string | Yes | Certification name |
| `issuing_organization` | string | Yes | Organization that issued the certificate |
| `issue_date` | date | Yes | Issue date (YYYY-MM-DD) |
| `expiry_date` | date | No | Expiry date (YYYY-MM-DD) |
| `certificate_number` | string | No | Certificate number |
| `certificate_url` | string | No | URL to certificate document |

**Success Response (201):**
```json
{
    "id": 2,
    "student_id": 1,
    "certification_name": "Web Development Certificate",
    "issuing_organization": "Web Dev Academy",
    "issue_date": "2024-09-01",
    "expiry_date": "2026-09-01",
    "certificate_number": "WEB-2024-001",
    "certificate_url": "https://example.com/certificate.pdf",
    "created_at": "2024-09-15T11:00:00Z",
    "updated_at": "2024-09-15T11:00:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 400 | student_id query parameter is required |
| 403 | Student does not belong to your institute |
| 404 | Student not found |

---

#### PUT `/api/v1/student-certifications/{certification_id}`

Update a student certification.

**Requires:** `institute` role (can only update certifications of students from own institute)

**Request Body:**
```json
{
    "certificate_url": "https://example.com/updated-certificate.pdf"
}
```

**Success Response (200):**
```json
{
    "id": 1,
    "student_id": 1,
    "certification_name": "Python Developer Certificate",
    "issuing_organization": "Python Institute",
    "issue_date": "2024-08-15",
    "expiry_date": null,
    "certificate_number": "PYT-2024-001",
    "certificate_url": "https://example.com/updated-certificate.pdf",
    "updated_at": "2024-09-15T11:00:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Student does not belong to your institute |
| 404 | Certification not found |

---

#### DELETE `/api/v1/student-certifications/{certification_id}`

Delete a student certification.

**Requires:** `institute` role (can only delete certifications of students from own institute)

**Success Response (204):** No content

**Error Responses:**

| Code | Description |
|------|-------------|
| 403 | Student does not belong to your institute |
| 404 | Certification not found |

---

### 11. Documents

#### GET `/api/v1/documents/`

Get all documents (filtered by access control).

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `student_user_id` | UUID | Filter by student user ID (optional) |
| `is_public` | boolean | Filter by public status (optional) |
| `document_type` | string | Filter by document type (optional) |
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "student_user_id": "550e8400-e29b-41d4-a716-446655440000",
        "document_type": "certificate",
        "document_name": "Birth Certificate",
        "document_url": "https://cloudinary.com/...",
        "is_public": true,
        "uploaded_at": "2024-09-15T10:30:00Z"
    }
]
```

**Note:** Institutes can view all public documents and documents of students from their institute.

---

#### GET `/api/v1/documents/{document_id}`

Get a specific document by ID.

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `document_id` | integer | Yes | Document ID |

**Success Response (200):**
```json
{
    "id": 1,
    "student_user_id": "550e8400-e29b-41d4-a716-446655440000",
    "document_type": "certificate",
    "document_name": "Birth Certificate",
    "document_url": "https://cloudinary.com/...",
    "is_public": true,
    "uploaded_at": "2024-09-15T10:30:00Z",
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### GET `/api/v1/documents/student/{student_user_id}`

Get all documents for a specific student.

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `student_user_id` | UUID | Yes | Student user ID |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "student_user_id": "550e8400-e29b-41d4-a716-446655440000",
        "document_type": "certificate",
        "document_name": "Birth Certificate",
        "document_url": "https://cloudinary.com/...",
        "is_public": true,
        "uploaded_at": "2024-09-15T10:30:00Z"
    }
]
```

**Note:** Returns only public documents (`is_public = true`) for the specified student. Private documents are not accessible even by institutes.

---

### 12. Beneficiary Schemes

#### GET `/api/v1/schemes/`

Get all beneficiary schemes with filters.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `level` | string | Filter by level: "state" or "national" (optional) |
| `state` | string | Filter by state name (optional) |
| `category` | string | Filter by category (optional) |
| `is_active` | boolean | Filter by active status (optional) |
| `is_featured` | boolean | Filter by featured status (optional) |
| `search` | string | Search in name, description (optional) |
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "name": "Scholarship Scheme",
        "description": "Financial assistance for students",
        "level": "state",
        "state": "Maharashtra",
        "category": "education",
        "eligibility_criteria": "Students with 80%+ marks",
        "benefits": "Rs. 5000 per year",
        "application_process": "Apply online",
        "is_active": true,
        "is_featured": true,
        "created_at": "2024-09-15T10:30:00Z"
    }
]
```

**Note:** Institutes can view all schemes (state and national level).

---

#### GET `/api/v1/schemes/{scheme_id}`

Get detailed information about a specific scheme.

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `scheme_id` | integer | Yes | Scheme ID |

**Success Response (200):**
```json
{
    "id": 1,
    "name": "Scholarship Scheme",
    "description": "Financial assistance for students",
    "level": "state",
    "state": "Maharashtra",
    "category": "education",
    "eligibility_criteria": "Students with 80%+ marks",
    "benefits": "Rs. 5000 per year",
    "application_process": "Apply online",
    "contact_information": "scheme@maharashtra.gov.in",
    "website_url": "https://scheme.maharashtra.gov.in",
    "is_active": true,
    "is_featured": true,
    "created_at": "2024-09-15T10:30:00Z",
    "updated_at": "2024-09-15T10:30:00Z"
}
```

---

#### GET `/api/v1/schemes/state/{state_name}`

Get all state-level schemes for a specific state.

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `state_name` | string | Yes | State name |

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category (optional) |
| `is_active` | boolean | Filter by active status (optional) |
| `is_featured` | boolean | Filter by featured status (optional) |
| `search` | string | Search query (optional) |
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "name": "Scholarship Scheme",
        "level": "state",
        "state": "Maharashtra",
        "category": "education",
        "is_active": true
    }
]
```

---

#### GET `/api/v1/schemes/national`

Get all national-level schemes.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category (optional) |
| `is_active` | boolean | Filter by active status (optional) |
| `is_featured` | boolean | Filter by featured status (optional) |
| `search` | string | Search query (optional) |
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Success Response (200):**
```json
[
    {
        "id": 10,
        "name": "National Scholarship",
        "level": "national",
        "state": null,
        "category": "education",
        "is_active": true
    }
]
```

---

#### GET `/api/v1/schemes/my-state`

Get schemes relevant to the institute's state (auto-detected from institute) + all national schemes.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category (optional) |
| `is_active` | boolean | Filter by active status (optional) |
| `is_featured` | boolean | Filter by featured status (optional) |
| `search` | string | Search query (optional) |
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "name": "Maharashtra Scholarship",
        "level": "state",
        "state": "Maharashtra",
        "category": "education"
    },
    {
        "id": 10,
        "name": "National Scholarship",
        "level": "national",
        "state": null,
        "category": "education"
    }
]
```

**Note:** Automatically detects the institute's state and returns relevant state-level schemes plus all national schemes.

---

### 13. Opportunities

#### GET `/api/v1/opportunities/`

Get personalized opportunities (colleges, jobs, internships, courses, certifications, challenges).

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `level` | string | Filter by level: "school" or "college" (optional, auto-detected from institute type) |
| `category` | string | Filter by category: "college", "job", "internship", "course", "certification", "challenge" (optional) |
| `search` | string | Search query (optional) |
| `skip` | integer | Pagination offset (default: 0) |
| `limit` | integer | Pagination limit (default: 100) |

**Success Response (200):**
```json
[
    {
        "id": 1,
        "title": "B.Tech Admission",
        "type": "college",
        "category": "college",
        "description": "Admission to top engineering colleges",
        "eligibility": "12th pass with 80%+",
        "application_deadline": "2025-05-31",
        "url": "https://example.com/admission",
        "level": "college"
    },
    {
        "id": 2,
        "title": "Python Programming Course",
        "type": "course",
        "category": "course",
        "description": "Learn Python from scratch",
        "eligibility": "Basic computer knowledge",
        "application_deadline": null,
        "url": "https://example.com/course",
        "level": "school"
    }
]
```

**Note:** Opportunities are filtered based on the institute type (School or College) and student level.

---

## Institute Statistics

The `Institute` model includes aggregate fields that can be used for dashboard metrics:

### Student Statistics

- `total_students` - Total number of students enrolled
- `active_students` - Number of currently active students
- `total_students_aggregate_marks` - Sum of all student aggregate marks
- `average_students_aggregate_marks` - Average percentage of all students
- `total_students_aggregate_attendance` - Sum of all student aggregate attendance
- `average_students_aggregate_attendance` - Average attendance percentage
- `total_passed_students` - Number of students who passed
- `pass_percentage` - Percentage of students who passed

### Teacher Statistics

- `total_teachers_enrolled` - Total number of teachers (from relationship)
- `active_teachers` - Number of currently active teachers
- `average_teacher_experience` - Average years of experience

### Accessing Institute Data

**Note:** Currently, there is no dedicated endpoint to get the institute's own profile. To access institute data:

1. **From Login Response:** The login endpoint returns user information, but institute data is not included directly.

2. **Query by User ID:** Use the `InstituteService.get_by_user_id()` method with the authenticated user's ID.

3. **Recommended:** Consider adding a new endpoint:
   ```
   GET /api/v1/institutes/me
   ```
   This would return the authenticated institute's complete profile including all statistics.

---

## Access Control

### General Rules

1. **Automatic Filtering:** All endpoints automatically filter data to the authenticated institute's scope:
   - Students: Only students from the institute
   - Teachers: Only teachers from the institute
   - Subjects, Academic Years, Exam Types: Only those belonging to the institute

2. **Cross-Institute Access:** Institutes cannot access data from other institutes. All endpoints verify that requested resources belong to the authenticated institute.

3. **Role Hierarchy:** Institutes have access to:
   - All data within their institute
   - View-only access to schemes and opportunities
   - Cannot create/update/delete marks or attendance (these are teacher-only operations)

### Specific Access Rules

| Resource | Create | Read | Update | Delete |
|----------|--------|------|--------|--------|
| Teachers | ✅ | ✅ | ❌ | ❌ |
| Students | ❌ | ✅ | ❌ | ❌ |
| Subjects | ✅ | ✅ | ✅ | ✅ |
| Academic Years | ✅ | ✅ | ✅ | ❌ |
| Exam Types | ✅ | ✅ | ✅ | ✅ |
| Attendance | ❌ | ✅ | ❌ | ❌ |
| Marks | ❌ | ✅ | ❌ | ❌ |
| Student Skills | ✅ | ✅ | ✅ | ✅ |
| Student Certifications | ✅ | ✅ | ✅ | ✅ |
| Documents | ❌ | ✅ | ❌ | ❌ |
| Schemes | ❌ | ✅ | ❌ | ❌ |
| Opportunities | ❌ | ✅ | ❌ | ❌ |

---

## Error Handling

### Common Error Responses

| Status Code | Description | Example |
|-------------|-------------|---------|
| 400 | Bad Request | Missing required fields, invalid data format |
| 401 | Unauthorized | Missing or invalid authentication token |
| 403 | Forbidden | Access denied - resource doesn't belong to institute |
| 404 | Not Found | Resource not found |
| 422 | Validation Error | Invalid data validation |
| 500 | Internal Server Error | Server-side error |

### Error Response Format

```json
{
    "detail": "Error message describing what went wrong"
}
```

### Example Error Responses

**403 Forbidden:**
```json
{
    "detail": "Access denied. Student does not belong to your institute"
}
```

**404 Not Found:**
```json
{
    "detail": "Student with id 999 not found"
}
```

**400 Bad Request:**
```json
{
    "detail": "student_id query parameter is required"
}
```

---

## Best Practices

1. **Always include Authorization header** with valid JWT token
2. **Use pagination** for list endpoints (`skip` and `limit` parameters)
3. **Filter data appropriately** using query parameters
4. **Handle errors gracefully** and check status codes
5. **Cache institute data** when possible to reduce API calls
6. **Use comprehensive endpoints** for detailed analytics (e.g., `/comprehensive` endpoints)

---

## Additional Notes

1. **Institute Profile Endpoint:** Consider implementing `GET /api/v1/institutes/me` to return the authenticated institute's profile with all statistics.

2. **Bulk Operations:** Some endpoints support bulk operations (e.g., bulk attendance marking, bulk marks upload) but these are typically teacher-only operations.

3. **Real-time Updates:** Institute statistics are updated automatically when students/teachers are added/removed or when marks/attendance are updated.

4. **Data Export:** Consider implementing export endpoints for:
   - Student lists (CSV/Excel)
   - Attendance reports
   - Marks r