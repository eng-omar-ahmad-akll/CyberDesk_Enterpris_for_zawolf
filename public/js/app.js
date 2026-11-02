// =============================================================================
// CyberDesk Enterprise - Application Logic & RBAC Orchestrator
// Hardened with explicit DOM Event Listeners & Zero Inline Handlers (CSP Safe)
// =============================================================================

const ROLES_CONFIG = {
  employee: {
    role: 'employee',
    name: 'Jane Doe',
    email: 'jane.employee@cyberdesk.internal',
    badge: 'Employee Portal',
    badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    description: 'Self-Service Support, Ticket Submission & Status Tracking'
  },
  it_agent: {
    role: 'it_agent',
    name: 'Alex Vance',
    email: 'alex.agent@cyberdesk.internal',
    badge: 'IT Tier-2 Agent',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    description: 'Triage Queue, Status State Transitions & Internal Work Notes'
  },
  sec_admin: {
    role: 'sec_admin',
    name: 'Marcus Holloway',
    email: 'marcus.secadmin@cyberdesk.internal',
    badge: 'SecOps Administrator',
    badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    description: 'Full Triage, Security Incident Response & Immutable SIEM Audit Logs'
  }
};

const state = {
  currentRole: 'employee',
  currentUser: ROLES_CONFIG.employee,
  activeTab: 'tickets', // 'tickets', 'create', 'triage', 'secadmin'
  tickets: [],
  selectedTicket: null,
  auditLogs: [],
  telemetry: {},
  ticketFilters: {
    search: '',
    status: 'all',
    priority: 'all',
    category: 'all'
  },
  auditFilters: {
    search: '',
    action: 'all'
  },
  stagedAttachments: []
};

// -----------------------------------------------------------------------------
// Authenticated API Client with RBAC Headers
// -----------------------------------------------------------------------------
async function apiFetch(endpoint, options = {}) {
  const headers = {
    'x-user-role': state.currentRole,
    'x-user-email': state.currentUser.email,
    ...(options.headers || {})
  };

  if (!headers['Content-Type'] && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const res = await fetch(endpoint, { ...options, headers });
    const contentType = res.headers.get('content-type') || '';

    if (!res.ok) {
      const errorData = contentType.includes('application/json') ? await res.json() : { message: res.statusText };
      throw new Error(errorData.message || errorData.error || `HTTP ${res.status}`);
    }

    if (contentType.includes('text/csv')) {
      return await res.text();
    }

    return contentType.includes('application/json') ? await res.json() : res;
  } catch (err) {
    showToast(err.message, 'error');
    throw err;
  }
}

// -----------------------------------------------------------------------------
// Toast Notification Engine (No Inline Event Handlers)
// -----------------------------------------------------------------------------
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const typeStyles = {
    success: 'bg-emerald-950/90 border-emerald-600/40 text-emerald-200',
    error: 'bg-rose-950/90 border-rose-600/40 text-rose-200',
    warning: 'bg-amber-950/90 border-amber-600/40 text-amber-200',
    info: 'bg-slate-900/90 border-blue-600/40 text-blue-200'
  };

  const icons = {
    success: '<i data-lucide="check-circle" class="w-5 h-5 text-emerald-400"></i>',
    error: '<i data-lucide="alert-octagon" class="w-5 h-5 text-rose-400"></i>',
    warning: '<i data-lucide="alert-triangle" class="w-5 h-5 text-amber-400"></i>',
    info: '<i data-lucide="info" class="w-5 h-5 text-blue-400"></i>'
  };

  toast.className = `toast p-4 rounded-xl border backdrop-blur-md shadow-2xl flex items-start gap-3 text-sm font-medium ${typeStyles[type] || typeStyles.info}`;
  toast.innerHTML = `
    <div class="shrink-0 mt-0.5">${icons[type] || icons.info}</div>
    <div class="flex-1 break-words">${CyberSecurity.sanitizeHTML(message)}</div>
    <button type="button" class="toast-dismiss-btn shrink-0 text-slate-400 hover:text-slate-100 p-0.5">
      <i data-lucide="x" class="w-4 h-4"></i>
    </button>
  `;

  // Attach clean dismiss event listener
  const dismissBtn = toast.querySelector('.toast-dismiss-btn');
  if (dismissBtn) {
    dismissBtn.addEventListener('click', () => toast.remove());
  }

  container.appendChild(toast);
  if (window.lucide) lucide.createIcons({ root: toast });

  setTimeout(() => {
    if (toast.parentElement) {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }
  }, 4500);
}

// -----------------------------------------------------------------------------
// Role Switcher
// -----------------------------------------------------------------------------
function switchRole(newRole) {
  if (!ROLES_CONFIG[newRole]) return;

  state.currentRole = newRole;
  state.currentUser = ROLES_CONFIG[newRole];

  // Update Desktop & Mobile Role Buttons Style
  document.querySelectorAll('.role-switcher-btn').forEach(btn => {
    const role = btn.dataset.role;
    if (role === newRole) {
      btn.className = 'role-switcher-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white shadow-lg shadow-blue-600/30 flex items-center gap-1.5 transition';
    } else {
      btn.className = 'role-switcher-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800/80 text-slate-300 hover:bg-slate-700/80 flex items-center gap-1.5 transition';
    }
  });

  document.querySelectorAll('.mobile-role-btn').forEach(btn => {
    const role = btn.dataset.mobileRole;
    if (role === newRole) {
      btn.className = 'mobile-role-btn px-2 py-1 text-xs rounded bg-blue-600 text-white font-bold';
    } else {
      btn.className = 'mobile-role-btn px-2 py-1 text-xs rounded bg-slate-800 text-slate-200';
    }
  });

  // Update Header User Profile Display
  const userDisplay = document.getElementById('current-user-display');
  if (userDisplay) {
    userDisplay.innerHTML = `
      <div class="text-right">
        <div class="text-xs font-bold text-slate-200">${state.currentUser.name}</div>
        <div class="text-[11px] text-slate-400 font-mono">${state.currentUser.email}</div>
      </div>
      <span class="px-2.5 py-1 text-[11px] font-bold rounded-md border ${state.currentUser.badgeColor}">
        ${state.currentUser.badge}
      </span>
    `;
  }

  // Adjust default view tab according to role
  if (newRole === 'employee') {
    state.activeTab = 'tickets';
  } else if (newRole === 'it_agent') {
    state.activeTab = 'triage';
  } else if (newRole === 'sec_admin') {
    state.activeTab = 'secadmin';
  }

  updateNavigationVisibility();
  loadData();
  showToast(`Switched persona to: ${state.currentUser.name} (${state.currentUser.badge})`, 'info');
}

function updateNavigationVisibility() {
  const employeeNav = document.getElementById('nav-employee');
  const agentNav = document.getElementById('nav-agent');
  const secAdminNav = document.getElementById('nav-secadmin');

  // Highlight active tab
  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    if (btn.dataset.tab === state.activeTab) {
      btn.classList.add('text-blue-400', 'border-b-2', 'border-blue-500', 'bg-blue-500/10');
      btn.classList.remove('text-slate-400', 'border-transparent');
    } else {
      btn.classList.remove('text-blue-400', 'border-b-2', 'border-blue-500', 'bg-blue-500/10');
      btn.classList.add('text-slate-400', 'border-transparent');
    }
  });

  if (state.currentRole === 'employee') {
    employeeNav.classList.remove('hidden');
    agentNav.classList.add('hidden');
    secAdminNav.classList.add('hidden');
  } else if (state.currentRole === 'it_agent') {
    employeeNav.classList.remove('hidden');
    agentNav.classList.remove('hidden');
    secAdminNav.classList.add('hidden');
  } else {
    // SecAdmin has visibility over all views
    employeeNav.classList.remove('hidden');
    agentNav.classList.remove('hidden');
    secAdminNav.classList.remove('hidden');
  }

  renderCurrentTab();
}

function setTab(tabName) {
  state.activeTab = tabName;
  updateNavigationVisibility();
}

// -----------------------------------------------------------------------------
// Data Fetching
// -----------------------------------------------------------------------------
async function loadData() {
  await fetchTickets();
  if (state.currentRole === 'sec_admin' || state.activeTab === 'secadmin') {
    await fetchAuditLogs();
    await fetchTelemetry();
  }
}

async function fetchTickets() {
  try {
    const params = new URLSearchParams();
    if (state.ticketFilters.status !== 'all') params.append('status', state.ticketFilters.status);
    if (state.ticketFilters.priority !== 'all') params.append('priority', state.ticketFilters.priority);
    if (state.ticketFilters.category !== 'all') params.append('category', state.ticketFilters.category);
    if (state.ticketFilters.search) params.append('search', state.ticketFilters.search);

    const res = await apiFetch(`/api/tickets?${params.toString()}`);
    state.tickets = res.data || [];
    renderTickets();
    if (state.activeTab === 'triage') renderTriage();
  } catch (err) {
    console.error('Failed to fetch tickets:', err);
  }
}

async function fetchAuditLogs() {
  if (state.currentRole !== 'sec_admin') return;

  try {
    const params = new URLSearchParams();
    if (state.auditFilters.action !== 'all') params.append('action', state.auditFilters.action);
    if (state.auditFilters.search) params.append('search', state.auditFilters.search);
    params.append('limit', '150');

    const res = await apiFetch(`/api/audit-logs?${params.toString()}`);
    state.auditLogs = res.data || [];
    renderAuditLogs();
  } catch (err) {
    console.error('Failed to fetch audit logs:', err);
  }
}

async function fetchTelemetry() {
  try {
    const res = await apiFetch('/api/audit-logs/stats/summary');
    state.telemetry = res.data || {};
    renderTelemetry();
  } catch (err) {
    console.error('Failed to fetch telemetry:', err);
  }
}

// -----------------------------------------------------------------------------
// View Renderers
// -----------------------------------------------------------------------------
function renderCurrentTab() {
  const container = document.getElementById('view-container');
  if (!container) return;

  document.getElementById('view-tickets').classList.toggle('hidden', state.activeTab !== 'tickets');
  document.getElementById('view-create').classList.toggle('hidden', state.activeTab !== 'create');
  document.getElementById('view-triage').classList.toggle('hidden', state.activeTab !== 'triage');
  document.getElementById('view-secadmin').classList.toggle('hidden', state.activeTab !== 'secadmin');

  if (state.activeTab === 'tickets') renderTickets();
  if (state.activeTab === 'triage') renderTriage();
  if (state.activeTab === 'secadmin') {
    renderTelemetry();
    renderAuditLogs();
  }

  if (window.lucide) lucide.createIcons();
}

function getPriorityBadge(priority) {
  const map = {
    critical: 'bg-rose-500/10 text-rose-400 border-rose-500/30 glow-critical font-bold',
    high: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    medium: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    low: 'bg-slate-500/10 text-slate-400 border-slate-500/30'
  };
  return `<span class="px-2 py-0.5 text-xs uppercase tracking-wider rounded border ${map[priority] || map.low}">${priority}</span>`;
}

function getStatusBadge(status) {
  const map = {
    open: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    in_progress: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    waiting: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    resolved: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    closed: 'bg-slate-700/30 text-slate-400 border-slate-700'
  };
  const label = (status || 'open').replace('_', ' ');
  return `<span class="px-2.5 py-0.5 text-xs font-semibold capitalize rounded-full border ${map[status] || map.open}">${label}</span>`;
}

// -----------------------------------------------------------------------------
// Employee Tickets View (Clean Delegation, No Inline onclick)
// -----------------------------------------------------------------------------
function renderTickets() {
  const listEl = document.getElementById('tickets-list');
  const countEl = document.getElementById('tickets-count');
  if (!listEl) return;

  countEl.innerText = `${state.tickets.length} Ticket${state.tickets.length === 1 ? '' : 's'}`;

  if (state.tickets.length === 0) {
    listEl.innerHTML = `
      <div class="col-span-full py-16 text-center cyber-card rounded-2xl">
        <i data-lucide="inbox" class="w-12 h-12 text-slate-600 mx-auto mb-3"></i>
        <h4 class="text-base font-semibold text-slate-300">No Tickets Found</h4>
        <p class="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          ${state.currentRole === 'employee' ? 'You have no tickets matching this criteria. Click "New Ticket" to submit a request.' : 'No tickets match the active search and filter constraints.'}
        </p>
      </div>
    `;
    if (window.lucide) lucide.createIcons({ root: listEl });
    return;
  }

  listEl.innerHTML = state.tickets.map(ticket => `
    <div data-ticket-id="${ticket.id}" class="ticket-card-item cyber-card p-5 rounded-2xl cursor-pointer hover:border-blue-500/50 flex flex-col justify-between group">
      <div>
        <div class="flex items-center justify-between gap-2 mb-2">
          <span class="text-xs font-mono font-bold text-blue-400">${CyberSecurity.sanitizeHTML(ticket.ticket_number)}</span>
          <div class="flex items-center gap-1.5">
            ${getPriorityBadge(ticket.priority)}
            ${getStatusBadge(ticket.status)}
          </div>
        </div>
        <h3 class="text-sm font-bold text-slate-100 group-hover:text-blue-400 transition mb-1.5 line-clamp-1">
          ${CyberSecurity.sanitizeHTML(ticket.title)}
        </h3>
        <p class="text-xs text-slate-400 line-clamp-2 mb-3">
          ${CyberSecurity.sanitizeHTML(ticket.description)}
        </p>
      </div>

      <div class="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
        <div class="flex items-center gap-2">
          <span class="font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-300">
            ${CyberSecurity.sanitizeHTML(ticket.asset_tag)}
          </span>
          <span class="text-slate-500">${CyberSecurity.sanitizeHTML(ticket.category)}</span>
        </div>
        <div class="flex items-center gap-1 text-slate-500">
          <i data-lucide="message-square" class="w-3.5 h-3.5"></i>
          <span>${ticket.notes_count || 0}</span>
        </div>
      </div>
    </div>
  `).join('');

  if (window.lucide) lucide.createIcons({ root: listEl });
}

// -----------------------------------------------------------------------------
// IT Agent Triage Queue View (Event Delegation)
// -----------------------------------------------------------------------------
function renderTriage() {
  const tableBody = document.getElementById('triage-table-body');
  const countEl = document.getElementById('triage-count');
  if (!tableBody) return;

  countEl.innerText = `${state.tickets.length} Tickets in Triage`;

  if (state.tickets.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" class="py-12 text-center text-slate-500 text-xs">
          Queue cleared. No active tickets require triage at this moment.
        </td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = state.tickets.map(ticket => `
    <tr class="hover:bg-slate-800/40 border-b border-slate-800/50 transition">
      <td class="py-3 px-4 text-xs font-mono font-bold text-blue-400 whitespace-nowrap">
        ${CyberSecurity.sanitizeHTML(ticket.ticket_number)}
      </td>
      <td class="py-3 px-4">
        <div class="text-xs font-semibold text-slate-200 line-clamp-1">${CyberSecurity.sanitizeHTML(ticket.title)}</div>
        <div class="text-[11px] text-slate-500 line-clamp-1">${CyberSecurity.sanitizeHTML(ticket.created_by)}</div>
      </td>
      <td class="py-3 px-4 whitespace-nowrap">
        <span class="text-xs text-slate-300">${CyberSecurity.sanitizeHTML(ticket.category)}</span>
      </td>
      <td class="py-3 px-4 whitespace-nowrap font-mono text-xs text-cyan-300">
        ${CyberSecurity.sanitizeHTML(ticket.asset_tag)}
      </td>
      <td class="py-3 px-4 whitespace-nowrap">
        ${getPriorityBadge(ticket.priority)}
      </td>
      <td class="py-3 px-4 whitespace-nowrap">
        <select data-ticket-id="${ticket.id}" class="triage-status-select bg-slate-900 border border-slate-700 text-xs rounded-lg px-2.5 py-1 text-slate-200 focus:outline-none focus:border-blue-500">
          <option value="open" ${ticket.status === 'open' ? 'selected' : ''}>Open</option>
          <option value="in_progress" ${ticket.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
          <option value="waiting" ${ticket.status === 'waiting' ? 'selected' : ''}>Waiting</option>
          <option value="resolved" ${ticket.status === 'resolved' ? 'selected' : ''}>Resolved</option>
          <option value="closed" ${ticket.status === 'closed' ? 'selected' : ''}>Closed</option>
        </select>
      </td>
      <td class="py-3 px-4 text-right whitespace-nowrap">
        <button type="button" data-ticket-id="${ticket.id}" class="triage-inspect-btn px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-blue-400 rounded-lg border border-slate-700 transition">
          Inspect & Reply
        </button>
      </td>
    </tr>
  `).join('');

  if (window.lucide) lucide.createIcons({ root: tableBody });
}

// -----------------------------------------------------------------------------
// SecAdmin Dashboard & Telemetry
// -----------------------------------------------------------------------------
function renderTelemetry() {
  const t = state.telemetry;
  const cards = [
    { label: 'Active Incidents', val: t.total || 0, icon: 'shield-alert', color: 'text-blue-400' },
    { label: 'Critical Backlog', val: t.criticalCount || 0, icon: 'flame', color: 'text-rose-400', glow: t.criticalCount > 0 },
    { label: 'Security Alerts', val: t.securityIncidents || 0, icon: 'alert-triangle', color: 'text-amber-400' },
    { label: 'SIEM Logs Logged', val: t.totalAuditLogs || state.auditLogs.length, icon: 'database', color: 'text-emerald-400' }
  ];

  const container = document.getElementById('telemetry-cards');
  if (!container) return;

  container.innerHTML = cards.map(c => `
    <div class="cyber-card p-4 rounded-xl ${c.glow ? 'glow-critical border-rose-500/40' : ''}">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">${c.label}</span>
        <i data-lucide="${c.icon}" class="w-4 h-4 ${c.color}"></i>
      </div>
      <div class="text-2xl font-bold font-mono text-slate-100">${c.val}</div>
    </div>
  `).join('');

  if (window.lucide) lucide.createIcons({ root: container });
}

function renderAuditLogs() {
  const tableBody = document.getElementById('audit-table-body');
  const countEl = document.getElementById('audit-count');
  if (!tableBody) return;

  countEl.innerText = `${state.auditLogs.length} Events Ingested`;

  if (state.auditLogs.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6" class="py-12 text-center text-slate-500 text-xs">
          No audit records found matching active filter criteria.
        </td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = state.auditLogs.map(log => {
    const isAlert = (log.action || '').includes('UNAUTHORIZED') || (log.action || '').includes('DENIED');
    return `
      <tr class="hover:bg-slate-800/40 border-b border-slate-800/50 transition font-mono text-[11px] ${isAlert ? 'bg-rose-950/20' : ''}">
        <td class="py-2.5 px-3 text-slate-400 whitespace-nowrap">
          ${new Date(log.created_at).toLocaleTimeString()}
        </td>
        <td class="py-2.5 px-3 whitespace-nowrap">
          <span class="px-2 py-0.5 rounded font-bold ${isAlert ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-slate-800 text-cyan-400'}">
            ${CyberSecurity.sanitizeHTML(log.action)}
          </span>
        </td>
        <td class="py-2.5 px-3 text-slate-300 whitespace-nowrap font-semibold">
          ${CyberSecurity.sanitizeHTML(log.resource_id || log.resource_type)}
        </td>
        <td class="py-2.5 px-3 text-slate-400 whitespace-nowrap">
          <div class="text-slate-200">${CyberSecurity.sanitizeHTML(log.actor_email)}</div>
          <div class="text-[10px] text-slate-500 font-sans">${CyberSecurity.sanitizeHTML(log.actor_role)}</div>
        </td>
        <td class="py-2.5 px-3 text-slate-400 whitespace-nowrap">
          ${CyberSecurity.sanitizeHTML(log.ip_address)}
        </td>
        <td class="py-2.5 px-3 text-slate-400 max-w-xs truncate" title="${CyberSecurity.sanitizeHTML(JSON.stringify(log.details))}">
          ${CyberSecurity.sanitizeHTML(JSON.stringify(log.details))}
        </td>
      </tr>
    `;
  }).join('');
}

// -----------------------------------------------------------------------------
// Status Transition Handler
// -----------------------------------------------------------------------------
async function updateTicketStatusDirect(ticketId, newStatus) {
  try {
    await apiFetch(`/api/tickets/${ticketId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus })
    });

    showToast(`Status shifted to: ${newStatus.toUpperCase()}`, 'success');
    await loadData();
  } catch (err) {
    renderTriage();
  }
}

// -----------------------------------------------------------------------------
// Ticket Detail & Conversation Modal (Event Listener Bound)
// -----------------------------------------------------------------------------
async function openTicketDetailModal(ticketId) {
  try {
    const res = await apiFetch(`/api/tickets/${ticketId}`);
    const ticket = res.data;
    state.selectedTicket = ticket;

    const modal = document.getElementById('ticket-modal');
    const modalContent = document.getElementById('ticket-modal-content');

    const canChangeStatus = state.currentRole === 'it_agent' || state.currentRole === 'sec_admin';
    const canAddInternalNote = state.currentRole === 'it_agent' || state.currentRole === 'sec_admin';

    modalContent.innerHTML = `
      <div class="flex items-start justify-between border-b border-slate-800 pb-4 mb-4">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="font-mono text-xs font-bold text-blue-400">${CyberSecurity.sanitizeHTML(ticket.ticket_number)}</span>
            ${getPriorityBadge(ticket.priority)}
            ${getStatusBadge(ticket.status)}
            <span class="font-mono text-xs bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-cyan-300">
              ${CyberSecurity.sanitizeHTML(ticket.asset_tag)}
            </span>
          </div>
          <h2 class="text-base font-bold text-slate-100">${CyberSecurity.sanitizeHTML(ticket.title)}</h2>
        </div>
        <button type="button" id="modal-close-btn" class="text-slate-400 hover:text-slate-200">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Ticket Information -->
        <div class="lg:col-span-2 space-y-4">
          <div class="cyber-card p-4 rounded-xl">
            <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description</div>
            <div class="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
              ${CyberSecurity.sanitizeHTML(ticket.description, true)}
            </div>

            ${ticket.attachments && ticket.attachments.length > 0 ? `
              <div class="mt-4 pt-3 border-t border-slate-800/80">
                <div class="text-[11px] font-semibold text-slate-400 uppercase mb-2">Attached Evidence (${ticket.attachments.length})</div>
                <div class="flex flex-wrap gap-2">
                  ${ticket.attachments.map(att => `
                    <div class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
                      <i data-lucide="file-text" class="w-3.5 h-3.5 text-blue-400"></i>
                      <span>${CyberSecurity.sanitizeHTML(att.name)}</span>
                      <span class="text-[10px] text-slate-500">(${CyberSecurity.formatBytes(att.size)})</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Notes Timeline -->
          <div>
            <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Communication & Audit Trail</div>
            <div class="space-y-3 max-h-72 overflow-y-auto pr-1">
              ${ticket.notes && ticket.notes.length > 0 ? ticket.notes.map(note => `
                <div class="p-3 rounded-xl border text-xs ${note.is_internal ? 'bg-amber-950/20 border-amber-600/30 text-amber-200' : 'bg-slate-900 border-slate-800 text-slate-300'}">
                  <div class="flex items-center justify-between mb-1.5 text-[11px]">
                    <div class="flex items-center gap-2">
                      <span class="font-bold text-slate-200">${CyberSecurity.sanitizeHTML(note.author_email)}</span>
                      <span class="text-[10px] text-slate-400">(${CyberSecurity.sanitizeHTML(note.author_role)})</span>
                    </div>
                    <div class="flex items-center gap-2">
                      ${note.is_internal ? '<span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">INTERNAL IT WORK NOTE</span>' : ''}
                      <span class="text-slate-500 font-mono">${new Date(note.created_at).toLocaleTimeString()}</span>
                    </div>
                  </div>
                  <div class="leading-relaxed whitespace-pre-line">${CyberSecurity.sanitizeHTML(note.content, true)}</div>
                </div>
              `).join('') : '<p class="text-xs text-slate-500 py-3 text-center">No notes registered on this ticket yet.</p>'}
            </div>
          </div>

          <!-- Add Note Form -->
          <div class="pt-2">
            <textarea id="modal-note-input" rows="3" placeholder="Compose update or resolution notes..." class="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-blue-500 resize-none"></textarea>
            <div class="flex items-center justify-between mt-2">
              <label class="flex items-center gap-2 text-xs text-slate-300 ${!canAddInternalNote ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}">
                <input type="checkbox" id="modal-internal-note-toggle" class="rounded bg-slate-900 border-slate-700 text-amber-500 focus:ring-0" ${!canAddInternalNote ? 'disabled' : ''}>
                <span class="flex items-center gap-1 font-medium">
                  <i data-lucide="lock" class="w-3.5 h-3.5 text-amber-400"></i> Internal Note (Hidden from employees)
                </span>
              </label>

              <button type="button" id="modal-submit-note-btn" class="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-lg shadow-lg shadow-blue-600/30 flex items-center gap-1.5 transition">
                <i data-lucide="send" class="w-3.5 h-3.5"></i> Post Note
              </button>
            </div>
          </div>
        </div>

        <!-- Sidebar Actions & Metadata -->
        <div class="space-y-4">
          <div class="cyber-card p-4 rounded-xl space-y-3">
            <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ticket Metadata</div>
            <div class="text-xs space-y-2">
              <div class="flex justify-between"><span class="text-slate-500">Requester:</span> <span class="font-medium text-slate-300 truncate max-w-[140px]" title="${CyberSecurity.sanitizeHTML(ticket.created_by)}">${CyberSecurity.sanitizeHTML(ticket.created_by)}</span></div>
              <div class="flex justify-between"><span class="text-slate-500">Category:</span> <span class="font-medium text-slate-300">${CyberSecurity.sanitizeHTML(ticket.category)}</span></div>
              <div class="flex justify-between"><span class="text-slate-500">Asset Tag:</span> <span class="font-mono text-cyan-300">${CyberSecurity.sanitizeHTML(ticket.asset_tag)}</span></div>
              <div class="flex justify-between"><span class="text-slate-500">Department:</span> <span class="font-medium text-slate-300">${CyberSecurity.sanitizeHTML(ticket.department || 'IT Operations')}</span></div>
              <div class="flex justify-between"><span class="text-slate-500">Created:</span> <span class="text-slate-400 font-mono">${new Date(ticket.created_at).toLocaleDateString()}</span></div>
            </div>
          </div>

          ${canChangeStatus ? `
            <div class="cyber-card p-4 rounded-xl space-y-3">
              <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Triage Workflow</div>
              <div class="space-y-2">
                <label for="modal-status-select" class="block text-[11px] text-slate-400">Change Lifecycle State:</label>
                <select id="modal-status-select" class="w-full bg-slate-900 border border-slate-700 text-xs rounded-lg p-2 text-slate-200 focus:outline-none focus:border-blue-500">
                  <option value="open" ${ticket.status === 'open' ? 'selected' : ''}>Open</option>
                  <option value="in_progress" ${ticket.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
                  <option value="waiting" ${ticket.status === 'waiting' ? 'selected' : ''}>Waiting on Requester</option>
                  <option value="resolved" ${ticket.status === 'resolved' ? 'selected' : ''}>Resolved</option>
                  <option value="closed" ${ticket.status === 'closed' ? 'selected' : ''}>Closed</option>
                </select>
              </div>

              <!-- Quick Action Response Templates -->
              <div class="pt-2 border-t border-slate-800 space-y-1.5">
                <div class="text-[10px] uppercase text-slate-500 font-semibold">Quick Macro Templates:</div>
                <button type="button" data-macro="Identity verified via corporate directory. Credentials regenerated." class="macro-template-btn w-full text-left text-[11px] p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 transition truncate">
                  ⚡ Identity Verified & Credentials Reset
                </button>
                <button type="button" data-macro="Device isolated from local network segment. Forensic memory capture initiated." class="macro-template-btn w-full text-left text-[11px] p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 transition truncate">
                  ⚡ Network Containment Protocol
                </button>
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    // Bind clean event listeners inside modal
    const closeBtn = document.getElementById('modal-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeTicketDetailModal);

    const submitNoteBtn = document.getElementById('modal-submit-note-btn');
    if (submitNoteBtn) submitNoteBtn.addEventListener('click', () => submitModalNote(ticket.id));

    const statusSelect = document.getElementById('modal-status-select');
    if (statusSelect) {
      statusSelect.addEventListener('change', (e) => updateTicketStatusFromModal(ticket.id, e.target.value));
    }

    modalContent.querySelectorAll('.macro-template-btn').forEach(btn => {
      btn.addEventListener('click', () => insertMacroNote(btn.dataset.macro));
    });

    modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons({ root: modalContent });
  } catch (err) {
    console.error('Error loading ticket detail:', err);
  }
}

function closeTicketDetailModal() {
  const modal = document.getElementById('ticket-modal');
  if (modal) modal.classList.add('hidden');
}

function insertMacroNote(text) {
  const noteInput = document.getElementById('modal-note-input');
  if (noteInput) {
    noteInput.value = text;
    noteInput.focus();
  }
}

async function submitModalNote(ticketId) {
  const input = document.getElementById('modal-note-input');
  const toggle = document.getElementById('modal-internal-note-toggle');
  if (!input || !input.value.trim()) {
    showToast('Please type a note message before submitting.', 'warning');
    return;
  }

  try {
    await apiFetch(`/api/tickets/${ticketId}/notes`, {
      method: 'POST',
      body: JSON.stringify({
        content: input.value.trim(),
        is_internal: toggle ? toggle.checked : false
      })
    });

    showToast('Note successfully appended.', 'success');
    input.value = '';
    await openTicketDetailModal(ticketId);
    await loadData();
  } catch (err) {
    console.error('Note submission failed:', err);
  }
}

async function updateTicketStatusFromModal(ticketId, newStatus) {
  try {
    await apiFetch(`/api/tickets/${ticketId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus })
    });

    showToast(`Ticket status updated to ${newStatus.toUpperCase()}`, 'success');
    await openTicketDetailModal(ticketId);
    await loadData();
  } catch (err) {
    console.error(err);
  }
}

// -----------------------------------------------------------------------------
// Ticket Creation Form & Asset Tag Regex Live Validation
// -----------------------------------------------------------------------------
function setupCreationForm() {
  const assetInput = document.getElementById('ticket-asset-tag');
  const assetFeedback = document.getElementById('asset-tag-feedback');

  if (assetInput && assetFeedback) {
    assetInput.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (!val) {
        assetFeedback.innerHTML = '<span class="text-slate-500">Regex format: ^[a-zA-Z0-9\\-_]{2,30}$</span>';
        return;
      }

      const res = CyberSecurity.validateAssetTag(val);
      if (res.valid) {
        assetFeedback.innerHTML = `
          <span class="text-emerald-400 flex items-center gap-1">
            <i data-lucide="check" class="w-3.5 h-3.5"></i> Valid Enterprise Asset Identifier
          </span>
        `;
      } else {
        assetFeedback.innerHTML = `
          <span class="text-rose-400 flex items-center gap-1">
            <i data-lucide="alert-circle" class="w-3.5 h-3.5"></i> ${res.message}
          </span>
        `;
      }
      if (window.lucide) lucide.createIcons({ root: assetFeedback });
    });
  }

  // Tag suggestion buttons
  document.querySelectorAll('.tag-suggestion-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (assetInput) {
        assetInput.value = btn.dataset.tagSuggestion;
        assetInput.dispatchEvent(new Event('input'));
      }
    });
  });

  // File Upload Handlers
  const fileInput = document.getElementById('file-upload-input');
  const dropZone = document.getElementById('file-drop-zone');

  if (fileInput && dropZone) {
    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('border-blue-500', 'bg-blue-500/5');
    });

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('border-blue-500', 'bg-blue-500/5');
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('border-blue-500', 'bg-blue-500/5');
      if (e.dataTransfer.files) {
        handleFilesSelected(e.dataTransfer.files);
      }
    });

    fileInput.addEventListener('change', (e) => {
      if (e.target.files) {
        handleFilesSelected(e.target.files);
      }
    });
  }

  const createForm = document.getElementById('ticket-create-form');
  if (createForm) {
    createForm.addEventListener('submit', handleTicketSubmit);
  }

  const cancelBtn = document.getElementById('cancel-create-btn');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => setTab('tickets'));
  }
}

function handleFilesSelected(fileList) {
  const validation = CyberSecurity.validateAttachments(fileList, state.stagedAttachments.length);

  if (!validation.valid) {
    validation.errors.forEach(err => showToast(err, 'error'));
  }

  if (validation.files.length > 0) {
    for (let i = 0; i < validation.files.length; i++) {
      const f = validation.files[i];
      state.stagedAttachments.push({
        name: f.name,
        size: f.size,
        type: f.type || 'application/octet-stream'
      });
    }
    renderStagedAttachments();
    showToast(`Validated and staged ${validation.files.length} file(s).`, 'success');
  }
}

function renderStagedAttachments() {
  const container = document.getElementById('staged-files-list');
  if (!container) return;

  if (state.stagedAttachments.length === 0) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = state.stagedAttachments.map((f, idx) => `
    <div class="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 text-xs">
      <div class="flex items-center gap-2 truncate">
        <i data-lucide="paperclip" class="w-3.5 h-3.5 text-blue-400 shrink-0"></i>
        <span class="truncate text-slate-200 font-medium">${CyberSecurity.sanitizeHTML(f.name)}</span>
        <span class="text-[10px] text-slate-500 shrink-0">(${CyberSecurity.formatBytes(f.size)})</span>
      </div>
      <button type="button" data-index="${idx}" class="remove-staged-btn text-slate-400 hover:text-rose-400 p-1">
        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
      </button>
    </div>
  `).join('');

  if (window.lucide) lucide.createIcons({ root: container });
}

function removeStagedAttachment(index) {
  state.stagedAttachments.splice(index, 1);
  renderStagedAttachments();
}

async function handleTicketSubmit(e) {
  e.preventDefault();

  const title = document.getElementById('ticket-title').value.trim();
  const category = document.getElementById('ticket-category').value;
  const priority = document.getElementById('ticket-priority').value;
  const asset_tag = document.getElementById('ticket-asset-tag').value.trim();
  const description = document.getElementById('ticket-desc').value.trim();

  // Validate Asset Tag
  const assetValidation = CyberSecurity.validateAssetTag(asset_tag);
  if (!assetValidation.valid) {
    showToast(assetValidation.message, 'error');
    return;
  }

  try {
    const payload = {
      title,
      category,
      priority,
      asset_tag,
      description,
      attachments: state.stagedAttachments
    };

    const res = await apiFetch('/api/tickets', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    showToast(`Ticket ${res.data.ticket_number} successfully registered!`, 'success');

    // Reset Form
    e.target.reset();
    state.stagedAttachments = [];
    renderStagedAttachments();
    document.getElementById('asset-tag-feedback').innerHTML = '<span class="text-slate-500">Regex format: ^[a-zA-Z0-9\\-_]{2,30}$</span>';

    // Transition to tickets view
    setTab('tickets');
    await loadData();
  } catch (err) {
    console.error('Ticket submission failed:', err);
  }
}

// -----------------------------------------------------------------------------
// SIEM Audit Export (Authenticated Fetch)
// -----------------------------------------------------------------------------
async function exportAuditTrail(format = 'csv') {
  if (state.currentRole !== 'sec_admin') {
    showToast('Permission Denied: SIEM export restricted to SecAdmin role.', 'error');
    return;
  }

  try {
    if (format === 'csv') {
      showToast('Generating and streaming SIEM CSV audit archive...', 'info');
      const csvData = await apiFetch('/api/audit-logs?format=csv');
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cyberdesk_siem_audit_${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('SIEM CSV export complete.', 'success');
    } else if (format === 'json') {
      const blob = new Blob([JSON.stringify(state.auditLogs, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cyberdesk_siem_audit_${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported SIEM JSON telemetry payload.', 'success');
    }
  } catch (err) {
    console.error('Export failed:', err);
  }
}

// -----------------------------------------------------------------------------
// XSS Sanitization Simulator (Interactive Security Sandbox Demo)
// -----------------------------------------------------------------------------
function testXSSSanitizer() {
  const inputEl = document.getElementById('xss-test-input');
  const rawPreview = document.getElementById('xss-raw-preview');
  const safePreview = document.getElementById('xss-safe-preview');

  if (!inputEl) return;
  const raw = inputEl.value;
  const sanitized = CyberSecurity.sanitizeHTML(raw);

  rawPreview.innerText = raw;
  safePreview.innerText = sanitized;
}

// -----------------------------------------------------------------------------
// Event Listener Initialization (Zero Inline Handler Architecture)
// -----------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  setupCreationForm();

  // Desktop Role Switcher Buttons
  document.querySelectorAll('.role-switcher-btn').forEach(btn => {
    btn.addEventListener('click', () => switchRole(btn.dataset.role));
  });

  // Mobile Role Switcher Buttons
  document.querySelectorAll('.mobile-role-btn').forEach(btn => {
    btn.addEventListener('click', () => switchRole(btn.dataset.mobileRole));
  });

  // Navigation Tabs
  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab));
  });

  // Create Ticket CTA Button (Tickets view)
  const createCta = document.getElementById('tickets-create-cta-btn');
  if (createCta) createCta.addEventListener('click', () => setTab('create'));

  // Triage Refresh Button
  const triageRefresh = document.getElementById('refresh-triage-btn');
  if (triageRefresh) {
    triageRefresh.addEventListener('click', () => {
      fetchTickets();
      showToast('Triage queue refreshed', 'info');
    });
  }

  // SIEM Export Buttons
  const exportCsvBtn = document.getElementById('export-audit-csv-btn');
  if (exportCsvBtn) exportCsvBtn.addEventListener('click', () => exportAuditTrail('csv'));

  const exportJsonBtn = document.getElementById('export-audit-json-btn');
  if (exportJsonBtn) exportJsonBtn.addEventListener('click', () => exportAuditTrail('json'));

  // XSS Lab Modal Triggers
  const openXssBtn = document.getElementById('open-xss-lab-btn');
  const closeXssBtn = document.getElementById('close-xss-modal-btn');
  const closeXssFooterBtn = document.getElementById('close-xss-modal-footer-btn');
  const xssModal = document.getElementById('xss-modal');
  const xssInput = document.getElementById('xss-test-input');

  if (openXssBtn && xssModal) {
    openXssBtn.addEventListener('click', () => {
      xssModal.classList.remove('hidden');
      testXSSSanitizer();
    });
  }
  if (closeXssBtn && xssModal) {
    closeXssBtn.addEventListener('click', () => xssModal.classList.add('hidden'));
  }
  if (closeXssFooterBtn && xssModal) {
    closeXssFooterBtn.addEventListener('click', () => xssModal.classList.add('hidden'));
  }
  if (xssInput) {
    xssInput.addEventListener('input', testXSSSanitizer);
  }

  // Ticket Search & Filter Listeners
  const ticketSearch = document.getElementById('ticket-search-input');
  if (ticketSearch) {
    ticketSearch.addEventListener('input', (e) => {
      state.ticketFilters.search = e.target.value.trim();
      fetchTickets();
    });
  }

  const statusFilter = document.getElementById('ticket-status-filter');
  if (statusFilter) {
    statusFilter.addEventListener('change', (e) => {
      state.ticketFilters.status = e.target.value;
      fetchTickets();
    });
  }

  const priorityFilter = document.getElementById('ticket-priority-filter');
  if (priorityFilter) {
    priorityFilter.addEventListener('change', (e) => {
      state.ticketFilters.priority = e.target.value;
      fetchTickets();
    });
  }

  // Audit Search & Filter Listeners
  const auditSearch = document.getElementById('audit-search-input');
  if (auditSearch) {
    auditSearch.addEventListener('input', (e) => {
      state.auditFilters.search = e.target.value.trim();
      fetchAuditLogs();
    });
  }

  const auditActionFilter = document.getElementById('audit-action-filter');
  if (auditActionFilter) {
    auditActionFilter.addEventListener('change', (e) => {
      state.auditFilters.action = e.target.value;
      fetchAuditLogs();
    });
  }

  // Event Delegation: Ticket Grid Item Click
  const ticketsList = document.getElementById('tickets-list');
  if (ticketsList) {
    ticketsList.addEventListener('click', (e) => {
      const card = e.target.closest('.ticket-card-item');
      if (card && card.dataset.ticketId) {
        openTicketDetailModal(card.dataset.ticketId);
      }
    });
  }

  // Event Delegation: Triage Queue Table (Select changes and Inspect clicks)
  const triageBody = document.getElementById('triage-table-body');
  if (triageBody) {
    triageBody.addEventListener('change', (e) => {
      if (e.target.classList.contains('triage-status-select')) {
        updateTicketStatusDirect(e.target.dataset.ticketId, e.target.value);
      }
    });

    triageBody.addEventListener('click', (e) => {
      const btn = e.target.closest('.triage-inspect-btn');
      if (btn && btn.dataset.ticketId) {
        openTicketDetailModal(btn.dataset.ticketId);
      }
    });
  }

  // Event Delegation: Staged Attachment Removal
  const stagedList = document.getElementById('staged-files-list');
  if (stagedList) {
    stagedList.addEventListener('click', (e) => {
      const btn = e.target.closest('.remove-staged-btn');
      if (btn && btn.dataset.index !== undefined) {
        removeStagedAttachment(parseInt(btn.dataset.index, 10));
      }
    });
  }

  // Modal Backdrop Click Dismiss
  window.addEventListener('click', (e) => {
    const ticketModal = document.getElementById('ticket-modal');
    if (e.target === ticketModal) closeTicketDetailModal();
    if (e.target === xssModal) xssModal.classList.add('hidden');
  });

  // ESC Key Modal Dismiss
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeTicketDetailModal();
      if (xssModal) xssModal.classList.add('hidden');
    }
  });

  // Initialize UI & load data
  updateNavigationVisibility();
  loadData();
  if (window.lucide) lucide.createIcons();
});
