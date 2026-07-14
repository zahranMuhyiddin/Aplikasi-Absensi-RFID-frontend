import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Rss,
  CheckSquare,
  FileText,
  Activity,
  Bell,
  Settings,
  ChevronDown,
  ChevronRight,
  LogOut,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const [isMasterOpen, setIsMasterOpen] = useState(true);

  const handleLogout = async () => {
    if (window.confirm('Apakah Anda yakin ingin keluar dari sistem?')) {
      await logout();
    }
  };

  const menuItems = [
    {
      to: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      roles: ['administrator', 'teacher', 'student', 'headmaster'],
    },
  ];

  const rfidMenuItems = [
    {
      to: '/rfid',
      label: 'RFID Management',
      icon: Rss,
      roles: ['administrator'],
    },
  ];

  const attendanceMenuItems = [
    {
      to: '/attendance',
      label: 'Absensi Siswa',
      icon: CheckSquare,
      roles: ['administrator', 'teacher', 'student', 'headmaster'],
    },
  ];

  const reportMenuItems = [
    {
      to: '/reports',
      label: 'Laporan',
      icon: FileText,
      roles: ['administrator', 'teacher', 'headmaster'],
    },
  ];

  const monitorMenuItems = [
    {
      to: '/monitoring',
      label: 'Monitoring Device',
      icon: Activity,
      roles: ['administrator', 'headmaster'],
    },
  ];

  const notificationMenuItems = [
    {
      to: '/notifications',
      label: 'Notifikasi',
      icon: Bell,
      roles: ['administrator', 'teacher', 'student', 'headmaster'],
    },
  ];

  const settingsMenuItems = [
    {
      to: '/settings',
      label: 'Pengaturan',
      icon: Settings,
      roles: ['administrator'],
    },
  ];

  const filterMenuByRole = (items: typeof menuItems) => {
    if (!user) return [];
    return items.filter((item) => item.roles.includes(user.role));
  };

  return (
    <aside
      className={`fixed top-0 bottom-0 left-0 z-30 w-64 bg-slate-900 text-slate-100 border-r border-slate-800 flex flex-col justify-between transition-transform duration-300 transform lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div>
        {/* Sidebar Header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800 justify-between">
          <Link to="/" className="flex items-center space-x-2.5" onClick={onClose}>
            <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-bold text-base tracking-tight text-white">IoT Attendance</span>
          </Link>
        </div>

        {/* User Quick Info */}
        {user && (
          <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/40">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm uppercase ring-2 ring-indigo-500/20">
                {user.full_name?.charAt(0) || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-200 truncate">{user.full_name}</p>
                <p className="text-xs text-slate-400 capitalize truncate">{user.role}</p>
              </div>
            </div>
          </div>
        )}

        {/* Sidebar Menu Navigation */}
        <nav className="px-4 py-6 space-y-1.5 overflow-y-auto max-h-[calc(100vh-14rem)]">
          {filterMenuByRole(menuItems).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}

          {/* Master Data Dropdown (Only for administrators or teachers) */}
          {(user?.role === 'administrator' || user?.role === 'teacher') && (
            <div className="space-y-1">
              <button
                onClick={() => setIsMasterOpen(!isMasterOpen)}
                className="w-full flex items-center justify-between px-3 py-2.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-xl text-sm font-medium transition-all"
              >
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 flex-shrink-0" />
                  <span>Master Data</span>
                </div>
                {isMasterOpen ? (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-500" />
                )}
              </button>

              {isMasterOpen && (
                <div className="pl-9 space-y-1 pr-1">
                  <NavLink
                    to="/students"
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                        isActive ? 'text-indigo-400 font-semibold bg-slate-800/30' : 'text-slate-400 hover:text-slate-200'
                      }`
                    }
                  >
                    <span>Siswa</span>
                  </NavLink>
                  {user?.role === 'administrator' && (
                    <NavLink
                      to="/teachers"
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          isActive ? 'text-indigo-400 font-semibold bg-slate-800/30' : 'text-slate-400 hover:text-slate-200'
                        }`
                      }
                    >
                      <span>Guru</span>
                    </NavLink>
                  )}
                  <NavLink
                    to="/classes"
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                        isActive ? 'text-indigo-400 font-semibold bg-slate-800/30' : 'text-slate-400 hover:text-slate-200'
                      }`
                    }
                  >
                    <span>Kelas</span>
                  </NavLink>
                  <NavLink
                    to="/subjects"
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                        isActive ? 'text-indigo-400 font-semibold bg-slate-800/30' : 'text-slate-400 hover:text-slate-200'
                      }`
                    }
                  >
                    <span>Mata Pelajaran</span>
                  </NavLink>
                </div>
              )}
            </div>
          )}

          {/* RFID Menu */}
          {filterMenuByRole(rfidMenuItems).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}

          {/* Attendance Menu */}
          {filterMenuByRole(attendanceMenuItems).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}

          {/* Laporan Menu */}
          {filterMenuByRole(reportMenuItems).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}

          {/* Monitoring Menu */}
          {filterMenuByRole(monitorMenuItems).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}

          {/* Notifikasi Menu */}
          {filterMenuByRole(notificationMenuItems).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}

          {/* Settings Menu */}
          {filterMenuByRole(settingsMenuItems).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Logout Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20">
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          <span>Keluar Sesi</span>
        </button>
      </div>
    </aside>
  );
};
