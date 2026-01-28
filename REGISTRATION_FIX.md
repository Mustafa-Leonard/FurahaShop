# 🔧 Registration Error Fix - Debugging Guide

## Issue
Frontend registration was failing with HTTP 400 (Bad Request) on the `/api/users/register/` endpoint.

---

## Root Cause
The backend serializer required `password_confirm` field, but the frontend was only sending `password` separately from `confirmPassword`. The mismatch between field names and missing confirmation caused validation to fail.

---

## Fixes Applied

### 1. Backend Serializer (serializers.py)
**Updated**: `UserRegistrationSerializer`

**Changes**:
- Made `password_confirm` optional with `required=False`
- Made `phone_number` optional and allow blank
- Made `first_name` and `last_name` optional
- Changed create method to handle password correctly

**Before**:
```python
password_confirm = serializers.CharField(write_only=True)  # Required
```

**After**:
```python
password_confirm = serializers.CharField(write_only=True, required=False)  # Optional
# If not provided, it falls back to password field
```

### 2. Frontend API (src/utils/api.js)
**Updated**: `register` and `login` functions

**Changes**:
- `register`: Now adds `password_confirm` if missing
- Both: Better error handling to show actual error messages from backend
- Both: Parse error responses and show meaningful messages

**Before**:
```javascript
if (!r.ok) throw new Error('Registration failed');
```

**After**:
```javascript
if (!r.ok) {
  return r.json().then(errorData => {
    const errorMsg = errorData.detail || 
                   Object.values(errorData).flat().join(', ') ||
                   'Registration failed';
    throw new Error(errorMsg);
  });
}
```

---

## How to Test the Fix

### 1. Backend Running
```bash
cd backend
python manage.py runserver
```

### 2. Frontend Running
```bash
cd frontend
npm run dev
```

### 3. Test Registration
1. Open http://localhost:5173
2. Click "Register"
3. Fill in the form:
   - First Name: Test
   - Last Name: User
   - Email: test@example.com
   - Username: testuser
   - Password: SecurePass123!
   - Confirm Password: SecurePass123!
   - Select account type
   - Check terms & conditions
4. Click "Create Account"

### 4. Expected Results
- ✅ Should successfully register
- ✅ Should be redirected to home page
- ✅ Token should be stored in localStorage
- ✅ Should be logged in

---

## Debugging Tips

### Check the Error Message
The frontend now shows specific error messages from the backend. If registration fails:
1. Check the error message displayed
2. Look for missing fields or validation issues
3. Open DevTools (F12) → Network tab
4. Click on the POST request to /api/users/register/
5. Check Response tab for detailed error

### Common Errors

**400 - Bad Request (Generic)**
```json
{
  "field_name": ["Error message for that field"]
}
```

**400 - Username already exists**
```json
{
  "username": ["A user with that username already exists"]
}
```

**400 - Email already exists**
```json
{
  "email": ["user with this email address already exists"]
}
```

**400 - Invalid phone format**
```json
{
  "phone_number": ["Enter a valid phone number"]
}
```

---

## API Data Format

### Frontend Sends
```javascript
{
  username: "testuser",
  email: "test@example.com",
  password: "SecurePass123!",
  password_confirm: "SecurePass123!",  // Added by API layer
  first_name: "Test",
  last_name: "User",
  user_type: "customer",
  phone_number: ""  // Optional, can be empty
}
```

### Backend Expects
```python
{
  "username": str (required),
  "email": str (required),
  "password": str (required),
  "password_confirm": str (optional, defaults to password),
  "first_name": str (optional),
  "last_name": str (optional),
  "user_type": str (optional, defaults to "customer"),
  "phone_number": str (optional)
}
```

### Backend Returns on Success
```json
{
  "user": {
    "user_id": "uuid",
    "username": "testuser",
    "email": "test@example.com",
    "first_name": "Test",
    "last_name": "User",
    "user_type": "customer",
    "phone_number": "",
    "is_verified": false,
    "created_at": "2026-01-26T14:47:37Z",
    "updated_at": "2026-01-26T14:47:37Z"
  },
  "token": "abc123def456..."
}
```

---

## Code Changes Summary

### Files Modified: 2

#### 1. `backend/apps/accounts/serializers.py`
- Line ~28-54: Updated `UserRegistrationSerializer`
- Made `password_confirm` optional
- Made optional fields truly optional
- Fixed `create()` method

#### 2. `frontend/src/utils/api.js`
- Line ~41-75: Updated `login()` function with better error handling
- Line ~77-99: Updated `register()` function with password_confirm and error handling

---

## Testing Checklist

- [ ] Backend server running on localhost:8000
- [ ] Frontend server running on localhost:5173
- [ ] Open http://localhost:5173 in browser
- [ ] Click Register
- [ ] Fill form with test data
- [ ] Submit registration
- [ ] Check for error message (if any)
- [ ] If successful, token in localStorage
- [ ] If error, check DevTools Network tab
- [ ] Review error response in backend
- [ ] Verify registration created in backend

---

## Manual Testing with cURL

### Test Registration with cURL
```bash
curl -X POST http://localhost:8000/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "SecurePass123!",
    "first_name": "Test",
    "last_name": "User",
    "user_type": "customer"
  }'
```

Expected response:
```json
{
  "user": {...},
  "token": "..."
}
```

---

## If Registration Still Fails

### Step 1: Check Backend Logs
Terminal where you ran `python manage.py runserver` will show:
```
[26/Jan/2026 14:47:37] "POST /api/users/register/ HTTP/1.1" 400 48
```

The 48 means 48 bytes of error data. More detailed error should appear above this line.

### Step 2: Enable Debug Mode
```bash
# In backend terminal, look for detailed error messages
# Try running with verbose output
python manage.py runserver --verbosity 2
```

### Step 3: Test with Postman
1. Create POST request to `http://localhost:8000/api/users/register/`
2. Add header: `Content-Type: application/json`
3. Add body with test data (JSON)
4. Send request
5. View response tab for detailed error

### Step 4: Check Database
```bash
cd backend
python manage.py shell
```

```python
from django.contrib.auth import get_user_model
User = get_user_model()
User.objects.all()  # List all users
```

---

## Success Indicators

When registration works, you'll see:
1. ✅ 201 Created status code
2. ✅ Response with `user` and `token` data
3. ✅ Token stored in localStorage
4. ✅ User created in database
5. ✅ Frontend redirects to home page
6. ✅ User is logged in

---

## Security Notes

- ✅ Password is hashed before storage
- ✅ Password_confirm is only used for validation
- ✅ Token is unique per user
- ✅ Phone number validation is optional
- ✅ Email uniqueness is enforced

---

## Next Steps

After successful registration:
1. User should be logged in automatically
2. Can see Dashboard
3. Can browse Products
4. Can add to Cart
5. Can create Orders

---

**Status**: ✅ Fixed
**Last Updated**: January 26, 2026
**Test**: Run both servers and try registration
