# 🖥️ Local Development Setup Guide

## PostgreSQL Setup for Local Development Only

This guide is for setting up PostgreSQL on your **local Windows machine** only. Production (EC2) setup is separate.

---

## 📋 Prerequisites

- Windows 10/11
- Node.js 18+ installed
- npm installed

---

## 🚀 Quick Setup (3 Steps)

### Step 1: Install PostgreSQL

1. **Download PostgreSQL:**
   - Visit: https://www.postgresql.org/download/windows/
   - Click "Download the installer"
   - Download latest version (14.x or 15.x)

2. **Install PostgreSQL:**
   - Run the downloaded `.exe` file
   - Click "Next" through setup wizard
   - **Important:** When prompted for password, enter: `Bella123`
   - Keep default port: `5432`
   - Keep default locale
   - Complete installation

3. **Verify Installation:**
   ```powershell
   psql --version
   ```

4. **Start PostgreSQL Service:**
   - Press `Win + R`, type `services.msc`, press Enter
   - Find "postgresql-x64-14" (or similar version)
   - Right-click → Start (if not running)
   - Set to "Automatic" startup (right-click → Properties → Startup type: Automatic)

---

### Step 2: Install Dependencies

```powershell
# Install all npm packages (including pg for PostgreSQL)
npm install
```

**This will install:**
- ✅ `pg@8.16.3` - PostgreSQL client
- ✅ `@prisma/client@6.1.0` - Prisma ORM
- ✅ All other required dependencies

---

### Step 3: Create Database

```powershell
# This will automatically create the bellapro database
npm run db:setup
```

**What it does:**
- ✅ Connects to PostgreSQL
- ✅ Creates `bellapro` database
- ✅ Sets postgres user password to `Bella123`
- ✅ Tests the connection

---

### Step 4: Run Migrations

```powershell
# Generate Prisma Client
npm run prisma:generate

# Create all tables in the database
npm run prisma:migrate

# (Optional) Seed initial data
npm run prisma:seed
```

---

### Step 5: Start Application

```powershell
npm start
```

---

## 🧪 Test Database Connection

```powershell
# Test connection
npm run db:test

# Or manually
node test-db-connection.js
```

---

## ✅ Verification Checklist

- [ ] PostgreSQL installed
- [ ] PostgreSQL service running
- [ ] Dependencies installed (`npm install`)
- [ ] Database `bellapro` created (`npm run db:setup`)
- [ ] `.env` file exists with `DATABASE_URL`
- [ ] Prisma Client generated (`npm run prisma:generate`)
- [ ] Migrations applied (`npm run prisma:migrate`)
- [ ] Application starts successfully (`npm start`)

---

## 🔧 Troubleshooting

### "psql is not recognized"
- PostgreSQL bin directory not in PATH
- Add to PATH: `C:\Program Files\PostgreSQL\14\bin` (adjust version)
- Or use full path: `"C:\Program Files\PostgreSQL\14\bin\psql.exe"`

### "Connection refused" or "ECONNREFUSED"
- PostgreSQL service not running
- Start from Services: `services.msc` → Start PostgreSQL
- Or: `net start postgresql-x64-14` (as Administrator)

### "Password authentication failed"
- Password might be different
- Reset password:
  ```powershell
  psql -U postgres
  ALTER USER postgres WITH PASSWORD 'Bella123';
  \q
  ```

### "Database does not exist"
- Run: `npm run db:setup`
- Or create manually:
  ```powershell
  psql -U postgres
  CREATE DATABASE bellapro;
  \q
  ```

---

## 📝 Environment Configuration

Your `.env` file should contain:

```env
DATABASE_URL="postgresql://postgres:Bella123@localhost:5432/bellapro?schema=public"
```

**To create `.env` from template:**
```powershell
copy env.backend .env
```

---

## 🎯 Complete Setup Commands

```powershell
# 1. Install dependencies
npm install

# 2. Create database (after PostgreSQL is installed)
npm run db:setup

# 3. Generate Prisma Client
npm run prisma:generate

# 4. Run migrations
npm run prisma:migrate

# 5. Test connection
npm run db:test

# 6. Start application
npm start
```

---

## 📚 Related Files

- `setup-local-database.js` - Local database setup script
- `test-db-connection.js` - Connection test script
- `env.backend` - Environment template (copy to `.env`)
- `INSTALL_POSTGRESQL_WINDOWS.md` - Detailed PostgreSQL installation

---

## ⚠️ Important Notes

- This setup is for **LOCAL DEVELOPMENT ONLY**
- Production (EC2) has separate setup
- Never commit `.env` file to git
- Keep PostgreSQL password secure

---

**Your local development environment is ready!** 🎉

