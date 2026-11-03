// =============================================================================
// CyberDesk Enterprise - Authentication & Persona Directory Controller
// =============================================================================

const express = require('express');
const router = express.Router();
const {
  DEPARTMENTS,
  USER_DIRECTORY,
  DEPARTMENT_USERS,
  TEAM_LEADS,
  IT_SUPPORT_POOL,
  SEC_ADMIN_POOL,
  findUserByEmail,
  ROLES
} = require('../data/users');
const db = require('../config/supabase');
const { resolveClientIP } = require('../services/networkService');

/**
 * GET /api/auth/directory
 * Returns all departments and personas categorized for the Enterprise Switcher
 */
router.get('/directory', (req, res) => {
  const grouped = {
    departments: DEPARTMENTS,
    department_users: DEPARTMENT_USERS,
    team_leads: TEAM_LEADS,
    it_support: IT_SUPPORT_POOL,
    sec_admin: SEC_ADMIN_POOL,
    employees_by_dept: {}
  };

  DEPARTMENTS.forEach(dept => {
    grouped.employees_by_dept[dept.name] = USER_DIRECTORY.filter(
      u => u.department === dept.name && u.role === ROLES.EMPLOYEE
    );
  });

  res.json({
    success: true,
    total_users: USER_DIRECTORY.length,
    data: grouped
  });
});

/**
 * POST /api/auth/login
 * Authenticates user by email or persona ID
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'Valid enterprise email address is required.'
      });
    }

    const user = findUserByEmail(email);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User Not Found',
        message: `No active directory record matching '${email}'.`
      });
    }

    // Record login event in SIEM audit trail
    const clientIP = resolveClientIP(req.ip, user.email, user.department, user.role);
    await db.addAuditLog({
      action: 'USER_LOGIN',
      resource_type: 'identity',
      resource_id: user.id,
      actor_email: user.email,
      actor_role: user.role,
      ip_address: clientIP,
      user_agent: req.headers['user-agent'] || 'Unknown',
      details: {
        department: user.department,
        role: user.role,
        auth_method: 'Enterprise Directory Single-Sign-On Simulation'
      }
    });

    res.json({
      success: true,
      message: `Authenticated as ${user.name} (${user.title})`,
      data: {
        user,
        token: `Bearer ${user.email}`,
        permissions: {
          can_view_all_tickets: [ROLES.IT_SUPPORT, ROLES.SEC_ADMIN].includes(user.role),
          can_view_dept_tickets: [ROLES.TEAM_LEAD, ROLES.IT_SUPPORT, ROLES.SEC_ADMIN].includes(user.role),
          can_change_status: [ROLES.TEAM_LEAD, ROLES.IT_SUPPORT, ROLES.SEC_ADMIN].includes(user.role),
          can_post_internal_notes: [ROLES.IT_SUPPORT, ROLES.SEC_ADMIN].includes(user.role),
          can_access_siem_logs: user.role === ROLES.SEC_ADMIN
        }
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auth/me
 * Returns the currently active session user context
 */
router.get('/me', (req, res) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'No active session'
    });
  }

  res.json({
    success: true,
    data: req.user
  });
});

module.exports = router;
