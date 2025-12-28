# Admin API Documentation

> Complete API documentation for Admin role users in the SIH-3 FastAPI backend

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Base URL](#base-url)
4. [API Endpoints](#api-endpoints)
   - [Dashboard & Statistics](#1-dashboard--statistics)
   - [District Management](#2-district-management)
   - [Institute Management](#3-institute-management)
   - [Location Services](#4-location-services)
5. [Access Control](#access-control)
6. [Error Handling](#error-handling)

---

## Overview

The Admin role is a state-level administrative role in the SIH-3 system with the following permissions:

- **View comprehensive state-level statistics** and analytics
- **View district-level statistics** for districts within their state
- **Create, view, update, and delete institutes** within their state
- **Manage state-level beneficiary schemes**
- **Access location data** (states and districts)

**Role Level:** 2 (Super Admin > **Admin** > Institute > Teacher > Student)

**State Association:** Each admin is associated with a specific state and can only access data for that state.

---

## Authentication

All API endpoints (except location listing endpoints) require JWT authentication.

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

## Login Response - Admin Users

When an admin user logs in, the response includes a `state` field at the top level of the user object:

**Success Response (200) - Admin:**
```json
{
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "bearer",
    "expires_in": 1440,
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

> **Note:** The `state` field is **only populated for admin users** (including super_admin). For other roles (student, teacher, institute), this field will be `null` or absent.

---

## API Endpoints

---

### 1. Dashboard & Statistics

#### GET `/api/v1/admin/dashboard`

Get comprehensive state-level dashboard statistics.

**Requires:** `admin` or `super_admin` role

**Headers:**
```
Authorization: Bearer <access_token>
```

**Success Response (200):**
```json
{
    "state": "Maharashtra",
    "generated_at": "2024-12-15T10:30:00Z",
    "total_districts": 36,
    "total_institutions": 1250,
    "total_schools": 980,
    "total_colleges": 270,
    "literacy_rate": 87.45,
    "student_statistics": {
        "total_students": 125000,
        "active_students": 118000,
        "average_marks": 78.5,
        "average_attendance": 85.2,
        "total_passed_students": 105000,
        "overall_pass_percentage": 84.0,
        "gender_distribution": {
            "M": 65000,
            "F": 57000,
            "Not Specified": 3000
        },
        "class_distribution": {
            "10th": 25000,
            "11th": 20000,
            "12th": 18000,
            "9th": 22000,
            "8th": 20000,
            "Not Specified": 20000
        }
    },
    "teacher_statistics": {
        "total_teachers": 8500,
        "active_teachers": 8200,
        "average_experience_years": 8.5,
        "teacher_student_ratio": 14.7,
        "gender_distribution": {
            "M": 4200,
            "F": 4000,
            "Not Specified": 300
        }
    },
    "institute_statistics": {
        "average_marks": 78.5,
        "average_attendance": 85.2,
        "total_passed_students": 105000,
        "average_pass_percentage": 84.0
    },
    "district_breakdown": [
        {
            "district": "Mumbai",
            "total_institutions": 150,
            "total_students": 25000,
            "total_teachers": 1800,
            "average_marks": 82.5,
            "average_attendance": 88.0
        },
        {
            "district": "Pune",
            "total_institutions": 120,
            "total_students": 20000,
            "total_teachers": 1400,
            "average_marks": 80.0,
            "average_attendance": 86.5
        }
    ],
    "subject_analytics": [
        {
            "subject_id": 1,
            "subject_name": "Mathematics",
            "subject_code": "MATH101",
            "average_score": 75.5,
            "total_exams": 5000,
            "passed_exams": 4200,
            "pass_rate": 84.0,
            "min_score": 25.0,
            "max_score": 98.5,
            "average_marks_obtained": 75.5,
            "average_max_marks": 100.0
        },
        {
            "subject_id": 2,
            "subject_name": "Science",
            "subject_code": "SCI101",
            "average_score": 82.0,
            "total_exams": 4800,
            "passed_exams": 4200,
            "pass_rate": 87.5,
            "min_score": 30.0,
            "max_score": 99.0,
            "average_marks_obtained": 82.0,
            "average_max_marks": 100.0
        }
    ],
    "attendance_statistics": {
        "total_attendance_records": 500000,
        "present_count": 425000,
        "absent_count": 75000,
        "overall_attendance_percentage": 85.0,
        "status_breakdown": {
            "Present": 400000,
            "Absent": 75000,
            "Late": 20000,
            "Excused": 5000
        }
    },
    "marks_statistics": {
        "total_exams": 50000,
        "passed_exams": 42000,
        "failed_exams": 8000,
        "pass_rate": 84.0,
        "average_percentage": 78.5,
        "grade_distribution": {
            "A+": 5000,
            "A": 10000,
            "B+": 15000,
            "B": 12000,
            "C": 8000,
            "D": 2000,
            "F": 8000,
            "Not Graded": 0
        }
    },
    "recent_institutes": [
        {
            "id": 1250,
            "name": "New School",
            "code": "SCH1250",
            "district": "Mumbai",
            "type": "School",
            "total_students": 0,
            "created_at": "2024-12-15T08:00:00Z"
        }
    ]
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `state` | string | State name |
| `generated_at` | string | Timestamp when data was generated |
| `total_districts` | integer | Total number of districts in the state |
| `total_institutions` | integer | Total number of institutions (schools + colleges) |
| `total_schools` | integer | Total number of schools |
| `total_colleges` | integer | Total number of colleges |
| `literacy_rate` | float | Literacy rate (random between 50-100) |
| `student_statistics` | object | Comprehensive student statistics |
| `teacher_statistics` | object | Comprehensive teacher statistics |
| `institute_statistics` | object | Aggregate institute statistics |
| `district_breakdown` | array | District-wise breakdown with metrics |
| `subject_analytics` | array | Subject-wise performance analytics |
| `attendance_statistics` | object | Overall attendance statistics |
| `marks_statistics` | object | Overall marks and grade statistics |
| `recent_institutes` | array | List of 10 most recently created institutes |

**Error Responses:**

| Code | Description |
|------|-------------|
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not an admin user |
| 404 | Admin record not found |
| 500 | Internal server error |

---

### 2. District Management

#### GET `/api/v1/admin/districts/{district_name}/analytics`

Get comprehensive district-level analytics including all institutions, subjects, students, teachers, and comprehensive metrics.

**Requires:** `admin` or `super_admin` role

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `district_name` | string | Yes | Name of the district (must be in admin's state) |

**Headers:**
```
Authorization: Bearer <access_token>
```

**Example Request:**
```
GET /api/v1/admin/districts/Mumbai/analytics
Authorization: Bearer <access_token>
```

**Success Response (200):**
```json
{
    "district_name": "Mumbai",
    "state": "Maharashtra",
    "generated_at": "2024-12-15T10:30:00Z",
    "total_schools": 120,
    "total_colleges": 30,
    "total_institutions": 150,
    "student_statistics": {
        "total_students": 25000,
        "active_students": 24000,
        "average_marks": 82.5,
        "average_attendance": 88.0,
        "gender_distribution": {
            "M": 13000,
            "F": 12000
        },
        "class_distribution": {
            "10th": 5000,
            "11th": 4000,
            "12th": 3500,
            "9th": 4500,
            "8th": 4000,
            "Not Specified": 4000
        },
        "total_passed_students": 21000,
        "overall_pass_percentage": 84.0
    },
    "teacher_statistics": {
        "total_teachers": 1800,
        "active_teachers": 1750,
        "average_experience_years": 9.2,
        "gender_distribution": {
            "M": 900,
            "F": 850,
            "Not Specified": 50
        },
        "qualification_distribution": {
            "M.Sc. Mathematics": 200,
            "B.Ed.": 500,
            "M.A. English": 150,
            "Ph.D. Physics": 50
        }
    },
    "ratios_and_rates": {
        "teacher_student_ratio": 13.9,
        "enrollment_rate": 92.5,
        "infrastructure_quality": "Good"
    },
    "institute_statistics": {
        "average_marks": 82.5,
        "average_attendance": 88.0,
        "average_teacher_experience": 9.2
    },
    "subject_analytics": [
        {
            "subject_id": 1,
            "subject_name": "Mathematics",
            "subject_code": "MATH101",
            "average_score": 80.5,
            "total_exams": 1000,
            "passed_exams": 850,
            "pass_rate": 85.0,
            "min_score": 30.0,
            "max_score": 98.0,
            "average_marks_obtained": 80.5,
            "average_max_marks": 100.0
        }
    ],
    "attendance_statistics": {
        "total_attendance_records": 100000,
        "present_count": 88000,
        "absent_count": 12000,
        "overall_attendance_percentage": 88.0,
        "status_breakdown": {
            "Present": 85000,
            "Absent": 12000,
            "Late": 2500,
            "Excused": 500
        }
    },
    "marks_statistics": {
        "total_exams": 10000,
        "passed_exams": 8500,
        "failed_exams": 1500,
        "pass_rate": 85.0,
        "average_percentage": 82.5,
        "grade_distribution": {
            "A+": 1000,
            "A": 2000,
            "B+": 3000,
            "B": 2000,
            "C": 500,
            "F": 1500
        }
    },
    "institutes": [
        {
            "id": 1,
            "name": "ABC High School",
            "code": "ABC001",
            "type": "School",
            "email": "abc@school.com",
            "phone": "1234567890",
            "address": "123 School Street, Mumbai",
            "pincode": "400001",
            "affiliation_number": "AFF001",
            "establishment_year": 1990,
            "total_students": 500,
            "active_students": 480,
            "total_teachers": 35,
            "active_teachers": 33,
            "average_marks": 85.0,
            "average_attendance": 90.0,
            "pass_percentage": 88.0,
            "average_teacher_experience": 10.5,
            "created_at": "2024-01-15T10:30:00Z",
            "updated_at": "2024-12-15T08:00:00Z"
        }
    ]
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `district_name` | string | Name of the district |
| `state` | string | State name |
| `generated_at` | string | Timestamp when data was generated |
| `total_schools` | integer | Total number of schools in district |
| `total_colleges` | integer | Total number of colleges in district |
| `total_institutions` | integer | Total number of institutions |
| `student_statistics` | object | District-level student statistics |
| `teacher_statistics` | object | District-level teacher statistics |
| `ratios_and_rates` | object | Teacher-student ratio, enrollment rate, infrastructure quality |
| `institute_statistics` | object | Aggregate institute statistics for district |
| `subject_analytics` | array | Subject-wise performance analytics |
| `attendance_statistics` | object | Attendance statistics for district |
| `marks_statistics` | object | Marks and grade statistics for district |
| `institutes` | array | Complete list of all institutes in the district with full details |

**Error Responses:**

| Code | Description |
|------|-------------|
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not an admin user |
| 404 | Admin record not found or district not found in your state |
| 500 | Internal server error |

---

#### GET `/api/v1/admin/districts/{district_name}`

Get comprehensive district-level statistics (legacy endpoint - use `/analytics` for comprehensive data).

**Requires:** `admin` or `super_admin` role

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `district_name` | string | Yes | Name of the district (must be in admin's state) |

**Headers:**
```
Authorization: Bearer <access_token>
```

**Example Request:**
```
GET /api/v1/admin/districts/Mumbai
Authorization: Bearer <access_token>
```

> **Note:** This endpoint returns the same data as `/analytics`. The `/analytics` endpoint is recommended for consistency with state analytics endpoints.

---

### 3. Institute Management

#### GET `/api/v1/admin/institutes`

Get all institutes in admin's state with comprehensive details.

**Requires:** `admin` or `super_admin` role

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `district` | string | No | Filter by district name |
| `institute_type` | string | No | Filter by type: "School" or "College" |
| `skip` | integer | No | Pagination offset (default: 0) |
| `limit` | integer | No | Pagination limit (default: 100) |

**Headers:**
```
Authorization: Bearer <access_token>
```

**Example Request:**
```
GET /api/v1/admin/institutes?district=Mumbai&institute_type=School&skip=0&limit=50
Authorization: Bearer <access_token>
```

**Success Response (200):**
```json
[
    {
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
        "total_students": 500,
        "active_students": 480,
        "total_students_aggregate_marks": 42500.0,
        "average_students_aggregate_marks": 85.0,
        "total_students_aggregate_attendance": 45000.0,
        "average_students_aggregate_attendance": 90.0,
        "total_teachers_enrolled": 35,
        "active_teachers": 33,
        "average_teacher_experience": 10.5,
        "total_passed_students": 440,
        "pass_percentage": 88.0,
        "user_id": "550e8400-e29b-41d4-a716-446655440000",
        "is_active": true,
        "created_at": "2024-01-15T10:30:00Z",
        "updated_at": "2024-12-15T08:00:00Z"
    }
]
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not an admin user |
| 404 | Admin record not found |
| 500 | Internal server error |

---

#### GET `/api/v1/admin/institutes/{institute_id}`

Get comprehensive details of a specific institute.

**Requires:** `admin` or `super_admin` role

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `institute_id` | integer | Yes | Institute ID |

**Headers:**
```
Authorization: Bearer <access_token>
```

**Example Request:**
```
GET /api/v1/admin/institutes/1
Authorization: Bearer <access_token>
```

**Success Response (200):**
```json
{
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
    "total_students": 500,
    "active_students": 480,
    "total_students_aggregate_marks": 42500.0,
    "average_students_aggregate_marks": 85.0,
    "total_students_aggregate_attendance": 45000.0,
    "average_students_aggregate_attendance": 90.0,
    "total_teachers_enrolled": 35,
    "active_teachers": 33,
    "average_teacher_experience": 10.5,
    "total_passed_students": 440,
    "pass_percentage": 88.0,
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "is_active": true,
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-12-15T08:00:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not an admin user or institute not in your state |
| 404 | Admin record not found or institute not found |
| 500 | Internal server error |

---

#### POST `/api/v1/rbac/admin/create-institute`

Create a new institute. This endpoint creates both a User (with INSTITUTE role) and an Institute record. The state is automatically inferred from the admin's account.

**Requires:** `admin` or `super_admin` role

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
        "pincode": "400001",
        "institute_type": "School",
        "affiliation_number": "AFF001",
        "establishment_year": 1990
    },
    "user_data": {
        "username": "abc_school",
        "email": "abc@school.com",
        "password": "secure_password123",
        "role": "institute"
    }
}
```

**Request Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `institute_data` | object | Yes | Institute information |
| `institute_data.name` | string | Yes | Institute name |
| `institute_data.code` | string | Yes | Unique institute code |
| `institute_data.email` | string | No | Contact email |
| `institute_data.phone` | string | No | Contact phone |
| `institute_data.address` | string | No | Full address |
| `institute_data.district` | string | Yes | District name (must be in admin's state) |
| `institute_data.pincode` | string | No | Postal code |
| `institute_data.institute_type` | string | Yes | "School" or "College" |
| `institute_data.affiliation_number` | string | No | Affiliation number |
| `institute_data.establishment_year` | integer | No | Year established |
| `user_data` | object | Yes | User account information for the institute |
| `user_data.username` | string | Yes | Username for login |
| `user_data.email` | string | Yes | Email address (must match institute email if provided) |
| `user_data.password` | string | Yes | Password for login |
| `user_data.role` | string | Yes | Must be "institute" |

> **Note:** The `state` field is **automatically inferred** from the admin's account and does not need to be provided in the request. The institute will be created in the same state as the admin creating it.

**Example Request:**
```
POST /api/v1/rbac/admin/create-institute
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Success Response (201):**
```json
{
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
    "created_at": "2024-12-15T10:30:00Z",
    "updated_at": "2024-12-15T10:30:00Z"
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `id` | integer | Institute ID |
| `name` | string | Institute name |
| `code` | string | Institute code |
| `email` | string | Contact email |
| `phone` | string | Contact phone |
| `address` | string | Full address |
| `district` | string | District name |
| `state` | string | State name |
| `pincode` | string | Postal code |
| `institute_type` | string | "School" or "College" |
| `affiliation_number` | string | Affiliation number |
| `establishment_year` | integer | Year established |
| `total_students` | integer | Total students (initially 0) |
| `active_students` | integer | Active students (initially 0) |
| `total_students_aggregate_marks` | float | Total aggregate marks (initially 0.0) |
| `average_students_aggregate_marks` | float | Average aggregate marks (initially 0.0) |
| `total_students_aggregate_attendance` | float | Total aggregate attendance (initially 0.0) |
| `average_students_aggregate_attendance` | float | Average aggregate attendance (initially 0.0) |
| `total_teachers_enrolled` | integer | Total teachers (initially 0) |
| `active_teachers` | integer | Active teachers (initially 0) |
| `average_teacher_experience` | float | Average teacher experience (initially 0.0) |
| `total_passed_students` | integer | Total passed students (initially 0) |
| `pass_percentage` | float | Pass percentage (initially 0.0) |
| `user_id` | string (UUID) | Associated user ID |
| `is_active` | boolean | Active status (always true for new institutes) |
| `created_at` | string | Creation timestamp |
| `updated_at` | string | Last update timestamp |

**Error Responses:**

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid data, duplicate code, or user role must be 'institute' |
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not an admin user |
| 500 | Internal server error |

**Notes:**
- The state is automatically set from the admin's account - you do not need to provide it in the request
- The institute must be created in a district that belongs to the admin's state
- The institute code must be unique across all institutes
- The user account is automatically created with `is_verified: true`
- The user role must be exactly "institute" (case-sensitive)

---

#### PUT `/api/v1/admin/institutes/{institute_id}`

Update institute details.

**Requires:** `admin` or `super_admin` role

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `institute_id` | integer | Yes | Institute ID |

**Headers:**
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body:**
```json
{
    "name": "ABC High School Updated",
    "email": "newemail@school.com",
    "phone": "9876543210",
    "address": "456 New Street, Mumbai",
    "pincode": "400002"
}
```

**Request Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | No | Institute name |
| `code` | string | No | Institute code |
| `email` | string | No | Contact email |
| `phone` | string | No | Contact phone |
| `address` | string | No | Full address |
| `district` | string | No | District name |
| `state` | string | No | State name |
| `pincode` | string | No | Postal code |
| `institute_type` | string | No | "School" or "College" |
| `affiliation_number` | string | No | Affiliation number |
| `establishment_year` | integer | No | Year established |
| `is_active` | boolean | No | Active status |

**Success Response (200):**
```json
{
    "id": 1,
    "name": "ABC High School Updated",
    "code": "ABC001",
    "email": "newemail@school.com",
    "phone": "9876543210",
    "address": "456 New Street, Mumbai",
    "district": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400002",
    "institute_type": "School",
    "affiliation_number": "AFF001",
    "establishment_year": 1990,
    "total_students": 500,
    "active_students": 480,
    "total_students_aggregate_marks": 42500.0,
    "average_students_aggregate_marks": 85.0,
    "total_students_aggregate_attendance": 45000.0,
    "average_students_aggregate_attendance": 90.0,
    "total_teachers_enrolled": 35,
    "active_teachers": 33,
    "average_teacher_experience": 10.5,
    "total_passed_students": 440,
    "pass_percentage": 88.0,
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "is_active": true,
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-12-15T10:30:00Z"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid data |
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not an admin user or institute not in your state |
| 404 | Admin record not found or institute not found |
| 500 | Internal server error |

---

#### DELETE `/api/v1/admin/institutes/{institute_id}`

Soft delete an institute (sets `is_active` to `false`).

**Requires:** `admin` or `super_admin` role

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `institute_id` | integer | Yes | Institute ID |

**Headers:**
```
Authorization: Bearer <access_token>
```

**Example Request:**
```
DELETE /api/v1/admin/institutes/1
Authorization: Bearer <access_token>
```

**Success Response (204):**
No content

**Error Responses:**

| Code | Description |
|------|-------------|
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not an admin user or institute not in your state |
| 404 | Admin record not found or institute not found |
| 500 | Internal server error |

---

### 4. Location Services

These endpoints are **public** and do not require authentication. They provide reference data for states and districts.

---

#### GET `/api/v1/admin/locations/states`

Get all states with their districts.

**Requires:** No authentication

**Success Response (200):**
```json
{
    "total_states": 36,
    "states": [
        {
            "state": "Andhra Pradesh",
            "total_districts": 13,
            "districts": [
                "Anantapur",
                "Chittoor",
                "East Godavari",
                "Guntur",
                "Krishna",
                "Kurnool",
                "Prakasam",
                "Nellore",
                "Srikakulam",
                "Visakhapatnam",
                "Vizianagaram",
                "West Godavari",
                "YSR Kadapa"
            ]
        },
        {
            "state": "Maharashtra",
            "total_districts": 36,
            "districts": [
                "Ahmednagar",
                "Akola",
                "Amravati",
                "Aurangabad",
                "Beed",
                "Bhandara",
                "Buldhana",
                "Chandrapur",
                "Dhule",
                "Gadchiroli",
                "Gondia",
                "Hingoli",
                "Jalgaon",
                "Jalna",
                "Kolhapur",
                "Latur",
                "Mumbai City",
                "Mumbai Suburban",
                "Nagpur",
                "Nanded",
                "Nandurbar",
                "Nashik",
                "Osmanabad",
                "Palghar",
                "Parbhani",
                "Pune",
                "Raigad",
                "Ratnagiri",
                "Sangli",
                "Satara",
                "Sindhudurg",
                "Solapur",
                "Thane",
                "Wardha",
                "Washim",
                "Yavatmal"
            ]
        }
    ]
}
```

---

#### GET `/api/v1/admin/locations/states/simple`

Get a simple list of all state names.

**Requires:** No authentication

**Success Response (200):**
```json
{
    "total_states": 36,
    "states": [
        "Andhra Pradesh",
        "Arunachal Pradesh",
        "Assam",
        "Bihar",
        "Chhattisgarh",
        "Goa",
        "Gujarat",
        "Haryana",
        "Himachal Pradesh",
        "Jharkhand",
        "Karnataka",
        "Kerala",
        "Madhya Pradesh",
        "Maharashtra",
        "Manipur",
        "Meghalaya",
        "Mizoram",
        "Nagaland",
        "Odisha",
        "Punjab",
        "Rajasthan",
        "Sikkim",
        "Tamil Nadu",
        "Telangana",
        "Tripura",
        "Uttar Pradesh",
        "Uttarakhand",
        "West Bengal",
        "Andaman and Nicobar Islands",
        "Chandigarh",
        "Dadra and Nagar Haveli and Daman and Diu",
        "Delhi",
        "Jammu and Kashmir",
        "Ladakh",
        "Lakshadweep",
        "Puducherry"
    ]
}
```

---

#### GET `/api/v1/admin/locations/states/{state_name}`

Get detailed information about a specific state including all districts.

**Requires:** No authentication

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `state_name` | string | Yes | Name of the state (case-insensitive) |

**Example Request:**
```
GET /api/v1/admin/locations/states/Maharashtra
```

**Success Response (200):**
```json
{
    "state": "Maharashtra",
    "total_districts": 36,
    "districts": [
        "Ahmednagar",
        "Akola",
        "Amravati",
        "Aurangabad",
        "Beed",
        "Bhandara",
        "Buldhana",
        "Chandrapur",
        "Dhule",
        "Gadchiroli",
        "Gondia",
        "Hingoli",
        "Jalgaon",
        "Jalna",
        "Kolhapur",
        "Latur",
        "Mumbai City",
        "Mumbai Suburban",
        "Nagpur",
        "Nanded",
        "Nandurbar",
        "Nashik",
        "Osmanabad",
        "Palghar",
        "Parbhani",
        "Pune",
        "Raigad",
        "Ratnagiri",
        "Sangli",
        "Satara",
        "Sindhudurg",
        "Solapur",
        "Thane",
        "Wardha",
        "Washim",
        "Yavatmal"
    ]
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 404 | State not found |

---

#### GET `/api/v1/admin/locations/states/{state_name}/districts`

Get all districts for a specific state.

**Requires:** No authentication

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `state_name` | string | Yes | Name of the state (case-insensitive) |

**Example Request:**
```
GET /api/v1/admin/locations/states/Maharashtra/districts
```

**Success Response (200):**
```json
{
    "state": "Maharashtra",
    "total_districts": 36,
    "districts": [
        "Ahmednagar",
        "Akola",
        "Amravati",
        "Aurangabad",
        "Beed",
        "Bhandara",
        "Buldhana",
        "Chandrapur",
        "Dhule",
        "Gadchiroli",
        "Gondia",
        "Hingoli",
        "Jalgaon",
        "Jalna",
        "Kolhapur",
        "Latur",
        "Mumbai City",
        "Mumbai Suburban",
        "Nagpur",
        "Nanded",
        "Nandurbar",
        "Nashik",
        "Osmanabad",
        "Palghar",
        "Parbhani",
        "Pune",
        "Raigad",
        "Ratnagiri",
        "Sangli",
        "Satara",
        "Sindhudurg",
        "Solapur",
        "Thane",
        "Wardha",
        "Washim",
        "Yavatmal"
    ]
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 404 | State not found or has no districts |

---

#### GET `/api/v1/admin/locations/states/search`

Search states by name (case-insensitive).

**Requires:** No authentication

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `query` | string | Yes | Search query (minimum 2 characters) |

**Example Request:**
```
GET /api/v1/admin/locations/states/search?query=Mah
```

**Success Response (200):**
```json
{
    "search_query": "Mah",
    "total_results": 1,
    "states": [
        {
            "state": "Maharashtra",
            "total_districts": 36,
            "districts": [
                "Ahmednagar",
                "Akola",
                "Amravati",
                "..."
            ]
        }
    ]
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 400 | Search query must be at least 2 characters long |

---

#### GET `/api/v1/admin/locations/states/{state_name}/districts/search`

Search districts within a state (case-insensitive).

**Requires:** No authentication

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `state_name` | string | Yes | Name of the state (case-insensitive) |

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `query` | string | Yes | Search query (minimum 2 characters) |

**Example Request:**
```
GET /api/v1/admin/locations/states/Maharashtra/districts/search?query=Mum
```

**Success Response (200):**
```json
{
    "state": "Maharashtra",
    "search_query": "Mum",
    "total_results": 2,
    "districts": [
        "Mumbai City",
        "Mumbai Suburban"
    ]
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 400 | Search query must be at least 2 characters long |

---

## Access Control

### State-Level Access

All admin endpoints automatically filter data based on the admin's assigned state:

- **Dashboard**: Shows statistics only for the admin's state
- **District Stats**: Can only access districts within their state
- **Institutes**: Can only view/manage institutes in their state
- **Location APIs**: Public endpoints, but admins typically use them to validate districts in their state

### Role Hierarchy

- **Super Admin**: Can access all states (national level)
- **Admin**: Can only access their assigned state
- **Institute**: Can only access their own institute data
- **Teacher**: Can only access their assigned students
- **Student**: Can only access their own data

---

## Error Handling

### Common Error Responses

| Status Code | Description | Example |
|-------------|-------------|---------|
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Forbidden | Access denied (not admin or wrong state) |
| 404 | Not Found | Resource not found |
| 500 | Internal Server Error | Server error |

### Error Response Format

```json
{
    "detail": "Error message describing what went wrong"
}
```

---

## Notes

1. **State Field in Login**: The `state` field is only populated in the login response for admin users (including super_admin). For other roles, this field will be `null` or absent.

2. **Data Caching**: Location data (states and districts) is loaded from JSON file and cached in memory for performance.

3. **Case-Insensitive Matching**: State and district names are matched case-insensitively in all location endpoints.

4. **Soft Delete**: Institute deletion is a soft delete (sets `is_active` to `false`). The institute data remains in the database.

5. **Statistics Calculation**: All statistics are calculated in real-time from the database. For large datasets, responses may take a few seconds.

---

*Last Updated: December 2024*

