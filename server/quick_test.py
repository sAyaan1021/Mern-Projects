"""
Quick Test Script - Tests basic functionality
Run this for a quick sanity check
"""

import requests
import sys

BASE_URL = "http://localhost:8000"
API_PREFIX = "/api/v1"

def test_health():
    """Test server health"""
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            print("✓ Server is running")
            return True
        else:
            print(f"✗ Server health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Cannot connect to server: {e}")
        return False

def test_login(username, password):
    """Test login"""
    try:
        response = requests.post(
            f"{BASE_URL}{API_PREFIX}/auth/login",
            json={"username": username, "password": password}
        )
        if response.status_code == 200:
            data = response.json()
            token = data.get("access_token")
            print(f"✓ Login successful for {username}")
            return token
        else:
            print(f"✗ Login failed for {username}: {response.status_code}")
            return None
    except Exception as e:
        print(f"✗ Login error: {e}")
        return None

def test_get_subjects(token):
    """Test getting subjects"""
    try:
        response = requests.get(
            f"{BASE_URL}{API_PREFIX}/subjects/",
            headers={"Authorization": f"Bearer {token}"}
        )
        if response.status_code == 200:
            subjects = response.json()
            print(f"✓ Got {len(subjects)} subjects")
            return True
        else:
            print(f"✗ Failed to get subjects: {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Error getting subjects: {e}")
        return False

def test_get_students(token):
    """Test getting students"""
    try:
        response = requests.get(
            f"{BASE_URL}{API_PREFIX}/students/",
            headers={"Authorization": f"Bearer {token}"}
        )
        if response.status_code == 200:
            students = response.json()
            print(f"✓ Got {len(students)} students")
            return True
        else:
            print(f"✗ Failed to get students: {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Error getting students: {e}")
        return False

def main():
    print("="*50)
    print("QUICK TEST - Student Marks System")
    print("="*50)
    print()
    
    # Test 1: Health check
    if not test_health():
        print("\n✗ Server is not running. Please start the server first.")
        sys.exit(1)
    
    # Test 2: Login (update credentials)
    print("\nTesting Authentication...")
    teacher_token = test_login("teacher_user", "password123")
    if not teacher_token:
        print("\n⚠ Warning: Login failed. Update credentials in script.")
        print("Continuing with other tests...")
    
    # Test 3: Get subjects
    if teacher_token:
        print("\nTesting Subjects API...")
        test_get_subjects(teacher_token)
    
    # Test 4: Get students
    if teacher_token:
        print("\nTesting Students API...")
        test_get_students(teacher_token)
    
    print("\n" + "="*50)
    print("Quick test complete!")
    print("="*50)

if __name__ == "__main__":
    main()



