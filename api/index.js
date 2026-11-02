// =============================================================================
// CyberDesk Enterprise - Vercel Serverless Function Bridge
// =============================================================================

const app = require('../server');

// Export Express app directly for Vercel Serverless Function runtime
module.exports = app;
module.exports.default = app;
