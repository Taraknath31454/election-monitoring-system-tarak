import axios from 'axios';
import { API_BASE_URL } from '../config';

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
 * ReportService — Real backend API client
 */
export const reportService = {
  /**
   * GET /api/reports/all
   */
  getAllReports: async () => {
    try {
      const response = await api.get('/reports/all');
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.response?.data || error.message || 'Failed to fetch reports'
      };
    }
  },

  /**
   * POST /api/reports/create
   */
  createReport: async (reportData) => {
    try {
      const response = await api.post('/reports/create', reportData);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.response?.data || error.message || 'Failed to create report'
      };
    }
  },

  /**
   * PUT /api/reports/update-status/{id}
   */
  updateReportStatus: async (reportId, newStatus, note = '') => {
    try {
      const response = await api.put(`/reports/update-status/${reportId}`, {
        status: newStatus,
        note
      });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.response?.data || error.message || 'Failed to update status'
      };
    }
  },

  /**
   * GET /api/reports/dashboard-stats
   */
  getDashboardStats: async () => {
    try {
      const response = await api.get('/reports/dashboard-stats');
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.response?.data || error.message || 'Failed to fetch dashboard stats'
      };
    }
  }
};

export default reportService;

