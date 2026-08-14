const express = require('express');
const abhaService = require('../services/abha.service');
const { authenticateABDM } = require('../middleware/auth.middleware');
const logger = require('../logger');

const router = express.Router();

/**
 * POST /api/abha/verify
 * Verify ABHA Health ID
 */
router.post('/verify', authenticateABDM, async (req, res) => {
  try {
    const { abhaNumber } = req.body;

    if (!abhaNumber) {
      return res.status(400).json({ error: 'abhaNumber is required' });
    }

    const result = await abhaService.verifyABHA(abhaNumber);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('ABHA verification error:', error.message);
    res.status(500).json({
      error: 'ABHA verification failed',
      message: error.message,
    });
  }
});

/**
 * GET /api/abha/details/:abhaNumber
 * Get ABHA details
 */
router.get('/details/:abhaNumber', authenticateABDM, async (req, res) => {
  try {
    const { abhaNumber } = req.params;

    const result = await abhaService.getABHADetails(abhaNumber);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Get ABHA details error:', error.message);
    res.status(500).json({
      error: 'Failed to get ABHA details',
      message: error.message,
    });
  }
});

/**
 * POST /api/abha/link
 * Link ABHA to patient
 */
router.post('/link', authenticateABDM, async (req, res) => {
  try {
    const { abhaNumber, patientData } = req.body;

    if (!abhaNumber || !patientData) {
      return res.status(400).json({
        error: 'abhaNumber and patientData are required',
      });
    }

    const result = await abhaService.linkABHAToPatient(abhaNumber, patientData);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('ABHA link error:', error.message);
    res.status(500).json({
      error: 'Failed to link ABHA',
      message: error.message,
    });
  }
});

module.exports = router;
