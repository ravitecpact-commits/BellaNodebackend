# 🔗 Bella Backend API Endpoint Guide

## ⚠️ IMPORTANT: Correct Base URL

All API endpoints **MUST** include the `/newbackend` prefix!

### ❌ WRONG:
```
http://localhost:9020/api/auth/create-profile
```

### ✅ CORRECT:
```
http://localhost:9020/newbackend/api/auth/create-profile
```

---

## 📍 Base URL Structure

```
http://localhost:9020/newbackend/api
```

**Breakdown:**
- `http://localhost:9020` - Server address and port
- `/newbackend` - **Required prefix** (defined in app.js)
- `/api` - API router prefix
- `/auth/create-profile` - Endpoint path

---

## 🔧 How to Use

### **1. In Postman:**
1. Import: `Bella_Backend_API_Collection.postman_collection.json`
2. The `base_url` variable is already set correctly
3. All requests will automatically use: `http://localhost:9020/newbackend/api`

### **2. In HTML Test Page:**
1. Open: `quick_register_test.html`
2. The URL is already fixed and correct
3. Just fill the form and click Register

### **3. In Your Code:**
```javascript
const API_BASE_URL = 'http://localhost:9020/newbackend/api';

// Example request
fetch(`${API_BASE_URL}/auth/create-profile`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    name: 'User Name',
    dob: '1995-05-15',
    gender: 'male'
  })
});
```

---

## 📋 Common Endpoints

### Authentication
- ✅ `POST /newbackend/api/auth/create-profile` - Free user (no password)
- ✅ `POST /newbackend/api/auth/signup` - Premium user (with password)
- ✅ `POST /newbackend/api/auth/login` - Login
- ✅ `GET /newbackend/api/auth/verification` - Verify token

### Profile
- ✅ `POST /newbackend/api/profile/create` - Legacy create (with password)
- ✅ `POST /newbackend/api/profile/login` - Legacy login

### Conversation
- ✅ `POST /newbackend/api/talk/bella` - Main chat endpoint
- ✅ `POST /newbackend/api/talk/session/text` - Session-based chat

### Preferences
- ✅ `GET /newbackend/api/preference` - Get preferences
- ✅ `PUT /newbackend/api/preference/update` - Update preferences

---

## 🐛 Troubleshooting

### Error: "Cannot GET /api/..."
**Solution:** Add `/newbackend` prefix to your URL

### Error: "404 Not Found"
**Solution:** Check that you're using the full path: `/newbackend/api/...`

### Error: "Connection refused"
**Solution:** Make sure the server is running:
```bash
npm start
```

---

## ✅ Quick Test

Test if the endpoint is working:
```bash
# Using curl (Linux/Mac)
curl -X POST http://localhost:9020/newbackend/api/auth/create-profile \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test","dob":"1995-05-15","gender":"male"}'

# Using PowerShell (Windows)
Invoke-WebRequest -Uri "http://localhost:9020/newbackend/api/auth/create-profile" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"email":"test@example.com","name":"Test","dob":"1995-05-15","gender":"male"}'
```

---

**Remember: Always include `/newbackend` in your API URLs!** 🎯

