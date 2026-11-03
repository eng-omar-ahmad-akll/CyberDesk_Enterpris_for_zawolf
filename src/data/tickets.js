// =============================================================================
// CyberDesk Enterprise - High-Fidelity Domain-Specific Ticket Seed Dataset
// 25 Creative Domain-Specific Incidents Across 5 Enterprise Sectors
// =============================================================================

const SEEDED_TICKETS = [
  // ---------------------------------------------------------------------------
  // SECTOR 1: FINANCE (5 Dedicated Incidents)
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
    department: 'Finance',
    created_by: 'elena.rostova@cyberdesk.internal',
    submitted_by: 'elena.rostova@cyberdesk.internal',
    assigned_to: 'triage.chloe@cyberdesk.internal',
    attachments: [],
    created_at: new Date(Date.now() - 3600000 * 30).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 12).toISOString()
  },

  // ---------------------------------------------------------------------------
  // SECTOR 2: CYBER SECURITY / SOC (5 Dedicated Incidents)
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
    department: 'Cyber Security',
    created_by: 'sarah.connor@cyberdesk.internal',
    submitted_by: 'sarah.connor@cyberdesk.internal',
    assigned_to: 'secadmin.cipher@cyberdesk.internal',
    attachments: [],
    created_at: new Date(Date.now() - 3600000 * 32).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 32).toISOString()
  },

  // ---------------------------------------------------------------------------
  // SECTOR 3: IT INFRASTRUCTURE (5 Dedicated Incidents)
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
    department: 'IT Infrastructure',
    created_by: 'victor.stone@cyberdesk.internal',
    submitted_by: 'victor.stone@cyberdesk.internal',
    assigned_to: 'alex.agent@cyberdesk.internal',
    attachments: [],
    created_at: new Date(Date.now() - 3600000 * 26).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 26).toISOString()
  },

  // ---------------------------------------------------------------------------
  // SECTOR 4: SOFTWARE DEVELOPMENT (5 Dedicated Incidents)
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
  // SECTOR 5: OPERATIONS & FACILITIES (5 Dedicated Incidents)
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
    department: 'Operations',
    created_by: 'arthur.dent@cyberdesk.internal',
    submitted_by: 'arthur.dent@cyberdesk.internal',
    assigned_to: 'triage.chloe@cyberdesk.internal',
    attachments: [],
    created_at: new Date(Date.now() - 3600000 * 35).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 8).toISOString()
  }
];

const SEEDED_NOTES = [
  {
    id: 'note-2001-a',
    ticket_id: 'f1000001-0000-0000-0000-000000000001',
    author_email: 'marcus.secadmin@cyberdesk.internal',
    author: 'marcus.secadmin@cyberdesk.internal',
    author_role: 'sec_admin',
    is_internal: true,
    content: 'SOC Analysis: Cross-checked beneficiary account against OFAC SDN database. Routing anomaly caused by incorrect IBAN checksum validation at intermediate proxy. Flagged for compliance officer manual sign-off.',
    created_at: new Date(Date.now() - 3600000 * 1.5).toISOString()
  },
  {
    id: 'note-2002-a',
    ticket_id: 'f1000002-0000-0000-0000-000000000002',
    author_email: 'elena.rostova@cyberdesk.internal',
    author: 'elena.rostova@cyberdesk.internal',
    author_role: 'team_lead',
    is_internal: false,
    content: 'Supervisor Authorization: Alice Morgan is approved to execute transaction rollback on batch 448 under Emergency IT protocol.',
    created_at: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 'note-2006-a',
    ticket_id: 'c1000006-0000-0000-0000-000000000006',
    author_email: 'marcus.secadmin@cyberdesk.internal',
    author: 'marcus.secadmin@cyberdesk.internal',
    author_role: 'sec_admin',
    is_internal: true,
    content: 'CRITICAL THREAT TELEMETRY: KRBTGT password reset sequence initiated on root DC. Workstation WS-SEC-019 port isolated on switch stack. Forensic memory acquisition in progress.',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'note-2011-a',
    ticket_id: 'i1000011-0000-0000-0000-000000000011',
    author_email: 'alex.agent@cyberdesk.internal',
    author: 'alex.agent@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Contacted Tier 1 ISP NOC. Upstream fiber cut confirmed near Frankfurt exchange. Traffic successfully rerouted through secondary Telia transit.',
    created_at: new Date(Date.now() - 3600000 * 2.5).toISOString()
  },
  {
    id: 'note-2016-a',
    ticket_id: 'd1000016-0000-0000-0000-000000000016',
    author_email: 'triage.sam@cyberdesk.internal',
    author: 'triage.sam@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: true,
    content: 'Heap profile shows 2.4GB allocated to buffered websocket frames. Canary traffic rolled back to v2.13. Cluster memory pressure normalized.',
    created_at: new Date(Date.now() - 3600000 * 1.5).toISOString()
  },
  {
    id: 'note-2021-a',
    ticket_id: 'o1000021-0000-0000-0000-000000000021',
    author_email: 'triage.chloe@cyberdesk.internal',
    author: 'triage.chloe@cyberdesk.internal',
    author_role: 'it_support',
    is_internal: false,
    content: 'Local facility engineer dispatched with calibrated handheld thermocouple probe. Current freezer temperature verified at -81.2°C (within safe storage parameters). Gateway reboot in progress.',
    created_at: new Date(Date.now() - 3600000 * 1.8).toISOString()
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
    ip_address: '10.240.5.12',
    user_agent: 'CyberDesk-Client/3.0 (Windows NT 10.0; Win64; x64)',
    details: { department: 'Finance', priority: 'critical', asset: 'SWIFT-GW-01', incident_type: 'SWIFT Anomaly' },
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
    ip_address: '10.240.1.88',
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
    ip_address: '10.240.2.14',
    user_agent: 'CyberDesk-Client/3.0 (Linux x86_64)',
    details: { department: 'Cyber Security', priority: 'critical', asset: 'DC-ROOT-PRIMARY', threat: 'Golden Ticket' },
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
    ip_address: '10.240.3.22',
    user_agent: 'CyberDesk-Client/3.0 (Windows NT 10.0; Win64; x64)',
    details: { department: 'IT Infrastructure', priority: 'critical', asset: 'SW-CORE-01', incident_type: 'BGP Flap' },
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
    ip_address: '10.240.4.18',
    user_agent: 'CyberDesk-Client/3.0 (Darwin x86_64)',
    details: { department: 'Software Development', priority: 'critical', asset: 'K8S-INGRESS-01', incident_type: 'Canary OOM' },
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
    ip_address: '10.240.6.30',
    user_agent: 'CyberDesk-Client/3.0 (Windows NT 10.0; Win64; x64)',
    details: { department: 'Operations', priority: 'critical', asset: 'IOT-FREEZER-4A', incident_type: 'Cold Chain Failure' },
    created_at: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: 'aud-2099',
    audit_id: 'AUD-2099',
    action: 'NOTE_ADDED',
    resource_type: 'ticket',
    resource_id: 'CYB-2006',
    target: 'CYB-2006',
    actor_email: 'marcus.secadmin@cyberdesk.internal',
    actor_role: 'sec_admin',
    ip_address: '10.240.2.1',
    user_agent: 'CyberDesk-Client/3.0 (Security Console)',
    details: { note_id: 'note-2006-a', is_internal: true },
    created_at: new Date(Date.now() - 3600000 * 2).toISOString()
  }
];

module.exports = {
  SEEDED_TICKETS,
  SEEDED_NOTES,
  SEEDED_AUDIT_LOGS
};
