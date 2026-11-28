import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  PhoneCall,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useAuthStore } from '../store/auth';
import Breadcrumb from '../components/Breadcrumb';
import toast from 'react-hot-toast';

interface ConsultationTier {
  id: string;
  name: string;
  duration: string;
  fee: number;
}

const DEFAULT_TIERS: ConsultationTier[] = [
  { id: 'discovery', name: 'Discovery Call (Free)', duration: '15 Minutes', fee: 0 },
  { id: 'ecommerce_audit', name: 'E-Commerce & SaaS Strategy Audit', duration: '60 Minutes', fee: 1000 },
  { id: 'architecture', name: 'Technical Architecture & POS Consultation', duration: '60 Minutes', fee: 1500 },
];

const TIME_SLOTS = ['10:30 AM BST', '12:00 PM BST', '03:00 PM BST', '05:00 PM BST'];

export default function ConsultationPage() {
  const { user, token } = useAuthStore();
  const [tiers, setTiers] = useState<ConsultationTier[]>(DEFAULT_TIERS);
  const [selectedTierId, setSelectedTierId] = useState<string>('ecommerce_audit');
  const [preferredSlot, setPreferredSlot] = useState<string>(TIME_SLOTS[0]);
  const [preferredDate, setPreferredDate] = useState<string>(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().split('T')[0];
  });
  const [formData, setFormData] = useState({
    customerName: user?.name || '',
    customerEmail: user?.email || '',
    customerPhone: '',
    topic: 'E-Commerce & Payment Setup',
    paymentMethod: 'bkash',
    transactionId: '',
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<any>(null);

  useEffect(() => {
    fetch('/api/consultations/tiers')
      .then((r) => (r.ok ? r.json() : DEFAULT_TIERS))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setTiers(data);
      })
      .catch(() => {});
  }, []);

  const selectedTier = tiers.find((t) => t.id === selectedTierId) || tiers[0];
  const isPaid = selectedTier.fee > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName.trim() || !formData.customerEmail.trim() || !formData.customerPhone.trim()) {
      toast.error('Please enter your name, email, and phone number');
      return;
    }
    if (isPaid && !formData.transactionId.trim()) {
      toast.error('Please enter your bKash/Nagad Transaction ID');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/consultations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          ...formData,
          tierId: selectedTier.id,
          preferredDate,
          preferredSlot,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not complete booking');
      }

      setConfirmedBooking(data.booking);
      toast.success(`Session #${data.booking.bookingRef} booked!`);
    } catch (err: any) {
      toast.error(err?.message || 'Booking failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="bg-slate-50 min-h-screen pb-20">
        <Breadcrumb items={[{ label: 'Book Consultation' }]} />
        <div className="max-w-xl mx-auto px-4 pt-10 sm:pt-14">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-9">
            <div className="flex items-center gap-2.5 text-emerald-700 mb-3">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider">Booking Received</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">
              Consultation #{confirmedBooking.bookingRef}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Our lead consultant will confirm your meeting link via WhatsApp &amp; email shortly.
            </p>

            <dl className="mt-6 divide-y divide-slate-100 text-sm border-y border-slate-100">
              <div className="py-3 flex justify-between gap-3">
                <dt className="text-slate-500">Session</dt>
                <dd className="font-semibold text-slate-950 text-right">{confirmedBooking.tierName}</dd>
              </div>
              <div className="py-3 flex justify-between gap-3">
                <dt className="text-slate-500">Schedule</dt>
                <dd className="font-semibold text-slate-950 tabular-nums">
                  {confirmedBooking.preferredDate} · {confirmedBooking.preferredSlot}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-3">
                <dt className="text-slate-500">Session Fee</dt>
                <dd className="font-bold text-slate-950 tabular-nums">
                  {confirmedBooking.feeAmount > 0
                    ? `৳${Number(confirmedBooking.feeAmount).toLocaleString()}`
                    : 'Free'}
                </dd>
              </div>
            </dl>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to="/account"
                className="h-11 px-4 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>View in Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="h-11 px-4 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
              >
                Book Another Call
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Book Consultation' }]} />

      {/* Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
          <div className="max-w-2xl">
            <p className="text-[11px] sm:text-xs font-semibold tracking-wider text-blue-400 uppercase mb-2 sm:mb-3">
              1-on-1 Advisory &amp; Technical Audits
            </p>
            <h1
              className="font-extrabold tracking-tight text-white leading-[1.1] text-balance"
              style={{ fontSize: 'clamp(1.65rem, 3.5vw, 3.125rem)' }}
            >
              Book a Strategy or Tech Architecture Session
            </h1>
            <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-slate-300 leading-relaxed">
              Get direct guidance on e-commerce scaling, bKash/SSLCommerz setup, POS deployment, or
              custom SaaS architecture.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Session Tier Selection */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-4 sm:p-6">
              <h2 className="text-base sm:text-lg font-bold text-slate-950 mb-4">
                01. Choose Session Type
              </h2>

              <div className="space-y-3">
                {tiers.map((tier) => {
                  const active = tier.id === selectedTierId;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedTierId(tier.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors ${
                        active
                          ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-bold text-slate-950">{tier.name}</div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{tier.duration}</span>
                          </div>
                        </div>
                        <div className="text-base font-extrabold text-slate-950 tabular-nums shrink-0">
                          {tier.fee > 0 ? `৳${tier.fee.toLocaleString()}` : 'Free'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Google Meet, Zoom, or Dhaka In-Office option</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Paid fee 100% credited if you start a project within 14 days</span>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Details Form */}
          <div className="lg:col-span-7 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-4 sm:p-8 space-y-5">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 pb-4 border-b border-slate-100">
              02. Schedule &amp; Contact Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preferred Date *
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full h-11 pl-10 pr-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Consultation Topic
                </label>
                <input
                  type="text"
                  value={formData.topic}
                  onChange={(e) => setFormData((p) => ({ ...p, topic: e.target.value }))}
                  className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                  placeholder="e.g., E-Commerce Architecture"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Preferred Time Slot *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setPreferredSlot(slot)}
                    className={`h-10 px-2 rounded-xl text-xs font-semibold border transition-colors ${
                      preferredSlot === slot
                        ? 'bg-slate-950 text-white border-slate-950'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData((p) => ({ ...p, customerName: e.target.value }))}
                  className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:border-blue-600 outline-none"
                  placeholder="Your Name"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  WhatsApp / Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.customerPhone}
                  onChange={(e) => setFormData((p) => ({ ...p, customerPhone: e.target.value }))}
                  className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm tabular-nums focus:bg-white focus:border-blue-600 outline-none"
                  placeholder="+880 1XXX XXXXXX"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={formData.customerEmail}
                onChange={(e) => setFormData((p) => ({ ...p, customerEmail: e.target.value }))}
                className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:border-blue-600 outline-none"
                placeholder="you@company.com"
              />
            </div>

            {isPaid && (
              <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                    <Wallet className="w-4 h-4 text-blue-600" />
                    <span>Session Pre-Payment</span>
                  </div>
                  <span className="text-base font-extrabold text-slate-950 tabular-nums">
                    ৳{selectedTier.fee.toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Send <strong>৳{selectedTier.fee.toLocaleString()}</strong> via bKash/Nagad Send
                  Money to <strong className="tabular-nums">+880 1878 044243</strong> and enter the
                  Transaction ID below.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Payment Method
                    </label>
                    <select
                      value={formData.paymentMethod}
                      onChange={(e) => setFormData((p) => ({ ...p, paymentMethod: e.target.value }))}
                      className="w-full h-11 px-3 bg-white border border-slate-200 rounded-xl text-sm outline-none"
                    >
                      <option value="bkash">bKash</option>
                      <option value="nagad">Nagad</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Transaction ID *
                    </label>
                    <input
                      type="text"
                      required={isPaid}
                      value={formData.transactionId}
                      onChange={(e) => setFormData((p) => ({ ...p, transactionId: e.target.value }))}
                      placeholder="e.g. BGD89X2K10"
                      className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-sm uppercase outline-none focus:border-blue-600"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Agenda / Notes (Optional)
              </label>
              <textarea
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData((p) => ({ ...p, notes: e.target.value }))}
                placeholder="Share your website URL, current pain points, or questions..."
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:border-blue-600 outline-none resize-y"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 bg-slate-950 hover:bg-blue-600 text-white rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <PhoneCall className="w-4 h-4" />
                  <span>
                    {isPaid
                      ? `Confirm Booking (৳${selectedTier.fee.toLocaleString()})`
                      : 'Confirm Free Discovery Call'}
                  </span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Instant booking confirmation &amp; calendar follow-up</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
