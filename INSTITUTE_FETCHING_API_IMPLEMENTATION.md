# Institute Fetching API Implementation

## Summary

Implemented a comprehensive institute fetching API for super admin users with proper filtering by state and district.

---

## New API Endpoint

### GET `/api/v1/rbac/super-admin/institutes`

**Purpose:** List all institutes with filtering by state, district, institute type, and active status

**Authentication:** Requires super admin role

**Query Parameters:**
- `state` (string, optional) - Filter by state name
- `district` (string, optional) - Filter by district name
- `institute_type` (string, optional) - Filter by institute type: "School" or "College"
- `is_active` (bool, optional) - Filter by active status (true/false)
- `skip` (int, default: 0) - Number of records to skip (for pagination)
- `limit` (int, default: 100, max: 1000) - Maximum number of records to return

**Response:** `InstituteListResponse` object with pagination info

**Example Request:**
```
GET /api/v1/rbac/super-admin/institutes?state=Maharashtra&district=Mumbai&institute_type=School&is_active=true&skip=0&limit=50
Authorization: Bearer <access_token>
```

**Example Response:**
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
      "user_id": "uuid-here",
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

---

## Implementation Details

### 1. Service Layer (`server/app/services/institute_service.py`)

Added new method `get_all_institutes()`:

```python
@staticmethod
def get_all_institutes(
    db: Session,
    state: Optional[str] = None,
    district: Optional[str] = None,
    institute_type: Optional[str] = None,
    is_active: Optional[bool] = None,
    skip: int = 0,
    limit: int = 100
) -> Tuple[List[Institute], int]:
    """Get all institutes with optional filters (for super admin)"""
```

**Features:**
- Filters by state, district, institute_type, and is_active
- Supports pagination with skip and limit
- Returns both the list and total count
- Orders results by creation date (newest first)

### 2. Controller (`server/app/controllers/rbac_controller.py`)

Added endpoint `super_admin_list_institutes()`:
- Requires super admin authentication
- Accepts all filter parameters as query parameters
- Returns paginated response with total count
- Includes comprehensive logging

### 3. Schema (`server/app/schemas/institute.py`)

Added new response schema `InstituteListResponse`:

```python
class InstituteListResponse(BaseModel):
    """Schema for paginated list of institutes"""
    institutes: List[InstituteResponse]
    total: int
    skip: int
    limit: int
```

---

## Filtering Capabilities

### State Filter
- Filter institutes by state name (exact match)
- Example: `?state=Maharashtra`

### District Filter
- Filter institutes by district name (exact match)
- Can be combined with state filter
- Example: `?state=Maharashtra&district=Mumbai`

### Institute Type Filter
- Filter by "School" or "College"
- Example: `?institute_type=School`

### Active Status Filter
- Filter by active/inactive status
- Example: `?is_active=true`

### Combined Filters
All filters can be combined:
```
?state=Maharashtra&district=Mumbai&institute_type=School&is_active=true
```

---

## Pagination

The endpoint supports pagination:
- `skip`: Number of records to skip (default: 0)
- `limit`: Maximum records to return (default: 100, max: 1000)
- Response includes `total` count for calculating total pages

**Example:**
```
GET /api/v1/rbac/super-admin/institutes?skip=50&limit=25
```

---

## Comparison with Existing Endpoint

### Existing: `/api/v1/admin/institutes`
- **Access:** Admin users only
- **State Filter:** Automatically uses admin's state (cannot be changed)
- **District Filter:** ✅ Supported
- **Institute Type Filter:** ✅ Supported
- **Active Filter:** ❌ Not supported
- **Response:** List only (no pagination info)

### New: `/api/v1/rbac/super-admin/institutes`
- **Access:** Super admin users only
- **State Filter:** ✅ Fully configurable
- **District Filter:** ✅ Fully configurable
- **Institute Type Filter:** ✅ Supported
- **Active Filter:** ✅ Supported
- **Response:** Paginated with total count

---

## Security

1. **Authentication:** Requires super admin role via `require_super_admin` dependency
2. **Authorization:** Only super admins can access all institutes across all states
3. **Input Validation:** All query parameters are validated
4. **SQL Injection Protection:** Uses SQLAlchemy ORM with parameterized queries

---

## Usage Examples

### Get all institutes in Maharashtra
```
GET /api/v1/rbac/super-admin/institutes?state=Maharashtra
```

### Get all schools in Mumbai district
```
GET /api/v1/rbac/super-admin/institutes?state=Maharashtra&district=Mumbai&institute_type=School
```

### Get all active colleges
```
GET /api/v1/rbac/super-admin/institutes?institute_type=College&is_active=true
```

### Get first page of results
```
GET /api/v1/rbac/super-admin/institutes?skip=0&limit=50
```

### Get second page of results
```
GET /api/v1/rbac/super-admin/institutes?skip=50&limit=50
```

---

## Files Modified

1. **`server/app/services/institute_service.py`**
   - Added `get_all_institutes()` method with filtering support

2. **`server/app/controllers/rbac_controller.py`**
   - Added `super_admin_list_institutes()` endpoint
   - Updated imports to include `InstituteListResponse`

3. **`server/app/schemas/institute.py`**
   - Added `InstituteListResponse` schema
   - Updated imports to include `List` type

---

## Testing Recommendations

1. **Test State Filtering:**
   - Request with valid state
   - Request with invalid state (should return empty list)
   - Request with multiple states (should only match exact)

2. **Test District Filtering:**
   - Request with state and district
   - Request with district only
   - Request with invalid district

3. **Test Combined Filters:**
   - Combine state, district, type, and active filters
   - Verify results match all criteria

4. **Test Pagination:**
   - Test skip and limit parameters
   - Verify total count is accurate
   - Test edge cases (skip > total, limit = 0, etc.)

5. **Test Authorization:**
   - Verify non-super-admin users cannot access
   - Verify super admin can access

---

## Next Steps

1. **Client Integration:** Update frontend to use this new endpoint
2. **Search Functionality:** Consider adding search by name/code
3. **Sorting:** Add sorting options (by name, created_at, etc.)
4. **Caching:** Consider caching for frequently accessed states/districts
5. **Documentation:** Update API documentation with this endpoint

