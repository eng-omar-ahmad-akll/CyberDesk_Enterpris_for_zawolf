// =============================================================================
// CyberDesk Enterprise - Tickets REST API Controller & Routes
// =============================================================================

const express = require('express');
const router = express.Router();
const db = require('../config/supabase');
const { requireRole } = require('../middleware/auth');
const {
  ticketSubmissionLimiter,
  validateTicketPayload,
  validateStatusPayload
} = require('../middleware/security');

/**
 * GET /api/tickets
 * Query Params: status, priority, category, search
 * Access: Authenticated users (RLS scopes Employees to only tickets they created)
 */
router.get('/', async (req, res, next) => {
  try {
    const { status, priority, category, search } = req.query;
    const { role, email } = req.user;

    const tickets = await db.getTickets({
      role,
      email,
      status,
      priority,
      category,
      search
    });

    res.json({
      success: true,
      count: tickets.length,
      data: tickets
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/tickets/:id
 * Retrieve a single ticket and its associated notes
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, email } = req.user;

    const ticket = await db.getTicketById(id, role, email);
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
 * Create a new ticket with strict asset tag regex validation and SIEM logging
 */
router.post(
  '/',
  ticketSubmissionLimiter,
  validateTicketPayload,
  async (req, res, next) => {
    try {
      const { role, email, ip, userAgent } = req.user;
      const { title, description, category, priority, asset_tag, department, attachments, assigned_to } = req.body;

      const newTicket = await db.createTicket(
        {
          title,
          description,
          category,
          priority: priority || 'medium',
          asset_tag,
          department: department || 'IT Operations',
          attachments: attachments || [],
          assigned_to
        },
        role,
        email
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
          category: newTicket.category,
          priority: newTicket.priority,
          asset_tag: newTicket.asset_tag,
          attachments_count: (newTicket.attachments || []).length
        }
      });

      res.status(201).json({
        success: true,
        message: 'Ticket successfully created and registered in triage queue.',
        data: newTicket
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * PATCH /api/tickets/:id/status
 * Transition ticket status (Open -> In Progress -> Waiting -> Resolved -> Closed)
 * Restricted to: IT Agent and SecAdmin
 */
router.patch(
  '/:id/status',
  requireRole('it_agent', 'sec_admin'),
  validateStatusPayload,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const { role, email, ip, userAgent } = req.user;

      const { ticket, oldStatus } = await db.updateTicketStatus(id, status, role, email);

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
          asset_tag: ticket.asset_tag
        }
      });

      res.json({
        success: true,
        message: `Ticket status successfully updated to ${status}.`,
        data: ticket
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * POST /api/tickets/:id/notes
 * Add internal or public triage note to a ticket
 */
router.post('/:id/notes', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content, is_internal } = req.body;
    const { role, email, ip, userAgent } = req.user;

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
        is_internal: Boolean(is_internal)
      },
      role,
      email
    );

    // Record Audit Log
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
