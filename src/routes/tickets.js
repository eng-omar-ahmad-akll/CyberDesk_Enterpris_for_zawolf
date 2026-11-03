// =============================================================================
// CyberDesk Enterprise - Tickets REST API Controller & Routes
// Multi-Department & 4-Tier RBAC Scoped (Employee, Team Lead, IT Support, SecAdmin)
// =============================================================================

const express = require('express');
const router = express.Router();
const db = require('../config/supabase');
const { requireRole } = require('../middleware/auth');
const { ROLES } = require('../data/users');
const {
  ticketSubmissionLimiter,
  validateTicketPayload,
  validateStatusPayload
} = require('../middleware/security');

/**
 * GET /api/tickets
 * Scoped by RBAC:
 * - Employee: Only tickets created by their identity
 * - Team Lead: All tickets within their managed department
 * - IT Support & SecAdmin: Global visibility across all departments
 */
router.get('/', async (req, res, next) => {
  try {
    const { status, priority, category, search, department } = req.query;
    const { role, email, department: userDept } = req.user;

    const tickets = await db.getTickets({
      role,
      email,
      department: department || userDept,
      status,
      priority,
      category,
      search
    });

    res.json({
      success: true,
      count: tickets.length,
      scope: {
        role,
        department: userDept
      },
      data: tickets
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/tickets/:id
 * Retrieve single ticket details with scoped note permissions
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, email, department: userDept } = req.user;

    const ticket = await db.getTicketById(id, role, email, userDept);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Ticket not found'
      });
    }

    res.json({
      success: true,
      data: ticket
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/tickets
 * Creates a ticket within user's department with strict regex asset tag validation
 */
router.post(
  '/',
  ticketSubmissionLimiter,
  validateTicketPayload,
  async (req, res, next) => {
    try {
      const { role, email, department: userDept, ip, userAgent } = req.user;
      const { title, description, category, priority, asset_tag, department: customDept, attachments, assigned_to } = req.body;

      // Global staff can assign arbitrary departments; employees & leads assign to their department
      const targetDepartment = ([ROLES.IT_SUPPORT, ROLES.SEC_ADMIN].includes(role) && customDept)
        ? customDept
        : (customDept || userDept || 'Operations');

      const newTicket = await db.createTicket(
        {
          title,
          description,
          category,
          priority: priority || 'medium',
          asset_tag,
          department: targetDepartment,
          attachments: attachments || [],
          assigned_to
        },
        role,
        email,
        targetDepartment
      );

      // Record SIEM Audit Log
      await db.addAuditLog({
        action: 'TICKET_CREATED',
        resource_type: 'ticket',
        resource_id: newTicket.ticket_number || newTicket.id,
        actor_email: email,
        actor_role: role,
        ip_address: ip,
        user_agent: userAgent,
        details: {
          title: newTicket.title,
          department: newTicket.department,
          category: newTicket.category,
          priority: newTicket.priority,
          asset_tag: newTicket.asset_tag,
          ip_address: newTicket.ip_address,
          vlan: newTicket.vlan,
          subnet: newTicket.subnet,
          attachments_count: (newTicket.attachments || []).length
        }
      });

      res.status(201).json({
        success: true,
        message: `Ticket ${newTicket.ticket_number} created and dispatched to ${newTicket.department} queue.`,
        data: newTicket
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * PATCH /api/tickets/:id/status
 * State transition:
 * - Team Lead: Authorized for tickets in their department
 * - IT Support & SecAdmin: Globally authorized
 * - Employee: Strictly 403 Forbidden
 */
router.patch(
  '/:id/status',
  requireRole(ROLES.TEAM_LEAD, ROLES.IT_SUPPORT, ROLES.SEC_ADMIN),
  validateStatusPayload,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const { role, email, department: userDept, ip, userAgent } = req.user;

      const { ticket, oldStatus } = await db.updateTicketStatus(id, status, role, email, userDept);

      // Record SIEM State Transition Event
      await db.addAuditLog({
        action: 'STATUS_CHANGED',
        resource_type: 'ticket',
        resource_id: ticket.ticket_number || ticket.id,
        actor_email: email,
        actor_role: role,
        ip_address: ip,
        user_agent: userAgent,
        details: {
          previous_status: oldStatus,
          new_status: status,
          department: ticket.department,
          asset_tag: ticket.asset_tag,
          ip_address: ticket.ip_address,
          vlan: ticket.vlan,
          subnet: ticket.subnet
        }
      });

      res.json({
        success: true,
        message: `Ticket status successfully updated from '${oldStatus}' to '${status}'.`,
        data: ticket
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * POST /api/tickets/:id/notes
 * Post technician / supervisory / customer note
 */
router.post('/:id/notes', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content, is_internal } = req.body;
    const { role, email, department: userDept, ip, userAgent } = req.user;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Note content cannot be empty.'
      });
    }

    const note = await db.addNote(
      id,
      {
        content: content.trim(),
        is_internal: [ROLES.IT_SUPPORT, ROLES.SEC_ADMIN].includes(role) ? Boolean(is_internal) : false
      },
      role,
      email,
      userDept
    );

    // Record SIEM Log
    await db.addAuditLog({
      action: 'NOTE_ADDED',
      resource_type: 'note',
      resource_id: id,
      actor_email: email,
      actor_role: role,
      ip_address: ip,
      user_agent: userAgent,
      details: {
        note_id: note.id,
        is_internal: note.is_internal,
        content_length: content.trim().length
      }
    });

    res.status(201).json({
      success: true,
      message: 'Note appended successfully.',
      data: note
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
