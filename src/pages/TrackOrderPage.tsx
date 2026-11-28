import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Package,
  CheckCircle2,
  Clock,
  Truck,
  ShieldCheck,
  XCircle,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';

interface TrackedOrder {
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod?: string | null;
  totalAmount: number;
  createdAt?: string | null;
  items: Array<{
    id: number;
    productName: string;
    quantity: number;
    price: number;
  }>;
}

interface RecentOrderEntry {
  orderNumber: string;
  totalAmount: number;
  createdAt?: string;
}

const ORDER_STAGES = [
  { key: 'pending', label: 'Order Placed', desc: 'Order received and queued for review.' },
  { key: 'confirmed', label: 'Confirmed', desc: 'Order details verified by our team.' },
  { key: 'processing', label: 'Processing', desc: 'Items are being prepared or provisioned.' },
  { key: 'shipped', label: 'Shipped', desc: 'Handed over for delivery or courier dispatch.' },
  { key: 'delivered', label: 'Delivered', desc: 'Order completed and delivered.' },
];

export default function TrackOrderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('order') || '';

  const [orderInput, setOrderInput] = useState(initialQuery);
  const [orderData, setOrderData] = useState<TrackedOrder | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrderEntry[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('whiz_recent_orders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setRecentOrders(parsed.slice(0, 5));
      }
    } catch {
      // Ignore invalid localStorage payload
    }
  }, []);

  const lookupOrder = useCallback(
    async (rawCode: string) => {
      const normalized = rawCode.trim().replace(/^#/, '').toUpperCase();
      if (!normalized) {
        setError('Please enter an order ID (for example: WHIZ-A1B2C3).');
        setOrderData(null);
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/orders/track/${encodeURIComponent(normalized)}`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || 'Order not found');
        }
        setOrderData(data);
        setSearchParams({ order: normalized }, { replace: true });
      } catch (err: any) {
        setOrderData(null);
        setError(err?.message || 'Unable to find that order.');
      } finally {
        setIsLoading(false);
      }
    },
    [setSearchParams]
  );

  useEffect(() => {
    if (initialQuery) {
      lookupOrder(initialQuery);
    }
    // Run only when URL param changes externally on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupOrder(orderInput);
  };

  const currentStageIndex = orderData
    ? ORDER_STAGES.findIndex((stage) => stage.key === orderData.status)
    : -1;
  const isCancelledOrRefunded =
    orderData?.status === 'cancelled' || orderData?.status === 'refunded';

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <Breadcrumb items={[{ label: 'Track Order' }]} />

      {/* Architectural Dark Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-400 mb-3">
              Order Status Lookup
            </p>
            <h1
              className="font-extrabold tracking-tight text-white leading-[1.1]"
              style={{ fontSize: 'clamp(2rem, 3.5vw, 3.125rem)' }}
            >
              Track Your Order in Real Time
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
              Enter your Whiz order ID to check payment verification, fulfillment progress, and item
              details without signing in.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Search Panel */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={orderInput}
                onChange={(e) => setOrderInput(e.target.value)}
                placeholder="Enter Order ID (e.g. WHIZ-8F3A21)"
                aria-label="Order Number"
                className="w-full h-12 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-950 uppercase placeholder:normal-case placeholder:font-normal focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none transition-colors tabular-nums"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="h-12 px-6 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors disabled:opacity-60"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Track Order</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {recentOrders.length > 0 && (
            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 mr-1">Recent orders:</span>
              {recentOrders.map((entry) => (
                <button
                  key={entry.orderNumber}
                  type="button"
                  onClick={() => {
                    setOrderInput(entry.orderNumber);
                    lookupOrder(entry.orderNumber);
                  }}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 tabular-nums transition-colors"
                >
                  #{entry.orderNumber}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="mt-6 bg-white rounded-2xl border border-red-200 p-6 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <XCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-950">Order Not Found</h2>
              <p className="mt-1 text-sm text-slate-600">{error}</p>
            </div>
          </div>
        )}

        {/* Order Result Panel */}
        {orderData && (
          <div className="mt-6 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Order Reference
                  </div>
                  <h2 className="mt-1 text-2xl font-extrabold text-slate-950 tabular-nums">
                    #{orderData.orderNumber}
                  </h2>
                  {orderData.createdAt && (
                    <p className="mt-1 text-xs text-slate-500 tabular-nums">
                      Placed on {new Date(orderData.createdAt).toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider ${
                      orderData.paymentStatus === 'paid'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : orderData.paymentStatus === 'failed'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    Payment: {orderData.paymentStatus || 'unpaid'}
                  </span>
                  <span className="px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-900 border border-slate-200">
                    Status: {orderData.status}
                  </span>
                </div>
              </div>

              {/* Status Timeline */}
              {isCancelledOrRefunded ? (
                <div className="py-6 flex items-start gap-4 text-red-700">
                  <XCircle className="w-6 h-6 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-bold capitalize">Order {orderData.status}</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      This order has been marked as {orderData.status}. Please contact support if
                      you have questions.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-6 divide-y divide-slate-100">
                  {ORDER_STAGES.map((stage, index) => {
                    const completed = currentStageIndex >= index;
                    const isCurrent = currentStageIndex === index;
                    return (
                      <div key={stage.key} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                            completed
                              ? 'bg-slate-950 text-white'
                              : 'bg-slate-100 text-slate-400 border border-slate-200'
                          }`}
                        >
                          {completed ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : index === 3 ? (
                            <Truck className="w-4 h-4" />
                          ) : (
                            <Clock className="w-4 h-4" />
                          )}
                        </div>
                        <div className="flex-grow">
                          <div className="flex items-center justify-between gap-2">
                            <h3
                              className={`text-sm font-bold ${
                                completed ? 'text-slate-950' : 'text-slate-400'
                              }`}
                            >
                              {String(index + 1).padStart(2, '0')}. {stage.label}
                            </h3>
                            {isCurrent && (
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                                Current Stage
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">{stage.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Items Summary */}
              <div className="pt-6 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-950 mb-3 flex items-center gap-2">
                  <Package className="w-4 h-4 text-blue-600" />
                  <span>Order Items</span>
                </h3>
                <div className="divide-y divide-slate-100 text-sm">
                  {orderData.items.map((item) => (
                    <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                      <span className="text-slate-700">
                        {item.productName}{' '}
                        <span className="text-slate-400 tabular-nums">× {item.quantity}</span>
                      </span>
                      <span className="font-semibold text-slate-950 tabular-nums">
                        ৳{(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between text-sm">
                  <div className="text-slate-500">
                    Payment Method:{' '}
                    <span className="font-semibold text-slate-900 uppercase">
                      {(orderData.paymentMethod || 'N/A').replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-500 mr-2">Total</span>
                    <span className="text-xl font-extrabold text-slate-950 tabular-nums">
                      ৳{Number(orderData.totalAmount || 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" />
                <span>Need faster dispatch or payment verification assistance?</span>
              </div>
              <Link
                to="/contact"
                className="h-9 px-4 rounded-lg border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-900 inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors"
              >
                Contact Support
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
