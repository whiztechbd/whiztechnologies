import { FormEvent, useEffect, useState } from 'react';
import {
  BadgePercent,
  CalendarClock,
  Wallet,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../store/auth';

type AdminTab = 'coupons' | 'consultations' | 'referrals';

export default function MonetizationManager() {
  const { token: storeToken } = useAuthStore();
  const token = storeToken || localStorage.getItem('token');

  const [activeTab, setActiveTab] = useState<AdminTab>('coupons');
  const [coupons, setCoupons] = useState<any[]>([]);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [commissions, setCommissions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // New coupon form state
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [discountValue, setDiscountValue] = useState('10');
  const [minOrderAmount, setMinOrderAmount] = useState('1000');
  const [maxDiscount, setMaxDiscount] = useState('2500');
  const [usageLimit, setUsageLimit] = useState('');
  const [isCreatingCoupon, setIsCreatingCoupon] = useState(false);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      setIsLoading(true);
      const headers = { Authorization: `Bearer ${token}` };
      const [cRes, bRes, rRes] = await Promise.all([
        fetch('/api/coupons', { headers }),
        fetch('/api/consultations', { headers }),
        fetch('/api/referrals/admin', { headers }),
      ]);
      if (cRes.ok) {
        const c = await cRes.json().catch(() => []);
        setCoupons(Array.isArray(c) ? c : []);
      }
      if (bRes.ok) {
        const b = await bRes.json().catch(() => []);
        setConsultations(Array.isArray(b) ? b : []);
      }
      if (rRes.ok) {
        const r = await rRes.json().catch(() => ({}));
        setPayouts(Array.isArray(r.payouts) ? r.payouts : []);
        setCommissions(Array.isArray(r.commissions) ? r.commissions : []);
      }
    } catch {
      toast.error('Failed to load monetization data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCoupon = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim() || Number(discountValue) <= 0) {
      toast.error('Enter a valid code and discount value');
      return;
    }

    try {
      setIsCreatingCoupon(true);
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          discountType,
          discountValue: Number(discountValue),
          minOrderAmount: Number(minOrderAmount || 0),
          maxDiscount: maxDiscount ? Number(maxDiscount) : null,
          usageLimit: usageLimit ? Number(usageLimit) : null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to create coupon');
      toast.success('Promo coupon created');
      setCode('');
      await loadAll();
    } catch (error: any) {
      toast.error(error.message || 'Could not create coupon');
    } finally {
      setIsCreatingCoupon(false);
    }
  };

  const toggleCouponActive = async (coupon: any) => {
    try {
      const res = await fetch(`/api/coupons/${coupon.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: coupon.isActive ? 0 : 1 }),
      });
      if (!res.ok) throw new Error('Update failed');
      await loadAll();
      toast.success('Coupon status updated');
    } catch {
      toast.error('Failed to update coupon');
    }
  };

  const deleteCoupon = async (id: number) => {
    if (!confirm('Delete this promo coupon?')) return;
    try {
      const res = await fetch(`/api/coupons/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Delete failed');
      await loadAll();
      toast.success('Coupon deleted');
    } catch {
      toast.error('Failed to delete coupon');
    }
  };

  const updateConsultation = async (id: number, status: string, paymentStatus: string) => {
    try {
      const res = await fetch(`/api/consultations/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, paymentStatus }),
      });
      if (!res.ok) throw new Error('Update failed');
      await loadAll();
      toast.success('Consultation booking updated');
    } catch {
      toast.error('Failed to update consultation');
    }
  };

  const updatePayoutStatus = async (id: number, status: 'paid' | 'rejected') => {
    try {
      const res = await fetch(`/api/referrals/admin/payouts/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Update failed');
      await loadAll();
      toast.success(`Payout marked as ${status}`);
    } catch {
      toast.error('Failed to update payout');
    }
  };

  if (isLoading) {
    return <div className="p-6 text-slate-500">Loading Growth &amp; Revenue hub...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Growth &amp; Revenue Hub</h2>
        <p className="text-sm text-slate-500 mt-1">
          Manage promo codes, paid consultation sessions, and affiliate withdrawal requests.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('coupons')}
          className={`h-10 px-4 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
            activeTab === 'coupons'
              ? 'bg-slate-950 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-950'
          }`}
        >
          <BadgePercent className="w-4 h-4" />
          Promo Coupons ({coupons.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('consultations')}
          className={`h-10 px-4 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
            activeTab === 'consultations'
              ? 'bg-slate-950 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-950'
          }`}
        >
          <CalendarClock className="w-4 h-4" />
          Consultations ({consultations.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('referrals')}
          className={`h-10 px-4 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
            activeTab === 'referrals'
              ? 'bg-slate-950 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-950'
          }`}
        >
          <Wallet className="w-4 h-4" />
          Partner Payouts ({payouts.filter((p) => p.status === 'pending').length} Pending)
        </button>
      </div>

      {/* TAB 1: COUPONS */}
      {activeTab === 'coupons' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateCoupon}
            className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-600" /> Create Promo Code
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Code</label>
                <input
                  type="text"
                  placeholder="EID20"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm uppercase font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Type</label>
                <select
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed')}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="percent">Percent (%)</option>
                  <option value="fixed">Fixed (৳)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Value</label>
                <input
                  type="number"
                  min={1}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm tabular-nums"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Min Order (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={minOrderAmount}
                  onChange={(e) => setMinOrderAmount(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Max Cap (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={maxDiscount}
                  onChange={(e) => setMaxDiscount(e.target.value)}
                  placeholder="Optional"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Usage Limit</label>
                <input
                  type="number"
                  min={1}
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(e.target.value)}
                  placeholder="Unlimited"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm tabular-nums"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isCreatingCoupon}
                className="h-10 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {isCreatingCoupon ? 'Creating...' : 'Create Coupon'}
              </button>
            </div>
          </form>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Code</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Discount</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Min Order</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Used</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                    <th className="px-5 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {coupons.map((c) => (
                    <tr key={c.id}>
                      <td className="px-5 py-3.5 font-mono font-bold text-slate-950">{c.code}</td>
                      <td className="px-5 py-3.5 tabular-nums text-slate-700">
                        {c.discountType === 'percent'
                          ? `${c.discountValue}%${c.maxDiscount ? ` (cap ৳${c.maxDiscount})` : ''}`
                          : `৳${c.discountValue}`}
                      </td>
                      <td className="px-5 py-3.5 tabular-nums text-slate-600">
                        ৳{Number(c.minOrderAmount || 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 tabular-nums text-slate-600">
                        {c.usedCount || 0}
                        {c.usageLimit ? ` / ${c.usageLimit}` : ''}
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => toggleCouponActive(c)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                            c.isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {c.isActive ? 'Active' : 'Paused'}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => deleteCoupon(c.id)}
                          className="text-red-600 hover:text-red-800"
                          aria-label="Delete coupon"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {coupons.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-6 text-center text-slate-500">
                        No promo coupons created yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CONSULTATIONS */}
      {activeTab === 'consultations' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Ref / Client</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Session &amp; Slot</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Fee &amp; TrxID</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {consultations.map((b) => (
                  <tr key={b.id}>
                    <td className="px-5 py-3.5">
                      <div className="font-mono text-xs font-bold text-blue-600">#{b.bookingRef}</div>
                      <div className="font-semibold text-slate-900">{b.customerName}</div>
                      <div className="text-xs text-slate-500">{b.customerPhone} · {b.customerEmail}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-900">{b.tierName}</div>
                      <div className="text-xs text-slate-600">{b.preferredDate} @ {b.preferredSlot}</div>
                      <div className="text-xs text-slate-500">{b.topic}</div>
                    </td>
                    <td className="px-5 py-3.5 tabular-nums">
                      <div className="font-bold text-slate-950">
                        {b.feeAmount > 0 ? `৳${Number(b.feeAmount).toLocaleString()}` : 'Free'}
                      </div>
                      {b.transactionId && (
                        <div className="text-xs font-mono bg-blue-50 text-blue-800 px-1.5 py-0.5 rounded mt-1 inline-block">
                          {b.paymentMethod}: {b.transactionId}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={b.status}
                        onChange={(e) => updateConsultation(b.id, e.target.value, b.paymentStatus)}
                        className="text-xs border border-slate-300 rounded-md p-1.5 bg-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={b.paymentStatus}
                        onChange={(e) => updateConsultation(b.id, b.status, e.target.value)}
                        className="text-xs border border-slate-300 rounded-md p-1.5 bg-white"
                      >
                        <option value="free">Free</option>
                        <option value="unpaid">Unpaid</option>
                        <option value="paid">Paid</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {consultations.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-6 text-center text-slate-500">
                      No consultation bookings yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: REFERRAL PAYOUTS & COMMISSIONS */}
      {activeTab === 'referrals' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 font-bold text-slate-900">
              Partner Withdrawal Requests
            </div>
            <div className="divide-y divide-slate-100">
              {payouts.length === 0 ? (
                <p className="p-6 text-center text-sm text-slate-500">No withdrawal requests yet.</p>
              ) : (
                payouts.map((p) => (
                  <div key={p.id} className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-950 tabular-nums">
                        ৳{Number(p.amount).toLocaleString()}{' '}
                        <span className="text-xs font-semibold uppercase text-blue-600">
                          ({p.method})
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">
                        Account: {p.accountNumber} · User #{p.userId}
                      </div>
                      <div className="text-[11px] uppercase font-semibold text-slate-400 mt-0.5">
                        Status: {p.status}
                      </div>
                    </div>

                    {p.status === 'pending' && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => updatePayoutStatus(p.id, 'paid')}
                          className="h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Pay
                        </button>
                        <button
                          type="button"
                          onClick={() => updatePayoutStatus(p.id, 'rejected')}
                          className="h-9 px-3 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 font-bold text-slate-900">
              Recent Referral Commissions
            </div>
            <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
              {commissions.length === 0 ? (
                <p className="p-6 text-center text-sm text-slate-500">No referral commissions recorded yet.</p>
              ) : (
                commissions.map((c) => (
                  <div key={c.id} className="p-4 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-mono font-bold text-slate-900">#{c.orderNumber}</div>
                      <div className="text-xs text-slate-500">
                        Partner User #{c.referrerUserId} · Order ৳{Number(c.orderTotal).toLocaleString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-extrabold text-emerald-600 tabular-nums">
                        +৳{Number(c.commissionAmount).toLocaleString()}
                      </div>
                      <div className="text-[11px] uppercase font-semibold text-slate-400">
                        {c.status}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
