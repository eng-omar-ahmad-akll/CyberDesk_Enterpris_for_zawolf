// =============================================================================
// CyberDesk Enterprise - Granular RBAC & Departmental Security Middleware
// =============================================================================

const db = require('../config/supabase');
const { USER_DIRECTORY, findUserByEmail, ROLES } = require('../data/users');
const { resolveClientIP } = require('../services/networkService');

const VALID_ROLES = [ROLES.EMPLOYEE, ROLES.TEAM_LEAD, ROLES.IT_SUPPORT, ROLES.SEC_ADMIN];

/**
 * Extracts identity, department, and RBAC role from request headers or auth session
 */
const authenticateContext = (req, res, next) => {
  // Support custom headers or Authorization Bearer header
  let emailHeader = (req.headers['x-user-email'] || '').toLowerCase().trim();
  let roleHeader = (req.headers['x-user-role'] || '').toLowerCase().trim();
  const deptHeader = req.headers['x-department'] || req.headers['x-user-department'];

  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token.includes('@')) {
      emailHeader = token.toLowerCase();
    }
  }

  // Fallback default persona if unauthenticated
  if (!emailHeader) {
    emailHeader = 'finance.user@cyberdesk.internal';
  }

  // Lookup in master enterprise directory
  const matchedUser = findUserByEmail(emailHeader);

  let userContext;
  if (matchedUser) {
    const department = deptHeader || matchedUser.department || 'Finance';
    const role = (roleHeader && VALID_ROLES.includes(roleHeader)) ? roleHeader : matchedUser.role;
    const clientIP = resolveClientIP(req.ip || req.connection.remoteAddress, matchedUser.email, department, role);

    userContext = {
      id: matchedUser.id,
      name: matchedUser.name,
      email: matchedUser.email,
      department: department,
      role: role,
      title: matchedUser.title,
      ip: clientIP,
      userAgent: req.headers['user-agent'] || 'Unknown'
    };
  } else {
    // If role explicitly passed and valid, accept simulated role, else default to employee
    const role = VALID_ROLES.includes(roleHeader) ? roleHeader : ROLES.EMPLOYEE;
    const department = deptHeader || 'Finance';
    const clientIP = resolveClientIP(req.ip || req.connection.remoteAddress, emailHeader, department, role);

    userContext = {
      id: `user-${Date.now().toString().slice(-4)}`,
      name: emailHeader.split('@')[0].replace('.', ' ').toUpperCase(),
      email: emailHeader,
      department: department,
      role: role,
      title: 'Enterprise Personnel',
      ip: clientIP,
      userAgent: req.headers['user-agent'] || 'Unknown'
    };
  }

  req.user = userContext;
  next();
};

/**
 * Granular RBAC Role Guard
 * Enforces role tier permissions and logs security events upon unauthorized escalation
 */
const requireRole = (...allowedRoles) => {
  return async (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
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
            assigned_role: req.user ? req.user.role : 'none',
            department: req.user ? req.user.department : 'unknown',
            method: req.method,
            endpoint: req.originalUrl
          }
        });
      } catch (err) {
        console.error('[AUDIT WRITE ERROR]', err.message);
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

/**
 * Departmental Boundary Guard
 * Employees and Team Leads can only query/interact within their designated department,
 * while IT Support and SecAdmin hold global cross-departmental clearance.
 */
const requireDepartmentAccess = (targetDepartmentExtractor) => {
  return async (req, res, next) => {
    const userRole = req.user ? req.user.role : '';
    const userDept = req.user ? req.user.department : '';

    // Global support and security bypass departmental boundaries
    if (userRole === ROLES.IT_SUPPORT || userRole === ROLES.SEC_ADMIN) {
      return next();
    }

    const targetDept = typeof targetDepartmentExtractor === 'function'
      ? targetDepartmentExtractor(req)
      : (req.params.department || req.body.department || req.query.department);

    if (targetDept && targetDept.toLowerCase() !== userDept.toLowerCase()) {
      try {
        await db.addAuditLog({
          action: 'DEPARTMENT_BOUNDARY_BREACH_ATTEMPT',
          resource_type: 'department',
          resource_id: targetDept,
          actor_email: req.user.email,
          actor_role: req.user.role,
          ip_address: req.user.ip,
          user_agent: req.user.userAgent,
          details: {
            user_department: userDept,
            attempted_department: targetDept,
            endpoint: req.originalUrl
          }
        });
      } catch (_) {}

      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: `Departmental Isolation Violation: User in '${userDept}' cannot access records in '${targetDept}'.`,
        code: 'DEPARTMENT_ISOLATION_ENFORCED'
      });
    }

    next();
  };
};

module.exports = {
  authenticateContext,
  requireRole,
  requireDepartmentAccess,
  VALID_ROLES
};
