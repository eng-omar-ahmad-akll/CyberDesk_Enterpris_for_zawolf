// =============================================================================
// CyberDesk Enterprise - Application Logic & Enterprise RBAC Orchestrator
// Hardened with explicit DOM Event Listeners & Zero Inline Handlers (OWASP CSP Safe)
// Supports 5 Departments, 65 Enterprise Identities, and 4-Tier Granular RBAC
// =============================================================================

// Default Fallback Identities if Directory API is booting
const DEFAULT_USER = Object.freeze({
  id: 'emp-fin-primary',
  name: 'Alice Morgan',
  email: 'finance.user@cyberdesk.internal',
  role: 'employee',
  department: 'Finance',
  title: 'Senior Financial Analyst',
  badge: 'Employee Portal',
  badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20'
});

const ROLE_METADATA = {
  employee: {
    badge: 'Employee Portal',
    badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    description: 'Self-Service Support, Ticket Submission & Status Tracking'
  },
  team_lead: {
    badge: 'Team Leader',
    badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    description: 'Departmental Queue Oversight, State Transitions & Supervisory Approvals'
  },
  it_support: {
    badge: 'IT Support Specialist',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    description: 'Global Triage Queue, Cross-Department Diagnostics & Technical Work Notes'
  },
  it_agent: {
    badge: 'IT Support Specialist',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    description: 'Global Triage Queue, Cross-Department Diagnostics & Technical Work Notes'
  },
  sec_admin: {
    badge: 'SecOps Administrator',
    badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    description: 'Full Triage, Security Incident Response & Immutable SIEM Audit Trail'
  }
};

const DEPARTMENTS_LIST = [
  'IT Infrastructure',
  'Cyber Security',
  'Software Development',
  'Operations',
  'Finance'
];

// Fallback directory in case directory endpoint is booting or unreachable
const FALLBACK_DIRECTORY = {
  departments: [
    { id: 'dept-fin', name: 'Finance' },
    { id: 'dept-cyber', name: 'Cyber Security' },
    { id: 'dept-infra', name: 'IT Infrastructure' },
    { id: 'dept-dev', name: 'Software Development' },
    { id: 'dept-ops', name: 'Operations' }
  ],
  department_users: [
    { id: 'emp-fin-primary', name: 'Alice Morgan', email: 'finance.user@cyberdesk.internal', role: 'employee', department: 'Finance', title: 'Senior Financial Analyst' },
    { id: 'emp-cyber-primary', name: 'Marcus Holloway', email: 'cyber.user@cyberdesk.internal', role: 'employee', department: 'Cyber Security', title: 'Security Operations Analyst' },
    { id: 'emp-infra-primary', name: 'Victor Stone', email: 'infra.user@cyberdesk.internal', role: 'employee', department: 'IT Infrastructure', title: 'Senior Systems Engineer' },
    { id: 'emp-dev-primary', name: 'Linus Vance', email: 'dev.user@cyberdesk.internal', role: 'employee', department: 'Software Development', title: 'Principal Software Engineer' },
    { id: 'emp-ops-primary', name: 'Arthur Dent', email: 'ops.user@cyberdesk.internal', role: 'employee', department: 'Operations', title: 'Facilities & Logistics Lead' }
  ],
  team_leads: [
    { id: 'lead-fin', name: 'Elena Rostova', email: 'elena.rostova@cyberdesk.internal', role: 'team_lead', department: 'Finance', title: 'Finance Department Supervisor' },
    { id: 'lead-cyber', name: 'Sarah Connor', email: 'sarah.connor@cyberdesk.internal', role: 'team_lead', department: 'Cyber Security', title: 'Cyber Defense Lead' },
    { id: 'lead-infra', name: 'Gordon Freeman', email: 'gordon.freeman@cyberdesk.internal', role: 'team_lead', department: 'IT Infrastructure', title: 'Infrastructure Operations Lead' },
    { id: 'lead-dev', name: 'Ada Lovelace', email: 'ada.lovelace@cyberdesk.internal', role: 'team_lead', department: 'Software Development', title: 'Software Engineering Director' },
    { id: 'lead-ops', name: 'Jack Reacher', email: 'jack.reacher@cyberdesk.internal', role: 'team_lead', department: 'Operations', title: 'Site Reliability & Operations Manager' }
  ],
  it_support: [
    { id: 'supp-1', name: 'Alex Vance', email: 'alex.agent@cyberdesk.internal', role: 'it_support', department: 'IT Infrastructure', title: 'Senior Tier-2 Support Specialist' },
    { id: 'supp-2', name: 'Sam Fisher', email: 'triage.sam@cyberdesk.internal', role: 'it_support', department: 'IT Infrastructure', title: 'Global Triage Dispatcher' },
    { id: 'supp-3', name: 'Chloe Decker', email: 'triage.chloe@cyberdesk.internal', role: 'it_support', department: 'IT Infrastructure', title: 'Cross-Department Support Lead' },
    { id: 'supp-4', name: 'Lucas Scott', email: 'triage.lucas@cyberdesk.internal', role: 'it_support', department: 'IT Infrastructure', title: 'Hardware Diagnostics Specialist' },
    { id: 'supp-5', name: 'Maya Lin', email: 'triage.maya@cyberdesk.internal', role: 'it_support', department: 'IT Infrastructure', title: 'Field Operations Support' }
  ],
  sec_admin: [
    { id: 'sec-1', name: 'Marcus Holloway', email: 'marcus.secadmin@cyberdesk.internal', role: 'sec_admin', department: 'Cyber Security', title: 'Lead Security Administrator' },
    { id: 'sec-2', name: 'Neo Anderson', email: 'secadmin.neo@cyberdesk.internal', role: 'sec_admin', department: 'Cyber Security', title: 'Threat Intelligence Lead' },
    { id: 'sec-3', name: 'Trinity Bell', email: 'secadmin.trinity@cyberdesk.internal', role: 'sec_admin', department: 'Cyber Security', title: 'SIEM Incident Handler' },
    { id: 'sec-4', name: 'Cipher Vance', email: 'secadmin.cipher@cyberdesk.internal', role: 'sec_admin', department: 'Cyber Security', title: 'SOC Forensic Auditor' },
    { id: 'sec-5', name: 'Morpheus King', email: 'secadmin.morpheus@cyberdesk.internal', role: 'sec_admin', department: 'Cyber Security', title: 'Chief Information Security Analyst' }
  ],
  employees_by_dept: {}
};

/**
 * Initializes and guarantees a valid enterprise identity in state and localStorage.
 * Automatically recovers from null, undefined, or corrupted storage keys.
 */
function initUserSession() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('cyberdesk_active_user') : null;
    if (raw && raw !== 'undefined' && raw !== 'null') {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.email && parsed.role) {
        const meta = ROLE_METADATA[parsed.role] || ROLE_METADATA.employee;
        state.currentUser = {
          id: parsed.id || 'emp-fin-primary',
          name: parsed.name || 'Alice Morgan',
          email: parsed.email,
          role: parsed.role,
          department: parsed.department || 'Finance',
          title: parsed.title || 'Senior Financial Analyst',
          badge: parsed.badge || meta.badge,
          badgeColor: parsed.badgeColor || meta.badgeColor
        };
        state.currentRole = state.currentUser.role;
        return state.currentUser;
      }
    }
  } catch (err) {
    console.warn('[AUTH] Error recovering session from localStorage:', err);
  }

  // Guaranteed fallback default persona: Alice Morgan (Finance Employee)
  state.currentUser = { ...DEFAULT_USER };
  state.currentRole = DEFAULT_USER.role;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('cyberdesk_active_user', JSON.stringify(DEFAULT_USER));
    }
  } catch (e) {}
  return state.currentUser;
}

const state = {
  currentUser: { ...DEFAULT_USER },
  currentRole: DEFAULT_USER.role,
  activeTab: 'tickets', // 'tickets', 'create', 'triage', 'secadmin'
  directory: FALLBACK_DIRECTORY, // Fallback directory pre-populated
  activeLoginTab: 'department_users', // 'department_users', 'leads', 'support', 'secadmin', 'employees'
  loginDeptFilter: 'all',
  tickets: [],
  selectedTicket: null,
  auditLogs: [],
  telemetry: {},
  ticketFilters: {
    search: '',
    department: 'Finance', // Default to active user's department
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

// Auto-initialize identity immediately upon script evaluation
initUserSession();

// Expose core interfaces for browser console diagnostics & automation
if (typeof window !== 'undefined') {
  window.state = state;
  window.DEFAULT_USER = DEFAULT_USER;
  window.initUserSession = initUserSession;
  window.selectPersona = selectPersona;
  window.renderUserBadge = renderUserBadge;
  window.updateUserDisplay = updateUserDisplay;
  window.renderTickets = renderTickets;
  window.renderTriage = renderTriage;
  window.fetchTickets = fetchTickets;
  window.loadData = loadData;
}

// -----------------------------------------------------------------------------
// Authenticated API Client with RBAC Headers
// -----------------------------------------------------------------------------
async function apiFetch(endpoint, options = {}) {
  // Normalize endpoint URL: ensure relative path begins with /api if not already
  let normalizedEndpoint = endpoint;
  if (!normalizedEndpoint.startsWith('http://') && !normalizedEndpoint.startsWith('https://')) {
    if (!normalizedEndpoint.startsWith('/')) {
      normalizedEndpoint = '/' + normalizedEndpoint;
    }
    if (!normalizedEndpoint.startsWith('/api') && !normalizedEndpoint.startsWith('/api/')) {
      normalizedEndpoint = '/api' + normalizedEndpoint;
    }
  }

  // Guaranteed persona headers even if state was corrupted or null
  const user = (state.currentUser && state.currentUser.email) ? state.currentUser : DEFAULT_USER;
  const userRole = user.role || 'employee';
  const userEmail = user.email || 'finance.user@cyberdesk.internal';
  const userDept = user.department || 'Finance';

  const headers = {
    'x-user-role': userRole,
    'x-user-email': userEmail,
    'x-department': userDept,
    'x-user-department': userDept,
    'Authorization': `Bearer ${userEmail}`,
    ...(options.headers || {})
  };

  if (!headers['Content-Type'] && !(typeof FormData !== 'undefined' && options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const res = await fetch(normalizedEndpoint, { ...options, headers });
    const contentType = res.headers.get('content-type') || '';

    if (!res.ok) {
      const errorData = contentType.includes('application/json')
        ? await res.json()
        : { message: res.statusText };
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
// Safe Lucide Icons Initializer
// -----------------------------------------------------------------------------
function safeCreateIcons(opts) {
  if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
    try {
      window.lucide.createIcons(opts);
    } catch (e) {
      // Non-blocking icon rendering
    }
  }
}

// -----------------------------------------------------------------------------
// Toast Notification Engine (Zero Inline Event Handlers)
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

  const dismissBtn = toast.querySelector('.toast-dismiss-btn');
  if (dismissBtn) {
    dismissBtn.addEventListener('click', () => toast.remove());
  }

  container.appendChild(toast);
  safeCreateIcons({ root: toast });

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
// Enterprise Directory & Persona Authentication
// -----------------------------------------------------------------------------
async function fetchDirectory() {
  try {
    const res = await apiFetch('/api/auth/directory');
    if (res.success && res.data) {
      state.directory = res.data;
      renderLoginPersonas();
    }
  } catch (err) {
    console.warn('[AUTH DIRECTORY] Bootstrapping fallback directory...');
  }
}

async function selectPersona(email) {
  if (!email) return;

  let user = null;
  try {
    const res = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email })
    });

    if (res && res.success && res.data && res.data.user) {
      user = res.data.user;
    }
  } catch (err) {
    console.warn('[AUTH LOGIN] Network login request failed, resolving from directory cache:', err.message);
  }

  // Fallback to local directory cache if API request failed
  if (!user && state.directory) {
    const pool = [
      ...(state.directory.department_users || []),
      ...(state.directory.team_leads || []),
      ...(state.directory.it_support || []),
      ...(state.directory.sec_admin || [])
    ];
    if (state.directory.employees_by_dept) {
      Object.values(state.directory.employees_by_dept).forEach(arr => {
        if (Array.isArray(arr)) pool.push(...arr);
      });
    }
    user = pool.find(u => (u.email || '').toLowerCase() === email.toLowerCase());
  }

  if (user) {
    const meta = ROLE_METADATA[user.role] || ROLE_METADATA.employee;

    state.currentUser = {
      ...user,
      badge: meta.badge,
      badgeColor: meta.badgeColor,
      department: user.department || 'Finance'
    };
    state.currentRole = user.role;

    try {
      localStorage.setItem('cyberdesk_active_user', JSON.stringify(state.currentUser));
    } catch (e) {}

    // Close login modal
    const loginModal = document.getElementById('login-modal');
    if (loginModal) loginModal.classList.add('hidden');

    // Default active tab & department filter based on role
    if (user.role === 'employee' || user.role === 'team_lead') {
      state.activeTab = 'tickets';
      state.ticketFilters.department = user.department || 'Finance';
    } else if (user.role === 'it_support' || user.role === 'it_agent') {
      state.activeTab = 'triage';
      state.ticketFilters.department = 'all';
    } else if (user.role === 'sec_admin') {
      state.activeTab = 'secadmin';
      state.ticketFilters.department = 'all';
    }

    updateUserDisplay();
    renderUserBadge();
    renderNavigationTabs();
    updateDepartmentSelects();
    await loadData();

    showToast(`Authenticated as ${user.name} (${user.title || user.role})`, 'success');
  } else {
    showToast(`Could not authenticate identity for ${email}`, 'error');
  }
}

/**
 * Renders and refreshes the user identity badge in header.
 * Full null-safety protection against missing/undefined credentials.
 */
function renderUserBadge() {
  updateUserDisplay();
}

function updateUserDisplay() {
  const userDisplay = document.getElementById('current-user-display');
  if (!userDisplay) return;

  const u = (state.currentUser && state.currentUser.email) ? state.currentUser : DEFAULT_USER;
  const role = u?.role || 'employee';
  const meta = ROLE_METADATA[role] || ROLE_METADATA.employee;
  const name = u?.name || 'Alice Morgan';
  const dept = u?.department || 'Finance';
  const badge = u?.badge || meta?.badge || 'Employee Portal';
  const badgeColor = u?.badgeColor || meta?.badgeColor || 'bg-blue-500/10 text-blue-400 border-blue-500/20';
  const shortBadge = (typeof badge === 'string' && badge.trim()) ? badge.split(' ')[0] : 'User';

  userDisplay.innerHTML = `
    <div class="hidden sm:block text-right min-w-0">
      <div class="text-xs font-bold text-slate-100 truncate max-w-[140px] md:max-w-none">${CyberSecurity.sanitizeHTML(name)}</div>
      <div class="text-[10px] text-slate-400 font-mono truncate max-w-[140px] md:max-w-none">${CyberSecurity.sanitizeHTML(dept)}</div>
    </div>
    <span class="user-role-badge px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] font-bold rounded-lg border font-mono shrink-0 ${badgeColor}">
      <span class="sm:hidden">${CyberSecurity.sanitizeHTML(shortBadge)}</span>
      <span class="hidden sm:inline">${CyberSecurity.sanitizeHTML(badge)}</span>
    </span>
  `;
}

function updateDepartmentSelects() {
  const createDeptSelect = document.getElementById('ticket-dept');
  if (createDeptSelect) {
    if (state.currentRole === 'employee' || state.currentRole === 'team_lead') {
      createDeptSelect.value = state.currentUser.department;
      createDeptSelect.disabled = true;
    } else {
      createDeptSelect.disabled = false;
      createDeptSelect.value = state.currentUser.department || 'Operations';
    }
  }

  const deptFilter = document.getElementById('ticket-dept-filter');
  if (deptFilter) {
    if (state.currentRole === 'employee' || state.currentRole === 'team_lead') {
      deptFilter.value = state.currentUser.department;
      deptFilter.disabled = true;
      state.ticketFilters.department = state.currentUser.department;
    } else {
      deptFilter.disabled = false;
      deptFilter.value = state.ticketFilters.department || 'all';
    }
  }
}

// -----------------------------------------------------------------------------
// Role-Adaptive Navigation Bar Rendering
// -----------------------------------------------------------------------------
function renderNavigationTabs() {
  const container = document.getElementById('nav-tabs-container');
  if (!container) return;

  const role = state.currentRole;
  let tabs = [];

  if (role === 'employee') {
    tabs = [
      { id: 'tickets', label: 'My Tickets', icon: 'ticket' },
      { id: 'create', label: 'New Incident / Request', icon: 'plus-circle' }
    ];
  } else if (role === 'team_lead') {
    tabs = [
      { id: 'tickets', label: `${state.currentUser.department} Department Queue`, icon: 'folder-kanban' },
      { id: 'triage', label: 'Department Triage', icon: 'list-checks' },
      { id: 'create', label: 'New Incident / Request', icon: 'plus-circle' }
    ];
  } else if (role === 'it_support' || role === 'it_agent') {
    tabs = [
      { id: 'triage', label: 'Global Triage Queue', icon: 'life-buoy' },
      { id: 'tickets', label: 'All Department Tickets', icon: 'layers' },
      { id: 'create', label: 'New Incident / Request', icon: 'plus-circle' }
    ];
  } else if (role === 'sec_admin') {
    tabs = [
      { id: 'secadmin', label: 'SecOps SIEM & Threat Telemetry', icon: 'shield-alert' },
      { id: 'triage', label: 'Global Triage Queue', icon: 'life-buoy' },
      { id: 'tickets', label: 'All Department Tickets', icon: 'layers' },
      { id: 'create', label: 'New Incident / Request', icon: 'plus-circle' }
    ];
  }

  container.innerHTML = tabs.map(tab => {
    const isActive = state.activeTab === tab.id;
    return `
      <button type="button" data-tab="${tab.id}" class="nav-tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
        isActive
          ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
      }">
        <i data-lucide="${tab.icon}" class="w-3.5 h-3.5"></i>
        <span>${tab.label}</span>
      </button>
    `;
  }).join('');

  // Attach event listeners to generated navigation buttons
  container.querySelectorAll('.nav-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab));
  });

  safeCreateIcons({ root: container });

  renderCurrentTab();
}

function setTab(tabName) {
  state.activeTab = tabName;
  renderNavigationTabs();
}

// -----------------------------------------------------------------------------
// Persona Switcher Modal Grid Rendering
// -----------------------------------------------------------------------------
function renderLoginPersonas() {
  const grid = document.getElementById('login-personas-grid');
  if (!grid || !state.directory) return;

  const tab = state.activeLoginTab;
  const deptFilter = state.loginDeptFilter;
  let usersToDisplay = [];

  if (tab === 'department_users') {
    const deptUsers = state.directory.department_users || [];
    if (deptFilter === 'all') {
      usersToDisplay = deptUsers;
    } else {
      usersToDisplay = deptUsers.filter(u => u.department === deptFilter);
    }
  } else if (tab === 'leads') {
    const leads = state.directory.team_leads || [];
    if (deptFilter === 'all') {
      usersToDisplay = leads;
    } else {
      usersToDisplay = leads.filter(u => u.department === deptFilter);
    }
  } else if (tab === 'support') {
    usersToDisplay = state.directory.it_support || [];
  } else if (tab === 'secadmin') {
    usersToDisplay = state.directory.sec_admin || [];
  } else if (tab === 'employees') {
    const byDept = state.directory.employees_by_dept || {};
    if (deptFilter === 'all') {
      Object.values(byDept).forEach(arr => usersToDisplay.push(...arr));
    } else {
      usersToDisplay = byDept[deptFilter] || [];
    }
  }

  if (usersToDisplay.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-8 text-center text-xs text-slate-500">
        No personnel found for the selected department filter.
      </div>
    `;
    return;
  }

  grid.innerHTML = usersToDisplay.map(user => {
    const isSelected = (state.currentUser?.email || '').toLowerCase() === (user.email || '').toLowerCase();
    const meta = ROLE_METADATA[user.role] || ROLE_METADATA.employee;

    return `
      <div data-persona-email="${user.email}" data-email="${user.email}" class="persona-card persona-btn p-3 rounded-xl border cursor-pointer transition flex flex-col justify-between ${
        isSelected
          ? 'bg-blue-600/15 border-blue-500 shadow-md shadow-blue-500/10'
          : 'bg-slate-900 hover:bg-slate-800/80 border-slate-800 hover:border-slate-700'
      }">
        <div class="flex items-start justify-between gap-2 mb-1.5">
          <div class="min-w-0">
            <div class="text-xs font-bold text-slate-200 truncate flex items-center gap-1.5">
              <span>${CyberSecurity.sanitizeHTML(user.name)}</span>
              ${isSelected ? '<span class="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>' : ''}
            </div>
            <div class="text-[11px] text-slate-400 truncate">${CyberSecurity.sanitizeHTML(user.title)}</div>
          </div>
          <span class="px-1.5 py-0.5 text-[9px] font-bold rounded border font-mono shrink-0 ${meta.badgeColor}">
            ${meta.badge}
          </span>
        </div>
        <div class="flex items-center justify-between text-[10px] text-slate-500 pt-1.5 border-t border-slate-800/60 font-mono">
          <span class="text-slate-400 truncate">${CyberSecurity.sanitizeHTML(user.department)}</span>
          <span class="text-cyan-400 truncate">${CyberSecurity.sanitizeHTML(user.email)}</span>
        </div>
      </div>
    `;
  }).join('');
}

// -----------------------------------------------------------------------------
// Data Fetching & Sync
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
    if (state.ticketFilters.status && state.ticketFilters.status !== 'all') {
      params.append('status', state.ticketFilters.status);
    }
    if (state.ticketFilters.priority && state.ticketFilters.priority !== 'all') {
      params.append('priority', state.ticketFilters.priority);
    }
    if (state.ticketFilters.category && state.ticketFilters.category !== 'all') {
      params.append('category', state.ticketFilters.category);
    }
    if (state.ticketFilters.search) {
      params.append('search', state.ticketFilters.search);
    }

    // Unconditionally append active department parameter
    const activeDept = (state.currentRole === 'employee' || state.currentRole === 'team_lead')
      ? (state.currentUser?.department || 'Finance')
      : (state.ticketFilters.department || state.currentUser?.department || 'all');
    params.append('department', activeDept);

    const res = await apiFetch(`/api/tickets?${params.toString()}`);
    state.tickets = Array.isArray(res.data) ? res.data : [];
    renderTickets();
    renderTriage();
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
// View Switching & Rendering
// -----------------------------------------------------------------------------
function renderCurrentTab() {
  const container = document.getElementById('view-container');
  if (!container) return;

  document.getElementById('view-tickets').classList.toggle('hidden', state.activeTab !== 'tickets');
  document.getElementById('view-create').classList.toggle('hidden', state.activeTab !== 'create');
  document.getElementById('view-triage').classList.toggle('hidden', state.activeTab !== 'triage');
  document.getElementById('view-secadmin').classList.toggle('hidden', state.activeTab !== 'secadmin');

  // Dynamic headings based on role
  const ticketsHeading = document.getElementById('tickets-view-heading');
  const ticketsSubheading = document.getElementById('tickets-view-subheading');
  if (ticketsHeading) {
    if (state.currentRole === 'employee') {
      ticketsHeading.innerText = 'My Submitted Tickets';
      ticketsSubheading.innerText = `Viewing requests submitted by ${state.currentUser.email}.`;
    } else if (state.currentRole === 'team_lead') {
      ticketsHeading.innerText = `${state.currentUser.department} Department Tickets`;
      ticketsSubheading.innerText = `Supervisory oversight for ${state.currentUser.department} personnel.`;
    } else {
      ticketsHeading.innerText = 'Enterprise Global Tickets';
      ticketsSubheading.innerText = 'Cross-departmental ticket monitoring and dispatch.';
    }
  }

  if (state.activeTab === 'tickets') renderTickets();
  if (state.activeTab === 'triage') renderTriage();
  if (state.activeTab === 'secadmin') {
    renderTelemetry();
    renderAuditLogs();
  }

  safeCreateIcons();
}

function getPriorityBadge(priority) {
  const map = {
    critical: 'bg-rose-500/10 text-rose-400 border-rose-500/30 glow-critical font-bold',
    high: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    medium: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    low: 'bg-slate-500/10 text-slate-400 border-slate-500/30'
  };
  return `<span class="px-2 py-0.5 text-[10px] uppercase tracking-wider rounded border font-mono ${map[priority] || map.low}">${priority}</span>`;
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
  return `<span class="px-2 py-0.5 text-[10px] font-semibold capitalize rounded-full border ${map[status] || map.open}">${label}</span>`;
}

function getDepartmentPill(dept) {
  const colors = {
    'Finance': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    'IT Infrastructure': 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    'Cyber Security': 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    'Software Development': 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    'Operations': 'bg-amber-500/10 text-amber-400 border-amber-500/20'
  };
  const cls = colors[dept] || 'bg-slate-800 text-slate-300 border-slate-700';
  return `<span class="px-2 py-0.5 text-[10px] font-semibold rounded-md border font-mono ${cls}">${CyberSecurity.sanitizeHTML(dept || 'General')}</span>`;
}

// -----------------------------------------------------------------------------
// Tickets Grid Renderer
// -----------------------------------------------------------------------------
function renderTickets() {
  const listEl = document.getElementById('tickets-list');
  const countEl = document.getElementById('tickets-count');
  if (!listEl) return;

  const tickets = Array.isArray(state.tickets) ? state.tickets : [];
  if (countEl) {
    countEl.innerText = `${tickets.length} Ticket${tickets.length === 1 ? '' : 's'}`;
  }

  if (tickets.length === 0) {
    const isEmployee = (state.currentRole || (state.currentUser && state.currentUser.role)) === 'employee';
    listEl.innerHTML = `
      <div class="col-span-full py-16 text-center cyber-card rounded-2xl">
        <i data-lucide="inbox" class="w-12 h-12 text-slate-600 mx-auto mb-3"></i>
        <h4 class="text-base font-semibold text-slate-300">No Tickets Found</h4>
        <p class="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          ${isEmployee ? 'You have no tickets matching this criteria. Click "New Incident / Request" to submit one.' : 'No tickets match the active search and filter constraints.'}
        </p>
      </div>
    `;
    safeCreateIcons({ root: listEl });
    return;
  }

  listEl.innerHTML = tickets.map(ticket => {
    if (!ticket) return '';
    const ticketId = ticket.id || '';
    const ticketNum = ticket.ticket_number || ticket.id || 'CD-000';
    const dept = ticket.department || 'Finance';
    const priority = ticket.priority || 'medium';
    const status = ticket.status || 'open';
    const title = ticket.title || 'Untitled Ticket';
    const desc = ticket.description || 'No description provided.';
    const ip = ticket.ip_address || '10.20.10.x';
    const vlan = ticket.vlan || ticket.subnet || '';
    const assetTag = ticket.asset_tag || 'N/A';
    const category = ticket.category || 'General';
    const notesCount = ticket.notes_count || (Array.isArray(ticket.notes) ? ticket.notes.length : 0);

    return `
      <div data-ticket-id="${CyberSecurity.sanitizeHTML(ticketId)}" class="ticket-card-item cyber-card p-5 rounded-2xl cursor-pointer hover:border-blue-500/50 flex flex-col justify-between group">
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-xs font-mono font-bold text-blue-400">${CyberSecurity.sanitizeHTML(ticketNum)}</span>
              ${getDepartmentPill(dept)}
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${getPriorityBadge(priority)}
              ${getStatusBadge(status)}
            </div>
          </div>
          <h3 class="text-sm font-bold text-slate-100 group-hover:text-blue-400 transition mb-1.5 line-clamp-1">
            ${CyberSecurity.sanitizeHTML(title)}
          </h3>
          <p class="text-xs text-slate-400 line-clamp-2 mb-3">
            ${CyberSecurity.sanitizeHTML(desc)}
          </p>
        </div>

        <div>
          <!-- Network IP & Subnet Telemetry Tag -->
          <div class="flex items-center justify-between text-[10px] font-mono mb-2.5 pb-2 border-b border-slate-800/60">
            <span class="flex items-center gap-1 text-cyan-400 bg-cyan-950/40 px-1.5 py-0.5 rounded border border-cyan-800/50">
              <i data-lucide="network" class="w-3 h-3 text-cyan-400"></i> ${CyberSecurity.sanitizeHTML(ip)}
            </span>
            <span class="text-slate-400 truncate max-w-[150px]" title="${CyberSecurity.sanitizeHTML(vlan)}">
              ${CyberSecurity.sanitizeHTML(vlan)}
            </span>
          </div>

          <div class="flex items-center justify-between text-[11px] text-slate-400">
            <div class="flex items-center gap-2">
              <span class="font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-300">
                ${CyberSecurity.sanitizeHTML(assetTag)}
              </span>
              <span class="text-slate-500">${CyberSecurity.sanitizeHTML(category)}</span>
            </div>
            <div class="flex items-center gap-1 text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-800 font-mono text-[10px]">
              <i data-lucide="message-square" class="w-3 h-3 text-blue-400"></i>
              <span>${notesCount}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  safeCreateIcons({ root: listEl });
}

// -----------------------------------------------------------------------------
// Enterprise Triage Queue Table & Mobile Stacked Cards
// -----------------------------------------------------------------------------
function renderTriage() {
  const tableBody = document.getElementById('triage-table-body');
  const mobileCards = document.getElementById('triage-cards-mobile');
  const countEl = document.getElementById('triage-count');
  if (!tableBody && !mobileCards) return;

  if (countEl) countEl.innerText = `${state.tickets.length} Tickets in Queue`;

  const userRole = state.currentRole;
  const userDept = state.currentUser.department;

  const validTickets = (Array.isArray(state.tickets) ? state.tickets : []).filter(Boolean);

  if (validTickets.length === 0) {
    if (tableBody) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7" class="py-12 text-center text-slate-500 text-xs">
            Queue cleared. No active tickets require triage at this moment.
          </td>
        </tr>
      `;
    }
    if (mobileCards) {
      mobileCards.innerHTML = `
        <div class="py-8 text-center text-slate-500 text-xs cyber-card rounded-2xl p-4">
          Queue cleared. No active tickets require triage at this moment.
        </div>
      `;
    }
    return;
  }

  if (tableBody) {
    tableBody.innerHTML = validTickets.map(ticket => {
      const ticketId = ticket.id || '';
      const ticketDept = ticket.department || 'Finance';
      const ticketNum = ticket.ticket_number || ticket.id || 'CD-000';
      const ticketTitle = ticket.title || 'Untitled';
      const ticketCreatedBy = ticket.created_by || 'Unknown';
      const ticketAsset = ticket.asset_tag || 'N/A';
      const ticketIP = ticket.ip_address || '10.20.10.x';
      const ticketPriority = ticket.priority || 'medium';
      const ticketStatus = ticket.status || 'open';

      const canTransition = (
        userRole === 'it_support' ||
        userRole === 'it_agent' ||
        userRole === 'sec_admin' ||
        (userRole === 'team_lead' && (ticketDept || '').toLowerCase() === (userDept || '').toLowerCase())
      );

      return `
        <tr data-ticket-id="${ticketId}" class="triage-row hover:bg-slate-800/40 border-b border-slate-800/50 transition cursor-pointer">
          <td class="py-3 px-4 text-xs font-mono font-bold text-blue-400 whitespace-nowrap">
            ${CyberSecurity.sanitizeHTML(ticketNum)}
          </td>
          <td class="py-3 px-4">
            <div class="text-xs font-semibold text-slate-200 line-clamp-1">${CyberSecurity.sanitizeHTML(ticketTitle)}</div>
            <div class="text-[11px] text-slate-500 line-clamp-1">${CyberSecurity.sanitizeHTML(ticketCreatedBy)}</div>
          </td>
          <td class="py-3 px-4 whitespace-nowrap">
            ${getDepartmentPill(ticketDept)}
          </td>
          <td class="py-3 px-4 whitespace-nowrap">
            <div class="font-mono text-xs text-cyan-300">${CyberSecurity.sanitizeHTML(ticketAsset)}</div>
            <div class="font-mono text-[10px] text-cyan-400/80 flex items-center gap-1">
              <i data-lucide="network" class="w-2.5 h-2.5"></i> ${CyberSecurity.sanitizeHTML(ticketIP)}
            </div>
          </td>
          <td class="py-3 px-4 whitespace-nowrap">
            ${getPriorityBadge(ticketPriority)}
          </td>
          <td class="py-3 px-4 whitespace-nowrap">
            ${canTransition ? `
              <select data-ticket-id="${ticketId}" class="triage-status-select bg-slate-900 border border-slate-700 text-xs rounded-lg px-2.5 py-1 text-slate-200 focus:outline-none focus:border-blue-500 font-mono">
                <option value="open" ${ticketStatus === 'open' ? 'selected' : ''}>Open</option>
                <option value="in_progress" ${ticketStatus === 'in_progress' ? 'selected' : ''}>In Progress</option>
                <option value="waiting" ${ticketStatus === 'waiting' ? 'selected' : ''}>Waiting</option>
                <option value="resolved" ${ticketStatus === 'resolved' ? 'selected' : ''}>Resolved</option>
                <option value="closed" ${ticketStatus === 'closed' ? 'selected' : ''}>Closed</option>
              </select>
            ` : `
              ${getStatusBadge(ticketStatus)}
            `}
          </td>
          <td class="py-3 px-4 text-right whitespace-nowrap">
            <button type="button" data-ticket-id="${ticketId}" class="triage-inspect-btn px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-blue-400 rounded-lg border border-slate-700 transition font-semibold">
              Inspect & Reply
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  if (mobileCards) {
    mobileCards.innerHTML = validTickets.map(ticket => {
      const ticketId = ticket.id || '';
      const ticketDept = ticket.department || 'Finance';
      const ticketNum = ticket.ticket_number || ticket.id || 'CD-000';
      const ticketTitle = ticket.title || 'Untitled';
      const ticketDesc = ticket.description || '';
      const ticketCreatedBy = ticket.created_by || 'Unknown';
      const ticketAsset = ticket.asset_tag || 'N/A';
      const ticketIP = ticket.ip_address || '10.20.10.x';
      const ticketNet = ticket.vlan || ticket.subnet || '';
      const ticketPriority = ticket.priority || 'medium';
      const ticketStatus = ticket.status || 'open';
      const ticketNotesCount = ticket.notes_count || (Array.isArray(ticket.notes) ? ticket.notes.length : 0);

      const canTransition = (
        userRole === 'it_support' ||
        userRole === 'it_agent' ||
        userRole === 'sec_admin' ||
        (userRole === 'team_lead' && (ticketDept || '').toLowerCase() === (userDept || '').toLowerCase())
      );

      return `
        <div data-ticket-id="${ticketId}" class="triage-card-mobile cyber-card p-4 rounded-2xl space-y-3 cursor-pointer hover:border-blue-500/50 transition">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-mono font-bold text-blue-400">${CyberSecurity.sanitizeHTML(ticketNum)}</span>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${getDepartmentPill(ticketDept)}
              ${getPriorityBadge(ticketPriority)}
            </div>
          </div>

          <div>
            <h4 class="text-sm font-bold text-slate-200 line-clamp-1">${CyberSecurity.sanitizeHTML(ticketTitle)}</h4>
            <p class="text-xs text-slate-400 mt-1 line-clamp-2">${CyberSecurity.sanitizeHTML(ticketDesc)}</p>
            <div class="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-800/60 text-[10px] font-mono">
              <span class="text-cyan-400 bg-cyan-950/40 px-1.5 py-0.5 rounded border border-cyan-800/50 flex items-center gap-1">
                <i data-lucide="network" class="w-3 h-3 text-cyan-400"></i> ${CyberSecurity.sanitizeHTML(ticketIP)}
              </span>
              <span class="text-slate-400 truncate max-w-[140px]">${CyberSecurity.sanitizeHTML(ticketNet)}</span>
            </div>
            <div class="text-[10px] text-slate-500 mt-1 font-mono truncate">By: ${CyberSecurity.sanitizeHTML(ticketCreatedBy)} • Asset: ${CyberSecurity.sanitizeHTML(ticketAsset)}</div>
          </div>

          <div class="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
            <div>
              ${canTransition ? `
                <select data-ticket-id="${ticketId}" class="triage-status-select bg-slate-900 border border-slate-700 text-xs rounded-lg px-2 py-1 text-slate-200 focus:outline-none focus:border-blue-500 font-mono">
                  <option value="open" ${ticketStatus === 'open' ? 'selected' : ''}>Open</option>
                  <option value="in_progress" ${ticketStatus === 'in_progress' ? 'selected' : ''}>In Progress</option>
                  <option value="waiting" ${ticketStatus === 'waiting' ? 'selected' : ''}>Waiting</option>
                  <option value="resolved" ${ticketStatus === 'resolved' ? 'selected' : ''}>Resolved</option>
                  <option value="closed" ${ticketStatus === 'closed' ? 'selected' : ''}>Closed</option>
                </select>
              ` : `
                ${getStatusBadge(ticketStatus)}
              `}
            </div>
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                <i data-lucide="message-square" class="w-3 h-3 text-blue-400"></i> ${ticketNotesCount}
              </span>
              <button type="button" data-ticket-id="${ticketId}" class="triage-inspect-btn px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-blue-400 font-semibold rounded-lg border border-slate-700 transition">
                Inspect & Reply
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  safeCreateIcons();
}

// -----------------------------------------------------------------------------
// SecAdmin SIEM Dashboard & Audit Trail
// -----------------------------------------------------------------------------
function renderTelemetry() {
  const t = state.telemetry;
  const cards = [
    { label: 'Active Incidents', val: t.total || state.tickets.length, icon: 'shield-alert', color: 'text-blue-400' },
    { label: 'Critical Backlog', val: t.criticalCount || 0, icon: 'flame', color: 'text-rose-400', glow: (t.criticalCount || 0) > 0 },
    { label: 'Security Alerts', val: t.securityIncidents || 0, icon: 'alert-triangle', color: 'text-amber-400' },
    { label: 'SIEM Audit Events', val: t.totalAuditLogs || state.auditLogs.length, icon: 'database', color: 'text-emerald-400' }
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

  safeCreateIcons({ root: container });
}

function renderAuditLogs() {
  const tableBody = document.getElementById('audit-table-body');
  const mobileAuditCards = document.getElementById('audit-cards-mobile');
  const countEl = document.getElementById('audit-count');
  if (!tableBody && !mobileAuditCards) return;

  if (countEl) countEl.innerText = `${state.auditLogs.length} Events Ingested`;

  if (state.auditLogs.length === 0) {
    if (tableBody) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" class="py-12 text-center text-slate-500 text-xs">
            No audit records found matching active filter criteria.
          </td>
        </tr>
      `;
    }
    if (mobileAuditCards) {
      mobileAuditCards.innerHTML = `
        <div class="py-8 text-center text-slate-500 text-xs cyber-card rounded-xl p-4">
          No audit records found matching active filter criteria.
        </div>
      `;
    }
    return;
  }

  if (tableBody) {
    tableBody.innerHTML = state.auditLogs.map(log => {
      const isAlert = (log.action || '').includes('UNAUTHORIZED') ||
                      (log.action || '').includes('DENIED') ||
                      (log.action || '').includes('BREACH');

      return `
        <tr data-audit-id="${log.id || log.audit_id}" class="audit-row hover:bg-slate-800/60 border-b border-slate-800/50 transition font-mono text-[11px] cursor-pointer ${isAlert ? 'bg-rose-950/20' : ''}">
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
            <div class="text-slate-200 font-semibold">${CyberSecurity.sanitizeHTML(log.actor_email)}</div>
            <div class="text-[10px] text-slate-500 font-sans">${CyberSecurity.sanitizeHTML(log.actor_role)}</div>
          </td>
          <td class="py-2.5 px-3 whitespace-nowrap">
            <span class="text-cyan-400 font-bold bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/50 flex items-center gap-1 w-fit">
              <i data-lucide="network" class="w-3 h-3 text-cyan-400"></i> ${CyberSecurity.sanitizeHTML(log.ip_address)}
            </span>
            <span class="text-[10px] text-slate-400 block mt-0.5">${CyberSecurity.sanitizeHTML(log.vlan || log.details?.vlan || '')}</span>
          </td>
          <td class="py-2.5 px-3 text-slate-400 max-w-xs truncate" title="${CyberSecurity.sanitizeHTML(JSON.stringify(log.details))}">
            ${CyberSecurity.sanitizeHTML(JSON.stringify(log.details))}
          </td>
        </tr>
      `;
    }).join('');
  }

  if (mobileAuditCards) {
    mobileAuditCards.innerHTML = state.auditLogs.slice(0, 50).map(log => {
      const isAlert = (log.action || '').includes('UNAUTHORIZED') ||
                      (log.action || '').includes('DENIED') ||
                      (log.action || '').includes('BREACH');

      return `
        <div data-audit-id="${log.id || log.audit_id}" class="audit-card-mobile cyber-card p-3.5 rounded-xl space-y-2 font-mono text-[11px] cursor-pointer hover:border-cyan-500/50 transition ${isAlert ? 'bg-rose-950/25 border-rose-500/40' : ''}">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2 py-0.5 rounded font-bold ${isAlert ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-cyan-400'}">
              ${CyberSecurity.sanitizeHTML(log.action)}
            </span>
            <span class="text-slate-400 text-[10px]">${new Date(log.created_at).toLocaleTimeString()}</span>
          </div>
          <div class="text-slate-300 font-semibold truncate">Target: ${CyberSecurity.sanitizeHTML(log.resource_id || log.resource_type)}</div>
          <div class="flex items-center justify-between text-[10px] pt-1 border-t border-slate-800/60">
            <span class="text-cyan-400 bg-cyan-950/40 px-1.5 py-0.5 rounded border border-cyan-800/50 flex items-center gap-1">
              <i data-lucide="network" class="w-3 h-3"></i> ${CyberSecurity.sanitizeHTML(log.ip_address)}
            </span>
            <span class="text-slate-400 truncate max-w-[140px]">${CyberSecurity.sanitizeHTML(log.vlan || log.details?.vlan || '')}</span>
          </div>
          <div class="text-slate-400 text-[10px] truncate">Actor: ${CyberSecurity.sanitizeHTML(log.actor_email)} (${CyberSecurity.sanitizeHTML(log.actor_role)})</div>
          <div class="text-slate-500 text-[10px] truncate" title="${CyberSecurity.sanitizeHTML(JSON.stringify(log.details))}">Telemetry: ${CyberSecurity.sanitizeHTML(JSON.stringify(log.details))}</div>
        </div>
      `;
    }).join('');
  }
}

// -----------------------------------------------------------------------------
// SIEM Audit Event Inspector Modal
// -----------------------------------------------------------------------------
function openAuditDetailModal(auditId) {
  const log = state.auditLogs.find(l => l.id === auditId || l.audit_id === auditId);
  if (!log) return;

  const modal = document.getElementById('audit-modal');
  const content = document.getElementById('audit-modal-content');
  if (!modal || !content) return;

  const isAlert = (log.action || '').includes('UNAUTHORIZED') ||
                  (log.action || '').includes('DENIED') ||
                  (log.action || '').includes('BREACH') ||
                  (log.action || '').includes('ALERT');

  const dept = log.department || log.details?.department || 'Finance';
  const vlan = log.vlan || log.details?.vlan || 'VLAN 10 (CORE-MGMT)';
  const subnet = log.subnet || log.details?.subnet || '10.20.10.0/24';

  content.innerHTML = `
    <div class="flex items-start justify-between border-b border-slate-800 pb-4 mb-4 gap-3">
      <div class="min-w-0">
        <div class="flex items-center gap-2 mb-2 flex-wrap">
          <span class="font-mono text-xs font-bold text-cyan-400">${CyberSecurity.sanitizeHTML(log.audit_id || log.id)}</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold font-mono ${isAlert ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 glow-critical' : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'}">
            ${CyberSecurity.sanitizeHTML(log.action)}
          </span>
          <span class="font-mono text-xs bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/40 text-cyan-300 flex items-center gap-1">
            <i data-lucide="network" class="w-3.5 h-3.5 text-cyan-400"></i> ${CyberSecurity.sanitizeHTML(log.ip_address)}
          </span>
          <span class="font-mono text-xs bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-300">
            ${CyberSecurity.sanitizeHTML(vlan)}
          </span>
        </div>
        <h2 class="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
          <span>Target:</span> <span class="font-mono text-cyan-300">${CyberSecurity.sanitizeHTML(log.resource_id || log.resource_type)}</span>
        </h2>
      </div>
      <button type="button" id="close-audit-modal-btn" class="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition shrink-0">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>

    <div class="space-y-4">
      <!-- 4-Stat Metric Grid -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="cyber-card p-3 rounded-xl">
          <div class="text-[10px] uppercase font-semibold text-slate-400">Security Outcome</div>
          <div class="text-xs font-mono font-bold mt-1 ${isAlert ? 'text-rose-400' : 'text-emerald-400'}">
            ${log.details?.status ? `HTTP ${log.details.status}` : (isAlert ? 'BLOCKED' : 'COMMITTED')}
          </div>
        </div>
        <div class="cyber-card p-3 rounded-xl">
          <div class="text-[10px] uppercase font-semibold text-slate-400">Subnet CIDR</div>
          <div class="text-xs font-mono font-bold text-slate-200 mt-1">${CyberSecurity.sanitizeHTML(subnet)}</div>
        </div>
        <div class="cyber-card p-3 rounded-xl">
          <div class="text-[10px] uppercase font-semibold text-slate-400">Department Scope</div>
          <div class="text-xs font-semibold text-cyan-300 mt-1 truncate">${CyberSecurity.sanitizeHTML(dept)}</div>
        </div>
        <div class="cyber-card p-3 rounded-xl">
          <div class="text-[10px] uppercase font-semibold text-slate-400">Severity Tier</div>
          <div class="text-xs font-mono font-bold mt-1 ${isAlert ? 'text-rose-400' : 'text-blue-400'}">
            ${CyberSecurity.sanitizeHTML(log.details?.severity || (isAlert ? 'HIGH' : 'NORMAL'))}
          </div>
        </div>
      </div>

      <!-- Actor & Event Details -->
      <div class="cyber-card p-4 rounded-xl space-y-2.5 text-xs">
        <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
          <span>Actor Context & Signatures</span>
          <span class="font-mono text-[10px] text-slate-500">${new Date(log.created_at).toLocaleString()}</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 font-mono text-[11px]">
          <div><span class="text-slate-500">Actor Identity:</span> <span class="text-slate-200 font-bold">${CyberSecurity.sanitizeHTML(log.actor_email)}</span></div>
          <div><span class="text-slate-500">Role Clearance:</span> <span class="text-cyan-300 uppercase">${CyberSecurity.sanitizeHTML(log.actor_role)}</span></div>
          <div><span class="text-slate-500">User Agent:</span> <span class="text-slate-300 text-[10px] truncate block">${CyberSecurity.sanitizeHTML(log.user_agent || 'Unknown')}</span></div>
          <div><span class="text-slate-500">Timestamp (UTC):</span> <span class="text-slate-400 text-[10px]">${new Date(log.created_at).toISOString()}</span></div>
        </div>
      </div>

      <!-- Raw Ingested Telemetry JSON Block -->
      <div class="cyber-card p-4 rounded-xl space-y-2">
        <div class="flex items-center justify-between">
          <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-mono">
            <i data-lucide="file-json" class="w-4 h-4 text-cyan-400"></i>
            <span>Ingested Telemetry Payload (JSON)</span>
          </div>
          <button type="button" id="copy-audit-json-btn" class="px-2.5 py-1 text-[11px] font-mono rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition flex items-center gap-1">
            <i data-lucide="copy" class="w-3 h-3"></i> Copy Payload
          </button>
        </div>
        <pre class="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] font-mono text-cyan-300 overflow-x-auto max-h-56 leading-relaxed select-all"><code>${CyberSecurity.sanitizeHTML(JSON.stringify(log, null, 2))}</code></pre>
      </div>
    </div>
  `;

  const closeBtn = document.getElementById('close-audit-modal-btn');
  if (closeBtn) closeBtn.addEventListener('click', closeAuditDetailModal);

  const copyBtn = document.getElementById('copy-audit-json-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(JSON.stringify(log, null, 2));
      showToast('SIEM Telemetry JSON copied to clipboard.', 'success');
    });
  }

  modal.classList.remove('hidden');
  safeCreateIcons({ root: content });
}

function closeAuditDetailModal() {
  const modal = document.getElementById('audit-modal');
  if (modal) modal.classList.add('hidden');
}

// -----------------------------------------------------------------------------
// Direct Status Update Handler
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

function getAuthorRoleBadge(role) {
  const map = {
    employee: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    team_lead: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    it_support: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    sec_admin: 'bg-rose-500/10 text-rose-400 border-rose-500/30'
  };
  const labels = {
    employee: 'EMPLOYEE',
    team_lead: 'SUPERVISOR',
    it_support: 'IT SUPPORT',
    sec_admin: 'SEC ADMIN'
  };
  return `<span class="px-1.5 py-0.5 rounded text-[9px] font-bold font-mono border ${map[role] || 'bg-slate-800 text-slate-400 border-slate-700'}">${labels[role] || (role || 'USER').toUpperCase()}</span>`;
}

// -----------------------------------------------------------------------------
// Ticket Detail & Conversation Modal
// -----------------------------------------------------------------------------
async function openTicketDetailModal(ticketId) {
  try {
    const res = await apiFetch(`/api/tickets/${ticketId}`);
    const ticket = res.data;
    state.selectedTicket = ticket;

    const modal = document.getElementById('ticket-modal');
    const modalContent = document.getElementById('ticket-modal-content');

    const userRole = state.currentRole;
    const userDept = state.currentUser.department;

    const canChangeStatus = (
      userRole === 'it_support' ||
      userRole === 'it_agent' ||
      userRole === 'sec_admin' ||
      (userRole === 'team_lead' && (ticket.department || '').toLowerCase() === (userDept || '').toLowerCase())
    );

    const canAddInternalNote = (userRole === 'it_support' || userRole === 'it_agent' || userRole === 'sec_admin');

    modalContent.innerHTML = `
      <div class="flex items-start justify-between border-b border-slate-800 pb-4 mb-4 gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 sm:gap-2 mb-2 flex-wrap">
            <span class="font-mono text-xs font-bold text-blue-400">${CyberSecurity.sanitizeHTML(ticket.ticket_number)}</span>
            ${getDepartmentPill(ticket.department)}
            ${getPriorityBadge(ticket.priority)}
            ${getStatusBadge(ticket.status)}
            <span class="font-mono text-xs bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-cyan-300">
              ${CyberSecurity.sanitizeHTML(ticket.asset_tag)}
            </span>
            <span class="font-mono text-xs bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/40 text-cyan-300 flex items-center gap-1">
              <i data-lucide="network" class="w-3.5 h-3.5 text-cyan-400"></i> ${CyberSecurity.sanitizeHTML(ticket.ip_address || '10.20.10.x')}
            </span>
            <span class="font-mono text-xs bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-300">
              ${CyberSecurity.sanitizeHTML(ticket.vlan || ticket.subnet || '')}
            </span>
          </div>
          <h2 class="text-base sm:text-lg font-bold text-slate-100 leading-snug">${CyberSecurity.sanitizeHTML(ticket.title)}</h2>
        </div>
        <button type="button" id="modal-close-btn" class="text-slate-400 hover:text-slate-200 p-1 shrink-0">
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
            <div class="flex items-center justify-between mb-3">
              <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <i data-lucide="messages-square" class="w-4 h-4 text-blue-400"></i>
                <span>Discussion Thread & Actions (${ticket.notes ? ticket.notes.length : 0})</span>
              </div>
              <span class="text-[10px] text-slate-500 font-mono">Chronological Audit</span>
            </div>
            <div class="space-y-3 max-h-72 overflow-y-auto pr-1">
              ${ticket.notes && ticket.notes.length > 0 ? ticket.notes.map(note => `
                <div class="p-3.5 rounded-xl border text-xs ${note.is_internal ? 'bg-amber-950/20 border-amber-600/30 text-amber-200' : 'bg-slate-900 border-slate-800 text-slate-300'}">
                  <div class="flex items-center justify-between mb-2 text-[11px] flex-wrap gap-1">
                    <div class="flex items-center gap-2">
                      <span class="font-bold text-slate-200">${CyberSecurity.sanitizeHTML(note.author_email)}</span>
                      ${getAuthorRoleBadge(note.author_role)}
                    </div>
                    <div class="flex items-center gap-2">
                      ${note.is_internal ? '<span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1"><i data-lucide="lock" class="w-2.5 h-2.5"></i> INTERNAL SOC NOTE</span>' : ''}
                      <span class="text-slate-500 font-mono text-[10px]">${new Date(note.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                  <div class="leading-relaxed whitespace-pre-line text-slate-300 pl-1 border-l-2 ${note.is_internal ? 'border-amber-500/40' : 'border-blue-500/40'}">${CyberSecurity.sanitizeHTML(note.content, true)}</div>
                </div>
              `).join('') : '<p class="text-xs text-slate-500 py-4 text-center border border-dashed border-slate-800 rounded-xl">No comments recorded on this incident yet. Be the first to post below.</p>'}
            </div>
          </div>

          <!-- Add Note Form -->
          <div class="pt-2">
            <textarea id="modal-note-input" rows="3" placeholder="Compose update, investigation findings, or resolution notes..." class="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-blue-500 resize-none"></textarea>
            <div class="flex items-center justify-between mt-2 flex-wrap gap-2">
              <label class="flex items-center gap-2 text-xs text-slate-300 ${!canAddInternalNote ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}">
                <input type="checkbox" id="modal-internal-note-toggle" class="rounded bg-slate-900 border-slate-700 text-amber-500 focus:ring-0" ${!canAddInternalNote ? 'disabled' : ''}>
                <span class="flex items-center gap-1 font-medium">
                  <i data-lucide="lock" class="w-3.5 h-3.5 text-amber-400"></i> Internal Note (Hidden from standard employees)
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
              <div class="flex justify-between items-center"><span class="text-slate-500">Requester:</span> <span class="font-medium text-slate-300 truncate max-w-[140px]" title="${CyberSecurity.sanitizeHTML(ticket.created_by)}">${CyberSecurity.sanitizeHTML(ticket.created_by)}</span></div>
              <div class="flex justify-between items-center"><span class="text-slate-500">Department:</span> <span class="font-medium text-slate-300">${CyberSecurity.sanitizeHTML(ticket.department || 'Operations')}</span></div>
              <div class="flex justify-between items-center"><span class="text-slate-500">Category:</span> <span class="font-medium text-slate-300">${CyberSecurity.sanitizeHTML(ticket.category)}</span></div>
              <div class="flex justify-between items-center"><span class="text-slate-500">Asset Tag:</span> <span class="font-mono text-cyan-300">${CyberSecurity.sanitizeHTML(ticket.asset_tag)}</span></div>
              <div class="flex justify-between items-center"><span class="text-slate-500">Source IP:</span> <span class="font-mono text-cyan-300 font-bold flex items-center gap-1"><i data-lucide="network" class="w-3 h-3 text-cyan-400"></i> ${CyberSecurity.sanitizeHTML(ticket.ip_address || 'N/A')}</span></div>
              <div class="flex justify-between items-center"><span class="text-slate-500">VLAN / Subnet:</span> <span class="font-mono text-slate-300 text-[11px] truncate max-w-[140px]" title="${CyberSecurity.sanitizeHTML(ticket.vlan || ticket.subnet || '')}">${CyberSecurity.sanitizeHTML(ticket.vlan || ticket.subnet || 'N/A')}</span></div>
              <div class="flex justify-between items-center"><span class="text-slate-500">Assigned:</span> <span class="text-slate-300">${CyberSecurity.sanitizeHTML(ticket.assigned_to || 'Unassigned')}</span></div>
              <div class="flex justify-between items-center"><span class="text-slate-500">Created:</span> <span class="text-slate-400 font-mono">${new Date(ticket.created_at).toLocaleDateString()}</span></div>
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
                <div class="text-[10px] uppercase text-slate-500 font-semibold">Macro Quick Actions:</div>
                <button type="button" data-macro="Identity verified via corporate directory. Credentials regenerated." class="macro-template-btn w-full text-left text-[11px] p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 transition truncate">
                  ⚡ Identity Verified & Credentials Reset
                </button>
                <button type="button" data-macro="Asset tagged for quarantine. Diagnostic memory snapshot extracted." class="macro-template-btn w-full text-left text-[11px] p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 transition truncate">
                  ⚡ Quarantine & Memory Dump
                </button>
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    // Attach event listeners inside modal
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
    safeCreateIcons({ root: modalContent });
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

    showToast('Note successfully recorded.', 'success');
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
// Ticket Creation Form & Asset Tag Regex Validation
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
  safeCreateIcons({ root: assetFeedback });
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

  safeCreateIcons({ root: container });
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
  const department = document.getElementById('ticket-dept').value;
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
      department,
      asset_tag,
      description,
      attachments: state.stagedAttachments
    };

    const res = await apiFetch('/api/tickets', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    showToast(`Ticket ${res.data.ticket_number} created and assigned to ${res.data.department} queue!`, 'success');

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
// SIEM Audit Export
// -----------------------------------------------------------------------------
async function exportAuditTrail(format = 'csv') {
  if (state.currentRole !== 'sec_admin') {
    showToast('Permission Denied: SIEM export restricted to SecAdmin role.', 'error');
    return;
  }

  try {
    if (format === 'csv') {
      showToast('Generating and streaming SIEM CSV audit archive...', 'info');
      const csvData = await apiFetch('/api/audit-logs/export/csv');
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
// OWASP XSS Sanitization Simulator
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
document.addEventListener('DOMContentLoaded', async () => {
  // Guaranteed initialization of fallback persona in state and localStorage
  initUserSession();

  setupCreationForm();
  updateUserDisplay();
  renderUserBadge();
  renderNavigationTabs();
  updateDepartmentSelects();

  // Initialize Persona Switcher & Login Modal
  const openLoginModalBtn = document.getElementById('open-login-modal-btn');
  const closeLoginModalBtn = document.getElementById('close-login-modal-btn');
  const loginModal = document.getElementById('login-modal');

  if (openLoginModalBtn && loginModal) {
    openLoginModalBtn.addEventListener('click', () => {
      loginModal.classList.remove('hidden');
      renderLoginPersonas();
    });
  }

  if (closeLoginModalBtn && loginModal) {
    closeLoginModalBtn.addEventListener('click', () => {
      loginModal.classList.add('hidden');
    });
  }

  // Persona Modal Tabs
  document.querySelectorAll('.login-tier-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.login-tier-tab').forEach(b => {
        b.className = 'login-tier-tab px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700';
      });
      btn.className = 'login-tier-tab px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white';
      state.activeLoginTab = btn.dataset.loginTab;
      renderLoginPersonas();
    });
  });

  // Persona Modal Department Filter
  const loginDeptSelect = document.getElementById('login-dept-select');
  if (loginDeptSelect) {
    loginDeptSelect.addEventListener('change', (e) => {
      state.loginDeptFilter = e.target.value;
      renderLoginPersonas();
    });
  }

  // Universal Persona Selection Event Delegation (.persona-btn & .persona-card)
  document.addEventListener('click', (e) => {
    const personaTarget = e.target.closest('.persona-card, .persona-btn[data-persona-email], [data-persona-email]');
    if (personaTarget) {
      const email = personaTarget.dataset.personaEmail || personaTarget.getAttribute('data-persona-email') || personaTarget.dataset.email;
      if (email) {
        selectPersona(email);
      }
    }
  });

  // Tickets Create CTA Button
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

  // Ticket Filters Listeners
  const ticketSearch = document.getElementById('ticket-search-input');
  if (ticketSearch) {
    ticketSearch.addEventListener('input', (e) => {
      state.ticketFilters.search = e.target.value.trim();
      fetchTickets();
    });
  }

  const deptFilter = document.getElementById('ticket-dept-filter');
  if (deptFilter) {
    deptFilter.addEventListener('change', (e) => {
      state.ticketFilters.department = e.target.value;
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

  // Event Delegation: Triage Queue Table (Select changes and Universal Row clicks)
  const triageBody = document.getElementById('triage-table-body');
  if (triageBody) {
    triageBody.addEventListener('change', (e) => {
      if (e.target.classList.contains('triage-status-select')) {
        updateTicketStatusDirect(e.target.dataset.ticketId, e.target.value);
      }
    });

    triageBody.addEventListener('click', (e) => {
      if (e.target.closest('.triage-status-select')) return;
      const row = e.target.closest('tr[data-ticket-id]');
      const btn = e.target.closest('.triage-inspect-btn');
      const ticketId = (btn && btn.dataset.ticketId) || (row && row.dataset.ticketId);
      if (ticketId) {
        openTicketDetailModal(ticketId);
      }
    });
  }

  // Event Delegation: Triage Mobile Stacked Cards (Select changes and Universal Card taps)
  const triageMobile = document.getElementById('triage-cards-mobile');
  if (triageMobile) {
    triageMobile.addEventListener('change', (e) => {
      if (e.target.classList.contains('triage-status-select')) {
        updateTicketStatusDirect(e.target.dataset.ticketId, e.target.value);
      }
    });

    triageMobile.addEventListener('click', (e) => {
      if (e.target.closest('.triage-status-select')) return;
      const card = e.target.closest('.triage-card-mobile[data-ticket-id]');
      const btn = e.target.closest('.triage-inspect-btn');
      const ticketId = (btn && btn.dataset.ticketId) || (card && card.dataset.ticketId);
      if (ticketId) {
        openTicketDetailModal(ticketId);
      }
    });
  }

  // Event Delegation: SIEM Audit Trail Table (Universal Row click to popup)
  const auditBody = document.getElementById('audit-table-body');
  if (auditBody) {
    auditBody.addEventListener('click', (e) => {
      const row = e.target.closest('tr[data-audit-id]');
      if (row && row.dataset.auditId) {
        openAuditDetailModal(row.dataset.auditId);
      }
    });
  }

  // Event Delegation: SIEM Audit Mobile Cards (Universal Card tap to popup)
  const mobileAudit = document.getElementById('audit-cards-mobile');
  if (mobileAudit) {
    mobileAudit.addEventListener('click', (e) => {
      const card = e.target.closest('.audit-card-mobile[data-audit-id]');
      if (card && card.dataset.auditId) {
        openAuditDetailModal(card.dataset.auditId);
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

  // Backdrop Modal Dismiss
  window.addEventListener('click', (e) => {
    const ticketModal = document.getElementById('ticket-modal');
    const auditModal = document.getElementById('audit-modal');
    if (e.target === ticketModal) closeTicketDetailModal();
    if (e.target === auditModal) closeAuditDetailModal();
    if (e.target === loginModal) loginModal.classList.add('hidden');
    if (e.target === xssModal) xssModal.classList.add('hidden');
  });

  // ESC Key Modal Dismiss
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeTicketDetailModal();
      closeAuditDetailModal();
      if (loginModal) loginModal.classList.add('hidden');
      if (xssModal) xssModal.classList.add('hidden');
    }
  });

  // Fetch directory and initialize data
  await fetchDirectory();
  await loadData();

  // If accessed directly at /login or #login, trigger modal immediately
  if (window.location.pathname === '/login' || window.location.hash === '#login') {
    if (loginModal) {
      loginModal.classList.remove('hidden');
      renderLoginPersonas();
    }
  }

  safeCreateIcons();
});
