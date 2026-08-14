const logger = require('../logger');
const uhiService = require('./uhi.service');
const { v4: uuidv4 } = require('uuid');

// In-memory storage (replace with database in production)
const consultations = {};
const consultationSessions = {};

class TeleconsultationService {
  /**
   * Schedule a teleconsultation
   * @param {object} consultationData - Consultation details
   * @returns {Promise<object>} Scheduled consultation
   */
  async scheduleConsultation(consultationData) {
    try {
      logger.info(
        `Scheduling teleconsultation: ${consultationData.consultationId}`
      );

      // Store consultation data
      consultations[consultationData.consultationId] = {
        ...consultationData,
        status: 'SCHEDULED',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      logger.info(
        `✅ Teleconsultation scheduled: ${consultationData.consultationId}`
      );

      return consultations[consultationData.consultationId];
    } catch (error) {
      logger.error('Failed to schedule consultation:', error.message);
      throw new Error('Failed to schedule consultation');
    }
  }

  /**
   * Get consultation details
   * @param {string} consultationId - Consultation ID
   * @returns {Promise<object>} Consultation details
   */
  async getConsultationDetails(consultationId) {
    try {
      logger.info(`Fetching consultation details: ${consultationId}`);

      const consultation = consultations[consultationId];

      if (!consultation) {
        throw new Error('Consultation not found');
      }

      return consultation;
    } catch (error) {
      logger.error('Failed to get consultation details:', error.message);
      throw error;
    }
  }

  /**
   * Start teleconsultation session
   * @param {string} consultationId - Consultation ID
   * @param {string} userId - User ID (doctor or patient)
   * @param {string} userRole - DOCTOR or PATIENT
   * @returns {Promise<object>} Session details
   */
  async startConsultation(consultationId, userId, userRole) {
    try {
      logger.info(`Starting consultation: ${consultationId} by ${userRole}`);

      const consultation = consultations[consultationId];
      if (!consultation) {
        throw new Error('Consultation not found');
      }

      // Generate meeting token/URL (integrate with WebRTC/Jitsi/Agora)
      const sessionData = {
        sessionId: uuidv4(),
        consultationId,
        userId,
        userRole,
        meetingToken: this.generateMeetingToken(),
        meetingUrl: this.generateMeetingUrl(consultationId),
        startedAt: new Date(),
        participants: [],
      };

      consultationSessions[consultationId] = sessionData;

      // Update consultation status
      consultations[consultationId].status = 'IN_PROGRESS';
      consultations[consultationId].sessionId = sessionData.sessionId;
      consultations[consultationId].startedAt = new Date();

      logger.info(
        `✅ Consultation started: ${consultationId} (Session: ${sessionData.sessionId})`
      );

      return sessionData;
    } catch (error) {
      logger.error('Failed to start consultation:', error.message);
      throw error;
    }
  }

  /**
   * End teleconsultation session
   * @param {string} consultationId - Consultation ID
   * @param {object} summaryData - Consultation summary (notes, prescription, etc.)
   * @returns {Promise<object>} Updated consultation
   */
  async endConsultation(consultationId, summaryData) {
    try {
      logger.info(`Ending consultation: ${consultationId}`);

      const consultation = consultations[consultationId];
      if (!consultation) {
        throw new Error('Consultation not found');
      }

      // Update consultation with summary
      consultations[consultationId] = {
        ...consultations[consultationId],
        status: 'COMPLETED',
        endedAt: new Date(),
        summary: {
          notes: summaryData.notes || '',
          prescription: summaryData.prescription || [],
          recommendations: summaryData.recommendations || [],
        },
        duration: new Date() - new Date(consultation.startedAt),
      };

      // Clean up session
      if (consultationSessions[consultationId]) {
        delete consultationSessions[consultationId];
      }

      logger.info(`✅ Consultation ended: ${consultationId}`);

      return consultations[consultationId];
    } catch (error) {
      logger.error('Failed to end consultation:', error.message);
      throw error;
    }
  }

  /**
   * Get all consultations for a patient
   * @param {string} abhaNumber - Patient's ABHA number
   * @returns {Promise<array>} Array of consultations
   */
  async getPatientConsultations(abhaNumber) {
    try {
      logger.info(`Fetching consultations for patient: ${abhaNumber}`);

      const patientConsultations = Object.values(consultations).filter(
        (c) => c.patientAbhaNumber === abhaNumber
      );

      return patientConsultations;
    } catch (error) {
      logger.error('Failed to get patient consultations:', error.message);
      throw error;
    }
  }

  /**
   * Get all consultations for a doctor
   * @param {string} doctorId - Doctor ID
   * @returns {Promise<array>} Array of consultations
   */
  async getDoctorConsultations(doctorId) {
    try {
      logger.info(`Fetching consultations for doctor: ${doctorId}`);

      const doctorConsultations = Object.values(consultations).filter(
        (c) => c.doctorId === doctorId
      );

      return doctorConsultations;
    } catch (error) {
      logger.error('Failed to get doctor consultations:', error.message);
      throw error;
    }
  }

  /**
   * Upload consultation recording
   * @param {string} consultationId - Consultation ID
   * @param {object} recordingData - Recording details
   * @returns {Promise<object>} Updated consultation with recording
   */
  async uploadRecording(consultationId, recordingData) {
    try {
      logger.info(`Uploading recording for consultation: ${consultationId}`);

      const consultation = consultations[consultationId];
      if (!consultation) {
        throw new Error('Consultation not found');
      }

      consultations[consultationId].recording = {
        url: recordingData.recordingUrl,
        duration: recordingData.duration || 0,
        fileSize: recordingData.fileSize || 0,
        uploadedAt: new Date(),
        status: 'STORED',
      };

      logger.info(`✅ Recording uploaded: ${consultationId}`);

      return consultations[consultationId];
    } catch (error) {
      logger.error('Failed to upload recording:', error.message);
      throw error;
    }
  }

  /**
   * Create health record from consultation
   * @param {string} consultationId - Consultation ID
   * @param {object} recordData - Health record data
   * @returns {Promise<object>} Created health record
   */
  async createHealthRecord(consultationId, recordData) {
    try {
      logger.info(
        `Creating health record for consultation: ${consultationId}`
      );

      const consultation = consultations[consultationId];
      if (!consultation) {
        throw new Error('Consultation not found');
      }

      const healthRecord = {
        recordId: uuidv4(),
        consultationId,
        abhaNumber: consultation.patientAbhaNumber,
        doctorId: consultation.doctorId,
        recordType: recordData.recordType,
        diagnosis: recordData.diagnosis || '',
        treatment: recordData.treatment || '',
        medication: recordData.medication || [],
        createdAt: new Date(),
        status: 'CREATED',
      };

      consultations[consultationId].healthRecordId = healthRecord.recordId;

      logger.info(`✅ Health record created: ${healthRecord.recordId}`);

      return healthRecord;
    } catch (error) {
      logger.error('Failed to create health record:', error.message);
      throw error;
    }
  }

  /**
   * Send prescription via UHI
   * @param {string} consultationId - Consultation ID
   * @param {object} prescriptionData - Prescription details
   * @returns {Promise<object>} Sent prescription
   */
  async sendPrescription(consultationId, prescriptionData) {
    try {
      logger.info(`Sending prescription for consultation: ${consultationId}`);

      const consultation = consultations[consultationId];
      if (!consultation) {
        throw new Error('Consultation not found');
      }

      const prescription = {
        prescriptionId: uuidv4(),
        consultationId,
        abhaNumber: consultation.patientAbhaNumber,
        doctorId: consultation.doctorId,
        medicines: prescriptionData.medicines,
        duration: prescriptionData.duration || '',
        instructions: prescriptionData.instructions || '',
        issuedAt: new Date(),
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        status: 'SENT',
      };

      consultations[consultationId].prescription = prescription;

      // TODO: Integrate with UHI to send prescription to patient's health record
      logger.info(`✅ Prescription sent: ${prescription.prescriptionId}`);

      return prescription;
    } catch (error) {
      logger.error('Failed to send prescription:', error.message);
      throw error;
    }
  }

  /**
   * Generate meeting token for WebRTC/Video call
   * Replace with actual video service (Jitsi, Agora, etc.)
   * @returns {string} Meeting token
   */
  generateMeetingToken() {
    // TODO: Integrate with actual video service
    return `token_${uuidv4()}`;
  }

  /**
   * Generate meeting URL
   * Replace with actual video service URL
   * @param {string} consultationId - Consultation ID
   * @returns {string} Meeting URL
   */
  generateMeetingUrl(consultationId) {
    // TODO: Integrate with actual video service
    // Example: https://meet.jitsi.com/consultation-{consultationId}
    return `https://meet.example.com/consultation-${consultationId}`;
  }
}

module.exports = new TeleconsultationService();
