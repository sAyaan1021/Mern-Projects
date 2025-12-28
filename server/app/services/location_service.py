import json
import os
from typing import Dict, List, Optional, Any
from pathlib import Path
from loguru import logger

# Base path for data files
BASE_DIR = Path(__file__).parent.parent
DATA_DIR = BASE_DIR / "data"

# Cache for loaded JSON data
_location_cache: Optional[Dict] = None


def _load_location_data() -> Dict:
    """Load and parse the state-district JSON file, with caching"""
    global _location_cache
    
    if _location_cache is not None:
        return _location_cache
    
    try:
        json_file = DATA_DIR / "state-district-data.json"
        
        if not json_file.exists():
            logger.error(f"State-district JSON file not found: {json_file}")
            return {"states": []}
        
        with open(json_file, 'r', encoding='utf-8') as f:
            data = json.load(f)
            _location_cache = data
            logger.info(f"Loaded state-district data from: {json_file}")
            return data
    except Exception as e:
        logger.error(f"Error loading state-district JSON file: {e}")
        return {"states": []}


def get_all_states() -> List[Dict[str, Any]]:
    """Get all states with their basic information"""
    try:
        data = _load_location_data()
        states = data.get("states", [])
        
        return [
            {
                "state": state_data["state"],
                "total_districts": len(state_data.get("districts", [])),
                "districts": state_data.get("districts", [])
            }
            for state_data in states
        ]
    except Exception as e:
        logger.error(f"Error getting all states: {e}")
        return []


def get_states_list() -> List[str]:
    """Get a simple list of all state names"""
    try:
        data = _load_location_data()
        states = data.get("states", [])
        return [state_data["state"] for state_data in states]
    except Exception as e:
        logger.error(f"Error getting states list: {e}")
        return []


def get_districts_by_state(state_name: str) -> List[str]:
    """Get all districts for a specific state"""
    try:
        data = _load_location_data()
        states = data.get("states", [])
        
        # Find the state (case-insensitive search)
        for state_data in states:
            if state_data["state"].lower() == state_name.lower():
                return state_data.get("districts", [])
        
        logger.warning(f"State '{state_name}' not found")
        return []
    except Exception as e:
        logger.error(f"Error getting districts for state {state_name}: {e}")
        return []


def get_state_info(state_name: str) -> Optional[Dict]:
    """Get detailed information about a specific state"""
    try:
        data = _load_location_data()
        states = data.get("states", [])
        
        # Find the state (case-insensitive search)
        for state_data in states:
            if state_data["state"].lower() == state_name.lower():
                return {
                    "state": state_data["state"],
                    "total_districts": len(state_data.get("districts", [])),
                    "districts": state_data.get("districts", [])
                }
        
        logger.warning(f"State '{state_name}' not found")
        return None
    except Exception as e:
        logger.error(f"Error getting state info for {state_name}: {e}")
        return None


def search_states(search_query: str) -> List[Dict]:
    """Search states by name (case-insensitive)"""
    try:
        data = _load_location_data()
        states = data.get("states", [])
        search_lower = search_query.lower()
        
        matching_states = [
            {
                "state": state_data["state"],
                "total_districts": len(state_data.get("districts", [])),
                "districts": state_data.get("districts", [])
            }
            for state_data in states
            if search_lower in state_data["state"].lower()
        ]
        
        return matching_states
    except Exception as e:
        logger.error(f"Error searching states: {e}")
        return []


def search_districts(state_name: str, search_query: str) -> List[str]:
    """Search districts within a state (case-insensitive)"""
    try:
        districts = get_districts_by_state(state_name)
        search_lower = search_query.lower()
        
        matching_districts = [
            district
            for district in districts
            if search_lower in district.lower()
        ]
        
        return matching_districts
    except Exception as e:
        logger.error(f"Error searching districts: {e}")
        return []


def validate_state(state_name: str) -> bool:
    """Check if a state exists"""
    try:
        states = get_states_list()
        return state_name in states or any(s.lower() == state_name.lower() for s in states)
    except Exception as e:
        logger.error(f"Error validating state: {e}")
        return False


def validate_district(state_name: str, district_name: str) -> bool:
    """Check if a district exists in a state"""
    try:
        districts = get_districts_by_state(state_name)
        return district_name in districts or any(d.lower() == district_name.lower() for d in districts)
    except Exception as e:
        logger.error(f"Error validating district: {e}")
        return False

