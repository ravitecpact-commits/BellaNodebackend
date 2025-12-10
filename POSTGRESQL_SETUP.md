# 🐘 PostgreSQL Setup Guide for Bella Backend

## Overview

The application has been migrated from SQLite to PostgreSQL. All data will be stored in the `bellapro` database.

---

## 📋 Prerequisites

- PostgreSQL 12+ installed
- Database `bellapro` created
- User with appropriate permissions

---

## 🖥️ Local Development Setup

### Step 1: Install PostgreSQL

#### Windows:
1. Download from: https://www.postgresql.org/download/windows/
2. Run the installer
3. Remember the password you set for the `postgres` user
4. Default port: `5432`

#### macOS:
```bash
# Using Homebrew
brew install postgresql@14
brew services start postgresql@14
```

#### Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Step 2: Create Database and User

```bash
# Connect to PostgreSQL
sudo -u postgres psql

# Or on Windows, use pgAdmin or psql from command line
```

Run these SQL commands:

```sql
-- Create database
CREATE DATABASE bellapro;

-- Create user (optional, or use default postgres user)
CREATE USER bellauser WITH PASSWORD 'your_secure_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE bellapro TO bellauser;

-- Connect to the database
\c bellapro

-- Grant schema privileges (if using separate user)
GRANT ALL ON SCHEMA public TO bellauser;

-- Exit
\q
```

### Step 3: Update Environment Variables

Update your `.env` file (copy from `env.backend`):

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/bellapro?schema=public"
```

**Or if using a separate user:**
```env
DATABASE_URL="postgresql://bellauser:your_secure_password@localhost:5432/bellapro?schema=public"
```

### Step 4: Install Dependencies

```bash
# Remove old SQLite packages and install PostgreSQL
npm uninstall sqlite sqlite3
npm install pg
npm install
```

### Step 5: Run Migrations

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations to create tables
npm run prisma:migrate

# Seed database (optional)
npm run prisma:seed
```

### Step 6: Start Application

```bash
npm start
```

---

## ☁️ EC2 Production Setup

### Step 1: Install PostgreSQL on EC2

SSH into your EC2 instance:
```bash
ssh -i "C:\Users\user\Desktop\Bella\bellapro.pem" ubuntu@ec2-98-94-15-239.compute-1.amazonaws.com
```

Install PostgreSQL:
```bash
# Update system
sudo apt update

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Check status
sudo systemctl status postgresql
```

### Step 2: Configure PostgreSQL

```bash
# Switch to postgres user
sudo -u postgres psql
```

Run these SQL commands:

```sql
-- Create database
CREATE DATABASE bellapro;

-- Create user for application
CREATE USER bellauser WITH PASSWORD 'your_strong_production_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE bellapro TO bellauser;

-- Connect to database
\c bellapro

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO bellauser;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO bellauser;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO bellauser;

-- Exit
\q
```

### Step 3: Configure PostgreSQL for Remote Access (if needed)

Edit PostgreSQL configuration:
```bash
# Edit postgresql.conf
sudo nano /etc/postgresql/*/main/postgresql.conf

# Find and uncomment/modify:
listen_addresses = 'localhost'  # or '*' for all interfaces
```

Edit pg_hba.conf:
```bash
sudo nano /etc/postgresql/*/main/pg_hba.conf

# Add line for local connections:
host    bellapro    bellauser    127.0.0.1/32    md5
```

Restart PostgreSQL:
```bash
sudo systemctl restart postgresql
```

### Step 4: Update Application Configuration

SSH into EC2 and update `.env`:
```bash
cd ~/bella-backend
nano .env
```

Add/update DATABASE_URL:
```env
DATABASE_URL="postgresql://bellauser:your_strong_production_password@localhost:5432/bellapro?schema=public"
```

### Step 5: Update Dependencies and Migrate

```bash
cd ~/bella-backend

# Remove SQLite packages
npm uninstall sqlite sqlite3

# Install PostgreSQL client
npm install pg

# Install all dependencies
npm install --production

# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database (optional)
npm run prisma:seed
```

### Step 6: Restart Application

```bash
pm2 restart bella-backend
pm2 logs bella-backend
```

---

## 🔒 Security Best Practices

### 1. Use Strong Passwords
- Use a strong, unique password for the database user
- Never commit passwords to version control

### 2. Limit Access
- Only allow localhost connections in production (unless using RDS)
- Use firewall rules to restrict database access

### 3. Regular Backups
```bash
# Backup database
pg_dump -U bellauser -d bellapro > backup_$(date +%Y%m%d).sql

# Restore database
psql -U bellauser -d bellapro < backup_20231209.sql
```

### 4. Use Environment Variables
- Never hardcode database credentials
- Use `.env` file (not committed to git)

---

## 🧪 Testing Database Connection

### Test from Command Line:
```bash
psql -U bellauser -d bellapro -h localhost
```

### Test from Node.js:
```bash
node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.$connect().then(() => console.log('Connected!')).catch(e => console.error(e));"
```

---

## 📊 Database Management

### View Tables:
```sql
\dt
```

### View Table Structure:
```sql
\d Profile
```

### Count Records:
```sql
SELECT COUNT(*) FROM "Profile";
```

### View All Data:
```sql
SELECT * FROM "Profile";
```

---

## 🔄 Migration from SQLite to PostgreSQL

If you have existing SQLite data:

1. **Export from SQLite:**
   ```bash
   sqlite3 database/user.db .dump > sqlite_export.sql
   ```

2. **Convert SQL (manual editing may be required):**
   - SQLite uses different syntax than PostgreSQL
   - Auto-increment: SQLite uses `AUTOINCREMENT`, PostgreSQL uses `SERIAL` or `GENERATED ALWAYS AS IDENTITY`
   - Boolean: SQLite uses `0/1`, PostgreSQL uses `true/false`
   - String concatenation: SQLite uses `||`, PostgreSQL uses `||` or `CONCAT()`

3. **Import to PostgreSQL:**
   ```bash
   psql -U bellauser -d bellapro < converted_export.sql
   ```

**Note:** Prisma migrations will handle the schema conversion automatically. You only need to migrate data if you have existing records.

---

## 🆘 Troubleshooting

### Connection Refused
- Check PostgreSQL is running: `sudo systemctl status postgresql`
- Verify port 5432 is open
- Check `pg_hba.conf` configuration

### Authentication Failed
- Verify username and password in DATABASE_URL
- Check `pg_hba.conf` authentication method
- Ensure user has proper privileges

### Database Does Not Exist
- Create database: `CREATE DATABASE bellapro;`
- Verify connection string in `.env`

### Permission Denied
- Grant proper privileges to user
- Check schema permissions

### Migration Errors
- Ensure database is empty or use `--force` flag
- Check Prisma schema matches database state
- Run `npx prisma migrate reset` to start fresh

---

## 📝 Environment Variable Format

```
DATABASE_URL="postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE?schema=SCHEMA"
```

**Examples:**
- Local: `postgresql://postgres:password@localhost:5432/bellapro?schema=public`
- EC2: `postgresql://bellauser:password@localhost:5432/bellapro?schema=public`
- RDS: `postgresql://username:password@your-rds-endpoint.region.rds.amazonaws.com:5432/bellapro?schema=public`
- Docker: `postgresql://postgres:password@db:5432/bellapro?schema=public`

---

## ✅ Verification Checklist

- [ ] PostgreSQL installed and running
- [ ] Database `bellapro` created
- [ ] User created with proper permissions
- [ ] DATABASE_URL configured in `.env`
- [ ] Dependencies updated (pg installed, sqlite removed)
- [ ] Prisma Client generated
- [ ] Migrations applied successfully
- [ ] Application connects to database
- [ ] Data can be read/written

---

## 🔗 Useful Commands

```bash
# Connect to PostgreSQL
psql -U bellauser -d bellapro

# List all databases
psql -U postgres -c "\l"

# List all tables
psql -U bellauser -d bellapro -c "\dt"

# Backup database
pg_dump -U bellauser bellapro > backup.sql

# Restore database
psql -U bellauser bellapro < backup.sql

# Check PostgreSQL version
psql --version

# View PostgreSQL logs
sudo tail -f /var/log/postgresql/postgresql-*-main.log
```

---

**Your application is now configured to use PostgreSQL!** 🎉

