// =============================================================================
// CyberDesk Enterprise - In-Memory High-Fidelity Data Store
// Provides seamless local development & offline fallback with full RLS semantics
// =============================================================================

class MockStore {
  constructor() {
    this.tickets = [
      {
        id: 'c1b48b94-8bf2-4d2b-92ea-e9f807218681',
        ticket_number: 'CYB-1001',
        title: 'Critical Firmware Exploit Advisory on Core Switch',
        description: 'Multiple CVE alerts triggered regarding SNMP buffer overflow vulnerability on central switch stack. Patch needed urgently.',
        category: 'Security Incident',
        priority: 'critical',
        status: 'open',
        asset_tag: 'SW-CORE-01',
        created_by: 'marcus.secadmin@cyberdesk.internal',
        assigned_to: 'alex.agent@cyberdesk.internal',
        attachments: [
          { name: 'snmp_cve_advisory.pdf', size: 142050, type: 'application/pdf' }
        ],
        created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
        updated_at: new Date(Date.now() - 3600000 * 4).toISOString()
      },
      {
        id: 'f93d4e82-2c63-4ba9-b1d5-bc4943fcf312',
        ticket_number: 'CYB-1002',
        title: 'Workstation BitLocker Recovery Required',
        description: 'User laptop locked after UEFI update. Requires BitLocker recovery key rotation and TPM attest check.',
        category: 'Hardware',
        priority: 'high',
        status: 'in_progress',
        asset_tag: 'WS-FIN-044',
        created_by: 'jane.employee@cyberdesk.internal',
        assigned_to: 'alex.agent@cyberdesk.internal',
        attachments: [],
        created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
        updated_at: new Date(Date.now() - 3600000 * 1).toISOString()
      },
      {
        id: 'a71b3e94-9df1-4cc8-83ca-38e918237123',
        ticket_number: 'CYB-1003',
        title: 'VPN Gateway MFA Timeout for Engineering Group',
        description: 'Radius server intermittent timeouts during Okta push verifications on WireGuard gateway.',
        category: 'Network',
        priority: 'medium',
        status: 'waiting',
        asset_tag: 'VPN-GW-EAST',
        created_by: 'alex.agent@cyberdesk.internal',
        assigned_to: 'alex.agent@cyberdesk.internal',
        attachments: [],
        created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
        updated_at: new Date(Date.now() - 3600000 * 3).toISOString()
      },
      {
        id: 'e28ca019-1234-4bc8-a4de-bb0921938472',
        ticket_number: 'CYB-1004',
        title: 'Cloud Sandbox IAM Role Least Privilege Audit',
        description: 'Temporary administrator role assigned to staging microservice expired. Downgrade to read-only replica access.',
        category: 'Access Provisioning',
        priority: 'low',
        status: 'resolved',
        asset_tag: 'AWS-IAM-SEC',
        created_by: 'marcus.secadmin@cyberdesk.internal',
        assigned_to: 'marcus.secadmin@cyberdesk.internal',
        attachments: [],
        created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
        updated_at: new Date(Date.now() - 3600000 * 12).toISOString()
      }
    ];

    this.ticket_notes = [
      {
        id: 'note-001',
        ticket_id: 'c1b48b94-8bf2-4d2b-92ea-e9f807218681',
        author_email: 'marcus.secadmin@cyberdesk.internal',
        author_role: 'sec_admin',
        is_internal: true,
        content: 'Isolated VLAN 40 to contain broadcast discovery packets while testing OEM firmware patch.',
        created_at: new Date(Date.now() - 3600000 * 3).toISOString()
      },
      {
        id: 'note-002',
        ticket_id: 'f93d4e82-2c63-4ba9-b1d5-bc4943fcf312',
        author_email: 'alex.agent@cyberdesk.internal',
        author_role: 'it_agent',
        is_internal: false,
        content: 'Verifying user identity via corporate directory video confirmation before releasing TPM unlock key.',
        created_at: new Date(Date.now() - 3600000 * 1).toISOString()
      }
    ];

    this.audit_logs = [
      {
        id: 'audit-001',
        action: 'TICKET_CREATED',
        resource_type: 'ticket',
        resource_id: 'CYB-1001',
        actor_email: 'marcus.secadmin@cyberdesk.internal',
        actor_role: 'sec_admin',
        ip_address: '10.240.1.15',
        user_agent: 'CyberDesk-Browser/2.4',
        details: { priority: 'critical', category: 'Security Incident', asset: 'SW-CORE-01' },
        created_at: new Date(Date.now() - 3600000 * 4).toISOString()
      },
      {
        id: 'audit-002',
        action: 'NOTE_ADDED',
        resource_type: 'note',
        resource_id: 'CYB-1001',
        actor_email: 'marcus.secadmin@cyberdesk.internal',
        actor_role: 'sec_admin',
        ip_address: '10.240.1.15',
        user_agent: 'CyberDesk-Browser/2.4',
        details: { is_internal: true, note_length: 86 },
        created_at: new Date(Date.now() - 3600000 * 3).toISOString()
      },
      {
        id: 'audit-003',
        action: 'STATUS_CHANGED',
        resource_type: 'ticket',
        resource_id: 'CYB-1002',
        actor_email: 'alex.agent@cyberdesk.internal',
        actor_role: 'it_agent',
        ip_address: '10.240.1.88',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        details: { old_status: 'open', new_status: 'in_progress' },
        created_at: new Date(Date.now() - 3600000 * 1).toISOString()
      }
    ];

    this.ticketCounter = 1005;
  }

  // Retrieve tickets with RLS checks
  getTickets({ role, email, status, priority, category, search }) {
    let results = [...this.tickets];

    // RLS: Employee can ONLY view tickets they created
    if (role === 'employee') {
      results = results.filter(t => t.created_by.toLowerCase() === email.toLowerCase());
    }

    if (status && status !== 'all') {
      results = results.filter(t => t.status === status);
    }
    if (priority && priority !== 'all') {
      results = results.filter(t => t.priority === priority);
    }
    if (category && category !== 'all') {
      results = results.filter(t => t.category === category);
    }
    if (search) {
      const q = search.toLowerCase();
      results = results.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.ticket_number.toLowerCase().includes(q) ||
        t.asset_tag.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    }

    // Attach filtered notes for each ticket according to RLS
    return results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map(ticket => {
      const notes = this.ticket_notes.filter(n => {
        if (n.ticket_id !== ticket.id) return false;
        // RLS: Employee cannot see internal notes
        if (role === 'employee' && n.is_internal) return false;
        return true;
      });
      return { ...ticket, notes_count: notes.length };
    });
  }

  getTicketById(id, role, email) {
    const ticket = this.tickets.find(t => t.id === id || t.ticket_number === id);
    if (!ticket) return null;

    // RLS Enforcement
    if (role === 'employee' && ticket.created_by.toLowerCase() !== email.toLowerCase()) {
      const err = new Error('RLS Violation: Unauthorized access to ticket record');
      err.status = 403;
      throw err;
    }

    const notes = this.ticket_notes
      .filter(n => n.ticket_id === ticket.id)
      .filter(n => !(role === 'employee' && n.is_internal))
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    return { ...ticket, notes };
  }

  createTicket(data, role, email) {
    const ticketNumber = `CYB-${this.ticketCounter++}`;
    const newTicket = {
      id: crypto.randomUUID ? crypto.randomUUID() : `mock-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ticket_number: ticketNumber,
      title: data.title,
      description: data.description,
      category: data.category,
      priority: data.priority || 'medium',
      status: 'open',
      asset_tag: data.asset_tag,
      created_by: email,
      assigned_to: data.assigned_to || null,
      attachments: Array.isArray(data.attachments) ? data.attachments : [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.tickets.unshift(newTicket);
    return newTicket;
  }

  updateTicketStatus(id, newStatus, role, email) {
    // RLS Check: Employees cannot modify ticket state
    if (role === 'employee') {
      const err = new Error('Access Denied: Employees lack authorization to modify ticket states');
      err.status = 403;
      throw err;
    }

    const ticket = this.tickets.find(t => t.id === id || t.ticket_number === id);
    if (!ticket) {
      const err = new Error('Ticket not found');
      err.status = 404;
      throw err;
    }

    const oldStatus = ticket.status;
    ticket.status = newStatus;
    ticket.updated_at = new Date().toISOString();

    return { ticket, oldStatus };
  }

  addNote(ticketId, { content, is_internal }, role, email) {
    const ticket = this.tickets.find(t => t.id === ticketId || t.ticket_number === ticketId);
    if (!ticket) {
      const err = new Error('Ticket not found');
      err.status = 404;
      throw err;
    }

    // RLS Check
    if (role === 'employee') {
      if (ticket.created_by.toLowerCase() !== email.toLowerCase()) {
        const err = new Error('RLS Violation: Cannot comment on tickets owned by other personnel');
        err.status = 403;
        throw err;
      }
      // Employees cannot create internal notes
      is_internal = false;
    }

    const newNote = {
      id: crypto.randomUUID ? crypto.randomUUID() : `note-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      ticket_id: ticket.id,
      author_email: email,
      author_role: role,
      is_internal: Boolean(is_internal),
      content,
      created_at: new Date().toISOString()
    };

    this.ticket_notes.push(newNote);
    ticket.updated_at = new Date().toISOString();
    return newNote;
  }

  getAuditLogs({ role, action, search, limit = 100 }) {
    // RLS: Only SecAdmin can view audit logs
    if (role !== 'sec_admin') {
      const err = new Error('Access Denied: SIEM audit logs restricted to SecAdmin role');
      err.status = 403;
      throw err;
    }

    let logs = [...this.audit_logs];
    if (action && action !== 'all') {
      logs = logs.filter(l => l.action === action);
    }
    if (search) {
      const q = search.toLowerCase();
      logs = logs.filter(l =>
        l.action.toLowerCase().includes(q) ||
        l.resource_id.toLowerCase().includes(q) ||
        l.actor_email.toLowerCase().includes(q) ||
        l.ip_address.includes(q) ||
        JSON.stringify(l.details).toLowerCase().includes(q)
      );
    }

    return logs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, Number(limit));
  }

  addAuditLog(entry) {
    const log = {
      id: crypto.randomUUID ? crypto.randomUUID() : `audit-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      action: entry.action,
      resource_type: entry.resource_type || 'system',
      resource_id: entry.resource_id || 'N/A',
      actor_email: entry.actor_email || 'anonymous',
      actor_role: entry.actor_role || 'system',
      ip_address: entry.ip_address || '127.0.0.1',
      user_agent: entry.user_agent || 'Unknown',
      details: entry.details || {},
      created_at: new Date().toISOString()
    };
    this.audit_logs.unshift(log);
    return log;
  }

  getTelemetry() {
    const total = this.tickets.length;
    const openCount = this.tickets.filter(t => t.status === 'open').length;
    const inProgressCount = this.tickets.filter(t => t.status === 'in_progress').length;
    const resolvedCount = this.tickets.filter(t => t.status === 'resolved' || t.status === 'closed').length;
    const criticalCount = this.tickets.filter(t => t.priority === 'critical' && t.status !== 'resolved' && t.status !== 'closed').length;
    const securityIncidents = this.tickets.filter(t => t.category === 'Security Incident').length;

    return {
      total,
      openCount,
      inProgressCount,
      resolvedCount,
      criticalCount,
      securityIncidents,
      totalAuditLogs: this.audit_logs.length
    };
  }
}

const mockStore = new MockStore();
module.exports = mockStore;

