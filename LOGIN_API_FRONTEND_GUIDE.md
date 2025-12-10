# 🔐 Login API - Frontend Integration Guide

## 📋 Overview

The login API (`POST /newbackend/api/auth/login`) only requires an email and automatically authenticates with the database. It returns clear responses for frontend to handle redirects and error messages.

---

## 🚀 API Endpoint

**URL:** `POST /newbackend/api/auth/login`

**Base URL:** `http://localhost:9020/newbackend/api/auth/login`

---

## 📥 Request

### Request Body
```json
{
  "email": "user@example.com"
}
```

**Note:** Only email is required. No password needed.

---

## 📤 Response

### ✅ Success Response (200)

When user exists and login is successful:

```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "name": "User Name",
    "email": "user@example.com",
    "gender": "male",
    "dob": "1995-05-15",
    "isPremium": false,
    "tourguide": false,
    "sessionId": "uuid-here",
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "sessionId": "uuid-here",
  "redirectUrl": "/home",
  "shouldRedirect": true
}
```

**Frontend Action:**
- ✅ Store `token` in localStorage/sessionStorage
- ✅ Store `user` data if needed
- ✅ Redirect to `redirectUrl` ("/home")
- ✅ Use `shouldRedirect: true` flag to trigger redirect

---

### ❌ Error Response (404)

When user does NOT exist:

```json
{
  "success": false,
  "message": "User was not existed. Please register first.",
  "error": "USER_NOT_FOUND",
  "shouldShowToast": true
}
```

**Frontend Action:**
- ❌ Show error toast message with `message`
- ❌ Do NOT redirect
- ❌ Use `shouldShowToast: true` flag to show toast
- ❌ Keep user on login page

---

### ❌ Error Response (400)

When email is missing:

```json
{
  "success": false,
  "message": "Email is required",
  "error": "EMAIL_REQUIRED",
  "shouldShowToast": true
}
```

**Frontend Action:**
- ❌ Show error toast message
- ❌ Do NOT redirect
- ❌ Keep user on login page

---

## 💻 Frontend Implementation Example

### React Example

```javascript
const handleLogin = async (email) => {
  try {
    const response = await fetch('http://localhost:9020/newbackend/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (data.success) {
      // ✅ User exists - Login successful
      // Store token
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Redirect to home page
      if (data.shouldRedirect) {
        window.location.href = data.redirectUrl; // "/home"
        // Or use React Router: navigate(data.redirectUrl);
      }
    } else {
      // ❌ User does not exist - Show error toast
      if (data.shouldShowToast) {
        showToast(data.message, 'error');
        // Example: toast.error(data.message);
      }
    }
  } catch (error) {
    // Network error
    showToast('Network error. Please try again.', 'error');
  }
};
```

### Vanilla JavaScript Example

```javascript
async function login(email) {
  try {
    const response = await fetch('http://localhost:9020/newbackend/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (data.success) {
      // ✅ User exists - Login successful
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Redirect to home page
      if (data.shouldRedirect) {
        window.location.href = data.redirectUrl; // "/home"
      }
    } else {
      // ❌ User does not exist - Show error toast
      if (data.shouldShowToast) {
        // Show toast message
        showErrorToast(data.message);
      }
    }
  } catch (error) {
    console.error('Login error:', error);
    showErrorToast('Network error. Please try again.');
  }
}

// Toast function example
function showErrorToast(message) {
  // Using a toast library (e.g., toastr, sweetalert, etc.)
  // Or create custom toast
  const toast = document.createElement('div');
  toast.className = 'error-toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, 3000);
}
```

---

## 🎯 Response Flags

### Success Response Flags

| Flag | Value | Purpose |
|------|-------|---------|
| `success` | `true` | Indicates successful login |
| `shouldRedirect` | `true` | Frontend should redirect to home |
| `redirectUrl` | `"/home"` | URL to redirect to |

### Error Response Flags

| Flag | Value | Purpose |
|------|-------|---------|
| `success` | `false` | Indicates login failed |
| `shouldShowToast` | `true` | Frontend should show error toast |
| `error` | `"USER_NOT_FOUND"` | Error type for handling |

---

## 📝 Response Flow

```
User submits email
    ↓
API checks if user exists
    ↓
    ├─ User EXISTS → Success Response
    │   ├─ Store token
    │   ├─ Store user data
    │   └─ Redirect to /home
    │
    └─ User NOT EXISTS → Error Response
        └─ Show error toast message
```

---

## 🔍 Error Types

| Error Code | Status | Description |
|------------|--------|-------------|
| `EMAIL_REQUIRED` | 400 | Email field is missing |
| `USER_NOT_FOUND` | 404 | User does not exist in database |
| `INTERNAL_SERVER_ERROR` | 500 | Server error (rare) |

---

## ✅ Testing

### Test with Postman

1. **Success Case:**
   - Method: POST
   - URL: `http://localhost:9020/newbackend/api/auth/login`
   - Body: `{ "email": "existing@user.com" }`
   - Expected: 200 with `success: true` and `redirectUrl: "/home"`

2. **Error Case:**
   - Method: POST
   - URL: `http://localhost:9020/newbackend/api/auth/login`
   - Body: `{ "email": "nonexistent@user.com" }`
   - Expected: 404 with `success: false` and `shouldShowToast: true`

---

## 📚 Related Documentation

- `LOGIN_ENDPOINT_UPDATE.md` - Login endpoint changes
- `LOGIN_FIX_SUMMARY.md` - Login fixes and improvements
- `Bella_Backend_API_Collection.postman_collection.json` - Postman collection

---

**The login API is ready for frontend integration with clear success/error responses!**

