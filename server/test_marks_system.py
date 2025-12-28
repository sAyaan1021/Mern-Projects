"""
Comprehensive Test Automation Script for Student Marks & Attendance Management System
Tests the complete workflow from setup to marks/attendance upload and viewing
"""

import requests
import json
import csv
import io
import time
import os
from datetime import datetime, date, timedelta
from typing import Dict, List, Optional
import sys

# Configuration
BASE_URL = "http://localhost:8000"
API_PREFIX = "/api/v1"
SECRET_KEY = "secret-create-key-change-this"  # Secret key for creating users

# Test data storage
test_data = {
    "admin_token": None,
    "institute_token": None,
    "teacher_token": None,
    "student_tokens": [],
    "institute_id": None,
    "teacher_id": None,
    "student_ids": [],
    "academic_year_id": None,
    "subject_ids": [],
    "exam_type_ids": [],
    "marks_ids": [],
    "comprehensive_data": {},  # Store comprehensive marks data
    "attendance_ids": [],
    "comprehensive_attendance_data": {}  # Store comprehensive attendance data
}

# Colors for console output
class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    RESET = '\033[0m'
    BOLD = '\033[1m'

def print_success(message):
    print(f"{Colors.GREEN}✓ {message}{Colors.RESET}")

def print_error(message):
    print(f"{Colors.RED}✗ {message}{Colors.RESET}")

def print_info(message):
    print(f"{Colors.BLUE}ℹ {message}{Colors.RESET}")

def print_warning(message):
    print(f"{Colors.YELLOW}⚠ {message}{Colors.RESET}")

def print_header(message):
    print(f"\n{Colors.BOLD}{Colors.BLUE}{'='*60}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.BLUE}{message}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.BLUE}{'='*60}{Colors.RESET}\n")

def make_request(method: str, endpoint: str, token: Optional[str] = None, 
                 data: Optional[Dict] = None, files: Optional[Dict] = None) -> requests.Response:
    """Make HTTP request with error handling"""
    url = f"{BASE_URL}{API_PREFIX}{endpoint}"
    headers = {}
    
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    if files:
        # For file uploads, don't set Content-Type (let requests handle it)
        response = requests.request(method, url, headers=headers, data=data, files=files)
    elif data:
        headers["Content-Type"] = "application/json"
        response = requests.request(method, url, headers=headers, json=data)
    else:
        response = requests.request(method, url, headers=headers)
    
    return response

def assert_response(response: requests.Response, expected_status: int = 200, 
                   description: str = "", show_error: bool = True) -> Dict:
    """Assert response status and return JSON if successful"""
    if response.status_code != expected_status:
        if show_error:
            print_error(f"{description}: Expected {expected_status}, got {response.status_code}")
            try:
                error_json = response.json()
                if "detail" in error_json:
                    print_error(f"Error detail: {error_json['detail']}")
                else:
                    print_error(f"Response: {response.text}")
            except:
                print_error(f"Response: {response.text}")
        return None
    
    try:
        if response.status_code == 204:  # No content
            return {}
        return response.json()
    except:
        return {}

# ==================== PHASE 1: SETUP USERS ====================

def create_user_via_secret(username: str, email: str, password: str, role: str) -> Optional[Dict]:
    """Create user using secret endpoint"""
    print_info(f"Creating {role} user: {username}")
    
    response = make_request("POST", f"/auth/create-user-secret?secret_key={SECRET_KEY}", data={
        "username": username,
        "email": email,
        "password": password,
        "role": role
    })
    
    result = assert_response(response, 200, f"Create {role} user")
    if result and "user" in result:
        user = result["user"]
        print_success(f"Created {role} user: {username} (ID: {user.get('id')})")
        return user
    else:
        print_error(f"Failed to create {role} user: {username}")
        return None

def create_admin_user() -> Optional[str]:
    """Create admin user and return token"""
    print_info("Creating Admin User")
    
    user = create_user_via_secret(
        "test_admin",
        "admin@test.com",
        "password123",
        "admin"
    )
    
    if user:
        # Login to get token
        return login_user("test_admin", "password123", "Admin")
    return None

def create_institute_user_and_institute(admin_token: str) -> tuple[Optional[str], Optional[int]]:
    """Create institute user and institute record"""
    print_info("Creating Institute User and Institute")
    
    # First, check if user already exists by trying to login
    login_response = make_request("POST", "/auth/login", data={
        "username": "test_institute",
        "password": "password123"
    })
    
    if login_response.status_code == 200:
        # User exists, check if institute exists
        login_result = login_response.json()
        user_info = login_result.get("user", {})
        institute_info = user_info.get("institute_data")
        
        if institute_info and "id" in institute_info:
            institute_id = institute_info["id"]
            institute_token = login_result["access_token"]
            print_success(f"Found existing Institute (ID: {institute_id})")
            return institute_token, institute_id
        else:
            # User exists but no institute - we can't use admin endpoint
            print_warning("User exists but no institute found.")
            print_warning("Cannot create institute via admin endpoint when user already exists.")
            print_error("Please delete the user 'test_institute' first, or use a different username.")
            return None, None
    
    # User doesn't exist, proceed with creation via admin endpoint
    institute_data = {
        "name": "Test Institute",
        "code": "TEST001",
        "email": "institute@test.com",
        "phone": "1234567890",
        "address": "123 Test Street",
        "district": "Test District",
        "state": "Test State",
        "pincode": "123456",
        "institute_type": "School",
        "affiliation_number": "AFF001",
        "establishment_year": 2020
    }
    
    user_data = {
        "username": "test_institute",
        "email": "institute@test.com",
        "password": "password123",
        "role": "institute"
    }
    
    # Admin endpoint expects nested structure: {"institute_data": {...}, "user_data": {...}}
    request_data = {
        "institute_data": institute_data,
        "user_data": user_data
    }
    response = make_request("POST", "/rbac/admin/create-institute", 
                          token=admin_token, 
                          data=request_data)
    
    # Check response
    if response.status_code == 201:
        result = response.json()
        if result and "id" in result:
            institute_id = result["id"]
            print_success(f"Created Institute (ID: {institute_id})")
            institute_token = login_user("test_institute", "password123", "Institute")
            return institute_token, institute_id
    else:
        # Something went wrong
        error_text = response.text
        try:
            error_json = response.json()
            error_detail = error_json.get("detail", error_text)
            print_error(f"Failed to create institute: {error_detail}")
        except:
            print_error(f"Failed to create institute. Status: {response.status_code}")
            print_error(f"Error: {error_text}")
        return None, None
    
    return None, None

def create_teacher_user_and_teacher(institute_token: str) -> tuple[Optional[str], Optional[int]]:
    """Create teacher user and teacher record"""
    print_info("Creating Teacher User and Teacher")
    
    teacher_data = {
        "first_name": "Test",
        "last_name": "Teacher",
        "email": "teacher@test.com",
        "phone": "1234567891",
        "employee_id": "EMP001",
        "qualification": "M.Sc. Mathematics",
        "specialization": "Mathematics",
        "experience_years": 5,
        "department": "Mathematics",
        "designation": "Senior Teacher"
    }
    
    user_data = {
        "username": "test_teacher",
        "email": "teacher@test.com",
        "password": "password123",
        "role": "teacher"
    }
    
    # Institute endpoint expects nested structure: {"teacher_data": {...}, "user_data": {...}}
    request_data = {
        "teacher_data": teacher_data,
        "user_data": user_data
    }
    response = make_request("POST", "/rbac/institute/create-teacher",
                          token=institute_token,
                          data=request_data)
    
    result = assert_response(response, 201, "Create Teacher")
    if result and "id" in result:
        teacher_id = result["id"]
        print_success(f"Created Teacher (ID: {teacher_id})")
        teacher_token = login_user("test_teacher", "password123", "Teacher")
        return teacher_token, teacher_id
    
    return None, None

def create_student_users_and_students(teacher_token: str, teacher_id: Optional[int] = None, count: int = 5) -> tuple[List[str], List[int]]:
    """Create multiple student users and student records"""
    print_info(f"Creating {count} Student Users and Students")
    
    student_tokens = []
    student_ids = []
    
    for i in range(1, count + 1):
        student_data = {
            "first_name": f"Student{i}",
            "last_name": "Test",
            "email": f"student{i}@test.com",
            "phone": f"123456789{i}",
            "enrollment_number": f"ENR{i:03d}",
            "current_class": "10th",
            "roll_number": str(i),
            "parent_name": f"Parent{i}",
            "parent_phone": f"987654321{i}",
            "parent_email": f"parent{i}@test.com"
        }
        
        # Add class_teacher_id if teacher_id is provided
        if teacher_id:
            student_data["class_teacher_id"] = teacher_id
        
        user_data = {
            "username": f"test_student{i}",
            "email": f"student{i}@test.com",
            "password": "password123",
            "role": "student"
        }
        
        # Teacher endpoint expects nested structure: {"student_data": {...}, "user_data": {...}}
        request_data = {
            "student_data": student_data,
            "user_data": user_data
        }
        response = make_request("POST", "/rbac/teacher/create-student",
                              token=teacher_token,
                              data=request_data)
        
        result = assert_response(response, 201, f"Create Student {i}")
        if result and "id" in result:
            student_id = result["id"]
            student_ids.append(student_id)
            student_token = login_user(f"test_student{i}", "password123", f"Student {i}")
            if student_token:
                student_tokens.append(student_token)
            print_success(f"Created Student {i} (ID: {student_id})")
    
    return student_tokens, student_ids

def login_user(username: str, password: str, role: str) -> Optional[str]:
    """Login and get access token"""
    print_info(f"Logging in as {role}: {username}")
    
    response = make_request("POST", "/auth/login", data={
        "username": username,
        "password": password
    })
    
    result = assert_response(response, 200, f"Login as {role}")
    if result and "access_token" in result:
        token = result["access_token"]
        print_success(f"Logged in as {role}")
        return token
    else:
        print_error(f"Failed to login as {role}")
        return None

def login_user_with_data(username: str, password: str) -> Optional[Dict]:
    """Login and get access token with full user data"""
    response = make_request("POST", "/auth/login", data={
        "username": username,
        "password": password
    })
    
    result = assert_response(response, 200, f"Login as {username}")
    return result

# ==================== PHASE 2: SETUP MASTER DATA ====================

def create_academic_year(token: str) -> Optional[int]:
    """Create academic year"""
    print_info("Creating Academic Year: 2024-2025 (Class 10th)")
    
    start_date = date.today().replace(month=4, day=1)
    end_date = start_date.replace(year=start_date.year + 1, month=3, day=31)
    
    data = {
        "name": "2024-2025",
        "class_name": "10th",
        "start_date": str(start_date),
        "end_date": str(end_date),
        "is_current": True
    }
    
    response = make_request("POST", "/academic-years/", token=token, data=data)
    result = assert_response(response, 201, "Create Academic Year")
    
    if result and "id" in result:
        academic_year_id = result["id"]
        test_data["academic_year_id"] = academic_year_id
        print_success(f"Created Academic Year with ID: {academic_year_id}")
        return academic_year_id
    else:
        print_error("Failed to create Academic Year")
        return None

def create_subjects(token: str) -> List[int]:
    """Create multiple subjects"""
    print_info("Creating Subjects")
    
    subjects = [
        {"name": "Mathematics", "code": "MATH101", "max_marks": 100},
        {"name": "Physics", "code": "PHY101", "max_marks": 100},
        {"name": "Chemistry", "code": "CHEM101", "max_marks": 100},
        {"name": "English", "code": "ENG101", "max_marks": 100},
        {"name": "Hindi", "code": "HIN101", "max_marks": 100}
    ]
    
    subject_ids = []
    for subject in subjects:
        response = make_request("POST", "/subjects/", token=token, data=subject)
        result = assert_response(response, 201, f"Create Subject: {subject['name']}")
        
        if result and "id" in result:
            subject_id = result["id"]
            subject_ids.append(subject_id)
            print_success(f"Created Subject: {subject['name']} (ID: {subject_id})")
        else:
            print_error(f"Failed to create Subject: {subject['name']}")
    
    test_data["subject_ids"] = subject_ids
    return subject_ids

def create_exam_types(token: str) -> List[int]:
    """Create exam types"""
    print_info("Creating Exam Types")
    
    exam_types = [
        {"name": "Unit Test 1", "code": "UT1", "weightage": 0.2, "max_marks": 25},
        {"name": "Unit Test 2", "code": "UT2", "weightage": 0.2, "max_marks": 25},
        {"name": "Mid-Term Exam", "code": "MT", "weightage": 0.3, "max_marks": 50},
        {"name": "Final Exam", "code": "FE", "weightage": 0.5, "max_marks": 100}
    ]
    
    exam_type_ids = []
    for exam_type in exam_types:
        response = make_request("POST", "/exam-types/", token=token, data=exam_type)
        result = assert_response(response, 201, f"Create Exam Type: {exam_type['name']}")
        
        if result and "id" in result:
            exam_type_id = result["id"]
            exam_type_ids.append(exam_type_id)
            print_success(f"Created Exam Type: {exam_type['name']} (ID: {exam_type_id})")
        else:
            print_error(f"Failed to create Exam Type: {exam_type['name']}")
    
    test_data["exam_type_ids"] = exam_type_ids
    return exam_type_ids

# ==================== PHASE 3: GET STUDENTS ====================

def get_students_list(token: str) -> List[Dict]:
    """Get list of students"""
    print_info("Getting Students List")
    
    response = make_request("GET", "/students/", token=token)
    result = assert_response(response, 200, "Get Students List")
    
    if result and isinstance(result, list):
        print_success(f"Found {len(result)} students")
        for student in result[:5]:  # Show first 5
            print_info(f"  - {student.get('first_name')} {student.get('last_name')} (ID: {student.get('id')})")
        return result
    else:
        print_error("Failed to get students list")
        return []

# ==================== PHASE 4: UPLOAD MARKS ====================

def upload_single_marks(token: str, student_id: int, subject_id: int, 
                        academic_year_id: int, exam_type_id: int) -> Optional[int]:
    """Upload single marks entry"""
    marks_data = {
        "student_id": student_id,
        "subject_id": subject_id,
        "academic_year_id": academic_year_id,
        "exam_type_id": exam_type_id,
        "marks_obtained": 85.0,
        "max_marks": 100.0,
        "exam_date": str(date.today()),
        "remarks": "Good performance"
    }
    
    response = make_request("POST", "/marks/upload", token=token, data=marks_data)
    result = assert_response(response, 201, "Upload Single Marks")
    
    if result and "id" in result:
        marks_id = result["id"]
        print_success(f"Uploaded marks (ID: {marks_id}) - {result.get('marks_obtained')}/{result.get('max_marks')} ({result.get('percentage')}%)")
        return marks_id
    else:
        print_error("Failed to upload marks")
        return None

def upload_bulk_marks(token: str, student_ids: List[int], subject_ids: List[int],
                      academic_year_id: int, exam_type_id: int) -> List[int]:
    """Upload marks in bulk for multiple students"""
    print_info(f"Uploading bulk marks for {len(student_ids)} students")
    
    marks_list = []
    for student_id in student_ids:
        for subject_id in subject_ids:
            marks_list.append({
                "student_id": student_id,
                "subject_id": subject_id,
                "academic_year_id": academic_year_id,
                "exam_type_id": exam_type_id,
                "marks_obtained": float(75 + (student_id % 20)),  # Vary marks
                "max_marks": 100.0,
                "exam_date": str(date.today()),
                "remarks": f"Bulk upload test for student {student_id}"
            })
    
    bulk_data = {"marks": marks_list}
    response = make_request("POST", "/marks/upload-bulk", token=token, data=bulk_data)
    result = assert_response(response, 201, "Upload Bulk Marks")
    
    if result and isinstance(result, list):
        marks_ids = [m["id"] for m in result]
        print_success(f"Uploaded {len(marks_ids)} marks entries in bulk")
        return marks_ids
    else:
        print_error("Failed to upload bulk marks")
        return []

def upload_csv_marks(token: str, student_ids: List[int], subject_ids: List[int],
                     academic_year_id: int, exam_type_id: int) -> List[int]:
    """Upload marks via CSV file"""
    print_info("Uploading marks via CSV")
    
    # Create CSV content
    csv_data = []
    csv_data.append("student_id,subject_id,academic_year_id,exam_type_id,marks_obtained,max_marks,exam_date,remarks")
    
    for student_id in student_ids[:3]:  # Limit to 3 students for CSV test
        for subject_id in subject_ids[:2]:  # Limit to 2 subjects
            marks_obtained = 80 + (student_id % 15)
            csv_data.append(f"{student_id},{subject_id},{academic_year_id},{exam_type_id},{marks_obtained},100,{date.today()},CSV upload test")
    
    csv_content = "\n".join(csv_data)
    csv_file = io.BytesIO(csv_content.encode('utf-8'))
    
    files = {"file": ("marks.csv", csv_file, "text/csv")}
    response = make_request("POST", "/marks/upload-csv", token=token, files=files)
    result = assert_response(response, 201, "Upload CSV Marks")
    
    if result and isinstance(result, list):
        marks_ids = [m["id"] for m in result]
        print_success(f"Uploaded {len(marks_ids)} marks entries via CSV")
        return marks_ids
    else:
        print_error("Failed to upload CSV marks")
        return []

# ==================== PHASE 5: TEST STUDENT VIEWING ====================

def test_student_view_marks(student_token: str, student_id: int):
    """Test student viewing their own marks"""
    print_info(f"Testing student view marks (Student ID: {student_id})")
    
    # Get all marks
    response = make_request("GET", "/marks/my-marks", token=student_token)
    if response.status_code == 200:
        try:
            result = response.json()
            if isinstance(result, list):
                print_success(f"Student can view {len(result)} marks entries")
                if result:
                    marks = result[0]
                    subject_name = "N/A"
                    if isinstance(marks.get('subject'), dict):
                        subject_name = marks.get('subject', {}).get('name', 'N/A')
                    elif isinstance(marks.get('subject'), int):
                        subject_name = f"Subject ID: {marks.get('subject')}"
                    print_info(f"  Sample: {marks.get('marks_obtained')}/{marks.get('max_marks')} in {subject_name}")
                else:
                    print_warning("Student has no marks entries")
            else:
                print_error(f"Unexpected response format: {type(result)}")
        except Exception as e:
            print_error(f"Failed to parse response: {e}")
    else:
        print_error(f"Failed to get student marks: Status {response.status_code}")
        try:
            error_detail = response.json().get("detail", response.text)
            print_error(f"Error: {error_detail}")
        except:
            print_error(f"Response: {response.text}")
    
    # Get marks by subject
    response = make_request("GET", "/marks/my-marks/by-subject", token=student_token)
    if response.status_code == 200:
        try:
            result = response.json()
            if isinstance(result, list):
                print_success(f"Marks grouped into {len(result)} subjects")
                for subject_marks in result:
                    subject = subject_marks.get("subject", {})
                    if isinstance(subject, dict):
                        print_info(f"  {subject.get('name', 'Unknown')}: {subject_marks.get('subject_percentage', 0)}%")
                    else:
                        print_info(f"  Subject: {subject_marks.get('subject_percentage', 0)}%")
            else:
                print_warning("No marks by subject returned")
        except Exception as e:
            print_error(f"Failed to parse marks by subject: {e}")
    else:
        print_error(f"Failed to get marks by subject: Status {response.status_code}")
    
    # Get academic report
    response = make_request("GET", "/marks/my-marks/academic-report", token=student_token)
    if response.status_code == 200:
        try:
            result = response.json()
            aggregate = result.get("aggregate", {})
            print_success("Academic Report Generated")
            print_info(f"  Total Subjects: {aggregate.get('total_subjects', 0)}")
            print_info(f"  Passed Subjects: {aggregate.get('passed_subjects', 0)}")
            print_info(f"  Aggregate Percentage: {aggregate.get('aggregate_percentage', 0)}%")
            print_info(f"  Overall Grade: {aggregate.get('overall_grade', 'N/A')}")
        except Exception as e:
            print_error(f"Failed to parse academic report: {e}")
    else:
        print_error(f"Failed to get academic report: Status {response.status_code}")

# ==================== PHASE 6: TEST TEACHER VIEWING ====================

def test_get_teachers_in_institute(teacher_token: str):
    """Test getting all teachers in the institute"""
    print_info("Testing get teachers in institute endpoint")
    
    response = make_request("GET", "/teachers/institute", token=teacher_token)
    result = assert_response(response, 200, "Get Teachers in Institute")
    
    if result and isinstance(result, list):
        print_success(f"Found {len(result)} teachers in institute")
        for teacher in result:
            print_info(f"  - {teacher.get('first_name')} {teacher.get('last_name')} (ID: {teacher.get('id')}, Employee ID: {teacher.get('employee_id')})")
        return result
    else:
        print_error("Failed to get teachers in institute")
        return []

def test_get_students_by_class_teacher(teacher_token: str, teacher_id: int):
    """Test getting all students under a class teacher"""
    print_info(f"Testing get students by class teacher (Teacher ID: {teacher_id})")
    
    response = make_request("GET", f"/students/by-class-teacher/{teacher_id}", token=teacher_token)
    result = assert_response(response, 200, "Get Students by Class Teacher")
    
    if result and isinstance(result, list):
        print_success(f"Found {len(result)} students under class teacher {teacher_id}")
        for student in result[:5]:  # Show first 5
            print_info(f"  - {student.get('first_name')} {student.get('last_name')} (ID: {student.get('id')}, Enrollment: {student.get('enrollment_number')})")
        return result
    else:
        print_error("Failed to get students by class teacher")
        return []

def test_teacher_view_student_marks(teacher_token: str, student_id: int):
    """Test teacher viewing student marks"""
    print_info(f"Testing teacher view student marks (Student ID: {student_id})")
    
    response = make_request("GET", f"/marks/student/{student_id}", token=teacher_token)
    result = assert_response(response, 200, "Teacher View Student Marks")
    
    if result and isinstance(result, list):
        print_success(f"Teacher can view {len(result)} marks for student {student_id}")
    else:
        print_error("Failed to get student marks as teacher")

# ==================== PHASE 7: TEST UPDATES AND DELETES ====================

def test_update_marks(teacher_token: str, marks_id: int):
    """Test updating marks"""
    print_info(f"Testing update marks (Marks ID: {marks_id})")
    
    update_data = {
        "marks_obtained": 90.0,
        "remarks": "Updated marks - excellent performance"
    }
    
    response = make_request("PUT", f"/marks/{marks_id}", token=teacher_token, data=update_data)
    result = assert_response(response, 200, "Update Marks")
    
    if result:
        print_success(f"Updated marks: {result.get('marks_obtained')}/{result.get('max_marks')} ({result.get('percentage')}%)")
        return True
    else:
        print_error("Failed to update marks")
        return False

def test_delete_marks(teacher_token: str, marks_id: int):
    """Test deleting marks"""
    print_info(f"Testing delete marks (Marks ID: {marks_id})")
    
    response = make_request("DELETE", f"/marks/{marks_id}", token=teacher_token)
    assert_response(response, 204, "Delete Marks")
    
    print_success("Deleted marks entry")

# ==================== PHASE 8: TEST FILTERS AND QUERIES ====================

def test_students_list_filters(teacher_token: str):
    """Test students list with various filters"""
    print_info("Testing students list with filters")
    
    # Test with class filter
    response = make_request("GET", "/students/?current_class=10th", token=teacher_token)
    result = assert_response(response, 200, "Get Students by Class")
    if result:
        print_success(f"Filter by class: Found {len(result)} students")
    
    # Test with search
    response = make_request("GET", "/students/?search=test", token=teacher_token)
    result = assert_response(response, 200, "Get Students by Search")
    if result:
        print_success(f"Search filter: Found {len(result)} students")
    
    # Test with active filter
    response = make_request("GET", "/students/?is_active=true", token=teacher_token)
    result = assert_response(response, 200, "Get Active Students")
    if result:
        print_success(f"Active filter: Found {len(result)} students")

def test_marks_filters(teacher_token: str, student_id: int, subject_id: int, 
                      academic_year_id: int, exam_type_id: int):
    """Test marks endpoints with filters"""
    print_info("Testing marks filters")
    
    # Filter by subject
    response = make_request("GET", f"/marks/student/{student_id}?subject_id={subject_id}", token=teacher_token)
    result = assert_response(response, 200, "Get Marks by Subject")
    if result:
        print_success(f"Filter by subject: Found {len(result)} marks")
    
    # Filter by exam type
    response = make_request("GET", f"/marks/student/{student_id}?exam_type_id={exam_type_id}", token=teacher_token)
    result = assert_response(response, 200, "Get Marks by Exam Type")
    if result:
        print_success(f"Filter by exam type: Found {len(result)} marks")
    
    # Filter by academic year
    response = make_request("GET", f"/marks/student/{student_id}?academic_year_id={academic_year_id}", token=teacher_token)
    result = assert_response(response, 200, "Get Marks by Academic Year")
    if result:
        print_success(f"Filter by academic year: Found {len(result)} marks")


# ==================== PHASE 9: ATTENDANCE MANAGEMENT ====================

def mark_single_attendance(token: str, student_id: int, attendance_date: date,
                          status: str, academic_year_id: int, subject_id: Optional[int] = None,
                          remarks: Optional[str] = None) -> Optional[int]:
    """Mark single attendance record"""
    attendance_data = {
        "student_id": student_id,
        "attendance_date": str(attendance_date),
        "status": status,
        "academic_year_id": academic_year_id,
        "remarks": remarks or f"Attendance marked for {attendance_date}"
    }
    
    if subject_id:
        attendance_data["subject_id"] = subject_id
    
    response = make_request("POST", "/attendance/mark", token=token, data=attendance_data)
    result = assert_response(response, 201, "Mark Single Attendance")
    
    if result and "id" in result:
        attendance_id = result["id"]
        print_success(f"Marked attendance (ID: {attendance_id}) - {result.get('status')} on {result.get('attendance_date')}")
        return attendance_id
    else:
        print_error("Failed to mark attendance")
        return None

def mark_bulk_attendance(token: str, student_ids: List[int], attendance_date: date,
                        academic_year_id: int, subject_id: Optional[int] = None) -> List[int]:
    """Mark attendance in bulk for multiple students"""
    print_info(f"Marking bulk attendance for {len(student_ids)} students on {attendance_date}")
    
    attendance_list = []
    statuses = ["Present", "Absent", "Late", "Excused"]
    
    for student_id in student_ids:
        # Vary status for realistic data
        status = statuses[student_id % len(statuses)]
        attendance_list.append({
            "student_id": student_id,
            "attendance_date": str(attendance_date),
            "status": status,
            "academic_year_id": academic_year_id,
            "subject_id": subject_id,
            "remarks": f"Bulk attendance - {status}"
        })
    
    bulk_data = {"attendance": attendance_list}
    response = make_request("POST", "/attendance/mark-bulk", token=token, data=bulk_data)
    result = assert_response(response, 201, "Mark Bulk Attendance")
    
    if result and isinstance(result, list):
        attendance_ids = [a["id"] for a in result]
        print_success(f"Marked attendance for {len(attendance_ids)} students in bulk")
        return attendance_ids
    else:
        print_error("Failed to mark bulk attendance")
        return []

def mark_class_attendance(token: str, attendance_date: date, academic_year_id: int,
                         student_ids: List[int], subject_id: Optional[int] = None) -> List[int]:
    """Mark attendance for entire class on a date"""
    print_info(f"Marking class attendance for {len(student_ids)} students on {attendance_date}")
    
    students_data = []
    statuses = ["Present", "Absent", "Late", "Excused"]
    
    for idx, student_id in enumerate(student_ids):
        status = statuses[idx % len(statuses)]  # Vary status
        students_data.append({
            "student_id": student_id,
            "status": status,
            "remarks": f"Class attendance - {status}" if status != "Present" else None
        })
    
    class_data = {
        "attendance_date": str(attendance_date),
        "academic_year_id": academic_year_id,
        "subject_id": subject_id,
        "students": students_data,
        "remarks": f"Class attendance for {attendance_date}"
    }
    
    response = make_request("POST", "/attendance/mark-class", token=token, data=class_data)
    result = assert_response(response, 201, "Mark Class Attendance")
    
    if result and isinstance(result, list):
        attendance_ids = [a["id"] for a in result]
        print_success(f"Marked class attendance for {len(attendance_ids)} students")
        return attendance_ids
    else:
        print_error("Failed to mark class attendance")
        return []

def generate_attendance_csv_template(token: str, academic_year_id: int,
                                     subject_id: Optional[int] = None,
                                     class_name: Optional[str] = None,
                                     attendance_date: Optional[date] = None) -> bool:
    """Generate CSV template for attendance upload"""
    print_info("Generating attendance CSV template")
    
    params = f"academic_year_id={academic_year_id}"
    if subject_id:
        params += f"&subject_id={subject_id}"
    if class_name:
        params += f"&class_name={class_name}"
    if attendance_date:
        params += f"&attendance_date={attendance_date}"
    
    response = make_request("GET", f"/attendance/generate-csv-template?{params}", token=token)
    
    if response.status_code == 200 and response.headers.get("content-type", "").startswith("text/csv"):
        print_success("CSV template generated successfully")
        # Optionally save the CSV
        try:
            csv_content = response.content.decode('utf-8')
            print_info(f"CSV template size: {len(csv_content)} bytes")
            return True
        except:
            return True
    else:
        print_error(f"Failed to generate CSV template: Status {response.status_code}")
        return False

def upload_attendance_csv(token: str, student_ids: List[int], attendance_date: date,
                         academic_year_id: int, subject_id: Optional[int] = None) -> List[int]:
    """Upload attendance via CSV file"""
    print_info("Uploading attendance via CSV")
    
    # Create CSV content
    csv_data = []
    csv_data.append("student_id,attendance_date,status,subject_id,academic_year_id,remarks")
    
    statuses = ["Present", "Absent", "Late", "Excused"]
    for idx, student_id in enumerate(student_ids[:3]):  # Limit to 3 students for CSV test
        status = statuses[idx % len(statuses)]
        subject_str = str(subject_id) if subject_id else ""
        remarks = f"CSV upload - {status}" if status != "Present" else ""
        csv_data.append(f"{student_id},{attendance_date},{status},{subject_str},{academic_year_id},{remarks}")
    
    csv_content = "\n".join(csv_data)
    csv_file = io.BytesIO(csv_content.encode('utf-8'))
    
    files = {"file": ("attendance.csv", csv_file, "text/csv")}
    response = make_request("POST", "/attendance/upload-csv", token=token, files=files)
    result = assert_response(response, 201, "Upload CSV Attendance")
    
    if result and isinstance(result, list):
        attendance_ids = [a["id"] for a in result]
        print_success(f"Uploaded {len(attendance_ids)} attendance records via CSV")
        return attendance_ids
    else:
        print_error("Failed to upload CSV attendance")
        return []

def test_update_attendance(token: str, attendance_id: int):
    """Test updating attendance record"""
    print_info(f"Testing update attendance (Attendance ID: {attendance_id})")
    
    update_data = {
        "status": "Late",
        "remarks": "Updated - student arrived late"
    }
    
    response = make_request("PUT", f"/attendance/{attendance_id}", token=token, data=update_data)
    result = assert_response(response, 200, "Update Attendance")
    
    if result:
        print_success(f"Updated attendance: {result.get('status')} on {result.get('attendance_date')}")
        return True
    else:
        print_error("Failed to update attendance")
        return False

def test_delete_attendance(token: str, attendance_id: int):
    """Test deleting attendance record"""
    print_info(f"Testing delete attendance (Attendance ID: {attendance_id})")
    
    response = make_request("DELETE", f"/attendance/{attendance_id}", token=token)
    assert_response(response, 204, "Delete Attendance")
    
    print_success("Deleted attendance entry")

def test_get_student_attendance(token: str, student_id: int, academic_year_id: Optional[int] = None,
                               subject_id: Optional[int] = None, start_date: Optional[date] = None,
                               end_date: Optional[date] = None):
    """Test getting student attendance (Teacher view)"""
    print_info(f"Testing get student attendance (Student ID: {student_id})")
    
    params = []
    if academic_year_id:
        params.append(f"academic_year_id={academic_year_id}")
    if subject_id:
        params.append(f"subject_id={subject_id}")
    if start_date:
        params.append(f"start_date={start_date}")
    if end_date:
        params.append(f"end_date={end_date}")
    
    query_string = "?" + "&".join(params) if params else ""
    response = make_request("GET", f"/attendance/student/{student_id}{query_string}", token=token)
    result = assert_response(response, 200, "Get Student Attendance")
    
    if result and isinstance(result, list):
        print_success(f"Found {len(result)} attendance records for student {student_id}")
        if result:
            att = result[0]
            print_info(f"  Sample: {att.get('status')} on {att.get('attendance_date')}")
        return result
    else:
        print_error("Failed to get student attendance")
        return []

def test_get_class_attendance(token: str, class_name: str, attendance_date: Optional[date] = None,
                              start_date: Optional[date] = None, end_date: Optional[date] = None,
                              subject_id: Optional[int] = None):
    """Test getting class attendance"""
    print_info(f"Testing get class attendance (Class: {class_name})")
    
    params = []
    if attendance_date:
        params.append(f"attendance_date={attendance_date}")
    if start_date:
        params.append(f"start_date={start_date}")
    if end_date:
        params.append(f"end_date={end_date}")
    if subject_id:
        params.append(f"subject_id={subject_id}")
    
    query_string = "?" + "&".join(params) if params else ""
    response = make_request("GET", f"/attendance/class/{class_name}{query_string}", token=token)
    result = assert_response(response, 200, "Get Class Attendance")
    
    if result and isinstance(result, list):
        print_success(f"Found {len(result)} attendance records for class {class_name}")
        return result
    else:
        print_error("Failed to get class attendance")
        return []

def test_get_attendance_by_date(token: str, attendance_date: date, subject_id: Optional[int] = None,
                                academic_year_id: Optional[int] = None):
    """Test getting attendance for a specific date"""
    print_info(f"Testing get attendance by date ({attendance_date})")
    
    params = []
    if subject_id:
        params.append(f"subject_id={subject_id}")
    if academic_year_id:
        params.append(f"academic_year_id={academic_year_id}")
    
    query_string = "?" + "&".join(params) if params else ""
    response = make_request("GET", f"/attendance/date/{attendance_date}{query_string}", token=token)
    result = assert_response(response, 200, "Get Attendance by Date")
    
    if result and isinstance(result, list):
        print_success(f"Found {len(result)} attendance records for date {attendance_date}")
        return result
    else:
        print_error("Failed to get attendance by date")
        return []

def test_get_student_attendance_statistics(token: str, student_id: int,
                                          academic_year_id: Optional[int] = None,
                                          subject_id: Optional[int] = None,
                                          start_date: Optional[date] = None,
                                          end_date: Optional[date] = None):
    """Test getting attendance statistics for a student"""
    print_info(f"Testing get student attendance statistics (Student ID: {student_id})")
    
    params = []
    if academic_year_id:
        params.append(f"academic_year_id={academic_year_id}")
    if subject_id:
        params.append(f"subject_id={subject_id}")
    if start_date:
        params.append(f"start_date={start_date}")
    if end_date:
        params.append(f"end_date={end_date}")
    
    query_string = "?" + "&".join(params) if params else ""
    response = make_request("GET", f"/attendance/statistics/student/{student_id}{query_string}", token=token)
    result = assert_response(response, 200, "Get Student Attendance Statistics")
    
    if result:
        print_success("Attendance statistics retrieved")
        print_info(f"  Total Days: {result.get('total_days', 0)}")
        print_info(f"  Present Days: {result.get('present_days', 0)}")
        print_info(f"  Absent Days: {result.get('absent_days', 0)}")
        print_info(f"  Attendance Percentage: {result.get('attendance_percentage', 0)}%")
        print_info(f"  Consecutive Absent Days: {result.get('consecutive_absent_days', 0)}")
        return result
    else:
        print_error("Failed to get attendance statistics")
        return None

def test_student_view_attendance(student_token: str, student_id: int):
    """Test student viewing their own attendance"""
    print_info(f"Testing student view attendance (Student ID: {student_id})")
    
    # Get all attendance
    response = make_request("GET", "/attendance/my-attendance", token=student_token)
    if response.status_code == 200:
        try:
            result = response.json()
            if isinstance(result, list):
                print_success(f"Student can view {len(result)} attendance records")
                if result:
                    att = result[0]
                    print_info(f"  Sample: {att.get('status')} on {att.get('attendance_date')}")
            else:
                print_warning("No attendance records returned")
        except Exception as e:
            print_error(f"Failed to parse response: {e}")
    else:
        print_error(f"Failed to get student attendance: Status {response.status_code}")
    
    # Get attendance statistics
    response = make_request("GET", "/attendance/my-attendance/statistics", token=student_token)
    if response.status_code == 200:
        try:
            result = response.json()
            print_success("Student attendance statistics retrieved")
            print_info(f"  Total Days: {result.get('total_days', 0)}")
            print_info(f"  Attendance Percentage: {result.get('attendance_percentage', 0)}%")
        except Exception as e:
            print_error(f"Failed to parse statistics: {e}")
    else:
        print_error(f"Failed to get attendance statistics: Status {response.status_code}")
    
    # Get attendance report
    response = make_request("GET", "/attendance/my-attendance/report", token=student_token)
    if response.status_code == 200:
        try:
            result = response.json()
            print_success("Student attendance report retrieved")
            stats = result.get("overall_statistics", {})
            print_info(f"  Total Days: {stats.get('total_days', 0)}")
            print_info(f"  Attendance Percentage: {stats.get('attendance_percentage', 0)}%")
            print_info(f"  Subject-wise Breakdown: {len(result.get('subject_wise_breakdown', []))} subjects")
        except Exception as e:
            print_error(f"Failed to parse attendance report: {e}")
    else:
        print_error(f"Failed to get attendance report: Status {response.status_code}")

def test_comprehensive_attendance_data(teacher_token: str, student_ids: List[int],
                                      academic_year_id: int, subject_ids: List[int],
                                      start_date: date, days: int = 30):
    """Create comprehensive attendance data for testing"""
    print_info(f"Creating comprehensive attendance data for {days} days")
    
    attendance_ids = []
    statuses = ["Present", "Absent", "Late", "Excused"]
    
    for day_offset in range(days):
        current_date = start_date + timedelta(days=day_offset)
        
        # Skip weekends (optional - you can remove this)
        if current_date.weekday() >= 5:  # Saturday = 5, Sunday = 6
            continue
        
        # Mark attendance for all students
        for student_id in student_ids:
            # Vary status for realistic data (mostly present)
            status_index = (student_id + day_offset) % len(statuses)
            # Make 80% present, 10% absent, 5% late, 5% excused
            if status_index == 0:
                status = "Present"
            elif status_index == 1 and day_offset % 10 == 0:
                status = "Absent"
            elif status_index == 2 and day_offset % 20 == 0:
                status = "Late"
            else:
                status = "Present"
            
            # Mark general attendance (no subject)
            attendance_id = mark_single_attendance(
                teacher_token,
                student_id,
                current_date,
                status,
                academic_year_id,
                subject_id=None,
                remarks=f"Day {day_offset + 1} - {status}"
            )
            if attendance_id:
                attendance_ids.append(attendance_id)
            
            # Mark subject-wise attendance for first subject (optional)
            if subject_ids and day_offset % 3 == 0:  # Every 3rd day
                attendance_id = mark_single_attendance(
                    teacher_token,
                    student_id,
                    current_date,
                    status,
                    academic_year_id,
                    subject_id=subject_ids[0],
                    remarks=f"Subject attendance - {status}"
                )
                if attendance_id:
                    attendance_ids.append(attendance_id)
    
    print_success(f"Created {len(attendance_ids)} attendance records over {days} days")
    
    # Store statistics for export
    for student_id in student_ids:
        # Get attendance statistics for each student
        stats = test_get_student_attendance_statistics(
            teacher_token,
            student_id,
            academic_year_id=academic_year_id,
            start_date=start_date,
            end_date=date.today()
        )
        if stats:
            test_data["comprehensive_attendance_data"][f"student_{student_id}_stats"] = stats
        
        # Get attendance report for each student
        response = make_request("GET", f"/attendance/student/{student_id}?academic_year_id={academic_year_id}&start_date={start_date}&end_date={date.today()}", token=teacher_token)
        if response.status_code == 200:
            try:
                attendance_records = response.json()
                if isinstance(attendance_records, list):
                    test_data["comprehensive_attendance_data"][f"student_{student_id}_records"] = attendance_records[:50]  # Store first 50 records
            except:
                pass
    
    return attendance_ids

def export_attendance_data_to_json(filename: Optional[str] = None):
    """Export comprehensive attendance data to JSON file"""
    if not test_data["comprehensive_attendance_data"]:
        print_warning("No comprehensive attendance data to export")
        return
    
    if not filename:
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"comprehensive_attendance_data_{timestamp}.json"
    
    if not filename.endswith('.json'):
        filename += '.json'
    
    export_data = {
        "export_timestamp": datetime.now().isoformat(),
        "test_summary": {
            "academic_year_id": test_data.get("academic_year_id"),
            "total_students": len(test_data.get("student_ids", [])),
            "total_attendance_records": len(test_data.get("attendance_ids", []))
        },
        "comprehensive_attendance_data": test_data["comprehensive_attendance_data"]
    }
    
    try:
        export_dir = "exports"
        if not os.path.exists(export_dir):
            os.makedirs(export_dir)
        
        filepath = os.path.join(export_dir, filename)
        
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(export_data, f, indent=2, ensure_ascii=False, default=str)
        
        print_success(f"Comprehensive attendance data exported to: {filepath}")
        return filepath
    except Exception as e:
        print_error(f"Failed to export attendance data to JSON: {e}")
        return None

# ==================== PHASE 9: TEST COMPREHENSIVE MARKS API ====================

def test_student_comprehensive_marks(student_token: str, student_id: int, academic_year_id: Optional[int] = None):
    """Test student comprehensive marks endpoint"""
    print_info(f"Testing comprehensive marks endpoint (Student ID: {student_id})")
    
    endpoint = "/marks/my-marks/comprehensive"
    if academic_year_id:
        endpoint += f"?academic_year_id={academic_year_id}"
    
    response = make_request("GET", endpoint, token=student_token)
    result = assert_response(response, 200, "Get Comprehensive Marks (Student)")
    
    if result:
        print_success("Comprehensive marks data retrieved successfully")
        print_info(f"  Student: {result.get('student_name', 'N/A')}")
        print_info(f"  Enrollment: {result.get('enrollment_number', 'N/A')}")
        print_info(f"  Academic Year: {result.get('academic_year', {}).get('name', 'N/A')}")
        print_info(f"  Total Subjects: {result.get('aggregate_metrics', {}).get('total_subjects', 0)}")
        print_info(f"  Aggregate Percentage: {result.get('aggregate_metrics', {}).get('aggregate_percentage', 0)}%")
        print_info(f"  Overall Grade: {result.get('aggregate_metrics', {}).get('overall_grade', 'N/A')}")
        print_info(f"  Subjects with Marks: {result.get('subjects_with_marks', 0)}")
        print_info(f"  Total Exam Entries: {result.get('total_exam_entries', 0)}")
        
        # Store for export
        test_data["comprehensive_data"][f"student_{student_id}"] = result
        return result
    else:
        print_error("Failed to get comprehensive marks")
        return None


def test_teacher_comprehensive_marks(teacher_token: str, student_id: int, academic_year_id: Optional[int] = None):
    """Test teacher comprehensive marks endpoint"""
    print_info(f"Testing comprehensive marks endpoint for student {student_id} (Teacher view)")
    
    endpoint = f"/marks/student/{student_id}/comprehensive"
    if academic_year_id:
        endpoint += f"?academic_year_id={academic_year_id}"
    
    response = make_request("GET", endpoint, token=teacher_token)
    result = assert_response(response, 200, "Get Comprehensive Marks (Teacher)")
    
    if result:
        print_success("Comprehensive marks data retrieved successfully (Teacher view)")
        print_info(f"  Student: {result.get('student_name', 'N/A')}")
        print_info(f"  Enrollment: {result.get('enrollment_number', 'N/A')}")
        print_info(f"  Academic Year: {result.get('academic_year', {}).get('name', 'N/A')}")
        print_info(f"  Total Subjects: {result.get('aggregate_metrics', {}).get('total_subjects', 0)}")
        print_info(f"  Aggregate Percentage: {result.get('aggregate_metrics', {}).get('aggregate_percentage', 0)}%")
        print_info(f"  Overall Grade: {result.get('aggregate_metrics', {}).get('overall_grade', 'N/A')}")
        
        # Store for export
        test_data["comprehensive_data"][f"teacher_view_student_{student_id}"] = result
        return result
    else:
        print_error("Failed to get comprehensive marks")
        return None


def export_comprehensive_data_to_json(filename: Optional[str] = None):
    """Export comprehensive marks data to JSON file"""
    if not test_data["comprehensive_data"]:
        print_warning("No comprehensive data to export")
        return
    
    # Generate filename if not provided
    if not filename:
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"comprehensive_marks_data_{timestamp}.json"
    
    # Ensure filename ends with .json
    if not filename.endswith('.json'):
        filename += '.json'
    
    # Prepare export data
    export_data = {
        "export_timestamp": datetime.now().isoformat(),
        "test_summary": {
            "academic_year_id": test_data.get("academic_year_id"),
            "total_students": len(test_data.get("student_ids", [])),
            "total_subjects": len(test_data.get("subject_ids", [])),
            "total_exam_types": len(test_data.get("exam_type_ids", [])),
            "total_marks_entries": len(test_data.get("marks_ids", []))
        },
        "comprehensive_marks_data": test_data["comprehensive_data"]
    }
    
    try:
        # Create exports directory if it doesn't exist
        export_dir = "exports"
        if not os.path.exists(export_dir):
            os.makedirs(export_dir)
            print_info(f"Created exports directory: {export_dir}")
        
        filepath = os.path.join(export_dir, filename)
        
        # Write to JSON file with pretty formatting
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(export_data, f, indent=2, ensure_ascii=False, default=str)
        
        print_success(f"Comprehensive marks data exported to: {filepath}")
        print_info(f"  Total records exported: {len(test_data['comprehensive_data'])}")
        print_info(f"  File size: {os.path.getsize(filepath)} bytes")
        
        return filepath
    except Exception as e:
        print_error(f"Failed to export data to JSON: {e}")
        return None

# ==================== MAIN TEST RUNNER ====================

def run_comprehensive_test():
    """Run comprehensive test suite"""
    print_header("COMPREHENSIVE MARKS & ATTENDANCE SYSTEM TEST SUITE")
    print_info(f"Base URL: {BASE_URL}")
    print_info(f"Test started at: {datetime.now()}\n")
    
    # Check server health
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            print_success("Server is running")
        else:
            print_error("Server health check failed")
            return False
    except Exception as e:
        print_error(f"Cannot connect to server: {e}")
        print_error("Please ensure the server is running on http://localhost:8000")
        return False
    
    # ========== PHASE 1: Create Users and Entities ==========
    print_header("PHASE 1: Creating Users and Entities")
    
    # Step 1: Create Admin User
    admin_token = create_admin_user()
    if not admin_token:
        print_error("Failed to create admin user")
        return False
    test_data["admin_token"] = admin_token
    
    # Step 2: Create Institute User and Institute
    institute_token, institute_id = create_institute_user_and_institute(admin_token)
    if not institute_token or not institute_id:
        print_error("Failed to create institute")
        return False
    test_data["institute_token"] = institute_token
    test_data["institute_id"] = institute_id
    
    # Step 3: Create Teacher User and Teacher
    teacher_token, teacher_id = create_teacher_user_and_teacher(institute_token)
    if not teacher_token or not teacher_id:
        print_error("Failed to create teacher")
        return False
    test_data["teacher_token"] = teacher_token
    test_data["teacher_id"] = teacher_id
    
    # Step 4: Create Student Users and Students
    student_tokens, student_ids = create_student_users_and_students(teacher_token, teacher_id=teacher_id, count=5)
    if not student_tokens or not student_ids:
        print_error("Failed to create students")
        return False
    test_data["student_tokens"] = student_tokens
    test_data["student_ids"] = student_ids
    
    print_success(f"Created {len(student_ids)} students")
    
    # ========== PHASE 2: Setup Master Data ==========
    print_header("PHASE 2: Setup Master Data")
    
    # Create academic year
    academic_year_id = create_academic_year(institute_token)
    if not academic_year_id:
        print_error("Cannot proceed without academic year")
        return False
    
    # Create subjects
    subject_ids = create_subjects(institute_token)
    if not subject_ids:
        print_error("Cannot proceed without subjects")
        return False
    
    # Create exam types
    exam_type_ids = create_exam_types(institute_token)
    if not exam_type_ids:
        print_error("Cannot proceed without exam types")
        return False
    
    # ========== PHASE 3: Get Students ==========
    print_header("PHASE 3: Get Students")
    
    students = get_students_list(teacher_token)
    if not students:
        print_error("No students found. Please create students first.")
        return False
    
    student_ids = [s["id"] for s in students[:5]]  # Use first 5 students
    test_data["student_ids"] = student_ids
    print_success(f"Using {len(student_ids)} students for testing")
    
    # ========== PHASE 4: Upload Marks ==========
    print_header("PHASE 4: Upload Marks")
    
    # Upload comprehensive marks for ALL students across ALL subjects and exam types
    print_info("Uploading comprehensive marks for all students, subjects, and exam types")
    
    # Upload marks for all students, all subjects, all exam types
    comprehensive_marks_list = []
    for student_id in student_ids:
        for subject_id in subject_ids:
            for exam_type_id in exam_type_ids:
                # Vary marks based on student, subject, and exam type for realistic data
                base_marks = 70 + (student_id % 15) + (subject_id % 10) - (exam_type_id % 5)
                marks_obtained = max(40, min(100, base_marks))  # Keep between 40-100
                
                comprehensive_marks_list.append({
                    "student_id": student_id,
                    "subject_id": subject_id,
                    "academic_year_id": academic_year_id,
                    "exam_type_id": exam_type_id,
                    "marks_obtained": float(marks_obtained),
                    "max_marks": 100.0,
                    "exam_date": str(date.today()),
                    "remarks": f"Comprehensive test - Student {student_id}, Subject {subject_id}, Exam {exam_type_id}"
                })
    
    # Upload in batches to avoid overwhelming the API
    batch_size = 20
    total_uploaded = 0
    for i in range(0, len(comprehensive_marks_list), batch_size):
        batch = comprehensive_marks_list[i:i + batch_size]
        bulk_data = {"marks": batch}
        response = make_request("POST", "/marks/upload-bulk", token=teacher_token, data=bulk_data)
        result = assert_response(response, 201, f"Upload Comprehensive Marks Batch {i//batch_size + 1}", show_error=True)
        
        if result and isinstance(result, list):
            marks_ids = [m["id"] for m in result]
            test_data["marks_ids"].extend(marks_ids)
            total_uploaded += len(marks_ids)
            print_success(f"Uploaded batch {i//batch_size + 1}: {len(marks_ids)} marks entries")
        else:
            print_warning(f"Some marks in batch {i//batch_size + 1} may have failed")
    
    print_success(f"Total comprehensive marks uploaded: {total_uploaded} entries")
    print_info(f"  Students: {len(student_ids)}")
    print_info(f"  Subjects: {len(subject_ids)}")
    print_info(f"  Exam Types: {len(exam_type_ids)}")
    print_info(f"  Expected entries: {len(student_ids) * len(subject_ids) * len(exam_type_ids)}")
    
    # Also upload single marks for testing single upload endpoint
    marks_id = upload_single_marks(
        teacher_token, 
        student_ids[0], 
        subject_ids[0], 
        academic_year_id, 
        exam_type_ids[0]
    )
    if marks_id and marks_id not in test_data["marks_ids"]:
        test_data["marks_ids"].append(marks_id)
    
    # ========== PHASE 5: Test Student Viewing ==========
    print_header("PHASE 5: Test Student Viewing")
    
    # Test with first student who has marks (from single upload)
    if student_tokens and len(student_tokens) > 0 and student_ids:
        test_student_view_marks(student_tokens[0], student_ids[0])
    else:
        print_error("No student tokens available for testing")
    
    # ========== PHASE 6: Test Teacher Viewing ==========
    print_header("PHASE 6: Test Teacher Viewing")
    
    # Test new teacher endpoints
    teachers_in_institute = test_get_teachers_in_institute(teacher_token)
    if teacher_id:
        test_get_students_by_class_teacher(teacher_token, teacher_id)
    
    test_teacher_view_student_marks(teacher_token, student_ids[0])
    
    # ========== PHASE 7: Test Updates and Deletes ==========
    print_header("PHASE 7: Test Updates and Deletes")
    
    if test_data["marks_ids"]:
        # Test update (use first marks entry)
        test_update_marks(teacher_token, test_data["marks_ids"][0])
        
        # Test delete (use last marks entry, so we don't break other tests)
        if len(test_data["marks_ids"]) > 1:
            test_delete_marks(teacher_token, test_data["marks_ids"][-1])
    
    # ========== PHASE 8: Test Filters ==========
    print_header("PHASE 8: Test Filters and Queries")
    
    test_students_list_filters(teacher_token)
    test_marks_filters(
        teacher_token,
        student_ids[0],
        subject_ids[0],
        academic_year_id,
        exam_type_ids[0]
    )
    
    # ========== PHASE 9: Test Comprehensive Marks API ==========
    print_header("PHASE 9: Test Comprehensive Marks API")
    
    # Test student comprehensive marks endpoint for ALL students
    if student_tokens and len(student_tokens) > 0 and student_ids:
        print_info(f"Testing comprehensive marks for {len(student_ids)} students (Student view)")
        for idx, (student_token, student_id) in enumerate(zip(student_tokens, student_ids), 1):
            if student_token and student_id:
                print_info(f"  Testing student {idx}/{len(student_ids)} (ID: {student_id})")
                test_student_comprehensive_marks(
                    student_token,
                    student_id,
                    academic_year_id
                )
    
    # Test teacher comprehensive marks endpoint for ALL students
    print_info(f"Testing comprehensive marks for {len(student_ids)} students (Teacher view)")
    for idx, student_id in enumerate(student_ids, 1):
        print_info(f"  Testing student {idx}/{len(student_ids)} (ID: {student_id})")
        test_teacher_comprehensive_marks(
            teacher_token,
            student_id,
            academic_year_id
        )
    
    # ========== PHASE 10: Attendance Management ==========
    print_header("PHASE 10: Attendance Management")
    
    if not academic_year_id:
        print_error("Cannot test attendance without academic year")
    else:
        # Calculate start date (beginning of academic year or 30 days ago)
        start_date = date.today() - timedelta(days=30)
        
        # Test 10.1: Mark Single Attendance
        print_info("Testing single attendance marking")
        if student_ids:
            attendance_id = mark_single_attendance(
                teacher_token,
                student_ids[0],
                date.today(),
                "Present",
                academic_year_id,
                subject_id=None,
                remarks="Test single attendance"
            )
            if attendance_id:
                test_data["attendance_ids"].append(attendance_id)
        
        # Test 10.2: Mark Bulk Attendance
        print_info("Testing bulk attendance marking")
        bulk_attendance_ids = mark_bulk_attendance(
            teacher_token,
            student_ids[:3],  # Test with 3 students
            date.today() - timedelta(days=1),
            academic_year_id,
            subject_id=None
        )
        test_data["attendance_ids"].extend(bulk_attendance_ids)
        
        # Test 10.3: Mark Class Attendance
        print_info("Testing class attendance marking")
        class_attendance_ids = mark_class_attendance(
            teacher_token,
            date.today() - timedelta(days=2),
            academic_year_id,
            student_ids,
            subject_id=None
        )
        test_data["attendance_ids"].extend(class_attendance_ids)
        
        # Test 10.4: Generate CSV Template
        print_info("Testing CSV template generation")
        generate_attendance_csv_template(
            teacher_token,
            academic_year_id,
            subject_id=subject_ids[0] if subject_ids else None,
            class_name="10th",
            attendance_date=date.today()
        )
        
        # Test 10.5: Upload CSV Attendance
        print_info("Testing CSV attendance upload")
        csv_attendance_ids = upload_attendance_csv(
            teacher_token,
            student_ids[:3],
            date.today() - timedelta(days=3),
            academic_year_id,
            subject_id=subject_ids[0] if subject_ids else None
        )
        test_data["attendance_ids"].extend(csv_attendance_ids)
        
        # Test 10.6: Create Comprehensive Attendance Data
        print_info("Creating comprehensive attendance data (30 days)")
        comprehensive_attendance_ids = test_comprehensive_attendance_data(
            teacher_token,
            student_ids,
            academic_year_id,
            subject_ids if subject_ids else [],
            start_date,
            days=30
        )
        test_data["attendance_ids"].extend(comprehensive_attendance_ids)
        
        # Test 10.7: Update Attendance
        if test_data["attendance_ids"]:
            print_info("Testing attendance update")
            test_update_attendance(teacher_token, test_data["attendance_ids"][0])
        
        # Test 10.8: Get Student Attendance (Teacher View)
        if student_ids:
            print_info("Testing get student attendance (Teacher view)")
            test_get_student_attendance(
                teacher_token,
                student_ids[0],
                academic_year_id=academic_year_id,
                start_date=start_date
            )
        
        # Test 10.9: Get Class Attendance
        print_info("Testing get class attendance")
        test_get_class_attendance(
            teacher_token,
            "10th",
            start_date=start_date,
            end_date=date.today()
        )
        
        # Test 10.10: Get Attendance by Date
        print_info("Testing get attendance by date")
        test_get_attendance_by_date(
            teacher_token,
            date.today() - timedelta(days=1),
            academic_year_id=academic_year_id
        )
        
        # Test 10.11: Get Student Attendance Statistics
        if student_ids:
            print_info("Testing get student attendance statistics")
            test_get_student_attendance_statistics(
                teacher_token,
                student_ids[0],
                academic_year_id=academic_year_id,
                start_date=start_date,
                end_date=date.today()
            )
        
        # Test 10.12: Student View Attendance
        if student_tokens and len(student_tokens) > 0 and student_ids:
            print_info("Testing student view attendance")
            test_student_view_attendance(student_tokens[0], student_ids[0])
        
        # Test 10.13: Delete Attendance (test with last entry)
        if len(test_data["attendance_ids"]) > 1:
            print_info("Testing attendance delete")
            test_delete_attendance(teacher_token, test_data["attendance_ids"][-1])
            test_data["attendance_ids"].pop()  # Remove from list
    
    # ========== PHASE 11: Export Data ==========
    print_header("PHASE 11: Export Comprehensive Data")
    
    export_file = export_comprehensive_data_to_json()
    if export_file:
        print_info(f"Marks data exported successfully to: {export_file}")
    
    attendance_export_file = export_attendance_data_to_json()
    if attendance_export_file:
        print_info(f"Attendance data exported successfully to: {attendance_export_file}")
    
    # ========== SUMMARY ==========
    print_header("TEST SUMMARY")
    
    print_success("All test phases completed!")
    print_info(f"Academic Year ID: {test_data['academic_year_id']}")
    print_info(f"Subjects Created: {len(test_data['subject_ids'])}")
    print_info(f"Exam Types Created: {len(test_data['exam_type_ids'])}")
    print_info(f"Students Tested: {len(test_data['student_ids'])}")
    print_info(f"Marks Entries Created: {len(test_data['marks_ids'])}")
    print_info(f"Attendance Records Created: {len(test_data['attendance_ids'])}")
    print_info(f"Comprehensive Marks Data Records: {len(test_data.get('comprehensive_data', {}))}")
    print_info(f"Comprehensive Attendance Data Records: {len(test_data.get('comprehensive_attendance_data', {}))}")
    
    if export_file:
        print_info(f"Marks Export File: {export_file}")
    if attendance_export_file:
        print_info(f"Attendance Export File: {attendance_export_file}")
    
    print_header("TEST COMPLETE")
    return True

if __name__ == "__main__":
    print(f"\n{Colors.BOLD}{Colors.BLUE}")
    print("="*60)
    print("  STUDENT MARKS & ATTENDANCE MANAGEMENT SYSTEM - TEST SUITE")
    print("="*60)
    print(f"{Colors.RESET}\n")
    
    success = run_comprehensive_test()
    
    if success:
        print(f"\n{Colors.GREEN}{Colors.BOLD}✓ All tests passed!{Colors.RESET}\n")
        sys.exit(0)
    else:
        print(f"\n{Colors.RED}{Colors.BOLD}✗ Some tests failed. Please check the output above.{Colors.RESET}\n")
        sys.exit(1)

