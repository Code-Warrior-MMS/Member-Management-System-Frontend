export type MembershipTier = 'STUDENT' | 'REGULAR' | 'CORPORATE';
export type MembershipStatus = 'PENDING' | 'APPROVED' | 'ACTIVE' | 'SUSPENDED' | 'EXPIRED' | 'EXITED';

export interface MemberProfile {
  id: number;
  memberId: string;
  userId: number | null;
  fullName: string;
  email: string;
  phone: string | null;
  organization: string | null;
  tier: MembershipTier;
  status: MembershipStatus;
  photoUrl: string | null;
  approvedAt: string | null;
  expiryDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface QrCardResponse {
  member: MemberProfile;
  qrPayload: {
    memberId: string;
    fullName: string;
    tier: MembershipTier;
    status: MembershipStatus;
    expiryDate: string | null;
    issuer: string;
  };
  qrCodeDataUrl: string;
  generatedAt: string;
}

export const REGISTRATION_API_URL =
  import.meta.env.VITE_REGISTRATION_API_URL || 'http://localhost:3002';

export const TIER_OPTIONS: Array<{
  value: MembershipTier;
  label: string;
  price: string;
  cycle: string;
  graceDays: number;
  description: string;
  features: string[];
}> = [
  {
    value: 'STUDENT',
    label: 'Student',
    price: '$15',
    cycle: 'per year',
    graceDays: 7,
    description: 'For verified students and academic researchers.',
    features: ['Digital QR Member ID Card', 'Member portal access', 'Event & workshop discounts'],
  },
  {
    value: 'REGULAR',
    label: 'Regular',
    price: '$50',
    cycle: 'per year',
    graceDays: 7,
    description: 'Standard individual membership for professionals.',
    features: ['Digital QR Member ID Card', 'Full voting rights', 'Annual report & fee receipts'],
  },
  {
    value: 'CORPORATE',
    label: 'Corporate',
    price: '$150',
    cycle: 'per year',
    graceDays: 14,
    description: 'For organizations, cooperatives, and teams.',
    features: ['Priority approval & support', 'Organization badge on QR ID', '14-day renewal grace period'],
  },
];

export const STATUS_BADGE_STYLES: Record<MembershipStatus, { bg: string; text: string; dot: string; border: string }> = {
  ACTIVE: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    dot: 'bg-emerald-500',
    border: 'border-emerald-200',
  },
  APPROVED: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    dot: 'bg-emerald-500',
    border: 'border-emerald-200',
  },
  PENDING: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    dot: 'bg-amber-500',
    border: 'border-amber-200',
  },
  SUSPENDED: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    dot: 'bg-rose-500',
    border: 'border-rose-200',
  },
  EXPIRED: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    dot: 'bg-rose-500',
    border: 'border-rose-200',
  },
  EXITED: {
    bg: 'bg-slate-100',
    text: 'text-slate-600',
    dot: 'bg-slate-400',
    border: 'border-slate-200',
  },
};

export function formatTierLabel(tier: MembershipTier): string {
  return tier.charAt(0) + tier.slice(1).toLowerCase();
}

export function formatDate(value: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toISOString().slice(0, 10);
}
