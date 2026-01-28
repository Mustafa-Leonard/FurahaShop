# Backend and Frontend Integration Test Guide

## 🚀 Quick Start (5 Minutes)

### Step 1: Start Backend
```bash
cd backend
python manage.py runserver
```
Expected output:
```
Starting development server at http://127.0.0.1:8000/
Quit the server with CTRL-BREAK.
```

### Step 2: Start Frontend
```bash
# In new terminal
cd frontend
npm run dev
```
Expected output:
```
  VITE v7.2.4  ready in XXX ms

  ➜  Local:   http://localhost:5173/
```

### Step 3: Test in Browser
Open `http://localhost:5173` and verify:
- ✅ Page loads without CORS errors
- ✅ You can see the home page
- ✅ Console has no red errors

---

## 🧪 Test Scenarios

### Test 1: Product Browsing (No Auth)
1. Navigate to Products page
2. Should see products from backend
3. Filter and search should work
4. Click on product for details

**If fails**: Check Network tab (F12) → Products request should be GET `/api/products/`

### Test 2: User Registration
1. Click "Register" link
2. Fill form: First Name, Last Name, Email, Password
3. Click Create Account
4. Should redirect to Login or Dashboard

**If fails**: 
- Check console for error message
- Verify backend register endpoint exists
- Check Network tab for POST `/api/users/register/`

### Test 3: User Login
1. Click "Login"
2. Enter test credentials
3. Should redirect to Dashboard
4. Token should be in localStorage

**Steps to debug**:
```javascript
// In browser console (F12):
localStorage.getItem('authToken')  // Should show token
```

### Test 4: Cart Operations
1. Logged in, go to Products
2. Click "Add to Cart" on any product
3. Go to Cart page
4. Should see item with quantity
5. Try updating quantity
6. Try removing item

**Network check**:
- POST `/api/cart/` - Add to cart
- PUT `/api/cart/{id}/` - Update quantity
- DELETE `/api/cart/{id}/` - Remove item

### Test 5: Order Creation
1. In Cart, click "Checkout"
2. Fill shipping address form
3. Click "Continue"
4. Fill billing address (or use same)
5. Click "Continue"
6. Select payment method
7. Click "Place Order"

**Network check**:
- POST `/api/orders/` - Create order

### Test 6: Dashboard
1. Logged in, click profile/dashboard link
2. Should see tabs: Overview, Orders, Wishlist, Profile, Settings
3. Orders tab should show created orders
4. Profile tab should show user info

**Network check**:
- GET `/api/dashboard/` - Dashboard stats
- GET `/api/dashboard/orders/` - Order history

---

## 🔧 Common Test Commands

### Check if Backend is Running
```bash
curl http://localhost:8000/api/products/
```
Should return JSON list of products

### Get Authentication Token
```bash
curl -X POST http://localhost:8000/api-token-auth/ \
  -H "Content-Type: application/json" \
  -d '{"username": "testuser", "password": "password"}'
```
Should return: `{"token": "abcdef123456..."}`

### Test Protected Endpoint
```bash
curl http://localhost:8000/api/cart/ \
  -H "Authorization: Token YOUR_TOKEN_HERE"
```
Should return cart data or empty response

### Check Django Database
```bash
cd backend
python manage.py shell
```

```python
# In Python shell:
from django.contrib.auth import get_user_model
User = get_user_model()
print(User.objects.all())  # List all users
```

---

## 📊 Network Requests Checklist

### Successful Test Should Show:

**On Products Page**:
- ✅ GET `/api/products/` → 200 OK
- ✅ GET `/api/categories/` → 200 OK

**On Login**:
- ✅ POST `/api-token-auth/` → 200 OK (returns token)

**On Dashboard (Logged In)**:
- ✅ GET `/api/users/me/` → 200 OK
- ✅ GET `/api/dashboard/` → 200 OK
- ✅ GET `/api/dashboard/orders/` → 200 OK

**On Add to Cart**:
- ✅ POST `/api/cart/` → 201 Created

**On Create Order**:
- ✅ POST `/api/orders/` → 201 Created

---

## ❌ Error Codes & Solutions

### 404 Not Found
**Issue**: Endpoint doesn't exist
**Check**: 
- Backend endpoint matches frontend API call
- Spelling matches exactly
- ViewSet is registered in urls.py

### 401 Unauthorized
**Issue**: Authentication failed
**Check**:
- Token is in localStorage
- Token is correct format: `Token abc123`
- Token is valid (not expired)
- Header is exactly: `Authorization: Token`

### 403 Forbidden
**Issue**: Authenticated but not permitted
**Check**:
- User has required permissions
- Resource belongs to user (if checking ownership)

### 500 Internal Server Error
**Issue**: Backend error
**Check**:
- Backend logs in terminal
- Database migrations applied: `python manage.py migrate`
- No syntax errors in views

### CORS Error
**Issue**: Browser blocking request
**Check**:
- Frontend domain in CORS_ALLOWED_ORIGINS
- Backend restarted after settings change
- Request is coming from correct domain

---

## 🐛 Debug Tips

### Enable Request Logging
In `browser console` (F12 → Console):
```javascript
// See all localStorage
console.table(localStorage)

// Check auth token
console.log(localStorage.getItem('authToken'))

// Check user data
console.log(JSON.parse(localStorage.getItem('user')))
```

### Monitor Network Requests
1. Open DevTools: F12
2. Go to Network tab
3. Refresh page or perform action
4. Click on request to see:
   - Request headers
   - Request body
   - Response headers
   - Response body

### Check Backend Logs
Terminal running `python manage.py runserver` shows:
- Every API request
- Request method (GET/POST/PUT/DELETE)
- Response status code (200/201/400/401/500)
- Execution time

---

## ✅ Validation Checklist

Run through this checklist to ensure everything works:

- [ ] Backend server running on localhost:8000
- [ ] Frontend server running on localhost:5173
- [ ] No CORS errors in browser console
- [ ] Home page loads and shows products
- [ ] Can register new user
- [ ] Can login with registered user
- [ ] Token saved in localStorage
- [ ] Can view dashboard after login
- [ ] Can add product to cart
- [ ] Can remove product from cart
- [ ] Can proceed to checkout
- [ ] Can create order
- [ ] Can see order in dashboard
- [ ] Can logout successfully
- [ ] After logout, cannot access protected pages

---

## 🎯 What Happens When Everything Works

### Success Indicators:
1. **Browser** - No red errors in console
2. **Network** - All API requests return 200/201
3. **Storage** - `localStorage` contains `authToken` when logged in
4. **UI** - Pages respond to user actions immediately
5. **Backend Logs** - Shows each request being processed

### Example Successful Network Timeline:
```
1. GET /api/products/         → 200 ✅
2. GET /api/categories/       → 200 ✅
3. POST /api-token-auth/      → 200 ✅ (returns token)
4. GET /api/users/me/         → 200 ✅
5. GET /api/dashboard/        → 200 ✅
6. POST /api/cart/            → 201 ✅
7. POST /api/orders/          → 201 ✅
```

---

## 🚨 If Something Fails

### 1. Check Backend
```bash
# Terminal where you ran backend
# Look for errors in output
# Try accessing directly: curl http://localhost:8000/api/products/
```

### 2. Check Frontend Console
```javascript
// Browser F12 → Console tab
// Look for red error messages
// Check if API_BASE_URL is correct
console.log(import.meta.env.VITE_API_URL)
```

### 3. Check Network Requests
```
Browser F12 → Network tab
Perform action that fails
Click on failed request
Check:
  - Request URL (should include localhost:8000)
  - Status code
  - Response body (error message)
```

### 4. Check CORS
If CORS error:
1. Close backend terminal
2. Edit `backend/config/settings.py`
3. Verify localhost:5173 in CORS_ALLOWED_ORIGINS
4. Restart backend

### 5. Check Database
```bash
# Create test user if needed
cd backend
python manage.py createsuperuser
# Follow prompts
```

---

## 📞 Quick Reference

| Task | Command | Port |
|------|---------|------|
| Start Backend | `python manage.py runserver` | 8000 |
| Start Frontend | `npm run dev` | 5173 |
| Open App | Visit `http://localhost:5173` | N/A |
| View Admin | Visit `http://localhost:8000/admin` | 8000 |
| Create User | `python manage.py createsuperuser` | N/A |
| Run Migrations | `python manage.py migrate` | N/A |
| Django Shell | `python manage.py shell` | N/A |

---

## 🎉 Success!

When all tests pass, you have:
- ✅ Working backend API
- ✅ Working frontend application
- ✅ Proper authentication
- ✅ Functional shopping cart
- ✅ Order creation and management
- ✅ User dashboards
- ✅ Full e-commerce flow

**Ready for:** Testing, bug fixes, feature additions, or deployment!

---

**Test Status**: Ready to run
**Last Updated**: January 26, 2026
**Version**: 1.0
