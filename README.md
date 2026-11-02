<<<<<<< HEAD
# CyberDesk Enterprise 🛡️
> Enterprise IT Helpdesk & Security Operations Ticketing Gateway with Supabase (PostgreSQL) and OWASP Top 10 Hardened Architecture.

![Version](https://img.shields.io/badge/version-2.4.0-blue)
![Security](https://img.shields.io/badge/OWASP-Top%2010%20Hardened-emerald)
![Database](https://img.shields.io/badge/Database-Supabase%20PostgreSQL-3ECF8E)
![Node](https://img.shields.io/badge/Node.js-18%2B-green)

---

## Architecture Overview

CyberDesk Enterprise is built with defense-in-depth principles:
- **Database Layer**: PostgreSQL via Supabase with Row Level Security (RLS) policies, immutable SIEM audit logs via database triggers, and strict regex constraints on corporate asset identifiers.
- **Backend Layer**: Node.js & Express API with Helmet (hardened Content Security Policy), IP-based rate limiting, MongoDB/NoSQL operator sanitization, recursive XSS payload sanitization, strict parameter validators, and role-based access control (RBAC).
- **Frontend Layer**: Modern dark cyber interface built with Tailwind CSS, Lucide icons, role switcher (Employee, IT Agent, SecAdmin), multi-file attachment validator, real-time asset tag syntax feedback, ticket triage workflows, and an interactive SIEM telemetry dashboard with CSV/JSON export.

---

## File Structure

```text
for_zawolf_AI/
├── .env.example              # Template environment variables
├── .env                      # Active runtime environment file
├── .gitignore                # Git ignore configuration
├── package.json              # Project dependencies and startup scripts
├── README.md                 # System documentation & deployment guide
├── schema.sql                # Supabase / PostgreSQL schema, RLS policies & triggers
├── server.js                 # Express server with OWASP Top 10 defenses
├── src/
│   ├── config/
│   │   └── supabase.js       # Unified Supabase repository & mock fallback
│   ├── middleware/
│   │   ├── auth.js           # Identity extraction & RBAC authorization guard
│   │   └── security.js       # Helmet CSP, Rate limiters, XSS & regex validators
│   ├── routes/
│   │   ├── tickets.js        # Tickets & notes REST API endpoints
│   │   └── audit.js          # SecAdmin SIEM logs & CSV/JSON export API
│   └── services/
│       └── mockStore.js      # Zero-dependency in-memory mock store for local dev
└── public/
    ├── index.html            # Single-page interface with responsive RBAC views
    ├── css/
    │   └── custom.css        # Cyber aesthetic styling, glows, animations
    └── js/
        ├── app.js            # Frontend orchestrator, state management & API client
        └── security.js       # Heuristic XSS engine (sanitizeHTML) & file validator
```

---

## 1. Quick Start

### Step 1: Install Dependencies
Run in your terminal:
```bash
npm install
```

### Step 2: Run the Server
```bash
npm start
```
The server will boot on `http://localhost:3000`:
- **Out-of-the-Box Local Mode**: Runs immediately using the built-in in-memory repository with pre-seeded tickets, notes, and audit logs.
- **Live Supabase Mode**: Connect your live PostgreSQL database by providing your credentials in `.env`.

---

## 2. Supabase / PostgreSQL Setup

To connect a live Supabase PostgreSQL database:

1. Open your [Supabase Dashboard](https://supabase.com/dashboard) and create or select a project.
2. Go to the **SQL Editor** in your Supabase project.
3. Open `schema.sql` from this workspace, copy the entire SQL script, paste it into the Supabase SQL editor, and click **Run**.
4. In Supabase, navigate to **Project Settings** -> **API**:
   - Copy the **Project URL**.
   - Copy the **service_role secret key** (or `anon` public key).
5. Open `.env` in this workspace and configure the variables:
   ```env
   PORT=3000
   NODE_ENV=production
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=eyJh...your-service-role-key...
   ```
6. Restart the server (`npm start`). The gateway will log:
   `[DATABASE] Supabase PostgreSQL client initialized successfully.`

---

## 3. Database Schema & RLS Security

### A. Tables Created
1. `tickets`:
   - `id`: UUID (Primary Key)
   - `ticket_number`: Formatted serial identifier (`CYB-1001`, `CYB-1002`, etc.)
   - `title`: `VARCHAR(150)`
   - `description`: `TEXT`
   - `category`: Check constraint (`Hardware`, `Software`, `Network`, `Access Provisioning`, `Security Incident`)
   - `priority`: Check constraint (`low`, `medium`, `high`, `critical`)
   - `status`: Check constraint (`open`, `in_progress`, `waiting`, `resolved`, `closed`)
   - `asset_tag`: Regex check constraint (`CHECK (asset_tag ~ '^[a-zA-Z0-9\-_]{2,30}$')`)
   - `created_by`, `assigned_to`, `attachments` (JSONB)
   - `created_at`, `updated_at` (automatic trigger)
2. `ticket_notes`:
   - `ticket_id`: Foreign key to `tickets(id)` with cascading deletion
   - `author_email`, `author_role`
   - `is_internal`: Boolean indicating confidential IT staff notes
   - `content`: Text
3. `audit_logs`:
   - Immutable security audit records (`action`, `resource_type`, `resource_id`, `actor_email`, `actor_role`, `ip_address`, `details`)
   - **Immutability Trigger**: `trigger_prevent_audit_log_update` raises an exception on any attempt to `UPDATE` or `DELETE` audit logs.

### B. Row Level Security (RLS) Policies
- **Employees**:
  - `employee_select_own_tickets`: Can only query tickets where `created_by = current_user_email()`.
  - `employee_select_public_notes`: Can only read notes where `is_internal = false` on tickets they own.
  - Denied access to SIEM audit logs.
- **IT Agents**:
  - Can view all tickets across the enterprise.
  - Can update ticket status (`open` -> `in_progress` -> `resolved`).
  - Can create and view internal work notes.
- **SecAdmins**:
  - Full read/write access to tickets and triage notes.
  - Exclusive access to `audit_logs`.
  - SIEM logs cannot be deleted or modified by any user.

---

## 4. OWASP Top 10 Defenses Implemented

| Vulnerability | Mitigation in CyberDesk Enterprise |
|---|---|
| **A01: Broken Access Control** | Enforced via PostgreSQL Row Level Security (RLS), `requireRole` middleware, and role-scoped endpoints. Unauthorized attempts trigger SIEM security alerts. |
| **A02: Cryptographic Failures** | Strict HSTS headers (`maxAge: 31536000`), secure cookies/tokens, TLS recommendation. |
| **A03: Injection (SQL / NoSQL / Regex)** | Parameterized PostgreSQL queries, `express-mongo-sanitize` middleware to neutralize operator injections, strict regex bounds checking. |
| **A04: Insecure Design** | Immutable audit logging, defense-in-depth sanitization on both client (`sanitizeHTML`) and server. |
| **A05: Security Misconfiguration** | Helmet security headers (CSP, X-Frame-Options: DENY, X-Content-Type-Options: nosniff, X-XSS-Protection), `x-powered-by` header removed. |
| **A06: Vulnerable Components** | Minimal vetted dependencies pinned to secure minor releases. |
| **A07: Identification & Auth Failures** | Clear role-separation model, email normalization, audit tracking of actor identities. |
| **A08: Software & Data Integrity** | Multi-file attachment validator enforcing extension allowlist (`.pdf`, `.png`, `.jpg`, `.txt`, `.log`), MIME checking, and 5MB payload caps. |
| **A09: Logging & Monitoring Failures** | SIEM audit trail recording `TICKET_CREATED`, `STATUS_CHANGED`, `NOTE_ADDED`, and `UNAUTHORIZED_ACCESS_ATTEMPT`. Ready for CSV/JSON export. |
| **A10: Server-Side Request Forgery** | No outbound unvalidated HTTP fetching; all attachments stored via metadata/client upload. |

---

## 5. REST API Documentation

### `GET /api/tickets`
- **Description**: Returns tickets filtered by active user's RLS role.
- **Query Params**: `status`, `priority`, `category`, `search`.
- **Headers**: `x-user-role`, `x-user-email`.

### `POST /api/tickets`
- **Description**: Creates a new ticket. Enforces asset tag regex `^[a-zA-Z0-9\-_]{2,30}$`.
- **Rate Limit**: 30 requests per 15 minutes per IP.
- **Payload**:
  ```json
  {
    "title": "VPN Gateway MFA Timeout for Engineering Group",
    "description": "Radius server intermittent timeouts during Okta push verifications.",
    "category": "Network",
    "priority": "medium",
    "asset_tag": "VPN-GW-EAST",
    "attachments": [
      { "name": "radius_log.txt", "size": 1204, "type": "text/plain" }
    ]
  }
  ```

### `PATCH /api/tickets/:id/status`
- **Description**: Transitions ticket state (`open`, `in_progress`, `waiting`, `resolved`, `closed`).
- **Authorization**: Restricted to `it_agent` and `sec_admin`.
- **Payload**:
  ```json
  { "status": "resolved" }
  ```

### `POST /api/tickets/:id/notes`
- **Description**: Appends a public note or internal IT work note.
- **Payload**:
  ```json
  {
    "content": "Rebooted gateway cluster and flushed cached sessions.",
    "is_internal": true
  }
  ```

### `GET /api/audit-logs`
- **Description**: Queries immutable SIEM audit logs.
- **Authorization**: Strictly restricted to `sec_admin`.
- **Query Params**: `action`, `search`, `limit`, `format` (`json` or `csv`).

### `GET /api/health`
- **Description**: Health check probe returning database driver status, RLS state, and OWASP defenses.

---

## 6. Frontend Features

- **RBAC Role Switcher**: Top-bar switcher instantly transitions between:
  - 👤 **Employee** (`jane.employee@cyberdesk.internal`): Create tickets, view own submissions, attach logs.
  - 🛠️ **IT Agent** (`alex.agent@cyberdesk.internal`): Triage queue, status modifications, post internal work notes, use quick response macros.
  - 🛡️ **SecAdmin** (`marcus.secadmin@cyberdesk.internal`): Real-time telemetry cards, immutable SIEM audit log inspection, one-click CSV and JSON exports.
- **Real-Time Asset Tag Validation**: Validates `^[a-zA-Z0-9\-_]{2,30}$` as you type with visual status indicators.
- **Multi-File Attachment Engine**: Validates file count (max 3), file size (max 5MB), and file extensions before staging.
- **Interactive XSS Defense Lab**: Click the "XSS Defense Lab" button in the top navigation to test arbitrary script injection payloads against the heuristic engine.

=======
# CyberDesk_Enterpris_for_zawolf
>>>>>>> b41948de6390b603d249ebc02b576cf0b5104922
