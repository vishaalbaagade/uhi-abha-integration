const axios = require('axios');
const authService = require('./auth.service');
const logger = require('../logger');

class ABHAService {
  /**
   * Verify ABHA Health ID
   * @param {string} abhaNumber - ABHA number to verify
   * @returns {Promise<object>} ABHA verification result
   */
  async verifyABHA(abhaNumber) {
    try {
      logger.info(`Verifying ABHA number: ${abhaNumber}`);

      const headers = await authService.getAuthHeader();

      // Note: Replace with actual ABDM ABHA verification endpoint
      // This is a placeholder structure
      const response = await axios.post(
        `${process.env.ABDM_GATEWAY_URL}/gateway/v3/abha/verify`,
        {
          abhaNumber: abhaNumber,
        },
        { headers }
      );

      logger.info(`✅ ABHA verified successfully: ${abhaNumber}`);
      return response.data;
    } catch (error) {
      logger.error('ABHA verification failed:', {
        abhaNumber,
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
      });
      throw new Error('ABHA verification failed');
    }
  }

  /**
   * Get ABHA Details
   * @param {string} abhaNumber - ABHA number
   * @returns {Promise<object>} ABHA details
   */
  async getABHADetails(abhaNumber) {
    try {
      logger.info(`Fetching ABHA details: ${abhaNumber}`);

      const headers = await authService.getAuthHeader();

      // Note: Replace with actual ABDM endpoint
      const response = await axios.get(
        `${process.env.ABDM_GATEWAY_URL}/gateway/v3/abha/${abhaNumber}`,
        { headers }
      );

      logger.info(`✅ ABHA details retrieved: ${abhaNumber}`);
      return response.data;
    } catch (error) {
      logger.error('Failed to get ABHA details:', {
        abhaNumber,
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
      });
      throw new Error('Failed to retrieve ABHA details');
    }
  }

  /**
   * Link ABHA to Patient
   * @param {string} abhaNumber - ABHA number
   * @param {object} patientData - Patient information
   * @returns {Promise<object>} Link result
   */
  async linkABHAToPatient(abhaNumber, patientData) {
    try {
      logger.info(`Linking ABHA to patient: ${abhaNumber}`);

      const headers = await authService.getAuthHeader();

      // Note: Replace with actual ABDM endpoint
      const response = await axios.post(
        `${process.env.ABDM_GATEWAY_URL}/gateway/v3/abha/link`,
        {
          abhaNumber,
          patientData,
        },
        { headers }
      );

      logger.info(`✅ ABHA linked successfully: ${abhaNumber}`);
      return response.data;
    } catch (error) {
      logger.error('Failed to link ABHA:', {
        abhaNumber,
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
      });
      throw new Error('Failed to link ABHA');
    }
  }
}

module.exports = new ABHAService();
