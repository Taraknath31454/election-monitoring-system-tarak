import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { isValidRole, normalizeRole } from "../constants/roleTypes";

/**
 * ProtectedRoute Component
 * Protects routes based on user authentication and role
 * - If not logged in: redirect to /login
 * - If role mismatch: redirect to /access-denied (no fallback to citizen)
 * - If user not approved: redirect to /access-denied
 * @param {ReactNode} children - The child components to render
 * @param {string} allowedRole - The role allowed to access this route (lowercase)
 */
function ProtectedRoute({ children, allowedRole }) {
  const { user, isAuthenticated } = useAuthStore();
  const location = useLocation();

  // Check if user is authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check if user has approval status (if available)
  // Privileged roles must be approved; citizens always pass
  const userRole = normalizeRole(user.role);
  if (['admin', 'observer', 'analyst'].includes(userRole)) {
    if (user.isApproved === false || user.isActivated === false) {
      return <Navigate to="/access-denied" replace />;
    }
  }

  // Normalize both roles and compare strictly
  const requiredRole = normalizeRole(allowedRole);

  // Check if user has the EXACT required role (no fallback to citizen)
  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/access-denied" replace />;
  }

  return children;
}

/**
 * PublicRoute Component
 * Redirects authenticated users away from public routes (e.g., login, register)
 * Must NOT fallback to citizen role — redirect strictly by actual role
 * @param {ReactNode} children - The child components to render
 */
function PublicRoute({ children }) {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  // If already authenticated and has a valid role, redirect to their dashboard
  if (isAuthenticated && user?.role) {
    const userRole = normalizeRole(user.role);

    // Strictly validate role — do not accept unknown roles
    if (!isValidRole(userRole)) {
      return <Navigate to="/access-denied" replace />;
    }

    // Redirect strictly by actual role — no fallback to citizen
    const defaultRoute = `/${userRole}`;
    const from = location.state?.from?.pathname || defaultRoute;

    // Prevent redirect loop: don't redirect to login/register/access-denied if already there
    const publicPaths = ['/login', '/register', '/access-denied'];
    if (publicPaths.includes(from)) {
      return <Navigate to={defaultRoute} replace />;
    }

    return <Navigate to={from} replace />;
  }

  return children;
}

/**
 * RoleProtectedRoute Component
 * Protects routes for multiple allowed roles
 * @param {ReactNode} children - The child components to render
 * @param {string[]} allowedRoles - Array of roles allowed to access this route
 */
function RoleProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const userRole = normalizeRole(user.role);
  const normalizedAllowedRoles = allowedRoles.map(normalizeRole);

  if (!normalizedAllowedRoles.includes(userRole)) {
    return <Navigate to="/access-denied" replace />;
  }

  return children;
}

/**
 * Check if user has access to a specific role
 * @param {string} userRole - The user's role
 * @param {string} requiredRole - The required role
 */
export function hasRoleAccess(userRole, requiredRole) {
  if (!userRole || !requiredRole) return false;
  return normalizeRole(userRole) === normalizeRole(requiredRole);
}

/**
 * Check if user has any of the specified roles
 * @param {string} userRole - The user's role
 * @param {string[]} allowedRoles - Array of allowed roles
 */
export function hasAnyRole(userRole, allowedRoles) {
  if (!userRole || !allowedRoles?.length) return false;
  const normalizedUserRole = normalizeRole(userRole);
  return allowedRoles.map(normalizeRole).includes(normalizedUserRole);
}

export { PublicRoute, RoleProtectedRoute };
export default ProtectedRoute;

