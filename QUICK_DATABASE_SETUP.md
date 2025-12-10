# 🚀 Quick Database Setup Guide

## ✅ Dependencies Installed

All npm dependencies have been installed, including:
- ✅ `pg` (PostgreSQL client)
- ✅ `@prisma/client`
- ✅ All other required packages

---

## 🐘 PostgreSQL Installation Required

PostgreSQL is **not currently installed** on your system. You need to install it to create the `bellapro` database.

---

## 📋 Setup Steps

### Step 1: Install PostgreSQL

#### **For Windows (Local Development):**

1. **Download PostgreSQL:**
   - Visit: https://www.postgresql.org/download/windows/
   - Download the installer (latest version recommended)

2. **Install PostgreSQL:**
   - Run the installer
   - **Set password to:** `Bella123` (when prompted)
   - Keep default port: `5432`
   - Complete the installation

3. **Verify Installation:**
   ```powershell
   psql --version
   ```

4. **Start PostgreSQL Service:**
   - Press `Win + R`, type `services.msc`
   - Find "postgresql-x64-14" (or similar)
   - Right-click → Start (if not running)

#### **For EC2 (Production):**

SSH into EC2 and run:

```bash
ssh -i "C:\Users\user\Desktop\Bella\bellapro.pem" ubuntu@ec2-98-94-15-239.compute-1.amazonaws.com

# Run the setup script
cd ~/bella-backend
chmod +x setup-postgresql-ec2.sh
./setup-postgresql-ec2.sh
```

---

### Step 2: Create Database

Once PostgreSQL is installed, run:

```bash
# This will create the bellapro database automatically
npm run db:setup

# Or directly:
node setup-database.js
```

**What it does:**
- ✅ Connects to PostgreSQL
- ✅ Creates `bellapro` database
- ✅ Sets postgres user password to `Bella123`
- ✅ Tests the connection

---

### Step 3: Run Prisma Migrations

```bash
# Generate Prisma Client
npm run prisma:generate

# Create all tables in the database
npm run prisma:migrate

# (Optional) Seed initial data
npm run prisma:seed
```

---

### Step 4: Start Application

```bash
npm start
```

---

## 🔍 Verify Setup

### Check Database Connection:

```bash
# Test connection
node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.\$connect().then(() => { console.log('✅ Connected to PostgreSQL!'); prisma.\$disconnect(); }).catch(e => console.error('❌ Error:', e.message));"
```

### Check Database Exists:

```bash
psql -U postgres -c "\l" | findstr bellapro
```

---

## 📝 Manual Database Creation (Alternative)

If the script doesn't work, create manually:

```bash
# Connect to PostgreSQL
psql -U postgres
# Password: Bella123

# Create database
CREATE DATABASE bellapro;

# Exit
\q
```

---

## 🆘 Troubleshooting

### PostgreSQL Not Found
- Install PostgreSQL from: https://www.postgresql.org/download/windows/
- See: `INSTALL_POSTGRESQL_WINDOWS.md` for detailed instructions

### Connection Refused
- Start PostgreSQL service: `services.msc` → Start PostgreSQL service
- Or: `net start postgresql-x64-14` (as Administrator)

### Password Authentication Failed
- Reset password: `psql -U postgres -c "ALTER USER postgres WITH PASSWORD 'Bella123';"`

---

## ✅ Complete Setup Checklist

- [ ] PostgreSQL installed
- [ ] PostgreSQL service running
- [ ] Database `bellapro` created
- [ ] `.env` file has correct `DATABASE_URL`
- [ ] Prisma Client generated
- [ ] Migrations applied
- [ ] Application starts successfully

---

## 🎯 Quick Command Summary

```bash
# 1. Install dependencies (DONE ✅)
npm install

# 2. Install PostgreSQL (REQUIRED)
# Download from: https://www.postgresql.org/download/windows/

# 3. Create database
npm run db:setup

# 4. Setup Prisma
npm run prisma:generate
npm run prisma:migrate

# 5. Start app
npm start
```

---

**Next Step: Install PostgreSQL, then run `npm run db:setup` to create the database!**

