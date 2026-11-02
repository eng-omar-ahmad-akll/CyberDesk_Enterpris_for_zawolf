-- =============================================================================
-- CyberDesk Enterprise - IT Helpdesk & Security Operations Center
-- Supabase / PostgreSQL Schema Definition & Row Level Security (RLS)
-- =============================================================================

-- Enable required cryptographic extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Clean existing structures (for fresh migrations if re-executed)
DROP TABLE IF EXISTS ticket_notes CASCADE;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS tickets CASCADE;

-- -----------------------------------------------------------------------------
-- 1. TICKETS TABLE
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
    created_by VARCHAR(120) NOT NULL,
    assigned_to VARCHAR(120),
    attachments JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Indexing for performance and fast lookups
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
-- 2. TICKET NOTES TABLE (Public & Internal Staff Work Notes)
-- -----------------------------------------------------------------------------
CREATE TABLE ticket_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    author_email VARCHAR(120) NOT NULL,
    author_role VARCHAR(50) NOT NULL CHECK (
        author_role IN ('employee', 'it_agent', 'sec_admin')
    ),
    is_internal BOOLEAN NOT NULL DEFAULT false,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX idx_ticket_notes_ticket_id ON ticket_notes(ticket_id);
CREATE INDEX idx_ticket_notes_created_at ON ticket_notes(created_at ASC);

-- -----------------------------------------------------------------------------
-- 3. AUDIT LOGS TABLE (Immutable SIEM Audit Trail)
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
CREATE INDEX idx_audit_logs_resource_id ON audit_logs(resource_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- SIEM Immutability Enforcement: Prevent UPDATE or DELETE on audit logs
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

-- -----------------------------------------------------------------------------
-- Helper functions to extract claims from JWT or request headers
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION current_user_role()
RETURNS text AS $$
BEGIN
    -- Checks Supabase JWT claim or falls back to custom header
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

-- -----------------------------------------------------------------------------
-- TICKETS RLS POLICIES
-- -----------------------------------------------------------------------------
-- Service role bypass for backend Node.js server
CREATE POLICY service_role_all_tickets ON tickets
    FOR ALL
    USING (auth.role() = 'service_role');

-- Employee Policy: View tickets they created
CREATE POLICY employee_select_own_tickets ON tickets
    FOR SELECT
    USING (
        current_user_role() = 'employee' 
        AND created_by = current_user_email()
    );

-- IT Agent & SecAdmin: Can view all tickets
CREATE POLICY staff_select_all_tickets ON tickets
    FOR SELECT
    USING (
        current_user_role() IN ('it_agent', 'sec_admin')
    );

-- Any authenticated user can insert tickets as themselves
CREATE POLICY users_insert_tickets ON tickets
    FOR INSERT
    WITH CHECK (
        created_by = current_user_email()
        OR current_user_role() IN ('it_agent', 'sec_admin')
    );

-- Only IT Agents and SecAdmins can update ticket status or details
CREATE POLICY staff_update_tickets ON tickets
    FOR UPDATE
    USING (
        current_user_role() IN ('it_agent', 'sec_admin')
    );

-- Tickets cannot be deleted by general staff (soft close only)
CREATE POLICY secadmin_delete_tickets ON tickets
    FOR DELETE
    USING (
        current_user_role() = 'sec_admin'
    );

-- -----------------------------------------------------------------------------
-- TICKET NOTES RLS POLICIES
-- -----------------------------------------------------------------------------
-- Service role bypass
CREATE POLICY service_role_all_notes ON ticket_notes
    FOR ALL
    USING (auth.role() = 'service_role');

-- Staff can view all notes (both internal and public)
CREATE POLICY staff_select_all_notes ON ticket_notes
    FOR SELECT
    USING (
        current_user_role() IN ('it_agent', 'sec_admin')
    );

-- Employees can ONLY view non-internal (public) notes on tickets they own
CREATE POLICY employee_select_public_notes ON ticket_notes
    FOR SELECT
    USING (
        current_user_role() = 'employee'
        AND is_internal = false
        AND EXISTS (
            SELECT 1 FROM tickets 
            WHERE tickets.id = ticket_notes.ticket_id 
            AND tickets.created_by = current_user_email()
        )
    );

-- Staff can insert internal or public notes
CREATE POLICY staff_insert_notes ON ticket_notes
    FOR INSERT
    WITH CHECK (
        current_user_role() IN ('it_agent', 'sec_admin')
    );

-- Employees can insert public notes only on their tickets
CREATE POLICY employee_insert_public_notes ON ticket_notes
    FOR INSERT
    WITH CHECK (
        current_user_role() = 'employee'
        AND is_internal = false
        AND EXISTS (
            SELECT 1 FROM tickets 
            WHERE tickets.id = ticket_notes.ticket_id 
            AND tickets.created_by = current_user_email()
        )
    );

-- -----------------------------------------------------------------------------
-- AUDIT LOGS RLS POLICIES
-- -----------------------------------------------------------------------------
-- Service role bypass
CREATE POLICY service_role_all_audit ON audit_logs
    FOR ALL
    USING (auth.role() = 'service_role');

-- Only SecAdmins can query the SIEM audit log
CREATE POLICY secadmin_select_audit_logs ON audit_logs
    FOR SELECT
    USING (
        current_user_role() = 'sec_admin'
    );

-- System services and staff can record audit events
CREATE POLICY all_actors_insert_audit_logs ON audit_logs
    FOR INSERT
    WITH CHECK (true);

-- No one can modify or delete audit logs
-- (Trigger also guarantees immutability at the table engine layer)

-- -----------------------------------------------------------------------------
-- SEED INITIAL TELEMETRY & REFERENCE TICKETS
-- -----------------------------------------------------------------------------
INSERT INTO tickets (ticket_number, title, description, category, priority, status, asset_tag, created_by, assigned_to)
VALUES
('CYB-1001', 'Critical Firmware Exploit Advisory on Core Switch', 'Multiple CVE alerts triggered regarding SNMP buffer overflow vulnerability on central switch stack. Patch needed urgently.', 'Security Incident', 'critical', 'open', 'SW-CORE-01', 'marcus.secadmin@cyberdesk.internal', 'alex.agent@cyberdesk.internal'),
('CYB-1002', 'Workstation BitLocker Recovery Required', 'User laptop locked after UEFI update. Requires BitLocker recovery key rotation and TPM attest check.', 'Hardware', 'high', 'in_progress', 'WS-FIN-044', 'jane.employee@cyberdesk.internal', 'alex.agent@cyberdesk.internal'),
('CYB-1003', 'VPN Gateway MFA Timeout for Engineering Group', 'Radius server intermittent timeouts during Okta push verifications on WireGuard gateway.', 'Network', 'medium', 'waiting', 'VPN-GW-EAST', 'alex.agent@cyberdesk.internal', 'alex.agent@cyberdesk.internal'),
('CYB-1004', 'Cloud Sandbox IAM Role Least Privilege Audit', 'Temporary administrator role assigned to staging microservice expired. Downgrade to read-only replica access.', 'Access Provisioning', 'low', 'resolved', 'AWS-IAM-SEC', 'marcus.secadmin@cyberdesk.internal', 'marcus.secadmin@cyberdesk.internal');

-- Seed sample notes
INSERT INTO ticket_notes (ticket_id, author_email, author_role, is_internal, content)
SELECT id, 'marcus.secadmin@cyberdesk.internal', 'sec_admin', true, 'Isolated VLAN 40 to contain broadcast discovery packets while testing OEM firmware patch.'
FROM tickets WHERE ticket_number = 'CYB-1001';

INSERT INTO ticket_notes (ticket_id, author_email, author_role, is_internal, content)
SELECT id, 'alex.agent@cyberdesk.internal', 'it_agent', false, 'Verifying user identity via corporate directory video confirmation before releasing TPM unlock key.'
FROM tickets WHERE ticket_number = 'CYB-1002';

-- Seed initial audit log records
INSERT INTO audit_logs (action, resource_type, resource_id, actor_email, actor_role, ip_address, details)
VALUES
('TICKET_CREATED', 'ticket', 'CYB-1001', 'marcus.secadmin@cyberdesk.internal', 'sec_admin', '10.240.1.15', '{"priority": "critical", "category": "Security Incident", "asset": "SW-CORE-01"}'::jsonb),
('NOTE_ADDED', 'note', 'CYB-1001', 'marcus.secadmin@cyberdesk.internal', 'sec_admin', '10.240.1.15', '{"is_internal": true, "note_length": 86}'::jsonb),
('STATUS_CHANGED', 'ticket', 'CYB-1002', 'alex.agent@cyberdesk.internal', 'it_agent', '10.240.1.88', '{"old_status": "open", "new_status": "in_progress"}'::jsonb);

