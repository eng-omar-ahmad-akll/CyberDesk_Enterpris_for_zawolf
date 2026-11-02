// =============================================================================
// CyberDesk Enterprise - Enterprise Directory & Explicit User Model
// 5 Departments | Explicit Department Users | 5 Team Leads | 5 IT Support | 5 SecAdmins
// =============================================================================

const DEPARTMENTS = [
  { id: 'IT Infrastructure', name: 'IT Infrastructure', code: 'INFRA', icon: 'server' },
  { id: 'Cyber Security', name: 'Cyber Security', code: 'CYBER', icon: 'shield-alert' },
  { id: 'Software Development', name: 'Software Development', code: 'DEV', icon: 'code-2' },
  { id: 'Operations', name: 'Operations', code: 'OPS', icon: 'cpu' },
  { id: 'Finance', name: 'Finance', code: 'FIN', icon: 'dollar-sign' }
];

const ROLES = {
  EMPLOYEE: 'employee',
  TEAM_LEAD: 'team_lead',
  IT_SUPPORT: 'it_support',
  SEC_ADMIN: 'sec_admin'
};

// -----------------------------------------------------------------------------
// 1. Explicit Dedicated Department User Accounts (1 per Department)
// -----------------------------------------------------------------------------
const DEPARTMENT_USERS = [
  {
    id: 'emp-infra-primary',
    name: 'Liam Neeson',
    email: 'infra.user@cyberdesk.internal',
    department: 'IT Infrastructure',
    role: ROLES.EMPLOYEE,
    title: 'Data Center Infrastructure Engineer'
  },
  {
    id: 'emp-cyber-primary',
    name: 'Vesper Lynd',
    email: 'cyber.user@cyberdesk.internal',
    department: 'Cyber Security',
    role: ROLES.EMPLOYEE,
    title: 'Junior SOC Security Analyst'
  },
  {
    id: 'emp-dev-primary',
    name: 'Fiona Gallagher',
    email: 'dev.user@cyberdesk.internal',
    department: 'Software Development',
    role: ROLES.EMPLOYEE,
    title: 'Full Stack Software Engineer'
  },
  {
    id: 'emp-ops-primary',
    name: 'Paul Atreides',
    email: 'ops.user@cyberdesk.internal',
    department: 'Operations',
    role: ROLES.EMPLOYEE,
    title: 'Operations & Logistics Specialist'
  },
  {
    id: 'emp-fin-primary',
    name: 'Alice Morgan',
    email: 'finance.user@cyberdesk.internal',
    department: 'Finance',
    role: ROLES.EMPLOYEE,
    title: 'Senior Financial Analyst'
  }
];

// -----------------------------------------------------------------------------
// 2. Department Team Leaders / Supervisors (1 per Department)
// -----------------------------------------------------------------------------
const TEAM_LEADS = [
  {
    id: 'lead-infra',
    name: 'Victor Stone',
    email: 'victor.stone@cyberdesk.internal',
    department: 'IT Infrastructure',
    role: ROLES.TEAM_LEAD,
    title: 'Lead Systems Architect & Infrastructure Supervisor'
  },
  {
    id: 'lead-cyber',
    name: 'Sarah Connor',
    email: 'sarah.connor@cyberdesk.internal',
    department: 'Cyber Security',
    role: ROLES.TEAM_LEAD,
    title: 'SecOps Team Lead & Threat Supervisor'
  },
  {
    id: 'lead-dev',
    name: 'Linus Vance',
    email: 'linus.vance@cyberdesk.internal',
    department: 'Software Development',
    role: ROLES.TEAM_LEAD,
    title: 'Engineering Director & AppDev Supervisor'
  },
  {
    id: 'lead-ops',
    name: 'Arthur Dent',
    email: 'arthur.dent@cyberdesk.internal',
    department: 'Operations',
    role: ROLES.TEAM_LEAD,
    title: 'Global Operations & Facility Supervisor'
  },
  {
    id: 'lead-fin',
    name: 'Elena Rostova',
    email: 'elena.rostova@cyberdesk.internal',
    department: 'Finance',
    role: ROLES.TEAM_LEAD,
    title: 'Financial Controller & Systems Supervisor'
  }
];

// -----------------------------------------------------------------------------
// 3. Global Dedicated IT Support Pool (5 Dedicated Agents)
// -----------------------------------------------------------------------------
const IT_SUPPORT_POOL = [
  {
    id: 'it-01',
    name: 'Alex Vance',
    email: 'alex.agent@cyberdesk.internal',
    department: 'IT Infrastructure',
    role: ROLES.IT_SUPPORT,
    title: 'Senior IT Support Specialist (Tier 2/3)'
  },
  {
    id: 'it-02',
    name: 'Sam Fisher',
    email: 'triage.sam@cyberdesk.internal',
    department: 'IT Infrastructure',
    role: ROLES.IT_SUPPORT,
    title: 'Network & Hardware Triage Engineer'
  },
  {
    id: 'it-03',
    name: 'Chloe Decker',
    email: 'triage.chloe@cyberdesk.internal',
    department: 'Operations',
    role: ROLES.IT_SUPPORT,
    title: 'Access Management & Identity Specialist'
  },
  {
    id: 'it-04',
    name: 'Lucas Hood',
    email: 'triage.lucas@cyberdesk.internal',
    department: 'IT Infrastructure',
    role: ROLES.IT_SUPPORT,
    title: 'Endpoint Security & Desktop Support'
  },
  {
    id: 'it-05',
    name: 'Maya Lin',
    email: 'triage.maya@cyberdesk.internal',
    department: 'Operations',
    role: ROLES.IT_SUPPORT,
    title: 'Global IT Service Desk Lead'
  }
];

// -----------------------------------------------------------------------------
// 4. Global SecAdmin Pool (5 Dedicated Security Administrators)
// -----------------------------------------------------------------------------
const SEC_ADMIN_POOL = [
  {
    id: 'sec-01',
    name: 'Marcus Holloway',
    email: 'marcus.secadmin@cyberdesk.internal',
    department: 'Cyber Security',
    role: ROLES.SEC_ADMIN,
    title: 'Chief Security Officer & SOC Architect'
  },
  {
    id: 'sec-02',
    name: 'Thomas Anderson',
    email: 'secadmin.neo@cyberdesk.internal',
    department: 'Cyber Security',
    role: ROLES.SEC_ADMIN,
    title: 'Principal Threat Intelligence & Forensics Lead'
  },
  {
    id: 'sec-03',
    name: 'Trinity Moss',
    email: 'secadmin.trinity@cyberdesk.internal',
    department: 'Cyber Security',
    role: ROLES.SEC_ADMIN,
    title: 'Enterprise Compliance & SIEM Audit Officer'
  },
  {
    id: 'sec-04',
    name: 'David Lightman',
    email: 'secadmin.cipher@cyberdesk.internal',
    department: 'Cyber Security',
    role: ROLES.SEC_ADMIN,
    title: 'Incident Response & Containment Specialist'
  },
  {
    id: 'sec-05',
    name: 'Valkyrie Ward',
    email: 'secadmin.valkyrie@cyberdesk.internal',
    department: 'Cyber Security',
    role: ROLES.SEC_ADMIN,
    title: 'SOC Operations Director'
  }
];

// -----------------------------------------------------------------------------
// 5. Extended Departmental Employees (10 per Department = 50 Total)
// -----------------------------------------------------------------------------
const DEPARTMENT_EMPLOYEES = {
  'IT Infrastructure': [
    DEPARTMENT_USERS[0],
    { name: 'Mia Wallace', email: 'infra.emp2@cyberdesk.internal', title: 'Network Admin' },
    { name: 'Noah Centineo', email: 'infra.emp3@cyberdesk.internal', title: 'Linux Systems Engineer' },
    { name: 'Olivia Wilde', email: 'infra.emp4@cyberdesk.internal', title: 'Storage & Backup Admin' },
    { name: 'Peter Parker', email: 'infra.emp5@cyberdesk.internal', title: 'Cloud Infrastructure Associate' },
    { name: 'Quinn Fabray', email: 'infra.emp6@cyberdesk.internal', title: 'Fiber & Cabling Specialist' },
    { name: 'Riley Reid', email: 'infra.emp7@cyberdesk.internal', title: 'Virtualization Engineer' },
    { name: 'Samuel Jackson', email: 'infra.emp8@cyberdesk.internal', title: 'Disaster Recovery Analyst' },
    { name: 'Tara Maclay', email: 'infra.emp9@cyberdesk.internal', title: 'Telephony & VOIP Tech' },
    { name: 'Ulysses Klaue', email: 'infra.emp10@cyberdesk.internal', title: 'Hardware Asset Coordinator' }
  ],
  'Cyber Security': [
    DEPARTMENT_USERS[1],
    { name: 'Wade Wilson', email: 'sec.emp2@cyberdesk.internal', title: 'Penetration Tester' },
    { name: 'Xander Cage', email: 'sec.emp3@cyberdesk.internal', title: 'Vulnerability Analyst' },
    { name: 'Yvonne Strahovski', email: 'sec.emp4@cyberdesk.internal', title: 'AppSec Reviewer' },
    { name: 'Zack Snyder', email: 'sec.emp5@cyberdesk.internal', title: 'Threat Intelligence Analyst' },
    { name: 'Ada Lovelace', email: 'sec.emp6@cyberdesk.internal', title: 'Cryptographic Security Engineer' },
    { name: 'Bruce Wayne', email: 'sec.emp7@cyberdesk.internal', title: 'Forensic Investigator' },
    { name: 'Clark Kent', email: 'sec.emp8@cyberdesk.internal', title: 'Security Awareness Trainer' },
    { name: 'Diana Prince', email: 'sec.emp9@cyberdesk.internal', title: 'Access Governance Specialist' },
    { name: 'Ethan Hunt', email: 'sec.emp10@cyberdesk.internal', title: 'Red Team Operative' }
  ],
  'Software Development': [
    DEPARTMENT_USERS[2],
    { name: 'George Clark', email: 'dev.emp2@cyberdesk.internal', title: 'Node.js Backend Developer' },
    { name: 'Hannah Abbott', email: 'dev.emp3@cyberdesk.internal', title: 'Full Stack Engineer' },
    { name: 'Ian Malcolm', email: 'dev.emp4@cyberdesk.internal', title: 'DevOps & CI/CD Specialist' },
    { name: 'Julia Roberts', email: 'dev.emp5@cyberdesk.internal', title: 'Database Administrator' },
    { name: 'Kevin Flynn', email: 'dev.emp6@cyberdesk.internal', title: 'Distributed Systems Engineer' },
    { name: 'Laura Croft', email: 'dev.emp7@cyberdesk.internal', title: 'Mobile Applications Developer' },
    { name: 'Michael Scott', email: 'dev.emp8@cyberdesk.internal', title: 'QA Automation Engineer' },
    { name: 'Nina Dobrev', email: 'dev.emp9@cyberdesk.internal', title: 'API Integration Developer' },
    { name: 'Oscar Isaac', email: 'dev.emp10@cyberdesk.internal', title: 'Microservices Architect' }
  ],
  'Operations': [
    DEPARTMENT_USERS[3],
    { name: 'Rachel Green', email: 'ops.emp2@cyberdesk.internal', title: 'Supply Chain Analyst' },
    { name: 'Steve Rogers', email: 'ops.emp3@cyberdesk.internal', title: 'Facilities Manager' },
    { name: 'Tony Stark', email: 'ops.emp4@cyberdesk.internal', title: 'Logistics Technology Specialist' },
    { name: 'Uma Thurman', email: 'ops.emp5@cyberdesk.internal', title: 'Procurement Specialist' },
    { name: 'Victor Creed', email: 'ops.emp6@cyberdesk.internal', title: 'Field Operations Tech' },
    { name: 'Wanda Maximoff', email: 'ops.emp7@cyberdesk.internal', title: 'Vendor Relations Analyst' },
    { name: 'Xavier Charles', email: 'ops.emp8@cyberdesk.internal', title: 'Continuous Improvement Lead' },
    { name: 'Yara Greyjoy', email: 'ops.emp9@cyberdesk.internal', title: 'Asset Inventory Controller' },
    { name: 'Zoe Saldana', email: 'ops.emp10@cyberdesk.internal', title: 'Business Continuity Analyst' }
  ],
  'Finance': [
    DEPARTMENT_USERS[4],
    { name: 'Brian Chen', email: 'f.emp2@cyberdesk.internal', title: 'Accounts Payable Specialist' },
    { name: 'Clara Oswald', email: 'f.emp3@cyberdesk.internal', title: 'Payroll Coordinator' },
    { name: 'David Kim', email: 'f.emp4@cyberdesk.internal', title: 'Internal Auditor' },
    { name: 'Emma Watson', email: 'f.emp5@cyberdesk.internal', title: 'Tax & Compliance Associate' },
    { name: 'Frank Miller', email: 'f.emp6@cyberdesk.internal', title: 'Billing Operations Analyst' },
    { name: 'Grace Hopper', email: 'f.emp7@cyberdesk.internal', title: 'Financial Systems Tech' },
    { name: 'Henry Ford', email: 'f.emp8@cyberdesk.internal', title: 'Budget & Forecasting Lead' },
    { name: 'Isabella Martinez', email: 'f.emp9@cyberdesk.internal', title: 'Treasury Analyst' },
    { name: 'Jack Ryan', email: 'f.emp10@cyberdesk.internal', title: 'Risk & Fraud Analyst' }
  ]
};

// Flatten full employees list
const ALL_EMPLOYEES = [];
for (const [dept, list] of Object.entries(DEPARTMENT_EMPLOYEES)) {
  list.forEach((item, idx) => {
    ALL_EMPLOYEES.push({
      id: item.id || `emp-${dept.toLowerCase().slice(0, 3)}-${idx + 1}`,
      name: item.name,
      email: item.email,
      department: dept,
      role: ROLES.EMPLOYEE,
      title: item.title
    });
  });
}

// Master Directory (65 personnel total)
const USER_DIRECTORY = [
  ...ALL_EMPLOYEES,
  ...TEAM_LEADS,
  ...IT_SUPPORT_POOL,
  ...SEC_ADMIN_POOL
];

// User lookup with alias normalization
function findUserByEmail(email) {
  if (!email) return null;
  const normalized = email.toLowerCase().trim();

  // Direct match in directory
  const directMatch = USER_DIRECTORY.find(u => u.email.toLowerCase() === normalized);
  if (directMatch) return directMatch;

  // Normalized Aliases for testing & legacy sessions
  const aliases = {
    'f.emp1@cyberdesk.internal': 'finance.user@cyberdesk.internal',
    'jane.employee@cyberdesk.internal': 'finance.user@cyberdesk.internal',
    'infra.emp1@cyberdesk.internal': 'infra.user@cyberdesk.internal',
    'sec.emp1@cyberdesk.internal': 'cyber.user@cyberdesk.internal',
    'dev.emp1@cyberdesk.internal': 'dev.user@cyberdesk.internal',
    'ops.emp1@cyberdesk.internal': 'ops.user@cyberdesk.internal',
    'secadmin.elliot@cyberdesk.internal': 'secadmin.neo@cyberdesk.internal'
  };

  if (aliases[normalized]) {
    return USER_DIRECTORY.find(u => u.email.toLowerCase() === aliases[normalized]) || null;
  }

  return null;
}

module.exports = {
  DEPARTMENTS,
  ROLES,
  DEPARTMENT_USERS,
  TEAM_LEADS,
  IT_SUPPORT_POOL,
  SEC_ADMIN_POOL,
  DEPARTMENT_EMPLOYEES,
  ALL_EMPLOYEES,
  USER_DIRECTORY,
  findUserByEmail
};
