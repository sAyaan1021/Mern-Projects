"""
Helper script to set up test data for the marks system
Creates academic years, subjects, and exam types
"""

import requests
import sys
from datetime import date

BASE_URL = "http://localhost:8000"
API_PREFIX = "/api/v1"

def login(username, password):
    """Login and get token"""
    response = requests.post(
        f"{BASE_URL}{API_PREFIX}/auth/login",
        json={"username": username, "password": password}
    )
    if response.status_code == 200:
        return response.json()["access_token"]
    return None

def create_academic_year(token):
    """Create academic year"""
    start_date = date.today().replace(month=4, day=1)
    end_date = start_date.replace(year=start_date.year + 1, month=3, day=31)
    
    data = {
        "name": "2024-2025",
        "class_name": "10th",
        "start_date": str(start_date),
        "end_date": str(end_date),
        "is_current": True
    }
    
    response = requests.post(
        f"{BASE_URL}{API_PREFIX}/academic-years/",
        headers={"Authorization": f"Bearer {token}"},
        json=data
    )
    
    if response.status_code == 201:
        print(f"✓ Created Academic Year: {data['name']}")
        return response.json()["id"]
    else:
        print(f"✗ Failed to create Academic Year: {response.text}")
        return None

def create_subjects(token):
    """Create subjects"""
    subjects = [
        {"name": "Mathematics", "code": "MATH101", "max_marks": 100},
        {"name": "Physics", "code": "PHY101", "max_marks": 100},
        {"name": "Chemistry", "code": "CHEM101", "max_marks": 100},
        {"name": "English", "code": "ENG101", "max_marks": 100},
        {"name": "Hindi", "code": "HIN101", "max_marks": 100}
    ]
    
    subject_ids = []
    for subject in subjects:
        response = requests.post(
            f"{BASE_URL}{API_PREFIX}/subjects/",
            headers={"Authorization": f"Bearer {token}"},
            json=subject
        )
        if response.status_code == 201:
            subject_id = response.json()["id"]
            subject_ids.append(subject_id)
            print(f"✓ Created Subject: {subject['name']}")
        else:
            print(f"✗ Failed to create Subject {subject['name']}: {response.text}")
    
    return subject_ids

def create_exam_types(token):
    """Create exam types"""
    exam_types = [
        {"name": "Unit Test 1", "code": "UT1", "weightage": 0.2, "max_marks": 25},
        {"name": "Unit Test 2", "code": "UT2", "weightage": 0.2, "max_marks": 25},
        {"name": "Mid-Term Exam", "code": "MT", "weightage": 0.3, "max_marks": 50},
        {"name": "Final Exam", "code": "FE", "weightage": 0.5, "max_marks": 100}
    ]
    
    exam_type_ids = []
    for exam_type in exam_types:
        response = requests.post(
            f"{BASE_URL}{API_PREFIX}/exam-types/",
            headers={"Authorization": f"Bearer {token}"},
            json=exam_type
        )
        if response.status_code == 201:
            exam_type_id = response.json()["id"]
            exam_type_ids.append(exam_type_id)
            print(f"✓ Created Exam Type: {exam_type['name']}")
        else:
            print(f"✗ Failed to create Exam Type {exam_type['name']}: {response.text}")
    
    return exam_type_ids

def main():
    print("="*50)
    print("SETUP TEST DATA")
    print("="*50)
    print()
    
    # Get credentials
    username = input("Institute username: ").strip()
    password = input("Institute password: ").strip()
    
    # Login
    print("\nLogging in...")
    token = login(username, password)
    if not token:
        print("✗ Login failed!")
        sys.exit(1)
    print("✓ Logged in successfully\n")
    
    # Create academic year
    print("Creating Academic Year...")
    academic_year_id = create_academic_year(token)
    if not academic_year_id:
        print("\n✗ Failed to create academic year")
        sys.exit(1)
    print(f"✓ Academic Year ID: {academic_year_id}\n")
    
    # Create subjects
    print("Creating Subjects...")
    subject_ids = create_subjects(token)
    print(f"✓ Created {len(subject_ids)} subjects\n")
    
    # Create exam types
    print("Creating Exam Types...")
    exam_type_ids = create_exam_types(token)
    print(f"✓ Created {len(exam_type_ids)} exam types\n")
    
    # Summary
    print("="*50)
    print("SETUP COMPLETE")
    print("="*50)
    print(f"Academic Year ID: {academic_year_id}")
    print(f"Subject IDs: {subject_ids}")
    print(f"Exam Type IDs: {exam_type_ids}")
    print("="*50)

if __name__ == "__main__":
    main()



