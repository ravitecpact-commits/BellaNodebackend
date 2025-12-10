# ⚡ Quick Start Deployment Guide

## 🚀 Fastest Way to Deploy (Windows)

### Option 1: PowerShell Script (Recommended for Windows)

1. **Update SSH Key Path** in `deploy-windows.ps1`:
   ```powershell
   # Edit line 6: Update the default SSH key path
   [string]$SSHKey = "$env:USERPROFILE\.ssh\your-key.pem",
   ```

2. **Run the deployment script**:
   ```powershell
   .\deploy-windows.ps1
   ```

   Or with custom parameters:
   ```powershell
   .\deploy-windows.ps1 -SSHKey "C:\path\to\your-key.pem" -SSHUser "ec2-user"
   ```

### Option 2: Bash Script (Linux/Mac/Git Bash)

1. **Make script executable**:
   ```bash
   chmod +x deploy.sh
   ```

2. **Run deployment**:
   ```bash
   ./deploy.sh
   ```

   Or with custom parameters:
   ```bash
   ./deploy.sh ec2-98-94-15-239.compute-1.amazonaws.com ~/.ssh/your-key.pem ec2-user
   ```

---

## 📝 Prerequisites Checklist

Before running deployment, ensure:

- [ ] **EC2 Instance is running**
  - Check in AWS Console

- [ ] **SSH Key (.pem file) is available**
  - Usually located at: `~/.ssh/your-key.pem` (Linux/Mac)
  - Or: `C:\Users\YourName\.ssh\your-key.pem` (Windows)

- [ ] **Security Group is configured**
  - Port 22 (SSH) - Inbound allowed
  - Port 9020 (API) - Inbound allowed
  - Source: Your IP or 0.0.0.0/0 (less secure)

- [ ] **Git Repository is accessible**
  - Repository: https://github.com/ravitecpact-commits/BellaNodebackend.git

---

## 🔑 SSH Key Setup (First Time)

If you don't have SSH access yet:

1. **Download key from AWS:**
   - Go to EC2 → Key Pairs
   - Download your key pair (.pem file)

2. **Set correct permissions (Linux/Mac):**
   ```bash
   chmod 400 ~/.ssh/your-key.pem
   ```

3. **Test SSH connection:**
   ```bash
   ssh -i ~/.ssh/your-key.pem ec2-user@ec2-98-94-15-239.compute-1.amazonaws.com
   ```

---

## ⚙️ Post-Deployment Configuration

### 1. Update Environment Variables

SSH into EC2:
```bash
ssh -i ~/.ssh/your-key.pem ec2-user@ec2-98-94-15-239.compute-1.amazonaws.com
```

Edit .env file:
```bash
cd ~/bella-backend
nano .env
```

**Important values to update:**
- `OWN_URL` - Should be: `http://ec2-98-94-15-239.compute-1.amazonaws.com:9020/newbackend/api`
- `JWT_SECRET` - Generate a strong random string
- Verify all API keys

Save and restart:
```bash
pm2 restart bella-backend
```

### 2. Configure AWS Security Group

1. Go to AWS EC2 Console
2. Select your instance
3. Click "Security" tab
4. Click on Security Group
5. Edit Inbound Rules
6. Add rule:
   - **Type:** Custom TCP
   - **Port:** 9020
   - **Source:** 0.0.0.0/0 (or restrict to specific IPs)
   - **Description:** Bella Backend API

---

## 🧪 Test Deployment

### From Local Machine (PowerShell):
```powershell
Invoke-WebRequest -Uri "http://ec2-98-94-15-239.compute-1.amazonaws.com:9020/newbackend/api/system/preference/available" -Method GET
```

### From Browser:
Open: `http://ec2-98-94-15-239.compute-1.amazonaws.com:9020/newbackend/api/system/preference/available`

### Test Registration:
```powershell
$body = @{
    email = "test@example.com"
    name = "Test User"
    dob = "1995-05-15"
    gender = "male"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://ec2-98-94-15-239.compute-1.amazonaws.com:9020/newbackend/api/auth/create-profile" `
    -Method POST `
    -Headers @{"Content-Type"="application/json"} `
    -Body $body
```

---

## 🔍 Verify Deployment

SSH into EC2 and check:
```bash
# Check PM2 status
pm2 status

# View logs
pm2 logs bella-backend

# Check if port is listening
sudo netstat -tlnp | grep 9020
```

---

## 🆘 Troubleshooting

### "Permission denied (publickey)"
- Check SSH key path
- Verify key permissions: `chmod 400 your-key.pem`
- Ensure you're using the correct username (ec2-user for Amazon Linux, ubuntu for Ubuntu)

### "Connection refused"
- Check if EC2 instance is running
- Verify security group allows SSH (port 22)
- Check your IP isn't blocked

### "Port 9020 not accessible"
- Verify Security Group allows port 9020
- Check firewall rules on EC2
- Verify application is running: `pm2 status`

### Application not starting
```bash
# View PM2 logs
pm2 logs bella-backend --lines 50

# Check .env file
cat ~/bella-backend/.env

# Restart manually
cd ~/bella-backend
pm2 restart bella-backend
```

---

## 📚 More Information

For detailed deployment instructions, see: [DEPLOYMENT.md](./DEPLOYMENT.md)

For API documentation, see: [API_ENDPOINT_GUIDE.md](./API_ENDPOINT_GUIDE.md)

---

## ✅ Deployment Complete!

Your API should now be accessible at:
**http://ec2-98-94-15-239.compute-1.amazonaws.com:9020/newbackend/api**

🎉 Happy coding!

