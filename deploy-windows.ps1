# PowerShell Deployment Script for EC2 (Windows)
# Usage: .\deploy-windows.ps1 [-EC2Host] [-SSHKey] [-SSHUser]

param(
    [string]$EC2Host = "ec2-98-94-15-239.compute-1.amazonaws.com",
    [string]$SSHKey = "C:\Users\user\Desktop\Bella\bellapro.pem",
    [string]$SSHUser = "ubuntu",
    [string]$AppName = "bella-backend",
    [string]$AppDir = "/home/ubuntu/$AppName"
)

Write-Host "🚀 Starting deployment to EC2..." -ForegroundColor Cyan
Write-Host "Host: $EC2Host"
Write-Host "User: $SSHUser"
Write-Host "App Directory: $AppDir"
Write-Host ""

# Check if SSH key exists
if (-not (Test-Path $SSHKey)) {
    Write-Host "❌ SSH key not found at: $SSHKey" -ForegroundColor Red
    Write-Host "Please update the -SSHKey parameter with the correct path to your .pem file" -ForegroundColor Yellow
    exit 1
}

# Check if Git Bash or OpenSSH is available
$sshCommand = Get-Command ssh -ErrorAction SilentlyContinue
if (-not $sshCommand) {
    Write-Host "❌ SSH command not found. Please install:" -ForegroundColor Red
    Write-Host "   1. Git for Windows (includes OpenSSH)" -ForegroundColor Yellow
    Write-Host "   2. Or install OpenSSH separately" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ SSH found: $($sshCommand.Source)" -ForegroundColor Green
Write-Host ""

# Step 1: Test SSH connection
Write-Host "Step 1: Testing SSH connection..." -ForegroundColor Yellow
$sshTest = & ssh -i $SSHKey -o StrictHostKeyChecking=no "${SSHUser}@${EC2Host}" "echo 'SSH connection successful!'" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ SSH connection failed!" -ForegroundColor Red
    Write-Host "Please check:" -ForegroundColor Yellow
    Write-Host "  1. EC2 instance is running"
    Write-Host "  2. Security group allows SSH (port 22)"
    Write-Host "  3. SSH key path is correct: $SSHKey"
    Write-Host "  4. User is correct: $SSHUser"
    Write-Host ""
    Write-Host "SSH Error: $sshTest" -ForegroundColor Red
    exit 1
}
Write-Host "✅ SSH connection successful!" -ForegroundColor Green
Write-Host ""

# Step 2: Install dependencies
Write-Host "Step 2: Installing system dependencies..." -ForegroundColor Yellow
$installScript = @"
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x if not present
if ! command -v node &> /dev/null; then
    echo "Installing Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt install -y nodejs
fi

# Install PM2 globally if not present
if ! command -v pm2 &> /dev/null; then
    echo "Installing PM2..."
    sudo npm install -g pm2
fi

# Install Git if not present
if ! command -v git &> /dev/null; then
    echo "Installing Git..."
    sudo apt install -y git
fi

# Verify installations
echo "Node.js version: \$(node --version)"
echo "npm version: \$(npm --version)"
echo "PM2 version: \$(pm2 --version)"
"@

& ssh -i $SSHKey "$SSHUser@$EC2Host" $installScript
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies!" -ForegroundColor Red
    exit 1
}
Write-Host "✅ System dependencies installed!" -ForegroundColor Green
Write-Host ""

# Step 3: Setup application directory
Write-Host "Step 3: Setting up application directory..." -ForegroundColor Yellow
$setupScript = @"
if [ -d "$AppDir" ]; then
    echo "Directory exists, updating from Git..."
    cd "$AppDir"
    git pull origin main || (git fetch origin main && git reset --hard origin/main)
else
    echo "Cloning repository..."
    git clone https://github.com/ravitecpact-commits/BellaNodebackend.git "$AppDir"
    cd "$AppDir"
fi
"@

& ssh -i $SSHKey "$SSHUser@$EC2Host" $setupScript
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to setup application directory!" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Application directory ready!" -ForegroundColor Green
Write-Host ""

# Step 4: Upload environment file
Write-Host "Step 4: Setting up environment variables..." -ForegroundColor Yellow
if (Test-Path "env.production") {
    & scp -i $SSHKey env.production "$SSHUser@$EC2Host`:$AppDir/.env"
    Write-Host "✅ Environment file uploaded!" -ForegroundColor Green
    Write-Host "⚠️  Remember to update .env file with production values!" -ForegroundColor Yellow
} else {
    Write-Host "⚠️  env.production file not found, skipping..." -ForegroundColor Yellow
}
Write-Host ""

# Step 5: Install application dependencies
Write-Host "Step 5: Installing application dependencies..." -ForegroundColor Yellow
$appSetupScript = @"
cd "$AppDir"

# Install npm packages
echo "Installing npm packages..."
npm install --production

# Generate Prisma client
echo "Generating Prisma client..."
npm run prisma:generate

# Run migrations
echo "Running database migrations..."
npm run prisma:migrate || echo "Migrations may already be applied"

# Create necessary directories
mkdir -p public logs
"@

& ssh -i $SSHKey "$SSHUser@$EC2Host" $appSetupScript
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install application dependencies!" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Application dependencies installed!" -ForegroundColor Green
Write-Host ""

# Step 6: Configure PM2
Write-Host "Step 6: Configuring PM2..." -ForegroundColor Yellow
if (Test-Path "ecosystem.config.js") {
    & scp -i $SSHKey ecosystem.config.js "$SSHUser@$EC2Host`:$AppDir/"
}

$pm2Script = @"
cd "$AppDir"

# Stop existing PM2 process if running
pm2 stop $AppName 2>/dev/null || true
pm2 delete $AppName 2>/dev/null || true

# Start application with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
"@

& ssh -i $SSHKey "$SSHUser@$EC2Host" $pm2Script
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to configure PM2!" -ForegroundColor Red
    exit 1
}
Write-Host "✅ PM2 configured!" -ForegroundColor Green
Write-Host ""

# Step 7: Verify deployment
Write-Host "Step 7: Verifying deployment..." -ForegroundColor Yellow
& ssh -i $SSHKey "$SSHUser@$EC2Host" "cd $AppDir && pm2 status"
Write-Host ""

Write-Host "🎉 Deployment completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Cyan
Write-Host "  1. Update .env file on EC2 with production values:"
Write-Host "     ssh -i $SSHKey $SSHUser@$EC2Host"
Write-Host "     nano $AppDir/.env"
Write-Host ""
Write-Host "  2. Configure AWS Security Group to allow port 9020"
Write-Host ""
Write-Host "  3. Test the API:"
Write-Host "     http://$EC2Host`:9020/newbackend/api/auth/create-profile"
Write-Host ""
Write-Host "  4. Monitor logs:"
$logCmd = "ssh -i $SSHKey $SSHUser@$EC2Host 'pm2 logs $AppName'"
Write-Host "     $logCmd"
Write-Host ""
Write-Host "  5. Restart if needed:"
$restartCmd = "ssh -i $SSHKey $SSHUser@$EC2Host 'cd $AppDir && pm2 restart $AppName'"
Write-Host "     $restartCmd"
Write-Host ""

