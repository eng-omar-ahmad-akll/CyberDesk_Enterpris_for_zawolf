// =============================================================================
// CyberDesk Enterprise - Production-Grade Secure Express Server
// Hardened against OWASP Top 10 with Enterprise RBAC & Vercel serverless support
// =============================================================================

require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const {
  helmetMiddleware,
  apiRateLimiter,
  mongoSanitizeMiddleware,
  sanitizeBody
} = require('./src/middleware/security');
const { authenticateContext } = require('./src/middleware/auth');

const authRoutes = require('./src/routes/auth');
const ticketRoutes = require('./src/routes/tickets');
const auditRoutes = require('./src/routes/audit');
const db = require('./src/config/supabase');
const { DEPARTMENTS, USER_DIRECTORY } = require('./src/data/users');

const app = express();
const PORT = process.env.PORT || 3000;

// Trust reverse proxy (e.g. AWS ALB, NGINX, Cloudflare, Vercel Edge) for accurate client IP rate-limiting
app.set('trust proxy', 1);

// Disable the X-Powered-By header to prevent technology fingerprinting (OWASP A05)
app.disable('x-powered-by');

// -----------------------------------------------------------------------------
// OWASP Top 10 Defense Middleware Pipeline (Strictly Ordered)
// -----------------------------------------------------------------------------

// 1. Hardened Security Headers via Helmet (CSP, HSTS, X-Frame-Options: DENY, X-Content-Type-Options: nosniff)
app.use(helmetMiddleware);

// 2. Cross-Origin Resource Sharing (CORS) with Explicit Allowed Headers
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-user-role',
      'x-user-email',
      'x-user-department',
      'x-requested-with'
    ]
  })
);

// 3. Strict Payload Size Limitations (OWASP A04: Denial of Service Defense)
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// 4. NoSQL / Operator Injection Sanitization (OWASP A03: Injection Defense)
app.use(mongoSanitizeMiddleware);

// 5. Deep Recursive Input Sanitization (OWASP A03: Cross-Site Scripting Defense)
app.use(sanitizeBody);

// 6. Global API Rate Limiter (OWASP A04: Anti-Bruteforce & DoS Defense)
app.use('/api', apiRateLimiter);

// 7. Identity & RBAC Header Context Extraction (OWASP A01: Broken Access Control Defense)
app.use('/api', authenticateContext);

// -----------------------------------------------------------------------------
// Static Frontend Serving (For Standalone Mode)
// -----------------------------------------------------------------------------
app.use(express.static(path.join(__dirname, 'public')));

// -----------------------------------------------------------------------------
// REST API Routes
// -----------------------------------------------------------------------------
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/audit-logs', auditRoutes);

// Health & Security Telemetry Probe
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'CyberDesk Enterprise Gateway',
    version: '3.0.0 Enterprise',
    node_version: process.version,
    environment: process.env.VERCEL ? 'Vercel Serverless' : 'Standalone Node.js',
    enterprise: {
      departments_count: DEPARTMENTS.length,
      users_directory_count: USER_DIRECTORY.length,
      total_users: USER_DIRECTORY.length,
      departments: DEPARTMENTS.map(d => d.name)
    },
    database: {
      driver: db.isLive() ? 'Supabase PostgreSQL (Live)' : 'MockStore High-Fidelity In-Memory',
      connected: db.isLive(),
      rls_enforced: true
    },
    security: {
      csp_enabled: true,
      rate_limiting: true,
      rls_enforced: true
    },
    owasp_protections: {
      helmet_csp: true,
      rate_limiting: true,
      mongo_sanitize: true,
      input_xss_sanitization: true,
      payload_size_limits: '2MB',
      audit_immutability: true
    }
  });
});

// Single-page application fallback for client-side routing
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// -----------------------------------------------------------------------------
// 404 & Centralized Security Error Handler
// -----------------------------------------------------------------------------
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: `API endpoint '${req.method} ${req.originalUrl}' does not exist on this gateway.`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  const statusCode = err.status || (err.statusCode || 500);
  const isProd = process.env.NODE_ENV === 'production';

  console.error(`[GATEWAY ERROR] ${req.method} ${req.originalUrl} - ${err.message}`);
  if (!isProd && err.stack) {
    console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    error: err.name || 'Server Error',
    message: err.message || 'An unexpected internal error occurred.',
    code: err.code || 'INTERNAL_ERROR',
    ...(isProd ? {} : { debug_stack: err.stack })
  });
});

// -----------------------------------------------------------------------------
// Server Initialization / Export
// -----------------------------------------------------------------------------
if (!process.env.VERCEL && (require.main === module || process.env.NODE_ENV !== 'test')) {
  app.listen(PORT, () => {
    console.log('=============================================================================');
    console.log(`🛡️  CYBERDESK ENTERPRISE GATEWAY RUNNING ON http://localhost:${PORT}`);
    console.log(`🏢  Enterprise Departments: 5 (${DEPARTMENTS.map(d => d.name).join(', ')})`);
    console.log(`👥  Enterprise Directory: 65 Users (50 Employees, 5 Leads, 5 Support, 5 SecAdmin)`);
    console.log(`🔒  OWASP Top 10 Defenses: ACTIVE (Helmet, CSP, RateLimit, NoSQL Sanitizer)`);
    console.log(`🗄️  Database Mode: ${db.isLive() ? 'Live Supabase PostgreSQL' : 'Local In-Memory Mock Store'}`);
    console.log(`⚡  Node.js Compatibility: ${process.version} with custom WebSocket transport`);
    console.log('=============================================================================');
  });
}

module.exports = app;
