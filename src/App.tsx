import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './shared/components/Layout';
import { AuthProvider, LoginPage, RoleManagementPage, useAuth } from './features/auth';
import {
  MemberIdCardPage,
  MembersDirectoryPage,
  RegistrationPage,
} from './features/registration';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const DashboardPlaceholder: React.FC = () => {
  const { user } = useAuth();
  return (
    <Layout>
      <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.fullName}</h1>
        <p className="text-sm text-slate-600 mt-2">
          You are signed in with role <span className="font-semibold">{user?.role}</span>.
          Other team members&apos; modules (Registration, Approvals, Plans &amp; Fees, Payments, Reports)
          will plug into this dashboard shell.
        </p>
      </div>
    </Layout>
  );
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegistrationPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPlaceholder />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-id"
            element={
              <ProtectedRoute>
                <MemberIdCardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/members"
            element={
              <ProtectedRoute>
                <MembersDirectoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/roles"
            element={
              <ProtectedRoute>
                <RoleManagementPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
