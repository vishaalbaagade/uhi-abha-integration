/**
 * ABHA Verification Examples
 * 
 * These examples show how to:
 * 1. Verify ABHA Health ID
 * 2. Get ABHA Details
 * 3. Link ABHA to Patient
 */

const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000';

// Example 1: Verify ABHA Number
async function verifyABHA(abhaNumber) {
  try {
    console.log(`\n📋 Verifying ABHA: ${abhaNumber}`);

    const response = await axios.post(
      `${API_BASE_URL}/api/abha/verify`,
      {
        abhaNumber: abhaNumber,
      }
    );

    console.log('✅ ABHA Verification Result:');
    console.log(JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 2: Get ABHA Details
async function getABHADetails(abhaNumber) {
  try {
    console.log(`\n📋 Getting ABHA Details: ${abhaNumber}`);

    const response = await axios.get(
      `${API_BASE_URL}/api/abha/details/${abhaNumber}`
    );

    console.log('✅ ABHA Details:');
    console.log(JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 3: Link ABHA to Patient
async function linkABHAToPatient(abhaNumber, patientData) {
  try {
    console.log(`\n🔗 Linking ABHA to Patient: ${abhaNumber}`);

    const response = await axios.post(
      `${API_BASE_URL}/api/abha/link`,
      {
        abhaNumber: abhaNumber,
        patientData: patientData,
      }
    );

    console.log('✅ ABHA Linked Successfully:');
    console.log(JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example Usage
async function runExamples() {
  console.log('🏥 ABHA Verification Examples\n');

  // Replace with your actual ABHA number
  const testABHA = 'YOUR_ABHA_NUMBER';

  // Example patient data
  const patientData = {
    name: 'John Doe',
    dateOfBirth: '1990-01-01',
    mobile: '+91-9876543210',
    email: 'john@example.com',
  };

  // Run examples (uncomment to test)
  // await verifyABHA(testABHA);
  // await getABHADetails(testABHA);
  // await linkABHAToPatient(testABHA, patientData);

  console.log('\n💡 Note: Make sure the server is running before executing these examples.');
  console.log('   Run: npm run dev');
}

// Export functions for use in other modules
module.exports = {
  verifyABHA,
  getABHADetails,
  linkABHAToPatient,
};

// Run if called directly
if (require.main === module) {
  runExamples();
}
