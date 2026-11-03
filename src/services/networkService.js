// =============================================================================
// CyberDesk Enterprise - Centralized Enterprise Network & IP Architecture
// Dynamic VLAN Subnet Mapping, Real-time Client IP Resolution, and Telemetry Tags
// =============================================================================

const { findUserByEmail } = require('../data/users');

const DEPARTMENT_NETWORK_MAP = {
  'Finance': {
    code: 'FIN',
    subnet: '10.20.10.0/24',
    vlan: 'VLAN 20 (FIN-SEC)',
    ip_prefix: '10.20.10.'
  },
  'Cyber Security': {
    code: 'CYBER',
    subnet: '10.50.100.0/24',
    vlan: 'VLAN 50 (SOC-ISOLATED)',
    ip_prefix: '10.50.100.'
  },
  'IT Infrastructure': {
    code: 'INFRA',
    subnet: '10.100.1.0/24',
    vlan: 'VLAN 100 (CORE-MGMT)',
    ip_prefix: '10.100.1.'
  },
  'Software Development': {
    code: 'DEV',
    subnet: '192.168.50.0/24',
    vlan: 'VLAN 150 (DEV-SANDBOX)',
    ip_prefix: '192.168.50.'
  },
  'Operations': {
    code: 'OPS',
    subnet: '172.16.20.0/24',
    vlan: 'VLAN 200 (OT-FACILITIES)',
    ip_prefix: '172.16.20.'
  }
};

/**
 * Resolve canonical department name from email, explicit department, or role
 */
function getActorDepartment(email = '', explicitDept = '', role = '') {
  if (explicitDept && explicitDept !== 'all') {
    const match = Object.keys(DEPARTMENT_NETWORK_MAP).find(
      d => d.toLowerCase() === explicitDept.toLowerCase()
    );
    if (match) return match;
  }

  if (email) {
    const user = findUserByEmail(email);
    if (user && user.department) {
      const match = Object.keys(DEPARTMENT_NETWORK_MAP).find(
        d => d.toLowerCase() === user.department.toLowerCase()
      );
      if (match) return match;
    }

    const lower = email.toLowerCase();
    if (lower.includes('finance') || lower.includes('rostova') || lower.includes('morgan')) return 'Finance';
    if (lower.includes('secadmin') || lower.includes('cyber') || lower.includes('turing') || lower.includes('cross')) return 'Cyber Security';
    if (lower.includes('infra') || lower.includes('stone') || lower.includes('agent') || lower.includes('chloe') || lower.includes('sam')) return 'IT Infrastructure';
    if (lower.includes('dev') || lower.includes('vance') || lower.includes('hopper') || lower.includes('lovelace')) return 'Software Development';
    if (lower.includes('ops') || lower.includes('reyes') || lower.includes('connor')) return 'Operations';
  }

  if (role === 'sec_admin') return 'Cyber Security';
  if (role === 'it_support' || role === 'it_agent') return 'IT Infrastructure';

  return 'Finance';
}

/**
 * Deterministically generate host address for an actor on their VLAN subnet
 */
function getActorIP(email = '', department = '', role = '', seedKey = '') {
  const normDept = getActorDepartment(email, department, role);
  const conf = DEPARTMENT_NETWORK_MAP[normDept] || DEPARTMENT_NETWORK_MAP['Finance'];

  const keyStr = `${email || ''}-${seedKey || ''}-${normDept}`;
  let hash = 0;
  for (let i = 0; i < keyStr.length; i++) {
    hash = (hash << 5) - hash + keyStr.charCodeAt(i);
    hash |= 0;
  }
  const host = (Math.abs(hash) % 225) + 12; // Host range .12 to .236
  return `${conf.ip_prefix}${host}`;
}

/**
 * Resolve client IP, strictly eliminating localhost/127.0.0.1/loopback
 */
function resolveClientIP(rawIp, email = '', department = '', role = '', seedKey = '') {
  const isLoopback = (
    !rawIp ||
    rawIp === '127.0.0.1' ||
    rawIp === '::1' ||
    rawIp === '::ffff:127.0.0.1' ||
    rawIp === 'localhost' ||
    rawIp === '0.0.0.0' ||
    rawIp.startsWith('127.')
  );

  if (isLoopback) {
    return getActorIP(email, department, role, seedKey);
  }

  // Check if IP belongs to an authentic department subnet
  const isDepartmentIP = Object.values(DEPARTMENT_NETWORK_MAP).some(
    conf => rawIp.startsWith(conf.ip_prefix)
  );

  if (isDepartmentIP) {
    return rawIp;
  }

  // If arbitrary foreign IP, normalize to actor's department subnet
  return getActorIP(email, department, role, seedKey);
}

/**
 * Get network configuration (IP, subnet, VLAN) for a department and ticket
 */
function getDepartmentNetwork(department = '', ticketKey = '0') {
  const normDept = Object.keys(DEPARTMENT_NETWORK_MAP).find(
    d => d.toLowerCase() === (department || '').toLowerCase()
  ) || 'Operations';
  const conf = DEPARTMENT_NETWORK_MAP[normDept];

  const numMatches = String(ticketKey || '').match(/\d+/g);
  const offset = numMatches ? (parseInt(numMatches.join(''), 10) % 230) + 10 : 25;

  return {
    ip_address: `${conf.ip_prefix}${offset}`,
    subnet: conf.subnet,
    vlan: conf.vlan,
    code: conf.code
  };
}

/**
 * Determine Department and VLAN metadata from an IP address
 */
function getNetworkByIP(ip = '') {
  if (!ip) return { department: 'Finance', vlan: 'VLAN 20 (FIN-SEC)', subnet: '10.20.10.0/24' };

  for (const [dept, conf] of Object.entries(DEPARTMENT_NETWORK_MAP)) {
    if (ip.startsWith(conf.ip_prefix)) {
      return {
        department: dept,
        vlan: conf.vlan,
        subnet: conf.subnet,
        code: conf.code
      };
    }
  }

  return {
    department: 'Corporate Core',
    vlan: 'VLAN 10 (CORE-MGMT)',
    subnet: '10.100.1.0/24',
    code: 'CORE'
  };
}

module.exports = {
  DEPARTMENT_NETWORK_MAP,
  getActorDepartment,
  getActorIP,
  resolveClientIP,
  getDepartmentNetwork,
  getNetworkByIP
};
