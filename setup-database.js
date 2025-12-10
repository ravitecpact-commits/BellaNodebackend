// Database Setup Script
// This script will create the bellapro database if PostgreSQL is available

const { Client } = require('pg');
require('dotenv').config();

const DB_CONFIG = {
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'Bella123',
  database: 'postgres' // Connect to default postgres database first
};

const DB_NAME = 'bellapro';

async function setupDatabase() {
  console.log('🐘 Setting up PostgreSQL database...\n');

  // Step 1: Connect to PostgreSQL
  const client = new Client(DB_CONFIG);
  
  try {
    await client.connect();
    console.log('✅ Connected to PostgreSQL server\n');

    // Step 2: Check if database exists
    const dbCheck = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [DB_NAME]
    );

    if (dbCheck.rows.length > 0) {
      console.log(`⚠️  Database "${DB_NAME}" already exists`);
      console.log('   Skipping database creation...\n');
    } else {
      // Step 3: Create database
      console.log(`📦 Creating database "${DB_NAME}"...`);
      await client.query(`CREATE DATABASE "${DB_NAME}"`);
      console.log(`✅ Database "${DB_NAME}" created successfully!\n`);
    }

    // Step 4: Update postgres user password (if needed)
    try {
      await client.query(`ALTER USER postgres WITH PASSWORD 'Bella123'`);
      console.log('✅ PostgreSQL user password updated\n');
    } catch (err) {
      if (err.message.includes('already exists') || err.message.includes('syntax error')) {
        // Password might already be set, or syntax issue - continue
        console.log('ℹ️  Password configuration skipped (may already be set)\n');
      } else {
        throw err;
      }
    }

    await client.end();

    // Step 5: Test connection to new database
    console.log('🔍 Testing connection to bellapro database...');
    const testClient = new Client({
      ...DB_CONFIG,
      database: DB_NAME
    });

    await testClient.connect();
    const result = await testClient.query('SELECT version()');
    console.log('✅ Successfully connected to bellapro database!');
    console.log(`   PostgreSQL Version: ${result.rows[0].version.split(' ')[0]} ${result.rows[0].version.split(' ')[1]}\n`);
    
    await testClient.end();

    console.log('🎉 Database setup complete!\n');
    console.log('📝 Next steps:');
    console.log('   1. Run: npm run prisma:generate');
    console.log('   2. Run: npm run prisma:migrate');
    console.log('   3. Run: npm start\n');

  } catch (error) {
    console.error('❌ Error setting up database:', error.message);
    console.error('\n💡 Troubleshooting:');
    
    if (error.code === 'ECONNREFUSED' || error.message.includes('connect')) {
      console.error('   - PostgreSQL server is not running');
      console.error('   - Make sure PostgreSQL is installed and started');
      console.error('   - Check if PostgreSQL service is running in Services (services.msc)');
    } else if (error.message.includes('password authentication failed')) {
      console.error('   - Password authentication failed');
      console.error('   - Check if password is correct: Bella123');
      console.error('   - You may need to reset PostgreSQL password');
    } else if (error.message.includes('role') || error.message.includes('user')) {
      console.error('   - PostgreSQL user "postgres" does not exist');
      console.error('   - Check PostgreSQL installation');
    } else {
      console.error('   - Check PostgreSQL installation and configuration');
      console.error('   - Verify connection settings in .env file');
    }
    
    console.error('\n📚 See POSTGRESQL_SETUP.md for detailed installation instructions\n');
    process.exit(1);
  }
}

setupDatabase();

