import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Calculator,
  Code,
  Globe,
  Layers,
  Layout,
  Monitor,
  RefreshCw,
  Search,
  Smartphone,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';

interface ServiceItem {
  id: number;
  name: string;
  slug: string;
  shortDescription?: string | null;
  fullDescription?: string | null;
  icon?: string | null;
  featuredImage?: string | null;
  price?: number | null;
  status?: string | null;
  sortOrder?: number | null;
}

type PriceFilter = 'all' | 'fixed' | 'custom';

function ServiceIcon({ name, className = 'w-5 h-5' }: { name?: string | null; className?: string }) {
  const key = (name || '').toLowerCase().trim();
  if (key.includes('monitor') || key.includes('layout') || key.includes('web')) {
    return <Monitor className={className} />;
  }
  if (key.includes('code') || key.includes('software') || key.includes('dev')) {
    return <Code className={className} />;
  }
  if (key.includes('trend') || key.includes('market') || key.includes('seo')) {
    return <TrendingUp className={className} />;
  }
  if (key.includes('globe') || key.includes('cloud')) {
    return <Globe className={className} />;
  }
  if (key.includes('phone') || key.includes('mobile') || key.includes('app')) {
    return <Smartphone className={className} />;
  }
  if (key.includes('briefcase') || key.includes('consult')) {
    return <Briefcase className={className} />;
  }
  if (key.includes('zap') || key.includes('fast')) {
    return <Zap className={className} />;
  }
  if (key.includes('layer')) {
    return <Layers className={className} />;
  }
  return <Layout className={className} />;
}

function ServiceMediaFrame({
  imageUrl,
  title,
  icon,
  aspectClass = 'aspect-[4/3]',
}: {
  imageUrl?: string | null;
  title: string;
  icon?: string | null;
  aspectClass?: string;
}) {
  const [hasError, setHasError] = useState(false);
  const showImage = Boolean(imageUrl && imageUrl.trim().length > 0 && !hasError);

  return (
    <div className={`relative w-full ${aspectClass} overflow-hidden bg-slate-900`}>
      {showImage ? (
        <img
          src={imageUrl as string}
          alt={title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 flex items-center justify-center">
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl border border-white/15 bg-white/5 text-blue-400 flex items-center justify-center">
            <ServiceIcon name={icon} className="w-5 h-5 sm:w-7 sm:h-7" />
          </div>
        </div>
      )}
    </div>
  );
}

export default function ServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');

  const fetchServices = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/services');
      if (!res.ok) {
        throw new Error('Could not load services right now.');
      }
      const data = await res.json();
      if (Array.isArray(data)) {
        const published = data
          .filter((s: ServiceItem) => !s.status || s.status === 'published')
          .sort((a: ServiceItem, b: ServiceItem) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        setServices(published);
      } else {
        setServices([]);
      }
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to load services.');
      setServices([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((service) => {
      const matchesQuery =
        !q ||
        service.name.toLowerCase().includes(q) ||
        (service.shortDescription || '').toLowerCase().includes(q) ||
        (service.fullDescription || '').toLowerCase().includes(q);

      const hasFixedPrice = typeof service.price === 'number' && service.price > 0;
      const matchesPrice =
        priceFilter === 'all' ||
        (priceFilter === 'fixed' && hasFixedPrice) ||
        (priceFilter === 'custom' && !hasFixedPrice);

      return matchesQuery && matchesPrice;
    });
  }, [services, searchQuery, priceFilter]);

  const hasActiveFilter = searchQuery.trim().length > 0 || priceFilter !== 'all';
  const showFeaturedRow = !hasActiveFilter && filteredServices.length >= 3;
  const remainingCount = showFeaturedRow ? filteredServices.length - 1 : filteredServices.length;
  const gridColClass =
    remainingCount === 2 ? 'md:col-span-6 lg:col-span-6' : 'md:col-span-6 lg:col-span-4';

  return (
    <div className="bg-slate-50 min-h-screen pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Services' }]} />

      {/* Architectural Dark Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 md:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8">
            <div className="max-w-2xl">
              <p className="text-[11px] sm:text-xs font-semibold tracking-wider text-blue-400 uppercase mb-2 sm:mb-3">
                Engineering &amp; Digital Solutions
              </p>
              <h1
                className="font-extrabold tracking-tight text-white leading-[1.1] text-balance"
                style={{ fontSize: 'clamp(1.65rem, 3.5vw, 3.125rem)' }}
              >
                Software, E-Commerce &amp; Digital Services Built for Growth
              </h1>
              <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                End-to-end web engineering, custom SaaS platforms, and digital commerce systems built
                for businesses in Bangladesh and beyond.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <Link
                to="/custom-order"
                className="h-11 px-4 sm:px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <span className="sm:hidden">Get Quote</span>
                <span className="hidden sm:inline">Request Custom Quote</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                to="/estimator"
                className="h-11 px-4 sm:px-5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors sm:hidden"
              >
                <Calculator className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Estimate Cost</span>
              </Link>
              <Link
                to="/contact"
                className="hidden sm:inline-flex h-11 px-5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100 text-sm font-semibold items-center whitespace-nowrap shrink-0 transition-colors"
              >
                Talk to Our Team
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 md:pt-10">
        {/* Search & Filter Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 pb-5 sm:pb-8 border-b border-slate-200/80">
          <div className="relative w-full md:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services..."
              aria-label="Search services"
              className="w-full h-11 sm:h-10 pl-10 pr-10 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between md:justify-end gap-2.5 sm:gap-4">
            <div className="w-full sm:w-auto overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-full sm:w-auto min-w-0">
                {[
                  { key: 'all', label: 'All Services', shortLabel: 'All' },
                  { key: 'fixed', label: 'Fixed Starting Price', shortLabel: 'Fixed Price' },
                  { key: 'custom', label: 'Custom Quote', shortLabel: 'Custom Quote' },
                ].map((tab) => {
                  const active = priceFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setPriceFilter(tab.key as PriceFilter)}
                      className={`flex-1 sm:flex-none px-3 min-h-[38px] sm:min-h-0 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      <span className="sm:hidden">{tab.shortLabel}</span>
                      <span className="hidden sm:inline">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {!isLoading && !loadError && (
              <div className="flex items-center justify-between sm:justify-end gap-3 px-0.5">
                <span className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
                  {filteredServices.length} of {services.length} services
                </span>
                <Link
                  to="/contact"
                  className="sm:hidden text-xs font-semibold text-blue-600 whitespace-nowrap"
                >
                  Talk to Team
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Service Grid States */}
        <div className="pt-5 sm:pt-8">
          {isLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse"
                >
                  <div className="aspect-[16/10] sm:aspect-[4/3] bg-slate-200" />
                  <div className="p-3.5 sm:p-6 space-y-2.5 sm:space-y-3">
                    <div className="h-3 w-12 sm:w-16 bg-slate-200 rounded" />
                    <div className="h-4 sm:h-6 w-3/4 bg-slate-200 rounded" />
                    <div className="h-3 sm:h-4 w-full bg-slate-100 rounded" />
                    <div className="pt-3 sm:pt-4 border-t border-slate-100 flex justify-between items-center">
                      <div className="h-4 sm:h-5 w-16 sm:w-24 bg-slate-200 rounded" />
                      <div className="h-8 sm:h-9 w-16 sm:w-28 bg-slate-200 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 sm:p-10 text-center max-w-lg mx-auto">
              <p className="text-base font-bold text-slate-950">Unable to load services</p>
              <p className="mt-1.5 text-sm text-slate-600">{loadError}</p>
              <button
                type="button"
                onClick={fetchServices}
                className="mt-5 h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 sm:p-12 text-center max-w-lg mx-auto">
              <p className="text-base font-bold text-slate-950">No matching services found</p>
              <p className="mt-1.5 text-sm text-slate-600">
                Try adjusting your search keywords or pricing filter.
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPriceFilter('all');
                  }}
                  className="mt-5 h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-12 gap-3 sm:gap-6">
              {filteredServices.map((service, index) => {
                const serviceNum = `${String(index + 1).padStart(2, '0')}.`;
                const hasFixedPrice = typeof service.price === 'number' && service.price > 0;
                const isFeaturedLead = showFeaturedRow && index === 0;

                if (isFeaturedLead) {
                  return (
                    <article
                      key={service.id}
                      className="col-span-2 md:col-span-12 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 overflow-hidden group hover:border-slate-300 transition-colors"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-12">
                        <Link to={`/services/${service.slug}`} className="lg:col-span-6 block">
                          <ServiceMediaFrame
                            imageUrl={service.featuredImage}
                            title={service.name}
                            icon={service.icon}
                            aspectClass="aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[320px]"
                          />
                        </Link>

                        <div className="lg:col-span-6 p-4 sm:p-8 lg:p-10 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-3 mb-2.5 sm:mb-4">
                              <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-blue-600 tabular-nums">
                                <span>{serviceNum}</span>
                                <span className="text-slate-300">·</span>
                                <span className="uppercase tracking-wider text-slate-500">
                                  Featured Capability
                                </span>
                              </div>
                              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                                <ServiceIcon name={service.icon} className="w-4 h-4 text-blue-600" />
                              </div>
                            </div>

                            <h2 className="text-lg sm:text-3xl font-extrabold text-slate-950 tracking-tight leading-snug">
                              <Link
                                to={`/services/${service.slug}`}
                                className="hover:text-blue-600 transition-colors"
                              >
                                {service.name}
                              </Link>
                            </h2>

                            <p className="mt-2 sm:mt-3 text-xs sm:text-base text-slate-600 leading-relaxed line-clamp-3 sm:line-clamp-none">
                              {service.shortDescription ||
                                'Production-ready implementation tailored to your operational workflow and growth targets.'}
                            </p>
                          </div>

                          <div className="mt-5 sm:mt-8 pt-4 sm:pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
                            <div className="flex items-baseline justify-between sm:block">
                              <span className="text-xs font-medium text-slate-500 sm:block">
                                {hasFixedPrice ? 'Starting investment' : 'Engagement'}
                              </span>
                              <span className="text-lg sm:text-xl font-extrabold text-slate-950 tabular-nums">
                                {hasFixedPrice
                                  ? `৳${Number(service.price).toLocaleString()}`
                                  : 'Custom Quote'}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-2.5">
                              <Link
                                to={`/services/${service.slug}`}
                                className="h-11 sm:h-10 px-3.5 sm:px-4 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                              >
                                <span>Explore</span>
                                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                              </Link>
                              <Link
                                to="/custom-order"
                                className="h-11 sm:h-10 px-3.5 sm:px-4 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 text-xs font-semibold inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors"
                              >
                                Get Quote
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                return (
                  <article
                    key={service.id}
                    className={`col-span-1 ${gridColClass} bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col group hover:border-slate-300 transition-colors`}
                  >
                    <Link to={`/services/${service.slug}`} className="block">
                      <ServiceMediaFrame
                        imageUrl={service.featuredImage}
                        title={service.name}
                        icon={service.icon}
                        aspectClass="aspect-[16/10]"
                      />
                    </Link>

                    <div className="p-3.5 sm:p-6 flex flex-col flex-grow">
                      <div className="flex items-center justify-between gap-2 mb-2 sm:mb-3">
                        <span className="text-[11px] sm:text-xs font-bold text-slate-400 tabular-nums">
                          {serviceNum}
                        </span>
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                          <ServiceIcon name={service.icon} className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600" />
                        </div>
                      </div>

                      <h2 className="text-sm sm:text-xl font-bold text-slate-950 tracking-tight leading-snug">
                        <Link
                          to={`/services/${service.slug}`}
                          className="hover:text-blue-600 transition-colors line-clamp-2"
                        >
                          {service.name}
                        </Link>
                      </h2>

                      <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 sm:line-clamp-3 flex-grow">
                        {service.shortDescription ||
                          'Custom-engineered service delivery with clear milestones and ongoing support.'}
                      </p>

                      <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                        <div className="min-w-0">
                          <span className="block text-[10px] sm:text-[11px] font-medium text-slate-400">
                            {hasFixedPrice ? 'Starting at' : 'Pricing'}
                          </span>
                          <span className="block text-sm sm:text-base font-extrabold text-slate-950 tabular-nums truncate">
                            {hasFixedPrice
                              ? `৳${Number(service.price).toLocaleString()}`
                              : 'Custom Quote'}
                          </span>
                        </div>

                        <Link
                          to={`/services/${service.slug}`}
                          className="w-full sm:w-auto h-9 px-3 sm:px-3.5 rounded-lg bg-slate-100 group-hover:bg-slate-950 text-slate-900 group-hover:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                        >
                          <span>Details</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Architectural Delivery Process & Custom Inquiry Band */}
        <section className="mt-10 sm:mt-14 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-5 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
            <div className="lg:col-span-5">
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1.5 sm:mb-2">
                Custom Scope &amp; Retainers
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight leading-snug">
                Need a tailored software or e-commerce architecture?
              </h2>
              <p className="mt-2 sm:mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Share your requirements and our Dhaka engineering team will prepare a fixed scope,
                timeline, and transparent BDT estimate.
              </p>
              <div className="mt-5 sm:mt-6 grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
                <Link
                  to="/custom-order"
                  className="h-11 sm:h-10 px-3.5 sm:px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors"
                >
                  <span className="sm:hidden">Custom Order</span>
                  <span className="hidden sm:inline">Start a Custom Order</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
                <Link
                  to="/contact"
                  className="h-11 sm:h-10 px-3.5 sm:px-5 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 text-xs font-semibold inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors"
                >
                  <span className="sm:hidden">Consult Team</span>
                  <span className="hidden sm:inline">Schedule Consultation</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-slate-100 border-t lg:border-t-0 lg:border-l border-slate-100 pt-5 sm:pt-6 lg:pt-0 lg:pl-8">
              {[
                {
                  num: '01.',
                  title: 'Scoped Technical Blueprint',
                  desc: 'Clear milestones, database design, and deliverables confirmed before development begins.',
                },
                {
                  num: '02.',
                  title: 'Bangladesh Payment & Courier Ready',
                  desc: 'Seamless integration with bKash, Nagad, SSLCommerz, Steadfast, and Pathao when needed.',
                },
                {
                  num: '03.',
                  title: 'Dedicated Post-Launch Maintenance',
                  desc: 'Direct engineering support for updates, hosting reliability, and feature iteration.',
                },
              ].map((step) => (
                <div key={step.num} className="py-3.5 sm:py-4 first:pt-0 last:pb-0 flex items-start gap-3 sm:gap-4">
                  <span className="text-xs font-bold text-blue-600 tabular-nums pt-0.5 shrink-0">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-950">{step.title}</h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
