# 📤 Login API Output Examples

## 🔐 Login API Response Examples

### **Endpoint:** `POST /newbackend/api/auth/login`

---

## ✅ Success Response (Email EXISTS in Profile Table)

### **Request:**
```json
POST http://localhost:9020/newbackend/api/auth/login
Content-Type: application/json

{
  "email": "user@example.com"
}
```

### **Response (200 OK):**
```json
{
  "success": true,
  "emailExists": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com",
    "gender": "male",
    "dob": "1995-05-15",
    "isPremium": false,
    "tourguide": false,
    "sessionId": "550e8400-e29b-41d4-a716-446655440000",
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwibmFtZSI6IkpvaG4gRG9lIiwiZW1haWwiOiJ1c2VyQGV4YW1wbGUuY29tIiwiaWF0IjoxNzA0MDY3MjAwLCJleHAiOjE3MDY2NTkyMDB9.abc123...",
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  "redirectUrl": "/home",
  "shouldRedirect": true
}
```

### **Console Output:**
```
Login attempt for email: user@example.com
Verifying email against Profile table in bellapro database...
Profile lookup result from Profile table: {
  success: true,
  hasUser: true,
  userId: 1,
  email: 'user@example.com',
  database: 'bellapro',
  table: 'Profile'
}
Email verification successful - Email exists in Profile table
Database: bellapro, Table: Profile, Column: email
Login successful for user: 1 user@example.com
```

---

## ❌ Error Response (Email NOT EXISTS in Profile Table)

### **Request:**
```json
POST http://localhost:9020/newbackend/api/auth/login
Content-Type: application/json

{
  "email": "nonexistent@example.com"
}
```

### **Response (404 Not Found):**
```json
{
  "success": false,
  "emailExists": false,
  "message": "User not found. Please sign up to create an account.",
  "error": "USER_NOT_FOUND",
  "shouldShowToast": true
}
```

### **Console Output:**
```
Login attempt for email: nonexistent@example.com
Verifying email against Profile table in bellapro database...
Profile lookup result from Profile table: {
  success: false,
  hasUser: false,
  userId: undefined,
  email: undefined,
  database: 'bellapro',
  table: 'Profile'
}
Email verification failed - Email not found in Profile table: nonexistent@example.com
Database: bellapro, Table: Profile, Column: email
```

---

## ⚠️ Validation Error (Email Missing)

### **Request:**
```json
POST http://localhost:9020/newbackend/api/auth/login
Content-Type: application/json

{
}
```

### **Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Email is required",
  "error": "EMAIL_REQUIRED",
  "shouldShowToast": true
}
```

---

## 📊 Response Field Descriptions

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `success` | boolean | Overall operation success | `true` or `false` |
| `emailExists` | boolean | **Email exists in Profile table** | `true` or `false` |
| `message` | string | Human-readable message | "Login successful" |
| `user` | object | User data (if email exists) | `{ id, name, email, ... }` |
| `token` | string | JWT token (if email exists) | `"eyJhbGciOiJIUzI1NiIs..."` |
| `sessionId` | string | Session ID (if email exists) | `"uuid-here"` |
| `redirectUrl` | string | Redirect URL (if email exists) | `"/home"` |
| `shouldRedirect` | boolean | Should redirect (if email exists) | `true` |
| `error` | string | Error code (if email not exists) | `"USER_NOT_FOUND"` |
| `shouldShowToast` | boolean | Show toast (if email not exists) | `true` |

---

## 🧪 Testing the API

### **Using cURL:**
```bash
# Test with existing email
curl -X POST http://localhost:9020/newbackend/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com"}'

# Test with non-existing email
curl -X POST http://localhost:9020/newbackend/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"nonexistent@example.com"}'
```

### **Using Node.js Test Script:**
```bash
# Test with default email
node test-login-api.js

# Test with specific email
node test-login-api.js user@example.com
```

### **Using Postman:**
1. Import: `Bella_Backend_API_Collection.postman_collection.json`
2. Go to: **Authentication** → **Login (Email Only)**
3. Set email in request body
4. Send request

---

## 📝 Expected Output Format

### **When Email EXISTS:**
```json
{
  "success": true,
  "emailExists": true,  ← Email verified in Profile table
  "message": "Login successful",
  "user": { ... },
  "token": "...",
  "sessionId": "...",
  "redirectUrl": "/home",
  "shouldRedirect": true
}
```

### **When Email NOT EXISTS:**
```json
{
  "success": false,
  "emailExists": false,  ← Email not found in Profile table
  "message": "User not found. Please sign up to create an account.",
  "error": "USER_NOT_FOUND",
  "shouldShowToast": true
}
```

---

## 🔍 Database Verification

The API verifies email against:
- **Database:** `bellapro`
- **Table:** `Profile`
- **Column:** `email`

**SQL Query:**
```sql
SELECT * FROM "Profile" WHERE email = 'user@example.com'
```

---

**These are the expected outputs from the Login API!**

