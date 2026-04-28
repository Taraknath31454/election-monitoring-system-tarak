/**
 * Role Types for the Election Monitoring System
 * Using constants instead of hardcoded strings for type safety
 */

export const ROLE_TYPES = Object.freeze({
  ADMIN: 'admin',
  CITIZEN: 'citizen',
  OBSERVER: 'observer',
  ANALYST: 'analyst'
});

export const ROLE_LABELS = Object.freeze({
  [ROLE_TYPES.ADMIN]: 'Admin',
  [ROLE_TYPES.CITIZEN]: 'Citizen',
  [ROLE_TYPES.OBSERVER]: 'Observer',
  [ROLE_TYPES.ANALYST]: 'Analyst'
});

export const ROLE_COLORS = Object.freeze({
  [ROLE_TYPES.ADMIN]: 'amber',
  [ROLE_TYPES.CITIZEN]: 'green',
  [ROLE_TYPES.OBSERVER]: 'blue',
  [ROLE_TYPES.ANALYST]: 'purple'
});

/** Valid roles array for runtime checks */
export const VALID_ROLES = Object.freeze([
  ROLE_TYPES.ADMIN,
  ROLE_TYPES.CITIZEN,
  ROLE_TYPES.OBSERVER,
  ROLE_TYPES.ANALYST
]);

/**
 * Check if a role string is a known valid role (case-insensitive)
 * @param {string|null|undefined} role
 * @returns {boolean}
 */
export function isValidRole(role) {
  if (!role) return false;
  return VALID_ROLES.includes(role.toLowerCase());
}

/**
 * Normalize role string to lowercase for safe lookups.
 * Returns empty string for missing/invalid input.
 * @param {string|null|undefined} role
 * @returns {string}
 */
export function normalizeRole(role) {
  if (!role) return '';
  return String(role).toLowerCase().trim();
}

export default ROLE_TYPES;
