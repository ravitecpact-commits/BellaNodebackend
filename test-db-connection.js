// Test PostgreSQL Database Connection
const { Client } = require('pg');
require('dotenv').config({ path: '.env' });

const DATABASE_URL = process.env.DATABASE_URL || "postgresql://postgres:Bella123@localhost:5433/bellapro?schema=public";

console.log('🔍 Testing PostgreSQL Connection...\n');

async function testConnection() {
  const url = new URL(DATABASE_URL.replace('postgresql://', 'http://'));
  const config = {
    host: url.hostname,
    port: parseInt(url.port) || 5433,
    user: url.username,
    password: url.password,
    database: url.pathname.split('/')[1] || 'postgres',
  };

  console.log('📋 Connection Details:');
  console.log(`   Host: ${config.host}`);
  console.log(`   Port: ${config.port}`);
  console.log(`   User: ${config.user}`);
  console.log(`   Database: ${config.database}\n`);

  const serverClient = new Client({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: 'postgres'
  });

  try {
    await serverClient.connect();
    console.log('✅ Connected to PostgreSQL server!\n');

    const dbCheck = await serverClient.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      ['bellapro']
    );

    if (dbCheck.rows.length > 0) {
      console.log('✅ Database "bellapro" exists!\n');
    } else {
      console.log('❌ Database "bellapro" does NOT exist!\n');
      console.log('💡 Creating database...');
      await serverClient.query('CREATE DATABASE bellapro');
      console.log('✅ Database "bellapro" created!\n');
    }

    await serverClient.end();

    const dbClient = new Client({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: 'bellapro'
    });

    await dbClient.connect();
    console.log('✅ Connected to "bellapro" database!\n');

    const versionResult = await dbClient.query('SELECT version()');
    console.log('📊 PostgreSQL Version:');
    console.log(`   ${versionResult.rows[0].version.split(' ')[0]} ${versionResult.rows[0].version.split(' ')[1]}\n`);

    await dbClient.end();

    console.log('🎉 Connection successful!\n');
    return true;

  } catch (error) {
    console.error('❌ Connection failed!\n');
    console.error(`Error: ${error.message}\n`);

    if (error.code === 'ECONNREFUSED') {
      console.error('💡 PostgreSQL is not running or not installed\n');
    } else if (error.code === '28P01') {
      console.error('💡 Password authentication failed\n');
    } else if (error.code === '3D000') {
      console.error('💡 Database does not exist\n');
    }

    return false;
  }
}

testConnection().then(success => process.exit(success ? 0 : 1));

