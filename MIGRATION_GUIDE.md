# 🔄 Migration Guide: SQLite to PostgreSQL

## Quick Migration Steps

### 1. Update Dependencies

```bash
# Remove SQLite packages
npm uninstall sqlite sqlite3

# Install PostgreSQL client
npm install pg

# Install all dependencies
npm install
```

### 2. Setup PostgreSQL Database

#### Local Development:
```bash
# Install PostgreSQL (if not installed)
# Windows: Download from postgresql.org
# macOS: brew install postgresql@14
# Linux: sudo apt install postgresql

# Create database
createdb bellapro

# Or using psql:
psql -U postgres
CREATE DATABASE bellapro;
\q
```

#### EC2 Production:
```bash
# Run the setup script
chmod +x setup-postgresql-ec2.sh
./setup-postgresql-ec2.sh "your_secure_password"
```

### 3. Update Environment Variables

Update `.env` file:
```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/bellapro?schema=public"
```

### 4. Generate Prisma Client

```bash
npm run prisma:generate
```

### 5. Run Migrations

```bash
# This will create all tables in PostgreSQL
npm run prisma:migrate
```

### 6. Seed Database (Optional)

```bash
npm run prisma:seed
```

### 7. Start Application

```bash
npm start
```

---

## ✅ Verification

Test the connection:
```bash
# Using Prisma Studio
npx prisma studio

# Or test with Node.js
node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.\$connect().then(() => { console.log('✅ Connected to PostgreSQL!'); prisma.\$disconnect(); }).catch(e => console.error('❌ Error:', e));"
```

---

## 📝 Changes Made

1. ✅ Prisma schema updated to use PostgreSQL
2. ✅ Package.json updated (removed sqlite, added pg)
3. ✅ Environment files updated with DATABASE_URL
4. ✅ Reset script updated for PostgreSQL

---

## 🆘 Troubleshooting

### Connection Issues
- Verify PostgreSQL is running: `sudo systemctl status postgresql`
- Check DATABASE_URL format in `.env`
- Verify database and user exist

### Migration Issues
- Ensure database is empty or use `--force`
- Check Prisma schema is correct
- Run `npx prisma migrate reset` to start fresh

---

**Migration complete! Your application now uses PostgreSQL.** 🎉

