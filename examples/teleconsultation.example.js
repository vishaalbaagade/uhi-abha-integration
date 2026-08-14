/**
 * Teleconsultation Examples
 * 
 * These examples show how to:
 * 1. Schedule a teleconsultation
 * 2. Start a consultation session
 * 3. End consultation and upload records
 * 4. Send prescriptions via UHI
 */

const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000';

// Example 1: Schedule Teleconsultation
async function scheduleTeleconsultation(patientAbhaNumber, doctorId) {
  try {
    console.log(
      `\n📅 Scheduling Teleconsultation for Patient: ${patientAbhaNumber}`
    );

    const response = await axios.post(
      `${API_BASE_URL}/api/teleconsultation/schedule`,
      {
        patientAbhaNumber: patientAbhaNumber,
        doctorId: doctorId,
        appointmentDate: new Date(Date.now() + 24 * 60 * 60 * 1000)
          .toISOString()
          .split('T')[0], // Tomorrow
        appointmentTime: '10:00 AM',
        specialty: 'General Practice',
        reason: 'Regular Checkup',
        consultationType: 'VIDEO', // VIDEO, AUDIO, or CHAT
      }
    );

    console.log('✅ Consultation Scheduled:');
    console.log(JSON.stringify(response.data.data, null, 2));

    return response.data.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 2: Start Teleconsultation Session
async function startTeleconsultation(consultationId, userId, userRole) {
  try {
    console.log(`\n🎥 Starting Teleconsultation: ${consultationId}`);

    const response = await axios.post(
      `${API_BASE_URL}/api/teleconsultation/${consultationId}/start`,
      {
        userId: userId,
        userRole: userRole, // PATIENT or DOCTOR
      }
    );

    console.log('✅ Consultation Started:');
    console.log(JSON.stringify(response.data.data, null, 2));

    return response.data.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 3: End Teleconsultation and Add Notes
async function endTeleconsultation(consultationId, consultationSummary) {
  try {
    console.log(`\n🏁 Ending Teleconsultation: ${consultationId}`);

    const response = await axios.post(
      `${API_BASE_URL}/api/teleconsultation/${consultationId}/end`,
      {
        notes: consultationSummary.notes,
        prescription: consultationSummary.prescription,
        recommendations: consultationSummary.recommendations,
      }
    );

    console.log('✅ Consultation Ended:');
    console.log(JSON.stringify(response.data.data, null, 2));

    return response.data.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 4: Send Prescription
async function sendPrescription(consultationId, medicines) {
  try {
    console.log(`\n💊 Sending Prescription for Consultation: ${consultationId}`);

    const response = await axios.post(
      `${API_BASE_URL}/api/teleconsultation/${consultationId}/send-prescription`,
      {
        medicines: medicines,
        duration: '7 days',
        instructions: 'Take one tablet twice daily after meals',
      }
    );

    console.log('✅ Prescription Sent:');
    console.log(JSON.stringify(response.data.data, null, 2));

    return response.data.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 5: Create Health Record from Consultation
async function createHealthRecord(consultationId) {
  try {
    console.log(
      `\n📋 Creating Health Record from Consultation: ${consultationId}`
    );

    const response = await axios.post(
      `${API_BASE_URL}/api/teleconsultation/${consultationId}/create-health-record`,
      {
        recordType: 'ConsultationNote',
        diagnosis: 'Common Cold',
        treatment: 'Rest and hydration, antipyretics if needed',
        medication: [
          {
            name: 'Paracetamol',
            dosage: '500mg',
            frequency: 'Twice daily',
            duration: '3 days',
          },
        ],
      }
    );

    console.log('✅ Health Record Created:');
    console.log(JSON.stringify(response.data.data, null, 2));

    return response.data.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 6: Get Patient's Consultation History
async function getPatientConsultations(abhaNumber) {
  try {
    console.log(`\n📜 Getting Consultation History for: ${abhaNumber}`);

    const response = await axios.get(
      `${API_BASE_URL}/api/teleconsultation/patient/${abhaNumber}`
    );

    console.log('✅ Consultations Retrieved:');
    console.log(JSON.stringify(response.data.data, null, 2));

    return response.data.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 7: Upload Consultation Recording
async function uploadRecording(consultationId, recordingUrl) {
  try {
    console.log(
      `\n📹 Uploading Recording for Consultation: ${consultationId}`
    );

    const response = await axios.post(
      `${API_BASE_URL}/api/teleconsultation/${consultationId}/upload-recording`,
      {
        recordingUrl: recordingUrl,
        duration: 1800, // 30 minutes in seconds
        fileSize: 524288000, // 500 MB
      }
    );

    console.log('✅ Recording Uploaded:');
    console.log(JSON.stringify(response.data.data, null, 2));

    return response.data.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Complete Workflow Example
async function runCompleteWorkflow() {
  console.log('🏥 TELECONSULTATION WORKFLOW EXAMPLE\n');
  console.log('=' + '='.repeat(60));

  const patientAbhaNumber = 'YOUR_ABHA_NUMBER';
  const doctorId = 'DOC_12345';
  const patientId = 'PAT_12345';

  // Step 1: Schedule Consultation
  const scheduledConsultation = await scheduleTeleconsultation(
    patientAbhaNumber,
    doctorId
  );
  if (!scheduledConsultation) return;

  const consultationId = scheduledConsultation.consultationId;

  // Step 2: Start Consultation
  const startedSession = await startTeleconsultation(
    consultationId,
    patientId,
    'PATIENT'
  );
  if (!startedSession) return;

  // Simulate consultation happening...
  console.log('\n⏳ Simulating consultation in progress...');
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Step 3: Create Health Record
  const healthRecord = await createHealthRecord(consultationId);

  // Step 4: Send Prescription
  const medicines = [
    {
      name: 'Aspirin',
      dosage: '500mg',
      frequency: 'Twice daily',
      duration: '7 days',
    },
    {
      name: 'Vitamin C',
      dosage: '1000mg',
      frequency: 'Once daily',
      duration: '14 days',
    },
  ];
  const prescription = await sendPrescription(consultationId, medicines);

  // Step 5: Upload Recording
  const recordingUrl = 'https://storage.example.com/consultation_123.mp4';
  await uploadRecording(consultationId, recordingUrl);

  // Step 6: End Consultation
  const consultationSummary = {
    notes: 'Patient presented with common cold symptoms. Prescribed rest and medication.',
    prescription: prescription,
    recommendations: [
      'Rest for 2-3 days',
      'Stay hydrated',
      'Avoid strenuous activities',
    ],
  };
  await endTeleconsultation(consultationId, consultationSummary);

  // Step 7: Get Consultation History
  await getPatientConsultations(patientAbhaNumber);

  console.log('\n' + '='.repeat(60));
  console.log('✅ WORKFLOW COMPLETED SUCCESSFULLY!');
}

// Export functions
module.exports = {
  scheduleTeleconsultation,
  startTeleconsultation,
  endTeleconsultation,
  sendPrescription,
  createHealthRecord,
  getPatientConsultations,
  uploadRecording,
  runCompleteWorkflow,
};

// Run if called directly
if (require.main === module) {
  runCompleteWorkflow();
}
