// =============================================================================
// CyberDesk Enterprise - SIEM Audit Logs REST API & Export Controller
// Strictly Restricted to Global SecAdmin Role (Zero-Breach Compliance)
// =============================================================================

const express = require('express');
const router = express.Router();
const db = require('../config/supabase');
const { requireRole } = require('../middleware/auth');
const { ROLES } = require('../data/users');

/**
 * Convert JSON array of audit entries into standard RFC 4180 CSV
 */
function convertToCSV(data) {
  if (!data || data.length === 0) {
    return 'id,action,resource_type,resource_id,actor_email,actor_role,ip_address,created_at,details\n';
  }

  const headers = [
    'id',
    'action',
    'resource_type',
    'resource_id',
    'actor_email',
    'actor_role',
    'ip_address',
    'created_at',
    'details'
  ];

  const escapeCSV = (val) => {
    if (val === null || val === undefined) return '""';
    const str = typeof val === 'object' ? JSON.stringify(val) : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };

  const rows = data.map(item =>
    headers.map(header => escapeCSV(item[header])).join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

/**
 * GET /api/audit-logs
 * SIEM Immutable Audit Trail query endpoint
 * Strictly restricted to: SecAdmin
 */
router.get('/', requireRole(ROLES.SEC_ADMIN), async (req, res, next) => {
  try {
    const { action, search, limit, format } = req.query;
    const { role } = req.user;

    const logs = await db.getAuditLogs({
      role,
      action,
      search,
      limit: limit ? parseInt(limit, 10) : 100
    });

    if (format === 'csv') {
      const csv = convertToCSV(logs);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="cyberdesk_siem_audit_${Date.now()}.csv"`
      );
      return res.status(200).send(csv);
    }

    res.json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/audit-logs/export/csv
 * Dedicated endpoint for streaming SIEM audit CSV archive
 */
router.get('/export/csv', requireRole(ROLES.SEC_ADMIN), async (req, res, next) => {
  try {
    const { action, search, limit } = req.query;
    const { role } = req.user;

    const logs = await db.getAuditLogs({
      role,
      action,
      search,
      limit: limit ? parseInt(limit, 10) : 500
    });

    const csv = convertToCSV(logs);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="cyberdesk_siem_audit_${Date.now()}.csv"`
    );
    return res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/audit-logs/stats/summary
 * Telemetry endpoint providing enterprise metrics and SOC health
 */
router.get('/stats/summary', async (req, res, next) => {
  try {
    const stats = await db.getTelemetry();
    res.json({
      success: true,
      data: stats
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
