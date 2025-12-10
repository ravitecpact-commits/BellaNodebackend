// Print Login API Output Examples
// This script shows what the login API output looks like

console.log('='.repeat(70));
console.log('📤 LOGIN API OUTPUT EXAMPLES');
console.log('='.repeat(70));
console.log('');

console.log('🔐 Endpoint: POST /newbackend/api/auth/login');
console.log('📋 Database: bellapro, Table: Profile, Column: email');
console.log('');

console.log('─'.repeat(70));
console.log('✅ SUCCESS RESPONSE (Email EXISTS in Profile Table)');
console.log('─'.repeat(70));
console.log('');

console.log('Request:');
console.log('  POST http://localhost:9020/newbackend/api/auth/login');
console.log('  Body: { "email": "user@example.com" }');
console.log('');

console.log('Response (200 OK):');
const successResponse = {
  success: true,
  emailExists: true,
  message: "Login successful",
  user: {
    id: 1,
    name: "John Doe",
    email: "user@example.com",
    gender: "male",
    dob: "1995-05-15",
    isPremium: false,
    tourguide: false,
    sessionId: "550e8400-e29b-41d4-a716-446655440000",
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z"
  },
  token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  sessionId: "550e8400-e29b-41d4-a716-446655440000",
  redirectUrl: "/home",
  shouldRedirect: true
};
console.log(JSON.stringify(successResponse, null, 2));
console.log('');

console.log('Console Log Output:');
console.log('  Login attempt for email: user@example.com');
console.log('  Verifying email against Profile table in bellapro database...');
console.log('  Profile lookup result from Profile table: {');
console.log('    success: true,');
console.log('    hasUser: true,');
console.log('    userId: 1,');
console.log('    email: \'user@example.com\',');
console.log('    database: \'bellapro\',');
console.log('    table: \'Profile\'');
console.log('  }');
console.log('  Email verification successful - Email exists in Profile table');
console.log('  Database: bellapro, Table: Profile, Column: email');
console.log('  Login successful for user: 1 user@example.com');
console.log('');

console.log('─'.repeat(70));
console.log('❌ ERROR RESPONSE (Email NOT EXISTS in Profile Table)');
console.log('─'.repeat(70));
console.log('');

console.log('Request:');
console.log('  POST http://localhost:9020/newbackend/api/auth/login');
console.log('  Body: { "email": "nonexistent@example.com" }');
console.log('');

console.log('Response (404 Not Found):');
const errorResponse = {
  success: false,
  emailExists: false,
  message: "User not found. Please sign up to create an account.",
  error: "USER_NOT_FOUND",
  shouldShowToast: true
};
console.log(JSON.stringify(errorResponse, null, 2));
console.log('');

console.log('Console Log Output:');
console.log('  Login attempt for email: nonexistent@example.com');
console.log('  Verifying email against Profile table in bellapro database...');
console.log('  Profile lookup result from Profile table: {');
console.log('    success: false,');
console.log('    hasUser: false,');
console.log('    userId: undefined,');
console.log('    email: undefined,');
console.log('    database: \'bellapro\',');
console.log('    table: \'Profile\'');
console.log('  }');
console.log('  Email verification failed - Email not found in Profile table: nonexistent@example.com');
console.log('  Database: bellapro, Table: Profile, Column: email');
console.log('');

console.log('─'.repeat(70));
console.log('⚠️  VALIDATION ERROR (Email Missing)');
console.log('─'.repeat(70));
console.log('');

console.log('Request:');
console.log('  POST http://localhost:9020/newbackend/api/auth/login');
console.log('  Body: {}');
console.log('');

console.log('Response (400 Bad Request):');
const validationError = {
  success: false,
  message: "Email is required",
  error: "EMAIL_REQUIRED",
  shouldShowToast: true
};
console.log(JSON.stringify(validationError, null, 2));
console.log('');

console.log('='.repeat(70));
console.log('📊 KEY FIELDS:');
console.log('='.repeat(70));
console.log('');
console.log('  emailExists: true  → Email found in Profile table');
console.log('  emailExists: false → Email NOT found in Profile table');
console.log('  success: true      → Login successful');
console.log('  success: false     → Login failed');
console.log('');

console.log('='.repeat(70));
console.log('💡 To test with real server:');
console.log('='.repeat(70));
console.log('');
console.log('  1. Start server: npm start');
console.log('  2. Run: node test-login-api.js <email>');
console.log('  3. Or use Postman/curl to test the endpoint');
console.log('');

