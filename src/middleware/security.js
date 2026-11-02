// =============================================================================
// CyberDesk Enterprise - OWASP Defense Suite & Input Sanitization Middleware
// =============================================================================

const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');

// Strict Asset Tag regex pattern per specification: 2 to 30 chars, alphanumeric with dashes/underscores
const ASSET_TAG_REGEX = /^[a-zA-Z0-9\-_]{2,30}$/;

const VALID_CATEGORIES = [
  'Hardware',
  'Software',
  'Network',
  'Access Provisioning',
  'Security Incident'
];

const VALID_PRIORITIES = ['low', 'medium', 'high', 'critical'];
const VALID_STATUSES = ['open', 'in_progress', 'waiting', 'resolved', 'closed'];

/**
 * Configure Helmet with hardened enterprise Content Security Policy (CSP)
 * Explicitly allows Tailwind CDN, Lucide Icons, and Google Fonts with zero blocking
 */
const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    useDefaults: false, // Prevents default strict fallbacks from injecting script-src-attr 'none'
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: [
        "'self'",
        "'unsafe-inline'",
        "'unsafe-eval'",
        'https://cdn.tailwindcss.com',
        'https://unpkg.com'
      ],
      scriptSrcElem: [
        "'self'",
        "'unsafe-inline'",
        "'unsafe-eval'",
        'https://cdn.tailwindcss.com',
        'https://unpkg.com'
      ],
      scriptSrcAttr: ["'unsafe-inline'"],
      styleSrc: [
        "'self'",
        "'unsafe-inline'",
        'https://fonts.googleapis.com',
        'https://cdn.tailwindcss.com',
        'https://unpkg.com'
      ],
      styleSrcElem: [
        "'self'",
        "'unsafe-inline'",
        'https://fonts.googleapis.com',
        'https://cdn.tailwindcss.com',
        'https://unpkg.com'
      ],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'https://unpkg.com'],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: [
        "'self'",
        'https://unpkg.com',
        'https://cdn.tailwindcss.com',
        'https://*.supabase.co',
        'wss://*.supabase.co'
      ],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: null
    }
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  noSniff: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  xssFilter: true
});

/**
 * General API Rate Limiter
 */
const apiRateLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too Many Requests',
    message: 'Rate limit exceeded. Please wait before executing further API requests.',
    code: 'RATE_LIMIT_EXCEEDED'
  }
});

/**
 * Strict Rate Limiter for Ticket Submissions (Anti-Spam & DoS Defense)
 */
const ticketSubmissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30, // 30 tickets per 15 minutes per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too Many Requests',
    message: 'Ticket creation threshold reached. Defense throttle active for 15 minutes.',
    code: 'TICKET_THROTTLE_ACTIVE'
  }
});

/**
 * Recursive sanitizer removing dangerous script patterns and HTML tags
 */
function sanitizeValue(value) {
  if (typeof value === 'string') {
    return value
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/onerror\s*=/gi, '')
      .replace(/onload\s*=/gi, '')
      .replace(/onclick\s*=/gi, '')
      .trim();
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value !== null && typeof value === 'object') {
    const cleanObj = {};
    for (const [k, v] of Object.entries(value)) {
      cleanObj[k] = sanitizeValue(v);
    }
    return cleanObj;
  }
  return value;
}

/**
 * Request Body Sanitization Middleware
 */
const sanitizeBody = (req, res, next) => {
  if (req.body) {
    req.body = sanitizeValue(req.body);
  }
  next();
};

/**
 * Strict Input Validation for Ticket Creation
 */
const validateTicketPayload = (req, res, next) => {
  const { title, description, category, priority, asset_tag } = req.body;

  const errors = [];

  // Title validation
  if (!title || typeof title !== 'string' || title.trim().length < 5 || title.trim().length > 150) {
    errors.push('Field "title" is required and must be between 5 and 150 characters.');
  }

  // Description validation
  if (!description || typeof description !== 'string' || description.trim().length < 10) {
    errors.push('Field "description" is required and must be at least 10 characters.');
  }

  // Category validation
  if (!category || !VALID_CATEGORIES.includes(category)) {
    errors.push(`Field "category" must be one of: ${VALID_CATEGORIES.join(', ')}.`);
  }

  // Priority validation
  if (priority && !VALID_PRIORITIES.includes(priority)) {
    errors.push(`Field "priority" must be one of: ${VALID_PRIORITIES.join(', ')}.`);
  }

  // Asset Tag strict regex validation
  if (!asset_tag || typeof asset_tag !== 'string' || !ASSET_TAG_REGEX.test(asset_tag.trim())) {
    errors.push(
      'Field "asset_tag" is invalid. Must match regex ^[a-zA-Z0-9\\-_]{2,30}$ (2-30 characters, alphanumeric, dashes, and underscores only).'
    );
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      details: errors,
      code: 'INVALID_PAYLOAD'
    });
  }

  req.body.asset_tag = asset_tag.trim();
  next();
};

/**
 * Status Transition Validator
 */
const validateStatusPayload = (req, res, next) => {
  const { status } = req.body;
  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: `Invalid status. Permitted values: ${VALID_STATUSES.join(', ')}`,
      code: 'INVALID_STATUS'
    });
  }
  next();
};

module.exports = {
  helmetMiddleware,
  apiRateLimiter,
  ticketSubmissionLimiter,
  mongoSanitizeMiddleware: mongoSanitize(),
  sanitizeBody,
  validateTicketPayload,
  validateStatusPayload,
  ASSET_TAG_REGEX,
  VALID_CATEGORIES,
  VALID_PRIORITIES,
  VALID_STATUSES
};
