#!/usr/bin/env python3
"""
Quick script to generate bcrypt password hash for SQL insertion.
Usage: python generate_password_hash.py
"""

import sys
import os

# Add the server directory to the path so we can import app modules
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.core.security import get_password_hash

if __name__ == "__main__":
    if len(sys.argv) > 1:
        password = sys.argv[1]
    else:
        password = input("Enter password to hash: ")
    
    hashed = get_password_hash(password)
    print(f"\nPassword: {password}")
    print(f"Bcrypt Hash: {hashed}")
    print(f"\nUse this hash in your SQL INSERT query.")


