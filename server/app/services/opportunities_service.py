import yaml
import random
import os
from typing import Dict, List, Any
from pathlib import Path
from loguru import logger

# Base path for data files
BASE_DIR = Path(__file__).parent.parent
DATA_DIR = BASE_DIR / "data"

# Cache for loaded YAML data
_yaml_cache: Dict[str, Any] = {}


def _load_yaml_file(file_path: Path) -> Any:
    """Load and parse a YAML file, with caching"""
    cache_key = str(file_path)
    
    if cache_key in _yaml_cache:
        return _yaml_cache[cache_key]
    
    try:
        if not file_path.exists():
            logger.error(f"YAML file not found: {file_path}")
            return None
        
        with open(file_path, 'r', encoding='utf-8') as f:
            data = yaml.safe_load(f)
            _yaml_cache[cache_key] = data
            logger.info(f"Loaded YAML file: {file_path}")
            return data
    except Exception as e:
        logger.error(f"Error loading YAML file {file_path}: {e}")
        return None


def _get_random_items(items: List[Any], count: int = 5) -> List[Any]:
    """Get random items from a list"""
    if not items:
        return []
    
    # If we have fewer items than requested, return all
    if len(items) <= count:
        return items
    
    # Return random sample
    return random.sample(items, count)


def get_student_opportunities() -> Dict[str, List[Any]]:
    """Get student opportunities (school type)"""
    result = {
        "top_colleges": [],
        "certificates": [],
        "challenges": []
    }
    
    # Load colleges
    colleges_file = DATA_DIR / "student" / "colleges.yaml"
    colleges_data = _load_yaml_file(colleges_file)
    if colleges_data and "colleges" in colleges_data:
        result["top_colleges"] = _get_random_items(colleges_data["colleges"], 5)
    
    # Load certifications
    certs_file = DATA_DIR / "student" / "certifications.yaml"
    certs_data = _load_yaml_file(certs_file)
    if certs_data and "certifications" in certs_data:
        result["certificates"] = _get_random_items(certs_data["certifications"], 5)
    
    # Load challenges
    challenges_file = DATA_DIR / "student" / "challenges.yaml"
    challenges_data = _load_yaml_file(challenges_file)
    if challenges_data and "challenges" in challenges_data:
        result["challenges"] = _get_random_items(challenges_data["challenges"], 5)
    
    return result


def get_college_opportunities() -> Dict[str, List[Any]]:
    """Get college opportunities"""
    result = {
        "jobs": [],
        "internships": [],
        "challenges": [],
        "certificates": [],
        "courses": []
    }
    
    # Load jobs
    jobs_file = DATA_DIR / "college" / "jobs.yaml"
    jobs_data = _load_yaml_file(jobs_file)
    if jobs_data and "jobs" in jobs_data:
        result["jobs"] = _get_random_items(jobs_data["jobs"], 5)
    
    # Load internships
    internships_file = DATA_DIR / "college" / "internships.yaml"
    internships_data = _load_yaml_file(internships_file)
    if internships_data and "internships" in internships_data:
        result["internships"] = _get_random_items(internships_data["internships"], 5)
    
    # Load challenges
    challenges_file = DATA_DIR / "college" / "challenges.yaml"
    challenges_data = _load_yaml_file(challenges_file)
    if challenges_data and "challenges" in challenges_data:
        result["challenges"] = _get_random_items(challenges_data["challenges"], 5)
    
    # Load certifications
    certs_file = DATA_DIR / "college" / "certifications.yaml"
    certs_data = _load_yaml_file(certs_file)
    if certs_data and "certifications" in certs_data:
        result["certificates"] = _get_random_items(certs_data["certifications"], 5)
    
    # Load courses
    courses_file = DATA_DIR / "college" / "courses.yaml"
    courses_data = _load_yaml_file(courses_file)
    if courses_data and "courses" in courses_data:
        result["courses"] = _get_random_items(courses_data["courses"], 5)
    
    return result



