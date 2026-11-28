import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Calculator,
  Code,
  Globe,
  Layers,
  Layout,
  MessageCircle,
  Monitor,
  Smartphone,
  TrendingUp,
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

const DELIVERY_STANDARDS = [
  {
    num: '01.',
    title: 'Production Architecture & Code Quality',
    desc: 'Modular TypeScript and clean API boundaries engineered for long-term maintainability.',
  },
  {
    num: '02.',
    title: 'Performance & Search Optimization',
    desc: 'Fast initial page loads, semantic markup, and mobile-first responsiveness across devices.',
  },
  {
    num: '03.',
    title: 'Milestone-Based Delivery',
    desc: 'Clear staging previews and scheduled walkthroughs before final production handover.',
  },
  {
    num: '04.',
    title: 'Dedicated Support & Training',
    desc: 'Admin onboarding and ongoing technical support directly from our Dhaka team.',
  },
];

export default function ServiceDetailsPage() {
  const { slug } = useParams();
  const [service, setService] = useState<ServiceItem | null>(null);
  const [relatedServices, setRelatedServices] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    setImageFailed(false);

    fetch(`/api/services/${slug}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Service not found');
        return res.json();
      })
      .then((data) => {
        setService(data);
        return fetch('/api/services')
          .then((r) => (r.ok ? r.json() : []))
          .then((all) => {
            if (Array.isArray(all)) {
              const others = all
                .filter(
                  (s: ServiceItem) =>
                    s.slug !== slug && (!s.status || s.status === 'published')
                )
                .sort((a: ServiceItem, b: ServiceItem) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
                .slice(0, 3);
              setRelatedServices(others);
            }
          })
          .catch(() => setRelatedServices([]));
      })
      .catch((err) => setError(err?.message || 'Service not found'))
      .finally(() => setIsLoading(false));
  }, [slug]);

  if (isLoading) {
    return (
      <div className="bg-slate-50 min-h-screen pb-24">
        <div className="bg-slate-950 border-b border-slate-800 py-8 sm:py-14 md:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse space-y-4">
            <div className="h-4 w-32 bg-slate-800 rounded" />
            <div className="h-9 sm:h-10 w-2/3 max-w-xl bg-slate-800 rounded" />
            <div className="h-4 sm:h-5 w-1/2 max-w-lg bg-slate-800 rounded" />
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 animate-pulse">
          <div className="lg:col-span-8 space-y-5 sm:space-y-6">
            <div className="aspect-[16/9] bg-slate-200 rounded-xl sm:rounded-2xl" />
            <div className="h-56 sm:h-64 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80" />
          </div>
          <div className="lg:col-span-4">
            <div className="h-64 sm:h-72 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="bg-slate-50 min-h-screen py-16 sm:py-24 px-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 text-center">
          <h1 className="text-xl font-bold text-slate-950">Service Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            {error || 'The requested service could not be located.'}
          </p>
          <Link
            to="/services"
            className="mt-6 h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Services</span>
          </Link>
        </div>
      </div>
    );
  }

  const hasFixedPrice = typeof service.price === 'number' && service.price > 0;
  const showFeaturedImage = Boolean(
    service.featuredImage && service.featuredImage.trim().length > 0 && !imageFailed
  );
  const priceLabel = hasFixedPrice ? `৳${Number(service.price).toLocaleString()}` : 'Custom Quote';

  return (
    <div className="bg-slate-50 min-h-screen pb-28 lg:pb-24">
      <Breadcrumb
        items={[
          { label: 'Services', href: '/services' },
          { label: service.name },
        ]}
      />

      {/* Architectural Dark Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-12 md:py-16">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 min-h-[36px] text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-3 sm:mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Services</span>
          </Link>

          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-400 mb-2 sm:mb-3">
            <ServiceIcon name={service.icon} className="w-4 h-4 shrink-0" />
            <span>Service Specification</span>
          </div>

          <h1
            className="font-extrabold tracking-tight text-white leading-[1.1] max-w-3xl text-balance"
            style={{ fontSize: 'clamp(1.65rem, 3.5vw, 3.125rem)' }}
          >
            {service.name}
          </h1>

          {service.shortDescription && (
            <p className="mt-2.5 sm:mt-4 text-sm sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {service.shortDescription}
            </p>
          )}

          {/* Above-the-fold Mobile Price & SLA Strip */}
          <div className="lg:hidden mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-4">
            <div>
              <span className="block text-[11px] font-medium text-slate-400">
                {hasFixedPrice ? 'Starting Investment' : 'Engagement'}
              </span>
              <span className="text-lg font-extrabold text-white tabular-nums">
                {priceLabel}
              </span>
            </div>
            <div className="text-right">
              <span className="block text-[11px] font-medium text-slate-400">Response SLA</span>
              <span className="text-xs font-semibold text-blue-400 tabular-nums">
                Within 2 Hours
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main 12-Column Detail Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
          {/* Left Column: Visual Showcase + Overview + Delivery Standards */}
          <div className="lg:col-span-8 space-y-4 sm:space-y-6">
            {showFeaturedImage && (
              <div className="rounded-xl sm:rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-900 aspect-[16/9]">
                <img
                  src={service.featuredImage as string}
                  alt={service.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            )}

            <article className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-4 sm:p-8">
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 pb-3 sm:pb-4 border-b border-slate-100">
                Service Overview
              </h2>
              <div className="mt-4 sm:mt-5 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-wrap">
                {service.fullDescription ||
                  service.shortDescription ||
                  'Contact our engineering team for a detailed breakdown of scope, technical stack, and timeline for this service.'}
              </div>
            </article>

            <section className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-4 sm:p-8">
              <div className="pb-3 sm:pb-4 border-b border-slate-100">
                <h2 className="text-lg sm:text-xl font-bold text-slate-950">Delivery Standards</h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-500">
                  Included engineering practices across every {service.name} engagement.
                </p>
              </div>

              <div className="divide-y divide-slate-100 mt-1 sm:mt-2">
                {DELIVERY_STANDARDS.map((item) => (
                  <div key={item.num} className="py-3.5 sm:py-4 last:pb-0 flex items-start gap-3 sm:gap-4">
                    <span className="text-xs font-bold text-blue-600 tabular-nums pt-0.5 shrink-0">
                      {item.num}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-950">{item.title}</h3>
                      <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Pricing & Quote Module */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-5 sm:p-7">
            <div className="pb-4 sm:pb-5 border-b border-slate-100">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {hasFixedPrice ? 'Starting Investment' : 'Engagement Model'}
              </span>
              <div className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-slate-950 tabular-nums">
                {priceLabel}
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Final estimate depends on integration scope and timeline.
              </p>
            </div>

            <dl className="divide-y divide-slate-100 text-sm my-3 sm:my-4">
              <div className="py-2.5 sm:py-3 flex items-center justify-between gap-2">
                <dt className="text-slate-500">Consultation</dt>
                <dd className="font-semibold text-slate-950">Included</dd>
              </div>
              <div className="py-2.5 sm:py-3 flex items-center justify-between gap-2">
                <dt className="text-slate-500">Support Team</dt>
                <dd className="font-semibold text-slate-950">Dhaka Engineering</dd>
              </div>
              <div className="py-2.5 sm:py-3 flex items-center justify-between gap-2">
                <dt className="text-slate-500">Response SLA</dt>
                <dd className="font-semibold text-slate-950 tabular-nums">Within 2 Hours</dd>
              </div>
            </dl>

            <div className="space-y-2.5 pt-2">
              <Link
                to="/custom-order"
                className="w-full h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <span>Request Custom Quote</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
                <Link
                  to="/contact"
                  className="w-full h-11 px-4 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Ask Question</span>
                </Link>
                <Link
                  to="/estimator"
                  className="w-full h-11 px-4 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap transition-colors"
                >
                  <Calculator className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Cost Estimator</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Other Services Strip (2-column on mobile, 3-column on desktop) */}
        {relatedServices.length > 0 && (
          <section className="mt-10 sm:mt-14 pt-8 sm:pt-10 border-t border-slate-200/80">
            <div className="flex items-center justify-between gap-4 mb-5 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-950 tracking-tight">
                Other Services
              </h2>
              <Link
                to="/services"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>View All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
              {relatedServices.map((item) => {
                const itemFixed = typeof item.price === 'number' && item.price > 0;
                return (
                  <Link
                    key={item.id}
                    to={`/services/${item.slug}`}
                    className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 hover:border-slate-300 transition-colors flex flex-col justify-between group"
                  >
                    <div>
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-slate-100 text-blue-600 flex items-center justify-center mb-3 sm:mb-4">
                        <ServiceIcon name={item.icon} className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-950 group-hover:text-blue-600 transition-colors leading-snug line-clamp-2">
                        {item.name}
                      </h3>
                      <p className="mt-1.5 text-[11px] sm:text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {item.shortDescription}
                      </p>
                    </div>
                    <div className="mt-3.5 sm:mt-4 pt-2.5 sm:pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                      <span className="font-bold text-slate-950 tabular-nums truncate">
                        {itemFixed ? `From ৳${Number(item.price).toLocaleString()}` : 'Custom Quote'}
                      </span>
                      <span className="font-semibold text-slate-500 group-hover:text-slate-950 inline-flex items-center gap-1">
                        Explore <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5">
        <div className="flex items-center justify-between gap-3 max-w-7xl mx-auto">
          <div className="min-w-0 tabular-nums">
            <div className="text-[11px] font-medium text-slate-500 truncate">
              {hasFixedPrice ? 'Starting at' : 'Engagement'}
            </div>
            <div className="text-base font-extrabold text-slate-950 truncate">{priceLabel}</div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/contact"
              aria-label="Ask a question"
              className="h-11 px-3.5 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 bg-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Ask</span>
            </Link>
            <Link
              to="/custom-order"
              className="h-11 px-4 rounded-xl text-xs sm:text-sm font-semibold text-white bg-slate-950 hover:bg-blue-600 inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <span>Get Quote</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
