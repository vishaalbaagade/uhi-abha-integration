const authService = require('../services/auth.service');
const logger = require('../logger');

/**
 * Middleware to verify access token and add to request
 */
const authenticateABDM = async (req, res, next) => {
  try {
    // Get access token from auth service
    const accessToken = await authService.getAccessToken();

    // Add to request object
    req.accessToken = accessToken;
    req.authHeaders = await authService.getAuthHeader();

    next();
  } catch (error) {
    logger.error('Authentication middleware failed:', error.message);
    return res.status(401).json({
      error: 'Authentication failed',
      message: error.message,
    });
  }
};

module.exports = { authenticateABDM };
