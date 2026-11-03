// =============================================================================
// CyberDesk Enterprise - High-Fidelity Domain-Specific Ticket Seed Dataset
// 25 Creative Domain-Specific Incidents Across 5 Enterprise Sectors
// Fully segmented with Enterprise IP Subnets (VLANs) & Multi-User Discussions
// =============================================================================

const SEEDED_TICKETS = [
  // ---------------------------------------------------------------------------
  // SECTOR 1: FINANCE (Subnet: 10.20.10.0/24 | VLAN 20 - FIN-SEC)
  // ---------------------------------------------------------------------------
  {
    id: 'f1000001-0000-0000-0000-000000000001',
    ticket_number: 'CYB-2001',
    ticket_id: 'CYB-2001',
    title: 'SWIFT Outbound Wire Transfer Audit Anomaly (ISO 20022 Flag)',
    description: 'Automated payment gateway flagged an anomalous outbound wire transfer of $1.42M to an unverified correspondent intermediary in Zurich. Transaction suspended pending dual-custody authorization.',
    category: 'Security Incident',
    priority: 'critical',
    status: 'open',
    asset_tag: 'SWIFT-GW-01',
    asset: 'SWIFT-GW-01',
    ip_address: '10.20.10.45',
    subnet: '10.20.10.0/24',
    vlan: 'VLAN 20 (FIN-SEC)',
    department: 'Finance',
    created_by: 'finance.user@cyberdesk.internal',
    submitted_by: 'finance.user@cyberdesk.internal',
    assigned_to: 'marcus.secadmin@cyberdesk.internal',
    attachments: [
      { name: 'swift_iso20022_trace.log', size: 98450, type: 'text/plain' },
      { name: 'wire_sanctions_check.pdf', size: 215400, type: 'application/pdf' }
    ],
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 1).toISOString()
  },
  {
    id: 'f1000002-0000-0000-0000-000000000002',
    ticket_number: 'CYB-2002',
    ticket_id: 'CYB-2002',
    title: 'SAP S/4HANA Ledger Lock Failure During Month-End Reconciliation',
    description: 'General Ledger batch settlement job hung at batch 448 due to database deadlock on table ACDOCA. Requires database lock clearance and rollback.',
    category: 'Software',
    priority: 'high',
    status: 'in_progress',
    asset_tag: 'ERP-PRD-DB02',
    asset: 'ERP-PRD-DB02',
    ip_address: '10.20.10.12',
    subnet: '10.20.10.0/24',
    vlan: 'VLAN 20 (FIN-SEC)',
    department: 'Finance',
    created_by: 'finance.user@cyberdesk.internal',
    submitted_by: 'finance.user@cyberdesk.internal',
    assigned_to: 'alex.agent@cyberdesk.internal',
    attachments: [
      { name: 'acdoca_lock_dump.txt', size: 45120, type: 'text/plain' }
    ],
    created_at: new Date(Date.now() - 3600000 * 6).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: 'f1000003-0000-0000-0000-000000000003',
    ticket_number: 'CYB-2003',
    ticket_id: 'CYB-2003',
    title: 'Bloomberg Dedicated Fiber Cross-Connect Latency Spike',
    description: 'Fixed income trading desk reporting 140ms jitter on direct market data feed. Edge BGP interface dropped 4% packets during market open.',
    category: 'Network',
    priority: 'high',
    status: 'open',
    asset_tag: 'BBG-FIBER-01',
    asset: 'BBG-FIBER-01',
    ip_address: '10.20.10.88',
    subnet: '10.20.10.0/24',
    vlan: 'VLAN 20 (FIN-SEC)',
    department: 'Finance',
    created_by: 'finance.user@cyberdesk.internal',
    submitted_by: 'finance.user@cyberdesk.internal',
    assigned_to: 'triage.sam@cyberdesk.internal',
    attachments: [],
    created_at: new Date(Date.now() - 3600000 * 9).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 9).toISOString()
  },
  {
    id: 'f1000004-0000-0000-0000-000000000004',
    ticket_number: 'CYB-2004',
    ticket_id: 'CYB-2004',
    title: 'Automated AP Vendor Invoice OCR Routing Anomaly',
    description: 'Coupa invoice parsing algorithm redirected 18 vendor invoices to a newly created shell account without purchase order matching. Fraud review initiated.',
    category: 'Security Incident',
    priority: 'high',
    status: 'waiting',
    asset_tag: 'AP-COUPA-OCR',
    asset: 'AP-COUPA-OCR',
    ip_address: '10.20.10.104',
    subnet: '10.20.10.0/24',
    vlan: 'VLAN 20 (FIN-SEC)',
    department: 'Finance',
    created_by: 'emp.fin.1@cyberdesk.internal',
    submitted_by: 'emp.fin.1@cyberdesk.internal',
    assigned_to: 'alex.agent@cyberdesk.internal',
    attachments: [
      { name: 'coupa_discrepancy_report.pdf', size: 340100, type: 'application/pdf' }
    ],
    created_at: new Date(Date.now() - 3600000 * 18).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: 'f1000005-0000-0000-0000-000000000005',
    ticket_number: 'CYB-2005',
    ticket_id: 'CYB-2005',
    title: 'SOX Compliance Regulatory Audit Log Extraction Timeout',
    description: 'Automated quarterly SOX 404 access control audit report failed with gateway timeout 504 on Oracle Financials archive cluster.',
    category: 'Software',
    priority: 'medium',
    status: 'resolved',
    asset_tag: 'ORCL-FIN-ARCH',
    asset: 'ORCL-FIN-ARCH',
    ip_address: '10.20.10.210',
    subnet: '10.20.10.0/24',
    vlan: 'VLAN 20 (FIN-SEC)',
    department: 'Finance',
    created_by: 'elena.rostova@cyberdesk.internal',
    submitted_by: 'elena.rostova@cyberdesk.internal',
    assigned_to: 'triage.chloe@cyberdesk.internal',
    attachments: [],
    created_at: new Date(Date.now() - 3600000 * 30).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 12).toISOString()
  },

  // ---------------------------------------------------------------------------
  // SECTOR 2: CYBER SECURITY / SOC (Subnet: 10.50.100.0/24 | VLAN 50 - SOC-ISOLATED)
  // ---------------------------------------------------------------------------
  {
    id: 'c1000006-0000-0000-0000-000000000006',
    ticket_number: 'CYB-2006',
    ticket_id: 'CYB-2006',
    title: 'Kerberos Golden Ticket TGT Anomalous Generation Alert',
    description: 'CrowdStrike Falcon detected unusual Ticket-Granting-Ticket (TGT) request with 10-year lifetime and RC4-HMAC encryption from workstation WS-SEC-019. Active quarantine engaged.',
    category: 'Security Incident',
    priority: 'critical',
    status: 'in_progress',
    asset_tag: 'DC-ROOT-PRIMARY',
    asset: 'DC-ROOT-PRIMARY',
    ip_address: '10.50.100.12',
    subnet: '10.50.100.0/24',
    vlan: 'VLAN 50 (SOC-ISOLATED)',
    department: 'Cyber Security',
    created_by: 'cyber.user@cyberdesk.internal',
    submitted_by: 'cyber.user@cyberdesk.internal',
    assigned_to: 'marcus.secadmin@cyberdesk.internal',
    attachments: [
      { name: 'crowdstrike_tgt_alert.json', size: 18200, type: 'application/json' },
      { name: 'kerberos_wireshark.pcap', size: 450200, type: 'application/octet-stream' }
    ],
    created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 1).toISOString()
  },
  {
    id: 'c1000007-0000-0000-0000-000000000007',
    ticket_number: 'CYB-2007',
    ticket_id: 'CYB-2007',
    title: 'Suspicious Obfuscated PowerShell Execution via MSHTA',
    description: 'EDR telemetry identified base64-encoded PowerShell child process spawned by mshta.exe attempting to download payload from external IP 185.220.101.5.',
    category: 'Security Incident',
    priority: 'critical',
    status: 'waiting',
    asset_tag: 'EDR-AGENT-SOC',
    asset: 'EDR-AGENT-SOC',
    ip_address: '10.50.100.55',
    subnet: '10.50.100.0/24',
    vlan: 'VLAN 50 (SOC-ISOLATED)',
    department: 'Cyber Security',
    created_by: 'cyber.user@cyberdesk.internal',
    submitted_by: 'cyber.user@cyberdesk.internal',
    assigned_to: 'secadmin.neo@cyberdesk.internal',
    attachments: [
      { name: 'deobfuscated_powershell.ps1', size: 8400, type: 'text/plain' }
    ],
    created_at: new Date(Date.now() - 3600000 * 7).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'c1000008-0000-0000-0000-000000000008',
    ticket_number: 'CYB-2008',
    ticket_id: 'CYB-2008',
    title: 'Distributed SSH Brute-Force Telemetry on Public Bastion',
    description: 'Over 45,000 failed authentication attempts detected from coordinated botnet IP range targeting port 2222. Fail2ban threshold and geo-blocking engaged.',
    category: 'Network',
    priority: 'high',
    status: 'resolved',
    asset_tag: 'BASTION-EXT-01',
    asset: 'BASTION-EXT-01',
    ip_address: '10.50.100.101',
    subnet: '10.50.100.0/24',
    vlan: 'VLAN 50 (SOC-ISOLATED)',
    department: 'Cyber Security',
    created_by: 'cyber.user@cyberdesk.internal',
    submitted_by: 'cyber.user@cyberdesk.internal',
    assigned_to: 'marcus.secadmin@cyberdesk.internal',
    attachments: [],
    created_at: new Date(Date.now() - 3600000 * 14).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 'c1000009-0000-0000-0000-000000000009',
    ticket_number: 'CYB-2009',
    ticket_id: 'CYB-2009',
    title: 'Spear-Phishing Sandbox Detonation & C2 Domain Takedown',
    description: 'Email security gateway quarantined email with malicious PDF containing embedded font parser exploit. C2 domain submitted to registrar for abuse sinkholing.',
    category: 'Security Incident',
    priority: 'high',
    status: 'resolved',
    asset_tag: 'MAIL-SEG-01',
    asset: 'MAIL-SEG-01',
    ip_address: '10.50.100.222',
    subnet: '10.50.100.0/24',
    vlan: 'VLAN 50 (SOC-ISOLATED)',
    department: 'Cyber Security',
    created_by: 'emp.cyber.1@cyberdesk.internal',
    submitted_by: 'emp.cyber.1@cyberdesk.internal',
    assigned_to: 'secadmin.trinity@cyberdesk.internal',
    attachments: [
      { name: 'sandbox_detonation_analysis.pdf', size: 512000, type: 'application/pdf' }
    ],
    created_at: new Date(Date.now() - 3600000 * 22).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 8).toISOString()
  },
  {
    id: 'c1000010-0000-0000-0000-000000000010',
    ticket_number: 'CYB-2010',
    ticket_id: 'CYB-2010',
    title: 'Vault Enterprise Secret Engine Master Key Rotation Warning',
    description: 'Automated HSM key ceremony for HashiCorp Vault root CA completed; 3 worker nodes failed automated consensus re-attestation.',
    category: 'Software',
    priority: 'medium',
    status: 'open',
    asset_tag: 'VAULT-CLUSTER-01',
    asset: 'VAULT-CLUSTER-01',
    ip_address: '10.50.100.4',
    subnet: '10.50.100.0/24',
    vlan: 'VLAN 50 (SOC-ISOLATED)',
    department: 'Cyber Security',
    created_by: 'sarah.connor@cyberdesk.internal',
    submitted_by: 'sarah.connor@cyberdesk.internal',
    assigned_to: 'secadmin.cipher@cyberdesk.internal',
    attachments: [],
    created_at: new Date(Date.now() - 3600000 * 32).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 32).toISOString()
  },

  // ---------------------------------------------------------------------------
  // SECTOR 3: IT INFRASTRUCTURE (Subnet: 10.100.1.0/24 | VLAN 100 - CORE-MGMT)
  // ---------------------------------------------------------------------------
  {
    id: 'i1000011-0000-0000-0000-000000000011',
    ticket_number: 'CYB-2011',
    ticket_id: 'CYB-2011',
    title: 'Core Switch BGP Peering Route Flapping on Primary WAN',
    description: 'Arista 7050 core switch dropped 12,000 route advertisements towards Tier 1 ISP within 90 seconds. Redundant MPLS failover active.',
    category: 'Network',
    priority: 'critical',
    status: 'open',
    asset_tag: 'SW-CORE-01',
    asset: 'SW-CORE-01',
    ip_address: '10.100.1.254',
    subnet: '10.100.1.0/24',
    vlan: 'VLAN 100 (CORE-MGMT)',
    department: 'IT Infrastructure',
    created_by: 'infra.user@cyberdesk.internal',
    submitted_by: 'infra.user@cyberdesk.internal',
    assigned_to: 'alex.agent@cyberdesk.internal',
    attachments: [
      { name: 'arista_bgp_syslog.log', size: 76300, type: 'text/plain' }
    ],
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'i1000012-0000-0000-0000-000000000012',
    ticket_number: 'CYB-2012',
    ticket_id: 'CYB-2012',
    title: 'Active Directory Global Catalog Multi-Master Replication Desync',
    description: 'Domain Controller DC-02 and DC-04 reporting tombstone lifetime divergence and USN rollbacks on schema partition. Password resets failing cross-site.',
    category: 'Software',
    priority: 'high',
    status: 'in_progress',
    asset_tag: 'DC-REPL-STACK',
    asset: 'DC-REPL-STACK',
    ip_address: '10.100.1.1',
    subnet: '10.100.1.0/24',
    vlan: 'VLAN 100 (CORE-MGMT)',
    department: 'IT Infrastructure',
    created_by: 'infra.user@cyberdesk.internal',
    submitted_by: 'infra.user@cyberdesk.internal',
    assigned_to: 'triage.sam@cyberdesk.internal',
    attachments: [
      { name: 'repadmin_replsum.txt', size: 14200, type: 'text/plain' }
    ],
    created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: 'i1000013-0000-0000-0000-000000000013',
    ticket_number: 'CYB-2013',
    ticket_id: 'CYB-2013',
    title: 'Datacenter Rack 14 PDU Phase Balance Alarm & ATS Diagnostic',
    description: 'Automatic Transfer Switch (ATS) in Row B recorded 18% harmonic phase imbalance between circuit A and circuit B during backup generator test.',
    category: 'Hardware',
    priority: 'medium',
    status: 'resolved',
    asset_tag: 'PDU-ROW-B14',
    asset: 'PDU-ROW-B14',
    ip_address: '10.100.1.44',
    subnet: '10.100.1.0/24',
    vlan: 'VLAN 100 (CORE-MGMT)',
    department: 'IT Infrastructure',
    created_by: 'infra.user@cyberdesk.internal',
    submitted_by: 'infra.user@cyberdesk.internal',
    assigned_to: 'triage.lucas@cyberdesk.internal',
    attachments: [],
    created_at: new Date(Date.now() - 3600000 * 16).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: 'i1000014-0000-0000-0000-000000000014',
    ticket_number: 'CYB-2014',
    ticket_id: 'CYB-2014',
    title: 'Palo Alto GlobalProtect VPN Gateway Tunnel Drops',
    description: 'Remote workforce gateway cluster exhausted SSL-VPN IP pool in region US-East. 350 engineers disconnected simultaneously during morning peak.',
    category: 'Network',
    priority: 'high',
    status: 'waiting',
    asset_tag: 'FW-PA-CLUSTER',
    asset: 'FW-PA-CLUSTER',
    ip_address: '10.100.1.80',
    subnet: '10.100.1.0/24',
    vlan: 'VLAN 100 (CORE-MGMT)',
    department: 'IT Infrastructure',
    created_by: 'emp.infra.1@cyberdesk.internal',
    submitted_by: 'emp.infra.1@cyberdesk.internal',
    assigned_to: 'alex.agent@cyberdesk.internal',
    attachments: [
      { name: 'globalprotect_pool_exhaustion.log', size: 31200, type: 'text/plain' }
    ],
    created_at: new Date(Date.now() - 3600000 * 20).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 6).toISOString()
  },
  {
    id: 'i1000015-0000-0000-0000-000000000015',
    ticket_number: 'CYB-2015',
    ticket_id: 'CYB-2015',
    title: 'SAN Storage Array Controller NVRAM Battery Backup Degradation',
    description: 'Pure Storage FlashArray//X70 controller B reported degraded supercapacitor module. Array shifted into write-through cache mode reducing IOPS.',
    category: 'Hardware',
    priority: 'critical',
    status: 'open',
    asset_tag: 'SAN-PURE-X70',
    asset: 'SAN-PURE-X70',
    ip_address: '10.100.1.115',
    subnet: '10.100.1.0/24',
    vlan: 'VLAN 100 (CORE-MGMT)',
    department: 'IT Infrastructure',
    created_by: 'victor.stone@cyberdesk.internal',
    submitted_by: 'victor.stone@cyberdesk.internal',
    assigned_to: 'alex.agent@cyberdesk.internal',
    attachments: [],
    created_at: new Date(Date.now() - 3600000 * 26).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 26).toISOString()
  },

  // ---------------------------------------------------------------------------
  // SECTOR 4: SOFTWARE DEVELOPMENT (Subnet: 192.168.50.0/24 | VLAN 150 - DEV-SANDBOX)
  // ---------------------------------------------------------------------------
  {
    id: 'd1000016-0000-0000-0000-000000000016',
    ticket_number: 'CYB-2016',
    ticket_id: 'CYB-2016',
    title: 'Kubernetes Ingress Controller Memory Leak on Canary Rollout',
    description: 'NGINX ingress controller pods terminating with SIGKILL (Exit Code 137 OOM) following v2.14 canary traffic split. Uncollected websocket buffers suspected.',
    category: 'Software',
    priority: 'critical',
    status: 'in_progress',
    asset_tag: 'K8S-INGRESS-01',
    asset: 'K8S-INGRESS-01',
    ip_address: '192.168.50.88',
    subnet: '192.168.50.0/24',
    vlan: 'VLAN 150 (DEV-SANDBOX)',
    department: 'Software Development',
    created_by: 'dev.user@cyberdesk.internal',
    submitted_by: 'dev.user@cyberdesk.internal',
    assigned_to: 'triage.sam@cyberdesk.internal',
    attachments: [
      { name: 'oom_killed_profile.pprof', size: 184500, type: 'application/octet-stream' }
    ],
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 1).toISOString()
  },
  {
    id: 'd1000017-0000-0000-0000-000000000017',
    ticket_number: 'CYB-2017',
    ticket_id: 'CYB-2017',
    title: 'Production PostgreSQL Connection Pooler Exhaustion via PgBouncer',
    description: 'Client checkout microservice exhausted 500 max pool connections during flash sale. PgBouncer server queue latency spiked from 2ms to 4200ms.',
    category: 'Software',
    priority: 'high',
    status: 'open',
    asset_tag: 'PG-POOLER-PROD',
    asset: 'PG-POOLER-PROD',
    ip_address: '192.168.50.120',
    subnet: '192.168.50.0/24',
    vlan: 'VLAN 150 (DEV-SANDBOX)',
    department: 'Software Development',
    created_by: 'dev.user@cyberdesk.internal',
    submitted_by: 'dev.user@cyberdesk.internal',
    assigned_to: 'alex.agent@cyberdesk.internal',
    attachments: [
      { name: 'pgbouncer_stats.csv', size: 28400, type: 'text/csv' }
    ],
    created_at: new Date(Date.now() - 3600000 * 7).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 7).toISOString()
  },
  {
    id: 'd1000018-0000-0000-0000-000000000018',
    ticket_number: 'CYB-2018',
    ticket_id: 'CYB-2018',
    title: 'AWS KMS IAM Key Decryption Policy Misconfiguration on Staging',
    description: 'Developer service account unable to decrypt RDS automated snapshots due to missing kms:Decrypt privilege in updated Terraform service role.',
    category: 'Access Provisioning',
    priority: 'medium',
    status: 'open',
    asset_tag: 'KMS-KEY-STG',
    asset: 'KMS-KEY-STG',
    ip_address: '192.168.50.15',
    subnet: '192.168.50.0/24',
    vlan: 'VLAN 150 (DEV-SANDBOX)',
    department: 'Software Development',
    created_by: 'dev.user@cyberdesk.internal',
    submitted_by: 'dev.user@cyberdesk.internal',
    assigned_to: 'triage.chloe@cyberdesk.internal',
    attachments: [],
    created_at: new Date(Date.now() - 3600000 * 11).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 11).toISOString()
  },
  {
    id: 'd1000019-0000-0000-0000-000000000019',
    ticket_number: 'CYB-2019',
    ticket_id: 'CYB-2019',
    title: 'GitLab Self-Hosted CI/CD Runner Deadlock on Docker Daemon',
    description: 'Build pipeline jobs stuck indefinitely in pending status. Runner VM storage volume saturated with orphaned overlay2 layers from failed integration tests.',
    category: 'Software',
    priority: 'medium',
    status: 'resolved',
    asset_tag: 'CI-RUNNER-POOL',
    asset: 'CI-RUNNER-POOL',
    ip_address: '192.168.50.42',
    subnet: '192.168.50.0/24',
    vlan: 'VLAN 150 (DEV-SANDBOX)',
    department: 'Software Development',
    created_by: 'emp.dev.1@cyberdesk.internal',
    submitted_by: 'emp.dev.1@cyberdesk.internal',
    assigned_to: 'triage.lucas@cyberdesk.internal',
    attachments: [],
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 7).toISOString()
  },
  {
    id: 'd1000020-0000-0000-0000-000000000020',
    ticket_number: 'CYB-2020',
    ticket_id: 'CYB-2020',
    title: 'OpenSearch Query Shard Unassigned on Production Log Cluster',
    description: 'Data node 05 disk watermarking threshold exceeded 85%. Shard allocation engine halted rebalancing, impacting real-time application tracing.',
    category: 'Software',
    priority: 'high',
    status: 'waiting',
    asset_tag: 'OS-CLUSTER-05',
    asset: 'OS-CLUSTER-05',
    ip_address: '192.168.50.200',
    subnet: '192.168.50.0/24',
    vlan: 'VLAN 150 (DEV-SANDBOX)',
    department: 'Software Development',
    created_by: 'linus.vance@cyberdesk.internal',
    submitted_by: 'linus.vance@cyberdesk.internal',
    assigned_to: 'triage.maya@cyberdesk.internal',
    attachments: [
      { name: 'opensearch_cat_shards.txt', size: 19800, type: 'text/plain' }
    ],
    created_at: new Date(Date.now() - 3600000 * 29).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 9).toISOString()
  },

  // ---------------------------------------------------------------------------
  // SECTOR 5: OPERATIONS & FACILITIES (Subnet: 172.16.20.0/24 | VLAN 200 - OT-FACILITIES)
  // ---------------------------------------------------------------------------
  {
    id: 'o1000021-0000-0000-0000-000000000021',
    ticket_number: 'CYB-2021',
    ticket_id: 'CYB-2021',
    title: 'Cold Chain Pharmaceutical IoT Temperature Gateway Disconnection',
    description: 'Warehouse Sector 4 ultra-low cryogenic freezer IoT telemetry gateway lost MQTT connectivity. Manual temperature audit logs required to comply with FDA 21 CFR Part 11.',
    category: 'Hardware',
    priority: 'critical',
    status: 'open',
    asset_tag: 'IOT-FREEZER-4A',
    asset: 'IOT-FREEZER-4A',
    ip_address: '172.16.20.15',
    subnet: '172.16.20.0/24',
    vlan: 'VLAN 200 (OT-FACILITIES)',
    department: 'Operations',
    created_by: 'ops.user@cyberdesk.internal',
    submitted_by: 'ops.user@cyberdesk.internal',
    assigned_to: 'triage.chloe@cyberdesk.internal',
    attachments: [
      { name: 'mqtt_disconnect_alarm.json', size: 12400, type: 'application/json' }
    ],
    created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 1).toISOString()
  },
  {
    id: 'o1000022-0000-0000-0000-000000000022',
    ticket_number: 'CYB-2022',
    ticket_id: 'CYB-2022',
    title: 'Automated Guided Vehicle (AGV) Fleet LiDAR Collision Sensor Fault',
    description: 'Robotic pallet carrier AGV-08 triggered emergency safety stop in aisle 12. Optical LiDAR scanner window contaminated with industrial dust.',
    category: 'Hardware',
    priority: 'high',
    status: 'in_progress',
    asset_tag: 'AGV-ROBOT-08',
    asset: 'AGV-ROBOT-08',
    ip_address: '172.16.20.88',
    subnet: '172.16.20.0/24',
    vlan: 'VLAN 200 (OT-FACILITIES)',
    department: 'Operations',
    created_by: 'ops.user@cyberdesk.internal',
    submitted_by: 'ops.user@cyberdesk.internal',
    assigned_to: 'triage.lucas@cyberdesk.internal',
    attachments: [
      { name: 'lidar_safety_log.txt', size: 21900, type: 'text/plain' }
    ],
    created_at: new Date(Date.now() - 3600000 * 6).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'o1000023-0000-0000-0000-000000000023',
    ticket_number: 'CYB-2023',
    ticket_id: 'CYB-2023',
    title: 'Badge Reader Access Controller Firmware Corruption at Gate 4',
    description: 'HID VertX access control panel unresponsive after power blip. Security guards manually verifying physical badges during shift changeover.',
    category: 'Hardware',
    priority: 'high',
    status: 'open',
    asset_tag: 'HID-ACCESS-GT4',
    asset: 'HID-ACCESS-GT4',
    ip_address: '172.16.20.102',
    subnet: '172.16.20.0/24',
    vlan: 'VLAN 200 (OT-FACILITIES)',
    department: 'Operations',
    created_by: 'ops.user@cyberdesk.internal',
    submitted_by: 'ops.user@cyberdesk.internal',
    assigned_to: 'alex.agent@cyberdesk.internal',
    attachments: [],
    created_at: new Date(Date.now() - 3600000 * 10).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 10).toISOString()
  },
  {
    id: 'o1000024-0000-0000-0000-000000000024',
    ticket_number: 'CYB-2024',
    ticket_id: 'CYB-2024',
    title: 'Facilities BMS HVAC Variable Air Volume (VAV) Actuator Failure',
    description: 'Server room Annex B temperature elevated to 29°C due to stuck chilled water supply actuator on CRAC unit 03. Facilities team dispatched.',
    category: 'Hardware',
    priority: 'high',
    status: 'waiting',
    asset_tag: 'HVAC-CRAC-03',
    asset: 'HVAC-CRAC-03',
    ip_address: '172.16.20.30',
    subnet: '172.16.20.0/24',
    vlan: 'VLAN 200 (OT-FACILITIES)',
    department: 'Operations',
    created_by: 'emp.ops.1@cyberdesk.internal',
    submitted_by: 'emp.ops.1@cyberdesk.internal',
    assigned_to: 'triage.maya@cyberdesk.internal',
    attachments: [
      { name: 'bms_thermal_trend.pdf', size: 189000, type: 'application/pdf' }
    ],
    created_at: new Date(Date.now() - 3600000 * 21).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 'o1000025-0000-0000-0000-000000000025',
    ticket_number: 'CYB-2025',
    ticket_id: 'CYB-2025',
    title: 'Global Supply Chain SAP EDI 850 Purchase Order Parsing Stall',
    description: 'Electronic Data Interchange (EDI) translator service halted on malformed ANSI X12 batch from European freight distributor. 320 procurement orders queued.',
    category: 'Software',
    priority: 'medium',
    status: 'resolved',
    asset_tag: 'EDI-X12-PARSER',
    asset: 'EDI-X12-PARSER',
    ip_address: '172.16.20.240',
    subnet: '172.16.20.0/24',
    vlan: 'VLAN 200 (OT-FACILITIES)',
    department: 'Operations',
    created_by: 'arthur.dent@cyberdesk.internal',
    submitted_by: 'arthur.dent@cyberdesk.internal',
    assigned_to: 'triage.chloe@cyberdesk.internal',
    attachments: [],
    created_at: new Date(Date.now() - 3600000 * 35).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 8).toISOString()
  }
];

// -----------------------------------------------------------------------------
// Interactive Multi-User Chronological Comments (2 to 3 per ticket)
// -----------------------------------------------------------------------------
const SEEDED_NOTES = [
  // CYB-2001 (Finance)
  {
    id: 'note-2001-1',
    ticket_number: 'CYB-2001',
    ticket_id: 'f1000001-0000-0000-0000-000000000001',
    author_email: 'finance.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'Outbound wire transfer batch 902 of $1.42M suspended by the SWIFT alliance gateway due to unrecognized correspondent BIC code in Zurich. Transaction locked in pending state.',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'note-2001-2',
    ticket_number: 'CYB-2001',
    ticket_id: 'f1000001-0000-0000-0000-000000000001',
    author_email: 'elena.rostova@cyberdesk.internal',
    author_role: 'team_lead',
    is_internal: false,
    content: 'Supervisor Notice: Contacting UBS Zurich counterparty to verify intermediary clearing routing number. Do not bypass gateway security hold.',
    created_at: new Date(Date.now() - 3600000 * 1.8).toISOString()
  },
  {
    id: 'note-2001-3',
    ticket_number: 'CYB-2001',
    ticket_id: 'f1000001-0000-0000-0000-000000000001',
    author_email: 'marcus.secadmin@cyberdesk.internal',
    author_role: 'sec_admin',
    is_internal: true,
    content: 'SOC Analysis: Cross-checked beneficiary account against OFAC SDN database. Routing anomaly caused by incorrect IBAN checksum validation at intermediate proxy. Flagged for compliance officer manual sign-off.',
    created_at: new Date(Date.now() - 3600000 * 1.2).toISOString()
  },

  // CYB-2002 (Finance)
  {
    id: 'note-2002-1',
    ticket_number: 'CYB-2002',
    ticket_id: 'f1000002-0000-0000-0000-000000000002',
    author_email: 'finance.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'Month-end billing settlement batch 448 halted with database deadlock on table ACDOCA. 14 accountants unable to post ledger reconciliations.',
    created_at: new Date(Date.now() - 3600000 * 5.8).toISOString()
  },
  {
    id: 'note-2002-2',
    ticket_number: 'CYB-2002',
    ticket_id: 'f1000002-0000-0000-0000-000000000002',
    author_email: 'elena.rostova@cyberdesk.internal',
    author_role: 'team_lead',
    is_internal: false,
    content: 'Supervisor Authorization: Alice Morgan is approved to execute transaction rollback on batch 448 under Emergency IT protocol.',
    created_at: new Date(Date.now() - 3600000 * 4.5).toISOString()
  },
  {
    id: 'note-2002-3',
    ticket_number: 'CYB-2002',
    ticket_id: 'f1000002-0000-0000-0000-000000000002',
    author_email: 'alex.agent@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Isolated deadlocked lock on partition 04. Vacuum completed on ERP-PRD-DB02. Rollback finished in 4 minutes without data loss. Batch restarted.',
    created_at: new Date(Date.now() - 3600000 * 3.1).toISOString()
  },

  // CYB-2003 (Finance)
  {
    id: 'note-2003-1',
    ticket_number: 'CYB-2003',
    ticket_id: 'f1000003-0000-0000-0000-000000000003',
    author_email: 'finance.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'Fixed income trading desk reporting 140ms jitter and sporadic packet drops on Bloomberg Terminal B-PIPE feed.',
    created_at: new Date(Date.now() - 3600000 * 8.8).toISOString()
  },
  {
    id: 'note-2003-2',
    ticket_number: 'CYB-2003',
    ticket_id: 'f1000003-0000-0000-0000-000000000003',
    author_email: 'triage.sam@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Optical transceivers on BBG-FIBER-01 show Rx optical power down to -19.4 dBm. Dispatched telecom technician for dirty LC connector inspection.',
    created_at: new Date(Date.now() - 3600000 * 8.0).toISOString()
  },

  // CYB-2004 (Finance)
  {
    id: 'note-2004-1',
    ticket_number: 'CYB-2004',
    ticket_id: 'f1000004-0000-0000-0000-000000000004',
    author_email: 'emp.fin.1@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'Coupa automated OCR redirected 18 vendor invoices to a newly created shell account without PO matching. Total value: $84,200.',
    created_at: new Date(Date.now() - 3600000 * 17.5).toISOString()
  },
  {
    id: 'note-2004-2',
    ticket_number: 'CYB-2004',
    ticket_id: 'f1000004-0000-0000-0000-000000000004',
    author_email: 'elena.rostova@cyberdesk.internal',
    author_role: 'team_lead',
    is_internal: false,
    content: 'Immediate hold placed on all accounts payable disbursements. Vendor master file locked pending audit confirmation.',
    created_at: new Date(Date.now() - 3600000 * 16.0).toISOString()
  },
  {
    id: 'note-2004-3',
    ticket_number: 'CYB-2004',
    ticket_id: 'f1000004-0000-0000-0000-000000000004',
    author_email: 'alex.agent@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Re-trained OCR neural model on vendor invoice templates. Extracted routing matches legitimate vendor parent entity. Dual authorization requested.',
    created_at: new Date(Date.now() - 3600000 * 5.2).toISOString()
  },

  // CYB-2005 (Finance)
  {
    id: 'note-2005-1',
    ticket_number: 'CYB-2005',
    ticket_id: 'f1000005-0000-0000-0000-000000000005',
    author_email: 'elena.rostova@cyberdesk.internal',
    author_role: 'team_lead',
    is_internal: false,
    content: 'Quarterly SOX 404 access control audit report extraction failed with HTTP 504 gateway timeout on Oracle archive cluster.',
    created_at: new Date(Date.now() - 3600000 * 29.5).toISOString()
  },
  {
    id: 'note-2005-2',
    ticket_number: 'CYB-2005',
    ticket_id: 'f1000005-0000-0000-0000-000000000005',
    author_email: 'triage.chloe@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Increased NGINX proxy read timeout from 60s to 300s for batch reporting worker. Extraction completed in 184 seconds. Report delivered.',
    created_at: new Date(Date.now() - 3600000 * 12.1).toISOString()
  },

  // CYB-2006 (Cyber Security)
  {
    id: 'note-2006-1',
    ticket_number: 'CYB-2006',
    ticket_id: 'c1000006-0000-0000-0000-000000000006',
    author_email: 'cyber.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'CrowdStrike Falcon generated high-fidelity alert for anomalous Kerberos TGT issuance with 10-year expiration requested from workstation WS-SEC-019.',
    created_at: new Date(Date.now() - 3600000 * 2.8).toISOString()
  },
  {
    id: 'note-2006-2',
    ticket_number: 'CYB-2006',
    ticket_id: 'c1000006-0000-0000-0000-000000000006',
    author_email: 'sarah.connor@cyberdesk.internal',
    author_role: 'team_lead',
    is_internal: false,
    content: 'Incident Commander activated SEV-1. Network isolation of host WS-SEC-019 executed via CrowdStrike Falcon containment API.',
    created_at: new Date(Date.now() - 3600000 * 2.3).toISOString()
  },
  {
    id: 'note-2006-3',
    ticket_number: 'CYB-2006',
    ticket_id: 'c1000006-0000-0000-0000-000000000006',
    author_email: 'marcus.secadmin@cyberdesk.internal',
    author_role: 'sec_admin',
    is_internal: true,
    content: 'KRBTGT password double-reset executed on DC-ROOT-PRIMARY. Memory triage confirmed Mimikatz execution attempt thwarted by Credential Guard.',
    created_at: new Date(Date.now() - 3600000 * 1.0).toISOString()
  },

  // CYB-2007 (Cyber Security)
  {
    id: 'note-2007-1',
    ticket_number: 'CYB-2007',
    ticket_id: 'c1000007-0000-0000-0000-000000000007',
    author_email: 'cyber.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'EDR telemetry detected base64-encoded PowerShell child process spawned by mshta.exe attempting to download payload from external IP 185.220.101.5.',
    created_at: new Date(Date.now() - 3600000 * 6.8).toISOString()
  },
  {
    id: 'note-2007-2',
    ticket_number: 'CYB-2007',
    ticket_id: 'c1000007-0000-0000-0000-000000000007',
    author_email: 'secadmin.neo@cyberdesk.internal',
    author_role: 'sec_admin',
    is_internal: true,
    content: 'Deobfuscated payload: reverse TCP meterpreter staging shellcode. IP 185.220.101.5 blocked at Palo Alto edge boundary firewall.',
    created_at: new Date(Date.now() - 3600000 * 2.2).toISOString()
  },

  // CYB-2008 (Cyber Security)
  {
    id: 'note-2008-1',
    ticket_number: 'CYB-2008',
    ticket_id: 'c1000008-0000-0000-0000-000000000008',
    author_email: 'cyber.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'Over 45,000 failed SSH authentication attempts on public bastion BASTION-EXT-01 over a 20-minute window from coordinated Tor exit nodes.',
    created_at: new Date(Date.now() - 3600000 * 13.5).toISOString()
  },
  {
    id: 'note-2008-2',
    ticket_number: 'CYB-2008',
    ticket_id: 'c1000008-0000-0000-0000-000000000008',
    author_email: 'marcus.secadmin@cyberdesk.internal',
    author_role: 'sec_admin',
    is_internal: true,
    content: 'Fail2ban jail triggers activated with 48h IPTables drop. Bastion SSH port moved to non-standard port with mandatory mTLS certificate authentication.',
    created_at: new Date(Date.now() - 3600000 * 4.1).toISOString()
  },

  // CYB-2009 (Cyber Security)
  {
    id: 'note-2009-1',
    ticket_number: 'CYB-2009',
    ticket_id: 'c1000009-0000-0000-0000-000000000009',
    author_email: 'emp.cyber.1@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'Email security gateway caught spear-phishing campaign pretending to be annual benefits enrollment with malicious PDF attachment.',
    created_at: new Date(Date.now() - 3600000 * 21.8).toISOString()
  },
  {
    id: 'note-2009-2',
    ticket_number: 'CYB-2009',
    ticket_id: 'c1000009-0000-0000-0000-000000000009',
    author_email: 'secadmin.trinity@cyberdesk.internal',
    author_role: 'sec_admin',
    is_internal: true,
    content: 'Sandbox detonation reveals CVE-2023-38831 exploit. C2 infrastructure sinkholed via Cloudflare DNS resolver team.',
    created_at: new Date(Date.now() - 3600000 * 8.2).toISOString()
  },

  // CYB-2010 (Cyber Security)
  {
    id: 'note-2010-1',
    ticket_number: 'CYB-2010',
    ticket_id: 'c1000010-0000-0000-0000-000000000010',
    author_email: 'sarah.connor@cyberdesk.internal',
    author_role: 'team_lead',
    is_internal: false,
    content: 'HashiCorp Vault cluster key ceremony completed; worker node 3 failed automated Raft consensus re-attestation after HSM master key rotation.',
    created_at: new Date(Date.now() - 3600000 * 31.5).toISOString()
  },
  {
    id: 'note-2010-2',
    ticket_number: 'CYB-2010',
    ticket_id: 'c1000010-0000-0000-0000-000000000010',
    author_email: 'secadmin.cipher@cyberdesk.internal',
    author_role: 'sec_admin',
    is_internal: true,
    content: 'Resynchronized Raft peer state machine via snapshot transfer from leader node 1. Cluster quorum healthy with 3/3 active voter nodes.',
    created_at: new Date(Date.now() - 3600000 * 30.0).toISOString()
  },

  // CYB-2011 (IT Infrastructure)
  {
    id: 'note-2011-1',
    ticket_number: 'CYB-2011',
    ticket_id: 'i1000011-0000-0000-0000-000000000011',
    author_email: 'infra.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'Core switch SW-CORE-01 dropped 12,000 BGP route advertisements on WAN transit. Secondary MPLS circuit engaged with 18% packet loss on VoIP.',
    created_at: new Date(Date.now() - 3600000 * 3.8).toISOString()
  },
  {
    id: 'note-2011-2',
    ticket_number: 'CYB-2011',
    ticket_id: 'i1000011-0000-0000-0000-000000000011',
    author_email: 'victor.stone@cyberdesk.internal',
    author_role: 'team_lead',
    is_internal: false,
    content: 'Supervisor Directive: Escalated ticket to Tier 1 ISP NOC under SLA-Gold. BGP dampening penalty threshold lowered temporarily.',
    created_at: new Date(Date.now() - 3600000 * 3.1).toISOString()
  },
  {
    id: 'note-2011-3',
    ticket_number: 'CYB-2011',
    ticket_id: 'i1000011-0000-0000-0000-000000000011',
    author_email: 'alex.agent@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Contacted Tier 1 ISP NOC. Upstream fiber cut confirmed near Frankfurt exchange. Traffic successfully rerouted through secondary Telia transit.',
    created_at: new Date(Date.now() - 3600000 * 2.0).toISOString()
  },

  // CYB-2012 (IT Infrastructure)
  {
    id: 'note-2012-1',
    ticket_number: 'CYB-2012',
    ticket_id: 'i1000012-0000-0000-0000-000000000012',
    author_email: 'infra.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'Active Directory Domain Controller DC-02 and DC-04 reporting tombstone lifetime divergence and USN rollbacks on schema partition.',
    created_at: new Date(Date.now() - 3600000 * 7.8).toISOString()
  },
  {
    id: 'note-2012-2',
    ticket_number: 'CYB-2012',
    ticket_id: 'i1000012-0000-0000-0000-000000000012',
    author_email: 'triage.sam@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Demoted DC-04, performed metadata cleanup via ntdsutil, and re-promoted with clean initial replica from primary DC-01.',
    created_at: new Date(Date.now() - 3600000 * 3.2).toISOString()
  },

  // CYB-2013 (IT Infrastructure)
  {
    id: 'note-2013-1',
    ticket_number: 'CYB-2013',
    ticket_id: 'i1000013-0000-0000-0000-000000000013',
    author_email: 'infra.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'Datacenter Rack 14 PDU Phase Balance Alarm triggered during monthly generator ATS failover test. 18% harmonic imbalance recorded.',
    created_at: new Date(Date.now() - 3600000 * 15.6).toISOString()
  },
  {
    id: 'note-2013-2',
    ticket_number: 'CYB-2013',
    ticket_id: 'i1000013-0000-0000-0000-000000000013',
    author_email: 'triage.lucas@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Redistributed blade server power cords between circuit A and B in rack 14. Phase imbalance reduced to 2.1%. Test successful.',
    created_at: new Date(Date.now() - 3600000 * 5.0).toISOString()
  },

  // CYB-2014 (IT Infrastructure)
  {
    id: 'note-2014-1',
    ticket_number: 'CYB-2014',
    ticket_id: 'i1000014-0000-0000-0000-000000000014',
    author_email: 'emp.infra.1@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'Palo Alto GlobalProtect VPN cluster exhausted the /22 client IP pool during 9 AM morning connection rush. 350 users unable to connect.',
    created_at: new Date(Date.now() - 3600000 * 19.5).toISOString()
  },
  {
    id: 'note-2014-2',
    ticket_number: 'CYB-2014',
    ticket_id: 'i1000014-0000-0000-0000-000000000014',
    author_email: 'victor.stone@cyberdesk.internal',
    author_role: 'team_lead',
    is_internal: false,
    content: 'Expanded client address pool to /21 range and reduced idle session timeout from 8 hours to 4 hours.',
    created_at: new Date(Date.now() - 3600000 * 6.2).toISOString()
  },

  // CYB-2015 (IT Infrastructure)
  {
    id: 'note-2015-1',
    ticket_number: 'CYB-2015',
    ticket_id: 'i1000015-0000-0000-0000-000000000015',
    author_email: 'victor.stone@cyberdesk.internal',
    author_role: 'team_lead',
    is_internal: false,
    content: 'Pure Storage FlashArray//X70 controller B flagged supercapacitor battery module replacement warning. Storage dropped to write-through mode.',
    created_at: new Date(Date.now() - 3600000 * 25.5).toISOString()
  },
  {
    id: 'note-2015-2',
    ticket_number: 'CYB-2015',
    ticket_id: 'i1000015-0000-0000-0000-000000000015',
    author_email: 'alex.agent@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Replacement NVRAM module dispatched by Pure Storage under 4-hour Mission Critical SLA. Field engineer expected on site at 14:00.',
    created_at: new Date(Date.now() - 3600000 * 24.0).toISOString()
  },

  // CYB-2016 (Software Development)
  {
    id: 'note-2016-1',
    ticket_number: 'CYB-2016',
    ticket_id: 'd1000016-0000-0000-0000-000000000016',
    author_email: 'dev.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'NGINX ingress controller pods terminating with OOMKilled code 137 following canary deployment of real-time notification service.',
    created_at: new Date(Date.now() - 3600000 * 4.8).toISOString()
  },
  {
    id: 'note-2016-2',
    ticket_number: 'CYB-2016',
    ticket_id: 'd1000016-0000-0000-0000-000000000016',
    author_email: 'linus.vance@cyberdesk.internal',
    author_role: 'team_lead',
    is_internal: false,
    content: 'Canary split reverted to 0% traffic on production ingress router. Dev team analyzing memory profile pprof.',
    created_at: new Date(Date.now() - 3600000 * 3.5).toISOString()
  },
  {
    id: 'note-2016-3',
    ticket_number: 'CYB-2016',
    ticket_id: 'd1000016-0000-0000-0000-000000000016',
    author_email: 'triage.sam@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Heap profile shows 2.4GB allocated to buffered websocket frames. Canary traffic rolled back to v2.13. Cluster memory pressure normalized.',
    created_at: new Date(Date.now() - 3600000 * 1.5).toISOString()
  },

  // CYB-2017 (Software Development)
  {
    id: 'note-2017-1',
    ticket_number: 'CYB-2017',
    ticket_id: 'd1000017-0000-0000-0000-000000000017',
    author_email: 'dev.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'PgBouncer connection pooler saturated with 500 max client connections during flash promotion. Query response times elevated to 4200ms.',
    created_at: new Date(Date.now() - 3600000 * 6.8).toISOString()
  },
  {
    id: 'note-2017-2',
    ticket_number: 'CYB-2017',
    ticket_id: 'd1000017-0000-0000-0000-000000000017',
    author_email: 'alex.agent@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Switched PgBouncer from session pooling to transaction pooling mode. Active server connections dropped from 498 to 32.',
    created_at: new Date(Date.now() - 3600000 * 4.0).toISOString()
  },

  // CYB-2018 (Software Development)
  {
    id: 'note-2018-1',
    ticket_number: 'CYB-2018',
    ticket_id: 'd1000018-0000-0000-0000-000000000018',
    author_email: 'dev.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'Staging automated DB restore pipeline failing with AccessDeniedException on AWS KMS key arn:aws:kms:us-east-1:123456789012:key/stg-db.',
    created_at: new Date(Date.now() - 3600000 * 10.8).toISOString()
  },
  {
    id: 'note-2018-2',
    ticket_number: 'CYB-2018',
    ticket_id: 'd1000018-0000-0000-0000-000000000018',
    author_email: 'triage.chloe@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Updated Terraform KMS key policy with principal arn:aws:iam::123456789012:role/DevStagingRestoreRole. Restore pipeline verified.',
    created_at: new Date(Date.now() - 3600000 * 9.5).toISOString()
  },

  // CYB-2019 (Software Development)
  {
    id: 'note-2019-1',
    ticket_number: 'CYB-2019',
    ticket_id: 'd1000019-0000-0000-0000-000000000019',
    author_email: 'emp.dev.1@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'GitLab runner pool VM storage disk full (100% on /var/lib/docker/overlay2). 28 pipeline jobs pending.',
    created_at: new Date(Date.now() - 3600000 * 23.5).toISOString()
  },
  {
    id: 'note-2019-2',
    ticket_number: 'CYB-2019',
    ticket_id: 'd1000019-0000-0000-0000-000000000019',
    author_email: 'triage.lucas@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Executed docker system prune -af --volumes. Recovered 320GB disk space. Configured daily automated cleanup cron.',
    created_at: new Date(Date.now() - 3600000 * 7.1).toISOString()
  },

  // CYB-2020 (Software Development)
  {
    id: 'note-2020-1',
    ticket_number: 'CYB-2020',
    ticket_id: 'd1000020-0000-0000-0000-000000000020',
    author_email: 'linus.vance@cyberdesk.internal',
    author_role: 'team_lead',
    is_internal: false,
    content: 'OpenSearch cluster status red with 4 unassigned primary shards on production log cluster OS-CLUSTER-05.',
    created_at: new Date(Date.now() - 3600000 * 28.5).toISOString()
  },
  {
    id: 'note-2020-2',
    ticket_number: 'CYB-2020',
    ticket_id: 'd1000020-0000-0000-0000-000000000020',
    author_email: 'triage.maya@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Provisioned 2TB EBS gp3 storage volume on data node 5. Rerouted shard allocation. Cluster state recovered to green.',
    created_at: new Date(Date.now() - 3600000 * 9.2).toISOString()
  },

  // CYB-2021 (Operations)
  {
    id: 'note-2021-1',
    ticket_number: 'CYB-2021',
    ticket_id: 'o1000021-0000-0000-0000-000000000021',
    author_email: 'ops.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'Warehouse Sector 4 ultra-low cryogenic freezer IoT telemetry gateway lost MQTT connectivity. Manual temperature audit logs required to comply with FDA 21 CFR Part 11.',
    created_at: new Date(Date.now() - 3600000 * 2.9).toISOString()
  },
  {
    id: 'note-2021-2',
    ticket_number: 'CYB-2021',
    ticket_id: 'o1000021-0000-0000-0000-000000000021',
    author_email: 'arthur.dent@cyberdesk.internal',
    author_role: 'team_lead',
    is_internal: false,
    content: 'Operations Protocol 4 activated. Facility technician on site taking calibrated manual NIST thermometer readings every 15 minutes.',
    created_at: new Date(Date.now() - 3600000 * 2.2).toISOString()
  },
  {
    id: 'note-2021-3',
    ticket_number: 'CYB-2021',
    ticket_id: 'o1000021-0000-0000-0000-000000000021',
    author_email: 'triage.chloe@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Rebooted PoE switch port powering IOT-FREEZER-4A. Telemetry link restored. Temperatures verified constant at -81.4°C.',
    created_at: new Date(Date.now() - 3600000 * 1.0).toISOString()
  },

  // CYB-2022 (Operations)
  {
    id: 'note-2022-1',
    ticket_number: 'CYB-2022',
    ticket_id: 'o1000022-0000-0000-0000-000000000022',
    author_email: 'ops.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'Autonomous Guided Vehicle AGV-08 stopped dead in main warehouse aisle 12 with optical LiDAR collision sensor fault code E-409.',
    created_at: new Date(Date.now() - 3600000 * 5.8).toISOString()
  },
  {
    id: 'note-2022-2',
    ticket_number: 'CYB-2022',
    ticket_id: 'o1000022-0000-0000-0000-000000000022',
    author_email: 'triage.lucas@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Cleaned optical window of Sick TiM561 LiDAR scanner with isopropyl wipe. Recalibrated field plane and restored robotic AGV to fleet dispatcher.',
    created_at: new Date(Date.now() - 3600000 * 2.1).toISOString()
  },

  // CYB-2023 (Operations)
  {
    id: 'note-2023-1',
    ticket_number: 'CYB-2023',
    ticket_id: 'o1000023-0000-0000-0000-000000000023',
    author_email: 'ops.user@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'HID VertX badge reader controller at Gate 4 unresponsive after substation brownout. Turnstiles failing closed.',
    created_at: new Date(Date.now() - 3600000 * 9.8).toISOString()
  },
  {
    id: 'note-2023-2',
    ticket_number: 'CYB-2023',
    ticket_id: 'o1000023-0000-0000-0000-000000000023',
    author_email: 'alex.agent@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Reflashed HID VertX V1000 firmware via serial console. Physical access database synced from Lenel OnGuard server.',
    created_at: new Date(Date.now() - 3600000 * 6.0).toISOString()
  },

  // CYB-2024 (Operations)
  {
    id: 'note-2024-1',
    ticket_number: 'CYB-2024',
    ticket_id: 'o1000024-0000-0000-0000-000000000024',
    author_email: 'emp.ops.1@cyberdesk.internal',
    author_role: 'employee',
    is_internal: false,
    content: 'CRAC Unit 03 in server room Annex B reporting VAV actuator stuck at 15% open position. Room ambient temperature climbed to 29°C.',
    created_at: new Date(Date.now() - 3600000 * 20.8).toISOString()
  },
  {
    id: 'note-2024-2',
    ticket_number: 'CYB-2024',
    ticket_id: 'o1000024-0000-0000-0000-000000000024',
    author_email: 'triage.maya@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Manually overrode Siemens BACnet chilled water valve to 100% open. Ambient temperature returned to nominal 19.5°C.',
    created_at: new Date(Date.now() - 3600000 * 4.2).toISOString()
  },

  // CYB-2025 (Operations)
  {
    id: 'note-2025-1',
    ticket_number: 'CYB-2025',
    ticket_id: 'o1000025-0000-0000-0000-000000000025',
    author_email: 'arthur.dent@cyberdesk.internal',
    author_role: 'team_lead',
    is_internal: false,
    content: 'SAP EDI 850 inbound purchase order processor stalled on corrupted line delimiter from European shipping partner.',
    created_at: new Date(Date.now() - 3600000 * 34.5).toISOString()
  },
  {
    id: 'note-2025-2',
    ticket_number: 'CYB-2025',
    ticket_id: 'o1000025-0000-0000-0000-000000000025',
    author_email: 'triage.chloe@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Repaired ANSI X12 segment terminator parser rule in EDI translation engine. 320 queued orders reprocessed with zero drops.',
    created_at: new Date(Date.now() - 3600000 * 8.0).toISOString()
  }
];

const SEEDED_AUDIT_LOGS = [
  {
    id: 'aud-2001',
    audit_id: 'AUD-2001',
    action: 'TICKET_CREATED',
    resource_type: 'ticket',
    resource_id: 'CYB-2001',
    target: 'CYB-2001',
    actor_email: 'finance.user@cyberdesk.internal',
    actor_role: 'employee',
    ip_address: '10.20.10.45',
    user_agent: 'CyberDesk-Client/3.0 (Windows NT 10.0; Win64; x64)',
    details: { department: 'Finance', priority: 'critical', asset: 'SWIFT-GW-01', vlan: 'VLAN 20 (FIN-SEC)' },
    created_at: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'aud-2002',
    audit_id: 'AUD-2002',
    action: 'STATUS_CHANGED',
    resource_type: 'ticket',
    resource_id: 'CYB-2002',
    target: 'CYB-2002',
    actor_email: 'alex.agent@cyberdesk.internal',
    actor_role: 'it_support',
    ip_address: '10.100.1.254',
    user_agent: 'CyberDesk-Client/3.0 (Macintosh; Intel Mac OS X 10_15_7)',
    details: { old_status: 'open', new_status: 'in_progress', department: 'Finance' },
    created_at: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: 'aud-2006',
    audit_id: 'AUD-2006',
    action: 'TICKET_CREATED',
    resource_type: 'ticket',
    resource_id: 'CYB-2006',
    target: 'CYB-2006',
    actor_email: 'cyber.user@cyberdesk.internal',
    actor_role: 'employee',
    ip_address: '10.50.100.12',
    user_agent: 'CyberDesk-Client/3.0 (Linux x86_64)',
    details: { department: 'Cyber Security', priority: 'critical', asset: 'DC-ROOT-PRIMARY', vlan: 'VLAN 50 (SOC-ISOLATED)' },
    created_at: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: 'aud-2011',
    audit_id: 'AUD-2011',
    action: 'TICKET_CREATED',
    resource_type: 'ticket',
    resource_id: 'CYB-2011',
    target: 'CYB-2011',
    actor_email: 'infra.user@cyberdesk.internal',
    actor_role: 'employee',
    ip_address: '10.100.1.254',
    user_agent: 'CyberDesk-Client/3.0 (Windows NT 10.0; Win64; x64)',
    details: { department: 'IT Infrastructure', priority: 'critical', asset: 'SW-CORE-01', vlan: 'VLAN 100 (CORE-MGMT)' },
    created_at: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 'aud-2016',
    audit_id: 'AUD-2016',
    action: 'TICKET_CREATED',
    resource_type: 'ticket',
    resource_id: 'CYB-2016',
    target: 'CYB-2016',
    actor_email: 'dev.user@cyberdesk.internal',
    actor_role: 'employee',
    ip_address: '192.168.50.88',
    user_agent: 'CyberDesk-Client/3.0 (Darwin x86_64)',
    details: { department: 'Software Development', priority: 'critical', asset: 'K8S-INGRESS-01', vlan: 'VLAN 150 (DEV-SANDBOX)' },
    created_at: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: 'aud-2021',
    audit_id: 'AUD-2021',
    action: 'TICKET_CREATED',
    resource_type: 'ticket',
    resource_id: 'CYB-2021',
    target: 'CYB-2021',
    actor_email: 'ops.user@cyberdesk.internal',
    actor_role: 'employee',
    ip_address: '172.16.20.15',
    user_agent: 'CyberDesk-Client/3.0 (Windows NT 10.0; Win64; x64)',
    details: { department: 'Operations', priority: 'critical', asset: 'IOT-FREEZER-4A', vlan: 'VLAN 200 (OT-FACILITIES)' },
    created_at: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: 'aud-2099',
    audit_id: 'AUD-2099',
    action: 'NOTE_ADDED',
    resource_type: 'note',
    resource_id: 'CYB-2006',
    target: 'CYB-2006',
    actor_email: 'marcus.secadmin@cyberdesk.internal',
    actor_role: 'sec_admin',
    ip_address: '10.50.100.1',
    user_agent: 'CyberDesk-Client/3.0 (Security Console)',
    details: { note_id: 'note-2006-3', is_internal: true },
    created_at: new Date(Date.now() - 3600000 * 1).toISOString()
  }
];

const DEPARTMENT_NETWORK_MAP = {
  'Finance': {
    subnet: '10.20.10.0/24',
    vlan: 'VLAN 20 (FIN-SEC)',
    ip_prefix: '10.20.10.'
  },
  'Cyber Security': {
    subnet: '10.50.100.0/24',
    vlan: 'VLAN 50 (SOC-ISOLATED)',
    ip_prefix: '10.50.100.'
  },
  'IT Infrastructure': {
    subnet: '10.100.1.0/24',
    vlan: 'VLAN 100 (CORE-MGMT)',
    ip_prefix: '10.100.1.'
  },
  'Software Development': {
    subnet: '192.168.50.0/24',
    vlan: 'VLAN 150 (DEV-SANDBOX)',
    ip_prefix: '192.168.50.'
  },
  'Operations': {
    subnet: '172.16.20.0/24',
    vlan: 'VLAN 200 (OT-FACILITIES)',
    ip_prefix: '172.16.20.'
  }
};

function getDepartmentNetwork(department, ticketKey = '0') {
  const normDept = Object.keys(DEPARTMENT_NETWORK_MAP).find(
    d => d.toLowerCase() === (department || '').toLowerCase()
  ) || 'Operations';
  const conf = DEPARTMENT_NETWORK_MAP[normDept];
  const numMatches = String(ticketKey || '').match(/\d+/g);
  const offset = numMatches ? (parseInt(numMatches.join(''), 10) % 240) + 10 : 25;
  return {
    ip_address: `${conf.ip_prefix}${offset}`,
    subnet: conf.subnet,
    vlan: conf.vlan
  };
}

module.exports = {
  DEPARTMENT_NETWORK_MAP,
  getDepartmentNetwork,
  SEEDED_TICKETS,
  SEEDED_NOTES,
  SEEDED_AUDIT_LOGS
};
