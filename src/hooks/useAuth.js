import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import authService from '../services/authService';
import { isValidRole, normalizeRole } from '../constants/roleTypes';

/**
 * useAuth Hook
 * Provides authentication functionality and user state
 * @returns {object} Authentication methods and state
 */
export function useAuth() {
  const navigate = useNavigate();
  const { 
    user, 
    isAuthenticated, 
    loading, 
    error,
    login: storeLogin,
    logout: storeLogout,
    clearError
  } = useAuthStore();

  /**
   * Login user
   * IMPORTANT: Only redirects to dashboard if role is valid and user is approved
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<boolean>} Login success status
   */
  const login = useCallback(async (email, password) => {
    const result = await storeLogin(email, password);
    
    if (result) {
      const currentUser = useAuthStore.getState().user;
      const role = normalizeRole(currentUser?.role);
      console.log('🔍 useAuth login - currentUser:', currentUser); // DEBUG
      console.log('🔍 useAuth login - role:', role); // DEBUG
      
      // CRITICAL: Only redirect if role is valid
      // This ensures users cannot accidentally be redirected to citizen dashboard
      if (isValidRole(role)) {
        console.log('✅ useAuth login - redirecting to:', `/${role}`); // DEBUG
        navigate(`/${role}`, { replace: true });
      } else {
        console.log('❌ useAuth login - invalid role, redirecting to access-denied'); // DEBUG
        // Invalid or unknown role — clear auth state and deny access
        storeLogout();
        navigate('/access-denied', { replace: true });
      }
    } else {
      console.log('❌ useAuth login - login failed'); // DEBUG
    }
    
    return result;
  }, [storeLogin, storeLogout, navigate]);

  /**
   * Logout user
   */
  const logout = useCallback(() => {
    storeLogout();
    navigate('/login', { replace: true });
  }, [storeLogout, navigate]);

  /**
   * Check if user has specific role
   * @param {string} role - Role to check
   * @returns {boolean}
   */
  const hasRole = useCallback((role) => {
    return normalizeRole(user?.role) === normalizeRole(role);
  }, [user]);

  /**
   * Check if user has any of the specified roles
   * @param {string[]} roles - Array of roles
   * @returns {boolean}
   */
  const hasAnyRole = useCallback((roles) => {
    const userRole = normalizeRole(user?.role);
    return roles.some(r => normalizeRole(r) === userRole);
  }, [user]);

  return {
    user,
    isAuthenticated,
    loading,
    error,
    login,
    logout,
    clearError,
    hasRole,
    hasAnyRole,
    isAdmin: hasRole('admin'),
    isCitizen: hasRole('citizen'),
    isObserver: hasRole('observer'),
    isAnalyst: hasRole('analyst'),
  };
}

export default useAuth;

