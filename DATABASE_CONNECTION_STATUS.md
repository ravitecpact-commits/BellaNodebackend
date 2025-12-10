# 📊 Database Connection Status

## ❌ Current Status: PostgreSQL NOT Connected

### Test Results:
- **Local Machine:** PostgreSQL not installed or not running
- **EC2 Instance:** PostgreSQL not installed

---

## 🔍 Connection Test Results

### Local Development:
```
❌ Connection failed: ECONNREFUSED
- PostgreSQL server is not running
- PostgreSQL may not be installed
```

### EC2 Production:
```
❌ PostgreSQL not installed
- Need to install PostgreSQL on EC2
- Need to create bellapro database
```

---

## ✅ What's Ready:

1. ✅ **Dependencies Installed:**
   - `pg@8.16.3` (PostgreSQL client)
   - `@prisma/client@6.1.0`
   - All npm packages installed

2. ✅ **Configuration Files Ready:**
   - `env.backend` - Has DATABASE_URL configured
   - `env.production` - Has DATABASE_URL configured
   - `setup-database.js` - Database creation script
   - `setup-postgresql-ec2.sh` - EC2 setup script

3. ✅ **Prisma Schema Updated:**
   - Configured for PostgreSQL
   - Ready for migrations

---

## 🚀 Setup Required

### For Local Development (Windows):

**Step 1: Install PostgreSQL**
1. Download: https://www.postgresql.org/download/windows/
2. Install with password: `Bella123`
3. Port: `5432` (default)

**Step 2: Start PostgreSQL Service**
- Press `Win + R`, type `services.msc`
- Find "postgresql-x64-14" (or similar)
- Right-click → Start

**Step 3: Create Database**
```bash
npm run db:setup
```

**Step 4: Run Migrations**
```bash
npm run prisma:generate
npm run prisma:migrate
```

---

### For EC2 Production:

**Step 1: Install PostgreSQL**
```bash
ssh -i "C:\Users\user\Desktop\Bella\bellapro.pem" ubuntu@ec2-98-94-15-239.compute-1.amazonaws.com

# Install PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib -y

# Start PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**Step 2: Create Database**
```bash
cd ~/bella-backend

# Run setup script
chmod +x setup-postgresql-ec2.sh
./setup-postgresql-ec2.sh

# Or manually:
sudo -u postgres psql
CREATE DATABASE bellapro;
ALTER USER postgres WITH PASSWORD 'Bella123';
\q
```

**Step 3: Update Dependencies**
```bash
cd ~/bella-backend
npm uninstall sqlite sqlite3
npm install pg
npm install --production
```

**Step 4: Run Migrations**
```bash
npm run prisma:generate
npm run prisma:migrate
```

**Step 5: Update .env and Restart**
```bash
# Update .env file
nano ~/bella-backend/.env
# Ensure DATABASE_URL is set correctly

# Restart application
pm2 restart bella-backend
pm2 logs bella-backend
```

---

## 🧪 Test Connection

After setup, test the connection:

```bash
# Local
node test-db-connection.js

# EC2
ssh -i "C:\Users\user\Desktop\Bella\bellapro.pem" ubuntu@ec2-98-94-15-239.compute-1.amazonaws.com
psql -U postgres -d bellapro -h localhost
# Password: Bella123
```

---

## 📋 Quick Checklist

### Local:
- [ ] Install PostgreSQL
- [ ] Start PostgreSQL service
- [ ] Run `npm run db:setup`
- [ ] Run `npm run prisma:generate`
- [ ] Run `npm run prisma:migrate`
- [ ] Test: `node test-db-connection.js`

### EC2:
- [ ] Install PostgreSQL
- [ ] Create bellapro database
- [ ] Update dependencies (remove sqlite, add pg)
- [ ] Update .env file
- [ ] Run migrations
- [ ] Restart application

---

## 🔗 Connection String

```
postgresql://postgres:Bella123@localhost:5432/bellapro?schema=public
```

**Components:**
- Username: `postgres`
- Password: `Bella123`
- Host: `localhost`
- Port: `5432`
- Database: `bellapro`
- Schema: `public`

---

## 📚 Documentation Files

- `INSTALL_POSTGRESQL_WINDOWS.md` - Windows installation guide
- `QUICK_DATABASE_SETUP.md` - Quick setup instructions
- `POSTGRESQL_SETUP.md` - Detailed setup guide
- `setup-database.js` - Auto database creation script
- `setup-postgresql-ec2.sh` - EC2 setup script
- `test-db-connection.js` - Connection test script

---

**Status: PostgreSQL needs to be installed and configured before the application can connect to the database.**

