// Create bellapro database - Multiple connection attempts
const { Client } = require('pg');
const { execSync } = require('child_process');

const configs = [
  { host: 'localhost', port: 5433, user: 'postgres', password: 'Bella123', database: 'postgres' },
  { host: '127.0.0.1', port: 5433, user: 'postgres', password: 'Bella123', database: 'postgres' },
  { host: 'localhost', port: 5433, user: 'postgres', password: 'Bella123', database: 'postgres', connectionTimeoutMillis: 5000 }
];

const DB_NAME = 'bellapro';

async function createDatabase() {
  console.log('Creating bellapro database...\n');

  // Try Node.js connection first
  for (let i = 0; i < configs.length; i++) {
    const config = configs[i];
    console.log(`Attempt ${i + 1}: Trying Node.js connection to ${config.host}:${config.port}...`);
    
    const client = new Client(config);
    
    try {
      await client.connect();
      console.log(`✅ Connected to PostgreSQL!\n`);
      
      // Check if database exists
      const dbCheck = await client.query(
        "SELECT 1 FROM pg_database WHERE datname = $1",
        [DB_NAME]
      );

      if (dbCheck.rows.length > 0) {
        console.log(`✅ Database "${DB_NAME}" already exists!\n`);
        
        // Test connection to the database
        const testClient = new Client({ ...config, database: DB_NAME });
        await testClient.connect();
        const result = await testClient.query('SELECT version()');
        console.log(`✅ Successfully connected to "${DB_NAME}" database!`);
        console.log(`   PostgreSQL Version: ${result.rows[0].version.split(' ')[0]} ${result.rows[0].version.split(' ')[1]}\n`);
        await testClient.end();
        await client.end();
        return true;
      } else {
        console.log(`📦 Creating database "${DB_NAME}"...`);
        await client.query(`CREATE DATABASE "${DB_NAME}"`);
        console.log(`✅ Database "${DB_NAME}" created successfully!\n`);
        
        await client.end();

        // Test connection to new database
        console.log(`🔍 Testing connection to "${DB_NAME}" database...`);
        const testClient = new Client({ ...config, database: DB_NAME });
        await testClient.connect();
        const result = await testClient.query('SELECT version()');
        const version = result.rows[0].version.split(' ')[0] + ' ' + result.rows[0].version.split(' ')[1];
        console.log(`✅ Successfully connected to "${DB_NAME}" database!`);
        console.log(`   PostgreSQL Version: ${version}\n`);
        await testClient.end();
        
        return true;
      }

    } catch (error) {
      console.log(`❌ Connection failed: ${error.message}\n`);
      await client.end().catch(() => {});
      
      if (i === configs.length - 1) {
        // Try using psql command line as fallback
        console.log('Trying psql command line...\n');
        return tryPsqlCommand();
      }
    }
  }
}

function tryPsqlCommand() {
  const psqlPaths = [
    'C:\\Program Files\\PostgreSQL\\16\\bin\\psql.exe',
    'C:\\Program Files\\PostgreSQL\\15\\bin\\psql.exe',
    'C:\\Program Files\\PostgreSQL\\14\\bin\\psql.exe'
  ];

  for (const psqlPath of psqlPaths) {
    try {
      const fs = require('fs');
      if (!fs.existsSync(psqlPath)) continue;

      console.log(`Trying: ${psqlPath}\n`);
      
      // Set password environment variable
      process.env.PGPASSWORD = 'Bella123';

      // Check if database exists
      const checkCmd = `"${psqlPath}" -U postgres -h localhost -p 5433 -d postgres -t -c "SELECT 1 FROM pg_database WHERE datname = 'bellapro';"`;
      const checkResult = execSync(checkCmd, { encoding: 'utf8', stdio: 'pipe' });

      if (checkResult.trim() === '1') {
        console.log(`✅ Database "${DB_NAME}" already exists!\n`);
        
        // Test connection
        const testCmd = `"${psqlPath}" -U postgres -h localhost -p 5433 -d bellapro -c "SELECT version();"`;
        const testResult = execSync(testCmd, { encoding: 'utf8', stdio: 'pipe' });
        console.log(`✅ Successfully connected to "${DB_NAME}" database!\n`);
        return true;
      } else {
        // Create database
        console.log(`📦 Creating database "${DB_NAME}"...`);
        const createCmd = `"${psqlPath}" -U postgres -h localhost -p 5433 -d postgres -c "CREATE DATABASE bellapro;"`;
        execSync(createCmd, { encoding: 'utf8', stdio: 'pipe' });
        console.log(`✅ Database "${DB_NAME}" created successfully!\n`);
        
        // Test connection
        const testCmd = `"${psqlPath}" -U postgres -h localhost -p 5433 -d bellapro -c "SELECT version();"`;
        execSync(testCmd, { encoding: 'utf8', stdio: 'pipe' });
        console.log(`✅ Successfully connected to "${DB_NAME}" database!\n`);
        return true;
      }
    } catch (error) {
      console.log(`❌ psql command failed: ${error.message}\n`);
      continue;
    }
  }

  console.error('❌ All connection methods failed!\n');
  console.error('💡 PostgreSQL service needs to be restarted:\n');
  console.error('   1. Press Win + R, type: services.msc');
  console.error('   2. Find "postgresql-x64-16"');
  console.error('   3. Right-click → Restart');
  console.error('   4. Run this script again: node create-bellapro-db.js\n');
  return false;
}

createDatabase().then(success => {
  if (success) {
    console.log('🎉 Database setup complete!\n');
    console.log('📝 Next steps:');
    console.log('   1. Run: npm run prisma:migrate');
    console.log('   2. Run: npm start\n');
    process.exit(0);
  } else {
    process.exit(1);
  }
}).catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});

