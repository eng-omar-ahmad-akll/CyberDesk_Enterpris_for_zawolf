// =============================================================================
// CyberDesk Enterprise - Supabase Database Client & Repository Provider
// Optimized for Vercel Serverless Functions & Standalone Node.js v20/v22+
// =============================================================================

// Polyfill global WebSocket for environments where globalThis.WebSocket is not defined
if (typeof globalThis.WebSocket === 'undefined') {
  try {
    globalThis.WebSocket = require('ws');
  } catch (_) {
    // Optional fallback
  }
}

const { createClient } = require('@supabase/supabase-js');
const mockStore = require('../services/mockStore');

let isSupabaseConfigured = false;
let supabase = null;
let schemaMode = 'detecting'; // 'canonical' (asset_tag, created_by) or 'legacy' (asset, submitted_by)

/**
 * Cleanly reads and formats environment variables, initializing Supabase client
 * Supports both static initialization and serverless dynamic re-hydration
 */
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
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      };

      if (typeof globalThis.WebSocket !== 'undefined') {
        clientOptions.realtime = {
          transport: globalThis.WebSocket
        };
      }

      supabase = createClient(rawUrl, supabaseKey, clientOptions);
      isSupabaseConfigured = true;

      console.log(`[DATABASE] Live Supabase PostgreSQL client connected to: ${rawUrl}`);
      console.log(`[DATABASE] Runtime: Node.js ${process.version} (Native WebSocket: ${typeof WebSocket !== 'undefined'})`);

      // Detect table schema columns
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

// Initial bootstrap attempt
initSupabaseClient();
if (!isSupabaseConfigured) {
  console.log('[DATABASE] Notice: Live Supabase credentials missing or set to placeholder in process.env.');
  console.log('[DATABASE] CyberDesk running in Secure In-Memory Mode with full RLS emulation.');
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

/**
 * Normalizes ticket database rows into standardized CyberDesk data model
 */
function normalizeTicket(row) {
  if (!row) return null;
  return {
    id: row.id,
    ticket_number: row.ticket_number || row.ticket_id || `CYB-${row.id.slice(0, 6)}`,
    title: row.title,
    description: row.description,
    category: row.category,
    priority: (row.priority || 'medium').toLowerCase(),
    status: (row.status || 'open').toLowerCase(),
    asset_tag: row.asset_tag || row.asset || 'UNSPECIFIED',
    department: row.department || 'IT Operations',
    created_by: row.created_by || row.submitted_by || 'system',
    assigned_to: row.assigned_to || 'Unassigned',
    attachments: Array.isArray(row.attachments) ? row.attachments : [],
    created_at: row.created_at || new Date().toISOString(),
    updated_at: row.updated_at || row.created_at || new Date().toISOString(),
    notes_count: row.notes_count || 0
  };
}

/**
 * Normalizes note database rows
 */
function normalizeNote(row) {
  if (!row) return null;
  return {
    id: row.id,
    ticket_id: row.ticket_id,
    author_email: row.author_email || row.author || 'system@cyberdesk.internal',
    author_role: row.author_role || 'it_agent',
    is_internal: row.is_internal !== undefined ? Boolean(row.is_internal) : false,
    content: row.content || row.text || '',
    created_at: row.created_at || new Date().toISOString()
  };
}

/**
 * Normalizes audit log rows
 */
function normalizeAuditLog(row) {
  if (!row) return null;
  let parsedDetails = {};
  if (typeof row.details === 'string') {
    try { parsedDetails = JSON.parse(row.details); } catch (_) { parsedDetails = { raw: row.details }; }
  } else if (row.details) {
    parsedDetails = row.details;
  }

  return {
    id: row.id,
    audit_id: row.audit_id || row.id,
    action: row.action,
    resource_type: row.resource_type || 'ticket',
    resource_id: row.resource_id || row.target || 'N/A',
    actor_email: row.actor_email || row.actor || 'system',
    actor_role: row.actor_role || row.role || 'system',
    ip_address: row.ip_address || '127.0.0.1',
    user_agent: row.user_agent || 'Unknown',
    details: parsedDetails,
    created_at: row.created_at || row.timestamp || new Date().toISOString()
  };
}

// Unified Data Repository Provider
const db = {
  isLive: () => {
    initSupabaseClient();
    return isSupabaseConfigured;
  },
  client: () => initSupabaseClient(),

  // ---------------------------------------------------------------------------
  // Tickets Operations
  // ---------------------------------------------------------------------------
  async getTickets({ role, email, status, priority, category, search }) {
    const client = initSupabaseClient();
    if (!client) {
      return mockStore.getTickets({ role, email, status, priority, category, search });
    }

    try {
      if (schemaMode === 'detecting') await detectSchema();

      let query = client.from('tickets').select('*');

      // Enforce RLS at application boundary when using Service Role Key
      if (role === 'employee') {
        if (schemaMode === 'legacy') {
          query = query.eq('submitted_by', email);
        } else {
          query = query.eq('created_by', email);
        }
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
      return mockStore.getTickets({ role, email, status, priority, category, search });
    }
  },

  async getTicketById(id, role, email) {
    const client = initSupabaseClient();
    if (!client) {
      return mockStore.getTicketById(id, role, email);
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

      // RLS Check for Employee role
      if (role === 'employee' && ticket.created_by.toLowerCase() !== email.toLowerCase()) {
        const rlsError = new Error('RLS Violation: Unauthorized access to ticket record');
        rlsError.status = 403;
        throw rlsError;
      }

      // Fetch related technician notes
      let notesQuery = client.from('ticket_notes').select('*').eq('ticket_id', ticket.id);
      if (role === 'employee' && schemaMode === 'canonical') {
        notesQuery = notesQuery.or('is_internal.eq.false,is_internal.is.null');
      }
      notesQuery = notesQuery.order('created_at', { ascending: true });

      const { data: rawNotes } = await notesQuery;
      ticket.notes = (rawNotes || []).map(normalizeNote);

      return ticket;
    } catch (err) {
      if (err.status === 403) throw err;
      return mockStore.getTicketById(id, role, email);
    }
  },

  async createTicket(ticketData, role, email) {
    const client = initSupabaseClient();
    if (!client) {
      return mockStore.createTicket(ticketData, role, email);
    }

    try {
      if (schemaMode === 'detecting') await detectSchema();

      // Generate standard ticket reference number
      const { count } = await client.from('tickets').select('id', { count: 'exact', head: true });
      const nextNum = 1000 + (count || 0) + 1;
      const ticketNumber = `CYB-${nextNum}`;

      let payload;
      if (schemaMode === 'legacy') {
        payload = {
          ticket_id: ticketNumber,
          department: ticketData.department || 'IT Operations',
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
      return mockStore.createTicket(ticketData, role, email);
    }
  },

  async updateTicketStatus(id, newStatus, role, email) {
    if (role === 'employee') {
      const err = new Error('Access Denied: Employees lack authorization to modify ticket states');
      err.status = 403;
      throw err;
    }

    const client = initSupabaseClient();
    if (!client) {
      return mockStore.updateTicketStatus(id, newStatus, role, email);
    }

    try {
      if (schemaMode === 'detecting') await detectSchema();

      // Find ticket first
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
        return mockStore.updateTicketStatus(id, newStatus, role, email);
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
      if (err.status === 404) throw err;
      return mockStore.updateTicketStatus(id, newStatus, role, email);
    }
  },

  async addNote(ticketId, { content, is_internal }, role, email) {
    const client = initSupabaseClient();
    if (!client) {
      return mockStore.addNote(ticketId, { content, is_internal }, role, email);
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
        return mockStore.addNote(ticketId, { content, is_internal }, role, email);
      }

      const ticketOwner = ticket.created_by || ticket.submitted_by;
      if (role === 'employee') {
        if (ticketOwner && ticketOwner.toLowerCase() !== email.toLowerCase()) {
          const rlsErr = new Error('RLS Violation: Cannot comment on tickets owned by other personnel');
          rlsErr.status = 403;
          throw rlsErr;
        }
        is_internal = false;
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
      return mockStore.addNote(ticketId, { content, is_internal }, role, email);
    }
  },

  // ---------------------------------------------------------------------------
  // SIEM Audit Trail Operations
  // ---------------------------------------------------------------------------
  async getAuditLogs({ role, action, search, limit = 100 }) {
    if (role !== 'sec_admin') {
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
      return remoteLogs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    } catch (err) {
      console.warn(`[SUPABASE AUDIT QUERY NOTICE] ${err.message}. Using fallback store.`);
      return mockStore.getAuditLogs({ role, action, search, limit });
    }
  },

  async addAuditLog(entry) {
    const client = initSupabaseClient();
    if (!client) {
      return mockStore.addAuditLog(entry);
    }

    try {
      if (schemaMode === 'detecting') await detectSchema();

      let payload;
      if (schemaMode === 'legacy') {
        payload = {
          audit_id: `AUD-${Date.now().toString().slice(-6)}`,
          action: entry.action,
          target: entry.resource_id || 'N/A',
          actor: entry.actor_email || 'system',
          role: entry.actor_role || 'system',
          details: entry.details || {}
        };
      } else {
        payload = {
          action: entry.action,
          resource_type: entry.resource_type || 'ticket',
          resource_id: entry.resource_id || 'N/A',
          actor_email: entry.actor_email || 'system',
          actor_role: entry.actor_role || 'system',
          ip_address: entry.ip_address || '127.0.0.1',
          user_agent: entry.user_agent || 'Unknown',
          details: entry.details || {}
        };
      }

      const { data, error } = await client.from('audit_logs').insert([payload]).select().single();
      if (error) {
        return mockStore.addAuditLog(entry);
      }
      return normalizeAuditLog(data);
    } catch (err) {
      return mockStore.addAuditLog(entry);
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
        totalAuditLogs: auditCount || 0
      };
    } catch (err) {
      return mockStore.getTelemetry();
    }
  }
};

module.exports = db;
