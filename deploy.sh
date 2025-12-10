#!/bin/bash

# Bella Backend Deployment Script for EC2
# Usage: ./deploy.sh [EC2_IP_OR_DNS] [SSH_KEY_PATH] [USER]

set -e  # Exit on error

# Configuration
EC2_HOST="${1:-ec2-98-94-15-239.compute-1.amazonaws.com}"
SSH_KEY="${2:-~/.ssh/your-key.pem}"
SSH_USER="${3:-ec2-user}"
APP_NAME="bella-backend"
APP_DIR="/home/${SSH_USER}/${APP_NAME}"
REPO_URL="https://github.com/ravitecpact-commits/BellaNodebackend.git"

echo "🚀 Starting deployment to EC2..."
echo "Host: ${EC2_HOST}"
echo "User: ${SSH_USER}"
echo "App Directory: ${APP_DIR}"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Step 1: Check SSH connection
echo -e "${YELLOW}Step 1: Testing SSH connection...${NC}"
ssh -i "${SSH_KEY}" -o StrictHostKeyChecking=no "${SSH_USER}@${EC2_HOST}" "echo 'SSH connection successful!'"
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ SSH connection failed!${NC}"
    echo "Please check:"
    echo "  1. EC2 instance is running"
    echo "  2. Security group allows SSH (port 22)"
    echo "  3. SSH key path is correct: ${SSH_KEY}"
    echo "  4. User is correct: ${SSH_USER}"
    exit 1
fi
echo -e "${GREEN}✅ SSH connection successful!${NC}"

# Step 2: Install dependencies on EC2
echo -e "${YELLOW}Step 2: Installing system dependencies...${NC}"
ssh -i "${SSH_KEY}" "${SSH_USER}@${EC2_HOST}" << 'EOF'
    # Update system
    sudo yum update -y
    
    # Install Node.js 18.x
    if ! command -v node &> /dev/null; then
        echo "Installing Node.js..."
        curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
        sudo yum install -y nodejs
    fi
    
    # Install PM2 globally
    if ! command -v pm2 &> /dev/null; then
        echo "Installing PM2..."
        sudo npm install -g pm2
    fi
    
    # Install Git if not present
    if ! command -v git &> /dev/null; then
        echo "Installing Git..."
        sudo yum install -y git
    fi
    
    # Verify installations
    echo "Node.js version: $(node --version)"
    echo "npm version: $(npm --version)"
    echo "PM2 version: $(pm2 --version)"
EOF
echo -e "${GREEN}✅ System dependencies installed!${NC}"

# Step 3: Clone or update repository
echo -e "${YELLOW}Step 3: Setting up application directory...${NC}"
ssh -i "${SSH_KEY}" "${SSH_USER}@${EC2_HOST}" << EOF
    if [ -d "${APP_DIR}" ]; then
        echo "Directory exists, updating from Git..."
        cd "${APP_DIR}"
        git pull origin main || git fetch origin main && git reset --hard origin/main
    else
        echo "Cloning repository..."
        git clone ${REPO_URL} "${APP_DIR}"
        cd "${APP_DIR}"
    fi
EOF
echo -e "${GREEN}✅ Application directory ready!${NC}"

# Step 4: Upload environment file
echo -e "${YELLOW}Step 4: Setting up environment variables...${NC}"
echo "⚠️  Make sure to update .env file on EC2 with production values!"
scp -i "${SSH_KEY}" env.backend "${SSH_USER}@${EC2_HOST}:${APP_DIR}/.env"
echo -e "${GREEN}✅ Environment file uploaded!${NC}"

# Step 5: Install npm dependencies and setup database
echo -e "${YELLOW}Step 5: Installing application dependencies...${NC}"
ssh -i "${SSH_KEY}" "${SSH_USER}@${EC2_HOST}" << EOF
    cd "${APP_DIR}"
    
    # Install npm packages
    echo "Installing npm packages..."
    npm install --production
    
    # Generate Prisma client
    echo "Generating Prisma client..."
    npm run prisma:generate
    
    # Run migrations
    echo "Running database migrations..."
    npm run prisma:migrate || echo "Migrations may already be applied"
    
    # Create public directory if it doesn't exist
    mkdir -p public
EOF
echo -e "${GREEN}✅ Application dependencies installed!${NC}"

# Step 6: Setup PM2
echo -e "${YELLOW}Step 6: Configuring PM2 process manager...${NC}"
scp -i "${SSH_KEY}" ecosystem.config.js "${SSH_USER}@${EC2_HOST}:${APP_DIR}/"
ssh -i "${SSH_KEY}" "${SSH_USER}@${EC2_HOST}" << EOF
    cd "${APP_DIR}"
    
    # Stop existing PM2 process if running
    pm2 stop ${APP_NAME} || true
    pm2 delete ${APP_NAME} || true
    
    # Start application with PM2
    pm2 start ecosystem.config.js
    pm2 save
    pm2 startup
EOF
echo -e "${GREEN}✅ PM2 configured!${NC}"

# Step 7: Configure firewall
echo -e "${YELLOW}Step 7: Configuring firewall...${NC}"
ssh -i "${SSH_KEY}" "${SSH_USER}@${EC2_HOST}" << 'EOF'
    # Open port 9020 if needed (adjust based on your security group)
    # Note: You may also need to configure AWS Security Group in EC2 console
    sudo firewall-cmd --permanent --add-port=9020/tcp 2>/dev/null || true
    sudo firewall-cmd --reload 2>/dev/null || true
    echo "⚠️  Make sure EC2 Security Group allows inbound traffic on port 9020!"
EOF
echo -e "${GREEN}✅ Firewall configured!${NC}"

# Step 8: Verify deployment
echo -e "${YELLOW}Step 8: Verifying deployment...${NC}"
ssh -i "${SSH_KEY}" "${SSH_USER}@${EC2_HOST}" << EOF
    cd "${APP_DIR}"
    pm2 status
    pm2 logs ${APP_NAME} --lines 10
EOF

echo ""
echo -e "${GREEN}🎉 Deployment completed successfully!${NC}"
echo ""
echo "📋 Next Steps:"
echo "  1. Update .env file on EC2 with production values:"
echo "     ssh -i ${SSH_KEY} ${SSH_USER}@${EC2_HOST}"
echo "     nano ${APP_DIR}/.env"
echo ""
echo "  2. Configure AWS Security Group to allow port 9020"
echo ""
echo "  3. Test the API:"
echo "     http://${EC2_HOST}:9020/newbackend/api/auth/create-profile"
echo ""
echo "  4. Monitor logs:"
echo "     ssh -i ${SSH_KEY} ${SSH_USER}@${EC2_HOST} 'pm2 logs ${APP_NAME}'"
echo ""
echo "  5. Restart if needed:"
echo "     ssh -i ${SSH_KEY} ${SSH_USER}@${EC2_HOST} 'cd ${APP_DIR} && pm2 restart ${APP_NAME}'"
echo ""

