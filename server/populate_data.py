"""
Comprehensive Data Population Script for SIH-3 System
Populates the entire system with realistic test data using parallel processing
"""

import requests
import json
import time
import random
import string
import logging
from datetime import datetime, date, timedelta
from typing import Dict, List, Optional, Tuple
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
import sys
import traceback

# Configuration
BASE_URL = "http://localhost:8000"
API_PREFIX = "/api/v1"
SUPERADMIN_EMAIL = "superadmin@gmail.com"
SUPERADMIN_PASSWORD = "password123"
MAX_WORKERS = 10  # Number of parallel workers

# Setup logging
LOG_DIR = Path(__file__).parent / "logs"
LOG_DIR.mkdir(exist_ok=True)
TIMESTAMP = datetime.now().strftime('%Y%m%d_%H%M%S')
LOG_FILE = LOG_DIR / f"populate_data_{TIMESTAMP}.log"
SUMMARY_FILE = LOG_DIR / f"populate_data_summary_{TIMESTAMP}.json"

# Configure logging
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(LOG_FILE, encoding='utf-8'),
        logging.StreamHandler(sys.stdout)
    ]
)

logger = logging.getLogger(__name__)

# Suppress urllib3 debug logs (too verbose)
logging.getLogger('urllib3').setLevel(logging.WARNING)

# Data storage
created_data = {
    "superadmin_token": None,
    "admins": [],  # List of {admin_id, token, state, districts}
    "institutions": [],  # List of {institute_id, token, admin_id, type}
    "teachers": [],  # List of {teacher_id, token, institute_id}
    "students": [],  # List of {student_id, teacher_id, institute_id}
    "academic_years": [],  # List of {academic_year_id, institute_id}
    "subjects": [],  # List of {subject_id, institute_id}
    "exam_types": []  # List of {exam_type_id, institute_id}
}

# Colors for console output
class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    CYAN = '\033[96m'
    RESET = '\033[0m'
    BOLD = '\033[1m'

def print_success(message):
    print(f"{Colors.GREEN}✓ {message}{Colors.RESET}")
    logger.info(f"SUCCESS: {message}")

def print_error(message):
    print(f"{Colors.RED}✗ {message}{Colors.RESET}")
    logger.error(message)

def print_info(message):
    print(f"{Colors.BLUE}ℹ {message}{Colors.RESET}")
    logger.info(message)

def print_warning(message):
    print(f"{Colors.YELLOW}⚠ {message}{Colors.RESET}")
    logger.warning(message)

def print_header(message):
    print(f"\n{Colors.BOLD}{Colors.CYAN}{'='*80}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.CYAN}{message}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.CYAN}{'='*80}{Colors.RESET}\n")
    logger.info(f"{'='*80}")
    logger.info(message)
    logger.info(f"{'='*80}")

def print_debug(message):
    """Print debug message (only to log file, not console)"""
    logger.debug(message)

def make_request(method: str, endpoint: str, token: Optional[str] = None, 
                 data: Optional[Dict] = None, params: Optional[Dict] = None) -> requests.Response:
    """Make HTTP request with error handling and comprehensive logging"""
    url = f"{BASE_URL}{API_PREFIX}{endpoint}"
    headers = {}
    
    # Set Authorization header with FULL token (not truncated!)
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    # Log request details (truncate token in logs for security)
    logger.debug(f"HTTP {method} Request: {url}")
    log_headers = {}
    for k, v in headers.items():
        if k == "Authorization" and isinstance(v, str) and len(v) > 50:
            log_headers[k] = v[:50] + "..."
        else:
            log_headers[k] = v
    logger.debug(f"Headers: {log_headers}")
    if data:
        # Log data but mask sensitive fields
        log_data = data.copy()
        # DON'T redact passwords - we need to see what's actually being sent!
        # if isinstance(log_data, dict):
        #     if "password" in log_data:
        #         log_data["password"] = "***REDACTED***"
        #     if "user_data" in log_data and isinstance(log_data["user_data"], dict):
        #         if "password" in log_data["user_data"]:
        #             log_data["user_data"]["password"] = "***REDACTED***"
        logger.debug(f"Request Data: {json.dumps(log_data, indent=2, default=str)}")
    if params:
        logger.debug(f"Query Params: {params}")
    
    start_time = time.time()
    
    try:
        if data:
            headers["Content-Type"] = "application/json"
            response = requests.request(method, url, headers=headers, json=data, params=params, timeout=30)
        else:
            response = requests.request(method, url, headers=headers, params=params, timeout=30)
        
        elapsed = time.time() - start_time
        
        # Log response details
        logger.debug(f"Response Status: {response.status_code} (took {elapsed:.2f}s)")
        if response.status_code >= 400:
            logger.warning(f"HTTP Error {response.status_code}: {response.text[:500]}")
        else:
            try:
                response_json = response.json()
                # Log response but truncate large responses
                if isinstance(response_json, dict) and len(str(response_json)) > 500:
                    logger.debug(f"Response (truncated): {str(response_json)[:500]}...")
                else:
                    logger.debug(f"Response: {json.dumps(response_json, indent=2, default=str)}")
            except:
                logger.debug(f"Response (non-JSON): {response.text[:500]}")
        
        return response
    except requests.exceptions.RequestException as e:
        elapsed = time.time() - start_time
        logger.error(f"Request failed after {elapsed:.2f}s: {str(e)}")
        logger.error(traceback.format_exc())
        raise

def login(username: str, password: str) -> Optional[str]:
    """Login and return access token"""
    logger.info(f"Attempting login for: {username}")
    logger.info(f"  Password being used: '{password}' (length: {len(password)})")
    logger.debug(f"Login request - username: {username}, password: '{password}'")
    response = make_request("POST", "/auth/login", data={
        "username": username,
        "password": password
    })
    
    if response.status_code == 200:
        token = response.json()["access_token"]
        logger.info(f"Login successful for: {username}")
        return token
    else:
        error_msg = f"Login failed for {username}: {response.text}"
        logger.error(error_msg)
        logger.error(f"  Status Code: {response.status_code}")
        logger.error(f"  Response: {response.text[:500]}")
        print_error(error_msg)
        return None

def generate_random_string(length: int = 8) -> str:
    """Generate random string"""
    return ''.join(random.choices(string.ascii_lowercase + string.digits, k=length))

def generate_email(prefix: str, domain: str = "test.com") -> str:
    """Generate unique email"""
    return f"{prefix}_{generate_random_string()}@{domain}"

# ==================== PHASE 1: SUPERADMIN LOGIN ====================

def login_superadmin() -> bool:
    """Login as superadmin"""
    print_header("PHASE 1: Superadmin Login")
    print_info(f"Logging in as {SUPERADMIN_EMAIL}...")
    
    token = login(SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD)  # Using email as username
    if token:
        created_data["superadmin_token"] = token
        print_success("Superadmin logged in successfully")
        logger.info(f"Superadmin token obtained: {token[:20]}... (length: {len(token)})")
        logger.debug(f"Full token stored in memory")
        
        # Verify token is valid by making a test request
        logger.info("Verifying superadmin token with test request...")
        test_response = make_request("GET", "/rbac/super-admin/admins?limit=1", token=token)
        if test_response.status_code == 200:
            logger.info("✓ Superadmin token verified successfully")
        else:
            logger.warning(f"⚠ Token verification failed: {test_response.status_code} - {test_response.text[:200]}")
        
        return True
    else:
        print_error("Failed to login as superadmin")
        logger.error("Superadmin login failed - cannot proceed")
        return False

# ==================== PHASE 2: CREATE STATE ADMINS ====================

def load_states_data() -> List[Dict]:
    """Load states data from JSON file"""
    json_path = Path(__file__).parent / "app" / "data" / "state-district-data.json"
    
    try:
        with open(json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
            return data.get("states", [])
    except Exception as e:
        print_error(f"Failed to load states data: {e}")
        return []

def create_admin_for_state(state_data: Dict, index: int) -> Optional[Dict]:
    """Create admin for a single state"""
    state_name = state_data["state"]
    districts = state_data["districts"]
    first_district = districts[0] if districts else "Unknown"
    
    logger.debug(f"Creating admin for state: {state_name} (index: {index})")
    
    # Generate unique admin data
    admin_id_code = state_name.replace(" ", "_").upper()[:10]
    admin_email = generate_email(f"admin_{admin_id_code.lower()}")
    username = f"admin_{admin_id_code.lower()}_{index}"
    
    admin_data = {
        "admin_data": {
            "first_name": f"Admin",
            "last_name": state_name.split()[0] if state_name.split() else "Admin",
            "email": admin_email,
            "phone": f"+91-{random.randint(9000000000, 9999999999)}",
            "date_of_birth": "1980-01-15",
            "gender": random.choice(["M", "F"]),
            "address": f"{first_district}, {state_name}",
            "admin_id": f"{admin_id_code}_ADMIN_{index:03d}",
            "designation": "State Admin",
            "department": "Education",
            "joining_date": "2020-01-01",
            "state": state_name,
            "district": first_district,
            "aadhar_number": f"{random.randint(1000, 9999)}-{random.randint(1000, 9999)}-{random.randint(1000, 9999)}",
            "pan_number": f"{''.join(random.choices(string.ascii_uppercase, k=5))}{random.randint(1000, 9999)}{random.choice(string.ascii_uppercase)}",
            "is_super_admin": False
        },
        "user_data": {
            "username": username,
            "email": admin_email,
            "password": "password123",
            "role": "admin"
        }
    }
    
    logger.info(f"Creating admin account for {state_name}: {admin_email}")
    logger.info(f"  Username: {username}")
    logger.info(f"  Email: {admin_email}")
    logger.info(f"  Password: '{admin_data['user_data']['password']}' (length: {len(admin_data['user_data']['password'])})")
    response = make_request("POST", "/rbac/super-admin/create-admin", 
                          token=created_data["superadmin_token"], 
                          data=admin_data)
    
    if response.status_code == 201:
        admin_info = response.json()
        logger.info(f"Admin account created successfully for {state_name} (ID: {admin_info['id']})")
        
        # Initial delay to ensure database transaction is committed
        time.sleep(1.0)  # Increased from 0.5s to 1.0s
        
        # Try login with retry mechanism (database might need time to commit)
        logger.debug(f"Attempting login for admin: username={username}, email={admin_email}")
        admin_token = None
        
        # Retry up to 5 times with increasing delays
        for attempt in range(1, 6):
            # Try username first (more reliable)
            admin_token = login(username, "password123")
            if admin_token:
                logger.debug(f"Login successful with username on attempt {attempt}")
                break
            
            # Fallback to email
            admin_token = login(admin_email, "password123")
            if admin_token:
                logger.debug(f"Login successful with email on attempt {attempt}")
                break
            
            if attempt < 5:
                wait_time = attempt * 1.0  # 1.0s, 2.0s, 3.0s, 4.0s
                logger.debug(f"Login attempt {attempt} failed, waiting {wait_time}s before retry...")
                time.sleep(wait_time)
        
        if admin_token:
            result = {
                "admin_id": admin_info["id"],
                "token": admin_token,
                "state": state_name,
                "districts": districts,
                "email": admin_email,
                "username": username
            }
            logger.info(f"Admin setup complete for {state_name}: ID={admin_info['id']}, Username={username}, Email={admin_email}")
            print_success(f"Created admin for {state_name} (ID: {admin_info['id']})")
            return result
        else:
            warning_msg = f"Created admin for {state_name} but failed to get token after 3 attempts"
            logger.warning(warning_msg)
            logger.warning(f"  - Username tried: {username}")
            logger.warning(f"  - Email tried: {admin_email}")
            logger.warning(f"  - Password: password123")
            print_warning(warning_msg)
            return None
    else:
        error_msg = f"Failed to create admin for {state_name}: {response.text}"
        logger.error(error_msg)
        print_error(error_msg)
        return None

def create_admins_for_target_states(target_states: List[str]) -> bool:
    """Create admins for specified states only"""
    print_header("PHASE 2: Creating State Admins for Target States")
    logger.info(f"Creating admins for states: {', '.join(target_states)}")
    
    states = load_states_data()
    if not states:
        logger.error("No states data found in JSON file")
        print_error("No states data found")
        return False
    
    # Filter to only target states
    target_states_data = [s for s in states if s.get("state") in target_states]
    
    if not target_states_data:
        logger.error(f"No state data found for: {target_states}")
        print_error(f"No state data found for: {target_states}")
        return False
    
    logger.info(f"Found {len(target_states_data)} target states. Creating admins...")
    print_info(f"Creating admins for {len(target_states_data)} states: {', '.join(target_states)}")
    
    start_time = time.time()
    success_count = 0
    failure_count = 0
    
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        future_to_state = {
            executor.submit(create_admin_for_state, state, idx): state 
            for idx, state in enumerate(target_states_data, 1)
        }
        
        for future in as_completed(future_to_state):
            state = future_to_state[future]
            try:
                admin = future.result()
                if admin:
                    created_data["admins"].append(admin)
                    success_count += 1
                    logger.debug(f"Admin added to created_data list: {admin['state']}")
                else:
                    failure_count += 1
            except Exception as e:
                failure_count += 1
                error_msg = f"Error creating admin for {state.get('state', 'Unknown')}: {e}"
                logger.error(error_msg, exc_info=True)
                print_error(error_msg)
    
    elapsed = time.time() - start_time
    logger.info(f"Admin creation phase complete: {success_count} succeeded, {failure_count} failed in {elapsed:.2f}s")
    print_success(f"Created {len(created_data['admins'])} state admins")
    return len(created_data["admins"]) > 0

def get_existing_admins_for_states(target_states: List[str]) -> bool:
    """Get existing admins for specified states"""
    print_header("PHASE 2: Getting Existing Admins")
    logger.info(f"Fetching existing admins for states: {', '.join(target_states)}")
    
    all_admins = []
    for state_name in target_states:
        logger.info(f"Fetching admin for {state_name}...")
        response = make_request("GET", "/rbac/super-admin/admins", 
                              token=created_data["superadmin_token"],
                              params={"state": state_name, "limit": 10})
        
        if response.status_code == 200:
            admins = response.json()
            if admins:
                admin = admins[0]  # Get first admin for the state
                # Get admin details and login to get token
                admin_email = admin.get("email")
                if admin_email:
                    # Try to login - we need to find the username
                    # First, try common username patterns
                    username_patterns = [
                        f"admin_{state_name.lower().replace(' ', '_')[:15]}_",
                        f"admin_{state_name.lower().replace(' ', '_')}",
                    ]
                    
                    admin_token = None
                    found_username = None
                    
                    # Try username patterns first
                    for pattern in username_patterns:
                        # Try with index 1-50
                        for idx in range(1, 51):
                            username = f"{pattern}{idx}"
                            admin_token = login(username, "password123")
                            if admin_token:
                                found_username = username
                                break
                        if admin_token:
                            break
                    
                    # If username login failed, try email
                    if not admin_token:
                        admin_token = login(admin_email, "password123")
                        if admin_token:
                            found_username = admin_email  # Use email as username
                    
                    if admin_token:
                        # Get districts from states data
                        states_data = load_states_data()
                        districts = []
                        for state_data in states_data:
                            if state_data.get("state") == state_name:
                                districts = state_data.get("districts", [])
                                break
                        
                        admin_info = {
                            "admin_id": admin["id"],
                            "token": admin_token,
                            "state": state_name,
                            "districts": districts,
                            "email": admin_email,
                            "username": found_username or admin_email
                        }
                        all_admins.append(admin_info)
                        logger.info(f"✓ Found and logged in admin for {state_name} (username: {found_username or admin_email})")
                    else:
                        logger.warning(f"✗ Could not login admin for {state_name}")
            else:
                logger.warning(f"No admin found for {state_name}")
        else:
            logger.error(f"Failed to fetch admins for {state_name}: {response.text}")
    
    created_data["admins"] = all_admins
    print_success(f"Found {len(all_admins)} existing admins")
    return len(all_admins) > 0

def create_all_state_admins() -> bool:
    """Create all state admins in parallel"""
    print_header("PHASE 2: Creating State Admins")
    
    states = load_states_data()
    if not states:
        logger.error("No states data found in JSON file")
        print_error("No states data found")
        return False
    
    logger.info(f"Loaded {len(states)} states from JSON file")
    print_info(f"Found {len(states)} states. Creating admins in parallel...")
    
    start_time = time.time()
    success_count = 0
    failure_count = 0
    
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        future_to_state = {
            executor.submit(create_admin_for_state, state, idx): state 
            for idx, state in enumerate(states, 1)
        }
        
        for future in as_completed(future_to_state):
            state = future_to_state[future]
            try:
                admin = future.result()
                if admin:
                    created_data["admins"].append(admin)
                    success_count += 1
                    logger.debug(f"Admin added to created_data list: {admin['state']}")
                else:
                    failure_count += 1
            except Exception as e:
                failure_count += 1
                error_msg = f"Error creating admin for {state.get('state', 'Unknown')}: {e}"
                logger.error(error_msg, exc_info=True)
                print_error(error_msg)
    
    elapsed = time.time() - start_time
    logger.info(f"Admin creation phase complete: {success_count} succeeded, {failure_count} failed in {elapsed:.2f}s")
    print_success(f"Created {len(created_data['admins'])} state admins")
    return len(created_data["admins"]) > 0

# ==================== PHASE 3: CREATE INSTITUTIONS ====================

def create_institution(admin_info: Dict, inst_type: str, inst_index: int) -> Optional[Dict]:
    """Create a single institution"""
    state = admin_info["state"]
    districts = admin_info["districts"]
    district = random.choice(districts) if districts else "Unknown"
    
    logger.debug(f"Creating {inst_type} {inst_index} for state {state}, district {district}")
    
    inst_code = f"{state.replace(' ', '')[:5].upper()}_{inst_type.upper()}_{inst_index:03d}"
    inst_email = generate_email(f"{inst_type.lower()}_{inst_code.lower()}")
    username = f"{inst_type.lower()}_{inst_code.lower()}"
    
    institute_data = {
        "institute_data": {
            "name": f"{state} {inst_type} {inst_index}",
            "code": inst_code,
            "email": inst_email,
            "phone": f"+91-{random.randint(9000000000, 9999999999)}",
            "address": f"{random.randint(1, 999)} {inst_type} Street, {district}",
            "district": district,
            "pincode": f"{random.randint(100000, 999999)}",
            "institute_type": inst_type,
            "affiliation_number": f"AFF_{inst_code}",
            "establishment_year": random.randint(1990, 2020)
        },
        "user_data": {
            "username": username,
            "email": inst_email,
            "password": "password123",
            "role": "institute"
        }
    }
    
    logger.info(f"Creating {inst_type} institution: {inst_email} in {state}")
    logger.info(f"  Username: {username}")
    logger.info(f"  Email: {inst_email}")
    logger.info(f"  Password: '{institute_data['user_data']['password']}' (length: {len(institute_data['user_data']['password'])})")
    response = make_request("POST", "/rbac/admin/create-institute",
                          token=admin_info["token"],
                          data=institute_data)
    
    if response.status_code == 201:
        inst_info = response.json()
        logger.info(f"Institution created successfully: {inst_type} {inst_index} (ID: {inst_info['id']})")
        
        # Login to get institute token with retry
        logger.debug(f"Logging in as institute: {inst_email}, username: {username}")
        time.sleep(1.0)  # Delay for database commit
        
        inst_token = None
        for attempt in range(1, 6):
            inst_token = login(username, "password123")  # Try username first
            if inst_token:
                break
            inst_token = login(inst_email, "password123")  # Fallback to email
            if inst_token:
                break
            if attempt < 5:
                time.sleep(attempt * 1.0)
        if inst_token:
            result = {
                "institute_id": inst_info["id"],
                "token": inst_token,
                "admin_id": admin_info["admin_id"],
                "type": inst_type,
                "email": inst_email,
                "username": username,
                "name": inst_info.get("name", f"{inst_type} {inst_index}")
            }
            logger.debug(f"Institute setup complete: ID={inst_info['id']}, Email={inst_email}, Username={username}")
            print_success(f"Created {inst_type} {inst_index} for {state} (ID: {inst_info['id']})")
            return result
        else:
            warning_msg = f"Created {inst_type} but failed to get token"
            logger.warning(warning_msg)
            print_warning(warning_msg)
            return None
    else:
        error_msg = f"Failed to create {inst_type} {inst_index} for {state}: {response.text}"
        logger.error(error_msg)
        print_error(error_msg)
        return None

def create_institutions_for_admin(admin_info: Dict) -> List[Dict]:
    """Create 2 institutions (1 school + 1 college) for an admin"""
    institutions = []
    
    # Create 1 school
    inst = create_institution(admin_info, "School", 1)
    if inst:
        institutions.append(inst)
    
    # Create 1 college
    inst = create_institution(admin_info, "College", 1)
    if inst:
        institutions.append(inst)
    
    return institutions

def create_all_institutions() -> bool:
    """Create institutions for all admins in parallel"""
    print_header("PHASE 3: Creating Institutions")
    print_info(f"Creating 10 institutions (5 schools + 5 colleges) for each of {len(created_data['admins'])} admins...")
    
    all_institutions = []
    
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        future_to_admin = {
            executor.submit(create_institutions_for_admin, admin): admin 
            for admin in created_data["admins"]
        }
        
        for future in as_completed(future_to_admin):
            admin = future_to_admin[future]
            try:
                institutions = future.result()
                all_institutions.extend(institutions)
                print_success(f"Created {len(institutions)} institutions for {admin['state']}")
            except Exception as e:
                print_error(f"Error creating institutions for {admin['state']}: {e}")
    
    created_data["institutions"] = all_institutions
    print_success(f"Created {len(all_institutions)} institutions total")
    return len(all_institutions) > 0

def create_institutions_for_target_states() -> bool:
    """Create institutions only for target states (Bihar and Chhattisgarh)"""
    print_header("PHASE 3: Creating Institutions for Target States")
    
    # Filter admins to only Bihar and Chhattisgarh
    target_states = ["Bihar", "Chhattisgarh"]
    filtered_admins = [admin for admin in created_data["admins"] if admin["state"] in target_states]
    
    if not filtered_admins:
        logger.error(f"No admins found for target states: {target_states}")
        print_error(f"No admins found for {target_states}")
        return False
    
    logger.info(f"Creating institutions for {len(filtered_admins)} admins: {[a['state'] for a in filtered_admins]}")
    logger.info(f"Creating 2 institutions (1 school + 1 college) for each of {len(filtered_admins)} admins...")
    print_info(f"Creating 2 institutions (1 school + 1 college) for each of {len(filtered_admins)} admins...")
    
    all_institutions = []
    
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        future_to_admin = {
            executor.submit(create_institutions_for_admin, admin): admin 
            for admin in filtered_admins
        }
        
        for future in as_completed(future_to_admin):
            admin = future_to_admin[future]
            try:
                institutions = future.result()
                all_institutions.extend(institutions)
                print_success(f"Created {len(institutions)} institutions for {admin['state']}")
            except Exception as e:
                print_error(f"Error creating institutions for {admin['state']}: {e}")
    
    created_data["institutions"] = all_institutions
    print_success(f"Created {len(all_institutions)} institutions total")
    return len(all_institutions) > 0

# ==================== PHASE 4: CREATE TEACHERS, ACADEMIC YEARS, EXAM TYPES ====================

def create_academic_years_for_institute(inst_info: Dict) -> List[Dict]:
    """Create 5 academic years for an institute"""
    academic_years = []
    current_year = datetime.now().year
    
    for i in range(5):
        year_start = current_year - 4 + i
        year_end = year_start + 1
        class_name = f"{9 + i}th"  # 9th, 10th, 11th, 12th, 13th
        
        academic_year_data = {
            "name": f"{year_start}-{year_end}",
            "class_name": class_name,
            "start_date": f"{year_start}-04-01",
            "end_date": f"{year_end}-03-31",
            "is_current": (i == 4)  # Last one is current
        }
        
        response = make_request("POST", "/academic-years/",
                              token=inst_info["token"],
                              data=academic_year_data)
        
        if response.status_code == 201:
            ay_info = response.json()
            academic_years.append({
                "academic_year_id": ay_info["id"],
                "institute_id": inst_info["institute_id"],
                "name": academic_year_data["name"],
                "class_name": class_name
            })
            print_success(f"Created academic year {academic_year_data['name']} for institute {inst_info['institute_id']}")
    
    return academic_years

def create_exam_types_for_institute(inst_info: Dict) -> List[Dict]:
    """Create exam types (tests/end semester) for an institute"""
    exam_types_data = [
        {"name": "Unit Test 1", "code": "UT1", "weightage": 0.2, "max_marks": 25},
        {"name": "Unit Test 2", "code": "UT2", "weightage": 0.2, "max_marks": 25},
        {"name": "Mid-Term Exam", "code": "MT", "weightage": 0.3, "max_marks": 50},
        {"name": "End Semester", "code": "ES", "weightage": 0.5, "max_marks": 100},
        {"name": "Final Exam", "code": "FE", "weightage": 0.5, "max_marks": 100}
    ]
    
    exam_types = []
    for exam_type_data in exam_types_data:
        response = make_request("POST", "/exam-types/",
                              token=inst_info["token"],
                              data=exam_type_data)
        
        if response.status_code == 201:
            et_info = response.json()
            exam_types.append({
                "exam_type_id": et_info["id"],
                "institute_id": inst_info["institute_id"],
                "name": exam_type_data["name"],
                "max_marks": exam_type_data["max_marks"]
            })
    
    return exam_types

def create_subjects_for_institute(inst_info: Dict) -> List[Dict]:
    """Create subjects for an institute"""
    subjects_data = [
        {"name": "Mathematics", "code": "MATH101", "max_marks": 100},
        {"name": "Physics", "code": "PHY101", "max_marks": 100},
        {"name": "Chemistry", "code": "CHEM101", "max_marks": 100},
        {"name": "English", "code": "ENG101", "max_marks": 100},
        {"name": "Hindi", "code": "HIN101", "max_marks": 100}
    ]
    
    subjects = []
    for subject_data in subjects_data:
        response = make_request("POST", "/subjects/",
                              token=inst_info["token"],
                              data=subject_data)
        
        if response.status_code == 201:
            subj_info = response.json()
            subjects.append({
                "subject_id": subj_info["id"],
                "institute_id": inst_info["institute_id"],
                "name": subject_data["name"]
            })
    
    return subjects

def create_teacher_for_institute(inst_info: Dict, teacher_index: int) -> Optional[Dict]:
    """Create a single teacher for an institute"""
    teacher_email = generate_email(f"teacher_{inst_info['institute_id']}_{teacher_index}")
    username = f"teacher_{inst_info['institute_id']}_{teacher_index}"
    
    teacher_data = {
        "teacher_data": {
            "first_name": f"Teacher",
            "last_name": f"Name{teacher_index}",
            "email": teacher_email,
            "phone": f"+91-{random.randint(9000000000, 9999999999)}",
            "date_of_birth": f"{random.randint(1970, 1990)}-{random.randint(1, 12):02d}-{random.randint(1, 28):02d}",
            "gender": random.choice(["M", "F"]),
            "address": f"Teacher Address {teacher_index}",
            "employee_id": f"EMP_{inst_info['institute_id']}_{teacher_index:03d}",
            "joining_date": f"{random.randint(2015, 2020)}-01-01",
            "qualification": random.choice(["M.Sc.", "M.A.", "B.Ed.", "Ph.D."]),
            "specialization": random.choice(["Mathematics", "Physics", "Chemistry", "English", "Hindi"]),
            "experience_years": random.randint(1, 15),
            "department": random.choice(["Science", "Arts", "Commerce"]),
            "designation": random.choice(["Teacher", "Senior Teacher", "Head Teacher"]),
            "salary": random.uniform(30000, 80000),
            "aadhar_number": f"{random.randint(1000, 9999)}-{random.randint(1000, 9999)}-{random.randint(1000, 9999)}",
            "pan_number": f"{''.join(random.choices(string.ascii_uppercase, k=5))}{random.randint(1000, 9999)}{random.choice(string.ascii_uppercase)}"
        },
        "user_data": {
            "username": username,
            "email": teacher_email,
            "password": "password123",
            "role": "teacher"
        }
    }
    
    logger.info(f"Creating teacher {teacher_index + 1}/10 for {inst_info['name']}")
    logger.info(f"  Username: {username}")
    logger.info(f"  Email: {teacher_email}")
    logger.info(f"  Password: '{teacher_data['user_data']['password']}' (length: {len(teacher_data['user_data']['password'])})")
    response = make_request("POST", "/rbac/institute/create-teacher",
                          token=inst_info["token"],
                          data=teacher_data)
    
    if response.status_code == 201:
        teacher_info = response.json()
        # Login to get teacher token with retry
        logger.debug(f"Logging in as teacher: {teacher_email}, username: {username}")
        time.sleep(1.0)  # Delay for database commit
        
        teacher_token = None
        for attempt in range(1, 6):
            teacher_token = login(username, "password123")  # Try username first
            if teacher_token:
                break
            teacher_token = login(teacher_email, "password123")  # Fallback to email
            if teacher_token:
                break
            if attempt < 5:
                time.sleep(attempt * 1.0)
        if teacher_token:
            result = {
                "teacher_id": teacher_info["id"],
                "token": teacher_token,
                "institute_id": inst_info["institute_id"],
                "email": teacher_email,
                "username": username,
                "name": f"{teacher_info.get('first_name', '')} {teacher_info.get('last_name', '')}".strip()
            }
            return result
    
    return None

def setup_institute_data(inst_info: Dict) -> Dict:
    """Setup all data for an institute: academic years, exam types, subjects, teachers"""
    print_info(f"Setting up data for institute {inst_info['institute_id']}...")
    
    # Create academic years
    academic_years = create_academic_years_for_institute(inst_info)
    
    # Create exam types
    exam_types = create_exam_types_for_institute(inst_info)
    
    # Create subjects
    subjects = create_subjects_for_institute(inst_info)
    
    # Create 10 teachers
    teachers = []
    for i in range(1, 11):
        teacher = create_teacher_for_institute(inst_info, i)
        if teacher:
            teachers.append(teacher)
    
    return {
        "academic_years": academic_years,
        "exam_types": exam_types,
        "subjects": subjects,
        "teachers": teachers
    }

def setup_all_institutes() -> bool:
    """Setup data for all institutes in parallel"""
    print_header("PHASE 4: Creating Teachers, Academic Years, and Exam Types")
    print_info(f"Setting up data for {len(created_data['institutions'])} institutions...")
    
    all_academic_years = []
    all_exam_types = []
    all_subjects = []
    all_teachers = []
    
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        future_to_inst = {
            executor.submit(setup_institute_data, inst): inst 
            for inst in created_data["institutions"]
        }
        
        for future in as_completed(future_to_inst):
            inst = future_to_inst[future]
            try:
                data = future.result()
                all_academic_years.extend(data["academic_years"])
                all_exam_types.extend(data["exam_types"])
                all_subjects.extend(data["subjects"])
                all_teachers.extend(data["teachers"])
                print_success(f"Setup complete for institute {inst['institute_id']}: {len(data['teachers'])} teachers, {len(data['academic_years'])} academic years")
            except Exception as e:
                print_error(f"Error setting up institute {inst['institute_id']}: {e}")
    
    created_data["academic_years"] = all_academic_years
    created_data["exam_types"] = all_exam_types
    created_data["subjects"] = all_subjects
    created_data["teachers"] = all_teachers
    
    print_success(f"Created {len(all_teachers)} teachers, {len(all_academic_years)} academic years, {len(all_exam_types)} exam types, {len(all_subjects)} subjects")
    return len(all_teachers) > 0

# ==================== PHASE 5: CREATE STUDENTS ====================

def create_student_for_teacher(teacher_info: Dict, student_index: int) -> Optional[Dict]:
    """Create a single student for a teacher"""
    student_email = generate_email(f"student_{teacher_info['teacher_id']}_{student_index}")
    username = f"student_{teacher_info['teacher_id']}_{student_index}"
    
    student_data = {
        "student_data": {
            "first_name": f"Student",
            "last_name": f"Name{student_index}",
            "email": student_email,
            "phone": f"+91-{random.randint(9000000000, 9999999999)}",
            "date_of_birth": f"{random.randint(2005, 2010)}-{random.randint(1, 12):02d}-{random.randint(1, 28):02d}",
            "gender": random.choice(["M", "F"]),
            "address": f"Student Address {student_index}",
            "enrollment_number": f"ENR_{teacher_info['teacher_id']}_{student_index:03d}",
            "admission_date": f"{random.randint(2020, 2023)}-04-01",
            "current_class": random.choice(["9th", "10th", "11th", "12th"]),
            "roll_number": str(student_index),
            "parent_name": f"Parent {student_index}",
            "parent_phone": f"+91-{random.randint(9000000000, 9999999999)}",
            "parent_email": generate_email(f"parent_{student_index}"),
            "blood_group": random.choice(["A+", "B+", "O+", "AB+", "A-", "B-", "O-", "AB-"]),
            "aadhar_number": f"{random.randint(1000, 9999)}-{random.randint(1000, 9999)}-{random.randint(1000, 9999)}",
            "class_teacher_id": teacher_info["teacher_id"]
        },
        "user_data": {
            "username": username,
            "email": student_email,
            "password": "password123",
            "role": "student"
        }
    }
    
    response = make_request("POST", "/rbac/teacher/create-student",
                          token=teacher_info["token"],
                          data=student_data)
    
    if response.status_code == 201:
        student_info = response.json()
        return {
            "student_id": student_info["id"],
            "teacher_id": teacher_info["teacher_id"],
            "institute_id": teacher_info["institute_id"],
            "username": username,
            "email": student_email
        }
    
    return None

def create_students_for_teacher(teacher_info: Dict) -> List[Dict]:
    """Create 10 students for a teacher"""
    students = []
    for i in range(1, 11):
        student = create_student_for_teacher(teacher_info, i)
        if student:
            students.append(student)
    return students

def create_all_students() -> bool:
    """Create students only for first teacher of each institute"""
    print_header("PHASE 5: Creating Students")
    
    # Group teachers by institute
    teachers_by_institute = {}
    for teacher in created_data["teachers"]:
        inst_id = teacher["institute_id"]
        if inst_id not in teachers_by_institute:
            teachers_by_institute[inst_id] = []
        teachers_by_institute[inst_id].append(teacher)
    
    # Only create students for first teacher of each institute
    target_teachers = []
    for inst_id, teachers in teachers_by_institute.items():
        if teachers:
            target_teachers.append(teachers[0])  # First teacher only
            logger.info(f"Will create students for first teacher of institute {inst_id}")
    
    logger.info(f"Creating 10 students for {len(target_teachers)} teachers (1 per institute)...")
    print_info(f"Creating 10 students for each of {len(target_teachers)} teachers (1 per institute)...")
    
    all_students = []
    
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        future_to_teacher = {
            executor.submit(create_students_for_teacher, teacher): teacher 
            for teacher in target_teachers
        }
        
        for future in as_completed(future_to_teacher):
            teacher = future_to_teacher[future]
            try:
                students = future.result()
                all_students.extend(students)
                print_success(f"Created {len(students)} students for teacher {teacher['teacher_id']}")
            except Exception as e:
                print_error(f"Error creating students for teacher {teacher['teacher_id']}: {e}")
    
    created_data["students"] = all_students
    print_success(f"Created {len(all_students)} students total")
    return len(all_students) > 0

# ==================== PHASE 6: POPULATE ATTENDANCE ====================

def populate_attendance_for_student(student_info: Dict) -> int:
    """Populate attendance for a student for 2 months"""
    logger.debug(f"Populating attendance for student ID: {student_info['student_id']}")
    
    # Find the teacher token for this student's teacher
    teacher = next((t for t in created_data["teachers"] 
                   if t["teacher_id"] == student_info["teacher_id"]), None)
    if not teacher:
        logger.warning(f"Teacher not found for student {student_info['student_id']}")
        return 0
    
    teacher_token = teacher["token"]
    
    # Get academic year and subject for this student's institute
    institute_academic_years = [ay for ay in created_data["academic_years"] 
                               if ay["institute_id"] == student_info["institute_id"]]
    institute_subjects = [s for s in created_data["subjects"] 
                          if s["institute_id"] == student_info["institute_id"]]
    
    if not institute_academic_years or not institute_subjects:
        return 0
    
    academic_year_id = institute_academic_years[-1]["academic_year_id"]  # Use current academic year
    subject_id = random.choice(institute_subjects)["subject_id"]
    
    # Generate dates for last 2 months (excluding weekends)
    end_date = date.today()
    start_date = end_date - timedelta(days=60)
    
    attendance_count = 0
    current_date = start_date
    total_days = 0
    
    logger.debug(f"Generating attendance from {start_date} to {end_date} for student {student_info['student_id']}")
    
    while current_date <= end_date:
        # Skip weekends
        if current_date.weekday() < 5:  # Monday = 0, Friday = 4
            total_days += 1
            status = random.choices(
                ["Present", "Absent", "Late", "Excused"],
                weights=[75, 15, 5, 5]  # 75% present, 15% absent, etc.
            )[0]
            
            attendance_data = {
                "student_id": student_info["student_id"],
                "attendance_date": str(current_date),
                "status": status,
                "subject_id": subject_id,
                "academic_year_id": academic_year_id,
                "remarks": None
            }
            
            response = make_request("POST", "/attendance/mark",
                                  token=teacher_token,
                                  data=attendance_data)
            
            if response.status_code == 201:
                attendance_count += 1
            else:
                logger.warning(f"Failed to mark attendance for student {student_info['student_id']} on {current_date}: {response.text[:200]}")
        
        current_date += timedelta(days=1)
    
    logger.debug(f"Attendance populated for student {student_info['student_id']}: {attendance_count}/{total_days} records created")
    return attendance_count

def populate_attendance_for_teacher(teacher_info: Dict) -> int:
    """Populate attendance for all students of a teacher"""
    students = [s for s in created_data["students"] 
                if s["teacher_id"] == teacher_info["teacher_id"]]
    
    total_attendance = 0
    for student in students:
        count = populate_attendance_for_student(student)
        total_attendance += count
    
    return total_attendance

def populate_all_attendance() -> bool:
    """Populate attendance for all students in parallel"""
    print_header("PHASE 6: Populating Attendance (2 months)")
    print_info(f"Populating attendance for students under {len(created_data['teachers'])} teachers...")
    
    total_attendance = 0
    
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        future_to_teacher = {
            executor.submit(populate_attendance_for_teacher, teacher): teacher 
            for teacher in created_data["teachers"]
        }
        
        for future in as_completed(future_to_teacher):
            teacher = future_to_teacher[future]
            try:
                count = future.result()
                total_attendance += count
                print_success(f"Populated {count} attendance records for teacher {teacher['teacher_id']}")
            except Exception as e:
                print_error(f"Error populating attendance for teacher {teacher['teacher_id']}: {e}")
    
    print_success(f"Populated {total_attendance} attendance records total")
    return total_attendance > 0

# ==================== PHASE 7: POPULATE MARKS ====================

def populate_marks_for_student(student_info: Dict) -> int:
    """Populate marks for a student for a whole academic year"""
    logger.debug(f"Populating marks for student ID: {student_info['student_id']}")
    
    # Find the teacher token for this student's teacher
    teacher = next((t for t in created_data["teachers"] 
                   if t["teacher_id"] == student_info["teacher_id"]), None)
    if not teacher:
        logger.warning(f"Teacher not found for student {student_info['student_id']}")
        return 0
    
    teacher_token = teacher["token"]
    
    # Get academic year, subjects, and exam types for this student's institute
    institute_academic_years = [ay for ay in created_data["academic_years"] 
                               if ay["institute_id"] == student_info["institute_id"]]
    institute_subjects = [s for s in created_data["subjects"] 
                          if s["institute_id"] == student_info["institute_id"]]
    institute_exam_types = [et for et in created_data["exam_types"] 
                           if et["institute_id"] == student_info["institute_id"]]
    
    if not institute_academic_years or not institute_subjects or not institute_exam_types:
        return 0
    
    academic_year_id = institute_academic_years[-1]["academic_year_id"]  # Use current academic year
    
    marks_count = 0
    
    # For each subject, create marks for each exam type
    for subject in institute_subjects:
        for exam_type in institute_exam_types:
            # Get max_marks from exam_type (stored during creation)
            max_marks = exam_type.get("max_marks", 100.0)
            
            # Generate random marks (60-95% of max marks)
            marks_obtained = round(random.uniform(0.6, 0.95) * max_marks, 2)
            
            # Generate exam date within academic year
            exam_date = date.today() - timedelta(days=random.randint(1, 180))
            
            marks_data = {
                "student_id": student_info["student_id"],
                "subject_id": subject["subject_id"],
                "academic_year_id": academic_year_id,
                "exam_type_id": exam_type["exam_type_id"],
                "marks_obtained": marks_obtained,
                "max_marks": max_marks,
                "exam_date": str(exam_date),
                "remarks": random.choice(["Good", "Excellent", "Needs Improvement", None])
            }
            
            response = make_request("POST", "/marks/upload",
                                  token=teacher_token,
                                  data=marks_data)
            
            if response.status_code == 201:
                marks_count += 1
            else:
                logger.warning(f"Failed to upload marks for student {student_info['student_id']}, subject {subject['subject_id']}, exam {exam_type['exam_type_id']}: {response.text[:200]}")
    
    logger.debug(f"Marks populated for student {student_info['student_id']}: {marks_count} records created")
    return marks_count

def populate_marks_for_teacher(teacher_info: Dict) -> int:
    """Populate marks for all students of a teacher"""
    students = [s for s in created_data["students"] 
                if s["teacher_id"] == teacher_info["teacher_id"]]
    
    total_marks = 0
    for student in students:
        count = populate_marks_for_student(student)
        total_marks += count
    
    return total_marks

def populate_all_marks() -> bool:
    """Populate marks for all students in parallel"""
    print_header("PHASE 7: Populating Marks (Full Academic Year)")
    print_info(f"Populating marks for students under {len(created_data['teachers'])} teachers...")
    
    total_marks = 0
    
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        future_to_teacher = {
            executor.submit(populate_marks_for_teacher, teacher): teacher 
            for teacher in created_data["teachers"]
        }
        
        for future in as_completed(future_to_teacher):
            teacher = future_to_teacher[future]
            try:
                count = future.result()
                total_marks += count
                print_success(f"Populated {count} marks records for teacher {teacher['teacher_id']}")
            except Exception as e:
                print_error(f"Error populating marks for teacher {teacher['teacher_id']}: {e}")
    
    print_success(f"Populated {total_marks} marks records total")
    return total_marks > 0

# ==================== CREDENTIALS LOGGING ====================

def log_extensive_data_credentials():
    """Log usernames and passwords for entities with extensively populated data"""
    logger.info("="*80)
    logger.info("EXTENSIVE DATA POPULATION - CREDENTIALS")
    logger.info("="*80)
    
    # Get institutes with extensive data (all 4 institutes)
    extensive_institutes = created_data["institutions"]
    
    # Get teachers with students (first teacher of each institute)
    teachers_by_institute = {}
    for teacher in created_data["teachers"]:
        inst_id = teacher["institute_id"]
        if inst_id not in teachers_by_institute:
            teachers_by_institute[inst_id] = []
        teachers_by_institute[inst_id].append(teacher)
    
    extensive_teachers = []
    for inst_id, teachers in teachers_by_institute.items():
        if teachers:
            extensive_teachers.append(teachers[0])  # First teacher only
    
    # Get all students (they all have extensive data)
    extensive_students = created_data["students"]
    
    print_header("EXTENSIVE DATA POPULATION - CREDENTIALS")
    print_info("\n📋 INSTITUTES WITH EXTENSIVE DATA:")
    logger.info("\n📋 INSTITUTES WITH EXTENSIVE DATA:")
    for inst in extensive_institutes:
        inst_name = inst.get("name", f"{inst['type']} (ID: {inst['institute_id']})")
        username = inst.get("username", inst.get("email", "N/A"))
        password = "password123"
        print_info(f"  • {inst_name}")
        print_info(f"    Username: {username}")
        print_info(f"    Password: {password}")
        logger.info(f"  • {inst_name}")
        logger.info(f"    Username: {username}")
        logger.info(f"    Password: {password}")
    
    print_info("\n👨‍🏫 TEACHERS WITH EXTENSIVE DATA (Students under them):")
    logger.info("\n👨‍🏫 TEACHERS WITH EXTENSIVE DATA (Students under them):")
    for teacher in extensive_teachers:
        teacher_name = teacher.get("name", f"Teacher (ID: {teacher['teacher_id']})")
        username = teacher.get("username", teacher.get("email", "N/A"))
        password = "password123"
        student_count = len([s for s in extensive_students if s["teacher_id"] == teacher["teacher_id"]])
        print_info(f"  • {teacher_name} (Institute ID: {teacher['institute_id']})")
        print_info(f"    Username: {username}")
        print_info(f"    Password: {password}")
        print_info(f"    Students: {student_count}")
        logger.info(f"  • {teacher_name} (Institute ID: {teacher['institute_id']})")
        logger.info(f"    Username: {username}")
        logger.info(f"    Password: {password}")
        logger.info(f"    Students: {student_count}")
    
    print_info("\n👨‍🎓 STUDENTS WITH EXTENSIVE DATA (Attendance & Marks populated):")
    logger.info("\n👨‍🎓 STUDENTS WITH EXTENSIVE DATA (Attendance & Marks populated):")
    for student in extensive_students:
        username = student.get("username", student.get("email", "N/A"))
        password = "password123"
        print_info(f"  • Student ID: {student['student_id']}")
        print_info(f"    Username: {username}")
        print_info(f"    Password: {password}")
        logger.info(f"  • Student ID: {student['student_id']}")
        logger.info(f"    Username: {username}")
        logger.info(f"    Password: {password}")
    
    logger.info("="*80)
    print_info("="*80)
    
    # Also save to a separate credentials file
    credentials_file = LOG_DIR / f"extensive_data_credentials_{TIMESTAMP}.txt"
    try:
        with open(credentials_file, 'w', encoding='utf-8') as f:
            f.write("="*80 + "\n")
            f.write("EXTENSIVE DATA POPULATION - CREDENTIALS\n")
            f.write("="*80 + "\n\n")
            
            f.write("INSTITUTES WITH EXTENSIVE DATA:\n")
            f.write("-"*80 + "\n")
            for inst in extensive_institutes:
                inst_name = inst.get("name", f"{inst['type']} (ID: {inst['institute_id']})")
                username = inst.get("username", inst.get("email", "N/A"))
                f.write(f"Institute: {inst_name}\n")
                f.write(f"  Username: {username}\n")
                f.write(f"  Password: password123\n\n")
            
            f.write("\nTEACHERS WITH EXTENSIVE DATA:\n")
            f.write("-"*80 + "\n")
            for teacher in extensive_teachers:
                teacher_name = teacher.get("name", f"Teacher (ID: {teacher['teacher_id']})")
                username = teacher.get("username", teacher.get("email", "N/A"))
                student_count = len([s for s in extensive_students if s["teacher_id"] == teacher["teacher_id"]])
                f.write(f"Teacher: {teacher_name} (Institute ID: {teacher['institute_id']})\n")
                f.write(f"  Username: {username}\n")
                f.write(f"  Password: password123\n")
                f.write(f"  Students: {student_count}\n\n")
            
            f.write("\nSTUDENTS WITH EXTENSIVE DATA:\n")
            f.write("-"*80 + "\n")
            for student in extensive_students:
                username = student.get("username", student.get("email", "N/A"))
                f.write(f"Student ID: {student['student_id']}\n")
                f.write(f"  Username: {username}\n")
                f.write(f"  Password: password123\n\n")
        
        logger.info(f"Credentials saved to: {credentials_file}")
        print_info(f"\n📄 Credentials file: {credentials_file}")
    except Exception as e:
        logger.error(f"Failed to save credentials file: {e}")

# ==================== MAIN EXECUTION ====================

def main():
    """Main execution function"""
    print_header("SIH-3 COMPREHENSIVE DATA POPULATION SCRIPT")
    logger.info("="*80)
    logger.info("SIH-3 COMPREHENSIVE DATA POPULATION SCRIPT STARTED")
    logger.info("="*80)
    logger.info(f"Configuration:")
    logger.info(f"  Base URL: {BASE_URL}")
    logger.info(f"  API Prefix: {API_PREFIX}")
    logger.info(f"  Max Workers: {MAX_WORKERS}")
    logger.info(f"  Superadmin Email: {SUPERADMIN_EMAIL}")
    logger.info(f"  Log File: {LOG_FILE}")
    logger.info("="*80)
    
    print_info("Starting data population with parallel processing...")
    print_info(f"Base URL: {BASE_URL}")
    print_info(f"Max Workers: {MAX_WORKERS}")
    print_info(f"Log File: {LOG_FILE}\n")
    
    start_time = time.time()
    
    # Phase 1: Login as superadmin
    if not login_superadmin():
        print_error("Cannot proceed without superadmin access")
        return False
    
    # Phase 2: Create admins for Bihar and Chhattisgarh only
    target_states = ["Bihar", "Chhattisgarh"]
    if not create_admins_for_target_states(target_states):
        print_error(f"Failed to create admins for {target_states}")
        return False
    
    # Phase 3: Create institutions for target states only
    if not create_institutions_for_target_states():
        print_error("Failed to create institutions")
        return False
    
    # Phase 4: Setup institute data (teachers, academic years, exam types, subjects)
    if not setup_all_institutes():
        print_error("Failed to setup institute data")
        return False
    
    # Phase 5: Create students
    if not create_all_students():
        print_error("Failed to create students")
        return False
    
    # Phase 6: Populate attendance
    if not populate_all_attendance():
        print_warning("Failed to populate some attendance records")
    
    # Phase 7: Populate marks
    if not populate_all_marks():
        print_warning("Failed to populate some marks records")
    
    # Log credentials for entities with extensive data
    log_extensive_data_credentials()
    
    # Summary
    elapsed_time = time.time() - start_time
    print_header("DATA POPULATION COMPLETE")
    
    # Calculate statistics
    schools_count = len([i for i in created_data['institutions'] if i['type'] == 'School'])
    colleges_count = len([i for i in created_data['institutions'] if i['type'] == 'College'])
    total_attendance = sum(len([s for s in created_data['students'] 
                               if s['institute_id'] == inst['institute_id']]) * 40  # ~40 weekdays in 2 months
                          for inst in created_data['institutions'])
    total_marks = len(created_data['students']) * len(created_data['subjects']) * len(created_data['exam_types'])
    
    # Create summary dictionary
    summary = {
        "execution_info": {
            "timestamp": datetime.now().isoformat(),
            "start_time": datetime.fromtimestamp(start_time).isoformat(),
            "end_time": datetime.now().isoformat(),
            "total_execution_time_seconds": round(elapsed_time, 2),
            "total_execution_time_minutes": round(elapsed_time / 60, 2),
            "base_url": BASE_URL,
            "max_workers": MAX_WORKERS
        },
        "created_entities": {
            "state_admins": len(created_data['admins']),
            "institutions": {
                "total": len(created_data['institutions']),
                "schools": schools_count,
                "colleges": colleges_count
            },
            "teachers": len(created_data['teachers']),
            "students": len(created_data['students']),
            "academic_years": len(created_data['academic_years']),
            "exam_types": len(created_data['exam_types']),
            "subjects": len(created_data['subjects'])
        },
        "estimated_records": {
            "attendance_records": total_attendance,
            "marks_records": total_marks
        },
        "states_processed": [admin['state'] for admin in created_data['admins']],
        "log_files": {
            "detailed_log": str(LOG_FILE),
            "summary_file": str(SUMMARY_FILE)
        }
    }
    
    # Save summary to JSON file
    try:
        with open(SUMMARY_FILE, 'w', encoding='utf-8') as f:
            json.dump(summary, f, indent=2, ensure_ascii=False)
        logger.info(f"Summary report saved to: {SUMMARY_FILE}")
    except Exception as e:
        logger.error(f"Failed to save summary file: {e}")
    
    # Comprehensive summary logging
    logger.info("="*80)
    logger.info("DATA POPULATION COMPLETE - SUMMARY")
    logger.info("="*80)
    logger.info(f"Total Execution Time: {elapsed_time:.2f} seconds ({elapsed_time/60:.2f} minutes)")
    logger.info(f"State Admins Created: {len(created_data['admins'])}")
    logger.info(f"Institutions Created: {len(created_data['institutions'])}")
    logger.info(f"  - Schools: {schools_count}")
    logger.info(f"  - Colleges: {colleges_count}")
    logger.info(f"Teachers Created: {len(created_data['teachers'])}")
    logger.info(f"Students Created: {len(created_data['students'])}")
    logger.info(f"Academic Years Created: {len(created_data['academic_years'])}")
    logger.info(f"Exam Types Created: {len(created_data['exam_types'])}")
    logger.info(f"Subjects Created: {len(created_data['subjects'])}")
    logger.info("="*80)
    logger.info(f"Estimated Attendance Records: ~{total_attendance}")
    logger.info(f"Estimated Marks Records: ~{total_marks}")
    logger.info("="*80)
    logger.info(f"Detailed log file: {LOG_FILE}")
    logger.info(f"Summary report file: {SUMMARY_FILE}")
    logger.info("="*80)
    
    print_success(f"Total time: {elapsed_time:.2f} seconds")
    print_info(f"Created {len(created_data['admins'])} state admins")
    print_info(f"Created {len(created_data['institutions'])} institutions")
    print_info(f"Created {len(created_data['teachers'])} teachers")
    print_info(f"Created {len(created_data['students'])} students")
    print_info(f"Created {len(created_data['academic_years'])} academic years")
    print_info(f"Created {len(created_data['exam_types'])} exam types")
    print_info(f"Created {len(created_data['subjects'])} subjects")
    print_info(f"\n📄 Detailed logs: {LOG_FILE}")
    print_info(f"📊 Summary report: {SUMMARY_FILE}")
    print_success("\nAll data has been populated successfully!")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        logger.warning("Script interrupted by user (Ctrl+C)")
        print_warning("\nScript interrupted by user")
        sys.exit(1)
    except Exception as e:
        logger.critical(f"Unexpected error occurred: {e}", exc_info=True)
        print_error(f"\nUnexpected error: {e}")
        traceback.print_exc()
        sys.exit(1)

