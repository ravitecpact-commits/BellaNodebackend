# 🔧 Fix PostgreSQL Connection Issue

## ❌ Current Problem

PostgreSQL service is **running** but **not accepting connections** on port 5432.

**Error:** `ECONNREFUSED` or `Connection refused`

---

## 🔍 Root Cause

PostgreSQL is not configured to accept TCP/IP connections. It needs to be configured to listen on localhost.

---

## ✅ Solution Steps

### Step 1: Find PostgreSQL Configuration Directory

PostgreSQL 16 is usually located at:
```
C:\Program Files\PostgreSQL\16\data
```

### Step 2: Edit `postgresql.conf`

1. **Open file:** `C:\Program Files\PostgreSQL\16\data\postgresql.conf`
2. **Find line:** `#listen_addresses = 'localhost'`
3. **Change to:** `listen_addresses = 'localhost'` (remove the `#`)
4. **Save the file**

### Step 3: Edit `pg_hba.conf`

1. **Open file:** `C:\Program Files\PostgreSQL\16\data\pg_hba.conf`
2. **Add this line** (if not present):
   ```
   host    all             all             127.0.0.1/32            md5
   ```
3. **Save the file**

### Step 4: Restart PostgreSQL Service

**Option A: Using PowerShell (Run as Administrator)**
```powershell
Restart-Service postgresql-x64-16
```

**Option B: Using Services**
1. Press `Win + R`, type `services.msc`
2. Find "postgresql-x64-16"
3. Right-click → Restart

### Step 5: Create Database

After restarting, run:
```powershell
npm run db:setup
```

---

## 🚀 Quick Fix Script

I'll create an automated script to fix this, but you may need to run it as Administrator.

---

## 🧪 Test Connection

After fixing, test with:
```powershell
node fix-postgresql-connection.js
```

Or:
```powershell
$env:PGPASSWORD="Bella123"
& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -h localhost -c "\l"
```

---

## 📝 Alternative: Use pgAdmin

1. Open **pgAdmin** (installed with PostgreSQL)
2. Connect to PostgreSQL server
3. Right-click "Databases" → Create → Database
4. Name: `bellapro`
5. Click Save

---

## ✅ Verification

Once fixed, you should be able to:
- ✅ Connect to PostgreSQL
- ✅ Create `bellapro` database
- ✅ Run Prisma migrations

---

**The issue is PostgreSQL configuration, not your application code!**

