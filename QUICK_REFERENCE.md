# ⚡ Quick Reference - Backend & Frontend Wiring

## 🚀 Start Both Servers (3 seconds)

```bash
# Terminal 1 - Backend
cd backend && python manage.py runserver

# Terminal 2 - Frontend  
cd frontend && npm run dev

# Browser - Open app
http://localhost:5173
```

---

## 📍 Key Locations

| Component | Location | Port |
|-----------|----------|------|
| Frontend | `http://localhost:5173` | 5173 |
| Backend API | `http://localhost:8000/api` | 8000 |
| Django Admin | `http://localhost:8000/admin` | 8000 |
| Database | `backend/db.sqlite3` | N/A |

---

## 🔐 How to Login

### Create Test User
```bash
cd backend
python manage.py createsuperuser
# Follow prompts
```

### Then in App
1. Click Register or Login
2. Use created credentials
3. Should see token in localStorage

---

## 📊 Verify Integration

### Check Backend Running
```bash
curl http://localhost:8000/api/products/
# Should return JSON
```

### Check Frontend Running
```bash
curl http://localhost:5173
# Should return HTML
```

### Check API Connection
Open browser console (F12):
```javascript
localStorage.getItem('authToken')
// Should return token after login
```

---

## 🔗 Files Modified

1. ✅ `backend/config/settings.py` - CORS config
2. ✅ `frontend/.env` - API URL
3. ✅ `frontend/src/utils/api.js` - Endpoints
4. ✅ `frontend/src/context/AuthContext.jsx` - Auth flow

---

## 📚 Documentation

| Doc | Purpose | Read Time |
|-----|---------|-----------|
| WIRING_GUIDE.md | Detailed integration info | 10 min |
| TESTING_GUIDE.md | How to test | 10 min |
| INTEGRATION_COMPLETE.md | Verification checklist | 5 min |
| BACKEND_FRONTEND_WIRED.md | Summary | 5 min |

---

## 🧪 Test the Connection

### 1. Products (No Auth)
```bash
curl http://localhost:8000/api/products/
```

### 2. Login
```bash
curl -X POST http://localhost:8000/api-token-auth/ \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"password"}'
```

### 3. Get Cart (With Token)
```bash
curl http://localhost:8000/api/cart/ \
  -H "Authorization: Token YOUR_TOKEN"
```

---

## 🐛 Fix CORS Error

If you see CORS error:
1. Check backend is running on 8000
2. Check `CORS_ALLOWED_ORIGINS` in settings.py includes 5173
3. Restart backend server
4. Refresh browser (Ctrl+Shift+Delete cache)

---

## 🎯 Test Workflow

1. ✅ Open http://localhost:5173
2. ✅ Click Products - should show products
3. ✅ Click Register - fill form, create account
4. ✅ Click Login - use created credentials
5. ✅ Add product to cart
6. ✅ View cart
7. ✅ Go to checkout
8. ✅ Create order
9. ✅ View dashboard

---

## 💾 Database

### Reset Database
```bash
cd backend
rm db.sqlite3
python manage.py migrate
python manage.py createsuperuser
```

### Backup Database
```bash
cp backend/db.sqlite3 backend/db.sqlite3.backup
```

---

## 🔑 Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:8000/api
```

### Change API URL (e.g., for production)
```
VITE_API_URL=https://api.yourdomain.com/api
```

---

## 🔍 Debug Commands

### Frontend Console (F12)
```javascript
// Check API URL
console.log(import.meta.env.VITE_API_URL)

// Check auth token
console.log(localStorage.getItem('authToken'))

// Check user data
console.log(localStorage.getItem('user'))

// Check all storage
console.table(localStorage)
```

### Check Backend Logs
Terminal running backend shows:
- Each API request
- Response status code
- Execution time

---

## 📦 Dependencies

### Backend
- Django 4.2
- Django REST Framework
- django-cors-headers
- djangorestframework-authtoken

### Frontend
- React 19
- React Router v6
- Tailwind CSS 4
- Lucide React

---

## 🎪 Feature Status

| Feature | Frontend | Backend | Status |
|---------|----------|---------|--------|
| Products | ✅ | ✅ | Ready |
| Cart | ✅ | ✅ | Ready |
| Orders | ✅ | ✅ | Ready |
| Auth | ✅ | ✅ | Ready |
| Dashboard | ✅ | ✅ | Ready |
| Reviews | ✅ | ✅ | Ready |

---

## ⚙️ Server Logs

### Backend Output (Should Show)
```
Starting development server at http://127.0.0.1:8000/
[timestamp] "GET /api/products/" 200 OK
[timestamp] "POST /api-token-auth/" 200 OK
```

### Frontend Output (Should Show)
```
VITE v7.2.4 ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

---

## 🛑 Common Issues

| Issue | Fix |
|-------|-----|
| CORS Error | Restart backend after settings change |
| 404 Not Found | Check endpoint URL in api.js |
| 401 Unauthorized | Check localStorage for valid token |
| Cannot connect | Verify both servers are running |
| Blank page | Check browser console for errors |

---

## 🔄 Work Flow

```
Developer Changes Code
    ↓
Frontend auto-reloads (Vite HMR)
Backend auto-reloads (if using watchdog)
    ↓
Test in browser at localhost:5173
    ↓
Check Network tab (F12) for API calls
    ↓
Fix issues
    ↓
Repeat
```

---

## 🎓 Learning Path

1. Read: INTEGRATION_COMPLETE.md (5 min)
2. Start: Both servers (see above)
3. Test: Basic workflow (products, login, cart)
4. Read: WIRING_GUIDE.md (10 min)
5. Test: Advanced features (checkout, orders)
6. Read: TESTING_GUIDE.md (10 min)
7. Debug: Using browser DevTools (F12)

---

## 🚀 Deploy to Production

```bash
# Build frontend
cd frontend
npm run build
# Creates dist/ folder

# Configure environment
# Update VITE_API_URL to production URL
# Update backend settings.py for production

# Deploy both to production server
# Run migrations: python manage.py migrate
# Collect static: python manage.py collectstatic
```

---

## 📞 Need Help?

Check these docs in order:
1. **Quick Issue**: See "Common Issues" above
2. **Setup Issues**: See TESTING_GUIDE.md → Troubleshooting
3. **Detailed Info**: See WIRING_GUIDE.md
4. **Checklist**: See INTEGRATION_COMPLETE.md

---

## ✨ You're All Set!

**Backend ✅ Frontend ✅ Wired ✅**

Start servers, test, and enjoy your e-commerce platform!

---

**Last Updated**: January 26, 2026
**Version**: 1.0
**Status**: ✅ READY
