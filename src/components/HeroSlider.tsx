import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Code,
  Monitor,
  ShoppingBag,
  Tv,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getCachedSettings, loadPublicSettings, onSettingsUpdated } from '../lib/branding';

interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  buttonText: string;
  buttonLink: string;
}

const CAPABILITY_TABS = [
  {
    id: 'saas',
    label: 'E-Commerce SaaS',
    title: 'Multi-Tenant Storefront & Checkout',
    description:
      'Launch high-converting online stores pre-configured for bKash, Nagad, SSLCommerz, and local courier tracking.',
    href: '/services/ecommerce-saas',
    cta: 'Explore E-Commerce SaaS',
    icon: Monitor,
    highlights: [
      { label: 'Payment Gateways', value: 'bKash · Nagad · Cards' },
      { label: 'Courier Sync', value: 'Pathao · Steadfast' },
      { label: 'Architecture', value: 'Mobile-First & SEO' },
    ],
  },
  {
    id: 'software',
    label: 'Custom Software',
    title: 'POS, Inventory & Business Systems',
    description:
      'Bespoke web applications, billing systems, and admin portals engineered around your operational workflows.',
    href: '/services/enterprise-software',
    cta: 'Explore Custom Software',
    icon: Code,
    highlights: [
      { label: 'Access Control', value: 'Role-Based Teams' },
      { label: 'Data Layer', value: 'Cloud-Synced & Exportable' },
      { label: 'Deployment', value: 'Managed Hosting' },
    ],
  },
  {
    id: 'commerce',
    label: 'Products & IPTV',
    title: 'Ready Hardware, Licenses & Subscriptions',
    description:
      'Browse ready-to-deploy POS hardware, software licenses, and instant-activation digital subscription packages.',
    href: '/products',
    cta: 'Browse Product Catalog',
    icon: ShoppingBag,
    highlights: [
      { label: 'Storefront', value: 'Instant Cart & Checkout' },
      { label: 'IPTV Plans', value: 'HD Multi-Device' },
      { label: 'Support', value: 'Dhaka Engineering Desk' },
    ],
  },
];

function parseBanners(raw: unknown): Banner[] {
  if (!raw || typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function HeroSlider() {
  const { t } = useTranslation();
  const initialCached = getCachedSettings();
  const [banners, setBanners] = useState<Banner[]>(() => parseBanners(initialCached?.heroBanners));
  const [bannersLoaded, setBannersLoaded] = useState(Boolean(initialCached));
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeTabId, setActiveTabId] = useState(CAPABILITY_TABS[0].id);

  useEffect(() => {
    loadPublicSettings()
      .then((data) => {
        if (data && Object.keys(data).length > 0) {
          setBanners(parseBanners(data.heroBanners));
        }
      })
      .catch(console.error)
      .finally(() => setBannersLoaded(true));

    return onSettingsUpdated((next) => {
      if (next.heroBanners !== undefined) {
        setBanners(parseBanners(next.heroBanners));
        setBannersLoaded(true);
      }
    });
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [banners.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % banners.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const activeTab =
    CAPABILITY_TABS.find((tab) => tab.id === activeTabId) || CAPABILITY_TABS[0];
  const ActiveTabIcon = activeTab.icon;

  if (!bannersLoaded) {
    return (
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-14 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-center min-h-[340px]">
            <div className="lg:col-span-6 space-y-4">
              <div className="h-3.5 w-40 rounded bg-slate-800/80 animate-pulse" />
              <div className="h-12 w-11/12 rounded-lg bg-slate-800/80 animate-pulse" />
              <div className="h-12 w-3/4 rounded-lg bg-slate-800/80 animate-pulse" />
              <div className="h-5 w-5/6 rounded bg-slate-800/60 animate-pulse mt-4" />
              <div className="flex gap-3 pt-3">
                <div className="h-11 w-40 rounded-xl bg-blue-900/50 animate-pulse" />
                <div className="h-11 w-36 rounded-xl bg-slate-800/70 animate-pulse" />
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="aspect-[16/10] w-full rounded-2xl bg-slate-900 border border-slate-800/80 animate-pulse" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (banners.length === 0) {
    return (
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-14 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-center">
            {/* Editorial Headline & Primary Actions */}
            <div className="lg:col-span-7">
              <p className="text-[11px] sm:text-xs font-semibold tracking-wider text-blue-400 uppercase mb-3 sm:mb-4">
                {t('home.heroBadge', 'Whiz Technologies · Dhaka')}
              </p>

              <h1
                className="font-extrabold tracking-tight text-white leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(1.875rem, 4.4vw, 3.75rem)' }}
              >
                {t('home.heroTitle1', 'Transform Your Business With')}{' '}
                <span className="text-blue-400">
                  {t('home.heroTitle2', 'Next-Gen Software')}
                </span>
              </h1>

              <p className="mt-3.5 sm:mt-5 text-sm sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                {t(
                  'home.heroSubtitle',
                  'Professional website development, custom software, and digital marketing tailored for modern businesses in Bangladesh and worldwide.'
                )}
              </p>

              <div className="mt-6 sm:mt-8 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3.5">
                <Link
                  to="/custom-order"
                  className="h-11 sm:h-12 px-4 sm:px-6 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>{t('home.getCustomQuote', 'Get a Custom Quote')}</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                </Link>
                <Link
                  to="/services"
                  className="h-11 sm:h-12 px-4 sm:px-6 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>{t('home.exploreServices', 'Explore Services')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 shrink-0" />
                </Link>
              </div>

              {/* Clean Quick-Nav Shortcuts */}
              <div className="mt-7 sm:mt-10 pt-5 sm:pt-7 border-t border-slate-800/90 grid grid-cols-3 gap-2 sm:gap-4 max-w-xl">
                <Link
                  to="/services"
                  className="group p-2.5 sm:p-0 rounded-xl bg-slate-900/70 sm:bg-transparent border border-slate-800/80 sm:border-0"
                >
                  <div className="text-[11px] sm:text-xs font-medium text-slate-400 group-hover:text-blue-400 transition-colors">
                    Engineering
                  </div>
                  <div className="mt-0.5 text-xs sm:text-sm font-semibold text-white truncate">
                    Web &amp; SaaS
                  </div>
                </Link>
                <Link
                  to="/products"
                  className="group p-2.5 sm:p-0 rounded-xl bg-slate-900/70 sm:bg-transparent border border-slate-800/80 sm:border-0"
                >
                  <div className="text-[11px] sm:text-xs font-medium text-slate-400 group-hover:text-blue-400 transition-colors">
                    Catalog
                  </div>
                  <div className="mt-0.5 text-xs sm:text-sm font-semibold text-white truncate">
                    POS &amp; Plans
                  </div>
                </Link>
                <Link
                  to="/iptv"
                  className="group p-2.5 sm:p-0 rounded-xl bg-slate-900/70 sm:bg-transparent border border-slate-800/80 sm:border-0"
                >
                  <div className="text-[11px] sm:text-xs font-medium text-slate-400 group-hover:text-blue-400 transition-colors flex items-center gap-1">
                    <Tv className="w-3 h-3 shrink-0" /> Streaming
                  </div>
                  <div className="mt-0.5 text-xs sm:text-sm font-semibold text-white truncate">
                    IPTV Plans
                  </div>
                </Link>
              </div>
            </div>

            {/* Interactive Platform Architecture Switcher */}
            <div className="lg:col-span-5">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6">
                <div className="flex flex-wrap gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800/80 mb-6">
                  {CAPABILITY_TABS.map((tab) => {
                    const selected = tab.id === activeTab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTabId(tab.id)}
                        className={`flex-1 min-w-[96px] px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                          selected
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                      {activeTab.label}
                    </div>
                    <h2 className="mt-1.5 text-lg font-bold text-white leading-snug">
                      {activeTab.title}
                    </h2>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 text-blue-400 flex items-center justify-center shrink-0">
                    <ActiveTabIcon className="w-5 h-5" />
                  </div>
                </div>

                <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                  {activeTab.description}
                </p>

                <dl className="mt-6 divide-y divide-slate-800 border-y border-slate-800 text-xs">
                  {activeTab.highlights.map((item) => (
                    <div key={item.label} className="py-3 flex items-center justify-between gap-3">
                      <dt className="text-slate-400">{item.label}</dt>
                      <dd className="font-semibold text-white text-right">{item.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <Link
                    to={activeTab.href}
                    className="text-xs font-semibold text-blue-400 hover:text-blue-300 inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>{activeTab.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/contact"
                    className="text-xs font-medium text-slate-400 hover:text-white transition-colors"
                  >
                    Contact Sales
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const currentBanner = banners[currentSlide] || banners[0];

  return (
    <section className="bg-slate-950 text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-12 items-center">
          {/* Left Editorial Content */}
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2.5 mb-3 sm:mb-4">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-400">
                Whiz Technologies · Dhaka
              </span>
              {banners.length > 1 && (
                <>
                  <span className="text-slate-700">·</span>
                  <span className="text-[11px] sm:text-xs font-semibold text-slate-400 tabular-nums">
                    {String(currentSlide + 1).padStart(2, '0')} /{' '}
                    {String(banners.length).padStart(2, '0')}
                  </span>
                </>
              )}
            </div>

            <h1
              className="font-extrabold tracking-tight text-white leading-[1.08] text-balance"
              style={{ fontSize: 'clamp(1.875rem, 4.2vw, 3.5rem)' }}
            >
              {currentBanner.title}
            </h1>

            {currentBanner.subtitle && (
              <p className="mt-3.5 sm:mt-5 text-sm sm:text-lg text-slate-300 max-w-xl leading-relaxed">
                {currentBanner.subtitle}
              </p>
            )}

            <div className="mt-6 sm:mt-8 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3.5">
              {currentBanner.buttonText && (
                <Link
                  to={currentBanner.buttonLink || '/custom-order'}
                  className="h-11 sm:h-12 px-4 sm:px-6 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors"
                >
                  <span className="truncate">{currentBanner.buttonText}</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                </Link>
              )}
              <Link
                to="/services"
                className="h-11 sm:h-12 px-4 sm:px-6 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <span>{t('home.exploreServices', 'Explore Services')}</span>
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 shrink-0" />
              </Link>
            </div>

            {banners.length > 1 && (
              <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-slate-800/90 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {banners.map((banner, index) => (
                    <button
                      key={banner.id || index}
                      type="button"
                      onClick={() => setCurrentSlide(index)}
                      className={`h-1.5 rounded-sm transition-all duration-300 ${
                        index === currentSlide
                          ? 'w-8 bg-blue-500'
                          : 'w-3 bg-slate-700 hover:bg-slate-500'
                      }`}
                      aria-label={`Go to slide ${index + 1}`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous slide"
                    className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 inline-flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next slide"
                    className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 inline-flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Framed Showcase Visual */}
          <div className="lg:col-span-6">
            <div className="relative rounded-xl sm:rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 aspect-[16/9] sm:aspect-[16/10]">
              {currentBanner.imageUrl ? (
                <img
                  key={currentBanner.id || currentSlide}
                  src={currentBanner.imageUrl}
                  alt={currentBanner.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                  <Monitor className="w-12 h-12 text-blue-400" />
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 h-16 sm:h-20 bg-gradient-to-t from-slate-950/70 to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
