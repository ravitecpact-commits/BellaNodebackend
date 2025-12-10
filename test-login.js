// Test Login Endpoint
const axios = require('axios');
require('dotenv').config({ path: '.env' });

const BASE_URL = process.env.OWN_URL?.replace('/newbackend/api', '') || 'http://localhost:9020/newbackend/api';

async function testLogin() {
  console.log('🧪 Testing Login Endpoint\n');
  console.log('Base URL:', BASE_URL);
  console.log('');

  // Test 1: Login with email
  const testEmail = process.argv[2] || 'test@example.com';
  
  console.log(`Test: Login with email "${testEmail}"\n`);
  
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email: testEmail
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Login Successful!\n');
    console.log('Status:', response.status);
    console.log('Response:');
    console.log(JSON.stringify(response.data, null, 2));
    console.log('');
    console.log('Token:', response.data.token ? 'Generated ✅' : 'Missing ❌');
    console.log('SessionId:', response.data.sessionId ? 'Generated ✅' : 'Missing ❌');
    console.log('RedirectUrl:', response.data.redirectUrl || 'Not provided');
    
  } catch (error) {
    if (error.response) {
      console.log('❌ Login Failed\n');
      console.log('Status:', error.response.status);
      console.log('Error Response:');
      console.log(JSON.stringify(error.response.data, null, 2));
      
      if (error.response.data.message === 'User not found. Please register first.') {
        console.log('\n💡 User does not exist. Please register first:');
        console.log(`   POST ${BASE_URL}/auth/create-profile`);
        console.log('   Body: { "email": "' + testEmail + '", "name": "Test User", "dob": "1995-05-15", "gender": "male" }');
      }
    } else {
      console.log('❌ Connection Error:', error.message);
      console.log('\n💡 Make sure the server is running:');
      console.log('   npm start');
    }
  }
}

testLogin();

