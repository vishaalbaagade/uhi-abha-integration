const express = require('express');
const { v4: uuidv4 } = require('uuid');
const teleconsultationService = require('../services/teleconsultation.service');
const { authenticateABDM } = require('../middleware/auth.middleware');
const logger = require('../logger');

const router = express.Router();

/**
 * POST /api/teleconsultation/schedule
 * Schedule a teleconsultation appointment
 */
router.post('/schedule', authenticateABDM, async (req, res) => {
  try {
    const {
      patientAbhaNumber,
      doctorId,
      appointmentDate,
      appointmentTime,
      specialty,
      reason,
      consultationType, // AUDIO, VIDEO, CHAT
    } = req.body;

    // Validate required fields
    if (
      !patientAbhaNumber ||
      !doctorId ||
      !appointmentDate ||
      !appointmentTime
    ) {
      return res.status(400).json({
        error: 'Missing required fields',
        required: [
          'patientAbhaNumber',
          'doctorId',
          'appointmentDate',
          'appointmentTime',
        ],
      });
    }

    const consultationData = {
      consultationId: uuidv4(),
      patientAbhaNumber,
      doctorId,
      appointmentDate,
      appointmentTime,
      specialty: specialty || 'General',
      reason: reason || '',
      consultationType: consultationType || 'VIDEO',
      status: 'SCHEDULED',
      createdAt: new Date(),
    };

    const result = await teleconsultationService.scheduleConsultation(
      consultationData
    );

    res.status(201).json({
      success: true,
      message: 'Teleconsultation scheduled successfully',
      data: result,
    });
  } catch (error) {
    logger.error('Schedule consultation error:', error.message);
    res.status(500).json({
      error: 'Failed to schedule consultation',
      message: error.message,
    });
  }
});

/**
 * GET /api/teleconsultation/:consultationId
 * Get teleconsultation details
 */
router.get('/:consultationId', authenticateABDM, async (req, res) => {
  try {
    const { consultationId } = req.params;

    const result = await teleconsultationService.getConsultationDetails(
      consultationId
    );

    if (!result) {
      return res.status(404).json({
        error: 'Consultation not found',
      });
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Get consultation error:', error.message);
    res.status(500).json({
      error: 'Failed to get consultation details',
      message: error.message,
    });
  }
});

/**
 * POST /api/teleconsultation/:consultationId/start
 * Start teleconsultation session
 */
router.post('/:consultationId/start', authenticateABDM, async (req, res) => {
  try {
    const { consultationId } = req.params;
    const { userId, userRole } = req.body; // PATIENT or DOCTOR

    if (!userId || !userRole) {
      return res.status(400).json({
        error: 'Missing required fields',
        required: ['userId', 'userRole'],
      });
    }

    const result = await teleconsultationService.startConsultation(
      consultationId,
      userId,
      userRole
    );

    res.json({
      success: true,
      message: 'Teleconsultation started',
      data: result,
    });
  } catch (error) {
    logger.error('Start consultation error:', error.message);
    res.status(500).json({
      error: 'Failed to start consultation',
      message: error.message,
    });
  }
});

/**
 * POST /api/teleconsultation/:consultationId/end
 * End teleconsultation session
 */
router.post('/:consultationId/end', authenticateABDM, async (req, res) => {
  try {
    const { consultationId } = req.params;
    const { notes, prescription, recommendations } = req.body;

    const result = await teleconsultationService.endConsultation(
      consultationId,
      {
        notes,
        prescription,
        recommendations,
      }
    );

    res.json({
      success: true,
      message: 'Teleconsultation ended',
      data: result,
    });
  } catch (error) {
    logger.error('End consultation error:', error.message);
    res.status(500).json({
      error: 'Failed to end consultation',
      message: error.message,
    });
  }
});

/**
 * GET /api/teleconsultation/patient/:abhaNumber
 * Get all consultations for a patient
 */
router.get('/patient/:abhaNumber', authenticateABDM, async (req, res) => {
  try {
    const { abhaNumber } = req.params;

    const result = await teleconsultationService.getPatientConsultations(
      abhaNumber
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Get patient consultations error:', error.message);
    res.status(500).json({
      error: 'Failed to get consultations',
      message: error.message,
    });
  }
});

/**
 * GET /api/teleconsultation/doctor/:doctorId
 * Get all consultations for a doctor
 */
router.get('/doctor/:doctorId', authenticateABDM, async (req, res) => {
  try {
    const { doctorId } = req.params;

    const result = await teleconsultationService.getDoctorConsultations(
      doctorId
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Get doctor consultations error:', error.message);
    res.status(500).json({
      error: 'Failed to get consultations',
      message: error.message,
    });
  }
});

/**
 * POST /api/teleconsultation/:consultationId/upload-recording
 * Upload consultation recording
 */
router.post(
  '/:consultationId/upload-recording',
  authenticateABDM,
  async (req, res) => {
    try {
      const { consultationId } = req.params;
      const { recordingUrl, duration, fileSize } = req.body;

      if (!recordingUrl) {
        return res.status(400).json({
          error: 'Recording URL is required',
        });
      }

      const result = await teleconsultationService.uploadRecording(
        consultationId,
        {
          recordingUrl,
          duration,
          fileSize,
        }
      );

      res.json({
        success: true,
        message: 'Recording uploaded successfully',
        data: result,
      });
    } catch (error) {
      logger.error('Upload recording error:', error.message);
      res.status(500).json({
        error: 'Failed to upload recording',
        message: error.message,
      });
    }
  }
);

/**
 * POST /api/teleconsultation/:consultationId/create-health-record
 * Create health record from consultation
 */
router.post(
  '/:consultationId/create-health-record',
  authenticateABDM,
  async (req, res) => {
    try {
      const { consultationId } = req.params;
      const { recordType, diagnosis, treatment, medication } = req.body;

      const result = await teleconsultationService.createHealthRecord(
        consultationId,
        {
          recordType: recordType || 'ConsultationNote',
          diagnosis,
          treatment,
          medication,
        }
      );

      res.json({
        success: true,
        message: 'Health record created successfully',
        data: result,
      });
    } catch (error) {
      logger.error('Create health record error:', error.message);
      res.status(500).json({
        error: 'Failed to create health record',
        message: error.message,
      });
    }
  }
);

/**
 * POST /api/teleconsultation/:consultationId/send-prescription
 * Send prescription via UHI
 */
router.post(
  '/:consultationId/send-prescription',
  authenticateABDM,
  async (req, res) => {
    try {
      const { consultationId } = req.params;
      const { medicines, duration, instructions } = req.body;

      if (!medicines || medicines.length === 0) {
        return res.status(400).json({
          error: 'At least one medicine is required',
        });
      }

      const result = await teleconsultationService.sendPrescription(
        consultationId,
        {
          medicines,
          duration,
          instructions,
        }
      );

      res.json({
        success: true,
        message: 'Prescription sent successfully',
        data: result,
      });
    } catch (error) {
      logger.error('Send prescription error:', error.message);
      res.status(500).json({
        error: 'Failed to send prescription',
        message: error.message,
      });
    }
  }
);

module.exports = router;
