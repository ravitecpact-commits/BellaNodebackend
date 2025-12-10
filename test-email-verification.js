// Test Email Verification in Profile Table
require('dotenv').config();
const { profile } = require('./model/profile');

async function testEmailVerification() {
  console.log('🧪 Testing Email Verification in Profile Table\n');
  
  // Test email (replace with an actual email from your database)
  const testEmail = process.argv[2] || 'test@example.com';
  
  console.log('📋 Test Configuration:');
  console.log(`   Database: bellapro`);
  console.log(`   Table: Profile`);
  console.log(`   Column: email`);
  console.log(`   Test Email: ${testEmail}\n`);
  
  console.log('🔍 Querying Profile table...\n');
  
  try {
    const result = await profile.getByEmail(testEmail);
    
    console.log('\n📊 Result:');
    console.log(`   Success: ${result.success}`);
    
    if (result.success && result.user) {
      console.log(`   ✅ User found in Profile table!`);
      console.log(`   User ID: ${result.user.id}`);
      console.log(`   Email: ${result.user.email}`);
      console.log(`   Name: ${result.user.name}`);
      console.log(`\n✅ Email verification working correctly!`);
      console.log(`   Email "${testEmail}" exists in Profile table's email column`);
    } else {
      console.log(`   ❌ User not found in Profile table`);
      console.log(`   Message: ${result.message}`);
      console.log(`\n⚠️  Email "${testEmail}" does not exist in Profile table's email column`);
      console.log(`   This is expected if the email is not registered.`);
    }
    
  } catch (error) {
    console.error('\n❌ Error during email verification:');
    console.error(`   ${error.message}`);
    console.error(`\n💡 Check:`);
    console.error(`   1. Database connection (DATABASE_URL in .env)`);
    console.error(`   2. Profile table exists in bellapro database`);
    console.error(`   3. Database service is running`);
  }
  
  process.exit(0);
}

testEmailVerification();

