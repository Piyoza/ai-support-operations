import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { useSocket } from './hooks/useSocket';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

import UserDashboard from './pages/user/UserDashboard';
import SubmitRequestPage from './pages/user/SubmitRequestPage';
import MyRequestsPage from './pages/user/MyRequestsPage';
import EvidencePage from './pages/user/EvidencePage';
import ReportsPage from './pages/user/ReportsPage';
import ProfilePage from './pages/user/ProfilePage';
import Chatbot from './pages/Chatbot';
import ProjectsPage from './pages/ProjectsPage';
import HandoverPage from './pages/HandoverPage';
import RequestDetailPage from './pages/shared/RequestDetailPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRequestsPage from './pages/admin/AdminRequestsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminAIInsightsPage from './pages/admin/AdminAIInsightsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

function SocketListener() {
  useSocket();
  return null;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <SocketListener />
            <Routes>
              <Route path="/" element={<HomeRedirect />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/admin/login" element={<Navigate to="/login?portal=admin" replace />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/admin/register" element={<Navigate to="/register?portal=admin" replace />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/dashboard" element={<UserDashboard />} />
                  <Route path="/submit" element={<SubmitRequestPage />} />
                  <Route path="/requests" element={<MyRequestsPage />} />
                  <Route path="/requests/:id" element={<RequestDetailPage />} />
                  <Route path="/chatbot" element={<Chatbot />} />
                  <Route path="/projects" element={<ProjectsPage />} />
                  <Route path="/handover" element={<HandoverPage />} />
                  <Route path="/evidence" element={<EvidencePage />} />
                  <Route path="/reports" element={<ReportsPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute adminOnly />}>
                <Route element={<DashboardLayout admin />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/admin/requests" element={<AdminRequestsPage />} />
                  <Route path="/admin/requests/:id" element={<RequestDetailPage admin />} />
                  <Route path="/admin/users" element={<AdminUsersPage />} />
                  <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
                  <Route path="/admin/reports" element={<AdminReportsPage />} />
                  <Route path="/admin/ai" element={<AdminAIInsightsPage />} />
                  <Route path="/admin/settings" element={<AdminSettingsPage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
