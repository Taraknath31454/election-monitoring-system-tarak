import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useTranslation } from "react-i18next";
import { ROLE_LABELS } from "../constants";
import { Home, LogOut, Shield, Menu, X } from "lucide-react";

/**
 * DashboardLayout Component
 * Provides the layout structure for all dashboard pages with mobile-responsive sidebar
 * @param {ReactNode} children - Child components
 * @param {string} role - Current user's role
 */
function DashboardLayout({ children, role }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { t } = useTranslation();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const menuItems = {
    admin: [
      { name: t('dashboard.dashboard'), path: "/admin", icon: Home },
    ],
    citizen: [
      { name: t('dashboard.dashboard'), path: "/citizen", icon: Home },
    ],
    observer: [
      { name: t('dashboard.dashboard'), path: "/observer", icon: Home },
    ],
    analyst: [
      { name: t('dashboard.dashboard'), path: "/analyst", icon: Home },
    ],
  };

  const handleLogout = () => {
    logout();
    navigate("/");
    setIsMobileSidebarOpen(false);
  };

  const roleColors = {
    admin: 'from-red-500 to-orange-500',
    citizen: 'from-green-500 to-emerald-500',
    observer: 'from-blue-500 to-cyan-500',
    analyst: 'from-purple-500 to-pink-500',
  };

  const getRoleColor = (role) => roleColors[role] || 'from-gray-500 to-gray-600';

  const isActivePath = (path) => location.pathname === path;

  return (
    <div className="flex min-h-screen bg-dark-950 text-white">
      {/* Mobile Overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-64 bg-dark-800/50 backdrop-blur-xl border-r border-white/10 flex flex-col
          transform transition-transform duration-300 ease-in-out
          ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getRoleColor(role)} flex items-center justify-center`}>
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold capitalize text-white">
                {role}
              </h2>
              <p className="text-xs text-gray-400">{t('dashboard.panel')}</p>
            </div>
          </div>
          {user && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${getRoleColor(role)} flex items-center justify-center text-sm font-bold`}>
                  {(user.fullName || user.email || 'U').charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{user.fullName || user.email}</p>
                  <p className="text-xs text-gray-400 truncate">{ROLE_LABELS[user.role]}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems[role]?.map((item, index) => (
            <Link
              key={index}
              to={item.path}
              onClick={() => setIsMobileSidebarOpen(false)}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group cursor-pointer
                ${isActivePath(item.path)
                  ? 'bg-white/10 text-white'
                  : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }
              `}
            >
              <div className={`
                w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200
                ${isActivePath(item.path)
                  ? 'bg-gradient-to-br from-primary-500 to-orange-500'
                  : 'bg-dark-700/50 group-hover:bg-gradient-to-br group-hover:from-primary-500 group-hover:to-orange-500'
                }
              `}>
                <item.icon className="w-4 h-4" />
              </div>
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        {/* Logout Section */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-gray-300 hover:bg-red-500/10 hover:text-red-400 rounded-xl transition-all duration-200 group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-dark-700/50 flex items-center justify-center group-hover:bg-red-500/20 transition-all duration-200">
              <LogOut className="w-4 h-4" />
            </div>
            <span className="font-medium">{t('dashboard.logout')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-dark-950 min-w-0">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between p-4 border-b border-white/10 bg-dark-800/50 backdrop-blur-xl sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${getRoleColor(role)} flex items-center justify-center`}>
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold capitalize">{role}</span>
          </div>
          <button
            onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
            className="p-2 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
            aria-label="Toggle menu"
          >
            {isMobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Top gradient bar (desktop only) */}
        <div className="hidden lg:block fixed top-0 left-64 right-0 h-1 bg-gradient-to-r from-primary-500 via-accent-500 to-purple-500 z-30" />

        <div className="p-4 sm:p-6 lg:p-8 pt-6 lg:pt-8">
          {children}
        </div>
      </main>
    </div>
  );
}

export default DashboardLayout;
