import { type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  ClipboardCheck,
  CreditCard,
  LayoutGrid,
  LogOut,
  QrCode,
  Shield,
  Tag,
  Users,
} from 'lucide-react';
import { useAuth } from '../../features/auth/context/AuthContext';

interface LayoutProps {
  children: ReactNode;
  serviceLabel?: string;
}

export const Layout = ({ children, serviceLabel = 'mms-portal' }: LayoutProps) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid, ready: true, roles: ['MEMBER', 'ADMIN_APPROVER', 'FINANCE_OFFICER'] },
    { to: '/dashboard', label: 'Approvals', icon: ClipboardCheck, ready: false, roles: ['ADMIN_APPROVER'] },
    { to: '/members', label: 'Members', icon: Users, ready: true, roles: ['ADMIN_APPROVER', 'FINANCE_OFFICER'] },
    { to: '/my-id', label: 'My Digital ID', icon: QrCode, ready: true, roles: ['MEMBER'] },
    { to: '/dashboard', label: 'Plans & Fees', icon: Tag, ready: false, roles: ['MEMBER', 'ADMIN_APPROVER', 'FINANCE_OFFICER'] },
    { to: '/dashboard', label: 'Payments', icon: CreditCard, ready: false, roles: ['MEMBER', 'ADMIN_APPROVER', 'FINANCE_OFFICER'] },
    { to: '/dashboard', label: 'Reports', icon: BarChart3, ready: false, roles: ['ADMIN_APPROVER', 'FINANCE_OFFICER'] },
    { to: '/dashboard', label: 'Notifications', icon: Bell, ready: false, roles: ['MEMBER', 'ADMIN_APPROVER', 'FINANCE_OFFICER'] },
    { to: '/admin/roles', label: 'Role Access', icon: Shield, ready: true, roles: ['ADMIN_APPROVER'] },
  ];

  const roleBadgeLabel =
    user?.role === 'ADMIN_APPROVER'
      ? 'ADMIN'
      : user?.role === 'FINANCE_OFFICER'
        ? 'FINANCE'
        : 'MEMBER';

  const initials = (user?.fullName || 'CW')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Left Deep Navy Sidebar */}
      <aside className="w-60 bg-[#0B1220] text-slate-100 flex flex-col shrink-0">
        <div className="px-5 py-5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold tracking-tight text-white leading-tight truncate">
              Code Warrior
            </div>
            <div className="text-[11px] text-slate-400 leading-tight mt-0.5">MMS Admin</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-1">
          {navItems
            .filter((item) => user && item.roles.includes(user.role))
            .map((item) => {
              const Icon = item.icon;
              const isActive = item.ready && location.pathname === item.to;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  title={item.ready ? item.label : `${item.label} (coming from team module)`}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : item.ready
                        ? 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
        </nav>

        <div className="px-5 py-4 border-t border-slate-800/80 text-[11px] text-slate-400">
          Code Warrior MMS v1.0
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top White Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
          <div className="text-xs font-medium text-slate-500 font-mono">{serviceLabel}</div>

          <div className="flex items-center gap-4">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">
              {roleBadgeLabel}
            </span>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center justify-center">
                {initials}
              </div>
              <span className="text-sm font-medium text-slate-800 hidden sm:inline">
                {user?.fullName}
              </span>
            </div>

            <button
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};
