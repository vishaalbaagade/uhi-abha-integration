const axios = require('axios');
const authService = require('./auth.service');
const logger = require('../logger');

class UHIService {
  /**
   * HIP (Healthcare Information Provider) - Health Records Discovery
   * @param {object} query - Discovery query parameters
   * @returns {Promise<object>} Discovery result
   */
  async discoverHealthRecords(query) {
    try {
      logger.info('Discovering health records via UHI...');

      const headers = await authService.getAuthHeader();

      // Note: Replace with actual ABDM UHI discovery endpoint
      const response = await axios.post(
        `${process.env.ABDM_GATEWAY_URL}/gateway/v3/hip/discover`,
        query,
        { headers }
      );

      logger.info('✅ Health records discovered');
      return response.data;
    } catch (error) {
      logger.error('Health records discovery failed:', {
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
      });
      throw new Error('Discovery failed');
    }
  }

  /**
   * HIU (Healthcare Information User) - Request Health Records
   * @param {object} requestData - Health records request details
   * @returns {Promise<object>} Request result
   */
  async requestHealthRecords(requestData) {
    try {
      logger.info('Requesting health records via UHI...');

      const headers = await authService.getAuthHeader();

      // Note: Replace with actual ABDM UHI request endpoint
      const response = await axios.post(
        `${process.env.ABDM_GATEWAY_URL}/gateway/v3/hiu/request`,
        requestData,
        { headers }
      );

      logger.info('✅ Health records requested');
      return response.data;
    } catch (error) {
      logger.error('Health records request failed:', {
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
      });
      throw new Error('Request failed');
    }
  }

  /**
   * Get Health Records
   * @param {string} requestId - Health records request ID
   * @returns {Promise<object>} Health records
   */
  async getHealthRecords(requestId) {
    try {
      logger.info(`Fetching health records: ${requestId}`);

      const headers = await authService.getAuthHeader();

      // Note: Replace with actual ABDM endpoint
      const response = await axios.get(
        `${process.env.ABDM_GATEWAY_URL}/gateway/v3/health-records/${requestId}`,
        { headers }
      );

      logger.info(`✅ Health records retrieved: ${requestId}`);
      return response.data;
    } catch (error) {
      logger.error('Failed to fetch health records:', {
        requestId,
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
      });
      throw new Error('Failed to retrieve health records');
    }
  }

  /**
   * Link Patient Records (HIP)
   * @param {object} linkData - Patient linking data
   * @returns {Promise<object>} Link result
   */
  async linkPatientRecords(linkData) {
    try {
      logger.info('Linking patient records via UHI...');

      const headers = await authService.getAuthHeader();

      // Note: Replace with actual ABDM endpoint
      const response = await axios.post(
        `${process.env.ABDM_GATEWAY_URL}/gateway/v3/hip/link`,
        linkData,
        { headers }
      );

      logger.info('✅ Patient records linked');
      return response.data;
    } catch (error) {
      logger.error('Patient record linking failed:', {
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
      });
      throw new Error('Linking failed');
    }
  }
}

module.exports = new UHIService();
