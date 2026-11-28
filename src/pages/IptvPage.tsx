import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Laptop,
  MonitorPlay,
  RefreshCw,
  ShoppingCart,
  Smartphone,
  Tv,
  Zap,
} from 'lucide-react';
import { useCartStore } from '../store/cart';
import Breadcrumb from '../components/Breadcrumb';
import toast from 'react-hot-toast';

interface IptvPackage {
  id: number;
  name: string;
  durationMonths: number;
  price: number;
  originalPrice?: number | null;
  description?: string | null;
  features?: string | null;
  status?: string | null;
}

function parseFeatures(raw?: string | null): string[] {
  const fallback = ['HD & 4K Streaming', 'Live Sports & Movies', '99.9% Server Uptime'];
  if (!raw || !raw.trim()) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function IptvPage() {
  const navigate = useNavigate();
  const [packages, setPackages] = useState<IptvPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedPkgId, setSelectedPkgId] = useState<number | null>(null);
  const addItem = useCartStore((state) => state.addItem);

  const fetchPackages = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/iptv/packages');
      if (!res.ok) {
        throw new Error('Could not load IPTV plans right now.');
      }
      const data = await res.json();
      const active = Array.isArray(data)
        ? data
            .filter((p: IptvPackage) => !p.status || p.status === 'active')
            .sort((a: IptvPackage, b: IptvPackage) => a.durationMonths - b.durationMonths)
        : [];
      setPackages(active);
      if (active.length > 0) {
        const defaultIdx = active.length > 1 ? 1 : 0;
        setSelectedPkgId(active[defaultIdx].id);
      }
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to load IPTV plans.');
      setPackages([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  const handleAddToCart = (pkg: IptvPackage) => {
    addItem({
      productId: pkg.id + 10000,
      productName: `IPTV: ${pkg.name} (${pkg.durationMonths} ${pkg.durationMonths === 1 ? 'Month' : 'Months'})`,
      price: pkg.price,
      quantity: 1,
      isDigital: true,
    });
    setSelectedPkgId(pkg.id);
    toast.success(`${pkg.name} added to cart`);
  };

  const handleOrderNow = (pkg: IptvPackage) => {
    addItem({
      productId: pkg.id + 10000,
      productName: `IPTV: ${pkg.name} (${pkg.durationMonths} ${pkg.durationMonths === 1 ? 'Month' : 'Months'})`,
      price: pkg.price,
      quantity: 1,
      isDigital: true,
    });
    navigate('/checkout');
  };

  const selectedPackage =
    packages.find((p) => p.id === selectedPkgId) || packages[1] || packages[0] || null;

  return (
    <div className="bg-slate-50 min-h-screen pb-28 lg:pb-24">
      <Breadcrumb items={[{ label: 'IPTV Plans' }]} />

      {/* Architectural Dark Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 md:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8">
            <div className="max-w-2xl">
              <p className="text-[11px] sm:text-xs font-semibold tracking-wider text-blue-400 uppercase mb-2 sm:mb-3">
                4K &amp; Full HD Streaming Access
              </p>
              <h1
                className="font-extrabold tracking-tight text-white leading-[1.1] text-balance"
                style={{ fontSize: 'clamp(1.65rem, 3.5vw, 3.125rem)' }}
              >
                High-Stability IPTV Subscriptions for Every Screen
              </h1>
              <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                10,000+ live sports, news, movies, and series channels with fast digital activation
                and anti-freeze servers.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-800/80 shrink-0">
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2.5 sm:px-4 sm:py-3">
                <div className="text-base sm:text-xl font-extrabold text-white tabular-nums">
                  10,000+
                </div>
                <div className="text-[10px] sm:text-xs text-slate-400 mt-0.5">Live Channels</div>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2.5 sm:px-4 sm:py-3">
                <div className="text-base sm:text-xl font-extrabold text-white tabular-nums">
                  99.9%
                </div>
                <div className="text-[10px] sm:text-xs text-slate-400 mt-0.5">Uptime SLA</div>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2.5 sm:px-4 sm:py-3">
                <div className="text-base sm:text-xl font-extrabold text-blue-400 tabular-nums">
                  4K HD
                </div>
                <div className="text-[10px] sm:text-xs text-slate-400 mt-0.5">Multi-Device</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 md:pt-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5 sm:mb-8">
          <div>
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
              Subscription Tiers
            </p>
            <h2 className="text-xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              Choose Your Plan
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Supports bKash, Nagad &amp; SSLCommerz · Instant code delivery in account
          </p>
        </div>

        {/* Packages Grid (2 Columns on Mobile, 4 on Desktop) */}
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-4 sm:p-6 animate-pulse space-y-4"
              >
                <div className="h-3 w-16 bg-slate-200 rounded" />
                <div className="h-5 w-3/4 bg-slate-200 rounded" />
                <div className="h-8 w-24 bg-slate-200 rounded" />
                <div className="space-y-2 pt-3 border-t border-slate-100">
                  <div className="h-3 w-full bg-slate-100 rounded" />
                  <div className="h-3 w-5/6 bg-slate-100 rounded" />
                  <div className="h-3 w-2/3 bg-slate-100 rounded" />
                </div>
                <div className="h-10 w-full bg-slate-200 rounded-xl" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 sm:p-10 text-center max-w-lg mx-auto">
            <p className="text-base font-bold text-slate-950">Unable to load IPTV plans</p>
            <p className="mt-1.5 text-sm text-slate-600">{loadError}</p>
            <button
              type="button"
              onClick={fetchPackages}
              className="mt-5 h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Try Again</span>
            </button>
          </div>
        ) : packages.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 sm:p-12 text-center max-w-lg mx-auto">
            <Tv className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-base font-bold text-slate-950">No active IPTV packages right now</p>
            <p className="mt-1.5 text-sm text-slate-600">
              Contact our team directly for custom or reseller IPTV subscriptions.
            </p>
            <Link
              to="/contact"
              className="mt-5 h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Contact Support</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {packages.map((pkg, index) => {
              const featuresList = parseFeatures(pkg.features);
              const isPopular = packages.length > 1 ? index === 1 : index === 0;
              const isSelected = selectedPackage?.id === pkg.id;
              const hasDiscount = Boolean(pkg.originalPrice && pkg.originalPrice > pkg.price);
              const savings = hasDiscount ? Number(pkg.originalPrice) - Number(pkg.price) : 0;

              return (
                <article
                  key={pkg.id}
                  onClick={() => setSelectedPkgId(pkg.id)}
                  className={`bg-white rounded-xl sm:rounded-2xl p-3.5 sm:p-6 flex flex-col justify-between transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-2 border-blue-600'
                      : isPopular
                        ? 'border border-slate-950'
                        : 'border border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5 sm:mb-4">
                      <span className="text-[11px] sm:text-xs font-bold tabular-nums text-blue-600 truncate">
                        {String(index + 1).padStart(2, '0')}.{' '}
                        {isPopular ? '· Most Popular' : `· ${pkg.durationMonths}M`}
                      </span>
                      <div
                        className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected || isPopular
                            ? 'bg-slate-950 text-white'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <Tv className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </div>
                    </div>

                    <h3 className="text-sm sm:text-xl font-bold text-slate-950 tracking-tight leading-snug line-clamp-2">
                      {pkg.name}
                    </h3>

                    <p className="mt-1 text-[11px] sm:text-xs text-slate-500 line-clamp-2">
                      {pkg.description ||
                        `${pkg.durationMonths} ${pkg.durationMonths === 1 ? 'Month' : 'Months'} Full Access`}
                    </p>

                    <div className="mt-3.5 sm:mt-5 pb-3.5 sm:pb-5 border-b border-slate-100">
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-xl sm:text-3xl font-extrabold text-slate-950 tabular-nums">
                          ৳{Number(pkg.price).toLocaleString()}
                        </span>
                        <span className="text-[11px] sm:text-xs text-slate-500 font-medium">
                          / {pkg.durationMonths}m
                        </span>
                      </div>
                      {hasDiscount && (
                        <div className="mt-1 flex items-center gap-2 text-[11px] sm:text-xs tabular-nums">
                          <span className="text-slate-400 line-through">
                            ৳{Number(pkg.originalPrice).toLocaleString()}
                          </span>
                          <span className="font-semibold text-emerald-700">
                            Save ৳{savings.toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>

                    <ul className="mt-3.5 sm:mt-5 space-y-2 sm:space-y-2.5 mb-4 sm:mb-6">
                      {featuresList.slice(0, 4).map((feature, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-[11px] sm:text-xs text-slate-700 leading-snug"
                        >
                          <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOrderNow(pkg);
                      }}
                      className={`w-full h-10 sm:h-11 px-3 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                        isPopular || isSelected
                          ? 'bg-blue-600 hover:bg-blue-500 text-white'
                          : 'bg-slate-950 hover:bg-blue-600 text-white'
                      }`}
                    >
                      <span>Order Now</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(pkg);
                      }}
                      className="w-full h-9 sm:h-10 px-3 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Supported Devices & Activation Flow */}
        <section className="mt-10 sm:mt-14 pt-8 sm:pt-10 border-t border-slate-200/80">
          <div className="mb-5 sm:mb-7">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
              Compatibility &amp; Setup
            </p>
            <h2 className="text-lg sm:text-2xl font-extrabold text-slate-950 tracking-tight">
              Works Across Your Favorite Devices
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[
              {
                icon: Tv,
                title: 'Smart TV & Android TV',
                desc: 'Samsung, LG, Sony, Mi TV & Android TV boxes.',
              },
              {
                icon: Smartphone,
                title: 'Android & iOS Phones',
                desc: 'Stream smoothly on 4G/5G or home Wi-Fi anywhere.',
              },
              {
                icon: Laptop,
                title: 'Windows & Mac',
                desc: 'Watch directly via desktop IPTV players or browser.',
              },
              {
                icon: Zap,
                title: 'Instant Activation',
                desc: 'Receive credentials in your account right after verification.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-3.5 sm:p-5"
                >
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-slate-100 text-blue-600 flex items-center justify-center mb-3">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-950 leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[11px] sm:text-xs text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Support Band */}
        <section className="mt-8 sm:mt-12 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-blue-600 flex items-center justify-center shrink-0">
              <MonitorPlay className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-950">
                Need help setting up on your TV or device?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Our support team guides you step by step after your subscription order.
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="h-11 sm:h-10 px-5 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-900 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Talk to Support</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </section>
      </div>

      {/* Mobile Sticky Bottom Quick-Checkout Bar */}
      {selectedPackage && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5">
          <div className="flex items-center justify-between gap-3 max-w-7xl mx-auto">
            <div className="min-w-0 tabular-nums">
              <div className="text-[11px] font-medium text-slate-500 truncate">
                {selectedPackage.name} ({selectedPackage.durationMonths}m)
              </div>
              <div className="text-base font-extrabold text-slate-950 truncate">
                ৳{Number(selectedPackage.price).toLocaleString()}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleAddToCart(selectedPackage)}
                aria-label="Add selected plan to cart"
                className="h-11 px-3.5 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 bg-white inline-flex items-center justify-center"
              >
                <ShoppingCart className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleOrderNow(selectedPackage)}
                className="h-11 px-5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <span>Order Plan</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
