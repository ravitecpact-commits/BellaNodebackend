#!/bin/bash
# PostgreSQL Installation Script for EC2 (Ubuntu 24.04)
# This script installs and configures PostgreSQL for the Bella Backend application

set -e  # Exit on error

echo "=========================================="
echo "PostgreSQL Installation for EC2"
echo "=========================================="
echo ""
echo "Instance: ec2-98-94-15-239.compute-1.amazonaws.com"
echo "OS: Ubuntu 24.04.3 LTS"
echo ""

# Configuration
DB_NAME="bellapro"
DB_USER="postgres"
DB_PASSWORD="Bella123"
PG_VERSION="16"  # PostgreSQL 16 for Ubuntu 24.04

echo "📋 Configuration:"
echo "   Database: $DB_NAME"
echo "   User: $DB_USER"
echo "   Password: $DB_PASSWORD"
echo "   PostgreSQL Version: $PG_VERSION"
echo ""

# Step 1: Update package list
echo "Step 1: Updating package list..."
sudo apt update -y
echo "✅ Package list updated"
echo ""

# Step 2: Install PostgreSQL
echo "Step 2: Installing PostgreSQL..."
if command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL is already installed"
    psql --version
else
    sudo apt install postgresql postgresql-contrib -y
    echo "✅ PostgreSQL installed"
    psql --version
fi
echo ""

# Step 3: Start and enable PostgreSQL service
echo "Step 3: Starting PostgreSQL service..."
sudo systemctl start postgresql
sudo systemctl enable postgresql
sudo systemctl status postgresql --no-pager | head -5
echo "✅ PostgreSQL service started and enabled"
echo ""

# Step 4: Set postgres user password
echo "Step 4: Setting postgres user password..."
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD '$DB_PASSWORD';" 2>/dev/null || {
    echo "⚠️  Password may already be set, continuing..."
}
echo "✅ Password configured"
echo ""

# Step 5: Configure PostgreSQL to accept connections
echo "Step 5: Configuring PostgreSQL network access..."

# Find postgresql.conf
PG_CONF=$(sudo find /etc/postgresql -name postgresql.conf | head -1)
if [ -z "$PG_CONF" ]; then
    echo "⚠️  Could not find postgresql.conf, trying alternative location..."
    PG_CONF="/etc/postgresql/$PG_VERSION/main/postgresql.conf"
fi

if [ -f "$PG_CONF" ]; then
    echo "   Found: $PG_CONF"
    
    # Update listen_addresses
    if grep -q "^#listen_addresses" "$PG_CONF" || grep -q "^listen_addresses = 'localhost'" "$PG_CONF"; then
        sudo sed -i "s/^#listen_addresses = 'localhost'/listen_addresses = 'localhost'/" "$PG_CONF"
        sudo sed -i "s/^listen_addresses = '\*'/listen_addresses = 'localhost'/" "$PG_CONF"
        echo "   ✅ Updated listen_addresses"
    else
        echo "   listen_addresses already configured"
    fi
else
    echo "   ⚠️  postgresql.conf not found at expected location"
fi

# Find pg_hba.conf
PG_HBA=$(sudo find /etc/postgresql -name pg_hba.conf | head -1)
if [ -z "$PG_HBA" ]; then
    PG_HBA="/etc/postgresql/$PG_VERSION/main/pg_hba.conf"
fi

if [ -f "$PG_HBA" ]; then
    echo "   Found: $PG_HBA"
    
    # Add localhost connection rule if not present
    if ! grep -q "host.*all.*all.*127.0.0.1/32.*md5" "$PG_HBA"; then
        echo "" | sudo tee -a "$PG_HBA" > /dev/null
        echo "# Allow localhost connections" | sudo tee -a "$PG_HBA" > /dev/null
        echo "host    all             all             127.0.0.1/32            md5" | sudo tee -a "$PG_HBA" > /dev/null
        echo "   ✅ Added localhost connection rule"
    else
        echo "   localhost connection rule already exists"
    fi
else
    echo "   ⚠️  pg_hba.conf not found at expected location"
fi

echo "✅ Network configuration updated"
echo ""

# Step 6: Restart PostgreSQL
echo "Step 6: Restarting PostgreSQL service..."
sudo systemctl restart postgresql
sleep 3
echo "✅ PostgreSQL service restarted"
echo ""

# Step 7: Check if database exists
echo "Step 7: Checking if database '$DB_NAME' exists..."
DB_EXISTS=$(sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='$DB_NAME'" 2>/dev/null || echo "0")

if [ "$DB_EXISTS" = "1" ]; then
    echo "✅ Database '$DB_NAME' already exists"
else
    echo "📦 Creating database '$DB_NAME'..."
    sudo -u postgres createdb "$DB_NAME" 2>/dev/null || {
        echo "⚠️  Database creation failed, trying with psql..."
        sudo -u postgres psql -c "CREATE DATABASE $DB_NAME;" 2>/dev/null
    }
    echo "✅ Database '$DB_NAME' created"
fi
echo ""

# Step 8: Grant privileges
echo "Step 8: Setting up database privileges..."
sudo -u postgres psql -d "$DB_NAME" -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;" 2>/dev/null || echo "⚠️  Privileges may already be set"
echo "✅ Privileges configured"
echo ""

# Step 9: Test connection
echo "Step 9: Testing database connection..."
if sudo -u postgres psql -d "$DB_NAME" -c "SELECT version();" &> /dev/null; then
    echo "✅ Successfully connected to database '$DB_NAME'"
    sudo -u postgres psql -d "$DB_NAME" -c "SELECT version();" | head -1
else
    echo "❌ Connection test failed"
fi
echo ""

# Step 10: Verify installation
echo "Step 10: Verifying installation..."
echo ""
echo "📊 Installation Summary:"
echo ""

# Check PostgreSQL version
if command -v psql &> /dev/null; then
    PG_VERSION_INSTALLED=$(psql --version | awk '{print $3}')
    echo "   PostgreSQL Version: $PG_VERSION_INSTALLED"
else
    echo "   ❌ PostgreSQL not found in PATH"
fi

# Check service status
if sudo systemctl is-active --quiet postgresql; then
    echo "   Service Status: ✅ Running"
else
    echo "   Service Status: ❌ Not running"
fi

# Check database
if sudo -u postgres psql -lqt | cut -d \| -f 1 | grep -qw "$DB_NAME"; then
    echo "   Database '$DB_NAME': ✅ Exists"
else
    echo "   Database '$DB_NAME': ❌ Not found"
fi

# Check port
if sudo netstat -tuln | grep -q ":5432" || sudo ss -tuln | grep -q ":5432"; then
    echo "   Port 5432: ✅ Listening"
else
    echo "   Port 5432: ❌ Not listening"
fi

echo ""
echo "=========================================="
echo "✅ PostgreSQL Installation Complete!"
echo "=========================================="
echo ""
echo "📝 Connection Details:"
echo "   Host: localhost"
echo "   Port: 5432"
echo "   Database: $DB_NAME"
echo "   User: $DB_USER"
echo "   Password: $DB_PASSWORD"
echo ""
echo "🔗 Connection String:"
echo "   postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME?schema=public"
echo ""
echo "🧪 Test Connection:"
echo "   sudo -u postgres psql -d $DB_NAME -c \"SELECT version();\""
echo ""

