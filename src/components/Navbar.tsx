import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getSocket } from '../socket/socket';
import { useNotifications } from '../hooks/useNotifications';
import { Link } from 'react-router-dom';
import { Menu, Bell, User as UserIcon, Shield, Globe, Cpu, LogOut, CheckCircle, XCircle } from 'lucide-react';

interface NavbarProps {
  onMenuClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const [socketConnected, setSocketConnected] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  useEffect(() => {
    const socket = getSocket();
    setSocketConnected(socket.connected);

    const onConnect = () => setSocketConnected(true);
    const onDisconnect = () => setSocketConnected(false);

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, []);

  const handleLogoutClick = async () => {
    if (window.confirm('Apakah Anda yakin ingin keluar?')) {
      await logout();
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 fixed top-0 right-0 left-0 lg:left-64 z-20 flex items-center justify-between px-6 shadow-sm">
      {/* Left items: Mobile Menu toggle & Title */}
      <div className="flex items-center space-x-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:block">
          <p className="text-xs text-slate-400 font-medium">IoT School Attendance System</p>
          <p className="text-sm font-bold text-slate-800 tracking-tight">Portal Manajemen Absensi</p>
        </div>
      </div>

      {/* Right items: Statuses, Notification bell, profile */}
      <div className="flex items-center space-x-4">
        {/* Status Indicators */}
        <div className="hidden md:flex items-center space-x-3.5 pr-2 border-r border-slate-200">
          {/* Socket.IO Realtime Status */}
          <div className="flex items-center space-x-1.5 px-2 py-1 rounded-full bg-slate-50 border border-slate-100">
            <span className={`w-2 h-2 rounded-full ${socketConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-400'}`}></span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              {socketConnected ? 'Realtime: On' : 'Realtime: Off'}
            </span>
          </div>

          {/* API Endpoint status */}
          <div className="flex items-center space-x-1.5 px-2 py-1 rounded-full bg-slate-50 border border-slate-100">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">API: Connected</span>
          </div>
        </div>

        {/* Notifications Icon (Direct link) */}
        <Link
          to="/notifications"
          className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors relative cursor-pointer"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 bg-rose-500 text-white text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center ring-2 ring-white">
              {unreadCount}
            </span>
          )}
        </Link>

        {/* User Dropdown Profile Menu */}
        {user && (
          <div className="relative">
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center space-x-2 p-1.5 hover:bg-slate-50 rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-100"
            >
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                {user.full_name?.charAt(0) || 'U'}
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-slate-700 max-w-[120px] truncate">
                {user.full_name}
              </span>
            </button>

            {showUserDropdown && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowUserDropdown(false)}
                ></div>
                <div className="absolute right-0 mt-2.5 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl z-20 py-2.5 animate-in fade-in slide-in-from-top-3 duration-150">
                  <div className="px-4 py-2 border-b border-slate-100 pb-2.5 mb-2">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">User Profile</p>
                    <p className="text-sm font-bold text-slate-800 truncate">{user.full_name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.username}</p>
                  </div>

                  <div className="px-2 space-y-0.5">
                    <div className="flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
                      <Shield className="w-4 h-4 text-slate-400" />
                      <span className="capitalize">Role: {user.role}</span>
                    </div>

                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        handleLogoutClick();
                      }}
                      className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Keluar Sesi</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
