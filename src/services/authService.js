import axios from 'axios';
import { API_BASE_URL, getApiUrl } from '../config';
import { normalizeRole } from '../constants/roleTypes';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT token to every request if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ems_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Extract user data from various possible backend response shapes
 * Stores the exact backend role string for UI display.
 * Uses normalized role only for internal validation/approval checks.
 */
const extractUserData = (data) => {
  // If backend returns { token, role, email, fullName, isApproved, isActivated }
  if (data && typeof data === 'object') {
    const rawRole = data.role || null;
    const normalizedRole = normalizeRole(rawRole);
    // For privileged roles (admin, observer, analyst), check approval status
    // Citizens don't need approval
    const isApproved = data.isApproved !== undefined ? data.isApproved : true;
    const isActivated = data.isActivated !== undefined ? data.isActivated : true;
    
    return {
      token: data.token || data.accessToken || null,
      role: rawRole, // store exact backend role
      email: data.email || '',
      fullName: data.fullName || data.name || '',
      isApproved,
      isActivated,
      // Flag if user has a privileged role but is not approved
      requiresApproval: ['admin', 'observer', 'analyst'].includes(normalizedRole) && (!isApproved || !isActivated)
    };
  }
  // Fallback for text responses (legacy) — do NOT default to citizen
  const text = String(data).toUpperCase();
  let rawRole = null;
  if (text.includes('ADMIN')) rawRole = 'admin';
  else if (text.includes('OBSERVER')) rawRole = 'observer';
  else if (text.includes('ANALYST')) rawRole = 'analyst';
  else if (text.includes('CITIZEN')) rawRole = 'citizen';

  return { token: null, role: rawRole, email: '', fullName: '', isApproved: true, isActivated: true, requiresApproval: false };
};

export const authService = {
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      console.log('🔍 Backend login response:', response.data); // DEBUG: Log backend response
      const userData = extractUserData(response.data);
      console.log('🔍 Extracted user data:', userData); // DEBUG: Log extracted data

      // CRITICAL: Check if user requires approval but hasn't been approved yet
      if (userData.requiresApproval) {
        console.log('🚫 User requires approval but is not approved'); // DEBUG
        return {
          success: false,
          error: 'Your account is pending admin approval. Please wait for your role activation.',
          requiresApproval: true
        };
      }

      // Only store token if login succeeded and user is approved
      if (userData.token) {
        localStorage.setItem('ems_token', userData.token);
      }

      console.log('✅ Login successful, user role:', userData.role); // DEBUG
      return {
        success: true,
        user: {
          email: userData.email || email,
          role: userData.role,
          fullName: userData.fullName,
          isApproved: userData.isApproved,
          isActivated: userData.isActivated
        }
      };
    } catch (error) {
      console.log('❌ Login failed:', error.response?.data); // DEBUG
      const message = error.response?.data?.message || error.response?.data || 'Invalid Email or Password';
      return {
        success: false,
        error: message
      };
    }
  },

  register: async (userData) => {
    try {
      // Force role to CITIZEN for self-registration
      const payload = {
        ...userData,
        role: 'CITIZEN'
      };

      const response = await api.post('/auth/register', payload);
      const extracted = extractUserData(response.data);

      return {
        success: true,
        user: {
          email: extracted.email || userData.email,
          role: normalizeRole(extracted.role),
          fullName: extracted.fullName || userData.fullName
        }
      };
    } catch (error) {
      const message = error.response?.data?.message || error.response?.data || 'Registration failed. Please try again.';
      return {
        success: false,
        error: message
      };
    }
  },

  logout: async () => {
    localStorage.removeItem('ems_token');
    return { success: true };
  },

  getToken: () => localStorage.getItem('ems_token'),

  isAuthenticated: () => Boolean(localStorage.getItem('ems_token'))
};

export default authService;

