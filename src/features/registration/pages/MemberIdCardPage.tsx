import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, CreditCard, RefreshCw, ShieldAlert } from 'lucide-react';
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

export const MemberIdCardPage: React.FC = () => {
  const { token } = useAuth();
  const [card, setCard] = useState<QrCardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    const loadCard = async () => {
      setLoading(true);
      setError('');
      try {
        const meRes = await fetch(`${REGISTRATION_API_URL}/api/members/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!meRes.ok) {
          const data = await meRes.json().catch(() => ({}));
          throw new Error(data.message || 'No membership profile found for this account.');
        }
        const member: MemberProfile = await meRes.json();

        const qrRes = await fetch(
          `${REGISTRATION_API_URL}/api/members/${encodeURIComponent(member.memberId)}/qr-card`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (!qrRes.ok) {
          throw new Error('Could not generate Digital QR Member ID card.');
        }
        const qrData: QrCardResponse = await qrRes.json();
        if (!cancelled) setCard(qrData);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load membership card.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadCard();
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <Layout serviceLabel="registration-service">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Membership &amp; Digital ID</h1>
          <p className="text-sm text-slate-500 mt-1">
            View your active membership summary and scannable QR digital member ID card.
          </p>
        </div>

        {loading && (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
            Loading your digital member ID card...
          </div>
        )}

        {!loading && error && (
          <div className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-amber-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900 mt-3">No Digital ID Found</h2>
            <p className="text-sm text-slate-500 mt-1 max-w-md">{error}</p>
            <Link
              to="/register"
              className="mt-5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition"
            >
              Submit Online Registration
            </Link>
          </div>
        )}

        {!loading && card && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Digital QR Member ID Card */}
            <div className="lg:col-span-5">
              <DigitalIdCard card={card} />
            </div>

            {/* Right Column: Membership Summary */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">Membership Summary</h2>
                  {(() => {
                    const badge = STATUS_BADGE_STYLES[card.member.status];
                    return (
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                        {card.member.status}
                      </span>
                    );
                  })()}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Approval Date
                    </div>
                    <p className="text-sm font-semibold font-mono text-slate-900 mt-1.5">
                      {formatDate(card.member.approvedAt)}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                      <CreditCard className="w-4 h-4 text-blue-600" />
                      Current Plan
                    </div>
                    <p className="text-sm font-semibold text-slate-900 mt-1.5">
                      {formatTierLabel(card.member.tier)} Membership
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                      <Calendar className="w-4 h-4 text-amber-600" />
                      Next Renewal Date
                    </div>
                    <p className="text-sm font-semibold font-mono text-slate-900 mt-1.5">
                      {formatDate(card.member.expiryDate)}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                      <RefreshCw className="w-4 h-4 text-slate-500" />
                      Registered Email
                    </div>
                    <p className="text-sm font-medium text-slate-900 mt-1.5 truncate">
                      {card.member.email}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    Card generated on{' '}
                    <span className="font-mono">{formatDate(card.generatedAt)}</span>
                  </p>
                  <button
                    type="button"
                    disabled
                    title="Renewal checkout will be connected to payment-adapter (Member 5)"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium opacity-70 cursor-not-allowed"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Renew Membership
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
