# 🚀 Quick Fix: Create PostgreSQL Database

## ⚠️ Current Issue

PostgreSQL service is running but **not accepting connections**. This is a configuration issue.

---

## ✅ Quick Solution (3 Steps)

### Step 1: Fix PostgreSQL Configuration

**Option A: Manual Fix (Recommended)**

1. **Open:** `C:\Program Files\PostgreSQL\16\data\postgresql.conf`
2. **Find:** `#listen_addresses = 'localhost'`
3. **Change to:** `listen_addresses = 'localhost'` (remove `#`)
4. **Save**

5. **Open:** `C:\Program Files\PostgreSQL\16\data\pg_hba.conf`
6. **Add line:**
   ```
   host    all             all             127.0.0.1/32            md5
   ```
7. **Save**

8. **Restart PostgreSQL:**
   - Press `Win + R`, type `services.msc`
   - Find "postgresql-x64-16"
   - Right-click → Restart

**Option B: Automated Script (Run as Administrator)**
```powershell
powershell -ExecutionPolicy Bypass -File .\fix-postgresql-config.ps1
```

---

### Step 2: Create Database

After fixing configuration, run:
```powershell
npm run db:setup
```

Or manually:
```powershell
$env:PGPASSWORD="Bella123"
& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -c "CREATE DATABASE bellapro;"
```

---

### Step 3: Run Migrations

```powershell
npm run prisma:generate
npm run prisma:migrate
```

---

## 🧪 Test Connection

```powershell
node fix-postgresql-connection.js
```

---

## ✅ Verification Checklist

- [ ] PostgreSQL service is running
- [ ] `postgresql.conf` has `listen_addresses = 'localhost'`
- [ ] `pg_hba.conf` has localhost connection rule
- [ ] PostgreSQL service restarted
- [ ] Can connect: `node fix-postgresql-connection.js`
- [ ] Database `bellapro` created
- [ ] Migrations run successfully

---

## 📚 Files Created

- `fix-postgresql-connection.js` - Test and create database
- `fix-postgresql-config.ps1` - Fix PostgreSQL configuration (run as Admin)
- `FIX_POSTGRESQL_CONNECTION.md` - Detailed fix guide

---

**Fix the PostgreSQL configuration first, then create the database!**

