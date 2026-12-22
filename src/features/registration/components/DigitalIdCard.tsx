import React from 'react';
import { Download, Printer, Shield } from 'lucide-react';
import { QrCardResponse, STATUS_BADGE_STYLES, formatDate, formatTierLabel } from '../types';

interface DigitalIdCardProps {
  card: QrCardResponse;
}

export const DigitalIdCard: React.FC<DigitalIdCardProps> = ({ card }) => {
  const { member, qrCodeDataUrl } = card;
  const badge = STATUS_BADGE_STYLES[member.status];

  const initials = member.fullName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleDownloadPng = () => {
    const link = document.createElement('a');
    link.href = qrCodeDataUrl;
    link.download = `${member.memberId}-qr-code.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden print:shadow-none print:border-slate-400">
        {/* Deep Navy-to-Blue Gradient Header */}
        <div className="bg-gradient-to-r from-[#0B1220] to-blue-700 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/90 border border-white/20 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-widest text-blue-200 font-semibold">
                Digital Member ID
              </p>
              <h2 className="text-base font-bold leading-tight">Code Warrior Association</h2>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${badge.bg} ${badge.text} ${badge.border}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
            {member.status}
          </span>
        </div>

        {/* Member Identity Row */}
        <div className="p-6">
          <div className="flex items-center gap-4">
            {member.photoUrl ? (
              <img
                src={member.photoUrl}
                alt={member.fullName}
                className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-slate-900 text-white text-lg font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}

            <div className="min-w-0">
              <h3 className="text-lg font-bold text-slate-900 truncate">{member.fullName}</h3>
              <p className="text-xs font-mono font-semibold text-blue-600 mt-0.5">
                {member.memberId}
              </p>
              <p className="text-xs text-slate-500 truncate mt-0.5">
                {member.organization || member.email}
              </p>
            </div>
          </div>

          {/* Key Metadata Grid */}
          <div className="grid grid-cols-2 gap-3 mt-5">
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
              <p className="text-[11px] text-slate-500 uppercase tracking-wide font-medium">
                Membership Tier
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">
                {formatTierLabel(member.tier)}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
              <p className="text-[11px] text-slate-500 uppercase tracking-wide font-medium">
                Expiry Date
              </p>
              <p className="text-sm font-semibold font-mono text-slate-900 mt-0.5">
                {formatDate(member.expiryDate)}
              </p>
            </div>
          </div>

          {/* Crisp Scannable QR Code */}
          <div className="mt-6 flex flex-col items-center justify-center bg-slate-50 border border-dashed border-slate-300 rounded-xl p-5">
            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
              <img
                src={qrCodeDataUrl}
                alt={`QR Code for ${member.memberId}`}
                className="w-44 h-44 block"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-3 text-center">
              Scan to verify membership status for <span className="font-mono font-semibold text-slate-700">{member.memberId}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-3 print:hidden">
        <button
          type="button"
          onClick={handleDownloadPng}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition shadow-sm"
        >
          <Download className="w-4 h-4" />
          Download ID (PNG)
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium border border-slate-200 transition"
        >
          <Printer className="w-4 h-4" />
          Print Card
        </button>
      </div>
    </div>
  );
};
