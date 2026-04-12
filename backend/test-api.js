/**
 * Quick API Test Script
 * Run this to verify the backend endpoints are working correctly
 * 
 * Usage: node test-api.js
 */

const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

// Test credentials (update these with your actual test accounts)
const TEST_CREDENTIALS = {
  admin: {
    email: 'admin@test.com',
    password: 'admin123'
  },
  citizen: {
    email: 'citizen@test.com',
    password: 'citizen123'
  }
};

let adminToken = '';
let citizenToken = '';

async function testHealthCheck() {
  console.log('\n🔍 Testing Health Check...');
  try {
    const response = await axios.get(`${API_BASE_URL}/health`);
    console.log('✅ Health check passed:', response.data);
    return true;
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    return false;
  }
}

async function loginAsAdmin() {
  console.log('\n🔐 Logging in as Admin...');
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, TEST_CREDENTIALS.admin);
    adminToken = response.data.token;
    console.log('✅ Admin login successful');
    console.log('   User:', response.data.user.name, '- Role:', response.data.user.role);
    return true;
  } catch (error) {
    console.error('❌ Admin login failed:', error.response?.data || error.message);
    return false;
  }
}

async function loginAsCitizen() {
  console.log('\n🔐 Logging in as Citizen...');
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, TEST_CREDENTIALS.citizen);
    citizenToken = response.data.token;
    console.log('✅ Citizen login successful');
    console.log('   User:', response.data.user.name, '- Role:', response.data.user.role);
    return true;
  } catch (error) {
    console.error('❌ Citizen login failed:', error.response?.data || error.message);
    return false;
  }
}

async function testAdminAnalytics() {
  console.log('\n📊 Testing Admin Analytics Endpoint...');
  try {
    const response = await axios.get(`${API_BASE_URL}/admin/analytics`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    
    console.log('✅ Analytics fetched successfully');
    console.log('   Total Complaints:', response.data.overview.totalComplaints);
    console.log('   Pending:', response.data.overview.pendingComplaints);
    console.log('   In Progress:', response.data.overview.inProgressComplaints);
    console.log('   Resolved:', response.data.overview.resolvedComplaints);
    console.log('   Recent Complaints:', response.data.recentComplaints.length);
    return true;
  } catch (error) {
    console.error('❌ Analytics fetch failed:', error.response?.data || error.message);
    return false;
  }
}

async function testGetAllComplaints() {
  console.log('\n📋 Testing Get All Complaints (Admin View)...');
  try {
    const response = await axios.get(`${API_BASE_URL}/complaints`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      params: { limit: 10, sortBy: 'createdAt', sortOrder: 'desc' }
    });
    
    console.log('✅ Complaints fetched successfully');
    console.log('   Total Count:', response.data.pagination.totalCount);
    console.log('   Complaints in response:', response.data.complaints.length);
    
    if (response.data.complaints.length > 0) {
      const complaint = response.data.complaints[0];
      console.log('\n   Sample Complaint:');
      console.log('   - ID:', complaint.id);
      console.log('   - Title:', complaint.title);
      console.log('   - Status:', complaint.status);
      console.log('   - Citizen:', complaint.citizen?.name);
      console.log('   - Created:', new Date(complaint.createdAt).toLocaleString());
    }
    
    return true;
  } catch (error) {
    console.error('❌ Get complaints failed:', error.response?.data || error.message);
    return false;
  }
}

async function testGetWorkers() {
  console.log('\n👷 Testing Get Workers Endpoint...');
  try {
    const response = await axios.get(`${API_BASE_URL}/admin/workers`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    
    console.log('✅ Workers fetched successfully');
    console.log('   Total Workers:', response.data.workers.length);
    
    if (response.data.workers.length > 0) {
      console.log('\n   Sample Worker:');
      const worker = response.data.workers[0];
      console.log('   - Name:', worker.name);
      console.log('   - Email:', worker.email);
      console.log('   - Completed Tasks:', worker.completedTasks);
    }
    
    return true;
  } catch (error) {
    console.error('❌ Get workers failed:', error.response?.data || error.message);
    return false;
  }
}

async function testCitizenComplaints() {
  console.log('\n📱 Testing Citizen Complaints View...');
  try {
    const response = await axios.get(`${API_BASE_URL}/complaints`, {
      headers: { Authorization: `Bearer ${citizenToken}` }
    });
    
    console.log('✅ Citizen complaints fetched successfully');
    console.log('   Citizen\'s Complaints:', response.data.complaints.length);
    
    return true;
  } catch (error) {
    console.error('❌ Citizen complaints fetch failed:', error.response?.data || error.message);
    return false;
  }
}

async function runAllTests() {
  console.log('='.repeat(60));
  console.log('🚀 MyCleanCity Backend API Test Suite');
  console.log('='.repeat(60));
  
  const results = {
    passed: 0,
    failed: 0
  };
  
  // Test 1: Health Check
  if (await testHealthCheck()) results.passed++; else results.failed++;
  
  // Test 2: Admin Login
  if (await loginAsAdmin()) results.passed++; else results.failed++;
  
  // Test 3: Citizen Login
  if (await loginAsCitizen()) results.passed++; else results.failed++;
  
  // Only continue if logins succeeded
  if (adminToken) {
    // Test 4: Admin Analytics
    if (await testAdminAnalytics()) results.passed++; else results.failed++;
    
    // Test 5: Get All Complaints
    if (await testGetAllComplaints()) results.passed++; else results.failed++;
    
    // Test 6: Get Workers
    if (await testGetWorkers()) results.passed++; else results.failed++;
  }
  
  if (citizenToken) {
    // Test 7: Citizen Complaints
    if (await testCitizenComplaints()) results.passed++; else results.failed++;
  }
  
  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 Test Summary');
  console.log('='.repeat(60));
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log('='.repeat(60));
  
  if (results.failed === 0) {
    console.log('\n🎉 All tests passed! Backend is working correctly.');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the errors above.');
  }
}

// Run the tests
runAllTests().catch(error => {
  console.error('\n💥 Test suite crashed:', error.message);
  process.exit(1);
});
