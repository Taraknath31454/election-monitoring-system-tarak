import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../layouts/DashboardLayout';
import { useReportStore } from '../store/reportStore';
import { useToast } from '../context/ToastContext';
import { REPORT_STATUS, REPORT_SEVERITY, PAGINATION } from '../constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import StatCard from '../components/ui/StatCard';
import StatusBadge from '../components/ui/StatusBadge';
import SeverityBadge from '../components/ui/SeverityBadge';
import Pagination from '../components/ui/Pagination';
import FilterBar from '../components/ui/FilterBar';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';

function Admin() {
  const { t } = useTranslation();

  const {
    reports,
    filters,
    setFilters,
    clearFilters,
    pagination,
    setPagination,
    deleteReport,
    updateReportStatus,
    assignReport,
    getFilteredReports,
    fetchReports,
    fetchDashboardStats,
    loading,
    error: storeError,
    dashboardStats,
    statsLoading
  } = useReportStore();

  const { success } = useToast();
  const [showStatusModal, setShowStatusModal] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(null);
  const [reportToDelete, setReportToDelete] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [assigneeId, setAssigneeId] = useState('');

  useEffect(() => {
    fetchReports();
    fetchDashboardStats();
  }, [fetchReports, fetchDashboardStats]);

  const observers = [
    { id: 3, name: 'Observer User' },
    { id: 4, name: 'John Doe' }
  ];

  const filteredReports = useMemo(() => getFilteredReports(), [getFilteredReports, reports, filters]);

  const paginatedReports = useMemo(() => {
    const start = (pagination.page - 1) * pagination.pageSize;
    return filteredReports.slice(start, start + pagination.pageSize);
  }, [filteredReports, pagination.page, pagination.pageSize]);

  const totalPages = Math.ceil(filteredReports.length / pagination.pageSize);

  const stats = useMemo(() => {
    if (dashboardStats) {
      return {
        total: dashboardStats.totalReports ?? reports.length,
        pending: dashboardStats.pendingReports ?? reports.filter(r => r.status === REPORT_STATUS.PENDING).length,
        critical: dashboardStats.criticalReports ?? reports.filter(r => r.severity === REPORT_SEVERITY.CRITICAL).length,
        resolved: dashboardStats.resolvedReports ?? reports.filter(r => r.status === REPORT_STATUS.RESOLVED).length
      };
    }
    const total = reports.length;
    const pending = reports.filter(r => r.status === REPORT_STATUS.PENDING).length;
    const critical = reports.filter(r => r.severity === REPORT_SEVERITY.CRITICAL).length;
    const resolved = reports.filter(r => r.status === REPORT_STATUS.RESOLVED).length;
    return { total, pending, critical, resolved };
  }, [reports, dashboardStats]);

  const chartData = useMemo(() => {
    if (dashboardStats?.statusBreakdown) {
      return dashboardStats.statusBreakdown;
    }
    return [
      { name: t('status.pending'), value: reports.filter(r => r.status === REPORT_STATUS.PENDING).length, fill: '#f59e0b' },
      { name: t('status.inReview'), value: reports.filter(r => r.status === REPORT_STATUS.UNDER_REVIEW).length, fill: '#3b82f6' },
      { name: t('status.resolved'), value: reports.filter(r => r.status === REPORT_STATUS.RESOLVED).length, fill: '#22c55e' },
      { name: t('status.rejected'), value: reports.filter(r => r.status === REPORT_STATUS.REJECTED).length, fill: '#ef4444' }
    ];
  }, [reports, t, dashboardStats]);

  const handleStatusUpdate = async (reportId) => {
    if (newStatus) {
      const ok = await updateReportStatus(reportId, newStatus, `Status updated to ${newStatus}`);
      if (ok) {
        success(t('toast.reportUpdated'));
      }
      setShowStatusModal(null);
      setNewStatus('');
    }
  };

  const handleAssign = (reportId) => {
    if (assigneeId) {
      assignReport(reportId, parseInt(assigneeId));
      success('Report assigned successfully');
      setShowAssignModal(null);
      setAssigneeId('');
    }
  };

  const handleDeleteClick = (report) => {
    setReportToDelete(report);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = () => {
    if (reportToDelete) {
      deleteReport(reportToDelete.id);
      success('Report deleted successfully');
      setShowDeleteModal(false);
      setReportToDelete(null);
    }
  };

  const handlePageChange = (newPage) => {
    setPagination(newPage, pagination.pageSize);
  };

  const handlePageSizeChange = (newPageSize) => {
    setPagination(1, newPageSize);
  };

  return (
    <DashboardLayout role="admin">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6">{t('admin.dashboard')}</h1>

      {(loading || statsLoading) && (
        <div className="mb-4 text-sm text-gray-400">Loading data…</div>
      )}
      {storeError && (
        <div className="mb-4 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-2 rounded-lg">
          {storeError}
        </div>
      )}

      <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label={t('admin.totalReports')}
          value={stats.total}
          icon={Clock}
          color="blue"
        />
        <StatCard
          label={t('admin.pendingReports')}
          value={stats.pending}
          icon={Clock}
          color="amber"
        />
        <StatCard
          label={t('severity.critical')}
          value={stats.critical}
          icon={AlertTriangle}
          color="red"
        />
        <StatCard
          label={t('status.resolved')}
          value={stats.resolved}
          icon={CheckCircle}
          color="green"
        />
      </div>

      <div className="bg-dark-800/50 backdrop-blur-xl p-4 sm:p-6 rounded-2xl border border-white/10 mb-8">
        <h2 className="text-lg sm:text-xl font-semibold text-white mb-4">{t('admin.reportsManagement')}</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                labelStyle={{ color: '#fff' }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <FilterBar
        filters={filters}
        onFilterChange={setFilters}
        onClearFilters={clearFilters}
        showCategory={true}
        showDateFilter={true}
        showSearch={true}
      />

      <div className="bg-dark-800/50 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden mt-6">
        <div className="p-4 sm:p-6 border-b border-white/10">
          <h2 className="text-lg sm:text-xl font-semibold text-white">{t('admin.reportsSubtitle')} ({filteredReports.length})</h2>
        </div>

        {paginatedReports.length === 0 ? (
          <EmptyState
            title={t('observer.noReports')}
            description={t('observer.reportsSubtitle')}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">ID</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">{t('citizen.reportTitle')}</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">{t('status.pending')}</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">{t('citizen.severity')}</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">{t('citizen.category')}</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Assigned To</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {paginatedReports.map((report) => (
                  <tr key={report.id} className="hover:bg-white/5 transition-colors duration-200">
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-400">#{report.id}</td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="text-sm font-medium text-white max-w-xs truncate">{report.title}</div>
                      <div className="text-xs text-gray-400 max-w-xs truncate">{report.description}</div>
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={report.status} showIcon />
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <SeverityBadge severity={report.severity} showIcon />
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-300">{report.category}</td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {report.assignedTo ? `User #${report.assignedTo}` : 'Unassigned'}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                      {new Date(report.dateCreated).toLocaleDateString()}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setShowStatusModal(report.id)}
                          className="p-2 bg-accent-600/80 hover:bg-accent-500 rounded-lg transition-all duration-200 cursor-pointer hover:scale-105"
                          title="Update Status"
                        >
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                        </button>
                        <button
                          onClick={() => setShowAssignModal(report.id)}
                          className="p-2 bg-purple-600/80 hover:bg-purple-500 rounded-lg transition-all duration-200 cursor-pointer hover:scale-105"
                          title="Assign Observer"
                        >
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteClick(report)}
                          className="p-2 bg-red-600/80 hover:bg-red-500 rounded-lg transition-all duration-200 cursor-pointer hover:scale-105"
                          title="Delete Report"
                        >
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <Pagination
            currentPage={pagination.page}
            totalPages={totalPages}
            totalItems={filteredReports.length}
            pageSize={pagination.pageSize}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            pageSizeOptions={PAGINATION.PAGE_SIZE_OPTIONS}
          />
        )}
      </div>

      <Modal
        isOpen={!!showStatusModal}
        onClose={() => {
          setShowStatusModal(null);
          setNewStatus('');
        }}
        title="Update Report Status"
        footer={
          <>
            <button
              onClick={() => {
                setShowStatusModal(null);
                setNewStatus('');
              }}
              className="px-4 py-2 bg-dark-700 hover:bg-dark-600 text-white rounded-lg transition-colors cursor-pointer"
            >
              {t('common.cancel')}
            </button>
            <button
              onClick={() => handleStatusUpdate(showStatusModal)}
              className="px-4 py-2 bg-accent-600 hover:bg-accent-500 text-white rounded-lg transition-colors cursor-pointer"
            >
              Update
            </button>
          </>
        }
      >
        <select
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value)}
          className="w-full bg-dark-700 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500/50 transition-all cursor-pointer"
        >
          <option value="">Select Status</option>
          {Object.values(REPORT_STATUS).map(status => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </Modal>

      <Modal
        isOpen={!!showAssignModal}
        onClose={() => {
          setShowAssignModal(null);
          setAssigneeId('');
        }}
        title="Assign Report to Observer"
        footer={
          <>
            <button
              onClick={() => {
                setShowAssignModal(null);
                setAssigneeId('');
              }}
              className="px-4 py-2 bg-dark-700 hover:bg-dark-600 text-white rounded-lg transition-colors cursor-pointer"
            >
              {t('common.cancel')}
            </button>
            <button
              onClick={() => handleAssign(showAssignModal)}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors cursor-pointer"
            >
              Assign
            </button>
          </>
        }
      >
        <select
          value={assigneeId}
          onChange={(e) => setAssigneeId(e.target.value)}
          className="w-full bg-dark-700 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all cursor-pointer"
        >
          <option value="">Select Observer</option>
          {observers.map(obs => (
            <option key={obs.id} value={obs.id}>{obs.name}</option>
          ))}
        </select>
      </Modal>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setReportToDelete(null);
        }}
        title="Confirm Delete"
        footer={
          <>
            <button
              onClick={() => {
                setShowDeleteModal(false);
                setReportToDelete(null);
              }}
              className="px-4 py-2 bg-dark-700 hover:bg-dark-600 text-white rounded-lg transition-colors cursor-pointer"
            >
              {t('common.cancel')}
            </button>
            <button
              onClick={handleConfirmDelete}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors cursor-pointer"
            >
              Delete
            </button>
          </>
        }
      >
        <p className="text-gray-300">
          Are you sure you want to delete the report "{reportToDelete?.title}"? This action cannot be undone.
        </p>
      </Modal>
    </DashboardLayout>
  );
}

export default Admin;
