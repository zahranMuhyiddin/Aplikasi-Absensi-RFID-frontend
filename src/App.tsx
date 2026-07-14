import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { PublicRoute } from './routes/PublicRoute';
import { DashboardLayout } from './layouts/DashboardLayout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Unauthorized } from './pages/Unauthorized';
import { NotFound } from './pages/NotFound';
import { StudentsPage } from './pages/Students';
import { TeachersPage } from './pages/Teachers';
import { ClassesPage } from './pages/Classes';
import { SubjectsPage } from './pages/Subjects';
import { RFIDPage } from './pages/RFID';
import { AttendancePage } from './pages/Attendance';
import { MonitoringPage } from './pages/Monitoring';
import { NotificationsPage } from './pages/Notifications';
import { ReportsPage } from './pages/Reports';
import { SettingsPage } from './pages/Settings';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          {/* Protected Dashboard Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            {/* Redirect root to dashboard */}
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />

            {/* Master Data Routes */}
            <Route path="students" element={<StudentsPage />} />
            <Route
              path="teachers"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'headmaster']}>
                  <TeachersPage />
                </ProtectedRoute>
              }
            />
            <Route path="classes" element={<ClassesPage />} />
            <Route path="subjects" element={<SubjectsPage />} />

            {/* RFID Route */}
            <Route
              path="rfid"
              element={
                <ProtectedRoute allowedRoles={['administrator']}>
                  <RFIDPage />
                </ProtectedRoute>
              }
            />

            {/* Attendance Route */}
            <Route path="attendance" element={<AttendancePage />} />

            {/* Reports Route */}
            <Route
              path="reports"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'teacher', 'headmaster']}>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />

            {/* Monitoring Route */}
            <Route
              path="monitoring"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'headmaster']}>
                  <MonitoringPage />
                </ProtectedRoute>
              }
            />

            {/* Notifications Route */}
            <Route path="notifications" element={<NotificationsPage />} />

            {/* Settings Route */}
            <Route
              path="settings"
              element={
                <ProtectedRoute allowedRoles={['administrator']}>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />

            {/* Error & Fallbacks inside dashboard */}
            <Route path="unauthorized" element={<Unauthorized />} />
          </Route>

          {/* Global Fallback for unmatched URLs */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
