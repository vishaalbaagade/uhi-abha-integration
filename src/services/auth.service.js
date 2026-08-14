const axios = require('axios');
const config = require('../config/abdm.config');
const logger = require('../logger');

class AuthService {
  constructor() {
    this.accessToken = null;
    this.tokenExpiry = null;
    this.refreshInterval = null;
  }

  /**
   * Get access token from ABDM gateway
   * Uses Client Credentials Grant Flow
   */
  async getAccessToken() {
    try {
      // Return cached token if still valid
      if (this.accessToken && this.tokenExpiry > Date.now()) {
        logger.debug('Using cached access token');
        return this.accessToken;
      }

      logger.info('Requesting new access token from ABDM gateway...');

      const response = await axios.post(
        `${config.abdm.gatewayUrl}${config.abdm.sessionEndpoint}`,
        {
          clientId: config.abdm.clientId,
          clientSecret: config.abdm.clientSecret,
          grantType: 'client_credentials',
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const { accessToken, expiresIn, tokenType } = response.data;

      // Cache the token
      this.accessToken = accessToken;
      this.tokenExpiry = Date.now() + expiresIn * 1000;

      logger.info(`✅ Access token obtained. Expires in ${expiresIn} seconds`);

      return accessToken;
    } catch (error) {
      logger.error('Failed to get access token:', {
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
      });
      throw new Error('Authentication failed. Check your Client ID and Secret.');
    }
  }

  /**
   * Get authorization header for API requests
   */
  async getAuthHeader() {
    const token = await this.getAccessToken();
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  /**
   * Start automatic token refresh
   */
  startTokenRefresh() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }

    this.refreshInterval = setInterval(async () => {
      try {
        logger.debug('Auto-refreshing access token...');
        await this.getAccessToken();
      } catch (error) {
        logger.error('Auto-refresh failed:', error.message);
      }
    }, config.tokenRefresh.interval);

    logger.info(`Token refresh scheduled every ${config.tokenRefresh.interval / 1000}s`);
  }

  /**
   * Stop automatic token refresh
   */
  stopTokenRefresh() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      logger.info('Token refresh stopped');
    }
  }

  /**
   * Clear cached token
   */
  clearToken() {
    this.accessToken = null;
    this.tokenExpiry = null;
    logger.debug('Access token cleared');
  }
}

module.exports = new AuthService();
