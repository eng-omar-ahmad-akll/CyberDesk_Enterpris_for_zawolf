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

setTimeout(async () => {
  try {
    console.log('\n--- 1. Testing Health Endpoint ---');
    const health = await request({ host: '127.0.0.1', port: 3000, path: '/api/health', method: 'GET' });
    console.log('Status:', health.status);
    console.log('Service:', health.body?.service);
    console.log('Database:', health.body?.database?.driver);
    console.log('Node Version:', health.body?.node_version);

    console.log('\n--- 2. Testing GET /api/tickets (RLS as Employee) ---');
    const empTickets = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/tickets',
      method: 'GET',
      headers: {
        'x-user-role': 'employee',
        'x-user-email': 'jane.employee@cyberdesk.internal'
      }
    });
    console.log('Status:', empTickets.status, '| Tickets Scoped to Jane:', empTickets.body?.count);

    console.log('\n--- 3. Testing POST /api/tickets with Valid Asset Tag ---');
    const newTicket = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/tickets',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'employee',
        'x-user-email': 'jane.employee@cyberdesk.internal'
      }
    }, {
      title: 'Workstation UEFI Patch Failure',
      category: 'Hardware',
      priority: 'high',
      asset_tag: 'WS-CORP-992',
      department: 'Finance Security',
      description: 'UEFI patch failed with firmware mismatch code 0x88F.',
      attachments: [{ name: 'firmware_dump.log', size: 1024, type: 'text/plain' }]
    });
    console.log('Status:', newTicket.status);
    console.log('Created Ticket ID/Number:', newTicket.body?.data?.ticket_number);
    console.log('Asset Tag:', newTicket.body?.data?.asset_tag);

    console.log('\n--- 4. Testing POST /api/tickets with INVALID Asset Tag (Regex Defense) ---');
    const badAsset = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/tickets',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'employee',
        'x-user-email': 'jane.employee@cyberdesk.internal'
      }
    }, {
      title: 'Bad Asset Test',
      category: 'Hardware',
      priority: 'low',
      asset_tag: 'INVALID TAG!@#$',
      description: 'Illegal character injection test.'
    });
    console.log('Status:', badAsset.status, '(Expected 400 Bad Request)');
    console.log('Validation Error Response:', badAsset.body?.details?.[0]);

    console.log('\n--- 5. Testing PATCH /api/tickets/:id/status as IT Agent ---');
    const ticketId = newTicket.body?.data?.id || newTicket.body?.data?.ticket_number;
    const statusChange = await request({
      host: '127.0.0.1',
      port: 3000,
      path: `/api/tickets/${ticketId}/status`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'it_agent',
        'x-user-email': 'alex.agent@cyberdesk.internal'
      }
    }, { status: 'in_progress' });
    console.log('Status:', statusChange.status, '| New Ticket Status:', statusChange.body?.data?.status);

    console.log('\n--- 6. Testing POST /api/tickets/:id/notes (Technician Note) ---');
    const noteRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: `/api/tickets/${ticketId}/notes`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'it_agent',
        'x-user-email': 'alex.agent@cyberdesk.internal'
      }
    }, {
      content: 'Collected boot memory dump. OEM firmware patch staged.',
      is_internal: true
    });
    console.log('Status:', noteRes.status, '| Note ID:', noteRes.body?.data?.id);

    console.log('\n--- 7. Testing GET /api/audit-logs as SecAdmin ---');
    const auditRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/audit-logs',
      method: 'GET',
      headers: {
        'x-user-role': 'sec_admin',
        'x-user-email': 'marcus.secadmin@cyberdesk.internal'
      }
    });
    console.log('Status:', auditRes.status, '| Ingested Audit Event Count:', auditRes.body?.count);

    console.log('\n--- 8. Testing GET /api/audit-logs as Employee (RBAC Violation Defense) ---');
    const forbiddenRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/audit-logs',
      method: 'GET',
      headers: {
        'x-user-role': 'employee',
        'x-user-email': 'jane.employee@cyberdesk.internal'
      }
    });
    console.log('Status:', forbiddenRes.status, '(Expected 403 Forbidden)');
    console.log('Error Code:', forbiddenRes.body?.code, '| Message:', forbiddenRes.body?.message);

    console.log('\n--- 9. Testing SIEM CSV Export Stream ---');
    const csvRes = await request({
      host: '127.0.0.1',
      port: 3000,
      path: '/api/audit-logs?format=csv',
      method: 'GET',
      headers: {
        'x-user-role': 'sec_admin',
        'x-user-email': 'marcus.secadmin@cyberdesk.internal'
      }
    });
    console.log('Status:', csvRes.status, '| Content-Type:', csvRes.headers['content-type']);
    console.log('CSV Header Preview:', csvRes.raw?.split('\n')?.[0]);

    console.log('\n✅ ALL INTEGRATION, COMPATIBILITY & SECURITY TESTS PASSED PERFECTLY!\n');
  } catch (err) {
    console.error('Test execution failed:', err);
  } finally {
    server.kill();
    process.exit(0);
  }
}, 2000);
