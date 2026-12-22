import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Code,
  Monitor,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Store,
  TrendingUp,
  Tv,
  Zap,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import HeroSlider from '../components/HeroSlider';
import { getCachedSettings, loadPublicSettings, onSettingsUpdated } from '../lib/branding';

function ProductCardMedia({
  src,
  alt,
  hasSale,
}: {
  src?: string | null;
  alt: string;
  hasSale: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative aspect-[4/3] bg-slate-100 flex items-center justify-center overflow-hidden">
      {hasSale && (
        <span className="absolute top-3 left-3 bg-slate-950 text-white text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md z-10">
          Sale
        </span>
      )}
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200/70 flex items-center justify-center">
          <ShoppingBag className="w-10 h-10 text-slate-300" />
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  const { t } = useTranslation();

  const [settings, setSettings] = useState<any>(() => ({
    homeStatsEnabled: 'true',
    homeStat1Value: '10K+',
    homeStat1Label: t('home.stat1', 'Active Stores'),
    homeStat2Value: '99.9%',
    homeStat2Label: t('home.stat2', 'Uptime'),
    homeStat3Value: '24/7',
    homeStat3Label: t('home.stat3', 'Support'),
    homeStat4Value: '5M+',
    homeStat4Label: t('home.stat4', 'Products Sold'),

    homeCtaEnabled: 'true',
    homeCtaTitle: t('home.ctaTitle', 'Ready to start your journey?'),
    homeCtaSubtitle: t(
      'home.ctaSubtitle',
      'Partner with Whiz Technologies to elevate your digital presence and grow online.'
    ),
    homeCtaBtnText: t('home.ctaBtn', 'Get Started Today'),
    homeCtaBtnLink: '/register',

    homeFeaturesEnabled: 'true',
    homeFeature1Title: t('home.feat1Title', 'Lightning Fast'),
    homeFeature1Desc: t(
      'home.feat1Desc',
      'Optimized for speed and performance to ensure the best user experience.'
    ),
    homeFeature2Title: t('home.feat2Title', 'Secure Platform'),
    homeFeature2Desc: t(
      'home.feat2Desc',
      'Bank-grade security protocols to protect your data and transactions.'
    ),
    homeFeature3Title: t('home.feat3Title', 'Mobile Ready'),
    homeFeature3Desc: t(
      'home.feat3Desc',
      'Fully responsive design that looks perfect on all devices.'
    ),
    ...(getCachedSettings() || {}),
  }));

  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [productsLoaded, setProductsLoaded] = useState(false);

  useEffect(() => {
    loadPublicSettings()
      .then((data) => {
        if (data && Object.keys(data).length > 0) {
          setSettings((prev: any) => ({ ...prev, ...data }));
        }
      })
      .catch(console.error);

    const unsubscribe = onSettingsUpdated((next) => {
      setSettings((prev: any) => ({ ...prev, ...next }));
    });

    fetch('/api/shop/products', { cache: 'no-store' })
      .then((res) => res.text().then((txt) => (txt ? JSON.parse(txt) : [])))
      .then((data) => {
        if (Array.isArray(data)) {
          setFeaturedProducts(data.slice(0, 4));
        }
      })
      .catch(console.error)
      .finally(() => setProductsLoaded(true));

    return unsubscribe;
  }, []);

  const serviceCards = [
    {
      num: '01.',
      title: t('home.service1Title'),
      desc: t('home.service1Desc'),
      to: '/services/ecommerce-saas',
      icon: Monitor,
    },
    {
      num: '02.',
      title: t('home.service2Title'),
      desc: t('home.service2Desc'),
      to: '/services/enterprise-software',
      icon: Code,
    },
    {
      num: '03.',
      title: t('home.service3Title'),
      desc: t('home.service3Desc'),
      to: '/services/digital-marketing',
      icon: TrendingUp,
    },
    {
      num: '04.',
      title: t('home.service4Title'),
      desc: t('home.service4Desc'),
      to: '/iptv',
      icon: Tv,
    },
  ];

  const featureIcons = [Zap, ShieldCheck, Smartphone];

  return (
    <div className="flex flex-col bg-slate-50">
      {/* Hero Section */}
      <HeroSlider />

      {/* Mobile Quick-Access Strip */}
      <section className="md:hidden bg-white border-b border-slate-200/80 px-4 py-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <Link
            to="/supermarket"
            className="min-w-[78px] flex-1 flex flex-col items-center justify-center gap-1.5 py-2.5 px-1.5 rounded-xl bg-slate-950 border border-slate-950 text-white active:bg-slate-800 shrink-0"
          >
            <Store className="w-4 h-4 text-blue-400" />
            <span className="text-[11px] font-semibold truncate max-w-full">Supermarket</span>
          </Link>
          <Link
            to="/services"
            className="min-w-[70px] flex-1 flex flex-col items-center justify-center gap-1.5 py-2.5 px-1 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-900 active:bg-slate-100 shrink-0"
          >
            <Monitor className="w-4 h-4 text-blue-600" />
            <span className="text-[11px] font-semibold truncate max-w-full">Services</span>
          </Link>
          <Link
            to="/products"
            className="min-w-[64px] flex-1 flex flex-col items-center justify-center gap-1.5 py-2.5 px-1 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-900 active:bg-slate-100 shrink-0"
          >
            <ShoppingBag className="w-4 h-4 text-blue-600" />
            <span className="text-[11px] font-semibold truncate max-w-full">Shop</span>
          </Link>
          <Link
            to="/estimator"
            className="min-w-[68px] flex-1 flex flex-col items-center justify-center gap-1.5 py-2.5 px-1 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-900 active:bg-slate-100 shrink-0"
          >
            <Calculator className="w-4 h-4 text-blue-600" />
            <span className="text-[11px] font-semibold truncate max-w-full">Estimate</span>
          </Link>
          <Link
            to="/track-order"
            className="min-w-[64px] flex-1 flex flex-col items-center justify-center gap-1.5 py-2.5 px-1 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-900 active:bg-slate-100 shrink-0"
          >
            <PackageCheck className="w-4 h-4 text-blue-600" />
            <span className="text-[11px] font-semibold truncate max-w-full">Track</span>
          </Link>
        </div>
      </section>

      {/* Architectural Metric Strip */}
      {settings.homeStatsEnabled === 'true' && (
        <section className="bg-white border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((num, idx) => {
                const rawLabel = settings[`homeStat${num}Label`];
                const label =
                  rawLabel === 'Active Stores'
                    ? t('home.stat1', 'Active Stores')
                    : rawLabel === 'Uptime'
                      ? t('home.stat2', 'Uptime')
                      : rawLabel === 'Support'
                        ? t('home.stat3', 'Support')
                        : rawLabel === 'Products Sold'
                          ? t('home.stat4', 'Products Sold')
                          : rawLabel;

                return (
                  <div
                    key={num}
                    className={`py-5 sm:py-8 lg:py-10 ${
                      idx < 2 ? 'border-b lg:border-b-0 border-slate-200/80' : ''
                    } ${idx % 2 === 0 ? 'border-r border-slate-200/80 pr-4' : 'pl-5 sm:pl-6 lg:pr-6'} ${
                      idx === 1 ? 'lg:border-r lg:border-slate-200/80' : ''
                    } ${idx === 2 ? 'lg:pl-8' : ''} ${idx === 3 ? 'lg:pl-8' : ''}`}
                  >
                    <div className="text-2xl sm:text-4xl font-extrabold text-slate-950 tracking-tight tabular-nums">
                      {settings[`homeStat${num}Value`]}
                    </div>
                    <div className="mt-1 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Services Overview (2 Columns on Mobile, 4 on Desktop) */}
      <section className="py-10 sm:py-16 md:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-7 sm:mb-12">
            <div className="max-w-2xl">
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1.5 sm:mb-2">
                Core Capabilities
              </p>
              <h2
                className="font-extrabold text-slate-950 tracking-tight leading-[1.12]"
                style={{ fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}
              >
                {t('home.ourServices')}
              </h2>
              <p className="mt-2 sm:mt-3 text-xs sm:text-base text-slate-600 leading-relaxed hidden sm:block">
                {t('home.servicesSubtitle')}
              </p>
            </div>

            <Link
              to="/services"
              className="h-9 sm:h-10 px-3 sm:px-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <span>All Services</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {serviceCards.map((service) => {
              const Icon = service.icon;
              return (
                <Link
                  key={service.num}
                  to={service.to}
                  className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 hover:border-slate-300 p-4 sm:p-6 flex flex-col justify-between group transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 sm:gap-3 mb-3.5 sm:mb-6">
                      <span className="text-[11px] sm:text-xs font-bold text-slate-400 tabular-nums">
                        {service.num}
                      </span>
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-slate-100 group-hover:bg-slate-950 text-blue-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                    </div>

                    <h3 className="text-sm sm:text-lg font-bold text-slate-950 group-hover:text-blue-600 transition-colors leading-snug">
                      {service.title}
                    </h3>
                    <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3 sm:line-clamp-none">
                      {service.desc}
                    </p>
                  </div>

                  <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs font-semibold text-slate-700 group-hover:text-blue-600 transition-colors">
                    <span>{t('home.learnMore')}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      {(!productsLoaded || featuredProducts.length > 0) && (
        <section className="py-10 sm:py-16 md:py-24 bg-white border-y border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4 mb-7 sm:mb-12">
              <div className="max-w-2xl">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1.5 sm:mb-2">
                  Hardware &amp; Digital Catalog
                </p>
                <h2
                  className="font-extrabold text-slate-950 tracking-tight leading-[1.12]"
                  style={{ fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}
                >
                  {t('home.trendingProducts')}
                </h2>
                <p className="mt-2 sm:mt-3 text-xs sm:text-base text-slate-600 leading-relaxed hidden sm:block">
                  {t('home.trendingSubtitle')}
                </p>
              </div>
              <Link
                to="/products"
                className="h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <span className="sm:hidden">View All</span>
                <span className="hidden sm:inline">{t('home.viewAllProducts')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {!productsLoaded ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 animate-pulse">
                {[0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="rounded-xl sm:rounded-2xl border border-slate-200/80 overflow-hidden bg-white"
                  >
                    <div className="aspect-[4/3] bg-slate-100" />
                    <div className="p-3.5 sm:p-5 space-y-2.5 sm:space-y-3">
                      <div className="h-4 sm:h-5 w-3/4 bg-slate-200 rounded" />
                      <div className="h-4 sm:h-5 w-1/3 bg-slate-200 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
                {featuredProducts.map((product) => {
                  const hasSale =
                    typeof product.salePrice === 'number' &&
                    product.salePrice > 0 &&
                    product.salePrice < product.price;
                  const displayPrice = hasSale ? product.salePrice : product.price;

                  return (
                    <Link
                      key={product.id}
                      to={`/products/${product.slug || product.id}`}
                      className="group flex flex-col bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 hover:border-slate-300 transition-colors overflow-hidden"
                    >
                      <ProductCardMedia
                        src={product.featuredImage}
                        alt={product.name}
                        hasSale={Boolean(hasSale)}
                      />
                      <div className="p-3.5 sm:p-5 flex flex-col flex-grow">
                        <h3 className="font-bold text-slate-950 text-sm sm:text-base leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
                          {product.name}
                        </h3>
                        <div className="mt-auto pt-3 sm:pt-4 border-t border-slate-100 flex items-end justify-between gap-2 sm:gap-3">
                          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
                            <span className="text-base sm:text-lg font-extrabold text-slate-950 tabular-nums">
                              ৳{Number(displayPrice || 0).toLocaleString()}
                            </span>
                            {hasSale && (
                              <span className="text-[11px] sm:text-xs font-medium text-slate-400 line-through tabular-nums">
                                ৳{Number(product.price || 0).toLocaleString()}
                              </span>
                            )}
                          </div>
                          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-100 group-hover:bg-slate-950 text-slate-700 group-hover:text-white inline-flex items-center justify-center shrink-0 transition-colors">
                            <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Engineering Pillars (Why Choose Us) */}
      {settings.homeFeaturesEnabled === 'true' && (
        <section className="py-12 sm:py-16 md:py-24 bg-slate-950 text-white border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-start">
              <div className="lg:col-span-5">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-400 mb-2 sm:mb-3">
                  Infrastructure &amp; Standards
                </p>
                <h2
                  className="font-extrabold tracking-tight text-white leading-[1.1]"
                  style={{ fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}
                >
                  {t('home.whyChooseUs')}
                </h2>
                <p className="mt-3 sm:mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                  {t('home.whyChooseUsSubtitle')}
                </p>
                <div className="mt-5 sm:mt-7">
                  <Link
                    to="/portfolio"
                    className="h-10 px-4 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <span>Explore Portfolio</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-blue-400" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 divide-y divide-slate-800 border-y border-slate-800">
                {[1, 2, 3].map((num, idx) => {
                  const Icon = featureIcons[idx] || Zap;
                  const rawTitle = settings[`homeFeature${num}Title`];
                  const rawDesc = settings[`homeFeature${num}Desc`];

                  const title =
                    rawTitle === 'Lightning Fast'
                      ? t('home.feat1Title', 'Lightning Fast')
                      : rawTitle === 'Secure Platform'
                        ? t('home.feat2Title', 'Secure Platform')
                        : rawTitle === 'Mobile Ready'
                          ? t('home.feat3Title', 'Mobile Ready')
                          : rawTitle;

                  const desc =
                    rawDesc ===
                    'Optimized for speed and performance to ensure the best user experience.'
                      ? t(
                          'home.feat1Desc',
                          'Optimized for speed and performance to ensure the best user experience.'
                        )
                      : rawDesc ===
                          'Bank-grade security protocols to protect your data and transactions.'
                        ? t(
                            'home.feat2Desc',
                            'Bank-grade security protocols to protect your data and transactions.'
                          )
                        : rawDesc ===
                            'Fully responsive design that looks perfect on all devices.'
                          ? t(
                              'home.feat3Desc',
                              'Fully responsive design that looks perfect on all devices.'
                            )
                          : rawDesc;

                  return (
                    <div key={num} className="py-5 sm:py-7 flex items-start gap-3.5 sm:gap-5">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900 border border-slate-800 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-500 tabular-nums">
                            {String(num).padStart(2, '0')}.
                          </span>
                          <h3 className="text-base sm:text-lg font-bold text-white">{title}</h3>
                        </div>
                        <p className="mt-1.5 sm:mt-2 text-xs sm:text-base text-slate-400 leading-relaxed">
                          {desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Dynamic CTA Band */}
      {settings.homeCtaEnabled === 'true' && (
        <section className="py-10 sm:py-16 md:py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-10 lg:p-14">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8">
                <div className="max-w-2xl">
                  <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1.5 sm:mb-2">
                    Start Building
                  </p>
                  <h2
                    className="font-extrabold text-slate-950 tracking-tight leading-[1.12] text-balance"
                    style={{ fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}
                  >
                    {settings.homeCtaTitle === 'Ready to start your journey?'
                      ? t('home.ctaTitle', 'Ready to start your journey?')
                      : settings.homeCtaTitle}
                  </h2>
                  <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {settings.homeCtaSubtitle ===
                    'Partner with Whiz Technologies to elevate your digital presence and grow online.'
                      ? t(
                          'home.ctaSubtitle',
                          'Partner with Whiz Technologies to elevate your digital presence and grow online.'
                        )
                      : settings.homeCtaSubtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
                  <Link
                    to={settings.homeCtaBtnLink || '/register'}
                    className="h-11 sm:h-12 px-5 sm:px-6 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>
                      {settings.homeCtaBtnText === 'Get Started Today'
                        ? t('home.ctaBtn', 'Get Started Today')
                        : settings.homeCtaBtnText}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/estimator"
                    className="h-11 sm:h-12 px-5 sm:px-6 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 text-xs sm:text-sm font-semibold inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors"
                  >
                    Estimate Project Cost
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
