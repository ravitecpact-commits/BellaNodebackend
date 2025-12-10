// Fix PostgreSQL Connection and Create Database
const { Client } = require('pg');

const configs = [
  {
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: 'Bella123',
    database: 'postgres'
  },
  {
    host: '127.0.0.1',
    port: 5432,
    user: 'postgres',
    password: 'Bella123',
    database: 'postgres'
  }
];

const DB_NAME = 'bellapro';

async function fixAndCreateDatabase() {
  console.log('🔧 Fixing PostgreSQL Connection and Creating Database...\n');

  for (let i = 0; i < configs.length; i++) {
    const config = configs[i];
    console.log(`Attempt ${i + 1}: Trying to connect to ${config.host}:${config.port}...`);
    
    const client = new Client(config);
    
    try {
      await client.connect();
      console.log(`✅ Connected to PostgreSQL at ${config.host}:${config.port}!\n`);
      
      // Check if database exists
      const dbCheck = await client.query(
        "SELECT 1 FROM pg_database WHERE datname = $1",
        [DB_NAME]
      );

      if (dbCheck.rows.length > 0) {
        console.log(`✅ Database "${DB_NAME}" already exists!\n`);
      } else {
        console.log(`📦 Creating database "${DB_NAME}"...`);
        await client.query(`CREATE DATABASE "${DB_NAME}"`);
        console.log(`✅ Database "${DB_NAME}" created successfully!\n`);
      }

      // Set password
      try {
        await client.query(`ALTER USER postgres WITH PASSWORD 'Bella123'`);
        console.log('✅ Password configured\n');
      } catch (err) {
        console.log('ℹ️  Password may already be set\n');
      }

      await client.end();

      // Test connection to new database
      console.log(`🔍 Testing connection to "${DB_NAME}" database...`);
      const testClient = new Client({
        ...config,
        database: DB_NAME
      });

      await testClient.connect();
      const result = await testClient.query('SELECT version()');
      const version = result.rows[0].version.split(' ')[0] + ' ' + result.rows[0].version.split(' ')[1];
      console.log(`✅ Successfully connected to "${DB_NAME}" database!`);
      console.log(`   PostgreSQL Version: ${version}\n`);
      
      await testClient.end();

      console.log('🎉 Database setup complete!\n');
      console.log('📝 Next steps:');
      console.log('   1. Run: npm run prisma:generate');
      console.log('   2. Run: npm run prisma:migrate');
      console.log('   3. Run: npm start\n');
      
      return true;

    } catch (error) {
      console.log(`❌ Connection failed: ${error.message}\n`);
      await client.end().catch(() => {});
      
      if (i === configs.length - 1) {
        console.error('💡 Troubleshooting:\n');
        console.error('   1. PostgreSQL service might not be accepting connections');
        console.error('   2. Check PostgreSQL configuration files:');
        console.error('      - postgresql.conf: listen_addresses = \'localhost\' or \'*\'');
        console.error('      - pg_hba.conf: host all all 127.0.0.1/32 md5');
        console.error('   3. Restart PostgreSQL service');
        console.error('   4. Check if firewall is blocking port 5432\n');
        console.error('📖 See: INSTALL_POSTGRESQL_WINDOWS.md for help\n');
        return false;
      }
    }
  }
}

fixAndCreateDatabase().then(success => {
  process.exit(success ? 0 : 1);
});

