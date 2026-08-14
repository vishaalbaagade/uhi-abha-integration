require('dotenv').config();

const config = {
  abdm: {
    clientId: process.env.ABDM_CLIENT_ID,
    clientSecret: process.env.ABDM_CLIENT_SECRET,
    gatewayUrl: process.env.ABDM_GATEWAY_URL || 'https://dev.abdm.gov.in',
    environment: process.env.ABDM_ENVIRONMENT || 'sandbox',
    sessionEndpoint: '/gateway/v3/sessions',
    tokenExpiresIn: 1800, // 30 minutes
  },
  abha: {
    portalUrl: process.env.ABHA_PORTAL_URL || 'https://abha.abdm.gov.in',
  },
  app: {
    port: process.env.PORT || 3000,
    environment: process.env.NODE_ENV || 'development',
    logLevel: process.env.LOG_LEVEL || 'info',
  },
  tokenRefresh: {
    interval: process.env.TOKEN_REFRESH_INTERVAL || 1500000, // 25 minutes
  },
};

// Validate required configuration
if (!config.abdm.clientId || !config.abdm.clientSecret) {
  console.warn('⚠️  WARNING: ABDM_CLIENT_ID or ABDM_CLIENT_SECRET not set in .env');
  console.warn('   Please set these credentials before using the API.');
}

module.exports = config;
