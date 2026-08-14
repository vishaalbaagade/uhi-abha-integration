const express = require('express');
const config = require('./config/abdm.config');
const authService = require('./services/auth.service');
const logger = require('./logger');
const abhaRoutes = require('./routes/abha.routes');
const uhiRoutes = require('./routes/uhi.routes');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    environment: config.app.environment,
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/abha', abhaRoutes);
app.use('/api/uhi', uhiRoutes);

// Info endpoint
app.get('/info', (req, res) => {
  res.json({
    name: 'UHI + ABHA Integration',
    version: '1.0.0',
    environment: config.app.environment,
    endpoints: [
      {
        name: 'Health Check',
        method: 'GET',
        path: '/health',
      },
      {
        name: 'Verify ABHA',
        method: 'POST',
        path: '/api/abha/verify',
        body: { abhaNumber: 'string' },
      },
      {
        name: 'Get ABHA Details',
        method: 'GET',
        path: '/api/abha/details/:abhaNumber',
      },
      {
        name: 'Link ABHA to Patient',
        method: 'POST',
        path: '/api/abha/link',
        body: { abhaNumber: 'string', patientData: 'object' },
      },
      {
        name: 'Discover Health Records',
        method: 'POST',
        path: '/api/uhi/discover',
      },
      {
        name: 'Request Health Records',
        method: 'POST',
        path: '/api/uhi/request',
      },
      {
        name: 'Get Health Records',
        method: 'GET',
        path: '/api/uhi/health-records/:requestId',
      },
      {
        name: 'Link Patient Records',
        method: 'POST',
        path: '/api/uhi/link',
      },
    ],
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
  });

  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message,
    ...(config.app.environment === 'development' && { stack: err.stack }),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`,
  });
});

// Start server
const PORT = config.app.port;
const server = app.listen(PORT, () => {
  logger.info(`🚀 Server running on http://localhost:${PORT}`);
  logger.info(`📝 API Documentation: http://localhost:${PORT}/info`);
  logger.info(`🏥 Environment: ${config.app.environment}`);
  logger.info(`🔐 ABDM Gateway: ${config.abdm.gatewayUrl}`);

  // Start automatic token refresh
  authService.startTokenRefresh();
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  authService.stopTokenRefresh();
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

module.exports = app;
