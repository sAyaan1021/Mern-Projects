"""Test script to verify password hash"""
from app.core.security import verify_password, get_password_hash

# The hash from the database (OLD - doesn't match)
db_hash_old = "$2b$12$BU7R9bjcPrRYJMuBhafr4.pJ6i6KIt3SyfDdIqQRgDi4KT3fMGWwa"
# The NEW hash for password123
db_hash_new = "$2b$12$GEA.YrnYJWRYbXFss/pEle8uXCQBM2beVwJrMsKhJGkQt47Q9QdEe"
test_password = "password123"

print("=" * 60)
print("PASSWORD HASH VERIFICATION TEST")
print("=" * 60)
print()

print(f"Testing password: '{test_password}'")
print()

print("1. Testing OLD hash from database:")
print(f"   Hash: {db_hash_old[:30]}...")
result_old = verify_password(test_password, db_hash_old)
print(f"   Verification: {result_old} ❌")
print()

print("2. Testing NEW hash (correct for 'password123'):")
print(f"   Hash: {db_hash_new[:30]}...")
result_new = verify_password(test_password, db_hash_new)
print(f"   Verification: {result_new} {'✅' if result_new else '❌'}")
print()

print("3. Generating fresh hash:")
fresh_hash = get_password_hash(test_password)
print(f"   Hash: {fresh_hash}")
fresh_result = verify_password(test_password, fresh_hash)
print(f"   Verification: {fresh_result} {'✅' if fresh_result else '❌'}")
print()

print("=" * 60)
print("CONCLUSION:")
if not result_old:
    print("❌ OLD hash does NOT match 'password123'")
    print("   → Users were created with a DIFFERENT password!")
    print("   → Solution: Update all admin passwords using fix_passwords.sql")
print("=" * 60)

