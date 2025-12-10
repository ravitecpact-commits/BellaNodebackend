// Local Database Setup Script (Windows)
// This script will create the bellapro database for local development

const { Client } = require('pg');
require('dotenv').config({ path: '.env' });

const DB_CONFIG = {
  host: 'localhost',
  port: 5433,
  user: 'postgres',
  password: 'Bella123',
  database: 'postgres' // Connect to default postgres database first
};

const DB_NAME = 'bellapro';

async function setupLocalDatabase() {
  console.log('🐘 Setting up PostgreSQL database for LOCAL development...\n');
  console.log('📋 Configuration:');
  console.log(`   Host: ${DB_CONFIG.host}`);
  console.log(`   Port: ${DB_CONFIG.port}`);
  console.log(`   User: ${DB_CONFIG.user}`);
  console.log(`   Database: ${DB_NAME}\n`);

  const client = new Client(DB_CONFIG);
  
  try {
    // Step 1: Connect to PostgreSQL
    console.log('Step 1: Connecting to PostgreSQL server...');
    await client.connect();
    console.log('✅ Connected to PostgreSQL server!\n');

    // Step 2: Check if database exists
    console.log('Step 2: Checking if database exists...');
    const dbCheck = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [DB_NAME]
    );

    if (dbCheck.rows.length > 0) {
      console.log(`✅ Database "${DB_NAME}" already exists\n`);
    } else {
      // Step 3: Create database
      console.log(`Step 3: Creating database "${DB_NAME}"...`);
      await client.query(`CREATE DATABASE "${DB_NAME}"`);
      console.log(`✅ Database "${DB_NAME}" created successfully!\n`);
    }

    // Step 4: Update postgres user password
    try {
      console.log('Step 4: Setting postgres user password...');
      await client.query(`ALTER USER postgres WITH PASSWORD 'Bella123'`);
      console.log('✅ Password configured\n');
    } catch (err) {
      if (err.message.includes('syntax error')) {
        console.log('ℹ️  Password may already be configured\n');
      } else {
        throw err;
      }
    }

    await client.end();

    // Step 5: Test connection to new database
    console.log('Step 5: Testing connection to bellapro database...');
    const testClient = new Client({
      ...DB_CONFIG,
      database: DB_NAME
    });

    await testClient.connect();
    const result = await testClient.query('SELECT version()');
    const version = result.rows[0].version.split(' ')[0] + ' ' + result.rows[0].version.split(' ')[1];
    console.log(`✅ Successfully connected to "${DB_NAME}" database!`);
    console.log(`   PostgreSQL Version: ${version}\n`);
    
    await testClient.end();

    console.log('🎉 Local database setup complete!\n');
    console.log('📝 Next steps:');
    console.log('   1. Run: npm run prisma:generate');
    console.log('   2. Run: npm run prisma:migrate');
    console.log('   3. Run: npm start\n');
    console.log('🔗 Connection String:');
    console.log(`   postgresql://postgres:Bella123@localhost:5433/${DB_NAME}?schema=public\n`);

  } catch (error) {
    console.error('❌ Error setting up database:\n');
    console.error(`   ${error.message}\n`);
    
    if (error.code === 'ECONNREFUSED' || error.message.includes('connect')) {
      console.error('💡 PostgreSQL is not accepting connections!\n');
      console.error('🔧 This is a CONFIGURATION issue, not installation:\n');
      console.error('   PostgreSQL service is running but not configured to accept TCP/IP connections.\n');
      console.error('📝 Quick Fix:\n');
      console.error('   1. Open: C:\\Program Files\\PostgreSQL\\16\\data\\postgresql.conf');
      console.error('   2. Find: #listen_addresses = \'localhost\'');
      console.error('   3. Change to: listen_addresses = \'localhost\' (remove #)');
      console.error('   4. Save the file\n');
      console.error('   5. Open: C:\\Program Files\\PostgreSQL\\16\\data\\pg_hba.conf');
      console.error('   6. Add line: host    all    all    127.0.0.1/32    md5');
      console.error('   7. Save the file\n');
      console.error('   8. Restart PostgreSQL service (services.msc)');
      console.error('   9. Run this script again: npm run db:setup\n');
      console.error('📖 See: QUICK_FIX_DATABASE.md for detailed instructions\n');
      console.error('🚀 Or run (as Administrator): powershell -ExecutionPolicy Bypass -File .\\fix-postgresql-config.ps1\n');
    } else if (error.code === '28P01' || error.message.includes('password')) {
      console.error('💡 Password authentication failed\n');
      console.error('   Verify password is: Bella123');
      console.error('   Or reset: psql -U postgres -c "ALTER USER postgres WITH PASSWORD \'Bella123\';"\n');
    } else {
      console.error('💡 Check PostgreSQL installation and configuration\n');
      console.error('📖 See: INSTALL_POSTGRESQL_WINDOWS.md for help\n');
    }
    
    process.exit(1);
  }
}

setupLocalDatabase();

