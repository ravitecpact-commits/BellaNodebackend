# 🐘 Installing PostgreSQL on Windows

## Quick Installation Guide

### Option 1: Using PostgreSQL Installer (Recommended)

1. **Download PostgreSQL:**
   - Go to: https://www.postgresql.org/download/windows/
   - Click "Download the installer"
   - Download the latest version (14.x or 15.x recommended)

2. **Run the Installer:**
   - Run the downloaded `.exe` file
   - Click "Next" through the setup wizard
   - **Important:** When prompted for password, set it to: `Bella123`
   - Default port: `5432` (keep this)
   - Default locale: `[Default locale]` (keep this)
   - Click "Next" and "Finish"

3. **Verify Installation:**
   - Open Command Prompt or PowerShell
   - Run: `psql --version`
   - You should see the PostgreSQL version

4. **Add PostgreSQL to PATH (if needed):**
   - PostgreSQL is usually installed at: `C:\Program Files\PostgreSQL\14\bin` (version may vary)
   - Add this path to your Windows PATH environment variable if `psql` command is not found

### Option 2: Using Chocolatey (If you have Chocolatey)

```powershell
# Install Chocolatey first (if not installed)
# Then run:
choco install postgresql14 --params '/Password:Bella123'
```

### Option 3: Using Docker (Alternative)

```bash
docker run --name postgres-bella -e POSTGRES_PASSWORD=Bella123 -e POSTGRES_DB=bellapro -p 5432:5432 -d postgres:14
```

---

## 🔧 Post-Installation Setup

### 1. Start PostgreSQL Service

PostgreSQL service should start automatically, but you can verify:

1. Press `Win + R`, type `services.msc`, press Enter
2. Look for "postgresql-x64-14" (or similar)
3. Right-click → Start (if not running)

### 2. Test Connection

Open Command Prompt or PowerShell:

```bash
psql -U postgres
# Enter password when prompted: Bella123
```

If successful, you'll see:
```
postgres=#
```

Type `\q` to exit.

### 3. Create Database Using Script

Once PostgreSQL is installed, run:

```bash
node setup-database.js
```

This will automatically:
- Create the `bellapro` database
- Set up the postgres user password
- Test the connection

---

## 🚀 Quick Setup Script

After installing PostgreSQL, run this in your project directory:

```bash
# 1. Install dependencies
npm install

# 2. Setup database (creates bellapro database)
node setup-database.js

# 3. Generate Prisma Client
npm run prisma:generate

# 4. Run migrations (creates tables)
npm run prisma:migrate

# 5. Start application
npm start
```

---

## 🔍 Verify PostgreSQL Installation

### Check if PostgreSQL is running:

```powershell
# Check service status
Get-Service -Name postgresql*

# Or check if port 5432 is listening
netstat -an | findstr 5432
```

### Test connection:

```bash
psql -U postgres -h localhost
# Password: Bella123
```

---

## 🆘 Troubleshooting

### "psql is not recognized"
- PostgreSQL bin directory is not in PATH
- Add to PATH: `C:\Program Files\PostgreSQL\14\bin` (adjust version)
- Or use full path: `"C:\Program Files\PostgreSQL\14\bin\psql.exe"`

### "Connection refused"
- PostgreSQL service is not running
- Start it from Services (services.msc)
- Or run: `net start postgresql-x64-14` (as Administrator)

### "Password authentication failed"
- Password might be different
- Reset password: `psql -U postgres -c "ALTER USER postgres WITH PASSWORD 'Bella123';"`

### "Database does not exist"
- Run the setup script: `node setup-database.js`
- Or create manually: `createdb -U postgres bellapro`

---

## 📝 Manual Database Creation

If the script doesn't work, create database manually:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE bellapro;

# Set password (if not already set)
ALTER USER postgres WITH PASSWORD 'Bella123';

# Exit
\q
```

---

## ✅ Verification Checklist

- [ ] PostgreSQL installed
- [ ] PostgreSQL service running
- [ ] Can connect with `psql -U postgres`
- [ ] Password is set to `Bella123`
- [ ] `bellapro` database created
- [ ] Can connect to `bellapro` database

---

**Once PostgreSQL is installed, run `node setup-database.js` to create the database automatically!**

