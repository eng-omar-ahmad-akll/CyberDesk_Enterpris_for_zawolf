// =============================================================================
// CyberDesk Enterprise - Client-Side Security & Heuristic Sanitization Engine
// =============================================================================

/**
 * Heuristic Client-Side XSS Protection Engine
 * Neutralizes potential script execution, event handler injections, protocol bypasses,
 * and unsafe DOM manipulations before content is rendered or submitted.
 *
 * @param {string} input - Untrusted user input string
 * @param {boolean} allowSafeFormatting - Whether to preserve line breaks
 * @returns {string} Sanitized string safe for DOM injection or text contexts
 */
function sanitizeHTML(input, allowSafeFormatting = false) {
  if (input === null || input === undefined) return '';
  if (typeof input !== 'string') return String(input);

  // 1. Strip outright script tags and contents
  let sanitized = input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  // 2. Neutralize dangerous pseudo-protocols
  sanitized = sanitized
    .replace(/javascript\s*:/gi, 'blocked-javascript:')
    .replace(/vbscript\s*:/gi, 'blocked-vbscript:')
    .replace(/data\s*:\s*text\/html/gi, 'blocked-data-html:');

  // 3. Strip inline event handlers (onerror, onload, onclick, onmouseover, etc.)
  sanitized = sanitized.replace(/\bon\w+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, '');

  // 4. Strip iframe, object, embed, frame, and applet tags
  sanitized = sanitized.replace(/<\/?(?:iframe|object|embed|applet|frame|frameset|base|meta|link)\b[^>]*>/gi, '');

  // 5. Strict HTML Entity Encoding for unsafe characters
  const entityMap = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
    '`': '&#x60;'
  };

  sanitized = sanitized.replace(/[&<>"'`/]/g, char => entityMap[char] || char);

  // If safe formatting requested, convert newlines to <br> safely after escaping
  if (allowSafeFormatting) {
    sanitized = sanitized.replace(/\r\n|\r|\n/g, '<br/>');
  }

  return sanitized.trim();
}

/**
 * Strict Asset Tag Regex Validation
 * Specification: 2 to 30 characters, alphanumeric, dashes, and underscores only.
 */
const ASSET_TAG_REGEX = /^[a-zA-Z0-9\-_]{2,30}$/;

function validateAssetTag(tag) {
  if (!tag || typeof tag !== 'string') {
    return {
      valid: false,
      message: 'Asset tag is required.'
    };
  }

  const trimmed = tag.trim();
  if (trimmed.length < 2) {
    return {
      valid: false,
      message: 'Asset tag must be at least 2 characters.'
    };
  }

  if (trimmed.length > 30) {
    return {
      valid: false,
      message: 'Asset tag cannot exceed 30 characters.'
    };
  }

  if (!ASSET_TAG_REGEX.test(trimmed)) {
    return {
      valid: false,
      message: 'Asset tag must contain only alphanumeric characters, dashes (-), and underscores (_).'
    };
  }

  return {
    valid: true,
    message: 'Valid Enterprise Asset Tag syntax.'
  };
}

/**
 * Multi-File Attachment Validator
 * Defense-in-depth against malicious file uploads:
 * - Extension allowlist (.pdf, .png, .jpg, .jpeg, .txt, .log)
 * - Maximum file size: 5MB per file
 * - Maximum attachment count: 3 files
 * - MIME type consistency check
 */
const FILE_SECURITY_POLICY = {
  maxFileSize: 5 * 1024 * 1024, // 5 MB
  maxFilesCount: 3,
  allowedExtensions: ['pdf', 'png', 'jpg', 'jpeg', 'txt', 'log'],
  allowedMimeTypes: [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'text/plain'
  ]
};

function validateAttachments(files, currentFilesCount = 0) {
  const errors = [];
  const validFiles = [];

  if (currentFilesCount + files.length > FILE_SECURITY_POLICY.maxFilesCount) {
    return {
      valid: false,
      errors: [`Maximum of ${FILE_SECURITY_POLICY.maxFilesCount} attachments permitted per ticket.`],
      files: []
    };
  }

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const fileExt = file.name.split('.').pop().toLowerCase();

    // Extension check
    if (!FILE_SECURITY_POLICY.allowedExtensions.includes(fileExt)) {
      errors.push(`File "${file.name}" rejected: Extension .${fileExt} is not permitted for security reasons.`);
      continue;
    }

    // MIME type check (when provided by browser)
    if (file.type && !FILE_SECURITY_POLICY.allowedMimeTypes.includes(file.type)) {
      errors.push(`File "${file.name}" rejected: Disallowed MIME type "${file.type}".`);
      continue;
    }

    // Size limit check
    if (file.size > FILE_SECURITY_POLICY.maxFileSize) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      errors.push(`File "${file.name}" rejected: Size (${sizeMB}MB) exceeds maximum allowed 5MB limit.`);
      continue;
    }

    validFiles.push(file);
  }

  return {
    valid: errors.length === 0,
    errors,
    files: validFiles
  };
}

/**
 * Format bytes to readable string
 */
function formatBytes(bytes, decimals = 1) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Export for browser global context & environment compatibility
const CyberSecurity = {
  sanitizeHTML,
  validateAssetTag,
  validateAttachments,
  formatBytes,
  ASSET_TAG_REGEX,
  FILE_SECURITY_POLICY
};

if (typeof window !== 'undefined') {
  window.CyberSecurity = CyberSecurity;
}
if (typeof globalThis !== 'undefined') {
  globalThis.CyberSecurity = CyberSecurity;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CyberSecurity;
}

