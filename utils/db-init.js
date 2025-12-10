// Database Initialization - Auto-create tables if they don't exist
const { PrismaClient } = require("@prisma/client");
const { execSync } = require("child_process");
const prisma = new PrismaClient();

/**
 * Check if database tables exist by querying a system table
 */
async function checkTablesExist() {
  try {
    // Try to query the Profile table (first table in schema)
    // If it exists, tables are created
    await prisma.$queryRaw`SELECT 1 FROM "Profile" LIMIT 1`;
    return true;
  } catch (error) {
    // Table doesn't exist or database error
    if (error.code === '42P01' || error.message.includes('does not exist') || error.message.includes('relation') && error.message.includes('does not exist')) {
      return false;
    }
    // Other error - rethrow
    throw error;
  }
}

/**
 * Check if Prisma migrations have been applied
 */
async function checkMigrationsApplied() {
  try {
    // Check if _prisma_migrations table exists
    const result = await prisma.$queryRaw`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = '_prisma_migrations'
      );
    `;
    return result[0].exists;
  } catch (error) {
    // If we can't check, assume migrations not applied
    return false;
  }
}

/**
 * Run Prisma migrations to create tables
 */
async function runMigrations() {
  try {
    console.log('📦 Running database migrations...');
    
    // Use migrate deploy for production-safe migrations
    // This only applies pending migrations without creating new ones
    execSync('npx prisma migrate deploy', {
      stdio: 'inherit',
      env: process.env
    });
    
    console.log('✅ Migrations applied successfully!');
    return true;
  } catch (error) {
    // If migrate deploy fails, try migrate dev (for development)
    try {
      console.log('⚠️  migrate deploy failed, trying migrate dev...');
      execSync('npx prisma migrate dev --name auto_init', {
        stdio: 'inherit',
        env: process.env
      });
      console.log('✅ Migrations applied successfully!');
      return true;
    } catch (devError) {
      console.error('❌ Failed to run migrations:', devError.message);
      return false;
    }
  }
}

/**
 * Initialize database - check and create tables if needed
 */
async function initializeDatabase() {
  try {
    console.log('🔍 Checking database tables...');
    
    // First, check if we can connect
    await prisma.$connect();
    console.log('✅ Connected to database');
    
    // Check if migrations table exists
    const migrationsApplied = await checkMigrationsApplied();
    
    if (!migrationsApplied) {
      console.log('📋 No migrations found, running initial migration...');
      return await runMigrations();
    }
    
    // Check if tables exist
    const tablesExist = await checkTablesExist();
    
    if (!tablesExist) {
      console.log('📋 Tables not found, running migrations...');
      return await runMigrations();
    }
    
    console.log('✅ Database tables already exist');
    return true;
    
  } catch (error) {
    console.error('❌ Database initialization error:', error.message);
    
    if (error.code === 'ECONNREFUSED' || error.message.includes('connect')) {
      console.error('💡 Cannot connect to database. Please check:');
      console.error('   1. PostgreSQL service is running');
      console.error('   2. DATABASE_URL is correct in .env file');
      console.error('   3. Database "bellapro" exists');
    }
    
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * Initialize database (async function for use in app startup)
 * This is the main function to call - it's async but named "Sync" for backward compatibility
 */
async function initializeDatabaseSync() {
  return await initializeDatabase();
}

module.exports = {
  initializeDatabase,
  initializeDatabaseSync,
  checkTablesExist,
  checkMigrationsApplied,
  runMigrations
};

