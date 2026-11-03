// =============================================================================
// CyberDesk Enterprise - End-to-End Enterprise Verification Test Suite
// Verifies 5 Departments, Explicit Department Users, 4-Tier RBAC, and Isolation
// =============================================================================

const { spawn } = require('child_process');
const http = require('http');

const server = spawn('node', ['server.js'], { stdio: 'inherit' });

function request(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        } catch {
          resolve({ status: res.statusCode, headers: res.headers, raw: body });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(typeof data === 'string' ? data : JSON.stringify(data));
    req.end();
  });
}

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${message}`);
    server.kill();
    process.exit(1);
  }
  console.log(`  ✓ ${message}`);
}

setTimeout(async () => {
  try {
    console.log('\n=============================================================================');
    console.log('🧪 RUNNING CYBERDESK ENTERPRISE SUITE (5 DEPTS, EXPLICIT USERS, 4-TIER RBAC)');
    console.log('=============================================================================\n');

    // -------------------------------------------------------------------------
    // TEST 1: Health & Telemetry Check
    // -------------------------------------------------------------------------
    console.log('--- TEST 1: System Health & Enterprise Topology ---');
    const health = await request({ host: '127.0.0.1', port: 3000, path: '/api/health', method: 'GET' });
    assert(health.status === 200, `Health endpoint returns 200 (Got ${health.status})`);
    assert(health.body?.enterprise?.departments_count === 5, 'Topology includes 5 enterprise departments');
    assert(health.body?.enterprise?.total_users === 65, 'Active directory contains 65 personnel');
    assert(health.body?.security?.csp_enabled === true, 'OWASP CSP security headers enabled');

    // CSP directive validation for unpkg.com
    const cspHeader = health.headers['content-security-policy'] || '';
    assert(cspHeader.includes('https://unpkg.com'), 'CSP explicitly whitelists https://unpkg.com');
    assert(cspHeader.includes('connect-src'), 'CSP includes connect-src directive');

    // -------------------------------------------------------------------------
    // TEST 2: Active Directory Exploration (Dual-Path & Explicit Accounts)
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 2: Active Directory Endpoint (/api/auth/directory & /auth/directory) ---');
    const dirRes = await request({ host: '127.0.0.1', port: 3000, path: '/api/auth/directory', method: 'GET' });
    assert(dirRes.status === 200, `Directory /api/auth/directory returns 200 (Got ${dirRes.status})`);
    assert(dirRes.body?.total_users === 65, 'Directory returns 65 total users');
    assert(dirRes.body?.data?.department_users?.length === 5, 'Directory provides 5 explicit Department Accounts');
    assert(dirRes.body?.data?.team_leads?.length === 5, 'Directory provides 5 Department Team Leaders');
    assert(dirRes.body?.data?.it_support?.length === 5, 'Directory provides 5 IT Support specialists');
    assert(dirRes.body?.data?.sec_admin?.length === 5, 'Directory provides 5 SecAdmin specialists');
    assert(Object.keys(dirRes.body?.data?.employees_by_dept || {}).length === 5, 'Employees grouped across 5 departments');

    // Dual-Path test: Verify /auth/directory without /api prefix
    const dirStrippedRes = await request({ host: '127.0.0.1', port: 3000, path: '/auth/directory', method: 'GET' });
    assert(dirStrippedRes.status === 200, `Stripped path /auth/directory returns 200 OK (Got ${dirStrippedRes.status})`);
    assert(dirStrippedRes.body?.total_users === 65, 'Stripped path returns directory data');

    // -------------------------------------------------------------------------
    // TEST 3: User Authentication & Login Simulation
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 3: User Authentication & Explicit Department Account Login ---');
    const loginRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { email: 'finance.user@cyberdesk.internal' });

    assert(loginRes.status === 200, `Login returns 200 (Got ${loginRes.status})`);
    assert(loginRes.body?.data?.user?.role === 'employee', 'User authenticated with employee role');
    assert(loginRes.body?.data?.user?.department === 'Finance', 'User assigned to Finance department');
    assert(loginRes.body?.data?.token.startsWith('Bearer'), 'Bearer authentication token issued');

    // Dual-Path test: Verify GET /api/tickets and GET /tickets
    console.log('\n--- TEST 3B: Dual-Path Query /api/tickets & /tickets ---');
    const apiTicketsRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/tickets',
      method: 'GET',
      headers: {
        'x-user-role': 'employee',
        'x-user-email': 'finance.user@cyberdesk.internal',
        'x-department': 'Finance'
      }
    });
    assert(apiTicketsRes.status === 200, `GET /api/tickets returns 200 OK (Got ${apiTicketsRes.status})`);
    assert(Array.isArray(apiTicketsRes.body?.data), 'GET /api/tickets returns array of tickets');

    const strippedTicketsDirectRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/tickets',
      method: 'GET',
      headers: {
        'x-user-role': 'employee',
        'x-user-email': 'finance.user@cyberdesk.internal',
        'x-department': 'Finance'
      }
    });
    assert(strippedTicketsDirectRes.status === 200, `GET /tickets returns 200 OK (Got ${strippedTicketsDirectRes.status})`);
    assert(Array.isArray(strippedTicketsDirectRes.body?.data), 'GET /tickets returns array of tickets');

    // -------------------------------------------------------------------------
    // TEST 4: Tier 1 (Department User) Ticket Creation with x-department Header
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 4: Tier 1 (Department User) Ticket Creation & Status Restriction ---');
    const newTicketRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/tickets',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'employee',
        'x-user-email': 'finance.user@cyberdesk.internal',
        'x-department': 'Finance'
      }
    }, {
      title: 'Ledger Reconciliation Microservice Hang',
      category: 'Software',
      priority: 'high',
      asset_tag: 'WS-FIN-044',
      department: 'Finance',
      description: 'Transaction queue blocked due to lock contention on Postgres ledger partition.',
      attachments: [{ name: 'db_deadlock.log', size: 2048, type: 'text/plain' }]
    });

    assert(newTicketRes.status === 201, `Ticket created successfully (Got ${newTicketRes.status})`);
    const createdTicket = newTicketRes.body?.data;
    const ticketId = createdTicket?.id || createdTicket?.ticket_number;
    assert(createdTicket?.department === 'Finance', 'Ticket routed to Finance department queue');
    assert(createdTicket?.asset_tag === 'WS-FIN-044', 'Asset tag stored correctly');

    // Department employee tries to change status (must be rejected with 403 Forbidden)
    const empStatusRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: `/api/tickets/${ticketId}/status`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'employee',
        'x-user-email': 'finance.user@cyberdesk.internal',
        'x-department': 'Finance'
      }
    }, { status: 'in_progress' });

    assert(empStatusRes.status === 403, `Employee status transition rejected with 403 Forbidden (Got ${empStatusRes.status})`);

    // -------------------------------------------------------------------------
    // TEST 5: Tier 2 (Team Lead) Departmental Scope & Isolation Enforcement
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 5: Tier 2 (Team Lead) Departmental Scope & Isolation Enforcement ---');
    
    // Finance Team Lead (Elena Rostova) modifies Finance ticket -> Allowed
    const leadStatusRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: `/api/tickets/${ticketId}/status`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'team_lead',
        'x-user-email': 'elena.rostova@cyberdesk.internal',
        'x-department': 'Finance'
      }
    }, { status: 'in_progress' });

    assert(leadStatusRes.status === 200, `Finance Team Lead successfully updated ticket status (Got ${leadStatusRes.status})`);
    assert(leadStatusRes.body?.data?.status === 'in_progress', 'Ticket status updated to in_progress');

    // Software Dev Team Lead (Linus Vance) attempts to modify Finance ticket -> Rejected with 403!
    const intruderLeadRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: `/api/tickets/${ticketId}/status`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'team_lead',
        'x-user-email': 'linus.vance@cyberdesk.internal',
        'x-department': 'Software Development'
      }
    }, { status: 'closed' });

    assert(intruderLeadRes.status === 403, `Cross-department Lead status alteration rejected with 403 Forbidden (Got ${intruderLeadRes.status})`);

    // -------------------------------------------------------------------------
    // TEST 6: Tier 3 (IT Support) Global Triage & Internal Work Notes
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 6: Tier 3 (IT Support) Global Triage & Internal Work Notes ---');
    
    // IT Support can update status across all departments
    const supportStatusRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: `/api/tickets/${ticketId}/status`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'it_support',
        'x-user-email': 'alex.agent@cyberdesk.internal',
        'x-department': 'IT Infrastructure'
      }
    }, { status: 'resolved' });

    assert(supportStatusRes.status === 200, `IT Support successfully transitioned state globally (Got ${supportStatusRes.status})`);

    // IT Support posts an internal note (confidential to IT/SOC)
    const noteRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: `/api/tickets/${ticketId}/notes`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'it_support',
        'x-user-email': 'alex.agent@cyberdesk.internal',
        'x-department': 'IT Infrastructure'
      }
    }, {
      content: 'Isolated deadlocked lock on partition 04. Vacuum completed.',
      is_internal: true
    });

    assert(noteRes.status === 201, `IT Support posted confidential note (Got ${noteRes.status})`);

    // Department user fetches ticket -> Internal note is filtered out by RLS!
    const empViewRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: `/api/tickets/${ticketId}`,
      method: 'GET',
      headers: {
        'x-user-role': 'employee',
        'x-user-email': 'finance.user@cyberdesk.internal',
        'x-department': 'Finance'
      }
    });

    assert(empViewRes.status === 200, 'Department user retrieved ticket detail');
    const employeeNotes = empViewRes.body?.data?.notes || [];
    const hasInternal = employeeNotes.some(n => n.is_internal === true);
    assert(!hasInternal, 'Internal technical notes are strictly hidden from standard employees');

    // -------------------------------------------------------------------------
    // TEST 7: Tier 4 (SecAdmin) SIEM Audit Trail & Threat Telemetry
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 7: Tier 4 (SecAdmin) SIEM Audit Trail & Telemetry ---');

    // Non-SecAdmin (Team Lead) tries to access audit logs -> Rejected with 403 Forbidden!
    const leadAuditRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/audit-logs',
      method: 'GET',
      headers: {
        'x-user-role': 'team_lead',
        'x-user-email': 'elena.rostova@cyberdesk.internal',
        'x-department': 'Finance'
      }
    });

    assert(leadAuditRes.status === 403, `Non-SecAdmin denied SIEM audit access with 403 (Got ${leadAuditRes.status})`);

    // SecAdmin retrieves SIEM audit logs (requesting full 150 ingested telemetry events)
    const secAuditRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/audit-logs?limit=150',
      method: 'GET',
      headers: {
        'x-user-role': 'sec_admin',
        'x-user-email': 'marcus.secadmin@cyberdesk.internal',
        'x-department': 'Cyber Security'
      }
    });

    assert(secAuditRes.status === 200, `SecAdmin retrieved SIEM audit logs (Got ${secAuditRes.status})`);
    const logs = secAuditRes.body?.data || [];
    assert(Array.isArray(logs) && logs.length >= 150, `SIEM contains full >= 150 ingested audit events (Got ${logs.length})`);

    // Strict Zero-127.0.0.1 Verification
    const hasLocalhost = logs.some(l => (l.ip_address || '').includes('127.0.0.1') || (l.ip_address || '').startsWith('127.'));
    assert(!hasLocalhost, 'SIEM Audit Trail strictly contains ZERO 127.0.0.1 occurrences (100% Departmental VLAN IPs)');

    // Verify all 5 Department Subnets represented in SIEM Audit Trail
    const hasFinIP = logs.some(l => (l.ip_address || '').startsWith('10.20.10.'));
    const hasCyberIP = logs.some(l => (l.ip_address || '').startsWith('10.50.100.'));
    const hasInfraIP = logs.some(l => (l.ip_address || '').startsWith('10.100.1.'));
    const hasDevIP = logs.some(l => (l.ip_address || '').startsWith('192.168.50.'));
    const hasOpsIP = logs.some(l => (l.ip_address || '').startsWith('172.16.20.'));
    assert(hasFinIP && hasCyberIP && hasInfraIP && hasDevIP && hasOpsIP, 'SIEM audit records actively reflect all 5 Department VLAN subnets');

    // Verify live created ticket audit log carried authentic departmental IP (not localhost)
    const liveCreatedLog = logs.find(l => l.action === 'TICKET_CREATED' && l.actor_email === 'finance.user@cyberdesk.internal');
    assert(liveCreatedLog && liveCreatedLog.ip_address.startsWith('10.20.10.'), `Live action audit log assigned Finance subnet IP (Got ${liveCreatedLog?.ip_address})`);

    // SecAdmin streams CSV export
    const csvExportRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/audit-logs/export/csv',
      method: 'GET',
      headers: {
        'x-user-role': 'sec_admin',
        'x-user-email': 'marcus.secadmin@cyberdesk.internal',
        'x-department': 'Cyber Security'
      }
    });

    assert(csvExportRes.status === 200, `SIEM CSV export stream returned 200 (Got ${csvExportRes.status})`);
    assert(csvExportRes.headers['content-type']?.includes('text/csv'), 'Content-Type is text/csv');
    assert(csvExportRes.raw?.includes('id,action') || csvExportRes.raw?.includes('id,created_at'), 'CSV headers formatted properly');

    // -------------------------------------------------------------------------
    // TEST 8: OWASP Security Input Validation & Heuristic Defenses
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 8: OWASP Strict Asset Tag Regex Validation ---');
    const badAssetRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/tickets',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'employee',
        'x-user-email': 'finance.user@cyberdesk.internal',
        'x-department': 'Finance'
      }
    }, {
      title: 'Bad Tag Injection Test',
      category: 'Software',
      priority: 'low',
      asset_tag: 'ILLEGAL TAG!@#$$%',
      description: 'Should fail strict server-side regex validation.'
    });

    assert(badAssetRes.status === 400, `Malformed asset tag rejected with 400 Bad Request (Got ${badAssetRes.status})`);

    // -------------------------------------------------------------------------
    // TEST 9: Vercel Routing, Static Delivery & Serverless Path Resilience
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 9: Vercel Routing, Static Assets & Serverless Path Handling ---');
    
    // Static / SPA root route
    const rootRes = await request({ host: '127.0.0.1', port: 3000, path: '/', method: 'GET' });
    assert(rootRes.status === 200, `Root / serves 200 OK (Got ${rootRes.status})`);
    assert(rootRes.raw?.includes('CyberDesk'), 'Root / returns index.html content');

    // SPA client-side /login route
    const loginSpaRes = await request({ host: '127.0.0.1', port: 3000, path: '/login', method: 'GET' });
    assert(loginSpaRes.status === 200, `/login SPA route serves 200 OK (Got ${loginSpaRes.status})`);
    assert(loginSpaRes.raw?.includes('login-modal'), '/login returns SPA index with persona modal');

    // Static CSS asset delivery
    const cssRes = await request({ host: '127.0.0.1', port: 3000, path: '/css/custom.css', method: 'GET' });
    assert(cssRes.status === 200, `Static CSS /css/custom.css serves 200 OK (Got ${cssRes.status})`);
    assert(cssRes.headers['content-type']?.includes('css'), 'CSS Content-Type verified');

    // Static JS asset delivery
    const jsRes = await request({ host: '127.0.0.1', port: 3000, path: '/js/app.js', method: 'GET' });
    assert(jsRes.status === 200, `Static JS /js/app.js serves 200 OK (Got ${jsRes.status})`);
    assert(jsRes.headers['content-type']?.includes('javascript'), 'JavaScript Content-Type verified');

    // Static Logo and Favicon asset delivery
    const logoRes = await request({ host: '127.0.0.1', port: 3000, path: '/logo.png', method: 'GET' });
    assert(logoRes.status === 200, `Static Logo /logo.png serves 200 OK (Got ${logoRes.status})`);

    const faviconRes = await request({ host: '127.0.0.1', port: 3000, path: '/favicon.png', method: 'GET' });
    assert(faviconRes.status === 200, `Static Favicon /favicon.png serves 200 OK (Got ${faviconRes.status})`);

    // Root-level API fallback (for Vercel serverless functions where /api prefix is stripped)
    const strippedHealthRes = await request({ host: '127.0.0.1', port: 3000, path: '/health', method: 'GET' });
    assert(strippedHealthRes.status === 200, `/health fallback endpoint returns 200 OK (Got ${strippedHealthRes.status})`);
    assert(strippedHealthRes.body?.status === 'healthy', '/health status is healthy');

    const strippedTicketsRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/tickets',
      method: 'GET',
      headers: {
        'x-user-role': 'sec_admin',
        'x-user-email': 'marcus.secadmin@cyberdesk.internal',
        'x-department': 'Cyber Security'
      }
    });
    assert(strippedTicketsRes.status === 200, `/tickets fallback endpoint returns 200 OK (Got ${strippedTicketsRes.status})`);
    assert(typeof strippedTicketsRes.body?.count === 'number', '/tickets returns ticket count');

    // Vercel Serverless Function entry point rewrite simulation (x-matched-path recovery)
    const vercelRewriteRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/index.js',
      method: 'GET',
      headers: {
        'x-matched-path': '/api/auth/directory'
      }
    });
    assert(vercelRewriteRes.status === 200, `Vercel x-matched-path rewrite to /api/index.js recovers /api/auth/directory (Got ${vercelRewriteRes.status})`);
    assert(vercelRewriteRes.body?.total_users === 65, 'Recovered route returns active directory');

    // -------------------------------------------------------------------------
    // TEST 10: Creative Multi-Sector Seeding & Fluid Mobile Responsiveness
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 10: Creative Multi-Sector Seeding & Fluid Mobile Responsiveness ---');

    // Sector 1: Finance Department Persona Ticket Check
    const finTicketsRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/tickets',
      method: 'GET',
      headers: {
        'x-user-role': 'employee',
        'x-user-email': 'finance.user@cyberdesk.internal',
        'x-department': 'Finance'
      }
    });
    assert(finTicketsRes.status === 200, 'Finance user retrieved tickets (200 OK)');
    assert(finTicketsRes.body?.data?.length >= 3, `Finance user has >= 3 dedicated tickets (Got ${finTicketsRes.body?.data?.length})`);
    const hasSwiftOrBbg = finTicketsRes.body?.data?.some(t => t.title.includes('SWIFT') || t.title.includes('Bloomberg') || t.title.includes('SAP'));
    assert(hasSwiftOrBbg, 'Finance tickets contain domain-specific financial incidents');

    // Sector 2: Cyber Security SOC Persona Ticket Check
    const cyberTicketsRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/tickets',
      method: 'GET',
      headers: {
        'x-user-role': 'employee',
        'x-user-email': 'cyber.user@cyberdesk.internal',
        'x-department': 'Cyber Security'
      }
    });
    assert(cyberTicketsRes.status === 200, 'Cyber Security user retrieved tickets (200 OK)');
    assert(cyberTicketsRes.body?.data?.length >= 3, `Cyber Security user has >= 3 dedicated tickets (Got ${cyberTicketsRes.body?.data?.length})`);
    const hasSocAlert = cyberTicketsRes.body?.data?.some(t => t.title.includes('Kerberos') || t.title.includes('PowerShell') || t.title.includes('SSH'));
    assert(hasSocAlert, 'Cyber Security tickets contain domain-specific SOC threat telemetry');

    // Sector 3: IT Infrastructure Persona Ticket Check
    const infraTicketsRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/tickets',
      method: 'GET',
      headers: {
        'x-user-role': 'employee',
        'x-user-email': 'infra.user@cyberdesk.internal',
        'x-department': 'IT Infrastructure'
      }
    });
    assert(infraTicketsRes.status === 200, 'IT Infrastructure user retrieved tickets (200 OK)');
    assert(infraTicketsRes.body?.data?.length >= 3, `Infrastructure user has >= 3 dedicated tickets (Got ${infraTicketsRes.body?.data?.length})`);
    const hasInfraIncident = infraTicketsRes.body?.data?.some(t => t.title.includes('BGP') || t.title.includes('Active Directory') || t.title.includes('PDU'));
    assert(hasInfraIncident, 'Infrastructure tickets contain core network & server incidents');

    // Sector 4: Software Development Persona Ticket Check
    const devTicketsRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/tickets',
      method: 'GET',
      headers: {
        'x-user-role': 'employee',
        'x-user-email': 'dev.user@cyberdesk.internal',
        'x-department': 'Software Development'
      }
    });
    assert(devTicketsRes.status === 200, 'Software Dev user retrieved tickets (200 OK)');
    assert(devTicketsRes.body?.data?.length >= 3, `Software Dev user has >= 3 dedicated tickets (Got ${devTicketsRes.body?.data?.length})`);
    const hasDevIncident = devTicketsRes.body?.data?.some(t => t.title.includes('Kubernetes') || t.title.includes('PostgreSQL') || t.title.includes('KMS'));
    assert(hasDevIncident, 'Software Dev tickets contain cloud & containerized workload incidents');

    // Sector 5: Operations & Facilities Persona Ticket Check
    const opsTicketsRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/tickets',
      method: 'GET',
      headers: {
        'x-user-role': 'employee',
        'x-user-email': 'ops.user@cyberdesk.internal',
        'x-department': 'Operations'
      }
    });
    assert(opsTicketsRes.status === 200, 'Operations user retrieved tickets (200 OK)');
    assert(opsTicketsRes.body?.data?.length >= 3, `Operations user has >= 3 dedicated tickets (Got ${opsTicketsRes.body?.data?.length})`);
    const hasOpsIncident = opsTicketsRes.body?.data?.some(t => t.title.includes('Cold Chain') || t.title.includes('LiDAR') || t.title.includes('Badge Reader'));
    assert(hasOpsIncident, 'Operations tickets contain IoT, robotics & facility incidents');

    // Global IT Support Pool Verification (All 5 sectors aggregated)
    const globalSupportRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/tickets?department=all',
      method: 'GET',
      headers: {
        'x-user-role': 'it_support',
        'x-user-email': 'alex.agent@cyberdesk.internal',
        'x-department': 'IT Infrastructure'
      }
    });
    assert(globalSupportRes.status === 200, 'Global IT Support retrieved all tickets (200 OK)');
    assert(globalSupportRes.body?.data?.length >= 25, `Global queue contains >= 25 tickets across all 5 sectors (Got ${globalSupportRes.body?.data?.length})`);

    // Responsive Layout Integrity Check
    const htmlRes = await request({ host: '127.0.0.1', port: 3000, path: '/', method: 'GET' });
    assert(htmlRes.raw?.includes('triage-cards-mobile'), 'HTML contains dedicated mobile triage cards container');
    assert(htmlRes.raw?.includes('audit-cards-mobile'), 'HTML contains dedicated mobile SIEM audit cards container');
    assert(htmlRes.raw?.includes('audit-modal'), 'HTML contains dedicated SIEM Event Inspector modal (Universal popup)');
    assert(htmlRes.raw?.includes('ticket-modal'), 'HTML contains dedicated Ticket Inspector modal');
    assert(htmlRes.raw?.includes('viewport'), 'HTML includes mobile responsive viewport configuration');

    const jsRespRes = await request({ host: '127.0.0.1', port: 3000, path: '/js/app.js', method: 'GET' });
    assert(jsRespRes.raw?.includes('openAuditDetailModal'), 'JavaScript includes openAuditDetailModal handler');
    assert(jsRespRes.raw?.includes('openTicketDetailModal'), 'JavaScript includes openTicketDetailModal handler');

    const cssRespRes = await request({ host: '127.0.0.1', port: 3000, path: '/css/custom.css', method: 'GET' });
    assert(cssRespRes.raw?.includes('no-scrollbar'), 'CSS includes no-scrollbar mobile swipe utility');
    assert(cssRespRes.raw?.includes('table-scroll-container'), 'CSS includes touch table scroll enhancements');

    // -------------------------------------------------------------------------
    // TEST 11: Enterprise IP Subnet Segmentation (VLAN Simulation) & Multi-User Discussions
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 11: Enterprise IP Subnet Segmentation & Multi-User Discussions ---');

    // 1. Check IP addresses & Subnets on Global Tickets
    const allTickets = globalSupportRes.body?.data || [];
    assert(allTickets.length >= 25, 'Global queue contains all tickets for subnet analysis');

    const finSample = allTickets.find(t => t.department === 'Finance');
    assert(finSample && finSample.ip_address.startsWith('10.20.10.'), `Finance ticket assigned to 10.20.10.x subnet (Got ${finSample?.ip_address})`);
    assert(finSample.subnet === '10.20.10.0/24', `Finance subnet verified as 10.20.10.0/24 (Got ${finSample?.subnet})`);
    assert(finSample.vlan.includes('FIN-SEC'), `Finance VLAN verified (Got ${finSample?.vlan})`);

    const cyberSample = allTickets.find(t => t.department === 'Cyber Security');
    assert(cyberSample && cyberSample.ip_address.startsWith('10.50.100.'), `Cyber Security ticket assigned to 10.50.100.x subnet (Got ${cyberSample?.ip_address})`);
    assert(cyberSample.subnet === '10.50.100.0/24', `Cyber Security subnet verified (Got ${cyberSample?.subnet})`);
    assert(cyberSample.vlan.includes('SOC-ISOLATED'), `Cyber Security VLAN verified (Got ${cyberSample?.vlan})`);

    const infraSample = allTickets.find(t => t.department === 'IT Infrastructure');
    assert(infraSample && infraSample.ip_address.startsWith('10.100.1.'), `IT Infrastructure ticket assigned to 10.100.1.x subnet (Got ${infraSample?.ip_address})`);
    assert(infraSample.subnet === '10.100.1.0/24', `IT Infrastructure subnet verified (Got ${infraSample?.subnet})`);
    assert(infraSample.vlan.includes('CORE-MGMT'), `IT Infrastructure VLAN verified (Got ${infraSample?.vlan})`);

    const devSample = allTickets.find(t => t.department === 'Software Development');
    assert(devSample && devSample.ip_address.startsWith('192.168.50.'), `Software Dev ticket assigned to 192.168.50.x subnet (Got ${devSample?.ip_address})`);
    assert(devSample.subnet === '192.168.50.0/24', `Software Dev subnet verified (Got ${devSample?.subnet})`);
    assert(devSample.vlan.includes('DEV-SANDBOX'), `Software Dev VLAN verified (Got ${devSample?.vlan})`);

    const opsSample = allTickets.find(t => t.department === 'Operations');
    assert(opsSample && opsSample.ip_address.startsWith('172.16.20.'), `Operations ticket assigned to 172.16.20.x subnet (Got ${opsSample?.ip_address})`);
    assert(opsSample.subnet === '172.16.20.0/24', `Operations subnet verified (Got ${opsSample?.subnet})`);
    assert(opsSample.vlan.includes('OT-FACILITIES'), `Operations VLAN verified (Got ${opsSample?.vlan})`);

    // 2. Multi-User Collaboration & Discussion Thread Verification on Seeded Incidents
    const seededSample = allTickets.find(t => t.ticket_number === 'CYB-2001') || allTickets.find(t => t.ticket_number === 'CYB-1002') || finSample;
    const targetTicket = seededSample.ticket_number || seededSample.id;
    const supportInspectRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: `/api/tickets/${targetTicket}`,
      method: 'GET',
      headers: {
        'x-user-role': 'it_support',
        'x-user-email': 'alex.agent@cyberdesk.internal',
        'x-department': 'IT Infrastructure'
      }
    });

    assert(supportInspectRes.status === 200, `Ticket inspector endpoint returned 200 OK (Got ${supportInspectRes.status})`);
    const inspectorTicket = supportInspectRes.body?.data;
    assert(inspectorTicket.ip_address && inspectorTicket.subnet, 'Ticket inspector includes IP address and Subnet');
    assert(Array.isArray(inspectorTicket.notes) && inspectorTicket.notes.length >= 2, `Ticket has >= 2 seeded discussion comments (Got ${inspectorTicket.notes?.length})`);

    const distinctAuthors = new Set(inspectorTicket.notes.map(n => n.author_role));
    assert(distinctAuthors.size >= 2, `Discussion thread contains multi-persona engagement (Roles: ${Array.from(distinctAuthors).join(', ')})`);

    // 3. Post New Comment via Collaboration API
    const newCommentRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: `/api/tickets/${targetTicket}/notes`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'it_support',
        'x-user-email': 'alex.agent@cyberdesk.internal',
        'x-department': 'IT Infrastructure'
      }
    }, {
      content: 'Collaboration Verification: Verified network segment routing via FIN-SEC core gateway.',
      is_internal: false
    });

    assert(newCommentRes.status === 201, `Collaborative note successfully recorded (Got ${newCommentRes.status})`);
    assert(newCommentRes.body?.data?.content.includes('Collaboration Verification'), 'Recorded note content matches payload');

    // -------------------------------------------------------------------------
    // TEST 12: Guaranteed Default Persona, Cold Load Resilience & Persona Switcher
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 12: Frontend Persona Initialization & Browser Cold-Load Resilience ---');
    const fs = require('fs');
    const vm = require('vm');

    const indexHtml = fs.readFileSync('public/index.html', 'utf8');
    assert(indexHtml.includes('id="open-login-modal-btn"'), 'index.html contains #open-login-modal-btn');
    assert(indexHtml.includes('persona-btn'), 'index.html contains .persona-btn class on switcher trigger');
    assert(indexHtml.includes('id="current-user-display"'), 'index.html contains #current-user-display user badge container');
    assert(indexHtml.includes('id="triage-table-body"'), 'index.html contains #triage-table-body');
    assert(indexHtml.includes('id="triage-cards-mobile"'), 'index.html contains #triage-cards-mobile');
    assert(indexHtml.includes('href="/favicon.png"'), 'index.html contains favicon link referencing /favicon.png');
    assert(indexHtml.includes('src="/logo.png"'), 'index.html header contains official logo img referencing /logo.png');

    // Simulate clean browser cold-load with empty localStorage
    const testStorage = {};
    const testElements = {};
    function mockEl(id) {
      return {
        id,
        classList: { add: () => {}, remove: () => {}, toggle: () => {} },
        innerText: '',
        innerHTML: '',
        value: '',
        disabled: false,
        style: {},
        dataset: {},
        addEventListener: () => {},
        querySelectorAll: () => [],
        querySelector: () => null,
        appendChild: () => {},
        closest: () => null
      };
    }

    let capturedUrl = '';
    const browserSandbox = {
      console,
      setTimeout,
      clearTimeout,
      URLSearchParams,
      localStorage: {
        getItem: (k) => testStorage[k] || null,
        setItem: (k, v) => { testStorage[k] = String(v); },
        removeItem: (k) => { delete testStorage[k]; },
        clear: () => { for (const k in testStorage) delete testStorage[k]; }
      },
      document: {
        getElementById: (id) => {
          if (!testElements[id]) testElements[id] = mockEl(id);
          return testElements[id];
        },
        querySelectorAll: () => [],
        addEventListener: () => {},
        createElement: (tag) => mockEl(tag)
      },
      window: {
        location: { pathname: '/', hash: '' },
        addEventListener: () => {},
        lucide: { createIcons: () => {} },
        URLSearchParams
      },
      fetch: async (url, opts) => {
        capturedUrl = url;
        return {
          ok: true,
          headers: { get: () => 'application/json' },
          json: async () => ({ success: true, data: [{ id: 'tk-cold-1', title: 'Ledger Audit', department: 'Finance' }] })
        };
      }
    };
    browserSandbox.window.localStorage = browserSandbox.localStorage;
    browserSandbox.window.document = browserSandbox.document;
    browserSandbox.window.fetch = browserSandbox.fetch;
    browserSandbox.globalThis = browserSandbox;

    const bCtx = vm.createContext(browserSandbox);
    const secSrc = fs.readFileSync('public/js/security.js', 'utf8');
    vm.runInContext(secSrc, bCtx);

    const appSrc = fs.readFileSync('public/js/app.js', 'utf8');
    vm.runInContext(appSrc, bCtx);

    // 1. Enforce Guaranteed Default Fallback Persona
    assert(browserSandbox.window.state.currentUser !== null, 'state.currentUser is non-null on cold load');
    assert(browserSandbox.window.state.currentUser.name === 'Alice Morgan', 'Default fallback persona initialized to Alice Morgan');
    assert(browserSandbox.window.state.currentUser.department === 'Finance', 'Default fallback department is Finance');
    assert(browserSandbox.window.state.currentUser.role === 'employee', 'Default fallback role is employee');
    assert(testStorage['cyberdesk_active_user'] !== undefined, 'Default persona auto-persisted to localStorage');

    // 2. Guard against unhandled null/undefined reference errors
    assert(typeof browserSandbox.window.renderUserBadge === 'function', 'renderUserBadge() is defined');
    browserSandbox.window.renderUserBadge();
    assert(true, 'renderUserBadge() executed successfully');

    // Null-safety check: state.currentUser set to null
    const tempUser = browserSandbox.window.state.currentUser;
    browserSandbox.window.state.currentUser = null;
    browserSandbox.window.renderUserBadge();
    assert(true, 'renderUserBadge() survived state.currentUser = null without error');
    browserSandbox.window.state.currentUser = tempUser;

    // Null-safety check: renderTickets with null and empty array
    browserSandbox.window.state.tickets = null;
    browserSandbox.window.renderTickets();
    browserSandbox.window.state.tickets = [null, { id: 'tk-guard-1', title: 'Guarded Ticket' }];
    browserSandbox.window.renderTickets();
    assert(true, 'renderTickets() survived null/undefined state.tickets without error');

    // Null-safety check: renderTriage with null entries
    browserSandbox.window.state.tickets = [null, { id: 'tk-triage-1', title: 'Triage Guard' }];
    browserSandbox.window.renderTriage();
    assert(true, 'renderTriage() survived null entries without error');

    // 3. Ensure ticket query unconditionally re-fetches with active department parameter
    await browserSandbox.window.fetchTickets();
    assert(capturedUrl.includes('department=Finance'), `Initial ticket query includes active department (Got: ${capturedUrl})`);

    // 4. Test persona switching (e.g. to IT Support Alex Vance)
    await browserSandbox.window.selectPersona('alex.agent@cyberdesk.internal');
    assert(browserSandbox.window.state.currentUser.name === 'Alex Vance', 'Switched to Alex Vance');
    assert(browserSandbox.window.state.currentUser.role === 'it_support', 'Role updated to it_support');
    assert(browserSandbox.window.state.activeTab === 'triage', 'Active tab shifted to triage for support role');
    assert(capturedUrl.includes('department='), `Re-fetch ticket query includes department parameter (Got: ${capturedUrl})`);

    console.log('\n=============================================================================');
    console.log('🎉 ALL 12 ENTERPRISE RBAC, VLAN SIMULATION & FRONTEND PERSONA SUITES PASSED!');
    console.log('=============================================================================\n');
  } catch (err) {
    console.error('Test execution error:', err);
    server.kill();
    process.exit(1);
  } finally {
    server.kill();
    process.exit(0);
  }
}, 2000);
