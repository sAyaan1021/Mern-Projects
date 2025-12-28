# Attendance System Implementation Plan

## Overview

This document outlines the complete implementation plan for a date-wise attendance tracking system for students. The system will be modeled after the existing marks system and will support daily attendance tracking, subject-wise attendance, bulk uploads, and automatic aggregate calculations.

---

## Implementation Phases

### Phase 1: Database Model & Schema Design
### Phase 2: Service Layer Implementation
### Phase 3: API Controller & Endpoints
### Phase 4: Aggregate Calculation & Updates
### Phase 5: Bulk Upload & CSV Support
### Phase 6: Reports & Analytics
### Phase 7: Testing & Documentation

---

## Phase 1: Database Model & Schema Design

### 1.1 Create Attendance Model (`app/models/student_attendance.py`)

**Purpose**: Store individual attendance records for students

**Key Features**:
- Date-wise attendance tracking
- Subject-wise attendance (optional - can be null for general attendance)
- Status tracking (Present, Absent, Late, Excused)
- Academic year and class context
- Teacher who marked attendance

**Model Structure**:
```python
class StudentAttendance(BaseModel):
    __tablename__ = "student_attendance"
    
    # Attendance Information
    attendance_date = Column(Date, nullable=False, index=True)  # Date of attendance
    status = Column(String(20), nullable=False)  # "Present", "Absent", "Late", "Excused"
    is_present = Column(Boolean, default=True, nullable=False)  # Calculated from status
    remarks = Column(Text, nullable=True)  # Teacher remarks
    
    # Optional: Subject-wise attendance
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=True, index=True)
    
    # Relationships
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, index=True)
    academic_year_id = Column(Integer, ForeignKey("academic_years.id"), nullable=False, index=True)
    teacher_id = Column(Integer, ForeignKey("teachers.id"), nullable=True, index=True)
    institute_id = Column(Integer, ForeignKey("institutes.id"), nullable=False, index=True)
    
    # Unique constraint: Prevent duplicate attendance for same student, date, subject (if subject-wise)
    __table_args__ = (
        UniqueConstraint('student_id', 'attendance_date', 'subject_id', 
                        name='unique_student_date_subject_attendance'),
    )
```

**Key Design Decisions**:
- `subject_id` is nullable to support both general (class-level) and subject-wise attendance
- `is_present` boolean for quick filtering (Present/Excused = True, Absent/Late = False)
- Unique constraint prevents duplicate entries for same student+date+subject combination
- Indexed fields for performance on common queries

---

### 1.2 Create Attendance Schemas (`app/schemas/student_attendance.py`)

**Schemas to Create**:

1. **StudentAttendanceBase**: Base schema with common fields
2. **StudentAttendanceCreate**: For creating single attendance record
3. **StudentAttendanceBulkCreate**: For bulk uploads
4. **StudentAttendanceUpdate**: For updating attendance records
5. **StudentAttendanceResponse**: Full response with relationships
6. **StudentAttendanceSummary**: Summary for lists
7. **AttendanceByDate**: Grouped by date
8. **AttendanceBySubject**: Grouped by subject
9. **AttendanceStatistics**: Statistics and aggregates
10. **StudentAttendanceReport**: Complete attendance report

**Example Schema Structure**:
```python
class StudentAttendanceCreate(BaseModel):
    student_id: int
    attendance_date: date
    status: str  # "Present", "Absent", "Late", "Excused"
    subject_id: Optional[int] = None  # Optional for subject-wise attendance
    academic_year_id: int
    remarks: Optional[str] = None

class AttendanceStatistics(BaseModel):
    total_days: int
    present_days: int
    absent_days: int
    late_days: int
    excused_days: int
    attendance_percentage: float
    consecutive_absent_days: int
    last_attendance_date: Optional[date]
```

---

### 1.3 Update Existing Models

**Update `app/models/student.py`**:
- Add relationship: `attendance = relationship("StudentAttendance", back_populates="student")`

**Update `app/models/institute.py`**:
- Add relationship: `student_attendance = relationship("StudentAttendance", back_populates="institute")`

**Update `app/models/teacher.py`**:
- Add relationship: `marked_attendance = relationship("StudentAttendance", back_populates="teacher")`

**Update `app/models/subject.py`** (if exists):
- Add relationship: `attendance = relationship("StudentAttendance", back_populates="subject")`

**Update `app/models/academic_year.py`**:
- Add relationship: `attendance = relationship("StudentAttendance", back_populates="academic_year")`

---

## Phase 2: Service Layer Implementation

### 2.1 Create Attendance Service (`app/services/student_attendance_service.py`)

**Core Methods to Implement**:

#### 2.1.1 Basic CRUD Operations
- `create_attendance()`: Create single attendance record
- `create_attendance_bulk()`: Bulk create attendance records
- `update_attendance()`: Update attendance record
- `delete_attendance()`: Delete attendance record
- `get_by_id()`: Get attendance by ID
- `get_student_attendance()`: Get all attendance for a student with filters

#### 2.1.2 Query Methods
- `get_attendance_by_date()`: Get attendance for a specific date
- `get_attendance_by_date_range()`: Get attendance for date range
- `get_attendance_by_subject()`: Get subject-wise attendance
- `get_class_attendance()`: Get attendance for entire class on a date
- `get_student_attendance_statistics()`: Calculate attendance statistics

#### 2.1.3 Calculation Methods
- `_calculate_attendance_percentage()`: Calculate percentage from present/absent counts
- `_update_student_aggregate_attendance()`: Update student's aggregate_attendance field
- `_update_institute_aggregate_attendance()`: Update institute aggregate fields
- `_update_teacher_aggregate_attendance()`: Update teacher's average student attendance

#### 2.1.4 Validation Methods
- `validate_teacher_access()`: Check if teacher can mark attendance for student
- `validate_attendance_date()`: Ensure date is valid (not future, within academic year)
- `validate_status()`: Ensure status is valid

**Service Structure**:
```python
class StudentAttendanceService:
    """Service layer for StudentAttendance operations"""
    
    VALID_STATUSES = ["Present", "Absent", "Late", "Excused"]
    
    @staticmethod
    def create_attendance(
        db: Session,
        attendance_data: StudentAttendanceCreate,
        teacher_id: int,
        institute_id: int
    ) -> StudentAttendance:
        """Create a single attendance record"""
        # 1. Validate status
        # 2. Validate student exists
        # 3. Validate academic year exists
        # 4. Validate subject (if provided)
        # 5. Validate teacher access
        # 6. Check for duplicate (same student, date, subject)
        # 7. Calculate is_present from status
        # 8. Create attendance record
        # 9. Update aggregates
        # 10. Return created record
    
    @staticmethod
    def _update_student_aggregate_attendance(
        db: Session,
        student_id: int,
        academic_year_id: int
    ):
        """Update student's aggregate_attendance field"""
        # 1. Get all attendance records for student in academic year
        # 2. Calculate total days, present days
        # 3. Calculate percentage
        # 4. Update student.aggregate_attendance
        # 5. Update institute aggregates
        # 6. Update teacher aggregates
```

---

## Phase 3: API Controller & Endpoints

### 3.1 Create Attendance Controller (`app/controllers/attendance_controller.py`)

**Endpoints to Implement**:

#### 3.1.1 Teacher Endpoints

**POST `/attendance/mark`**
- Mark single attendance record
- Requires: Teacher role
- Body: `StudentAttendanceCreate`
- Response: `StudentAttendanceResponse`

**POST `/attendance/mark-bulk`**
- Mark attendance for multiple students
- Requires: Teacher role
- Body: `StudentAttendanceBulkCreate`
- Response: `List[StudentAttendanceResponse]`

**POST `/attendance/mark-class`**
- Mark attendance for entire class on a date
- Requires: Teacher role
- Body: Class attendance data (date, academic_year_id, subject_id optional, students list)
- Response: `List[StudentAttendanceResponse]`

**POST `/attendance/upload-csv`**
- Upload attendance from CSV file
- Requires: Teacher role
- File: CSV with attendance data
- Response: `List[StudentAttendanceResponse]`

**GET `/attendance/generate-csv-template`**
- Generate CSV template for attendance upload
- Requires: Teacher role
- Query params: academic_year_id, subject_id (optional), class_name (optional)
- Response: CSV file download

**PUT `/attendance/{attendance_id}`**
- Update attendance record
- Requires: Teacher role
- Body: `StudentAttendanceUpdate`
- Response: `StudentAttendanceResponse`

**DELETE `/attendance/{attendance_id}`**
- Delete attendance record
- Requires: Teacher role
- Response: 204 No Content

**GET `/attendance/student/{student_id}`**
- Get all attendance for a student
- Requires: Teacher role
- Query params: academic_year_id, subject_id, start_date, end_date
- Response: `List[StudentAttendanceResponse]`

**GET `/attendance/class/{class_name}`**
- Get attendance for entire class
- Requires: Teacher role
- Query params: date, start_date, end_date, subject_id
- Response: `List[StudentAttendanceResponse]`

**GET `/attendance/date/{date}`**
- Get attendance for a specific date
- Requires: Teacher role
- Query params: subject_id, academic_year_id
- Response: `List[StudentAttendanceResponse]`

**GET `/attendance/statistics/student/{student_id}`**
- Get attendance statistics for a student
- Requires: Teacher role
- Query params: academic_year_id, subject_id, start_date, end_date
- Response: `AttendanceStatistics`

#### 3.1.2 Student Endpoints

**GET `/attendance/my-attendance`**
- Get own attendance records
- Requires: Student role
- Query params: academic_year_id, subject_id, start_date, end_date
- Response: `List[StudentAttendanceResponse]`

**GET `/attendance/my-attendance/statistics`**
- Get own attendance statistics
- Requires: Student role
- Query params: academic_year_id, subject_id, start_date, end_date
- Response: `AttendanceStatistics`

**GET `/attendance/my-attendance/report`**
- Get complete attendance report
- Requires: Student role
- Query params: academic_year_id
- Response: `StudentAttendanceReport`

---

## Phase 4: Aggregate Calculation & Updates

### 4.1 Student Aggregate Attendance

**Update Logic**:
- When attendance record is created/updated/deleted
- Calculate: `(present_days / total_days) * 100`
- Update `Student.aggregate_attendance` field
- Handle edge cases: no attendance records, all present, all absent

**Implementation**:
```python
@staticmethod
def _update_student_aggregate_attendance(
    db: Session,
    student_id: int,
    academic_year_id: int
):
    """Update student's aggregate attendance percentage"""
    # Get all attendance records for student in academic year
    attendance_records = db.query(StudentAttendance).filter(
        StudentAttendance.student_id == student_id,
        StudentAttendance.academic_year_id == academic_year_id
    ).all()
    
    if not attendance_records:
        # No attendance records, set to 0 or leave as is
        return
    
    # Calculate statistics
    total_days = len(attendance_records)
    present_days = sum(1 for a in attendance_records if a.is_present)
    attendance_percentage = (present_days / total_days) * 100 if total_days > 0 else 0.0
    
    # Update student record
    student = db.query(Student).filter(Student.id == student_id).first()
    if student:
        student.aggregate_attendance = round(attendance_percentage, 2)
        db.commit()
    
    # Update institute aggregates
    StudentAttendanceService._update_institute_aggregate_attendance(
        db, student.institute_id
    )
```

### 4.2 Institute Aggregate Attendance

**Update Logic**:
- Calculate sum and average of all students' aggregate attendance
- Update `Institute.total_students_aggregate_attendance`
- Update `Institute.average_students_aggregate_attendance`

### 4.3 Teacher Aggregate Attendance

**Update Logic**:
- Calculate average attendance of all assigned students
- Update `Teacher.average_student_attendance`

---

## Phase 5: Bulk Upload & CSV Support

### 5.1 CSV Template Format

**Columns**:
- `student_id` (required)
- `student_name` (for reference, ignored)
- `enrollment_number` (for reference, ignored)
- `attendance_date` (required, format: YYYY-MM-DD)
- `status` (required: Present/Absent/Late/Excused)
- `subject_id` (optional)
- `academic_year_id` (required)
- `remarks` (optional)

**Template Generation**:
- Pre-fill: student_id, student_name, enrollment_number, academic_year_id, subject_id (if provided)
- Empty: attendance_date, status, remarks (teacher fills)

### 5.2 CSV Upload Processing

**Steps**:
1. Read CSV file
2. Validate each row
3. Create attendance records
4. Handle errors gracefully (continue on error, collect error messages)
5. Return list of created records + error summary

**Error Handling**:
- Missing required fields
- Invalid date format
- Invalid status
- Duplicate entries
- Student not found
- Invalid academic year

---

## Phase 6: Reports & Analytics

### 6.1 Student Attendance Report

**Components**:
- Student information
- Academic year
- Date range
- Overall statistics (total days, present, absent, percentage)
- Daily attendance breakdown
- Subject-wise breakdown (if subject-wise tracking)
- Attendance trends (monthly/weekly)
- Consecutive absent days
- Attendance calendar view

### 6.2 Class Attendance Report

**Components**:
- Class information
- Date range
- Overall class statistics
- Student-wise breakdown
- Attendance percentage distribution
- Students with low attendance (< 75%)
- Daily attendance summary

### 6.3 Attendance Statistics

**Metrics to Calculate**:
- Total days
- Present days
- Absent days
- Late days
- Excused days
- Attendance percentage
- Consecutive absent days
- Best attendance month
- Worst attendance month
- Attendance trend (improving/declining)

---

## Phase 7: Testing & Documentation

### 7.1 Unit Tests

**Test Cases**:
- Create attendance record
- Update attendance record
- Delete attendance record
- Bulk create attendance
- CSV upload
- Aggregate calculation
- Duplicate prevention
- Validation (invalid status, future date, etc.)
- Teacher access validation

### 7.2 Integration Tests

**Test Cases**:
- End-to-end attendance marking flow
- Aggregate updates after attendance changes
- Report generation
- CSV template generation and upload

### 7.3 API Documentation

**Update**:
- `API_DOCUMENTATION.md` with attendance endpoints
- Swagger/OpenAPI documentation
- Example requests and responses

---

## Implementation Checklist

### Phase 1: Database & Schemas
- [ ] Create `app/models/student_attendance.py`
- [ ] Create `app/schemas/student_attendance.py`
- [ ] Update `app/models/student.py` (add relationship)
- [ ] Update `app/models/institute.py` (add relationship)
- [ ] Update `app/models/teacher.py` (add relationship)
- [ ] Update `app/models/subject.py` (add relationship if exists)
- [ ] Update `app/models/academic_year.py` (add relationship)
- [ ] Update `app/models/__init__.py` (export new model)

### Phase 2: Service Layer
- [ ] Create `app/services/student_attendance_service.py`
- [ ] Implement `create_attendance()`
- [ ] Implement `create_attendance_bulk()`
- [ ] Implement `update_attendance()`
- [ ] Implement `delete_attendance()`
- [ ] Implement `get_student_attendance()`
- [ ] Implement `get_attendance_by_date()`
- [ ] Implement `get_attendance_by_date_range()`
- [ ] Implement `get_attendance_statistics()`
- [ ] Implement `_update_student_aggregate_attendance()`
- [ ] Implement `_update_institute_aggregate_attendance()`
- [ ] Implement `_update_teacher_aggregate_attendance()`
- [ ] Implement validation methods

### Phase 3: API Controller
- [ ] Create `app/controllers/attendance_controller.py`
- [ ] Implement teacher endpoints (mark, mark-bulk, mark-class, upload-csv, etc.)
- [ ] Implement student endpoints (my-attendance, statistics, report)
- [ ] Add error handling
- [ ] Add authentication/authorization

### Phase 4: Aggregate Updates
- [ ] Implement aggregate calculation logic
- [ ] Test aggregate updates on create/update/delete
- [ ] Ensure proper transaction handling

### Phase 5: CSV Support
- [ ] Implement CSV template generation
- [ ] Implement CSV upload parsing
- [ ] Add CSV validation
- [ ] Test CSV upload with various scenarios

### Phase 6: Reports
- [ ] Implement student attendance report
- [ ] Implement class attendance report
- [ ] Implement statistics calculation
- [ ] Add date range filtering

### Phase 7: Integration
- [ ] Register router in `app/main.py`
- [ ] Update API documentation
- [ ] Write unit tests
- [ ] Write integration tests
- [ ] Test end-to-end flows

---

## Database Migration

**Migration Steps**:
1. Create migration for `student_attendance` table
2. Add foreign key constraints
3. Add indexes for performance
4. Add unique constraint
5. Test migration on development database

**Migration Command** (if using Alembic):
```bash
alembic revision --autogenerate -m "Add student_attendance table"
alembic upgrade head
```

---

## File Structure

```
app/
├── models/
│   └── student_attendance.py          # NEW
├── schemas/
│   └── student_attendance.py          # NEW
├── services/
│   └── student_attendance_service.py  # NEW
├── controllers/
│   └── attendance_controller.py       # NEW
└── main.py                             # UPDATE (register router)
```

---

## Key Design Decisions

1. **Subject-wise vs General Attendance**: 
   - Support both by making `subject_id` nullable
   - General attendance: `subject_id = None`
   - Subject-wise: `subject_id` set

2. **Status Values**:
   - Present: Counts as present
   - Absent: Counts as absent
   - Late: Counts as present (but tracked separately)
   - Excused: Counts as present (but tracked separately)

3. **Duplicate Prevention**:
   - Unique constraint on (student_id, attendance_date, subject_id)
   - Prevents marking same student twice on same date for same subject

4. **Aggregate Calculation**:
   - Calculate on every create/update/delete
   - Use transaction to ensure consistency
   - Handle edge cases (no records, division by zero)

5. **Date Validation**:
   - Prevent future dates
   - Optionally validate within academic year date range
   - Allow past dates for backdating

---

## Estimated Timeline

- **Phase 1**: 2-3 hours (Model & Schemas)
- **Phase 2**: 4-5 hours (Service Layer)
- **Phase 3**: 3-4 hours (API Controller)
- **Phase 4**: 2-3 hours (Aggregate Updates)
- **Phase 5**: 2-3 hours (CSV Support)
- **Phase 6**: 3-4 hours (Reports)
- **Phase 7**: 2-3 hours (Testing & Documentation)

**Total Estimated Time**: 18-25 hours

---

## Next Steps

1. Review and approve this implementation plan
2. Start with Phase 1 (Database Model & Schemas)
3. Implement incrementally, testing after each phase
4. Update documentation as you go
5. Deploy to development environment for testing

---

## Notes

- Follow the same patterns as the marks system for consistency
- Ensure proper error handling and validation
- Add comprehensive logging
- Consider performance for bulk operations
- Add database indexes for common query patterns
- Test with realistic data volumes



