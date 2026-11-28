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
    href: '/services/website-development',
    cta: 'Explore Web Development',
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
    href: '/services/web-based-software',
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

export default function HeroSlider() {
  const { t } = useTranslation();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeTabId, setActiveTabId] = useState(CAPABILITY_TABS[0].id);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.text().then((txt) => (txt ? JSON.parse(txt) : {})))
      .then((data) => {
        if (data.heroBanners) {
          try {
            const parsed = data.heroBanners.trim() ? JSON.parse(data.heroBanners) : [];
            if (Array.isArray(parsed) && parsed.length > 0) {
              setBanners(parsed);
            }
          } catch {
            console.error('Failed to parse banners');
          }
        }
      })
      .catch(console.error);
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

  if (banners.length === 0) {
    return (
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Editorial Headline & Primary Actions */}
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-wider text-blue-400 uppercase mb-4">
                {t('home.heroBadge', 'Whiz Technologies · Dhaka')}
              </p>

              <h1
                className="font-extrabold tracking-tight text-white leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)' }}
              >
                {t('home.heroTitle1', 'Transform Your Business With')}{' '}
                <span className="text-blue-400">
                  {t('home.heroTitle2', 'Next-Gen Software')}
                </span>
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                {t(
                  'home.heroSubtitle',
                  'Professional website development, custom software, and digital marketing tailored for modern businesses in Bangladesh and worldwide.'
                )}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/custom-order"
                  className="h-12 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>{t('home.getCustomQuote', 'Get a Custom Quote')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/services"
                  className="h-12 px-6 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>{t('home.exploreServices', 'Explore Services')}</span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400" />
                </Link>
              </div>

              {/* Clean Quick-Nav Shortcuts */}
              <div className="mt-10 pt-7 border-t border-slate-800/90 grid grid-cols-3 gap-4 max-w-xl">
                <Link to="/services" className="group">
                  <div className="text-xs font-medium text-slate-400 group-hover:text-blue-400 transition-colors">
                    Engineering
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-white">
                    Web &amp; SaaS Builds
                  </div>
                </Link>
                <Link to="/products" className="group">
                  <div className="text-xs font-medium text-slate-400 group-hover:text-blue-400 transition-colors">
                    Catalog
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-white">
                    Hardware &amp; POS
                  </div>
                </Link>
                <Link to="/iptv" className="group">
                  <div className="text-xs font-medium text-slate-400 group-hover:text-blue-400 transition-colors flex items-center gap-1">
                    <Tv className="w-3 h-3" /> Streaming
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-white">
                    IPTV Packages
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

  return (
    <section className="relative w-full h-[520px] md:h-[600px] lg:h-[640px] bg-slate-950 overflow-hidden border-b border-slate-800">
      {banners.map((banner, index) => (
        <div
          key={banner.id}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
            index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          {banner.imageUrl ? (
            <div className="absolute inset-0">
              <img
                src={banner.imageUrl}
                alt={banner.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/35" />
            </div>
          ) : (
            <div className="absolute inset-0 bg-slate-950" />
          )}

          <div className="relative z-20 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-400 mb-3 tabular-nums">
                {String(index + 1).padStart(2, '0')} / {String(banners.length).padStart(2, '0')}
              </p>
              <h1
                className="font-extrabold tracking-tight mb-4 leading-[1.08] text-white text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)' }}
              >
                {banner.title}
              </h1>
              {banner.subtitle && (
                <p className="text-base sm:text-lg text-slate-200 max-w-xl mb-8 leading-relaxed">
                  {banner.subtitle}
                </p>
              )}
              {banner.buttonText && (
                <Link
                  to={banner.buttonLink || '/'}
                  className="h-12 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <span>{banner.buttonText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      ))}

      {banners.length > 1 && (
        <>
          <div className="absolute bottom-6 right-6 z-30 flex items-center gap-2">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="w-10 h-10 rounded-xl bg-slate-950/70 hover:bg-slate-950 text-white border border-white/15 inline-flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="w-10 h-10 rounded-xl bg-slate-950/70 hover:bg-slate-950 text-white border border-white/15 inline-flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="absolute bottom-7 left-4 sm:left-8 z-30 flex items-center gap-2 max-w-7xl">
            {banners.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setCurrentSlide(index)}
                className={`h-1.5 rounded-sm transition-all duration-300 ${
                  index === currentSlide
                    ? 'w-8 bg-blue-500'
                    : 'w-3 bg-white/40 hover:bg-white/75'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
