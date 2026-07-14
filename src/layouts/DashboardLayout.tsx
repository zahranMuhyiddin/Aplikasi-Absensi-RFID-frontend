import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { connectSocket, disconnectSocket } from '../socket/socket';

export const DashboardLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    // Automatically connect Socket.IO when entering the dashboard
    connectSocket();

    return () => {
      // Disconnect on layout unmount
      disconnectSocket();
    };
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      {/* Mobile Drawer Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-20 lg:hidden"
          onClick={closeSidebar}
        ></div>
      )}

      {/* Main Layout Area */}
      <div className="lg:pl-64">
        {/* Top Header Navbar */}
        <Navbar onMenuClick={toggleSidebar} />

        {/* Dynamic Nested Content */}
        <main className="pt-16 p-6 min-h-[calc(100vh-4rem)] max-w-7xl mx-auto animate-in fade-in duration-300">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
