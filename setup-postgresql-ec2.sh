#!/bin/bash

# PostgreSQL Setup Script for EC2
# This script installs and configures PostgreSQL for Bella Backend

set -e

DB_NAME="bellapro"
DB_USER="postgres"
DB_PASSWORD="${1:-Bella123}"

echo "🐘 Setting up PostgreSQL for Bella Backend..."
echo "Database: $DB_NAME"
echo "User: $DB_USER"
echo ""

# Step 1: Install PostgreSQL
echo "Step 1: Installing PostgreSQL..."
sudo apt update
sudo apt install postgresql postgresql-contrib -y

# Step 2: Start and enable PostgreSQL
echo "Step 2: Starting PostgreSQL service..."
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Step 3: Create database and user
echo "Step 3: Creating database and user..."
sudo -u postgres psql <<EOF
-- Create database
CREATE DATABASE $DB_NAME;

-- Update postgres user password (if user already exists)
ALTER USER $DB_USER WITH PASSWORD '$DB_PASSWORD';

-- Grant privileges (postgres user already has all privileges, but ensure schema access)
\c $DB_NAME
GRANT ALL ON SCHEMA public TO $DB_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO $DB_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO $DB_USER;
EOF

# Step 4: Configure PostgreSQL for local connections
echo "Step 4: Configuring PostgreSQL..."
sudo sed -i "s/#listen_addresses = 'localhost'/listen_addresses = 'localhost'/" /etc/postgresql/*/main/postgresql.conf

# Configure pg_hba.conf for postgres user (usually already configured, but ensure local access)
# The default configuration should already allow local connections

# Step 5: Restart PostgreSQL
echo "Step 5: Restarting PostgreSQL..."
sudo systemctl restart postgresql

# Step 6: Verify installation
echo "Step 6: Verifying installation..."
sudo systemctl status postgresql --no-pager | head -5

# Test connection
echo ""
echo "Step 7: Testing database connection..."
PGPASSWORD=$DB_PASSWORD psql -U $DB_USER -d $DB_NAME -h localhost -c "SELECT version();" || echo "⚠️  Connection test failed. Please check credentials."

echo ""
echo "✅ PostgreSQL setup complete!"
echo ""
echo "📝 Database Information:"
echo "   Database: $DB_NAME"
echo "   User: $DB_USER"
echo "   Password: $DB_PASSWORD"
echo "   Host: localhost"
echo "   Port: 5432"
echo ""
echo "🔗 Connection String:"
echo "   postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME?schema=public"
echo ""
echo "⚠️  IMPORTANT: Update your .env file with the DATABASE_URL above!"
echo "   cd ~/bella-backend"
echo "   nano .env"
echo "   # Add: DATABASE_URL=\"postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME?schema=public\""
echo ""

