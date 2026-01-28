# ✅ Test Registration - Quick Commands

## Start Servers

### Terminal 1 - Backend
```bash
cd backend
python manage.py runserver
```

Expected output:
```
Starting development server at http://127.0.0.1:8000/
Quit the server with CTRL-BREAK.
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

Expected output:
```
  VITE v7.2.4  ready in XXX ms

  ➜  Local:   http://localhost:5173/
```

---

## Test in Browser

1. Open: http://localhost:5173
2. Click "Register" link
3. Fill in form:
   - First Name: John
   - Last Name: Doe
   - Email: john@example.com
   - Username: johndoe
   - Password: Test123!@#
   - Confirm Password: Test123!@#
   - Select "Customer"
   - Check "I agree to terms"
4. Click "Create Account"

### Expected Result
- ✅ No error message
- ✅ Redirected to home page
- ✅ Logged in (can see profile dropdown)

---

## Test with cURL

### Register User
```bash
curl -X POST http://localhost:8000/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testcurl",
    "email": "testcurl@example.com",
    "password": "TestPass123!",
    "password_confirm": "TestPass123!",
    "first_name": "Test",
    "last_name": "User",
    "user_type": "customer"
  }'
```

### Expected Response
```json
{
  "user": {
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "username": "testcurl",
    "email": "testcurl@example.com",
    "first_name": "Test",
    "last_name": "User",
    "phone_number": "",
    "user_type": "customer",
    "profile_picture": null,
    "bio": "",
    "address": "",
    "city": "",
    "country": "",
    "postal_code": "",
    "is_verified": false,
    "created_at": "2026-01-26T14:52:30.123456Z",
    "updated_at": "2026-01-26T14:52:30.123456Z"
  },
  "token": "abc123def456xyz789..."
}
```

Status should be: **201 Created**

---

## Test Login

### Register First (if not already done)
```bash
curl -X POST http://localhost:8000/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "SecurePass123!",
    "first_name": "Test",
    "last_name": "User"
  }'
```

### Then Login
```bash
curl -X POST http://localhost:8000/api-token-auth/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "SecurePass123!"
  }'
```

### Expected Response
```json
{
  "token": "abc123def456xyz789..."
}
```

Save the token, use it for authenticated requests:
```bash
curl http://localhost:8000/api/users/me/ \
  -H "Authorization: Token abc123def456xyz789..."
```

---

## Test Complete Workflow

### 1. Register
```bash
# Creates user testflow/testflow@example.com
curl -X POST http://localhost:8000/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testflow",
    "email": "testflow@example.com",
    "password": "Flow123!",
    "first_name": "Flow",
    "last_name": "Test"
  }' > register_response.json

# Save token from response
TOKEN=$(cat register_response.json | jq -r '.token')
```

### 2. Get User Profile
```bash
curl http://localhost:8000/api/users/me/ \
  -H "Authorization: Token $TOKEN"
```

### 3. Get Products
```bash
curl http://localhost:8000/api/products/ \
  -H "Authorization: Token $TOKEN"
```

### 4. Add to Cart
```bash
curl -X POST http://localhost:8000/api/cart/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Token $TOKEN" \
  -d '{"product": 1, "quantity": 2}'
```

### 5. View Cart
```bash
curl http://localhost:8000/api/cart/ \
  -H "Authorization: Token $TOKEN"
```

---

## Troubleshooting

### Error: 400 Bad Request
Check the error message in the response:
```bash
curl -X POST http://localhost:8000/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{...}' | jq .
```

Look for specific field errors.

### Error: Username already exists
Use a different username:
```bash
"username": "testuser_$(date +%s)"
```

### Error: Email already exists
Use a different email:
```bash
"email": "test_$(date +%s)@example.com"
```

### Error: Invalid phone format
Leave phone_number empty (it's optional):
```bash
# Don't include "phone_number" field, or set to empty string
```

---

## Verify in Database

```bash
cd backend
python manage.py shell
```

```python
from django.contrib.auth import get_user_model
User = get_user_model()

# List all users
for user in User.objects.all():
    print(f"{user.username} - {user.email} - {user.user_type}")

# Get specific user
user = User.objects.get(username='testuser')
print(user)
print(user.auth_token.key)  # Show token

# Count users
User.objects.count()
```

---

## Success Checklist

- [ ] Backend running on :8000
- [ ] Frontend running on :5173
- [ ] Can open http://localhost:5173
- [ ] Can click Register
- [ ] Can fill registration form
- [ ] Can submit without error
- [ ] Get 201 Created response
- [ ] Token is stored
- [ ] User is created in database
- [ ] Can login with credentials
- [ ] Can access authenticated endpoints

---

## Files Changed

1. ✅ `backend/apps/accounts/serializers.py` - Fixed registration serializer
2. ✅ `frontend/src/utils/api.js` - Added password_confirm and error handling
3. ✅ `frontend/src/context/AuthContext.jsx` - No changes needed
4. ✅ `frontend/src/pages/Register.jsx` - No changes needed

All changes are backward compatible and don't break existing functionality.

---

**Status**: ✅ FIXED & READY TO TEST
**Last Updated**: January 26, 2026
