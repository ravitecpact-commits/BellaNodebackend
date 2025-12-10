#!/bin/bash
# Check PostgreSQL Installation on EC2 Instance

EC2_HOST="ec2-98-94-15-239.compute-1.amazonaws.com"
SSH_USER="ubuntu"  # Try ubuntu first, then ec2-user if needed
SSH_KEY="C:\\Users\\user\\Desktop\\Bella\\bellapro.pem"

echo "=========================================="
echo "Checking PostgreSQL on EC2 Instance"
echo "=========================================="
echo ""
echo "Instance: $EC2_HOST"
echo "User: $SSH_USER"
echo ""

# Check if PostgreSQL is installed
echo "🔍 Checking PostgreSQL installation..."
echo ""

ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$SSH_USER@$EC2_HOST" << 'EOF'
    echo "📋 System Information:"
    echo "   OS: $(lsb_release -d 2>/dev/null | cut -f2 || cat /etc/os-release | grep PRETTY_NAME | cut -d'"' -f2)"
    echo "   Hostname: $(hostname)"
    echo ""
    
    echo "🔍 Checking PostgreSQL installation..."
    echo ""
    
    # Check if PostgreSQL service exists
    if systemctl list-unit-files | grep -q postgresql; then
        echo "✅ PostgreSQL service found"
        systemctl list-unit-files | grep postgresql
        echo ""
    else
        echo "❌ PostgreSQL service not found"
        echo ""
    fi
    
    # Check if psql command exists
    if command -v psql &> /dev/null; then
        echo "✅ psql command found"
        PSQL_VERSION=$(psql --version)
        echo "   $PSQL_VERSION"
        echo ""
        
        # Try to get PostgreSQL version
        if sudo -u postgres psql -c "SELECT version();" &> /dev/null; then
            echo "✅ PostgreSQL is running"
            sudo -u postgres psql -c "SELECT version();" 2>/dev/null | head -1
        else
            echo "⚠️  PostgreSQL may not be running or configured"
        fi
        echo ""
    else
        echo "❌ psql command not found"
        echo ""
    fi
    
    # Check if PostgreSQL packages are installed
    echo "📦 Checking installed packages..."
    if command -v dpkg &> /dev/null; then
        # Ubuntu/Debian
        echo "   Checking with dpkg..."
        dpkg -l | grep postgresql || echo "   No PostgreSQL packages found"
    elif command -v rpm &> /dev/null; then
        # RHEL/CentOS/Amazon Linux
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
EOF

echo ""
echo "=========================================="
echo "Check complete!"
echo "=========================================="

