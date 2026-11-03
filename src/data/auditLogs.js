// =============================================================================
// CyberDesk Enterprise - High-Fidelity 150 Ingested SIEM Audit Trail Dataset
// Spans all 5 Enterprise Departments with Authentic VLAN Subnet IP Telemetry
// Zero localhost (127.0.0.1) - 100% Departmental IP and VLAN Segmentation
// =============================================================================

const { USER_DIRECTORY, findUserByEmail } = require('./users');
const { DEPARTMENT_NETWORK_MAP, getActorIP, getNetworkByIP } = require('../services/networkService');

const ENTERPRISE_AUDIT_TEMPLATES = [
  // --- FINANCE (VLAN 20 FIN-SEC | 10.20.10.0/24) ---
  {
    action: 'SECURITY_ALERT',
    dept: 'Finance',
    resType: 'gateway',
    resId: 'SWIFT-GW-01',
    userRole: 'employee',
    title: 'SWIFT Alliance Gateway Outbound Wire Anomaly',
    severity: 'CRITICAL',
    status: 403,
    signature: 'SIG-SWIFT-ISO20022-FLAG',
    desc: 'Outbound wire transfer of $1.42M to unverified intermediary in Zurich suspended pending dual-custody authorization.'
  },
  {
    action: 'STATUS_CHANGED',
    dept: 'Finance',
    resType: 'ticket',
    resId: 'CYB-2002',
    userRole: 'team_lead',
    title: 'SAP S/4HANA Ledger Lock Resolved',
    severity: 'MEDIUM',
    status: 200,
    signature: 'SIG-ERP-LOCK-CLEAR',
    desc: 'Database lock cleared on ACDOCA partition; monthly batch ledger settlement resumed.'
  },
  {
    action: 'NOTE_ADDED',
    dept: 'Finance',
    resType: 'ticket',
    resId: 'CYB-2001',
    userRole: 'team_lead',
    title: 'Dual Custody Approval Note Added',
    severity: 'INFO',
    status: 200,
    signature: 'SIG-AUDIT-NOTE-INSERT',
    desc: 'Supervisor reviewed SWIFT compliance logs and validated Zurich intermediary clearing routing.'
  },
  {
    action: 'LOGIN_SUCCESS',
    dept: 'Finance',
    resType: 'auth',
    resId: 'AUTH-FIN-PORTAL',
    userRole: 'employee',
    title: 'Finance Accounting Portal Authentication',
    severity: 'INFO',
    status: 200,
    signature: 'SIG-AUTH-OK',
    desc: 'MFA verified via hardware security token on financial workstation.'
  },
  {
    action: 'UNAUTHORIZED_ACCESS_BLOCKED',
    dept: 'Finance',
    resType: 'database',
    resId: 'FIN-PAYROLL-DB',
    userRole: 'employee',
    title: 'Payroll Compensation Schema Query Blocked',
    severity: 'HIGH',
    status: 403,
    signature: 'SIG-RLS-QUERY-DENIED',
    desc: 'Unauthorized SELECT attempted against executive compensation table by standard accountant.'
  },
  {
    action: 'TICKET_CREATED',
    dept: 'Finance',
    resType: 'ticket',
    resId: 'CYB-2003',
    userRole: 'employee',
    title: 'Bloomberg Terminal B-PIPE Telemetry Feed Dropped',
    severity: 'HIGH',
    status: 201,
    signature: 'SIG-FIN-TELEMETRY-DROP',
    desc: 'Zero-latency market feed disconnected during morning FX trading session.'
  },
  {
    action: 'CREDENTIALS_ROTATED',
    dept: 'Finance',
    resType: 'asset',
    resId: 'WS-FIN-044',
    userRole: 'it_support',
    title: 'BitLocker Key Rotation on Finance Laptop',
    severity: 'INFO',
    status: 200,
    signature: 'SIG-CRYPTO-KEY-ROTATE',
    desc: 'BitLocker TPM recovery keys regenerated following UEFI firmware security patch.'
  },
  {
    action: 'SECURITY_ALERT',
    dept: 'Finance',
    resType: 'payment_engine',
    resId: 'ACH-BATCH-PRD',
    userRole: 'team_lead',
    title: 'Duplicate ACH Batch Submission Detected',
    severity: 'HIGH',
    status: 409,
    signature: 'SIG-ACH-DUP-HASH',
    desc: 'Direct deposit payroll batch payload SHA-256 hash matched previously executed disbursement.'
  },

  // --- CYBER SECURITY (VLAN 50 SOC-ISOLATED | 10.50.100.0/24) ---
  {
    action: 'SECURITY_ALERT',
    dept: 'Cyber Security',
    resType: 'siem',
    resId: 'SIEM-CORR-01',
    userRole: 'sec_admin',
    title: 'Golden Kerberos Ticket Privilege Escalation Heuristic',
    severity: 'CRITICAL',
    status: 403,
    signature: 'SIG-SOC-KERBEROS-FORGE',
    desc: 'TGT ticket lifetime requested exceeding domain controller maximum policy threshold.'
  },
  {
    action: 'VLAN_ISOLATION_TRIGGERED',
    dept: 'Cyber Security',
    resType: 'network',
    resId: 'NAS-SEC-01',
    userRole: 'sec_admin',
    title: 'Automated EDR Subnet Isolation',
    severity: 'CRITICAL',
    status: 200,
    signature: 'SIG-EDR-QUARANTINE-EXEC',
    desc: 'Ransomware canary file tripped on confidential share; EDR severed all SMB endpoints.'
  },
  {
    action: 'LOGIN_SUCCESS',
    dept: 'Cyber Security',
    resType: 'auth',
    resId: 'SOC-CONSOLE-01',
    userRole: 'sec_admin',
    title: 'SecAdmin Privileged Bastion Session Initiated',
    severity: 'INFO',
    status: 200,
    signature: 'SIG-PAM-BASTION-OK',
    desc: 'FIDO2 WebAuthn multi-factor handshake validated for SIEM control plane.'
  },
  {
    action: 'UNAUTHORIZED_ACCESS_BLOCKED',
    dept: 'Cyber Security',
    resType: 'api',
    resId: 'SIEM-IMMUTABLE-LOGS',
    userRole: 'team_lead',
    title: 'Non-SecAdmin Denied SIEM Audit Access',
    severity: 'HIGH',
    status: 403,
    signature: 'SIG-RBAC-BREACH-BLOCKED',
    desc: 'Supervisor from other department attempted direct inspection of immutable raw audit trail.'
  },
  {
    action: 'SIEM_EXPORT_TRIGGERED',
    dept: 'Cyber Security',
    resType: 'audit',
    resId: 'SOC-AUDIT-STREAM',
    userRole: 'sec_admin',
    title: 'Compliance CSV Audit Archive Streamed',
    severity: 'INFO',
    status: 200,
    signature: 'SIG-SIEM-EXPORT-SUCCESS',
    desc: 'SOC analyst exported cryptographically signed SIEM audit records for quarterly compliance.'
  },
  {
    action: 'SECURITY_ALERT',
    dept: 'Cyber Security',
    resType: 'endpoint',
    resId: 'WS-EDR-092',
    userRole: 'sec_admin',
    title: 'Encoded PowerShell Invoke-Mimikatz Memory Pattern',
    severity: 'CRITICAL',
    status: 403,
    signature: 'SIG-AV-MEMORY-INJECTION',
    desc: 'AMSI buffer memory inspection intercepted obfuscated Base64 LSASS memory dump payload.'
  },
  {
    action: 'TICKET_CREATED',
    dept: 'Cyber Security',
    resType: 'ticket',
    resId: 'CYB-2006',
    userRole: 'employee',
    title: 'Active Directory Kerberos Pre-Auth Spraying Incident',
    severity: 'HIGH',
    status: 201,
    signature: 'SIG-AD-SPRAY-DETECTED',
    desc: 'High rate of Kerberos pre-authentication errors detected targeting VIP executive accounts.'
  },
  {
    action: 'NOTE_ADDED',
    dept: 'Cyber Security',
    resType: 'ticket',
    resId: 'CYB-2006',
    userRole: 'sec_admin',
    title: 'SOC Containment Technical Note Recorded',
    severity: 'INFO',
    status: 200,
    signature: 'SIG-NOTE-INTERNAL-SOC',
    desc: 'Internal technical note added: Origin IP blacklisted on edge Palo Alto firewall cluster.'
  },

  // --- IT INFRASTRUCTURE (VLAN 100 CORE-MGMT | 10.100.1.0/24) ---
  {
    action: 'SECURITY_ALERT',
    dept: 'IT Infrastructure',
    resType: 'switch',
    resId: 'SW-CORE-01',
    userRole: 'team_lead',
    title: 'Core Switch BGP Peering Flapping Triggered',
    severity: 'CRITICAL',
    status: 503,
    signature: 'SIG-NET-BGP-DAMPENING',
    desc: 'Inter-datacenter dark fiber connection dropped 4 times in 90 seconds. BGP route dampened.'
  },
  {
    action: 'TICKET_CREATED',
    dept: 'IT Infrastructure',
    resType: 'ticket',
    resId: 'CYB-2011',
    userRole: 'employee',
    title: 'Active Directory Global Catalog Schema Replication Timeout',
    severity: 'HIGH',
    status: 201,
    signature: 'SIG-AD-REPL-TIMEOUT',
    desc: 'Replication sync between Frankfurt DC and HQ DC exceeded Kerberos skew window.'
  },
  {
    action: 'STATUS_CHANGED',
    dept: 'IT Infrastructure',
    resType: 'ticket',
    resId: 'CYB-2011',
    userRole: 'it_support',
    title: 'AD Kerberos Clock Skew Resynced',
    severity: 'MEDIUM',
    status: 200,
    signature: 'SIG-NTP-SKEW-RESTORED',
    desc: 'NTP stratum 1 time servers aligned across all domain controllers; ticket transitioned to resolved.'
  },
  {
    action: 'LOGIN_SUCCESS',
    dept: 'IT Infrastructure',
    resType: 'network',
    resId: 'CORE-SSH-VIP',
    userRole: 'it_support',
    title: 'SSH Key Authenticated to Management Switch',
    severity: 'INFO',
    status: 200,
    signature: 'SIG-SSH-ED25519-OK',
    desc: 'Ed25519 hardware token key validated on switch management console.'
  },
  {
    action: 'SECURITY_ALERT',
    dept: 'IT Infrastructure',
    resType: 'firewall',
    resId: 'FW-INTERNAL-01',
    userRole: 'it_support',
    title: 'SNMP v1/v2c Insecure Protocol Blocked',
    severity: 'HIGH',
    status: 403,
    signature: 'SIG-SNMP-V1-DROPPED',
    desc: 'Unencrypted community string request dropped; forced SNMPv3 SHA-256 AES-128 standard.'
  },
  {
    action: 'CONFIG_CHANGE',
    dept: 'IT Infrastructure',
    resType: 'storage',
    resId: 'SAN-ARRAY-01',
    userRole: 'team_lead',
    title: 'Fibre Channel Multi-Path Failover Reconfigured',
    severity: 'MEDIUM',
    status: 200,
    signature: 'SIG-SAN-PATH-RECONFIG',
    desc: 'Active-active ALUA pathing updated across redundant Brocade optical SAN fabrics.'
  },
  {
    action: 'NOTE_ADDED',
    dept: 'IT Infrastructure',
    resType: 'ticket',
    resId: 'CYB-2012',
    userRole: 'it_support',
    title: 'PDU Rack Power Redundancy Verified',
    severity: 'INFO',
    status: 200,
    signature: 'SIG-POWER-PHASE-BALANCED',
    desc: 'Technician balanced phase loads on rack 14; 30A circuit drawing 16.4A continuously.'
  },

  // --- SOFTWARE DEVELOPMENT (VLAN 150 DEV-SANDBOX | 192.168.50.0/24) ---
  {
    action: 'SECURITY_ALERT',
    dept: 'Software Development',
    resType: 'cluster',
    resId: 'K8S-INGRESS-01',
    userRole: 'employee',
    title: 'Kubernetes Ingress Controller SSL Expired Handshake',
    severity: 'CRITICAL',
    status: 502,
    signature: 'SIG-K8S-CERT-EXPIRY',
    desc: 'Production ingress dropped 1,200 requests due to cert-manager ACME webhook DNS timeout.'
  },
  {
    action: 'TICKET_CREATED',
    dept: 'Software Development',
    resType: 'ticket',
    resId: 'CYB-2016',
    userRole: 'employee',
    title: 'Production Payment Gateway Pod CrashLoopBackOff',
    severity: 'HIGH',
    status: 201,
    signature: 'SIG-K8S-OOM-137',
    desc: 'Java heap exhausted in payment settlement microservice; container exiting with code 137.'
  },
  {
    action: 'CREDENTIALS_ROTATED',
    dept: 'Software Development',
    resType: 'vault',
    resId: 'VAULT-KMS-01',
    userRole: 'team_lead',
    title: 'JWT Signing Private RSA Key Rotated',
    severity: 'HIGH',
    status: 200,
    signature: 'SIG-KMS-RSA4096-ROTATION',
    desc: 'OAuth authorization server rotated 4096-bit RS256 token signing keypair cleanly.'
  },
  {
    action: 'LOGIN_SUCCESS',
    dept: 'Software Development',
    resType: 'git',
    resId: 'ENTERPRISE-GITLAB',
    userRole: 'employee',
    title: 'Developer Git Commit GPG Signed & Verified',
    severity: 'INFO',
    status: 200,
    signature: 'SIG-GIT-COMMIT-SIGNED',
    desc: 'Verified GPG signature on pull request merging production security patch.'
  },
  {
    action: 'STATUS_CHANGED',
    dept: 'Software Development',
    resType: 'ticket',
    resId: 'CYB-2016',
    userRole: 'it_support',
    title: 'Kubernetes Helm Memory Limit Scaled',
    severity: 'MEDIUM',
    status: 200,
    signature: 'SIG-HELM-DEPLOY-OK',
    desc: 'Pod memory limit raised from 512Mi to 1536Mi; JVM heap initialized cleanly.'
  },
  {
    action: 'UNAUTHORIZED_ACCESS_BLOCKED',
    dept: 'Software Development',
    resType: 'api',
    resId: 'K8S-SECRET-VAULT',
    userRole: 'employee',
    title: 'CI/CD Service Account Denied Production Secrets',
    severity: 'HIGH',
    status: 403,
    signature: 'SIG-K8S-RBAC-DENIED',
    desc: 'Non-production staging runner attempted reading production Stripe webhook secret.'
  },

  // --- OPERATIONS (VLAN 200 OT-FACILITIES | 172.16.20.0/24) ---
  {
    action: 'SECURITY_ALERT',
    dept: 'Operations',
    resType: 'iot',
    resId: 'IOT-FREEZER-4A',
    userRole: 'employee',
    title: 'Cold Chain Vaccine Freezer Thermal Anomaly',
    severity: 'CRITICAL',
    status: 500,
    signature: 'SIG-IOT-THERMAL-EXCEED',
    desc: 'Warehouse pharmaceutical refrigeration unit temperature exceeded -70C threshold at -61.4C.'
  },
  {
    action: 'TICKET_CREATED',
    dept: 'Operations',
    resType: 'ticket',
    resId: 'CYB-2021',
    userRole: 'employee',
    title: 'Conveyor Gateway RFID Firmware Synchronization Failure',
    severity: 'HIGH',
    status: 201,
    signature: 'SIG-MQTT-TELEMETRY-DROP',
    desc: 'Automated assembly line gateway dropped MQTT heartbeat telemetry to core broker.'
  },
  {
    action: 'STATUS_CHANGED',
    dept: 'Operations',
    resType: 'ticket',
    resId: 'CYB-2021',
    userRole: 'it_support',
    title: 'Conveyor MQTT Gateway Re-flashed and Online',
    severity: 'MEDIUM',
    status: 200,
    signature: 'SIG-FIRMWARE-FLASH-SUCCESS',
    desc: 'Facility technician power-cycled gateway; firmware v2.4.1 re-applied with zero telemetry loss.'
  },
  {
    action: 'LOGIN_SUCCESS',
    dept: 'Operations',
    resType: 'badge',
    resId: 'BADGE-SERVER-ROOM',
    userRole: 'employee',
    title: 'Physical Datacenter Security Badge Swiped',
    severity: 'INFO',
    status: 200,
    signature: 'SIG-PACS-ACCESS-GRANTED',
    desc: 'Authorized facilities personnel biometric fingerprint and RFID badge validated.'
  },
  {
    action: 'SECURITY_ALERT',
    dept: 'Operations',
    resType: 'facilities',
    resId: 'UPS-DIESEL-GEN-01',
    userRole: 'team_lead',
    title: 'Emergency Generator Weekly Load Test Completed',
    severity: 'INFO',
    status: 200,
    signature: 'SIG-FACILITY-GEN-TEST-PASS',
    desc: 'ATS switched seamlessly to 500kW diesel generator during scheduled Friday maintenance.'
  },
  {
    action: 'UNAUTHORIZED_ACCESS_BLOCKED',
    dept: 'Operations',
    resType: 'ot_scada',
    resId: 'PLC-CONVEYOR-03',
    userRole: 'employee',
    title: 'Modbus Protocol Write Command Dropped by Firewall',
    severity: 'HIGH',
    status: 403,
    signature: 'SIG-MODBUS-WRITE-BLOCKED',
    desc: 'Unapproved PLC coil register write from office workstation dropped by industrial firewall.'
  }
];

/**
 * Generate 150 Chronological Enterprise Audit Logs across all 5 Departments
 * Every single record uses genuine departmental IPs on authentic VLAN subnets
 */
function generateSeededAuditLogs(count = 150) {
  const logs = [];
  const now = Date.now();
  const stepMs = (48 * 3600 * 1000) / count; // Spread evenly across 48 hours

  // Group directory users by department for realistic actor distribution
  const usersByDept = {};
  for (const user of USER_DIRECTORY) {
    const d = user.department || 'Operations';
    if (!usersByDept[d]) usersByDept[d] = [];
    usersByDept[d].push(user);
  }

  for (let i = 0; i < count; i++) {
    const tmplIndex = i % ENTERPRISE_AUDIT_TEMPLATES.length;
    const tmpl = ENTERPRISE_AUDIT_TEMPLATES[tmplIndex];
    const dept = tmpl.dept;
    const netConf = DEPARTMENT_NETWORK_MAP[dept] || DEPARTMENT_NETWORK_MAP['Finance'];

    // Select candidate actor
    const candidates = usersByDept[dept] || usersByDept['Finance'] || USER_DIRECTORY;
    const actor = candidates[i % candidates.length];

    // Compute genuine departmental IP on correct VLAN subnet
    const ipAddress = getActorIP(actor.email, dept, actor.role, `seed-${i}`);
    const auditId = `AUD-${1000 + i + 1}`;
    const logId = `aud-${1000 + i + 1}`;
    const timestamp = new Date(now - (count - i) * stepMs).toISOString();

    const resourceId = tmpl.resType === 'ticket'
      ? `CYB-${2001 + (i % 25)}`
      : `${tmpl.resId}-${(i % 10) + 1}`;

    logs.push({
      id: logId,
      audit_id: auditId,
      action: tmpl.action,
      resource_type: tmpl.resType,
      resource_id: resourceId,
      target: resourceId,
      actor_email: actor.email,
      actor_role: actor.role,
      department: dept,
      ip_address: ipAddress,
      user_agent: `CyberDesk-Client/3.0 (${actor.role.toUpperCase()} Console; NetBSD x86_64)`,
      details: {
        title: tmpl.title,
        department: dept,
        vlan: netConf.vlan,
        subnet: netConf.subnet,
        severity: tmpl.severity,
        status: tmpl.status,
        signature: tmpl.signature,
        description: tmpl.desc,
        actor_name: actor.name,
        actor_title: actor.title,
        event_hash: `sha256:${Buffer.from(`${auditId}-${ipAddress}-${timestamp}`).toString('base64').slice(0, 16)}`
      },
      created_at: timestamp,
      timestamp: timestamp
    });
  }

  return logs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

const SEEDED_AUDIT_LOGS = generateSeededAuditLogs(150);

module.exports = {
  SEEDED_AUDIT_LOGS,
  generateSeededAuditLogs
};
