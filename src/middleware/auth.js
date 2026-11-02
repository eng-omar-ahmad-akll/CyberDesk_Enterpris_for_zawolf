// =============================================================================
// CyberDesk Enterprise - RBAC Authentication & Role Context Middleware
// =============================================================================

const db = require('../config/supabase');

const VALID_ROLES = ['employee', 'it_agent', 'sec_admin'];

/**
 * Extracts identity and RBAC role from request headers
 * Supports simulated header authentication (for UI role switching) or JWT
 */
const authenticateContext = (req, res, next) => {
  const roleHeader = (req.headers['x-user-role'] || 'employee').toLowerCase().trim();
  const emailHeader = (req.headers['x-user-email'] || 'jane.employee@cyberdesk.internal').toLowerCase().trim();

  // Validate or normalize role
  const role = VALID_ROLES.includes(roleHeader) ? roleHeader : 'employee';

  req.user = {
    role,
    email: emailHeader,
    ip: req.ip || req.connection.remoteAddress || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Unknown'
  };

  next();
};

/**
 * RBAC Authorization Guard
 * Ensures only authorized roles can invoke sensitive operational endpoints.
 * Automatically logs unauthorized access attempts to the SIEM audit log.
 */
const requireRole = (...allowedRoles) => {
  return async (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      // Record SIEM Security Alert
      try {
        await db.addAuditLog({
          action: 'UNAUTHORIZED_ACCESS_ATTEMPT',
          resource_type: 'endpoint',
          resource_id: req.originalUrl,
          actor_email: req.user ? req.user.email : 'unknown',
          actor_role: req.user ? req.user.role : 'unauthenticated',
          ip_address: req.user ? req.user.ip : req.ip,
          user_agent: req.user ? req.user.userAgent : req.headers['user-agent'],
          details: {
            required_roles: allowedRoles,
            method: req.method,
            endpoint: req.originalUrl
          }
        });
      } catch (err) {
        console.error('[AUDIT ERROR]', err);
      }

      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: `RBAC Violation: Role '${req.user ? req.user.role : 'none'}' does not possess permissions for this resource. Required: [${allowedRoles.join(', ')}]`,
        code: 'ACCESS_DENIED'
      });
    }

    next();
  };
};

module.exports = {
  authenticateContext,
  requireRole,
  VALID_ROLES
};

