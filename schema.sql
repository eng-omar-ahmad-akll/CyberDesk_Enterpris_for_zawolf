-- =============================================================================
-- CyberDesk Enterprise - IT Helpdesk & Security Operations Center
-- Supabase / PostgreSQL Schema Definition & Multi-Department RLS Architecture
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Clean existing structures for fresh migrations
DROP TABLE IF EXISTS ticket_notes CASCADE;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS tickets CASCADE;

-- -----------------------------------------------------------------------------
-- 1. TICKETS TABLE (Multi-Department Enterprise Structure)
-- -----------------------------------------------------------------------------
CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_number TEXT UNIQUE NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (
        category IN ('Hardware', 'Software', 'Network', 'Access Provisioning', 'Security Incident')
    ),
    priority VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (
        priority IN ('low', 'medium', 'high', 'critical')
    ),
    status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (
        status IN ('open', 'in_progress', 'waiting', 'resolved', 'closed')
    ),
    -- Strict Asset Tag regex requirement: 2 to 30 characters, alphanumeric with dashes/underscores only
    asset_tag VARCHAR(30) NOT NULL CHECK (
        asset_tag ~ '^[a-zA-Z0-9\-_]{2,30}$'
    ),
    department VARCHAR(50) NOT NULL CHECK (
        department IN ('IT Infrastructure', 'Cyber Security', 'Software Development', 'Operations', 'Finance')
    ),
    created_by VARCHAR(120) NOT NULL,
    assigned_to VARCHAR(120) DEFAULT 'Unassigned',
    attachments JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Performance and departmental indexing
CREATE INDEX idx_tickets_department ON tickets(department);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_priority ON tickets(priority);
CREATE INDEX idx_tickets_created_by ON tickets(created_by);
CREATE INDEX idx_tickets_asset_tag ON tickets(asset_tag);
CREATE INDEX idx_tickets_created_at ON tickets(created_at DESC);

-- Automatic updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_tickets_timestamp
    BEFORE UPDATE ON tickets
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- -----------------------------------------------------------------------------
-- 2. TICKET NOTES TABLE (Internal Technical, Supervisory & Public Customer Notes)
-- -----------------------------------------------------------------------------
CREATE TABLE ticket_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    author_email VARCHAR(120) NOT NULL,
    author_role VARCHAR(50) NOT NULL CHECK (
        author_role IN ('employee', 'team_lead', 'it_support', 'sec_admin')
    ),
    is_internal BOOLEAN NOT NULL DEFAULT false,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX idx_ticket_notes_ticket_id ON ticket_notes(ticket_id);
CREATE INDEX idx_ticket_notes_created_at ON ticket_notes(created_at ASC);

-- -----------------------------------------------------------------------------
-- 3. AUDIT LOGS TABLE (Immutable SIEM Telemetry Trail)
-- -----------------------------------------------------------------------------
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id VARCHAR(100),
    actor_email VARCHAR(120) NOT NULL,
    actor_role VARCHAR(50) NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX idx_audit_logs_actor_role ON audit_logs(actor_role);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- Immutability enforcement trigger (SIEM Compliance)
CREATE OR REPLACE FUNCTION prevent_audit_log_modification()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Audit logs are immutable. Modifying or deleting security telemetry is strictly prohibited.';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_prevent_audit_log_update
    BEFORE UPDATE OR DELETE ON audit_logs
    FOR EACH ROW
    EXECUTE FUNCTION prevent_audit_log_modification();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION current_user_role()
RETURNS text AS $$
BEGIN
    RETURN COALESCE(
        current_setting('request.jwt.claims', true)::jsonb->>'role',
        current_setting('request.headers', true)::jsonb->>'x-user-role',
        'employee'
    );
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION current_user_email()
RETURNS text AS $$
BEGIN
    RETURN COALESCE(
        current_setting('request.jwt.claims', true)::jsonb->>'email',
        current_setting('request.headers', true)::jsonb->>'x-user-email',
        'anonymous@cyberdesk.internal'
    );
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION current_user_department()
RETURNS text AS $$
BEGIN
    RETURN COALESCE(
        current_setting('request.jwt.claims', true)::jsonb->>'department',
        current_setting('request.headers', true)::jsonb->>'x-user-department',
        'Finance'
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- Service role bypass for backend Node.js API
CREATE POLICY service_role_all_tickets ON tickets FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY service_role_all_notes ON ticket_notes FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY service_role_all_audit ON audit_logs FOR ALL USING (auth.role() = 'service_role');

-- Tier 1: Employee Select (Own created tickets only)
CREATE POLICY employee_select_tickets ON tickets
    FOR SELECT
    USING (
        current_user_role() = 'employee' AND created_by = current_user_email()
    );

-- Tier 2: Team Lead Select (All tickets in their managed department)
CREATE POLICY team_lead_select_tickets ON tickets
    FOR SELECT
    USING (
        current_user_role() = 'team_lead' AND department = current_user_department()
    );

-- Tier 3 & 4: IT Support and SecAdmin Select (Global cross-departmental access)
CREATE POLICY staff_select_tickets ON tickets
    FOR SELECT
    USING (
        current_user_role() IN ('it_support', 'sec_admin')
    );

-- Insert Policy
CREATE POLICY users_insert_tickets ON tickets
    FOR INSERT
    WITH CHECK (
        created_by = current_user_email()
        OR current_user_role() IN ('it_support', 'sec_admin')
    );

-- Status Update Policy: Team Lead within department, Support & SecAdmin globally
CREATE POLICY authorized_update_tickets ON tickets
    FOR UPDATE
    USING (
        (current_user_role() = 'team_lead' AND department = current_user_department())
        OR current_user_role() IN ('it_support', 'sec_admin')
    );

-- Notes RLS
CREATE POLICY staff_select_notes ON ticket_notes
    FOR SELECT
    USING (
        current_user_role() IN ('it_support', 'sec_admin')
    );

CREATE POLICY supervisor_select_notes ON ticket_notes
    FOR SELECT
    USING (
        current_user_role() = 'team_lead'
        AND EXISTS (
            SELECT 1 FROM tickets WHERE tickets.id = ticket_notes.ticket_id
            AND tickets.department = current_user_department()
        )
    );

CREATE POLICY employee_select_notes ON ticket_notes
    FOR SELECT
    USING (
        current_user_role() = 'employee'
        AND is_internal = false
        AND EXISTS (
            SELECT 1 FROM tickets WHERE tickets.id = ticket_notes.ticket_id
            AND tickets.created_by = current_user_email()
        )
    );

-- SIEM Audit Trail: SecAdmin Exclusive
CREATE POLICY secadmin_select_audit_logs ON audit_logs
    FOR SELECT
    USING (
        current_user_role() = 'sec_admin'
    );

CREATE POLICY system_insert_audit_logs ON audit_logs
    FOR INSERT
    WITH CHECK (true);

-- -----------------------------------------------------------------------------
-- SEED INITIAL TELEMETRY & REFERENCE TICKETS
-- -----------------------------------------------------------------------------
INSERT INTO tickets (ticket_number, title, description, category, priority, status, asset_tag, department, created_by, assigned_to)
VALUES
('CYB-1001', 'Core Switch SNMP Buffer Overflow Vulnerability Advisory', 'Multiple CVE alerts triggered regarding SNMP buffer overflow vulnerability on central switch stack. Patch needed urgently.', 'Security Incident', 'critical', 'open', 'SW-CORE-01', 'IT Infrastructure', 'victor.stone@cyberdesk.internal', 'alex.agent@cyberdesk.internal'),
('CYB-1002', 'SAP S/4HANA Ledger Lock Failure During Month-End', 'Finance billing batch processing locked after UEFI update. Requires BitLocker recovery key rotation and database lock clearing.', 'Software', 'high', 'in_progress', 'WS-FIN-044', 'Finance', 'f.emp1@cyberdesk.internal', 'alex.agent@cyberdesk.internal'),
('CYB-1003', 'Ransomware Canary Triggered on File Storage Share', 'SIEM detected rapid file extension modification pattern in file server share. Automated quarantine active.', 'Security Incident', 'critical', 'waiting', 'NAS-SEC-01', 'Cyber Security', 'sec.emp1@cyberdesk.internal', 'marcus.secadmin@cyberdesk.internal'),
('CYB-1004', 'Kubernetes Pod CrashLoopBackOff in Production Payment Gateway', 'Microservice pod container exiting with OOM code 137. Memory limit adjustment and thread dump inspection required.', 'Software', 'high', 'open', 'K8S-CLUSTER-02', 'Software Development', 'dev.emp1@cyberdesk.internal', 'triage.sam@cyberdesk.internal'),
('CYB-1005', 'Warehouse RFID Conveyor Gateway Firmware Desync', 'Assembly line scanner gateway unresponsive to MQTT telemetry broker. Dispatched local facility technician.', 'Hardware', 'medium', 'resolved', 'OPS-RFID-GW1', 'Operations', 'ops.emp1@cyberdesk.internal', 'triage.chloe@cyberdesk.internal');

INSERT INTO ticket_notes (ticket_id, author_email, author_role, is_internal, content)
SELECT id, 'marcus.secadmin@cyberdesk.internal', 'sec_admin', true, 'VLAN 40 isolated. Verified zero external egress connections from switch management interface.'
FROM tickets WHERE ticket_number = 'CYB-1001';

INSERT INTO ticket_notes (ticket_id, author_email, author_role, is_internal, content)
SELECT id, 'elena.rostova@cyberdesk.internal', 'team_lead', false, 'Supervisor Approval Granted: Verified Alice Morgan is authorized to execute recovery key rotation.'
FROM tickets WHERE ticket_number = 'CYB-1002';

INSERT INTO audit_logs (action, resource_type, resource_id, actor_email, actor_role, ip_address, details)
VALUES
('TICKET_CREATED', 'ticket', 'CYB-1001', 'victor.stone@cyberdesk.internal', 'team_lead', '10.240.1.15', '{"department": "IT Infrastructure", "priority": "critical", "asset": "SW-CORE-01"}'::jsonb),
('STATUS_CHANGED', 'ticket', 'CYB-1002', 'alex.agent@cyberdesk.internal', 'it_support', '10.240.1.88', '{"old_status": "open", "new_status": "in_progress", "department": "Finance"}'::jsonb);
