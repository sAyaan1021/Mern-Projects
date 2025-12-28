# Super Admin API Documentation

> Complete API documentation for Super Admin endpoints in the SIH-3 FastAPI backend

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Base URL](#base-url)
4. [Admin Management APIs](#admin-management-apis)
5. [Institute Management APIs](#institute-management-apis)
6. [Analytics APIs](#analytics-apis)
7. [Error Handling](#error-handling)

---

## Overview

Super Admin is the highest level role in the SIH-3 system with full access to:
- Manage all admins across all states
- View and manage all institutes
- Access comprehensive analytics at institute, state, and national levels
- Full CRUD operations on admin accounts

**Role Level:** 1 (Super Admin > Admin > Institute > Teacher > Student)

---

## Authentication

All API endpoints require JWT authentication with Super Admin role.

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
http://localhost:8000/api/v1
```

For production, replace with your deployed URL.

---

## Admin Management APIs

### 1. Create Admin

**Endpoint:** `POST /rbac/super-admin/create-admin`

**Description:** Super Admin can create a new admin account. This endpoint creates both a User (with ADMIN role) and an Admin record.

**Authentication:** Required (Super Admin)

**Request Body:**

```json
{
  "admin_data": {
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@maharashtra.gov.in",
    "phone": "+91-1234567890",
    "date_of_birth": "1980-01-15",
    "gender": "M",
    "address": "Mumbai, Maharashtra",
    "admin_id": "MAH_ADMIN_001",
    "designation": "State Admin",
    "department": "Education",
    "joining_date": "2020-01-01",
    "state": "Maharashtra",
    "district": "Mumbai",
    "aadhar_number": "1234-5678-9012",
    "pan_number": "ABCDE1234F",
    "is_super_admin": false
  },
  "user_data": {
    "username": "john_doe",
    "email": "john.doe@maharashtra.gov.in",
    "password": "SecurePassword123!",
    "role": "admin"
  }
}
```

**Success Response (201 Created):**

```json
{
  "id": 1,
  "first_name": "John",
  "last_name": "Doe",
  "email": "john.doe@maharashtra.gov.in",
  "phone": "+91-1234567890",
  "date_of_birth": "1980-01-15",
  "gender": "M",
  "address": "Mumbai, Maharashtra",
  "admin_id": "MAH_ADMIN_001",
  "designation": "State Admin",
  "department": "Education",
  "joining_date": "2020-01-01",
  "state": "Maharashtra",
  "district": "Mumbai",
  "aadhar_number": "1234-5678-9012",
  "pan_number": "ABCDE1234F",
  "is_super_admin": false,
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "total_institutes_managed": 0,
  "is_active": true,
  "created_at": "2024-01-01T00:00:00",
  "updated_at": "2024-01-01T00:00:00"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid data, email/admin_id already exists, or trying to create super admin |
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not a super admin user |
| 500 | Internal server error |

---

### 2. List All Admins

**Endpoint:** `GET /rbac/super-admin/admins`

**Description:** Super Admin can list all admins (excluding super admins) with optional filtering and pagination.

**Authentication:** Required (Super Admin)

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip (pagination) |
| `limit` | integer | No | 100 | Maximum records to return (max: 1000) |
| `state` | string | No | - | Filter by state name |
| `is_active` | boolean | No | - | Filter by active status (true/false) |

**Example Request:**

```
GET /api/v1/rbac/super-admin/admins?skip=0&limit=50&state=Maharashtra&is_active=true
Authorization: Bearer <access_token>
```

**Success Response (200 OK):**

```json
[
  {
    "id": 1,
    "admin_id": "MAH_ADMIN_001",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@maharashtra.gov.in",
    "designation": "State Admin",
    "state": "Maharashtra",
    "district": "Mumbai",
    "is_super_admin": false,
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "total_institutes_managed": 150,
    "is_active": true
  },
  {
    "id": 2,
    "admin_id": "KA_ADMIN_001",
    "first_name": "Jane",
    "last_name": "Smith",
    "email": "jane.smith@karnataka.gov.in",
    "designation": "State Admin",
    "state": "Karnataka",
    "district": "Bangalore",
    "is_super_admin": false,
    "user_id": "660e8400-e29b-41d4-a716-446655440001",
    "total_institutes_managed": 120,
    "is_active": true
  }
]
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not a super admin user |
| 500 | Internal server error |

---

### 3. Get Admin by ID

**Endpoint:** `GET /rbac/super-admin/admins/{admin_id}`

**Description:** Super Admin can get detailed information about a specific admin by ID.

**Authentication:** Required (Super Admin)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `admin_id` | integer | Yes | Admin ID |

**Example Request:**

```
GET /api/v1/rbac/super-admin/admins/1
Authorization: Bearer <access_token>
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "first_name": "John",
  "last_name": "Doe",
  "email": "john.doe@maharashtra.gov.in",
  "phone": "+91-1234567890",
  "date_of_birth": "1980-01-15",
  "gender": "M",
  "address": "Mumbai, Maharashtra",
  "admin_id": "MAH_ADMIN_001",
  "designation": "State Admin",
  "department": "Education",
  "joining_date": "2020-01-01",
  "state": "Maharashtra",
  "district": "Mumbai",
  "aadhar_number": "1234-5678-9012",
  "pan_number": "ABCDE1234F",
  "is_super_admin": false,
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "total_institutes_managed": 150,
  "is_active": true,
  "created_at": "2020-01-01T00:00:00",
  "updated_at": "2024-01-01T00:00:00"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not a super admin user, or trying to access super admin record |
| 404 | Not Found - Admin with specified ID not found |
| 500 | Internal server error |

---

### 4. Update Admin

**Endpoint:** `PUT /rbac/super-admin/admins/{admin_id}`

**Description:** Super Admin can update an admin's details. All fields are optional.

**Authentication:** Required (Super Admin)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `admin_id` | integer | Yes | Admin ID |

**Request Body (all fields optional):**

```json
{
  "first_name": "John",
  "last_name": "Smith",
  "email": "john.smith@maharashtra.gov.in",
  "phone": "+91-9876543210",
  "designation": "Senior State Admin",
  "department": "Higher Education",
  "state": "Maharashtra",
  "district": "Pune",
  "is_active": true
}
```

**Example Request:**

```
PUT /api/v1/rbac/super-admin/admins/1
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "first_name": "John",
  "last_name": "Smith",
  "phone": "+91-9876543210",
  "designation": "Senior State Admin"
}
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "first_name": "John",
  "last_name": "Smith",
  "email": "john.doe@maharashtra.gov.in",
  "phone": "+91-9876543210",
  "date_of_birth": "1980-01-15",
  "gender": "M",
  "address": "Mumbai, Maharashtra",
  "admin_id": "MAH_ADMIN_001",
  "designation": "Senior State Admin",
  "department": "Education",
  "joining_date": "2020-01-01",
  "state": "Maharashtra",
  "district": "Mumbai",
  "aadhar_number": "1234-5678-9012",
  "pan_number": "ABCDE1234F",
  "is_super_admin": false,
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "total_institutes_managed": 150,
  "is_active": true,
  "created_at": "2020-01-01T00:00:00",
  "updated_at": "2024-01-01T12:00:00"
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid data or trying to change is_super_admin flag |
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not a super admin user, or trying to update super admin record |
| 404 | Not Found - Admin with specified ID not found |
| 500 | Internal server error |

**Note:** Cannot update `is_super_admin` flag through this endpoint.

---

### 5. Delete Admin

**Endpoint:** `DELETE /rbac/super-admin/admins/{admin_id}`

**Description:** Super Admin can delete (deactivate) an admin. This performs a soft delete by setting `is_active` to False for both the admin and associated user.

**Authentication:** Required (Super Admin)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `admin_id` | integer | Yes | Admin ID |

**Example Request:**

```
DELETE /api/v1/rbac/super-admin/admins/1
Authorization: Bearer <access_token>
```

**Success Response (204 No Content):**

No response body

**Error Responses:**

| Code | Description |
|------|-------------|
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not a super admin user, or trying to delete super admin record |
| 404 | Not Found - Admin with specified ID not found |
| 500 | Internal server error |

**Note:** 
- This is a soft delete (deactivation), records are not physically deleted
- Cannot delete super admin records
- Associated user account is also deactivated

---

## Institute Management APIs

### 6. List All Institutes

**Endpoint:** `GET /rbac/super-admin/institutes`

**Description:** Super Admin can list all institutes across all states with filtering by state, district, institute type, and active status.

**Authentication:** Required (Super Admin)

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `state` | string | No | - | Filter by state name |
| `district` | string | No | - | Filter by district name |
| `institute_type` | string | No | - | Filter by type: "School" or "College" |
| `is_active` | boolean | No | - | Filter by active status (true/false) |
| `skip` | integer | No | 0 | Number of records to skip (pagination) |
| `limit` | integer | No | 100 | Maximum records to return (max: 1000) |

**Example Request:**

```
GET /api/v1/rbac/super-admin/institutes?state=Maharashtra&district=Mumbai&institute_type=School&is_active=true&skip=0&limit=50
Authorization: Bearer <access_token>
```

**Success Response (200 OK):**

```json
{
  "institutes": [
    {
      "id": 1,
      "name": "ABC High School",
      "code": "ABC001",
      "email": "abc@school.in",
      "phone": "+91-1234567890",
      "address": "Mumbai, Maharashtra",
      "district": "Mumbai",
      "state": "Maharashtra",
      "pincode": "400001",
      "institute_type": "School",
      "affiliation_number": "AFF123",
      "establishment_year": 1990,
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "total_students": 500,
      "active_students": 480,
      "total_students_aggregate_marks": 45000.0,
      "average_students_aggregate_marks": 90.0,
      "total_students_aggregate_attendance": 95.5,
      "average_students_aggregate_attendance": 95.5,
      "total_teachers_enrolled": 25,
      "active_teachers": 24,
      "average_teacher_experience": 10.5,
      "total_passed_students": 450,
      "pass_percentage": 90.0,
      "is_active": true,
      "created_at": "2020-01-01T00:00:00",
      "updated_at": "2024-01-01T00:00:00"
    }
  ],
  "total": 150,
  "skip": 0,
  "limit": 50
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not a super admin user |
| 500 | Internal server error |

---

### 7. Get Institute Analytics

**Endpoint:** `GET /rbac/super-admin/institutes/{institute_id}/analytics`

**Description:** Super Admin can get comprehensive analytics for any institute including all statistics, breakdowns, and detailed data.

**Authentication:** Required (Super Admin)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `institute_id` | integer | Yes | Institute ID |

**Example Request:**

```
GET /api/v1/rbac/super-admin/institutes/1/analytics
Authorization: Bearer <access_token>
```

**Success Response (200 OK):**

```json
{
  "institute": {
    "id": 1,
    "name": "ABC High School",
    "code": "ABC001",
    "email": "abc@school.in",
    "phone": "+91-1234567890",
    "address": "Mumbai, Maharashtra",
    "district": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "institute_type": "School",
    "affiliation_number": "AFF123",
    "establishment_year": 1990,
    "is_active": true,
    "created_at": "2020-01-01T00:00:00",
    "updated_at": "2024-01-01T00:00:00"
  },
  "generated_at": "2024-01-01T12:00:00",
  "student_statistics": {
    "total_students": 500,
    "active_students": 480,
    "average_marks": 85.5,
    "average_attendance": 92.3,
    "gender_distribution": {
      "M": 250,
      "F": 230,
      "Not Specified": 0
    },
    "class_distribution": {
      "10": 100,
      "11": 95,
      "12": 90
    },
    "total_passed_students": 450,
    "pass_percentage": 90.0
  },
  "teacher_statistics": {
    "total_teachers": 25,
    "active_teachers": 24,
    "average_experience_years": 10.5,
    "gender_distribution": {
      "M": 12,
      "F": 12,
      "Not Specified": 0
    },
    "qualification_distribution": {
      "M.A.": 10,
      "M.Sc.": 8,
      "B.Ed.": 7
    }
  },
  "ratios_and_rates": {
    "teacher_student_ratio": 20.0
  },
  "institute_statistics": {
    "average_marks": 85.5,
    "average_attendance": 92.3,
    "average_teacher_experience": 10.5
  },
  "subject_analytics": [
    {
      "subject_id": 1,
      "subject_name": "Mathematics",
      "subject_code": "MATH",
      "average_score": 88.5,
      "total_exams": 500,
      "passed_exams": 450,
      "pass_rate": 90.0,
      "min_score": 45.0,
      "max_score": 98.0
    }
  ],
  "attendance_statistics": {
    "total_attendance_records": 10000,
    "present_count": 9200,
    "absent_count": 800,
    "overall_attendance_percentage": 92.0,
    "status_breakdown": {
      "Present": 9200,
      "Absent": 800
    }
  },
  "marks_statistics": {
    "total_exams": 5000,
    "passed_exams": 4500,
    "failed_exams": 500,
    "pass_rate": 90.0,
    "average_percentage": 85.5,
    "grade_distribution": {
      "A+": 100,
      "A": 200,
      "B+": 150
    }
  }
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not a super admin user |
| 404 | Not Found - Institute with specified ID not found |
| 500 | Internal server error |

---

## Analytics APIs

### 8. Get State Analytics

**Endpoint:** `GET /rbac/super-admin/states/{state_name}/analytics`

**Description:** Super Admin can get comprehensive analytics for any state including all state-level statistics, breakdowns, and detailed analytics.

**Authentication:** Required (Super Admin)

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `state_name` | string | Yes | State name (e.g., "Maharashtra", "Karnataka") |

**Example Request:**

```
GET /api/v1/rbac/super-admin/states/Maharashtra/analytics
Authorization: Bearer <access_token>
```

**Success Response (200 OK):**

```json
{
  "state": "Maharashtra",
  "generated_at": "2024-01-01T12:00:00",
  "total_districts": 36,
  "total_institutions": 5000,
  "total_schools": 4000,
  "total_colleges": 1000,
  "literacy_rate": 82.34,
  "student_statistics": {
    "total_students": 5000000,
    "active_students": 4800000,
    "average_marks": 85.5,
    "average_attendance": 92.3,
    "total_passed_students": 4500000,
    "overall_pass_percentage": 90.0,
    "gender_distribution": {
      "M": 2500000,
      "F": 2300000
    },
    "class_distribution": {
      "10": 1000000,
      "11": 950000,
      "12": 900000
    }
  },
  "teacher_statistics": {
    "total_teachers": 250000,
    "active_teachers": 240000,
    "average_experience_years": 12.5,
    "teacher_student_ratio": 20.0,
    "gender_distribution": {
      "M": 120000,
      "F": 120000
    }
  },
  "institute_statistics": {
    "average_marks": 85.5,
    "average_attendance": 92.3,
    "total_passed_students": 4500000,
    "average_pass_percentage": 90.0
  },
  "district_breakdown": [
    {
      "district": "Mumbai",
      "total_institutions": 500,
      "total_students": 500000,
      "total_teachers": 25000,
      "average_marks": 88.5,
      "average_attendance": 94.2
    }
  ],
  "subject_analytics": [
    {
      "subject_id": 1,
      "subject_name": "Mathematics",
      "subject_code": "MATH",
      "average_score": 88.5,
      "total_exams": 500000,
      "passed_exams": 450000,
      "pass_rate": 90.0,
      "min_score": 45.0,
      "max_score": 98.0,
      "average_marks_obtained": 88.5,
      "average_max_marks": 100.0
    }
  ],
  "attendance_statistics": {
    "total_attendance_records": 10000000,
    "present_count": 9200000,
    "absent_count": 800000,
    "overall_attendance_percentage": 92.0,
    "status_breakdown": {
      "Present": 9200000,
      "Absent": 800000
    }
  },
  "marks_statistics": {
    "total_exams": 5000000,
    "passed_exams": 4500000,
    "failed_exams": 500000,
    "pass_rate": 90.0,
    "average_percentage": 85.5,
    "grade_distribution": {
      "A+": 100000,
      "A": 200000,
      "B+": 150000
    }
  },
  "recent_institutes": [
    {
      "id": 1000,
      "name": "New School",
      "code": "NS001",
      "district": "Pune",
      "type": "School",
      "total_students": 200,
      "created_at": "2024-01-01T00:00:00"
    }
  ]
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not a super admin user |
| 500 | Internal server error |

---

### 9. Get India-Level Dashboard

**Endpoint:** `GET /rbac/super-admin/dashboard/india`

**Description:** Super Admin can get comprehensive India-level (national) dashboard statistics aggregating data from all states. This includes national averages, state-wise breakdowns, top performers, and comprehensive analytics.

**Authentication:** Required (Super Admin)

**Example Request:**

```
GET /api/v1/rbac/super-admin/dashboard/india
Authorization: Bearer <access_token>
```

**Success Response (200 OK):**

```json
{
  "country": "India",
  "generated_at": "2024-01-01T12:00:00",
  "total_states": 36,
  "total_districts": 750,
  "total_institutions": 50000,
  "total_schools": 40000,
  "total_colleges": 10000,
  "national_literacy_rate": 77.5,
  "national_enrollment_rate": 95.2,
  "student_statistics": {
    "total_students": 50000000,
    "active_students": 48000000,
    "average_marks": 82.5,
    "average_attendance": 88.3,
    "total_passed_students": 45000000,
    "overall_pass_percentage": 90.0,
    "gender_distribution": {
      "M": 25000000,
      "F": 23000000,
      "Not Specified": 0
    },
    "class_distribution": {
      "10": 10000000,
      "11": 9500000,
      "12": 9000000
    }
  },
  "teacher_statistics": {
    "total_teachers": 2500000,
    "active_teachers": 2400000,
    "average_experience_years": 12.5,
    "teacher_student_ratio": 20.0,
    "gender_distribution": {
      "M": 1200000,
      "F": 1200000,
      "Not Specified": 0
    },
    "qualification_distribution": {
      "M.A.": 1000000,
      "M.Sc.": 800000,
      "B.Ed.": 700000
    }
  },
  "institute_statistics": {
    "average_marks": 82.5,
    "average_attendance": 88.3,
    "total_passed_students": 45000000,
    "average_pass_percentage": 90.0,
    "institute_type_breakdown": [
      {
        "type": "School",
        "total_institutions": 40000,
        "total_students": 40000000,
        "total_teachers": 2000000,
        "average_marks": 82.0,
        "average_attendance": 88.0
      },
      {
        "type": "College",
        "total_institutions": 10000,
        "total_students": 10000000,
        "total_teachers": 500000,
        "average_marks": 84.5,
        "average_attendance": 89.5
      }
    ]
  },
  "state_breakdown": [
    {
      "state": "Maharashtra",
      "total_districts": 36,
      "total_institutions": 5000,
      "total_students": 5000000,
      "active_students": 4800000,
      "total_teachers": 250000,
      "active_teachers": 240000,
      "average_marks": 85.5,
      "average_attendance": 92.3,
      "average_pass_percentage": 90.0,
      "total_passed_students": 4500000
    },
    {
      "state": "Karnataka",
      "total_districts": 30,
      "total_institutions": 4000,
      "total_students": 4000000,
      "active_students": 3800000,
      "total_teachers": 200000,
      "active_teachers": 190000,
      "average_marks": 84.2,
      "average_attendance": 91.5,
      "average_pass_percentage": 89.5,
      "total_passed_students": 3580000
    }
  ],
  "top_states_by_marks": [
    {
      "state": "Kerala",
      "total_districts": 14,
      "total_institutions": 3000,
      "total_students": 3000000,
      "average_marks": 92.5,
      "average_attendance": 95.0,
      "average_pass_percentage": 95.0
    }
  ],
  "top_states_by_attendance": [
    {
      "state": "Kerala",
      "total_districts": 14,
      "total_institutions": 3000,
      "total_students": 3000000,
      "average_marks": 92.5,
      "average_attendance": 95.0,
      "average_pass_percentage": 95.0
    }
  ],
  "top_states_by_pass_rate": [
    {
      "state": "Kerala",
      "total_districts": 14,
      "total_institutions": 3000,
      "total_students": 3000000,
      "average_marks": 92.5,
      "average_attendance": 95.0,
      "average_pass_percentage": 95.0
    }
  ],
  "top_states_by_students": [
    {
      "state": "Uttar Pradesh",
      "total_districts": 75,
      "total_institutions": 8000,
      "total_students": 8000000,
      "average_marks": 78.5,
      "average_attendance": 85.0,
      "average_pass_percentage": 82.0
    }
  ],
  "total_districts_covered": 750,
  "top_districts_by_marks": [
    {
      "district": "Bangalore Urban",
      "state": "Karnataka",
      "total_institutions": 500,
      "total_students": 500000,
      "total_teachers": 25000,
      "average_marks": 90.5,
      "average_attendance": 94.2,
      "average_pass_percentage": 92.0
    }
  ],
  "top_districts_by_attendance": [
    {
      "district": "Bangalore Urban",
      "state": "Karnataka",
      "total_institutions": 500,
      "total_students": 500000,
      "total_teachers": 25000,
      "average_marks": 90.5,
      "average_attendance": 94.2,
      "average_pass_percentage": 92.0
    }
  ],
  "subject_analytics": [
    {
      "subject_id": 1,
      "subject_name": "Mathematics",
      "subject_code": "MATH",
      "average_score": 85.5,
      "total_exams": 5000000,
      "passed_exams": 4500000,
      "pass_rate": 90.0,
      "min_score": 45.0,
      "max_score": 98.0,
      "average_marks_obtained": 85.5,
      "average_max_marks": 100.0
    }
  ],
  "top_performing_subjects": [
    {
      "subject_id": 1,
      "subject_name": "Mathematics",
      "subject_code": "MATH",
      "average_score": 88.5,
      "total_exams": 5000000,
      "passed_exams": 4500000,
      "pass_rate": 90.0
    }
  ],
  "attendance_statistics": {
    "total_attendance_records": 100000000,
    "present_count": 88000000,
    "absent_count": 12000000,
    "overall_attendance_percentage": 88.0,
    "status_breakdown": {
      "Present": 88000000,
      "Absent": 12000000
    }
  },
  "marks_statistics": {
    "total_exams": 50000000,
    "passed_exams": 45000000,
    "failed_exams": 5000000,
    "pass_rate": 90.0,
    "average_percentage": 82.5,
    "grade_distribution": {
      "A+": 5000000,
      "A": 10000000,
      "B+": 8000000
    }
  },
  "recent_institutes": [
    {
      "id": 50000,
      "name": "New Institute",
      "code": "NI001",
      "district": "Mumbai",
      "state": "Maharashtra",
      "type": "School",
      "total_students": 200,
      "created_at": "2024-01-01T00:00:00"
    }
  ],
  "summary_metrics": {
    "total_students": 50000000,
    "total_teachers": 2500000,
    "total_institutions": 50000,
    "national_average_marks": 82.5,
    "national_average_attendance": 88.3,
    "national_pass_percentage": 90.0,
    "teacher_student_ratio": 20.0,
    "average_institutes_per_state": 1388.89,
    "average_students_per_institute": 1000.0
  }
}
```

**Error Responses:**

| Code | Description |
|------|-------------|
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not a super admin user |
| 500 | Internal server error |

---

## Error Handling

### Standard Error Response Format

All error responses follow this format:

```json
{
  "detail": "Error message describing what went wrong"
}
```

### Common Error Codes

| Code | Description | Common Causes |
|------|-------------|---------------|
| 400 | Bad Request | Invalid input data, validation errors, duplicate entries |
| 401 | Unauthorized | Missing or invalid authentication token |
| 403 | Forbidden | Insufficient permissions, trying to access restricted resources |
| 404 | Not Found | Resource with specified ID not found |
| 500 | Internal Server Error | Server-side errors, database issues |

### Example Error Responses

**401 Unauthorized:**
```json
{
  "detail": "Not authenticated"
}
```

**403 Forbidden:**
```json
{
  "detail": "Access denied. You can only access analytics for your state: Maharashtra"
}
```

**404 Not Found:**
```json
{
  "detail": "Admin with id 999 not found"
}
```

**400 Bad Request:**
```json
{
  "detail": "Admin with email 'john.doe@maharashtra.gov.in' or admin_id 'MAH_ADMIN_001' already exists"
}
```

---

## Rate Limiting

Currently, there are no rate limits implemented. However, it's recommended to:
- Implement client-side rate limiting for production
- Cache frequently accessed data (like India dashboard)
- Use pagination for large datasets

---

## Best Practices

1. **Pagination:** Always use `skip` and `limit` parameters for list endpoints to avoid large responses
2. **Filtering:** Use query parameters to filter data before fetching
3. **Caching:** Cache dashboard and analytics data as they are computationally expensive
4. **Error Handling:** Always check response status codes and handle errors appropriately
5. **Token Management:** Store tokens securely and refresh before expiry

---

## API Versioning

All endpoints are prefixed with `/api/v1`. Future versions will use `/api/v2`, etc.

---

## Support

For issues or questions:
- Check the error response `detail` field for specific error messages
- Verify authentication token is valid and not expired
- Ensure you have Super Admin role permissions
- Check request format matches the documentation

---

## Changelog

### Version 1.0 (Current)
- Initial implementation of Super Admin APIs
- Admin CRUD operations
- Institute listing and analytics
- State and India-level analytics
- Comprehensive filtering and pagination support

---

**Last Updated:** 2024-01-01
**API Version:** v1

