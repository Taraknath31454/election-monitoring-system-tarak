import { create } from 'zustand';
import reportService from '../services/reportService';
import { REPORT_STATUS, REPORT_SEVERITY } from '../constants';

export const useReportStore = create((set, get) => ({
  // Core data
  reports: [],
  selectedReport: null,
  dashboardStats: null,
























  

  // UI state
  filters: {
    status: '',
    severity: '',
    category: '',
    search: '',
    dateFrom: '',
    dateTo: ''
  },
  sorting: {
    field: 'dateCreated',
    order: 'desc'
  },
  pagination: {
    page: 1,
    pageSize: 10
  },

  // Async state
  loading: false,
  error: null,
  statsLoading: false,

  // ─── Async backend actions ───────────────────────────────────────

  fetchReports: async () => {
    set({ loading: true, error: null });
    const result = await reportService.getAllReports();
    if (result.success) {
      set({ reports: Array.isArray(result.data) ? result.data : [], loading: false });
    } else {
      set({ error: result.error, loading: false });
    }
  },

  submitReport: async (reportData) => {
    set({ loading: true, error: null });
    const result = await reportService.createReport(reportData);
    if (result.success) {
      await get().fetchReports();
      set({ loading: false });
      return result.data;
    } else {
      set({ error: result.error, loading: false });
      return null;
    }
  },

  updateReportStatus: async (reportId, newStatus, note = '') => {
    set({ loading: true, error: null });
    const result = await reportService.updateReportStatus(reportId, newStatus, note);
    if (result.success) {
      await get().fetchReports();
      set({ loading: false });
      return true;
    } else {
      set({ error: result.error, loading: false });
      return false;
    }
  },

  fetchDashboardStats: async () => {
    set({ statsLoading: true, error: null });
    const result = await reportService.getDashboardStats();
    if (result.success) {
      set({ dashboardStats: result.data, statsLoading: false });
    } else {
      set({ error: result.error, statsLoading: false });
    }
  },

  // ─── Local mutations (no backend endpoint provided) ──────────────

  deleteReport: (reportId) => {
    set(state => ({
      reports: state.reports.filter(r => r.id !== reportId)
    }));
  },

  assignReport: (reportId, userId) => {
    set(state => ({
      reports: state.reports.map(r =>
        r.id === reportId
          ? { ...r, assignedTo: userId, lastUpdated: new Date().toISOString() }
          : r
      )
    }));
  },

  addComment: (reportId, comment, userId) => {
    const newComment = {
      id: Date.now(),
      text: comment,
      userId,
      timestamp: new Date().toISOString()
    };
    set(state => ({
      reports: state.reports.map(r =>
        r.id === reportId
          ? { ...r, comments: [...(r.comments || []), newComment], lastUpdated: new Date().toISOString() }
          : r
      )
    }));
  },

  // ─── UI state helpers ────────────────────────────────────────────

  selectReport: (report) => set({ selectedReport: report }),
  clearSelectedReport: () => set({ selectedReport: null }),

  setFilters: (filters) => set(state => ({
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, page: 1 }
  })),

  clearFilters: () => set({
    filters: {
      status: '',
      severity: '',
      category: '',
      search: '',
      dateFrom: '',
      dateTo: ''
    },
    pagination: { page: 1, pageSize: 10 }
  }),

  setSorting: (field, order) => set({ sorting: { field, order } }),

  setPagination: (page, pageSize) => set({ pagination: { page, pageSize } }),

  clearError: () => set({ error: null }),

  // ─── Computed getters ────────────────────────────────────────────

  getFilteredReports: () => {
    const { reports, filters, sorting } = get();
    let filtered = [...reports];

    if (filters.status) {
      filtered = filtered.filter(r => r.status === filters.status);
    }
    if (filters.severity) {
      filtered = filtered.filter(r => r.severity === filters.severity);
    }
    if (filters.category) {
      filtered = filtered.filter(r => r.category === filters.category);
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(r =>
        (r.title && r.title.toLowerCase().includes(searchLower)) ||
        (r.description && r.description.toLowerCase().includes(searchLower)) ||
        (r.location && r.location.toLowerCase().includes(searchLower))
      );
    }
    if (filters.dateFrom) {
      filtered = filtered.filter(r => new Date(r.dateCreated) >= new Date(filters.dateFrom));
    }
    if (filters.dateTo) {
      filtered = filtered.filter(r => new Date(r.dateCreated) <= new Date(filters.dateTo));
    }

    filtered.sort((a, b) => {
      let aVal = a[sorting.field];
      let bVal = b[sorting.field];

      if (sorting.field === 'dateCreated' || sorting.field === 'lastUpdated') {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      }

      if (sorting.order === 'asc') {
        return aVal > bVal ? 1 : -1;
      }
      return aVal < bVal ? 1 : -1;
    });

    return filtered;
  },

  getPaginatedReports: () => {
    const filtered = get().getFilteredReports();
    const { page, pageSize } = get().pagination;
    const startIndex = (page - 1) * pageSize;
    return filtered.slice(startIndex, startIndex + pageSize);
  },

  getTotalFilteredCount: () => {
    return get().getFilteredReports().length;
  },

  getReportsByStatus: () => {
    const reports = get().reports;
    return {
      [REPORT_STATUS.PENDING]: reports.filter(r => r.status === REPORT_STATUS.PENDING).length,
      [REPORT_STATUS.UNDER_REVIEW]: reports.filter(r => r.status === REPORT_STATUS.UNDER_REVIEW).length,
      [REPORT_STATUS.RESOLVED]: reports.filter(r => r.status === REPORT_STATUS.RESOLVED).length,
      [REPORT_STATUS.REJECTED]: reports.filter(r => r.status === REPORT_STATUS.REJECTED).length
    };
  },

  getReportsBySeverity: () => {
    const reports = get().reports;
    return {
      [REPORT_SEVERITY.LOW]: reports.filter(r => r.severity === REPORT_SEVERITY.LOW).length,
      [REPORT_SEVERITY.MEDIUM]: reports.filter(r => r.severity === REPORT_SEVERITY.MEDIUM).length,
      [REPORT_SEVERITY.HIGH]: reports.filter(r => r.severity === REPORT_SEVERITY.HIGH).length,
      [REPORT_SEVERITY.CRITICAL]: reports.filter(r => r.severity === REPORT_SEVERITY.CRITICAL).length
    };
  },

  getReportsByCategory: () => {
    const reports = get().reports;
    const categories = {};
    reports.forEach(r => {
      if (r.category) {
        categories[r.category] = (categories[r.category] || 0) + 1;
      }
    });
    return categories;
  },

  getReportsByMonth: () => {
    const reports = get().reports;
    const months = {};
    reports.forEach(r => {
      const month = new Date(r.dateCreated).toLocaleString('default', { month: 'short' });
      months[month] = (months[month] || 0) + 1;
    });
    return months;
  },

  getAssignedReports: (userId) => {
    return get().reports.filter(r => r.assignedTo === userId);
  }
}));

