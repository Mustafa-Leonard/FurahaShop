# 🔌 Backend & Frontend Wiring Guide

## Overview
This document explains how the React frontend is now wired to communicate with the Django REST Framework backend.

---

## ✅ What's Been Configured

### 1. Backend Configuration (Django)

**File**: `backend/config/settings.py`

#### CORS Settings Updated
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",  # ← Vite dev server added
    "http://127.0.0.1:5173",  # ← Vite dev server added
    "http://localhost:8000",
    "http://127.0.0.1:8000",
]
```

**What this does**: Allows the frontend (running on port 5173 in development) to make API requests to the backend (running on port 8000).

#### ALLOWED_HOSTS Updated
```python
ALLOWED_HOSTS = ['*']  # Allow all hosts for development
```

**What this does**: Permits the backend to accept requests from any host during development. For production, specify exact hosts.

---

### 2. Frontend Configuration (React + Vite)

**File**: `frontend/.env`
```
VITE_API_URL=http://localhost:8000/api
```

**What this does**: Sets the base API URL that all frontend API calls use. This can be changed per environment:
- Development: `http://localhost:8000/api`
- Production: `https://yourdomain.com/api`

**File**: `frontend/src/utils/api.js`

Provides the API client with:
- Base URL configuration from environment
- Token-based authentication handling
- Error handling and logging
- All endpoint definitions matching Django ViewSets

---

## 🔗 How Authentication Works

### 1. Login Flow

```
User enters email/password in Login form
         ↓
Frontend calls API.login({ email, password })
         ↓
Converted to { username, password } for Django
         ↓
Request sent to: POST /api-token-auth/
         ↓
Django authenticates and returns { token }
         ↓
Token stored in localStorage as 'authToken'
         ↓
Added to all future API requests in Authorization header
```

### 2. Token Header Format
```javascript
headers: {
  'Authorization': 'Token YOUR_TOKEN_HERE',
  'Content-Type': 'application/json'
}
```

### 3. Protected Requests
All authenticated API calls automatically include the token:

```javascript
const response = await API.getCart(); // Token added automatically
```

---

## 📊 API Endpoints Mapping

### Authentication
| Frontend Method | Backend Endpoint | Method |
|---|---|---|
| `API.login(creds)` | `/api-token-auth/` | POST |
| `API.register(data)` | `/api/users/register/` | POST |
| `API.getCurrentUser()` | `/api/users/me/` | GET |
| `API.updateProfile(data)` | `/api/users/me/` | PUT |

### Products
| Frontend Method | Backend Endpoint | Method |
|---|---|---|
| `API.getProducts(params)` | `/api/products/` | GET |
| `API.getProductById(id)` | `/api/products/{id}/` | GET |
| `API.searchProducts(q)` | `/api/products/?search={q}` | GET |
| `API.getCategories()` | `/api/categories/` | GET |
| `API.getCategoryProducts(id)` | `/api/categories/{id}/products/` | GET |
| `API.getProductReviews(id)` | `/api/products/{id}/reviews/` | GET |

### Cart
| Frontend Method | Backend Endpoint | Method |
|---|---|---|
| `API.getCart()` | `/api/cart/` | GET |
| `API.addToCart(product, qty)` | `/api/cart/` | POST |
| `API.updateCartItem(id, qty)` | `/api/cart/{id}/` | PUT |
| `API.removeFromCart(id)` | `/api/cart/{id}/` | DELETE |
| `API.clearCart()` | `/api/cart/clear/` | POST |

### Orders
| Frontend Method | Backend Endpoint | Method |
|---|---|---|
| `API.getOrders()` | `/api/orders/` | GET |
| `API.getOrderById(id)` | `/api/orders/{id}/` | GET |
| `API.createOrder(data)` | `/api/orders/` | POST |
| `API.getOrderStatus(id)` | `/api/orders/{id}/status/` | GET |

### Dashboards
| Frontend Method | Backend Endpoint | Method |
|---|---|---|
| `API.getDashboardStats()` | `/api/dashboard/` | GET |
| `API.getOrderHistory()` | `/api/dashboard/orders/` | GET |
| `API.getWishlist()` | `/api/dashboard/wishlist/` | GET |
| `API.getVendorDashboard()` | `/api/vendors/dashboard/` | GET |
| `API.getAdminDashboard()` | `/api/admin/dashboard/` | GET |

---

## 🚀 Starting Development

### 1. Start Backend
```bash
# In backend/ directory
python manage.py migrate          # Apply migrations
python manage.py runserver        # Starts on http://localhost:8000
```

### 2. Start Frontend
```bash
# In frontend/ directory
npm install                       # Install dependencies (if needed)
npm run dev                       # Starts on http://localhost:5173
```

### 3. Test the Connection
Open browser to `http://localhost:5173` and try:
- Login with a test user
- Browse products
- Add to cart
- Create an order

---

## 🔍 Testing API Endpoints

### Using cURL (Command Line)

**Get all products**:
```bash
curl http://localhost:8000/api/products/
```

**Login**:
```bash
curl -X POST http://localhost:8000/api-token-auth/ \
  -H "Content-Type: application/json" \
  -d '{"username": "testuser", "password": "password"}'
```

**Get cart (with auth token)**:
```bash
curl http://localhost:8000/api/cart/ \
  -H "Authorization: Token YOUR_TOKEN_HERE"
```

### Using Postman or similar tool
1. Set base URL to `http://localhost:8000/api`
2. Add Authorization header with token
3. Test endpoints as shown in mapping table above

---

## 🐛 Troubleshooting

### CORS Errors
**Error**: `Access to XMLHttpRequest blocked by CORS policy`

**Solution**: 
- Ensure frontend is on localhost:5173
- Check CORS_ALLOWED_ORIGINS in settings.py includes localhost:5173
- Restart Django server after settings change

### 401 Unauthorized
**Error**: `401 Unauthorized` when making authenticated requests

**Solutions**:
1. Check token is stored in localStorage: `localStorage.getItem('authToken')`
2. Verify token is valid (check backend token table)
3. Re-login to get a fresh token
4. Ensure header format is: `Token YOUR_TOKEN` (not `Bearer`)

### Network Error / Cannot Reach Backend
**Error**: `Failed to fetch` or `ERR_CONNECTION_REFUSED`

**Solutions**:
1. Verify backend is running: `python manage.py runserver`
2. Check VITE_API_URL in .env points to correct address
3. Check backend ALLOWED_HOSTS setting
4. Verify ports: Backend (8000), Frontend (5173)

### Token Authentication Not Working
**Check**:
1. User credentials are correct
2. User account exists in database
3. Django Token model has entry for user
4. Token is being saved to localStorage

**Debug**:
```javascript
// In browser console:
localStorage.getItem('authToken')  // Should return token string
```

### Product Images Not Loading
**Check**:
1. MEDIA_URL and MEDIA_ROOT in settings.py
2. Product objects have images saved
3. Images stored in correct directory (media/products/)

---

## 📝 Database Notes

### Create Test User
```bash
cd backend
python manage.py createsuperuser
# Enter username, email, password
```

Or in Django shell:
```bash
python manage.py shell
```

```python
from django.contrib.auth import get_user_model
User = get_user_model()
User.objects.create_user(
    username='testuser',
    email='test@example.com',
    password='testpass123'
)
```

---

## 🌐 Environment Variables

### Frontend `.env` File
```
# Development
VITE_API_URL=http://localhost:8000/api

# Production (example)
# VITE_API_URL=https://api.yourdomain.com/api
```

### Backend `settings.py` Variables
Update for production:
```python
# DEBUG must be False in production
DEBUG = False

# Specific hosts only
ALLOWED_HOSTS = ['yourdomain.com', 'www.yourdomain.com']

# Specific origins only
CORS_ALLOWED_ORIGINS = [
    "https://yourdomain.com",
    "https://www.yourdomain.com",
]

# Use environment variables
import os
SECRET_KEY = os.environ.get('SECRET_KEY')
```

---

## 🔐 Security Checklist

For production deployment:

- [ ] Set `DEBUG = False` in settings.py
- [ ] Set specific `ALLOWED_HOSTS`
- [ ] Set specific `CORS_ALLOWED_ORIGINS`
- [ ] Use environment variables for `SECRET_KEY`
- [ ] Use HTTPS for all API calls
- [ ] Change default database from SQLite to PostgreSQL
- [ ] Set `SECURE_SSL_REDIRECT = True`
- [ ] Set `SESSION_COOKIE_SECURE = True`
- [ ] Add `CSRF_COOKIE_SECURE = True`
- [ ] Review authentication method (add 2FA, refresh tokens, etc.)

---

## 📚 File Changes Summary

### Backend Changes
- ✅ `config/settings.py` - CORS and ALLOWED_HOSTS updated

### Frontend Changes
- ✅ `.env` - API URL configured
- ✅ `src/utils/api.js` - Endpoints mapped to Django ViewSets
- ✅ `src/context/AuthContext.jsx` - Token-based authentication implemented

### No Changes Needed
- Frontend components work as-is
- React Router integration already done
- Context providers already configured
- All page logic compatible with backend responses

---

## ✨ Next Steps

1. **Test Authentication**
   - Create test user in Django
   - Login through frontend
   - Verify token stored in localStorage

2. **Test Product Operations**
   - Create products in admin or via API
   - View products in frontend
   - Filter and search

3. **Test Shopping Flow**
   - Add products to cart
   - Proceed to checkout
   - Create order

4. **Monitor Network**
   - Open DevTools (F12)
   - Go to Network tab
   - Watch API requests and responses
   - Check Headers for Authorization token

5. **Production Deployment**
   - Build frontend: `npm run build`
   - Configure environment variables
   - Deploy both frontend and backend
   - Run migrations on production database

---

## 📞 Support

If you encounter issues:

1. Check browser console for errors (F12 → Console tab)
2. Check backend logs in terminal
3. Check network requests (F12 → Network tab)
4. Verify CORS settings
5. Verify token authentication

---

**Status**: ✅ Backend & Frontend Wired and Ready
**Last Updated**: January 26, 2026
**Version**: 1.0
