import React, { useEffect, useState } from 'react';
import { QrCode, Search, X } from 'lucide-react';
import { Layout } from '../../../shared/components/Layout';
import { useAuth } from '../../auth';
import { DigitalIdCard } from '../components/DigitalIdCard';
import {
  MemberProfile,
  QrCardResponse,
  REGISTRATION_API_URL,
  STATUS_BADGE_STYLES,
  formatDate,
  formatTierLabel,
} from '../types';

export const MembersDirectoryPage: React.FC = () => {
  const { token, user } = useAuth();
  const [members, setMembers] = useState<MemberProfile[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [tierFilter, setTierFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCard, setSelectedCard] = useState<QrCardResponse | null>(null);
  const [loadingCard, setLoadingCard] = useState(false);

  const isStaff = user?.role === 'ADMIN_APPROVER' || user?.role === 'FINANCE_OFFICER';

  const fetchMembers = async () => {
    if (!token || !isStaff) return;
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (tierFilter) params.set('tier', tierFilter);
      if (search.trim()) params.set('q', search.trim());

      const qs = params.toString();
      const res = await fetch(`${REGISTRATION_API_URL}/api/members${qs ? `?${qs}` : ''}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to load members directory');
      }
      const data: MemberProfile[] = await res.json();
      setMembers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [token, statusFilter, tierFilter]);

  const handleOpenQrCard = async (memberId: string) => {
    if (!token) return;
    setLoadingCard(true);
    try {
      const res = await fetch(
        `${REGISTRATION_API_URL}/api/members/${encodeURIComponent(memberId)}/qr-card`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!res.ok) throw new Error('Unable to load QR ID Card');
      const data: QrCardResponse = await res.json();
      setSelectedCard(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load QR ID Card');
    } finally {
      setLoadingCard(false);
    }
  };

  if (!isStaff) {
    return (
      <Layout serviceLabel="registration-service">
        <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Access Restricted</h1>
          <p className="text-sm text-slate-500 mt-2">
            The Members Directory is restricted to Admin Approvers and Finance Officers.
          </p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout serviceLabel="registration-service">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Members Directory</h1>
            <p className="text-sm text-slate-500 mt-1">
              Search registered members, filter by status or tier, and inspect Digital QR ID cards.
            </p>
          </div>
          <span className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-600">
            Total shown: <span className="text-slate-900">{members.length}</span>
          </span>
        </div>

        {/* Filter Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchMembers()}
              placeholder="Search by name, email, or Member ID..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="EXPIRED">Expired</option>
            <option value="EXITED">Exited</option>
          </select>

          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Tiers</option>
            <option value="STUDENT">Student</option>
            <option value="REGULAR">Regular</option>
            <option value="CORPORATE">Corporate</option>
          </select>

          <button
            type="button"
            onClick={fetchMembers}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition"
          >
            Search
          </button>
        </div>

        {error && (
          <div className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Member ID</th>
                <th className="px-5 py-3 font-semibold">Full Name</th>
                <th className="px-5 py-3 font-semibold">Tier</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Expiry Date</th>
                <th className="px-5 py-3 font-semibold text-right">Digital ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    Loading members...
                  </td>
                </tr>
              )}
              {!loading && members.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    No members match the current filters.
                  </td>
                </tr>
              )}
              {!loading &&
                members.map((m) => {
                  const badge = STATUS_BADGE_STYLES[m.status];
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-blue-600">
                        {m.memberId}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-slate-900">{m.fullName}</div>
                        <div className="text-xs text-slate-500">{m.email}</div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">{formatTierLabel(m.tier)}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.bg} ${badge.text} ${badge.border}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                          {m.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                        {formatDate(m.expiryDate)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenQrCard(m.memberId)}
                          disabled={loadingCard}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 transition"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          View QR
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Card Modal */}
      {selectedCard && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-slate-50 rounded-2xl max-w-md w-full p-4 shadow-xl relative">
            <button
              type="button"
              onClick={() => setSelectedCard(null)}
              aria-label="Close modal"
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>
            <DigitalIdCard card={selectedCard} />
          </div>
        </div>
      )}
    </Layout>
  );
};
