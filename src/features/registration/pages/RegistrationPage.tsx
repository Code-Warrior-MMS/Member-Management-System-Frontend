import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Shield,
  Upload,
} from 'lucide-react';
import {
  MemberProfile,
  MembershipTier,
  REGISTRATION_API_URL,
  TIER_OPTIONS,
  formatTierLabel,
} from '../types';

const STEPS = [
  { id: 1, label: 'Personal Details' },
  { id: 2, label: 'Membership Tier' },
  { id: 3, label: 'Review & Submit' },
];

export const RegistrationPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [tier, setTier] = useState<MembershipTier>('REGULAR');
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [photoName, setPhotoName] = useState<string>('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdMember, setCreatedMember] = useState<MemberProfile | null>(null);

  const selectedTier = TIER_OPTIONS.find((t) => t.value === tier) || TIER_OPTIONS[1];

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_000_000) {
      setError('Profile photo must be smaller than 1 MB.');
      return;
    }
    setError('');
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (!fullName.trim() || !email.trim()) {
        setError('Please enter both your full name and email address.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Please enter a valid email address.');
        return;
      }
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      handleNext();
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`${REGISTRATION_API_URL}/api/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          organization: organization.trim() || undefined,
          tier,
          photoUrl: photoUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
        throw new Error(msg || 'Registration failed');
      }
      setCreatedMember(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit registration');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar */}
      <header className="h-16 bg-white border-b border-slate-200 px-6 sm:px-10 flex items-center justify-between">
        <Link to="/login" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold text-slate-900">Code Warrior MMS</span>
        </Link>
        <Link
          to="/login"
          className="text-sm font-medium text-slate-600 hover:text-blue-600 transition"
        >
          Already a member? Sign In
        </Link>
      </header>

      <main className="flex-1 py-10 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          {/* Synthetic Data Notice */}
          <div className="mb-6 flex items-start gap-3 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs sm:text-sm">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600" />
            <p>
              <span className="font-semibold">Synthetic Data Only:</span> Please use sample/test
              names, emails, and phone numbers. Do not enter real personal information.
            </p>
          </div>

          {createdMember ? (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7 text-emerald-600" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 mt-4">
                Application Submitted
              </h1>
              <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
                Thank you, <span className="font-semibold">{createdMember.fullName}</span>. Your
                membership application is now pending administrator approval.
              </p>

              <div className="mt-6 inline-flex flex-col items-center bg-slate-50 border border-slate-200 rounded-xl px-6 py-4">
                <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  Assigned Member ID
                </span>
                <span className="text-2xl font-bold font-mono text-blue-600 mt-1">
                  {createdMember.memberId}
                </span>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                    {createdMember.status}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    {formatTierLabel(createdMember.tier)}
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  to="/login"
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition"
                >
                  Go to Sign In
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setCreatedMember(null);
                    setStep(1);
                    setFullName('');
                    setEmail('');
                    setPhone('');
                    setOrganization('');
                    setPhotoUrl('');
                    setPhotoName('');
                  }}
                  className="px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-medium transition"
                >
                  Submit Another Application
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              {/* Header & Stepper */}
              <div className="px-6 sm:px-8 pt-7 pb-6 border-b border-slate-200">
                <h1 className="text-2xl font-bold text-slate-900">Online Member Registration</h1>
                <p className="text-sm text-slate-500 mt-1">
                  Apply for membership to receive your unique Member ID and Digital QR Card.
                </p>

                <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4">
                  {STEPS.map((s) => {
                    const active = step === s.id;
                    const done = step > s.id;
                    return (
                      <div key={s.id} className="flex items-center gap-2.5">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition ${
                            done
                              ? 'bg-emerald-600 text-white'
                              : active
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}
                        >
                          {done ? <Check className="w-3.5 h-3.5" /> : s.id}
                        </div>
                        <span
                          className={`text-xs sm:text-sm font-medium truncate ${
                            active ? 'text-slate-900' : 'text-slate-500'
                          }`}
                        >
                          {s.id}. {s.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
                {error && (
                  <div className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    {error}
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Selam Tesfaye"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="selam@synthetic.org"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Phone Number
                        </label>
                        <input
                          type="text"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+251911000000"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Organization / Department
                        </label>
                        <input
                          type="text"
                          value={organization}
                          onChange={(e) => setOrganization(e.target.value)}
                          placeholder="e.g. AASTU Software Engineering"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Profile Photo (Optional)
                      </label>
                      <label className="flex items-center gap-4 px-4 py-4 rounded-xl border-2 border-dashed border-slate-200 hover:border-blue-400 bg-slate-50 cursor-pointer transition">
                        {photoUrl ? (
                          <img
                            src={photoUrl}
                            alt="Preview"
                            className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                            <Upload className="w-5 h-5 text-slate-400" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-700 truncate">
                            {photoName || 'Click to upload a synthetic avatar or photo'}
                          </p>
                          <p className="text-xs text-slate-500">PNG or JPG up to 1 MB</p>
                        </div>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handlePhotoChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {TIER_OPTIONS.map((option) => {
                      const isSelected = tier === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setTier(option.value)}
                          className={`text-left p-5 rounded-xl border transition flex flex-col ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-100'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-slate-900">{option.label}</span>
                            <span
                              className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                isSelected ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                              }`}
                            >
                              {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                            </span>
                          </div>
                          <div className="mt-3">
                            <span className="text-2xl font-bold text-slate-900">{option.price}</span>
                            <span className="text-xs text-slate-500 ml-1">/ {option.cycle}</span>
                          </div>
                          <p className="text-xs text-slate-600 mt-2">{option.description}</p>
                          <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                            {option.features.map((f) => (
                              <li key={f} className="flex items-center gap-1.5">
                                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        </button>
                      );
                    })}
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4">
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3 text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="text-slate-500">Full Name</span>
                        <span className="font-semibold text-slate-900">{fullName}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-slate-500">Email</span>
                        <span className="font-medium text-slate-900">{email}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-slate-500">Phone</span>
                        <span className="font-medium text-slate-900">{phone || '—'}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-slate-500">Organization</span>
                        <span className="font-medium text-slate-900">{organization || '—'}</span>
                      </div>
                      <div className="pt-3 border-t border-slate-200 flex justify-between gap-4">
                        <span className="text-slate-500">Selected Tier</span>
                        <span className="font-bold text-blue-600">
                          {selectedTier.label} ({selectedTier.price} {selectedTier.cycle})
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500">
                      After submission, your application will receive a unique{' '}
                      <span className="font-mono font-semibold text-slate-700">CW-2026-XXXX</span>{' '}
                      Member ID and enter <span className="font-semibold">PENDING</span> review
                      status.
                    </p>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(1, s - 1))}
                    disabled={step === 1}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition shadow-sm"
                    >
                      Continue
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 transition shadow-sm"
                    >
                      {submitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
