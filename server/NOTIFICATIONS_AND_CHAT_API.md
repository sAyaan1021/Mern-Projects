# Notifications and Chat API Documentation

> Complete API documentation for Notifications and Chat features in the SIH-3 FastAPI backend

---

## Table of Contents

1. [Overview](#overview)
2. [Base URL](#base-url)
3. [Authentication](#authentication)
4. [API Endpoints](#api-endpoints)
   - [Notifications](#1-notifications)
   - [Student Chat](#2-student-chat)
   - [Admin Chat](#3-admin-chat)
5. [Data Models](#data-models)
6. [Error Handling](#error-handling)

---

## Overview

The Notifications and Chat API provides the following features:

- **Notifications System**: Send notifications to users based on their roles, with priority levels and role-based filtering
- **Student Chat**: AI-powered chat assistant for students to get academic guidance and support
- **Admin Chat**: Messaging system for communication between admins and super admins

---

## Base URL

```
http://localhost:8000
```

For production, replace with your deployed URL.

---

## Authentication

Most API endpoints require JWT authentication.

### Headers

```
Authorization: Bearer <access_token>
Content-Type: application/json
```

### Token Expiry

Tokens expire based on the `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` configuration.

---

## API Endpoints

---

### 1. Notifications

The notifications system allows admins to send messages to users based on their roles. Users can retrieve notifications relevant to their role.

#### 1.1. Get Available Roles

**GET** `/api/v1/notifications/roles`

Get all available user roles in the system. This endpoint does not require authentication and is useful for populating role selection dropdowns.

**Authentication:** Not required

**Response (200):**
```json
{
  "roles": [
    {
      "value": "student",
      "label": "Student",
      "level": 5
    },
    {
      "value": "teacher",
      "label": "Teacher",
      "level": 4
    },
    {
      "value": "institute",
      "label": "Institute",
      "level": 3
    },
    {
      "value": "admin",
      "label": "Admin",
      "level": 2
    },
    {
      "value": "super_admin",
      "label": "Super Admin",
      "level": 1
    }
  ]
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `roles` | array | List of available roles |
| `roles[].value` | string | Role value (used in API requests) |
| `roles[].label` | string | Human-readable role label |
| `roles[].level` | integer | Hierarchy level (1 = highest, 5 = lowest) |

---

#### 1.2. Send Notification

**POST** `/api/v1/notifications`

Send a notification to specified user roles.

**Requires:** `admin` or `super_admin` role

**Request Body:**
```json
{
  "title": "Important Announcement",
  "message": "This is an important message for all students and teachers.",
  "target_roles": ["student", "teacher"],
  "priority_level": "high"
}
```

**Request Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Notification title (1-255 characters) |
| `message` | string | Yes | Notification message content |
| `target_roles` | array | Yes | Array of roles that should receive this notification. Valid values: `["student", "teacher", "institute", "admin", "super_admin"]` |
| `priority_level` | string | No | Priority level. Valid values: `"low"`, `"medium"`, `"high"`, `"urgent"`. Default: `"medium"` |

**Success Response (201):**
```json
{
  "id": 1,
  "title": "Important Announcement",
  "message": "This is an important message for all students and teachers.",
  "priority_level": "high",
  "target_roles": ["student", "teacher"],
  "sender_id": "550e8400-e29b-41d4-a716-446655440000",
  "created_at": "2024-12-15T10:30:00Z",
  "updated_at": "2024-12-15T10:30:00Z"
}
```

**Error Responses:**

- **400 Bad Request**: Invalid request data
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: User does not have admin or super_admin role
- **422 Validation Error**: Invalid field values

---

#### 1.3. Get Notifications

**GET** `/api/v1/notifications`

Get all notifications for the current user's role, ordered by creation date (newest first).

**Requires:** Any authenticated user

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip (for pagination) |
| `limit` | integer | No | 100 | Maximum number of records to return (1-1000) |

**Example Request:**
```
GET /api/v1/notifications?skip=0&limit=50
```

**Success Response (200):**
```json
[
  {
    "id": 3,
    "title": "Latest Update",
    "message": "New features have been added to the platform.",
    "priority_level": "medium",
    "target_roles": ["student", "teacher", "institute"],
    "sender_id": "550e8400-e29b-41d4-a716-446655440000",
    "created_at": "2024-12-15T11:00:00Z",
    "updated_at": "2024-12-15T11:00:00Z"
  },
  {
    "id": 2,
    "title": "Important Announcement",
    "message": "This is an important message for all students and teachers.",
    "priority_level": "high",
    "target_roles": ["student", "teacher"],
    "sender_id": "550e8400-e29b-41d4-a716-446655440000",
    "created_at": "2024-12-15T10:30:00Z",
    "updated_at": "2024-12-15T10:30:00Z"
  }
]
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `id` | integer | Notification ID |
| `title` | string | Notification title |
| `message` | string | Notification message content |
| `priority_level` | string | Priority level (low, medium, high, urgent) |
| `target_roles` | array | Roles that should receive this notification |
| `sender_id` | string | UUID of the user who sent the notification |
| `created_at` | datetime | Notification creation timestamp |
| `updated_at` | datetime | Notification last update timestamp |

**Note:** Only notifications where the current user's role is included in the `target_roles` array are returned.

**Error Responses:**

- **401 Unauthorized**: Missing or invalid authentication token
- **500 Internal Server Error**: Server error

---

### 2. Student Chat

The student chat feature provides an AI-powered assistant to help students with academic queries, guidance, and support.

#### 2.1. Chat with AI Assistant

**POST** `/api/v1/chat/`

Send a message to the AI assistant and receive a response. The AI assistant has context about the student's academic information including marks, attendance, and other relevant data.

**Requires:** `student` role

**Request Body:**
```json
{
  "query": "What are my marks in Mathematics?",
  "past_messages": [
    {
      "role": "user",
      "content": "Hello"
    },
    {
      "role": "assistant",
      "content": "Hello! How can I help you today?"
    }
  ]
}
```

**Request Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `query` | string | Yes | Current user query/message |
| `past_messages` | array | No | List of past conversation messages for context. Each message should have `role` ("user" or "assistant") and `content` (string) |

**Success Response (200):**
```json
{
  "response": "Based on your records, you have scored 85% in Mathematics. Your marks breakdown shows excellent performance in recent exams.",
  "message": {
    "role": "assistant",
    "content": "Based on your records, you have scored 85% in Mathematics. Your marks breakdown shows excellent performance in recent exams."
  }
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `response` | string | AI assistant's response text |
| `message` | object | The assistant message object |
| `message.role` | string | Message role ("assistant") |
| `message.content` | string | Message content (same as response) |

**Error Responses:**

- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: User does not have student role
- **404 Not Found**: Student record not found
- **500 Internal Server Error**: Server error or AI service unavailable

**Note:** The AI assistant uses Google's Gemini API and has access to the student's academic context including marks, attendance, subjects, and other relevant information.

---

### 3. Admin Chat

The admin chat system enables communication between admins and super admins. Regular admins can only communicate with the super admin, while super admins can communicate with any admin.

#### 3.1. Get All Admins (Super Admin Only)

**GET** `/api/v1/admin/chat/admins`

Get all admins with their state information and last message, ordered by latest message. This endpoint is only available to super admins.

**Requires:** `super_admin` role

**Success Response (200):**
```json
{
  "admins": [
    {
      "id": 1,
      "admin_id": "ADM001",
      "first_name": "John",
      "last_name": "Doe",
      "email": "john.doe@example.com",
      "state": "Maharashtra",
      "district": "Mumbai",
      "is_super_admin": false,
      "last_message": {
        "id": 15,
        "message": "Thank you for the update",
        "created_at": "2024-12-15T10:30:00Z",
        "is_read": true,
        "sender_admin_id": 1
      }
    }
  ],
  "total": 1
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `admins` | array | List of admins |
| `admins[].id` | integer | Admin ID |
| `admins[].admin_id` | string | Admin identifier |
| `admins[].first_name` | string | Admin first name |
| `admins[].last_name` | string | Admin last name |
| `admins[].email` | string | Admin email |
| `admins[].state` | string | State associated with admin |
| `admins[].district` | string | District (optional) |
| `admins[].is_super_admin` | boolean | Whether admin is super admin |
| `admins[].last_message` | object | Last message in conversation (null if no messages) |
| `total` | integer | Total number of admins |

**Error Responses:**

- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: User is not a super admin
- **404 Not Found**: Admin record not found
- **500 Internal Server Error**: Server error

---

#### 3.2. Get Conversation Messages

**GET** `/api/v1/admin/chat/messages/{admin_id}`

Get all messages in a conversation with a specific admin. Super admins can view conversations with any admin, while regular admins can only view conversations with the super admin.

**Requires:** `admin` or `super_admin` role

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `admin_id` | integer | Yes | ID of the admin to get conversation with |

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip |
| `limit` | integer | No | 50 | Maximum number of records to return (1-100) |

**Example Request:**
```
GET /api/v1/admin/chat/messages/2?skip=0&limit=50
```

**Success Response (200):**
```json
[
  {
    "id": 10,
    "message": "Hello, I need assistance with institute management.",
    "sender_admin_id": 2,
    "receiver_admin_id": 1,
    "is_read": true,
    "created_at": "2024-12-15T10:00:00Z",
    "updated_at": "2024-12-15T10:00:00Z"
  },
  {
    "id": 11,
    "message": "I can help you with that. What specific issue are you facing?",
    "sender_admin_id": 1,
    "receiver_admin_id": 2,
    "is_read": true,
    "created_at": "2024-12-15T10:05:00Z",
    "updated_at": "2024-12-15T10:05:00Z"
  }
]
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `id` | integer | Message ID |
| `message` | string | Message content |
| `sender_admin_id` | integer | ID of the admin who sent the message |
| `receiver_admin_id` | integer | ID of the admin who received the message |
| `is_read` | boolean | Whether the message has been read |
| `created_at` | datetime | Message creation timestamp |
| `updated_at` | datetime | Message last update timestamp |

**Note:** Messages are automatically marked as read when retrieved.

**Error Responses:**

- **400 Bad Request**: Invalid request
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Regular admin trying to view conversation with non-super-admin
- **404 Not Found**: Admin record or target admin not found
- **500 Internal Server Error**: Server error

---

#### 3.3. Get My Conversation (Regular Admin)

**GET** `/api/v1/admin/chat/conversation`

Get conversation with super admin. This endpoint is for regular admins to view their conversation with the super admin. Super admins should use `/chat/messages/{admin_id}` instead.

**Requires:** `admin` role (not super_admin)

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip |
| `limit` | integer | No | 50 | Maximum number of records to return (1-100) |

**Example Request:**
```
GET /api/v1/admin/chat/conversation?skip=0&limit=50
```

**Success Response (200):**
```json
[
  {
    "id": 10,
    "message": "Hello, I need assistance with institute management.",
    "sender_admin_id": 2,
    "receiver_admin_id": 1,
    "is_read": true,
    "created_at": "2024-12-15T10:00:00Z",
    "updated_at": "2024-12-15T10:00:00Z"
  }
]
```

**Response Format:** Same as [Get Conversation Messages](#32-get-conversation-messages)

**Error Responses:**

- **400 Bad Request**: Super admin trying to use this endpoint (should use `/chat/messages/{admin_id}`)
- **401 Unauthorized**: Missing or invalid authentication token
- **404 Not Found**: Admin record or super admin not found
- **500 Internal Server Error**: Server error

---

#### 3.4. Send Message

**POST** `/api/v1/admin/chat/messages/send`

Send a message to another admin. Super admins can send messages to any admin, while regular admins can only send messages to the super admin.

**Requires:** `admin` or `super_admin` role

**Request Body:**
```json
{
  "receiver_admin_id": 2,
  "message": "Hello, I need assistance with institute management."
}
```

**Request Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `receiver_admin_id` | integer | Yes | ID of the admin to send message to |
| `message` | string | Yes | Message content |

**Success Response (201):**
```json
{
  "id": 12,
  "message": "Hello, I need assistance with institute management.",
  "sender_admin_id": 1,
  "receiver_admin_id": 2,
  "is_read": false,
  "created_at": "2024-12-15T10:30:00Z",
  "updated_at": "2024-12-15T10:30:00Z"
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `id` | integer | Message ID |
| `message` | string | Message content |
| `sender_admin_id` | integer | ID of the admin who sent the message |
| `receiver_admin_id` | integer | ID of the admin who received the message |
| `is_read` | boolean | Whether the message has been read (initially false) |
| `created_at` | datetime | Message creation timestamp |
| `updated_at` | datetime | Message last update timestamp |

**Error Responses:**

- **400 Bad Request**: Invalid request data
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Regular admin trying to send message to non-super-admin
- **404 Not Found**: Admin record or receiver admin not found
- **500 Internal Server Error**: Server error

---

## Data Models

### User Roles

| Role | Value | Level | Description |
|------|-------|-------|-------------|
| Student | `student` | 5 | Lowest level - can view own data and use chat |
| Teacher | `teacher` | 4 | Can manage students and upload marks/attendance |
| Institute | `institute` | 3 | Can manage teachers, subjects, and academic years |
| Admin | `admin` | 2 | State-level administrator |
| Super Admin | `super_admin` | 1 | Highest level - full system access |

### Priority Levels

| Priority | Value | Description |
|----------|-------|-------------|
| Low | `low` | Low priority notification |
| Medium | `medium` | Normal priority (default) |
| High | `high` | High priority notification |
| Urgent | `urgent` | Urgent priority notification |

---

## Error Handling

### Common HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Invalid input data |
| 401 | Unauthorized - Invalid or missing authentication |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 422 | Validation Error - Invalid request body |
| 500 | Internal Server Error |

### Validation Error Response (422)

```json
{
  "detail": [
    {
      "loc": ["body", "title"],
      "msg": "field required",
      "type": "value_error.missing"
    },
    {
      "loc": ["body", "target_roles"],
      "msg": "ensure this value has at least 1 items",
      "type": "value_error.list.min_items"
    }
  ]
}
```

### Standard Error Response

```json
{
  "detail": "Error message description"
}
```

---

## Examples

### Example 1: Send Notification to Multiple Roles

```bash
curl -X POST "http://localhost:8000/api/v1/notifications" \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "System Maintenance",
    "message": "The system will be under maintenance on December 20th from 2 AM to 4 AM.",
    "target_roles": ["student", "teacher", "institute"],
    "priority_level": "high"
  }'
```

### Example 2: Get Notifications for Current User

```bash
curl -X GET "http://localhost:8000/api/v1/notifications?skip=0&limit=20" \
  -H "Authorization: Bearer <access_token>"
```

### Example 3: Chat with AI Assistant

```bash
curl -X POST "http://localhost:8000/api/v1/chat/" \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is my attendance percentage?",
    "past_messages": []
  }'
```

### Example 4: Send Admin Chat Message

```bash
curl -X POST "http://localhost:8000/api/v1/admin/chat/messages/send" \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "receiver_admin_id": 2,
    "message": "Please review the institute registration request."
  }'
```

---

## Notes

1. **Notifications**: Notifications are role-based. When sending a notification, specify which roles should receive it. Users will only see notifications where their role is included in the `target_roles` array.

2. **Student Chat**: The AI assistant uses Google's Gemini API. Ensure `GEMINI_API_KEY` is configured in your environment variables.

3. **Admin Chat**: 
   - Regular admins can only communicate with the super admin
   - Super admins can communicate with any admin
   - Messages are automatically marked as read when retrieved

4. **Pagination**: Most list endpoints support pagination using `skip` and `limit` query parameters.

5. **Authentication**: All endpoints except `/api/v1/notifications/roles` require JWT authentication.

---

**Last Updated:** December 2024

