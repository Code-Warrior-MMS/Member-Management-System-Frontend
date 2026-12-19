import React, { useEffect, useState } from 'react';
import { Search, UserPlus, X } from 'lucide-react';
import { Layout } from '../../../shared/components/Layout';
import { AuthUser, useAuth, UserRole } from '../context/AuthContext';

interface ListedUser extends AuthUser {
  lastLogin: string | null;
}

const ROLE_STYLES: Record<UserRole, string> = {
  ADMIN_APPROVER: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  FINANCE_OFFICER: 'bg-slate-100 text-slate-700 border-slate-200',
  MEMBER: 'bg-slate-50 text-slate-600 border-slate-200',
};

function formatLastLogin(value: string | null) {
  if (!value) return { date: 'Never', time: '' };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return { date: '—', time: '' };
  const date = d.toISOString().slice(0, 10);
  const time = `${d.toISOString().slice(11, 16)} UTC`;
  return { date, time };
}

export const RoleManagementPage: React.FC = () => {
  const { token, apiBaseUrl } = useAuth();
  const [users, setUsers] = useState<ListedUser[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitePassword, setInvitePassword] = useState('Warrior@2026');
  const [inviteRole, setInviteRole] = useState<UserRole>('MEMBER');
  const [inviteBusy, setInviteBusy] = useState(false);

  const [editingUser, setEditingUser] = useState<ListedUser | null>(null);
  const [editingRole, setEditingRole] = useState<UserRole>('MEMBER');

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${apiBaseUrl}/api/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load users');
      setUsers(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdate = async (userId: number, patch: { role?: UserRole; isActive?: boolean }) => {
    try {
      const res = await fetch(`${apiBaseUrl}/api/users/${userId}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.message || 'Update failed');
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...updated } : u)));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteBusy(true);
    setError('');
    try {
      const regRes = await fetch(`${apiBaseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: inviteName,
          email: inviteEmail,
          password: invitePassword,
        }),
      });
      const regData = await regRes.json();
      if (!regRes.ok) throw new Error(regData.message || 'Failed to create user');

      if (inviteRole !== 'MEMBER' && regData.user?.id) {
        await handleUpdate(regData.user.id, { role: inviteRole });
      }

      setInviteOpen(false);
      setInviteName('');
      setInviteEmail('');
      setInvitePassword('Warrior@2026');
      setInviteRole('MEMBER');
      await fetchUsers();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setInviteBusy(false);
    }
  };

  const filtered = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Layout serviceLabel="auth-service">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Role-Based Access Control (RBAC)
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage system staff accounts, assigned service roles, and account lock states.
            </p>
          </div>
          <button
            onClick={() => setInviteOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            Invite Staff User
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {error}
          </div>
        )}

        {/* Search Bar Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name or email..."
              className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition"
            />
          </div>
          <div className="text-xs font-medium text-slate-500">
            Showing {filtered.length} system {filtered.length === 1 ? 'user' : 'users'}
          </div>
        </div>

        {/* Users Table Card */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Name</th>
                <th className="py-3.5 px-5">Email</th>
                <th className="py-3.5 px-5">Assigned Role</th>
                <th className="py-3.5 px-5">Account Status</th>
                <th className="py-3.5 px-5">Last Login</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    Loading users...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No matching users found.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const login = formatLastLogin(u.lastLogin);
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-5 font-semibold text-slate-900">{u.fullName}</td>
                      <td className="py-4 px-5 text-slate-600">{u.email}</td>
                      <td className="py-4 px-5">
                        <select
                          value={u.role}
                          onChange={(e) => handleUpdate(u.id, { role: e.target.value as UserRole })}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 ${ROLE_STYLES[u.role]}`}
                        >
                          <option value="ADMIN_APPROVER">ADMIN_APPROVER</option>
                          <option value="FINANCE_OFFICER">FINANCE_OFFICER</option>
                          <option value="MEMBER">MEMBER</option>
                        </select>
                      </td>
                      <td className="py-4 px-5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              u.isActive ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                          {u.isActive ? 'Active' : 'Locked'}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-xs text-slate-500 leading-snug">
                        <div>{login.date}</div>
                        {login.time && <div>{login.time}</div>}
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setEditingUser(u);
                              setEditingRole(u.role);
                            }}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                          >
                            Edit Role
                          </button>
                          <button
                            onClick={() => handleUpdate(u.id, { isActive: !u.isActive })}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                              u.isActive
                                ? 'border-rose-200 bg-white hover:bg-rose-50 text-rose-700'
                                : 'border-emerald-200 bg-white hover:bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {u.isActive ? 'Deactivate' : 'Unlock'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Staff User Modal */}
      {inviteOpen && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Invite Staff User</h2>
              <button
                onClick={() => setInviteOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleInviteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  placeholder="Tigist Bekele"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  placeholder="tigist@codewarrior.org"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Temporary Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={invitePassword}
                  onChange={(e) => setInvitePassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  <option value="ADMIN_APPROVER">ADMIN_APPROVER</option>
                  <option value="FINANCE_OFFICER">FINANCE_OFFICER</option>
                  <option value="MEMBER">MEMBER</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setInviteOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={inviteBusy}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg"
                >
                  {inviteBusy ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Edit Role</h2>
              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 mb-3">
              Update role for <span className="font-semibold text-slate-900">{editingUser.fullName}</span>
            </p>
            <select
              value={editingRole}
              onChange={(e) => setEditingRole(e.target.value as UserRole)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white mb-5"
            >
              <option value="ADMIN_APPROVER">ADMIN_APPROVER</option>
              <option value="FINANCE_OFFICER">FINANCE_OFFICER</option>
              <option value="MEMBER">MEMBER</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  await handleUpdate(editingUser.id, { role: editingRole });
                  setEditingUser(null);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
              >
                Save Role
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};
