# Check PostgreSQL Installation on EC2 Instance
# PowerShell Script

$EC2_HOST = "ec2-98-94-15-239.compute-1.amazonaws.com"
$SSH_USER = "ubuntu"
$SSH_KEY = "C:\Users\user\Desktop\Bella\bellapro.pem"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Checking PostgreSQL on EC2 Instance" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Instance: $EC2_HOST" -ForegroundColor White
Write-Host "User: $SSH_USER" -ForegroundColor White
Write-Host ""

# Check if SSH key exists
if (-not (Test-Path $SSH_KEY)) {
    Write-Host "❌ SSH key not found: $SSH_KEY" -ForegroundColor Red
    Write-Host "Please check the path to your .pem file" -ForegroundColor Yellow
    exit 1
}

Write-Host "🔍 Connecting to EC2 instance..." -ForegroundColor Yellow
Write-Host ""

# Create a temporary script file with bash commands
$bashScript = @"
#!/bin/bash
echo "=========================================="
echo "PostgreSQL Installation Check"
echo "=========================================="
echo ""
echo "📋 System Information:"
cat /etc/os-release | grep PRETTY_NAME | cut -d'"' -f2
echo "   Hostname: \$(hostname)"
echo ""
echo "🔍 Checking PostgreSQL installation..."
echo ""

# Check if psql command exists
if command -v psql &> /dev/null; then
    echo "✅ psql command found"
    psql --version
    echo ""
    
    # Try to get PostgreSQL version
    if sudo -u postgres psql -c "SELECT version();" &> /dev/null 2>&1; then
        echo "✅ PostgreSQL is running"
        sudo -u postgres psql -c "SELECT version();" 2>/dev/null | head -1
    else
        echo "⚠️  PostgreSQL may not be running or configured"
    fi
else
    echo "❌ psql command not found"
fi
echo ""

# Check if PostgreSQL packages are installed
echo "📦 Checking installed packages..."
if command -v dpkg &> /dev/null; then
    echo "   Checking with dpkg..."
    dpkg -l | grep postgresql || echo "   No PostgreSQL packages found"
elif command -v rpm &> /dev/null; then
    echo "   Checking with rpm..."
    rpm -qa | grep postgresql || echo "   No PostgreSQL packages found"
fi
echo ""

# Check PostgreSQL data directory
echo "📁 Checking PostgreSQL directories..."
if [ -d "/var/lib/postgresql" ]; then
    echo "✅ PostgreSQL data directory exists: /var/lib/postgresql"
    ls -la /var/lib/postgresql/ 2>/dev/null | head -5
else
    echo "❌ PostgreSQL data directory not found"
fi
echo ""

# Check if PostgreSQL is listening on port
echo "🔌 Checking PostgreSQL port (5432)..."
if netstat -tuln 2>/dev/null | grep -q ":5432"; then
    echo "✅ PostgreSQL is listening on port 5432"
    netstat -tuln | grep ":5432"
elif ss -tuln 2>/dev/null | grep -q ":5432"; then
    echo "✅ PostgreSQL is listening on port 5432"
    ss -tuln | grep ":5432"
else
    echo "❌ PostgreSQL is not listening on port 5432"
fi
echo ""

# Check PostgreSQL processes
echo "🔄 Checking PostgreSQL processes..."
if pgrep -x postgres &> /dev/null; then
    echo "✅ PostgreSQL processes running:"
    ps aux | grep postgres | grep -v grep | head -3
else
    echo "❌ No PostgreSQL processes found"
fi
echo ""

echo "=========================================="
echo "Summary:"
echo "=========================================="

if command -v psql &> /dev/null; then
    echo "✅ PostgreSQL is INSTALLED"
else
    echo "❌ PostgreSQL is NOT INSTALLED"
fi

if pgrep -x postgres &> /dev/null; then
    echo "✅ PostgreSQL is RUNNING"
else
    echo "❌ PostgreSQL is NOT RUNNING"
fi
"@

# Write script to temp file
$tempScript = [System.IO.Path]::GetTempFileName() + ".sh"
$bashScript | Out-File -FilePath $tempScript -Encoding UTF8 -NoNewline

try {
    # Copy script to EC2 and execute
    Write-Host "📤 Uploading check script..." -ForegroundColor Yellow
    
    # Use SSH to copy and execute
    $sshCommand = "bash -s < $tempScript"
    
    # Try to execute via SSH
    $result = & ssh -i $SSH_KEY -o StrictHostKeyChecking=no -o ConnectTimeout=10 "$SSH_USER@$EC2_HOST" $bashScript 2>&1
    
    if ($LASTEXITCODE -eq 0 -or $result) {
        Write-Host $result
    } else {
        Write-Host "❌ Failed to connect to EC2 instance" -ForegroundColor Red
        Write-Host ""
        Write-Host "💡 Troubleshooting:" -ForegroundColor Yellow
        Write-Host "   1. Check if EC2 instance is running" -ForegroundColor White
        Write-Host "   2. Verify SSH key permissions" -ForegroundColor White
        Write-Host "   3. Check security group allows SSH (port 22)" -ForegroundColor White
        Write-Host "   4. Try with different user (ec2-user or ubuntu)" -ForegroundColor White
        Write-Host ""
        Write-Host "Manual check command:" -ForegroundColor Cyan
        Write-Host "   ssh -i `"$SSH_KEY`" $SSH_USER@$EC2_HOST `"psql --version`"" -ForegroundColor White
    }
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "💡 Try manual SSH connection:" -ForegroundColor Yellow
    Write-Host "   ssh -i `"$SSH_KEY`" $SSH_USER@$EC2_HOST" -ForegroundColor White
    Write-Host ""
    Write-Host "Then run:" -ForegroundColor Yellow
    Write-Host "   psql --version" -ForegroundColor White
    Write-Host "   sudo systemctl status postgresql" -ForegroundColor White
}

# Clean up
if (Test-Path $tempScript) {
    Remove-Item $tempScript -Force
}

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Check complete!" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
