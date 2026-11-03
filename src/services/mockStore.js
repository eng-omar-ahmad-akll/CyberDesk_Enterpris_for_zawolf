// =============================================================================
// CyberDesk Enterprise - High-Fidelity Enterprise In-Memory Data Store
// Provides granular departmental isolation, 4-tier RBAC, and full RLS emulation
// =============================================================================

const { USER_DIRECTORY, ROLES, findUserByEmail } = require('../data/users');
const { SEEDED_TICKETS, SEEDED_NOTES, SEEDED_AUDIT_LOGS, DEPARTMENT_NETWORK_MAP, getDepartmentNetwork } = require('../data/tickets');

function isSameActor(a, b) {
  if (!a || !b) return false;
  if (a.toLowerCase() === b.toLowerCase()) return true;
  const userA = findUserByEmail(a);
  const userB = findUserByEmail(b);
  if (userA && userB) {
    return userA.email.toLowerCase() === userB.email.toLowerCase();
  }
  return false;
}

class MockStore {
  constructor() {
    this.tickets = [
      {
        id: 'c1b48b94-8bf2-4d2b-92ea-e9f807218681',
        ticket_number: 'CYB-1001',
        ticket_id: 'CYB-1001',
        title: 'Core Switch SNMP Buffer Overflow Vulnerability Advisory',
        description: 'Multiple CVE alerts triggered regarding SNMP buffer overflow vulnerability on central switch stack. Patch needed urgently.',
        category: 'Security Incident',
        priority: 'critical',
        status: 'open',
        asset_tag: 'SW-CORE-01',
        asset: 'SW-CORE-01',
        ip_address: '10.100.1.254',
        subnet: '10.100.1.0/24',
        vlan: 'VLAN 100 (CORE-MGMT)',
        department: 'IT Infrastructure',
        created_by: 'victor.stone@cyberdesk.internal',
        submitted_by: 'victor.stone@cyberdesk.internal',
        assigned_to: 'alex.agent@cyberdesk.internal',
        attachments: [
          { name: 'snmp_cve_advisory.pdf', size: 142050, type: 'application/pdf' }
        ],
        created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
        updated_at: new Date(Date.now() - 3600000 * 5).toISOString()
      },
      {
        id: 'f93d4e82-2c63-4ba9-b1d5-bc4943fcf312',
        ticket_number: 'CYB-1002',
        ticket_id: 'CYB-1002',
        title: 'SAP S/4HANA Ledger Lock Failure During Month-End',
        description: 'Finance billing batch processing locked after UEFI update. Requires BitLocker recovery key rotation and database lock clearing.',
        category: 'Software',
        priority: 'high',
        status: 'in_progress',
        asset_tag: 'WS-FIN-044',
        asset: 'WS-FIN-044',
        ip_address: '10.20.10.44',
        subnet: '10.20.10.0/24',
        vlan: 'VLAN 20 (FIN-SEC)',
        department: 'Finance',
        created_by: 'finance.user@cyberdesk.internal',
        submitted_by: 'finance.user@cyberdesk.internal',
        assigned_to: 'alex.agent@cyberdesk.internal',
        attachments: [],
        created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
        updated_at: new Date(Date.now() - 3600000 * 1).toISOString()
      },
      {
        id: 'a71b3e94-9df1-4cc8-83ca-38e918237123',
        ticket_number: 'CYB-1003',
        ticket_id: 'CYB-1003',
        title: 'Ransomware Canary Triggered on File Storage Share',
        description: 'SIEM detected rapid file extension modification pattern in file server share. Automated quarantine active.',
        category: 'Security Incident',
        priority: 'critical',
        status: 'waiting',
        asset_tag: 'NAS-SEC-01',
        asset: 'NAS-SEC-01',
        ip_address: '10.50.100.12',
        subnet: '10.50.100.0/24',
        vlan: 'VLAN 50 (SOC-ISOLATED)',
        department: 'Cyber Security',
        created_by: 'cyber.user@cyberdesk.internal',
        submitted_by: 'cyber.user@cyberdesk.internal',
        assigned_to: 'marcus.secadmin@cyberdesk.internal',
        attachments: [],
        created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
        updated_at: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: 'e28ca019-1234-4bc8-a4de-bb0921938472',
        ticket_number: 'CYB-1004',
        ticket_id: 'CYB-1004',
        title: 'Kubernetes Pod CrashLoopBackOff in Production Payment Gateway',
        description: 'Microservice pod container exiting with OOM code 137. Memory limit adjustment and thread dump inspection required.',
        category: 'Software',
        priority: 'high',
        status: 'open',
        asset_tag: 'K8S-CLUSTER-02',
        asset: 'K8S-CLUSTER-02',
        ip_address: '192.168.50.88',
        subnet: '192.168.50.0/24',
        vlan: 'VLAN 150 (DEV-SANDBOX)',
        department: 'Software Development',
        created_by: 'dev.user@cyberdesk.internal',
        submitted_by: 'dev.user@cyberdesk.internal',
        assigned_to: 'triage.sam@cyberdesk.internal',
        attachments: [],
        created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
        updated_at: new Date(Date.now() - 3600000 * 4).toISOString()
      },
      {
        id: 'b51ea092-7819-4dc8-b1de-aa0918293847',
        ticket_number: 'CYB-1005',
        ticket_id: 'CYB-1005',
        title: 'Warehouse RFID Conveyor Gateway Firmware Desync',
        description: 'Assembly line scanner gateway unresponsive to MQTT telemetry broker. Dispatched local facility technician.',
        category: 'Hardware',
        priority: 'medium',
        status: 'resolved',
        asset_tag: 'OPS-RFID-GW1',
        asset: 'OPS-RFID-GW1',
        ip_address: '172.16.20.15',
        subnet: '172.16.20.0/24',
        vlan: 'VLAN 200 (OT-FACILITIES)',
        department: 'Operations',
        created_by: 'ops.user@cyberdesk.internal',
        submitted_by: 'ops.user@cyberdesk.internal',
        assigned_to: 'triage.chloe@cyberdesk.internal',
        attachments: [],
        created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
        updated_at: new Date(Date.now() - 3600000 * 6).toISOString()
      },
      ...SEEDED_TICKETS
    ];

    this.ticket_notes = [
      {
        id: 'note-001',
        ticket_id: 'c1b48b94-8bf2-4d2b-92ea-e9f807218681',
        ticket_number: 'CYB-1001',
        author_email: 'victor.stone@cyberdesk.internal',
        author: 'victor.stone@cyberdesk.internal',
        author_role: 'team_lead',
        is_internal: false,
        content: 'Reported SNMP advisory to Network Engineering. Switch stack management VIP is currently reachable only via VLAN 100.',
        text: 'Reported SNMP advisory to Network Engineering. Switch stack management VIP is currently reachable only via VLAN 100.',
        created_at: new Date(Date.now() - 3600000 * 4.8).toISOString()
      },
      {
        id: 'note-001-b',
        ticket_id: 'c1b48b94-8bf2-4d2b-92ea-e9f807218681',
        ticket_number: 'CYB-1001',
        author_email: 'marcus.secadmin@cyberdesk.internal',
        author: 'marcus.secadmin@cyberdesk.internal',
        author_role: 'sec_admin',
        is_internal: true,
        content: 'VLAN 100 ACL restricted. SNMP v1/v2c disabled globally on SW-CORE-01; forced SNMPv3 with SHA-256 and AES-128.',
        text: 'VLAN 100 ACL restricted. SNMP v1/v2c disabled globally on SW-CORE-01; forced SNMPv3 with SHA-256 and AES-128.',
        created_at: new Date(Date.now() - 3600000 * 4).toISOString()
      },
      {
        id: 'note-002',
        ticket_id: 'f93d4e82-2c63-4ba9-b1d5-bc4943fcf312',
        ticket_number: 'CYB-1002',
        author_email: 'finance.user@cyberdesk.internal',
        author: 'finance.user@cyberdesk.internal',
        author_role: 'employee',
        is_internal: false,
        content: 'Workstation rebooted into recovery screen. Workstation IP is 10.20.10.44 on FIN-SEC subnet.',
        text: 'Workstation rebooted into recovery screen. Workstation IP is 10.20.10.44 on FIN-SEC subnet.',
        created_at: new Date(Date.now() - 3600000 * 2.8).toISOString()
      },
      {
        id: 'note-002-b',
        ticket_id: 'f93d4e82-2c63-4ba9-b1d5-bc4943fcf312',
        ticket_number: 'CYB-1002',
        author_email: 'elena.rostova@cyberdesk.internal',
        author: 'elena.rostova@cyberdesk.internal',
        author_role: 'team_lead',
        is_internal: false,
        content: 'Supervisor Approval Granted: Verified Alice Morgan is authorized to execute recovery key rotation.',
        text: 'Supervisor Approval Granted: Verified Alice Morgan is authorized to execute recovery key rotation.',
        created_at: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: 'note-002-c',
        ticket_id: 'f93d4e82-2c63-4ba9-b1d5-bc4943fcf312',
        ticket_number: 'CYB-1002',
        author_email: 'alex.agent@cyberdesk.internal',
        author: 'alex.agent@cyberdesk.internal',
        author_role: 'it_support',
        is_internal: true,
        content: 'BitLocker Key ID verified in Azure AD. Temporary unlock password provided over secure Teams session.',
        text: 'BitLocker Key ID verified in Azure AD. Temporary unlock password provided over secure Teams session.',
        created_at: new Date(Date.now() - 3600000 * 1.5).toISOString()
      },
      {
        id: 'note-003',
        ticket_id: 'a71b3e94-9df1-4cc8-83ca-38e918237123',
        ticket_number: 'CYB-1003',
        author_email: 'cyber.user@cyberdesk.internal',
        author: 'cyber.user@cyberdesk.internal',
        author_role: 'employee',
        is_internal: false,
        content: 'Canary token alerted on share \\\\nas-sec-01\\confidential. Noticed suspicious file extension rename.',
        text: 'Canary token alerted on share \\\\nas-sec-01\\confidential. Noticed suspicious file extension rename.',
        created_at: new Date(Date.now() - 3600000 * 7.5).toISOString()
      },
      {
        id: 'note-003-b',
        ticket_id: 'a71b3e94-9df1-4cc8-83ca-38e918237123',
        ticket_number: 'CYB-1003',
        author_email: 'marcus.secadmin@cyberdesk.internal',
        author: 'marcus.secadmin@cyberdesk.internal',
        author_role: 'sec_admin',
        is_internal: true,
        content: 'SOC containment initiated. SMB session severed, source IP 10.50.100.12 quarantined via EDR.',
        text: 'SOC containment initiated. SMB session severed, source IP 10.50.100.12 quarantined via EDR.',
        created_at: new Date(Date.now() - 3600000 * 6.5).toISOString()
      },
      {
        id: 'note-004',
        ticket_id: 'e28ca019-1234-4bc8-a4de-bb0921938472',
        ticket_number: 'CYB-1004',
        author_email: 'dev.user@cyberdesk.internal',
        author: 'dev.user@cyberdesk.internal',
        author_role: 'employee',
        is_internal: false,
        content: 'Payment gateway pod crashing in dev sandbox (192.168.50.88). Memory limit set to 512Mi appears insufficient.',
        text: 'Payment gateway pod crashing in dev sandbox (192.168.50.88). Memory limit set to 512Mi appears insufficient.',
        created_at: new Date(Date.now() - 3600000 * 11).toISOString()
      },
      {
        id: 'note-004-b',
        ticket_id: 'e28ca019-1234-4bc8-a4de-bb0921938472',
        ticket_number: 'CYB-1004',
        author_email: 'triage.sam@cyberdesk.internal',
        author: 'triage.sam@cyberdesk.internal',
        author_role: 'it_support',
        is_internal: true,
        content: 'Updated Helm values to set limits.memory=1024Mi and requested heap dump analysis.',
        text: 'Updated Helm values to set limits.memory=1024Mi and requested heap dump analysis.',
        created_at: new Date(Date.now() - 3600000 * 8).toISOString()
      },
      {
        id: 'note-005',
        ticket_id: 'b51ea092-7819-4dc8-b1de-aa0918293847',
        ticket_number: 'CYB-1005',
        author_email: 'ops.user@cyberdesk.internal',
        author: 'ops.user@cyberdesk.internal',
        author_role: 'employee',
        is_internal: false,
        content: 'Conveyor gateway 172.16.20.15 offline on OT network. Sensor telemetry stopped reporting.',
        text: 'Conveyor gateway 172.16.20.15 offline on OT network. Sensor telemetry stopped reporting.',
        created_at: new Date(Date.now() - 3600000 * 23).toISOString()
      },
      {
        id: 'note-005-b',
        ticket_id: 'b51ea092-7819-4dc8-b1de-aa0918293847',
        ticket_number: 'CYB-1005',
        author_email: 'triage.chloe@cyberdesk.internal',
        author: 'triage.chloe@cyberdesk.internal',
        author_role: 'it_support',
        is_internal: true,
        content: 'Technician power-cycled gateway and reflashed firmware v2.4.1. Telemetry heartbeat restored.',
        text: 'Technician power-cycled gateway and reflashed firmware v2.4.1. Telemetry heartbeat restored.',
        created_at: new Date(Date.now() - 3600000 * 12).toISOString()
      },
      ...SEEDED_NOTES
    ];

    this.audit_logs = [
      {
        id: 'audit-001',
        audit_id: 'AUD-1001',
        action: 'TICKET_CREATED',
        resource_type: 'ticket',
        resource_id: 'CYB-1001',
        target: 'CYB-1001',
        actor_email: 'victor.stone@cyberdesk.internal',
        actor: 'victor.stone@cyberdesk.internal',
        actor_role: 'team_lead',
        role: 'team_lead',
        ip_address: '10.240.1.15',
        user_agent: 'CyberDesk-Browser/2.4',
        details: { department: 'IT Infrastructure', priority: 'critical', asset: 'SW-CORE-01' },
        created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
        timestamp: new Date(Date.now() - 3600000 * 5).toISOString()
      },
      {
        id: 'audit-002',
        audit_id: 'AUD-1002',
        action: 'STATUS_CHANGED',
        resource_type: 'ticket',
        resource_id: 'CYB-1002',
        target: 'CYB-1002',
        actor_email: 'alex.agent@cyberdesk.internal',
        actor: 'alex.agent@cyberdesk.internal',
        actor_role: 'it_support',
        role: 'it_support',
        ip_address: '10.240.1.88',
        user_agent: 'CyberDesk-Browser/2.4',
        details: { old_status: 'open', new_status: 'in_progress', department: 'Finance' },
        created_at: new Date(Date.now() - 3600000 * 1).toISOString(),
        timestamp: new Date(Date.now() - 3600000 * 1).toISOString()
      },
      ...SEEDED_AUDIT_LOGS
    ];

    this.ticketCounter = 2026;
  }

  // ---------------------------------------------------------------------------
  // Granular RBAC Ticket Query
  // ---------------------------------------------------------------------------
  getTickets({ role, email, department, status, priority, category, search }) {
    let results = [...this.tickets];

    // Tier 1: Employee can only see tickets they submitted
    if (role === ROLES.EMPLOYEE) {
      results = results.filter(t => isSameActor(t.created_by || t.submitted_by, email));
    }
    // Tier 2: Team Leader oversees all tickets within their department
    else if (role === ROLES.TEAM_LEAD) {
      results = results.filter(t => (t.department || '').toLowerCase() === (department || '').toLowerCase());
    }
    // Tier 3 & 4 (IT Support & SecAdmin): Global cross-departmental access
    // No role-based restrictive filter applied.

    // Optional Department Filter (for Support/SecAdmin view)
    if (department && department !== 'all' && role !== ROLES.TEAM_LEAD && role !== ROLES.EMPLOYEE) {
      results = results.filter(t => (t.department || '').toLowerCase() === department.toLowerCase());
    }

    if (status && status !== 'all') {
      results = results.filter(t => t.status.toLowerCase() === status.toLowerCase());
    }
    if (priority && priority !== 'all') {
      results = results.filter(t => t.priority.toLowerCase() === priority.toLowerCase());
    }
    if (category && category !== 'all') {
      results = results.filter(t => t.category.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      results = results.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.ticket_number.toLowerCase().includes(q) ||
        t.asset_tag.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        (t.department || '').toLowerCase().includes(q)
      );
    }

    return results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map(ticket => {
      const net = getDepartmentNetwork(ticket.department, ticket.ticket_number || ticket.id);
      const ip_address = ticket.ip_address || net.ip_address;
      const subnet = ticket.subnet || net.subnet;
      const vlan = ticket.vlan || net.vlan;

      const notes = this.ticket_notes.filter(n => {
        if (n.ticket_id !== ticket.id && n.ticket_number !== ticket.ticket_number && n.ticket_id !== ticket.ticket_number) return false;
        // Internal notes hidden from standard employees
        if (role === ROLES.EMPLOYEE && n.is_internal) return false;
        return true;
      });
      return { ...ticket, ip_address, subnet, vlan, notes_count: notes.length };
    });
  }

  getTicketById(id, role, email, department) {
    const ticket = this.tickets.find(t => t.id === id || t.ticket_number === id || t.ticket_id === id);
    if (!ticket) return null;

    const ticketCreator = (ticket.created_by || ticket.submitted_by).toLowerCase();
    const ticketDept = (ticket.department || '').toLowerCase();

    // RLS Enforcement:
    if (role === ROLES.EMPLOYEE && !isSameActor(ticketCreator, email)) {
      const err = new Error('RLS Violation: Unauthorized access to ticket record');
      err.status = 403;
      throw err;
    }

    if (role === ROLES.TEAM_LEAD && ticketDept !== (department || '').toLowerCase()) {
      const err = new Error('Department Isolation Violation: Supervisors cannot inspect records outside their department');
      err.status = 403;
      throw err;
    }

    const net = getDepartmentNetwork(ticket.department, ticket.ticket_number || ticket.id);
    const ip_address = ticket.ip_address || net.ip_address;
    const subnet = ticket.subnet || net.subnet;
    const vlan = ticket.vlan || net.vlan;

    const notes = this.ticket_notes
      .filter(n => n.ticket_id === ticket.id || n.ticket_number === ticket.ticket_number || n.ticket_id === ticket.ticket_number)
      .filter(n => !(role === ROLES.EMPLOYEE && n.is_internal))
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    return { ...ticket, ip_address, subnet, vlan, notes, notes_count: notes.length };
  }

  createTicket(data, role, email, department) {
    const ticketNumber = `CYB-${this.ticketCounter++}`;
    const targetDept = data.department || department || 'Operations';
    const net = getDepartmentNetwork(targetDept, ticketNumber);

    const newTicket = {
      id: `ticket-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      ticket_number: ticketNumber,
      ticket_id: ticketNumber,
      title: data.title,
      description: data.description,
      category: data.category,
      priority: data.priority || 'medium',
      status: 'open',
      asset_tag: data.asset_tag,
      asset: data.asset_tag,
      ip_address: data.ip_address || net.ip_address,
      subnet: data.subnet || net.subnet,
      vlan: data.vlan || net.vlan,
      department: targetDept,
      created_by: email,
      submitted_by: email,
      assigned_to: data.assigned_to || 'Unassigned',
      attachments: Array.isArray(data.attachments) ? data.attachments : [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.tickets.unshift(newTicket);
    return newTicket;
  }

  updateTicketStatus(id, newStatus, role, email, department) {
    // Standard employees cannot modify ticket states
    if (role === ROLES.EMPLOYEE) {
      const err = new Error('Access Denied: Standard employees lack authorization to transition ticket lifecycle states');
      err.status = 403;
      throw err;
    }

    const ticket = this.tickets.find(t => t.id === id || t.ticket_number === id || t.ticket_id === id);
    if (!ticket) {
      const err = new Error('Ticket not found');
      err.status = 404;
      throw err;
    }

    // Team Leads can only update status within their own department
    if (role === ROLES.TEAM_LEAD && (ticket.department || '').toLowerCase() !== (department || '').toLowerCase()) {
      const err = new Error('Department Isolation: Team Leaders cannot modify tickets from other departments');
      err.status = 403;
      throw err;
    }

    const oldStatus = ticket.status;
    ticket.status = newStatus;
    ticket.updated_at = new Date().toISOString();

    return { ticket, oldStatus };
  }

  addNote(ticketId, { content, is_internal }, role, email, department) {
    const ticket = this.tickets.find(t => t.id === ticketId || t.ticket_number === ticketId || t.ticket_id === ticketId);
    if (!ticket) {
      const err = new Error('Ticket not found');
      err.status = 404;
      throw err;
    }

    const ticketCreator = (ticket.created_by || ticket.submitted_by).toLowerCase();
    const ticketDept = (ticket.department || '').toLowerCase();

    // RLS Boundaries
    if (role === ROLES.EMPLOYEE) {
      if (ticketCreator !== email.toLowerCase()) {
        const err = new Error('RLS Violation: Cannot comment on tickets owned by other personnel');
        err.status = 403;
        throw err;
      }
      is_internal = false; // Employees cannot create internal staff notes
    } else if (role === ROLES.TEAM_LEAD) {
      if (ticketDept !== (department || '').toLowerCase()) {
        const err = new Error('Department Isolation: Cannot comment on tickets from other departments');
        err.status = 403;
        throw err;
      }
    }

    const newNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      ticket_id: ticket.id,
      author_email: email,
      author: email,
      author_role: role,
      is_internal: Boolean(is_internal),
      content,
      text: content,
      created_at: new Date().toISOString()
    };

    this.ticket_notes.push(newNote);
    ticket.updated_at = new Date().toISOString();
    return newNote;
  }

  // ---------------------------------------------------------------------------
  // SIEM Audit Logs
  // ---------------------------------------------------------------------------
  getAuditLogs({ role, action, search, limit = 100 }) {
    // Strict SecAdmin exclusivity
    if (role !== ROLES.SEC_ADMIN) {
      const err = new Error('Access Denied: SIEM audit telemetry restricted exclusively to SecAdmin role');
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
        (l.resource_id || '').toLowerCase().includes(q) ||
        (l.actor_email || '').toLowerCase().includes(q) ||
        (l.ip_address || '').includes(q) ||
        JSON.stringify(l.details).toLowerCase().includes(q)
      );
    }

    return logs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, Number(limit));
  }

  addAuditLog(entry) {
    const log = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      audit_id: `AUD-${Date.now().toString().slice(-6)}`,
      action: entry.action,
      resource_type: entry.resource_type || 'system',
      resource_id: entry.resource_id || 'N/A',
      target: entry.resource_id || 'N/A',
      actor_email: entry.actor_email || 'system',
      actor: entry.actor_email || 'system',
      actor_role: entry.actor_role || 'system',
      role: entry.actor_role || 'system',
      ip_address: entry.ip_address || '127.0.0.1',
      user_agent: entry.user_agent || 'Unknown',
      details: entry.details || {},
      created_at: new Date().toISOString(),
      timestamp: new Date().toISOString()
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
