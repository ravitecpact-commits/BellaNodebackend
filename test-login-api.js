// Test Login API and Print Output
const axios = require('axios');
require('dotenv').config();

const API_BASE_URL = process.env.OWN_URL || 'http://localhost:9020/newbackend/api';
const LOGIN_ENDPOINT = `${API_BASE_URL}/auth/login`;

// Get email from command line argument or use default
const testEmail = process.argv[2] || 'test@example.com';

console.log('='.repeat(60));
console.log('🔐 LOGIN API TEST - Email Verification');
console.log('='.repeat(60));
console.log('');
console.log('📋 Configuration:');
console.log(`   API URL: ${LOGIN_ENDPOINT}`);
console.log(`   Test Email: ${testEmail}`);
console.log(`   Database: bellapro`);
console.log(`   Table: Profile`);
console.log(`   Column: email`);
console.log('');

async function testLoginAPI() {
  try {
    console.log('📤 Request:');
    console.log(`   Method: POST`);
    console.log(`   Endpoint: ${LOGIN_ENDPOINT}`);
    console.log(`   Body: { "email": "${testEmail}" }`);
    console.log('');
    console.log('⏳ Sending request...');
    console.log('');

    const startTime = Date.now();
    
    const response = await axios.post(LOGIN_ENDPOINT, {
      email: testEmail
    }, {
      headers: {
        'Content-Type': 'application/json'
      },
      validateStatus: function (status) {
        return status < 500; // Don't throw for 4xx errors
      }
    });

    const endTime = Date.now();
    const duration = endTime - startTime;

    console.log('📥 Response:');
    console.log(`   Status: ${response.status} ${response.statusText}`);
    console.log(`   Response Time: ${duration}ms`);
    console.log('');
    console.log('📊 Response Body:');
    console.log(JSON.stringify(response.data, null, 2));
    console.log('');

    // Analyze response
    console.log('🔍 Analysis:');
    if (response.data.emailExists !== undefined) {
      console.log(`   Email Exists: ${response.data.emailExists ? '✅ TRUE' : '❌ FALSE'}`);
    }
    if (response.data.success !== undefined) {
      console.log(`   Success: ${response.data.success ? '✅ TRUE' : '❌ FALSE'}`);
    }
    if (response.data.message) {
      console.log(`   Message: ${response.data.message}`);
    }
    if (response.data.user) {
      console.log(`   User Found: ✅`);
      console.log(`      - ID: ${response.data.user.id}`);
      console.log(`      - Name: ${response.data.user.name}`);
      console.log(`      - Email: ${response.data.user.email}`);
    } else {
      console.log(`   User Found: ❌`);
    }
    if (response.data.token) {
      console.log(`   Token: ✅ Generated (${response.data.token.substring(0, 20)}...)`);
    }
    if (response.data.redirectUrl) {
      console.log(`   Redirect URL: ${response.data.redirectUrl}`);
    }
    if (response.data.shouldShowToast) {
      console.log(`   Show Toast: ✅ (Frontend should display error message)`);
    }

    console.log('');
    console.log('='.repeat(60));
    
    if (response.data.emailExists === true) {
      console.log('✅ RESULT: Email EXISTS in Profile table - Login Successful');
    } else if (response.data.emailExists === false) {
      console.log('❌ RESULT: Email DOES NOT EXIST in Profile table - User Not Found');
    } else {
      console.log('⚠️  RESULT: Response received (emailExists field not present)');
    }
    console.log('='.repeat(60));

  } catch (error) {
    console.error('');
    console.error('❌ Error occurred:');
    if (error.response) {
      // Server responded with error
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Response:`, JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      // Request made but no response
      console.error('   No response received from server');
      console.error('   Check if server is running:', API_BASE_URL);
    } else {
      // Error setting up request
      console.error(`   Error: ${error.message}`);
    }
    console.error('');
    process.exit(1);
  }
}

// Run the test
testLoginAPI();

