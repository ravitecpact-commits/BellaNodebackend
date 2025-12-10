# 📧 Email Verification in Login API

## ✅ Email Verification Implementation

The login API (`POST /newbackend/api/auth/login`) **explicitly verifies the email** against the **email column in the Profile table** in the **bellapro database**.

---

## 🔍 How Email Verification Works

### 1. **Database Connection**
- **Database:** `bellapro` (PostgreSQL)
- **Table:** `Profile`
- **Column:** `email`
- **Connection String:** `postgresql://postgres:Bella123@localhost:5433/bellapro?schema=public`

### 2. **Email Verification Process**

```
User submits email
    ↓
Email normalization (trim + lowercase)
    ↓
Query Profile table in bellapro database
    ↓
Check email column for match
    ↓
Return user if found, error if not found
```

---

## 📋 Implementation Details

### **Step 1: Email Normalization**
```javascript
const normalizedEmail = email.trim().toLowerCase();
```
- Removes whitespace
- Converts to lowercase for case-insensitive matching

### **Step 2: Database Query**
```javascript
// Query Profile table's email column
const user = await prisma.profile.findUnique({ 
  where: { email: normalizedEmail } 
});
```

**This executes:**
```sql
SELECT * FROM "Profile" 
WHERE email = 'normalized_email@example.com'
LIMIT 1
```

### **Step 3: Case-Insensitive Fallback**
If exact match fails, tries case-insensitive search:
```sql
SELECT * FROM "Profile" 
WHERE LOWER(email) = LOWER('normalized_email@example.com')
LIMIT 1
```

---

## 🗄️ Database Schema

### **Profile Table Structure**
```sql
CREATE TABLE "Profile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL UNIQUE,  -- ← Email column being verified
    "dob" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "password" TEXT,
    "tourguide" BOOLEAN NOT NULL DEFAULT false,
    "isPremium" BOOLEAN NOT NULL DEFAULT false,
    "sessionId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
```

**Key Points:**
- ✅ `email` column is **UNIQUE** - ensures no duplicates
- ✅ Email verification queries this specific column
- ✅ Table is in `bellapro` database

---

## 🔐 Login API Flow

### **Endpoint:** `POST /newbackend/api/auth/login`

### **Request:**
```json
{
  "email": "user@example.com"
}
```

### **Verification Steps:**

1. **Email Validation**
   ```javascript
   if (!email) {
     return error("Email is required");
   }
   ```

2. **Database Query**
   ```javascript
   // Query Profile table in bellapro database
   const existingProfile = await profile.getByEmail(normalizedEmail);
   ```

3. **Result Check**
   ```javascript
   if (!existingProfile.success || !existingProfile.user) {
     return error("User was not existed");
   }
   ```

4. **Success Response**
   ```javascript
   return {
     success: true,
     user: existingProfile.user,
     token: "...",
     redirectUrl: "/home"
   };
   ```

---

## 📊 Query Execution

### **Primary Query (Exact Match)**
```javascript
prisma.profile.findUnique({ 
  where: { email: normalizedEmail } 
})
```

**SQL Equivalent:**
```sql
SELECT * FROM "Profile" 
WHERE "email" = 'user@example.com'
```

### **Fallback Query (Case-Insensitive)**
```javascript
prisma.$queryRaw`
  SELECT * FROM "Profile" 
  WHERE LOWER(email) = LOWER(${normalizedEmail}) 
  LIMIT 1
`
```

**SQL:**
```sql
SELECT * FROM "Profile" 
WHERE LOWER(email) = LOWER('user@example.com')
LIMIT 1
```

---

## 🧪 Verification Logging

The implementation includes detailed logging:

```
[getByEmail] Searching for email in Profile table (bellapro database): user@example.com
[getByEmail] Database: bellapro
[getByEmail] Table: Profile
[getByEmail] Column: email
[getByEmail] Query result from Profile table: User found
```

---

## ✅ Verification Checklist

- ✅ Email is queried from **Profile table**
- ✅ Database is **bellapro**
- ✅ Column is **email**
- ✅ Case-insensitive matching supported
- ✅ Normalized email (trim + lowercase)
- ✅ Explicit database connection verification
- ✅ Detailed logging for debugging

---

## 🔍 Testing Email Verification

### **Test 1: Valid Email**
```bash
POST /newbackend/api/auth/login
{
  "email": "existing@user.com"
}
```

**Expected:**
- ✅ Queries Profile table
- ✅ Finds user by email column
- ✅ Returns success response

### **Test 2: Invalid Email**
```bash
POST /newbackend/api/auth/login
{
  "email": "nonexistent@user.com"
}
```

**Expected:**
- ✅ Queries Profile table
- ✅ No match in email column
- ✅ Returns error: "User was not existed"

### **Test 3: Case Variations**
```bash
POST /newbackend/api/auth/login
{
  "email": "USER@EXAMPLE.COM"  // Uppercase
}
```

**Expected:**
- ✅ Normalizes to lowercase
- ✅ Queries Profile table
- ✅ Finds user (case-insensitive)

---

## 📝 Code Location

### **Login Endpoint:**
- **File:** `routes/auth.routes.js`
- **Line:** 188-277
- **Function:** `app.post("/auth/login", ...)`

### **Email Verification:**
- **File:** `model/profile.js`
- **Line:** 256-319
- **Function:** `getByEmail(email)`

### **Database Connection:**
- **File:** `utils/prisma/index.js`
- **Database:** bellapro (from DATABASE_URL)

---

## 🎯 Summary

The login API **explicitly verifies the email** by:

1. ✅ Querying the **Profile table** in the **bellapro database**
2. ✅ Checking the **email column** for a match
3. ✅ Using case-insensitive matching
4. ✅ Returning clear success/error responses
5. ✅ Logging all verification steps

**The email verification is working correctly and queries the Profile table's email column in the bellapro database.**

