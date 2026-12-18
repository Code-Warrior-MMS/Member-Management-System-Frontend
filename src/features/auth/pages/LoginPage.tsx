import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  FileText,
  Info,
  Lock,
  Mail,
  QrCode,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      {/* Left Branding Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-[#0B1220] text-white p-14">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight leading-tight">Code Warrior</div>
            <div className="text-[11px] font-medium tracking-wider text-slate-400 uppercase mt-0.5">
              Member Management System
            </div>
          </div>
        </div>

        <div className="space-y-5 max-w-md my-auto py-12">
          <h1 className="text-4xl font-bold leading-[1.15] tracking-tight">
            Digital Membership Lifecycle Platform
          </h1>
          <p className="text-slate-400 text-[15px] leading-relaxed">
            Manage registrations, role-based approvals, digital QR credentials, and fee renewals
            in one unified workspace.
          </p>
        </div>

        <ul className="space-y-4">
          <li className="flex items-center gap-3.5">
            <span className="w-9 h-9 rounded-full bg-blue-500/15 border border-blue-500/20 flex items-center justify-center shrink-0">
              <QrCode className="w-4 h-4 text-blue-400" />
            </span>
            <span className="text-sm font-medium text-slate-200">
              Online Registration &amp; QR ID
            </span>
          </li>
          <li className="flex items-center gap-3.5">
            <span className="w-9 h-9 rounded-full bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </span>
            <span className="text-sm font-medium text-slate-200">
              Automated Approvals &amp; Renewals
            </span>
          </li>
          <li className="flex items-center gap-3.5">
            <span className="w-9 h-9 rounded-full bg-amber-500/15 border border-amber-500/20 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 text-amber-400" />
            </span>
            <span className="text-sm font-medium text-slate-200">
              Sandbox Fee Payments &amp; Reports
            </span>
          </li>
        </ul>
      </div>

      {/* Right Sign-In Panel */}
      <div className="flex items-center justify-center p-8 sm:p-14 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-base font-bold text-slate-900">Code Warrior</div>
              <div className="text-[11px] font-medium tracking-wider text-slate-500 uppercase">
                Member Management System
              </div>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Sign in to your account
          </h2>
          <p className="text-sm text-slate-500 mt-1.5">
            Enter your credentials to access Code Warrior MMS.
          </p>

          {error && (
            <div className="mt-5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {error}
            </div>
          )}

          {notice && (
            <div className="mt-5 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm">
              {notice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@codewarrior.org"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() =>
                  setNotice(
                    'Password reset is managed by an administrator in this version. Contact admin@codewarrior.org.',
                  )
                }
                className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm rounded-lg shadow-sm transition"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Supported RBAC Demo Roles Box */}
          <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-start gap-2.5">
              <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
              <div className="text-xs leading-relaxed text-slate-600">
                <div className="font-semibold text-slate-800 mb-0.5">
                  Supported RBAC Demo Roles
                </div>
                Sign in routes automatically by role:{' '}
                <span className="font-semibold text-slate-800">Member</span>,{' '}
                <span className="font-semibold text-slate-800">Admin Approver</span>, or{' '}
                <span className="font-semibold text-slate-800">Finance Officer</span>.
                <div className="mt-1.5 text-[11px] text-slate-500">
                  Demo: <code className="text-slate-700">admin@codewarrior.org</code> /{' '}
                  <code className="text-slate-700">Warrior@2026</code>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-7 pt-5 border-t border-slate-200 text-center text-sm text-slate-500">
            New member?{' '}
            <Link to="/register" className="font-semibold text-blue-600 hover:text-blue-700 hover:underline">
              Register online
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
