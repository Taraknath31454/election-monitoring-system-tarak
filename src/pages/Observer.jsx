import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import DashboardLayout from "../layouts/DashboardLayout";
import { useReportStore } from "../store/reportStore";
import StatCard from "../components/ui/StatCard";
import SeverityBadge from "../components/ui/SeverityBadge";
import { AlertTriangle, CheckCircle, Eye, BarChart3 } from "lucide-react";

function Observer() {
  const { t } = useTranslation();
  const { reports, fetchReports, loading, error: storeError } = useReportStore();

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const stats = useMemo(() => {
    const total = reports.length;
    const critical = reports.filter(r => r.severity === 'CRITICAL' || r.severity === 'HIGH').length;
    const resolved = reports.filter(r => r.status === 'RESOLVED').length;
    const activeStations = new Set(reports.map(r => r.location).filter(Boolean)).size;
    return { total, critical, resolved, activeStations };
  }, [reports]);

  const recentReports = useMemo(() => {
    return [...reports]
      .sort((a, b) => new Date(b.dateCreated || 0) - new Date(a.dateCreated || 0))
      .slice(0, 6);
  }, [reports]);

  const timeAgo = (dateString) => {
    if (!dateString) return '';
    const diff = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  return (
    <DashboardLayout role="observer">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6">{t("observer.dashboard")}</h1>

      {(loading) && (
        <div className="mb-4 text-sm text-gray-400">Loading data…</div>
      )}
      {storeError && (
        <div className="mb-4 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-2 rounded-lg">
          {storeError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard label={t("observer.anomaliesReported")} value={stats.total} icon={AlertTriangle} color="amber" />
        <StatCard label={t("observer.fairnessScore")} value={`${Math.max(0, 100 - stats.critical * 5)}%`} icon={CheckCircle} color="green" />
        <StatCard label="Active Stations" value={stats.activeStations || 0} icon={Eye} color="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-dark-800/50 backdrop-blur-xl p-4 sm:p-6 rounded-2xl border border-white/10">
          <h2 className="text-lg sm:text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-accent-500" />
            Station Status Overview
          </h2>
          <div className="space-y-4">
            {[
              { label: "Fully Operational", value: Math.max(0, stats.activeStations - stats.critical), pct: Math.max(0, 100 - (stats.critical / Math.max(1, stats.activeStations)) * 100), color: "from-green-500 to-emerald-500" },
              { label: "Minor Issues", value: Math.max(0, stats.total - stats.critical - stats.resolved), pct: Math.max(0, ((stats.total - stats.critical - stats.resolved) / Math.max(1, stats.total)) * 100), color: "from-yellow-500 to-amber-500" },
              { label: "Critical Issues", value: stats.critical, pct: Math.max(0, (stats.critical / Math.max(1, stats.total)) * 100), color: "from-red-500 to-orange-500" },
            ].map((item) => (
              <div key={item.label} className="group">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">{item.label}</span>
                  <span className="text-gray-400">{item.value} stations</span>
                </div>
                <div className="h-2 bg-dark-700/50 rounded-full overflow-hidden">
                  <div className={"h-full bg-gradient-to-r " + item.color + " rounded-full transition-all duration-500 group-hover:brightness-110"} style={{ width: item.pct + "%" }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-dark-800/50 backdrop-blur-xl p-4 sm:p-6 rounded-2xl border border-white/10">
          <h2 className="text-lg sm:text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-primary-500" />
            Recent Anomalies
          </h2>
          <div className="space-y-3">
            {recentReports.length === 0 ? (
              <p className="text-sm text-gray-400">No recent anomalies.</p>
            ) : (
              recentReports.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-dark-700/30 rounded-xl border border-white/5 hover:border-white/10 transition-colors cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-white">{item.title}</p>
                    <p className="text-xs text-gray-400">{timeAgo(item.dateCreated)}</p>
                  </div>
                  <SeverityBadge severity={item.severity} showIcon={false} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Observer;
