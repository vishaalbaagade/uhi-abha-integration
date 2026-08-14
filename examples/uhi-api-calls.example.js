/**
 * UHI API Call Examples
 * 
 * These examples show how to:
 * 1. Discover Health Records (HIP)
 * 2. Request Health Records (HIU)
 * 3. Get Health Records
 * 4. Link Patient Records
 */

const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000';

// Example 1: Discover Health Records (HIP)
async function discoverHealthRecords(discoveryQuery) {
  try {
    console.log('\n🔍 Discovering Health Records...');

    const response = await axios.post(
      `${API_BASE_URL}/api/uhi/discover`,
      discoveryQuery
    );

    console.log('✅ Discovery Result:');
    console.log(JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 2: Request Health Records (HIU)
async function requestHealthRecords(requestData) {
  try {
    console.log('\n📋 Requesting Health Records...');

    const response = await axios.post(
      `${API_BASE_URL}/api/uhi/request`,
      requestData
    );

    console.log('✅ Request Result:');
    console.log(JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 3: Get Health Records
async function getHealthRecords(requestId) {
  try {
    console.log(`\n📥 Fetching Health Records: ${requestId}`);

    const response = await axios.get(
      `${API_BASE_URL}/api/uhi/health-records/${requestId}`
    );

    console.log('✅ Health Records:');
    console.log(JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 4: Link Patient Records (HIP)
async function linkPatientRecords(linkData) {
  try {
    console.log('\n🔗 Linking Patient Records...');

    const response = await axios.post(
      `${API_BASE_URL}/api/uhi/link`,
      linkData
    );

    console.log('✅ Link Result:');
    console.log(JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example Usage
async function runExamples() {
  console.log('🏥 UHI API Examples\n');

  // Example 1: Discovery Query
  const discoveryQuery = {
    abhaNumber: 'YOUR_ABHA_NUMBER',
    hipId: 'HIP_FACILITY_ID', // Healthcare facility ID
    purpose: 'CARE_MANAGEMENT',
  };

  // Example 2: Request Data
  const requestData = {
    abhaNumber: 'YOUR_ABHA_NUMBER',
    hipIds: ['HIP_FACILITY_ID'],
    recordTypes: ['DiagnosticReport', 'Prescription'],
    dateRange: {
      from: '2024-01-01',
      to: '2024-12-31',
    },
    purpose: 'CARE_MANAGEMENT',
    consentId: 'CONSENT_ID', // Optional: if using consent management
  };

  // Example 3: Link Data
  const linkData = {
    abhaNumber: 'YOUR_ABHA_NUMBER',
    hipFacilityId: 'HIP_FACILITY_ID',
    patientIdentifier: 'PATIENT_SYSTEM_ID',
    linkToken: 'LINK_TOKEN_FROM_DISCOVERY',
  };

  // Run examples (uncomment to test)
  // await discoverHealthRecords(discoveryQuery);
  // await requestHealthRecords(requestData);
  // await getHealthRecords('REQUEST_ID');
  // await linkPatientRecords(linkData);

  console.log('\n💡 Notes:');
  console.log('   - Make sure the server is running: npm run dev');
  console.log('   - Replace placeholder values with actual data');
  console.log('   - Refer to ABDM v3 documentation for exact field requirements');
}

// Export functions for use in other modules
module.exports = {
  discoverHealthRecords,
  requestHealthRecords,
  getHealthRecords,
  linkPatientRecords,
};

// Run if called directly
if (require.main === module) {
  runExamples();
}
