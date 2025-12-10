# 🔐 Database Credentials

## PostgreSQL Configuration

### Credentials
- **Username:** `postgres`
- **Password:** `Bella123`
- **Database:** `bellapro`
- **Host:** `localhost` (or EC2 instance IP for remote)
- **Port:** `5432`
- **Schema:** `public`

### Connection String

**Local Development:**
```
postgresql://postgres:Bella123@localhost:5432/bellapro?schema=public
```

**EC2 Production:**
```
postgresql://postgres:Bella123@localhost:5432/bellapro?schema=public
```

**Remote Connection (if configured):**
```
postgresql://postgres:Bella123@ec2-98-94-15-239.compute-1.amazonaws.com:5432/bellapro?schema=public
```

---

## Environment Variable

Add to your `.env` file:

```env
DATABASE_URL="postgresql://postgres:Bella123@localhost:5432/bellapro?schema=public"
```

---

## Quick Connection Test

### Using psql:
```bash
psql -U postgres -d bellapro -h localhost
# Password: Bella123
```

### Using Node.js:
```bash
node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.\$connect().then(() => { console.log('✅ Connected!'); prisma.\$disconnect(); }).catch(e => console.error('❌ Error:', e));"
```

---

## ⚠️ Security Note

- These credentials are for development/testing
- For production, use stronger passwords
- Never commit `.env` files to version control
- Consider using AWS RDS or managed PostgreSQL for production

---

**Credentials configured in:**
- ✅ `env.backend` (local development)
- ✅ `env.production` (production template)
- ✅ `setup-postgresql-ec2.sh` (EC2 setup script)

