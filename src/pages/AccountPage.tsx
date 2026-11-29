import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Package,
  Clock,
  Shield,
  CheckCircle2,
  XCircle,
  Download,
  Lock,
  CalendarClock,
  Copy,
  Users,
  Wallet,
  ExternalLink,
  ArrowRight,
  KeyRound,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/auth';

type AccountTab = 'orders' | 'downloads' | 'consultations' | 'affiliate';

function isSafeHttpUrl(url?: string | null): boolean {
  if (!url) return false;
  return /^https?:\/\//i.test(url.trim()) || url.trim().startsWith('/');
}

export default function AccountPage() {
  const { user, logout, token } = useAuthStore();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AccountTab>('orders');
  const [profile, setProfile] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [digitalAssets, setDigitalAssets] = useState<any[]>([]);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [referralData, setReferralData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [payoutAmount, setPayoutAmount] = useState('500');
  const [payoutMethod, setPayoutMethod] = useState<'bkash' | 'nagad'>('bkash');
  const [payoutNumber, setPayoutNumber] = useState('');
  const [isRequestingPayout, setIsRequestingPayout] = useState(false);

  useEffect(() => {
    if (!user || !token) {
      navigate('/login');
      return;
    }
    fetchData();
  }, [user, token]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${token}` };
      const [profileRes, ordersRes, assetsRes, consultRes, referralRes] = await Promise.all([
        fetch('/api/user/profile', { headers }),
        fetch('/api/user/orders', { headers }),
        fetch('/api/user/digital-assets', { headers }),
        fetch('/api/consultations/my', { headers }),
        fetch('/api/referrals/me', { headers }),
      ]);

      if (
        profileRes.status === 401 ||
        ordersRes.status === 401 ||
        assetsRes.status === 401 ||
        consultRes.status === 401 ||
        referralRes.status === 401
      ) {
        logout();
        navigate('/login');
        return;
      }

      if (profileRes.ok) {
        const p = await profileRes.json().catch(() => ({}));
        setProfile(p);
        if (p?.phone && !payoutNumber) setPayoutNumber(p.phone);
      }
      if (ordersRes.ok) {
        const o = await ordersRes.json().catch(() => []);
        setOrders(Array.isArray(o) ? o : []);
      }
      if (assetsRes.ok) {
        const a = await assetsRes.json().catch(() => []);
        setDigitalAssets(Array.isArray(a) ? a : []);
      }
      if (consultRes.ok) {
        const c = await consultRes.json().catch(() => []);
        setConsultations(Array.isArray(c) ? c : []);
      }
      if (referralRes.ok) {
        const r = await referralRes.json().catch(() => null);
        setReferralData(r);
      }
    } catch (error) {
      console.error('Failed to fetch user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const referralShareLink = referralData?.referralCode
    ? `${window.location.origin}/?ref=${referralData.referralCode}`
    : '';

  const handleCopyReferral = async () => {
    if (!referralShareLink) return;
    try {
      await navigator.clipboard.writeText(referralShareLink);
      toast.success('Referral link copied!');
    } catch {
      toast.error('Could not copy referral link');
    }
  };

  const handleRequestPayout = async (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Math.round(Number(payoutAmount || 0));
    if (numericAmount < 500) {
      toast.error('Minimum withdrawal amount is ৳500');
      return;
    }
    if (!payoutNumber.trim() || payoutNumber.trim().length < 10) {
      toast.error('Enter a valid bKash or Nagad phone number');
      return;
    }

    try {
      setIsRequestingPayout(true);
      const res = await fetch('/api/referrals/payout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: numericAmount,
          method: payoutMethod,
          accountNumber: payoutNumber.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit payout request');
      }
      toast.success('Withdrawal request submitted!');
      await fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit payout');
    } finally {
      setIsRequestingPayout(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50">
        <div className="h-10 w-10 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  const tabs: Array<{ id: AccountTab; label: string; count?: number }> = [
    { id: 'orders', label: 'Orders', count: orders.length },
    { id: 'downloads', label: 'Digital Vault', count: digitalAssets.length },
    { id: 'consultations', label: 'Consultations', count: consultations.length },
    { id: 'affiliate', label: 'Partner & Earn' },
  ];

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      {/* Compact Header Banner */}
      <section className="bg-white border-b border-slate-200/80 py-7 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-slate-950 text-white flex items-center justify-center text-xl font-extrabold shrink-0">
              {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight truncate">
                {profile?.name || user?.name}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 truncate">{profile?.email || user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            {user?.role !== 'customer' && (
              <Link
                to="/admin"
                className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Shield className="w-4 h-4" />
                Admin Panel
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="h-10 px-4 rounded-xl bg-white text-slate-700 hover:text-red-600 border border-slate-200 hover:border-red-200 hover:bg-red-50 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Scrollable Mobile-First Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`h-11 px-4 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-2 border transition-colors ${
                  isActive
                    ? 'bg-slate-950 text-white border-slate-950'
                    : 'bg-white text-slate-600 border-slate-200 hover:text-slate-950 hover:border-slate-300'
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded-md ${
                      isActive ? 'bg-slate-800 text-slate-100' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Main Tab Content */}
          <div className="lg:col-span-8 space-y-5">
            {/* TAB 1: ORDERS */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="text-base sm:text-lg font-bold text-slate-950 flex items-center gap-2">
                    <Package className="w-5 h-5 text-blue-600" />
                    Order History
                  </h2>
                  <Link
                    to="/track-order"
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
                  >
                    Track by ID &rarr;
                  </Link>
                </div>

                {orders.length === 0 ? (
                  <div className="p-10 text-center text-slate-500">
                    <Package className="w-10 h-10 mx-auto text-slate-300 mb-3" />
                    <p className="text-sm font-medium text-slate-700">No orders placed yet.</p>
                    <Link
                      to="/products"
                      className="mt-4 inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-blue-600 transition-colors"
                    >
                      Browse Shop <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {orders.map((order) => (
                      <div key={order.id} className="p-4 sm:p-6 hover:bg-slate-50/70 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                          <div>
                            <div className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" />
                              {new Date(order.createdAt).toLocaleDateString()}
                            </div>
                            <div className="font-mono font-bold text-base sm:text-lg text-slate-950 mt-0.5 tabular-nums">
                              #{order.orderNumber}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                            <span
                              className={`px-2.5 py-1 rounded-md border capitalize ${
                                order.status === 'delivered'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : order.status === 'cancelled'
                                  ? 'bg-red-50 text-red-700 border-red-200'
                                  : 'bg-blue-50 text-blue-700 border-blue-200'
                              }`}
                            >
                              {order.status}
                            </span>
                            <span
                              className={`px-2.5 py-1 rounded-md border inline-flex items-center gap-1 capitalize ${
                                order.paymentStatus === 'paid'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}
                            >
                              {order.paymentStatus === 'paid' ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : (
                                <XCircle className="w-3.5 h-3.5" />
                              )}
                              {order.paymentStatus}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs sm:text-sm">
                          <div className="text-slate-600">
                            {order.paymentMethod ? (
                              <span>
                                Method:{' '}
                                <span className="font-semibold text-slate-900 uppercase">
                                  {order.paymentMethod === 'bangla_qr' ? 'Bangla QR' : order.paymentMethod}
                                </span>
                              </span>
                            ) : (
                              'Payment method pending'
                            )}
                            {order.couponCode && (
                              <span className="ml-2 text-emerald-700 font-semibold">
                                · Promo {order.couponCode} (-৳{Number(order.discountAmount || 0).toLocaleString()})
                              </span>
                            )}
                          </div>
                          <div className="text-base sm:text-lg font-extrabold text-slate-950 tabular-nums">
                            ৳{Number(order.totalAmount || 0).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: DIGITAL DOWNLOADS & LICENSE VAULT */}
            {activeTab === 'downloads' && (
              <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100">
                  <h2 className="text-base sm:text-lg font-bold text-slate-950 flex items-center gap-2">
                    <Download className="w-5 h-5 text-blue-600" />
                    Digital Downloads &amp; Licenses
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Software packages, templates, and setup bundles unlock automatically once payment is verified.
                  </p>
                </div>

                {digitalAssets.length === 0 ? (
                  <div className="p-10 text-center text-slate-500">
                    <KeyRound className="w-10 h-10 mx-auto text-slate-300 mb-3" />
                    <p className="text-sm font-medium text-slate-700">No digital items purchased yet.</p>
                    <Link
                      to="/products"
                      className="mt-4 inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-blue-600 transition-colors"
                    >
                      Explore Digital Products <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {digitalAssets.map((asset, idx) => (
                      <div key={`${asset.orderId}-${idx}`} className="p-4 sm:p-6 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm sm:text-base font-bold text-slate-950">
                              {asset.productName}
                            </h3>
                            <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                              Order #{asset.orderNumber} · Qty {asset.quantity}
                            </p>
                          </div>

                          <span
                            className={`self-start px-2.5 py-1 rounded-md text-xs font-semibold border inline-flex items-center gap-1.5 ${
                              asset.unlocked
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {asset.unlocked ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" /> Unlocked
                              </>
                            ) : (
                              <>
                                <Lock className="w-3.5 h-3.5" /> Awaiting Payment Confirmation
                              </>
                            )}
                          </span>
                        </div>

                        {asset.unlocked ? (
                          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-2.5">
                            {asset.digitalDeliveryNote && (
                              <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-wrap">
                                {asset.digitalDeliveryNote}
                              </p>
                            )}
                            {isSafeHttpUrl(asset.digitalDeliveryUrl) && (
                              <a
                                href={asset.digitalDeliveryUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors"
                              >
                                <Download className="w-4 h-4" />
                                Download / Access File
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            {!asset.digitalDeliveryUrl && !asset.digitalDeliveryNote && (
                              <p className="text-xs text-slate-600">
                                Your digital order is confirmed. Our onboarding team will reach out or deliver credentials via email shortly.
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500">
                            Once an admin verifies your payment, download links and license instructions will appear here automatically.
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: CONSULTATION BOOKINGS */}
            {activeTab === 'consultations' && (
              <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-950 flex items-center gap-2">
                      <CalendarClock className="w-5 h-5 text-blue-600" />
                      Consultation Bookings
                    </h2>
                  </div>
                  <Link
                    to="/book-consultation"
                    className="h-9 px-3.5 rounded-lg bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    Book New Call
                  </Link>
                </div>

                {consultations.length === 0 ? (
                  <div className="p-10 text-center text-slate-500">
                    <CalendarClock className="w-10 h-10 mx-auto text-slate-300 mb-3" />
                    <p className="text-sm font-medium text-slate-700">No consultation sessions scheduled.</p>
                    <Link
                      to="/book-consultation"
                      className="mt-4 inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-blue-600 transition-colors"
                    >
                      Schedule Strategy Session <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {consultations.map((c) => (
                      <div key={c.id} className="p-4 sm:p-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                          <div>
                            <span className="font-mono text-xs font-bold text-blue-600">
                              #{c.bookingRef}
                            </span>
                            <h3 className="text-sm sm:text-base font-bold text-slate-950 mt-0.5">
                              {c.tierName}
                            </h3>
                          </div>
                          <div className="flex items-center gap-2 text-xs font-semibold">
                            <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 capitalize">
                              {c.status}
                            </span>
                            <span
                              className={`px-2.5 py-1 rounded-md capitalize ${
                                c.paymentStatus === 'paid' || c.paymentStatus === 'free'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {c.paymentStatus}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                          <span>
                            {c.preferredDate} · {c.preferredSlot} · {c.topic}
                          </span>
                          <span className="font-bold text-slate-950 tabular-nums">
                            {c.feeAmount > 0 ? `৳${Number(c.feeAmount).toLocaleString()}` : 'Free'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: AFFILIATE & REFERRAL PARTNER PROGRAM */}
            {activeTab === 'affiliate' && (
              <div className="space-y-6">
                {/* Summary & Share Card */}
                <div className="bg-slate-950 text-white rounded-2xl p-5 sm:p-7">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                        Partner Commission Program
                      </span>
                      <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1">
                        Earn 10% on Every Referral
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-300 mt-1">
                        Share your referral link with clients or friends. When they place a paid order, 10% is credited to your wallet.
                      </p>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 shrink-0 tabular-nums">
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">
                        Available Balance
                      </div>
                      <div className="text-2xl font-extrabold text-emerald-400 mt-0.5">
                        ৳{Number(referralData?.referralBalance || 0).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="pt-5 space-y-3">
                    <div className="text-xs font-semibold text-slate-300">
                      Your Referral Code:{' '}
                      <span className="font-mono text-white font-bold">
                        {referralData?.referralCode || 'Loading...'}
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        readOnly
                        value={referralShareLink}
                        className="flex-1 h-11 px-3.5 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-slate-200 font-mono"
                      />
                      <button
                        type="button"
                        onClick={handleCopyReferral}
                        className="h-11 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                        Copy Invite Link
                      </button>
                    </div>
                  </div>
                </div>

                {/* Withdraw Balance Form */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6">
                  <h3 className="text-base font-bold text-slate-950 flex items-center gap-2 mb-4">
                    <Wallet className="w-5 h-5 text-blue-600" />
                    Request Payout (Min ৳500)
                  </h3>
                  <form onSubmit={handleRequestPayout} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Amount (৳)
                      </label>
                      <input
                        type="number"
                        min={500}
                        step={50}
                        value={payoutAmount}
                        onChange={(e) => setPayoutAmount(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm tabular-nums"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Method
                      </label>
                      <select
                        value={payoutMethod}
                        onChange={(e) => setPayoutMethod(e.target.value as 'bkash' | 'nagad')}
                        className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm bg-white"
                      >
                        <option value="bkash">bKash Personal</option>
                        <option value="nagad">Nagad Personal</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Mobile Number
                      </label>
                      <input
                        type="tel"
                        placeholder="01XXXXXXXXX"
                        value={payoutNumber}
                        onChange={(e) => setPayoutNumber(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm"
                        required
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="submit"
                        disabled={isRequestingPayout || Number(referralData?.referralBalance || 0) < 500}
                        className="w-full h-11 px-4 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {isRequestingPayout ? 'Submitting...' : 'Withdraw'}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Commission & Payout History */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 text-sm font-bold text-slate-950 flex items-center gap-2">
                      <Users className="w-4 h-4 text-blue-600" />
                      Referral Commissions
                    </div>
                    <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                      {!referralData?.commissions?.length ? (
                        <p className="p-5 text-xs text-slate-500 text-center">
                          No referral commissions yet.
                        </p>
                      ) : (
                        referralData.commissions.map((comm: any) => (
                          <div key={comm.id} className="p-3.5 flex items-center justify-between text-xs">
                            <div>
                              <div className="font-mono font-bold text-slate-900">
                                #{comm.orderNumber}
                              </div>
                              <div className="text-slate-500 capitalize">{comm.status}</div>
                            </div>
                            <div className="font-extrabold text-emerald-600 tabular-nums">
                              +৳{Number(comm.commissionAmount || 0).toLocaleString()}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 text-sm font-bold text-slate-950 flex items-center gap-2">
                      <Wallet className="w-4 h-4 text-blue-600" />
                      Withdrawal History
                    </div>
                    <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                      {!referralData?.payouts?.length ? (
                        <p className="p-5 text-xs text-slate-500 text-center">
                          No withdrawal requests yet.
                        </p>
                      ) : (
                        referralData.payouts.map((p: any) => (
                          <div key={p.id} className="p-3.5 flex items-center justify-between text-xs">
                            <div>
                              <div className="font-semibold text-slate-900 uppercase">
                                {p.method} · {p.accountNumber}
                              </div>
                              <div className="text-slate-500 capitalize">{p.status}</div>
                            </div>
                            <div className="font-extrabold text-slate-950 tabular-nums">
                              ৳{Number(p.amount || 0).toLocaleString()}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Profile Summary */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-950 border-b border-slate-100 pb-3">
                Account Details
              </h2>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Role
                  </span>
                  <span className="font-medium text-slate-800 capitalize">
                    {String(profile?.role || 'customer').replace('_', ' ')}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Phone
                  </span>
                  <span className="font-medium text-slate-800 tabular-nums">
                    {profile?.phone || 'Not provided'}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Address
                  </span>
                  <span className="font-medium text-slate-800">
                    {profile?.address || 'Not provided'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 space-y-3">
              <h3 className="text-sm font-bold text-slate-950">Quick Services</h3>
              <Link
                to="/care-plans"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-900 transition-colors"
              >
                <span>Website Care &amp; Hosting Plans</span>
                <ArrowRight className="w-4 h-4 text-blue-600" />
              </Link>
              <Link
                to="/book-consultation"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-900 transition-colors"
              >
                <span>Book Strategy Consultation</span>
                <ArrowRight className="w-4 h-4 text-blue-600" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
