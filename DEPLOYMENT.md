# 🚀 EC2 Deployment Guide for Bella Backend

## Prerequisites

1. **AWS EC2 Instance** running Amazon Linux 2 or Ubuntu
   - Public DNS: `ec2-98-94-15-239.compute-1.amazonaws.com`
   - Instance must be running and accessible via SSH

2. **SSH Access**
   - SSH key pair (.pem file)
   - SSH access to the instance

3. **AWS Security Group Configuration**
   - Port 22 (SSH) - Inbound
   - Port 9020 (Application) - Inbound (for API access)

4. **Git Repository Access**
   - Repository: `https://github.com/ravitecpact-commits/BellaNodebackend.git`

---

## 🔧 Quick Deployment (Automated)

### Step 1: Make deployment script executable
```bash
chmod +x deploy.sh
```

### Step 2: Run deployment script
```bash
./deploy.sh [EC2_DNS] [SSH_KEY_PATH] [SSH_USER]

# Example:
./deploy.sh ec2-98-94-15-239.compute-1.amazonaws.com ~/.ssh/my-key.pem ec2-user
```

**Note:** Default values are already set for your EC2 instance.

---

## 📋 Manual Deployment Steps

If you prefer manual deployment or want to understand each step:

### Step 1: Connect to EC2 Instance
```bash
ssh -i ~/.ssh/your-key.pem ec2-user@ec2-98-94-15-239.compute-1.amazonaws.com
```

### Step 2: Install System Dependencies

#### For Amazon Linux 2:
```bash
# Update system
sudo yum update -y

# Install Node.js 18.x
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Install Git
sudo yum install -y git
```

#### For Ubuntu:
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Install Git
sudo apt install -y git
```

### Step 3: Clone Repository
```bash
# Navigate to home directory
cd ~

# Clone repository
git clone https://github.com/ravitecpact-commits/BellaNodebackend.git bella-backend
cd bella-backend
```

### Step 4: Configure Environment Variables
```bash
# Copy production environment template
cp env.production .env

# Edit .env file with production values
nano .env
```

**Important values to update:**
- `OWN_URL` - Update with your EC2 public DNS/IP
- `JWT_SECRET` - Use a strong random string in production
- All API keys should be verified

Example `.env`:
```env
PORT=9020
NODE_ENV=production
JWT_SECRET="your-super-secret-jwt-key-change-this"
OWN_URL="http://ec2-98-94-15-239.compute-1.amazonaws.com:9020/newbackend/api"
# ... other variables
```

### Step 5: Install Dependencies & Setup Database
```bash
# Install npm packages
npm install --production

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Create necessary directories
mkdir -p public logs
```

### Step 6: Configure PM2 Process Manager
```bash
# Copy ecosystem config (if not already in repo)
# The ecosystem.config.js should already be in the repository

# Start application with PM2
pm2 start ecosystem.config.js

# Save PM2 process list
pm2 save

# Setup PM2 to start on system boot
pm2 startup
# Follow the instructions provided by the command above
```

### Step 7: Configure Firewall (if needed)
```bash
# For Amazon Linux 2 with firewalld
sudo firewall-cmd --permanent --add-port=9020/tcp
sudo firewall-cmd --reload

# For Ubuntu with ufw
sudo ufw allow 9020/tcp
sudo ufw reload
```

**⚠️ Important:** You MUST also configure AWS Security Group in EC2 Console:
1. Go to EC2 → Security Groups
2. Select your instance's security group
3. Edit Inbound Rules
4. Add rule: Type=Custom TCP, Port=9020, Source=0.0.0.0/0 (or restrict to your IP)

### Step 8: Verify Deployment
```bash
# Check PM2 status
pm2 status

# View logs
pm2 logs bella-backend

# Check if application is running
curl http://localhost:9020/newbackend/api/system/preference/available
```

---

## 🌐 Testing the Deployment

### Test from Local Machine
```bash
# Test registration endpoint
curl -X POST http://ec2-98-94-15-239.compute-1.amazonaws.com:9020/newbackend/api/auth/create-profile \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User","dob":"1995-05-15","gender":"male"}'
```

### Test in Browser
Open: `http://ec2-98-94-15-239.compute-1.amazonaws.com:9020/newbackend/api/system/preference/available`

---

## 📊 Monitoring & Management

### PM2 Commands
```bash
# View status
pm2 status

# View logs
pm2 logs bella-backend

# View real-time logs
pm2 logs bella-backend --lines 100

# Restart application
pm2 restart bella-backend

# Stop application
pm2 stop bella-backend

# Delete application from PM2
pm2 delete bella-backend

# Monitor resources
pm2 monit
```

### View Logs
```bash
# Application logs
cat logs/out.log
cat logs/err.log
cat logs/combined.log

# Or via PM2
pm2 logs bella-backend
```

---

## 🔄 Updating the Application

### Method 1: Using Git Pull
```bash
# SSH into EC2
ssh -i ~/.ssh/your-key.pem ec2-user@ec2-98-94-15-239.compute-1.amazonaws.com

# Navigate to app directory
cd ~/bella-backend

# Pull latest changes
git pull origin main

# Install new dependencies (if any)
npm install --production

# Run migrations (if any)
npm run prisma:migrate

# Restart application
pm2 restart bella-backend
```

### Method 2: Using Deployment Script
```bash
# Just run the deployment script again
./deploy.sh
```

---

## 🔒 Security Considerations

1. **Environment Variables**
   - Never commit `.env` file
   - Use strong JWT_SECRET in production
   - Keep API keys secure

2. **Firewall/Security Groups**
   - Restrict SSH access (port 22) to your IP only
   - Consider restricting API access (port 9020) if needed

3. **HTTPS/SSL**
   - Consider setting up Nginx reverse proxy with SSL
   - Use Let's Encrypt for free SSL certificates

4. **Database**
   - SQLite file is in `database/user.db`
   - Consider regular backups
   - In production, consider migrating to PostgreSQL

---

## 🐛 Troubleshooting

### Application won't start
```bash
# Check PM2 logs
pm2 logs bella-backend --lines 50

# Check if port is in use
sudo netstat -tlnp | grep 9020

# Verify .env file exists and is correct
cat .env
```

### Port 9020 not accessible
1. Check EC2 Security Group rules
2. Check local firewall rules
3. Verify application is running: `pm2 status`

### Database issues
```bash
# Check database file
ls -la database/user.db

# Run migrations again
npm run prisma:migrate

# Reset database (CAUTION: deletes all data)
npm run prisma:reset
```

### Node.js version issues
```bash
# Check Node.js version
node --version

# Should be v18.x or higher
# If not, reinstall Node.js (see Step 2)
```

---

## 📝 Post-Deployment Checklist

- [ ] Application is running (check `pm2 status`)
- [ ] Port 9020 is accessible from outside
- [ ] Environment variables are configured correctly
- [ ] Database migrations are applied
- [ ] API endpoints are responding
- [ ] Logs are being generated
- [ ] PM2 is configured to start on boot
- [ ] Security group is configured
- [ ] SSL/HTTPS is set up (optional but recommended)

---

## 🔗 Useful Links

- **API Endpoint:** `http://ec2-98-94-15-239.compute-1.amazonaws.com:9020/newbackend/api`
- **GitHub Repository:** https://github.com/ravitecpact-commits/BellaNodebackend.git
- **PM2 Documentation:** https://pm2.keymetrics.io/docs/usage/quick-start/

---

## 📞 Support

For issues or questions:
1. Check PM2 logs: `pm2 logs bella-backend`
2. Check application logs in `logs/` directory
3. Verify environment variables in `.env`
4. Check EC2 instance status and security groups

---

**Deployment completed! Your API should be accessible at:**
`http://ec2-98-94-15-239.compute-1.amazonaws.com:9020/newbackend/api`

