const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testLogin() {
  console.log('🧪 Testing Login Functionality\n');

  const testAccounts = [
    { email: 'admin@mycleancity.com', password: 'admin123', role: 'Admin' },
    { email: 'worker1@mycleancity.com', password: 'worker123', role: 'Worker' },
    { email: 'citizen1@example.com', password: 'citizen123', role: 'Citizen' }
  ];

  for (const account of testAccounts) {
    try {
      console.log(`Testing ${account.role}: ${account.email}`);
      
      const response = await axios.post(`${API_URL}/auth/login`, {
        email: account.email,
        password: account.password
      });

      if (response.data.token) {
        console.log(`✅ ${account.role} login successful`);
        console.log(`   Token: ${response.data.token.substring(0, 20)}...`);
        console.log(`   User: ${response.data.user.name}\n`);
      }
    } catch (error) {
      console.log(`❌ ${account.role} login failed`);
      if (error.response) {
        console.log(`   Status: ${error.response.status}`);
        console.log(`   Error: ${JSON.stringify(error.response.data)}\n`);
      } else {
        console.log(`   Error: ${error.message}\n`);
      }
    }
  }

  // Test invalid credentials
  console.log('Testing invalid credentials...');
  try {
    await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@mycleancity.com',
      password: 'wrongpassword'
    });
    console.log('❌ Should have failed with wrong password\n');
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.log('✅ Correctly rejected invalid password\n');
    } else {
      console.log(`❌ Unexpected error: ${error.message}\n`);
    }
  }
}

testLogin().catch(console.error);
