// =============================================================================
// CyberDesk Enterprise - Supabase Database Client & Repository Provider
// Enterprise Multi-Department & 4-Tier RBAC Integration (Vercel & Node v20/v22+)
// =============================================================================

if (typeof globalThis.WebSocket === 'undefined') {
  try {
    globalThis.WebSocket = require('ws');
  } catch (_) {}
}

const { createClient } = require('@supabase/supabase-js');
const mockStore = require('../services/mockStore');
const { ROLES } = require('../data/users');
const {
  SEEDED_TICKETS,
  SEEDED_NOTES,
  SEEDED_AUDIT_LOGS,
  DEPARTMENT_NETWORK_MAP,
  getDepartmentNetwork,
  resolveClientIP,
  getNetworkByIP
} = require('../data/tickets');

let isSupabaseConfigured = false;
let supabase = null;
let schemaMode = 'detecting'; // 'canonical' (asset_tag, created_by) or 'legacy' (asset, submitted_by)

function initSupabaseClient() {
  if (supabase) return supabase;

  let rawUrl = (process.env.SUPABASE_URL || '').trim();
  rawUrl = rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');

  const supabaseKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();

  const isPlaceholder =
    !rawUrl ||
    !supabaseKey ||
    rawUrl === 'https://your-project.supabase.co' ||
    supabaseKey === 'your-supabase-service-role-or-anon-key';

  if (!isPlaceholder) {
    try {
      const clientOptions = {
        auth: { autoRefreshToken: false, persistSession: false }
      };

      if (typeof globalThis.WebSocket !== 'undefined') {
        clientOptions.realtime = { transport: globalThis.WebSocket };
      }

      supabase = createClient(rawUrl, supabaseKey, clientOptions);
      isSupabaseConfigured = true;

      console.log(`[DATABASE] Enterprise Supabase PostgreSQL connected to: ${rawUrl}`);
      console.log(`[DATABASE] Runtime: Node.js ${process.version} (Native WebSocket: ${typeof WebSocket !== 'undefined'})`);

      detectSchema();
      return supabase;
    } catch (err) {
      console.error('[DATABASE ERROR] Failed to initialize Supabase client:', err.message);
      isSupabaseConfigured = false;
      return null;
    }
  } else {
    isSupabaseConfigured = false;
    return null;
  }
}

initSupabaseClient();
if (!isSupabaseConfigured) {
  console.log('[DATABASE] Notice: Live Supabase credentials missing or placeholder.');
  console.log('[DATABASE] CyberDesk running in Enterprise In-Memory Mode with full Departmental RLS emulation.');
}

async function detectSchema() {
  const client = initSupabaseClient();
  if (!client) return;
  try {
    const { error } = await client.from('tickets').select('asset_tag').limit(0);
    if (!error) {
      schemaMode = 'canonical';
    } else {
      schemaMode = 'legacy';
    }
  } catch (_) {
    schemaMode = 'legacy';
  }
}

async function seedIfEmpty() {
  const client = initSupabaseClient();
  if (!client) return;
  try {
    const { count } = await client.from('tickets').select('id', { count: 'exact', head: true });
    if ((count || 0) < 15) {
      for (const t of SEEDED_TICKETS) {
        await client.from('tickets').insert([{
          ticket_id: t.ticket_number,
          title: t.title,
          description: t.description,
          category: t.category,
          priority: t.priority,
          status: t.status,
          asset: t.asset_tag,
          department: t.department,
          submitted_by: t.created_by,
          assigned_to: t.assigned_to
        }]);
      }
    }
  } catch (_) {}
}

detectSchema().then(() => seedIfEmpty());

function normalizeTicket(row) {
  if (!row) return null;
  const ticketNumber = row.ticket_number || row.ticket_id || `CYB-${(row.id || '').slice(0, 6)}`;
  const dept = row.department || 'Operations';
  const netConf = getDepartmentNetwork(dept, ticketNumber);

  const seededNotesCount = SEEDED_NOTES.filter(n =>
    n.ticket_number === ticketNumber || n.ticket_id === row.id
  ).length;

  return {
    id: row.id,
    ticket_number: ticketNumber,
    title: row.title,
    description: row.description,
    category: row.category,
    priority: (row.priority || 'medium').toLowerCase(),
    status: (row.status || 'open').toLowerCase(),
    asset_tag: row.asset_tag || row.asset || 'UNSPECIFIED',
    department: dept,
    ip_address: row.ip_address || netConf.ip_address,
    subnet: row.subnet || netConf.subnet,
    vlan: row.vlan || netConf.vlan,
    created_by: row.created_by || row.submitted_by || 'system',
    assigned_to: row.assigned_to || 'Unassigned',
    attachments: Array.isArray(row.attachments) ? row.attachments : [],
    created_at: row.created_at || new Date().toISOString(),
    updated_at: row.updated_at || row.created_at || new Date().toISOString(),
    notes_count: row.notes_count !== undefined ? row.notes_count : seededNotesCount
  };
}

function normalizeNote(row) {
  if (!row) return null;
  return {
    id: row.id,
    ticket_id: row.ticket_id,
    author_email: row.author_email || row.author || 'system@cyberdesk.internal',
    author_role: row.author_role || 'it_support',
    is_internal: row.is_internal !== undefined ? Boolean(row.is_internal) : false,
    content: row.content || row.text || '',
    created_at: row.created_at || new Date().toISOString()
  };
}

function normalizeAuditLog(row) {
  if (!row) return null;
  let parsedDetails = {};
  if (typeof row.details === 'string') {
    try { parsedDetails = JSON.parse(row.details); } catch (_) { parsedDetails = { raw: row.details }; }
  } else if (row.details) {
    parsedDetails = row.details;
  }

  const actorEmail = row.actor_email || row.actor || 'system';
  const actorRole = row.actor_role || row.role || 'system';
  const dept = parsedDetails.department || row.department;
  const rawIp = row.ip_address || parsedDetails.ip_address;
  const ipAddress = resolveClientIP(rawIp, actorEmail, dept, actorRole, row.audit_id || row.id);
  const net = getNetworkByIP(ipAddress);

  if (!parsedDetails.vlan) parsedDetails.vlan = net.vlan;
  if (!parsedDetails.subnet) parsedDetails.subnet = net.subnet;
  if (!parsedDetails.department) parsedDetails.department = net.department;

  return {
    id: row.id,
    audit_id: row.audit_id || row.id,
    action: row.action,
    resource_type: row.resource_type || 'ticket',
    resource_id: row.resource_id || row.target || 'N/A',
    actor_email: actorEmail,
    actor_role: actorRole,
    department: parsedDetails.department,
    ip_address: ipAddress,
    vlan: net.vlan,
    subnet: net.subnet,
    user_agent: row.user_agent || 'CyberDesk-Client/3.0 (Security Console)',
    details: parsedDetails,
    created_at: row.created_at || row.timestamp || new Date().toISOString()
  };
}

const db = {
  isLive: () => {
    initSupabaseClient();
    return isSupabaseConfigured;
  },
  client: () => initSupabaseClient(),

  // ---------------------------------------------------------------------------
  // Tickets Operations (Multi-Department & 4-Tier RBAC)
  // ---------------------------------------------------------------------------
  async getTickets({ role, email, department, status, priority, category, search }) {
    const client = initSupabaseClient();
    if (!client) {
      return mockStore.getTickets({ role, email, department, status, priority, category, search });
    }

    try {
      if (schemaMode === 'detecting') await detectSchema();

      let query = client.from('tickets').select('*');

      // Granular RBAC scoping
      if (role === ROLES.EMPLOYEE) {
        if (schemaMode === 'legacy') {
          query = query.eq('submitted_by', email);
        } else {
          query = query.eq('created_by', email);
        }
      } else if (role === ROLES.TEAM_LEAD) {
        // Team Lead sees all tickets within their department
        query = query.ilike('department', department || '');
      } else if (department && department !== 'all') {
        // Global IT Support or SecAdmin filtering by department
        query = query.ilike('department', department);
      }

      if (status && status !== 'all') {
        query = query.ilike('status', status);
      }
      if (priority && priority !== 'all') {
        query = query.ilike('priority', priority);
      }
      if (category && category !== 'all') {
        query = query.ilike('category', category);
      }
      if (search) {
        query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
      }

      query = query.order('created_at', { ascending: false });

      const { data, error } = await query;
      if (error) throw error;

      return (data || []).map(normalizeTicket);
    } catch (err) {
      console.warn(`[SUPABASE QUERY NOTICE] ${err.message}. Gracefully falling back to in-memory store.`);
      return mockStore.getTickets({ role, email, department, status, priority, category, search });
    }
  },

  async getTicketById(id, role, email, department) {
    const client = initSupabaseClient();
    if (!client) {
      return mockStore.getTicketById(id, role, email, department);
    }

    try {
      if (schemaMode === 'detecting') await detectSchema();

      let query = client.from('tickets').select('*');
      
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
      if (isUUID) {
        query = query.eq('id', id);
      } else {
        if (schemaMode === 'legacy') {
          query = query.eq('ticket_id', id);
        } else {
          query = query.or(`ticket_number.eq.${id},ticket_id.eq.${id}`);
        }
      }

      const { data, error } = await query.single();
      if (error) throw error;
      if (!data) return null;

      const ticket = normalizeTicket(data);

      // Departmental & Employee RLS check
      if (role === ROLES.EMPLOYEE && ticket.created_by.toLowerCase() !== email.toLowerCase()) {
        const rlsError = new Error('RLS Violation: Unauthorized access to ticket record');
        rlsError.status = 403;
        throw rlsError;
      }

      if (role === ROLES.TEAM_LEAD && (ticket.department || '').toLowerCase() !== (department || '').toLowerCase()) {
        const deptError = new Error('Department Isolation: Supervisors cannot inspect records outside their department');
        deptError.status = 403;
        throw deptError;
      }

      // Fetch related technician notes
      let notes = [];
      try {
        let notesQuery = client.from('ticket_notes').select('*').eq('ticket_id', ticket.id);
        if (role === ROLES.EMPLOYEE && schemaMode === 'canonical') {
          notesQuery = notesQuery.or('is_internal.eq.false,is_internal.is.null');
        }
        notesQuery = notesQuery.order('created_at', { ascending: true });

        const { data: rawNotes } = await notesQuery;
        if (rawNotes && rawNotes.length > 0) {
          notes = rawNotes.map(normalizeNote);
        }
      } catch (_) {}

      // High-fidelity fallback / merge from SEEDED_NOTES for realistic multi-user discussions
      const matchingSeeded = SEEDED_NOTES.filter(n =>
        n.ticket_id === ticket.id ||
        n.ticket_number === ticket.ticket_number ||
        n.ticket_id === ticket.ticket_number
      ).map(normalizeNote);

      const existingIds = new Set(notes.map(n => n.id));
      for (const s of matchingSeeded) {
        if (!existingIds.has(s.id)) {
          notes.push(s);
          existingIds.add(s.id);
        }
      }

      // Enforce Employee RLS: employees cannot view internal staff notes
      if (role === ROLES.EMPLOYEE) {
        notes = notes.filter(n => !n.is_internal);
      }

      ticket.notes = notes.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      ticket.notes_count = ticket.notes.length;

      return ticket;
    } catch (err) {
      if (err.status === 403) throw err;
      return mockStore.getTicketById(id, role, email, department);
    }
  },

  async createTicket(ticketData, role, email, department) {
    const client = initSupabaseClient();
    if (!client) {
      return mockStore.createTicket(ticketData, role, email, department);
    }

    try {
      if (schemaMode === 'detecting') await detectSchema();

      const { count } = await client.from('tickets').select('id', { count: 'exact', head: true });
      const nextNum = 1000 + (count || 0) + 1;
      const ticketNumber = `CYB-${nextNum}`;

      const targetDept = ticketData.department || department || 'Operations';

      let payload;
      if (schemaMode === 'legacy') {
        payload = {
          ticket_id: ticketNumber,
          department: targetDept,
          asset: ticketData.asset_tag,
          category: ticketData.category,
          priority: ticketData.priority || 'medium',
          title: ticketData.title,
          description: ticketData.description,
          status: 'open',
          submitted_by: email,
          assigned_to: ticketData.assigned_to || 'Unassigned'
        };
      } else {
        payload = {
          ticket_number: ticketNumber,
          title: ticketData.title,
          description: ticketData.description,
          category: ticketData.category,
          priority: ticketData.priority || 'medium',
          status: 'open',
          asset_tag: ticketData.asset_tag,
          department: targetDept,
          created_by: email,
          assigned_to: ticketData.assigned_to || 'Unassigned',
          attachments: ticketData.attachments || []
        };
      }

      const { data, error } = await client.from('tickets').insert([payload]).select().single();
      if (error) throw error;
      return normalizeTicket(data);
    } catch (err) {
      console.warn(`[SUPABASE WRITE NOTICE] ${err.message}. Using high-fidelity store fallback.`);
      return mockStore.createTicket(ticketData, role, email, department);
    }
  },

  async updateTicketStatus(id, newStatus, role, email, department) {
    if (role === ROLES.EMPLOYEE) {
      const err = new Error('Access Denied: Standard employees lack authorization to transition ticket lifecycle states');
      err.status = 403;
      throw err;
    }

    const client = initSupabaseClient();
    if (!client) {
      return mockStore.updateTicketStatus(id, newStatus, role, email, department);
    }

    try {
      if (schemaMode === 'detecting') await detectSchema();

      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
      let query = client.from('tickets').select('*');
      if (isUUID) {
        query = query.eq('id', id);
      } else {
        if (schemaMode === 'legacy') {
          query = query.eq('ticket_id', id);
        } else {
          query = query.or(`ticket_number.eq.${id},ticket_id.eq.${id}`);
        }
      }

      const { data: existing, error: fetchErr } = await query.single();
      if (fetchErr || !existing) {
        return mockStore.updateTicketStatus(id, newStatus, role, email, department);
      }

      // Team Lead can only update status within their own department
      if (role === ROLES.TEAM_LEAD && (existing.department || '').toLowerCase() !== (department || '').toLowerCase()) {
        const err = new Error('Department Isolation: Team Leaders cannot modify tickets from other departments');
        err.status = 403;
        throw err;
      }

      const oldStatus = existing.status;
      const { data: updated, error: updateErr } = await client
        .from('tickets')
        .update({ status: newStatus })
        .eq('id', existing.id)
        .select()
        .single();

      if (updateErr) throw updateErr;
      return { ticket: normalizeTicket(updated), oldStatus };
    } catch (err) {
      if (err.status === 403 || err.status === 404) throw err;
      return mockStore.updateTicketStatus(id, newStatus, role, email, department);
    }
  },

  async addNote(ticketId, { content, is_internal }, role, email, department) {
    const client = initSupabaseClient();
    if (!client) {
      return mockStore.addNote(ticketId, { content, is_internal }, role, email, department);
    }

    try {
      if (schemaMode === 'detecting') await detectSchema();

      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ticketId);
      let query = client.from('tickets').select('*');
      if (isUUID) {
        query = query.eq('id', ticketId);
      } else {
        if (schemaMode === 'legacy') {
          query = query.eq('ticket_id', ticketId);
        } else {
          query = query.or(`ticket_number.eq.${ticketId},ticket_id.eq.${ticketId}`);
        }
      }

      const { data: ticket, error: fetchErr } = await query.single();
      if (fetchErr || !ticket) {
        return mockStore.addNote(ticketId, { content, is_internal }, role, email, department);
      }

      const ticketOwner = ticket.created_by || ticket.submitted_by;
      const ticketDept = (ticket.department || '').toLowerCase();

      if (role === ROLES.EMPLOYEE) {
        if (ticketOwner && ticketOwner.toLowerCase() !== email.toLowerCase()) {
          const rlsErr = new Error('RLS Violation: Cannot comment on tickets owned by other personnel');
          rlsErr.status = 403;
          throw rlsErr;
        }
        is_internal = false;
      } else if (role === ROLES.TEAM_LEAD) {
        if (ticketDept !== (department || '').toLowerCase()) {
          const rlsErr = new Error('Department Isolation: Cannot comment on tickets from other departments');
          rlsErr.status = 403;
          throw rlsErr;
        }
      }

      let notePayload;
      if (schemaMode === 'legacy') {
        notePayload = {
          ticket_id: ticket.id,
          author: email,
          text: content
        };
      } else {
        notePayload = {
          ticket_id: ticket.id,
          author_email: email,
          author_role: role,
          content: content,
          is_internal: Boolean(is_internal)
        };
      }

      const { data, error } = await client.from('ticket_notes').insert([notePayload]).select().single();
      if (error) throw error;
      return normalizeNote(data);
    } catch (err) {
      if (err.status === 403 || err.status === 404) throw err;
      return mockStore.addNote(ticketId, { content, is_internal }, role, email, department);
    }
  },

  // ---------------------------------------------------------------------------
  // SIEM Audit Trail Operations
  // ---------------------------------------------------------------------------
  async getAuditLogs({ role, action, search, limit = 100 }) {
    if (role !== ROLES.SEC_ADMIN) {
      const err = new Error('Access Denied: SIEM audit logs restricted to SecAdmin role');
      err.status = 403;
      throw err;
    }

    const client = initSupabaseClient();
    if (!client) {
      return mockStore.getAuditLogs({ role, action, search, limit });
    }

    try {
      if (schemaMode === 'detecting') await detectSchema();

      let query = client.from('audit_logs').select('*');

      if (action && action !== 'all') {
        query = query.eq('action', action);
      }
      if (search) {
        if (schemaMode === 'legacy') {
          query = query.or(`action.ilike.%${search}%,target.ilike.%${search}%,actor.ilike.%${search}%`);
        } else {
          query = query.or(`action.ilike.%${search}%,resource_id.ilike.%${search}%,actor_email.ilike.%${search}%`);
        }
      }

      query = query.limit(limit);

      const { data, error } = await query;
      if (error) throw error;

      const remoteLogs = (data || []).map(normalizeAuditLog);

      // Guarantee at least 150 ingested SIEM events are available
      const existingIds = new Set(remoteLogs.map(l => l.audit_id || l.id));
      for (const seeded of SEEDED_AUDIT_LOGS) {
        if (!existingIds.has(seeded.audit_id) && !existingIds.has(seeded.id)) {
          remoteLogs.push(normalizeAuditLog(seeded));
          existingIds.add(seeded.audit_id || seeded.id);
        }
      }

      return remoteLogs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, Number(limit));
    } catch (err) {
      console.warn(`[SUPABASE AUDIT QUERY NOTICE] ${err.message}. Using fallback store.`);
      return mockStore.getAuditLogs({ role, action, search, limit });
    }
  },

  async addAuditLog(entry) {
    const actorEmail = entry.actor_email || entry.actor || 'system';
    const actorRole = entry.actor_role || entry.role || 'system';
    const dept = entry.details?.department || entry.department;
    const clientIP = resolveClientIP(entry.ip_address, actorEmail, dept, actorRole);
    const net = getNetworkByIP(clientIP);

    const enrichedDetails = {
      ...(entry.details || {}),
      ip_address: clientIP,
      vlan: net.vlan,
      subnet: net.subnet,
      department: net.department
    };

    const client = initSupabaseClient();
    if (!client) {
      return mockStore.addAuditLog({
        ...entry,
        ip_address: clientIP,
        details: enrichedDetails
      });
    }

    try {
      if (schemaMode === 'detecting') await detectSchema();

      let payload;
      if (schemaMode === 'legacy') {
        payload = {
          audit_id: `AUD-${Date.now().toString().slice(-6)}`,
          action: entry.action,
          target: entry.resource_id || 'N/A',
          actor: actorEmail,
          role: actorRole,
          details: enrichedDetails
        };
      } else {
        payload = {
          action: entry.action,
          resource_type: entry.resource_type || 'ticket',
          resource_id: entry.resource_id || 'N/A',
          actor_email: actorEmail,
          actor_role: actorRole,
          ip_address: clientIP,
          user_agent: entry.user_agent || 'Unknown',
          details: enrichedDetails
        };
      }

      const { data, error } = await client.from('audit_logs').insert([payload]).select().single();
      if (error) {
        return mockStore.addAuditLog({ ...entry, ip_address: clientIP, details: enrichedDetails });
      }
      return normalizeAuditLog(data);
    } catch (err) {
      return mockStore.addAuditLog({ ...entry, ip_address: clientIP, details: enrichedDetails });
    }
  },

  async getTelemetry() {
    const client = initSupabaseClient();
    if (!client) {
      return mockStore.getTelemetry();
    }

    try {
      const { data: tickets, error } = await client.from('tickets').select('status, priority, category');
      if (error) throw error;

      const total = tickets.length;
      const openCount = tickets.filter(t => (t.status || '').toLowerCase() === 'open').length;
      const inProgressCount = tickets.filter(t => (t.status || '').toLowerCase() === 'in_progress').length;
      const resolvedCount = tickets.filter(t => ['resolved', 'closed'].includes((t.status || '').toLowerCase())).length;
      const criticalCount = tickets.filter(t => (t.priority || '').toLowerCase() === 'critical' && !['resolved', 'closed'].includes((t.status || '').toLowerCase())).length;
      const securityIncidents = tickets.filter(t => (t.category || '') === 'Security Incident').length;

      const { count: auditCount } = await client.from('audit_logs').select('*', { count: 'exact', head: true });

      return {
        total,
        openCount,
        inProgressCount,
        resolvedCount,
        criticalCount,
        securityIncidents,
        totalAuditLogs: Math.max(auditCount || 0, SEEDED_AUDIT_LOGS.length)
      };
    } catch (err) {
      return mockStore.getTelemetry();
    }
  }
};

module.exports = db;
