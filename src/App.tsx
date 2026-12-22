import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './shared/components/Layout';
import { AuthProvider, LoginPage, RoleManagementPage, useAuth } from './features/auth';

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

const RegisterPlaceholder: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
    <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm">
      <h1 className="text-xl font-bold text-slate-900">Online Member Registration</h1>
      <p className="text-sm text-slate-500 mt-2">
        This page will be implemented by Member 2 (<code>registration-service</code>).
      </p>
      <a
        href="/login"
        className="inline-block mt-6 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition"
      >
        Back to Sign In
      </a>
    </div>
  </div>
);

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPlaceholder />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPlaceholder />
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
