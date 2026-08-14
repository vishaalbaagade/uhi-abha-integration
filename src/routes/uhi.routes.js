const express = require('express');
const uhiService = require('../services/uhi.service');
const { authenticateABDM } = require('../middleware/auth.middleware');
const logger = require('../logger');

const router = express.Router();

/**
 * POST /api/uhi/discover
 * Discover health records
 */
router.post('/discover', authenticateABDM, async (req, res) => {
  try {
    const query = req.body;

    const result = await uhiService.discoverHealthRecords(query);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('UHI discovery error:', error.message);
    res.status(500).json({
      error: 'Discovery failed',
      message: error.message,
    });
  }
});

/**
 * POST /api/uhi/request
 * Request health records
 */
router.post('/request', authenticateABDM, async (req, res) => {
  try {
    const requestData = req.body;

    const result = await uhiService.requestHealthRecords(requestData);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('UHI request error:', error.message);
    res.status(500).json({
      error: 'Request failed',
      message: error.message,
    });
  }
});

/**
 * GET /api/uhi/health-records/:requestId
 * Get health records
 */
router.get('/health-records/:requestId', authenticateABDM, async (req, res) => {
  try {
    const { requestId } = req.params;

    const result = await uhiService.getHealthRecords(requestId);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Get health records error:', error.message);
    res.status(500).json({
      error: 'Failed to get health records',
      message: error.message,
    });
  }
});

/**
 * POST /api/uhi/link
 * Link patient records
 */
router.post('/link', authenticateABDM, async (req, res) => {
  try {
    const linkData = req.body;

    const result = await uhiService.linkPatientRecords(linkData);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('UHI link error:', error.message);
    res.status(500).json({
      error: 'Linking failed',
      message: error.message,
    });
  }
});

module.exports = router;
