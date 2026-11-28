import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Check,
  Server,
  ShieldCheck,
  ShoppingCart,
  Wrench,
} from 'lucide-react';
import { useCartStore } from '../store/cart';
import Breadcrumb from '../components/Breadcrumb';
import toast from 'react-hot-toast';

const CARE_PLANS = [
  {
    productId: 20001,
    num: '01.',
    name: 'Starter Maintenance',
    shortName: 'Starter Care',
    price: 2500,
    cycle: 'month',
    tagline: 'Essential uptime, backups & bug fixes for company sites and landing pages.',
    features: [
      'Weekly cloud backups & restore',
      'SSL, security & uptime monitoring',
      '2 hours/mo content or UI updates',
      '48-hour email & WhatsApp response',
    ],
  },
  {
    productId: 20002,
    num: '02.',
    name: 'Growth Hosting & Security',
    shortName: 'Growth Care',
    price: 5500,
    cycle: 'month',
    popular: true,
    tagline: 'Managed hosting, speed tuning & gateway monitoring for active e-commerce stores.',
    features: [
      'Daily automated off-site backups',
      'Managed VPS / Vercel hosting tuning',
      '6 hours/mo feature & banner updates',
      'bKash, Nagad & courier webhook checks',
    ],
  },
  {
    productId: 20003,
    num: '03.',
    name: 'Enterprise Priority Retainer',
    shortName: 'Enterprise Retainer',
    price: 12000,
    cycle: 'month',
    tagline: 'Dedicated Dhaka engineering allocation for high-traffic SaaS and multi-branch POS.',
    features: [
      'Real-time monitoring & hotfix SLA',
      '15 hours/mo custom feature sprints',
      'Database performance & security audits',
      'Direct Slack/WhatsApp engineering channel',
    ],
  },
];

export default function CarePlansPage() {
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);
  const [selectedId, setSelectedId] = useState<number>(20002);

  const handleAddPlan = (plan: (typeof CARE_PLANS)[number]) => {
    addItem({
      productId: plan.productId,
      productName: `Care Plan: ${plan.name} (Monthly)`,
      price: plan.price,
      quantity: 1,
      isDigital: true,
    });
    setSelectedId(plan.productId);
    toast.success(`${plan.shortName} added to cart`);
  };

  const handleOrderNow = (plan: (typeof CARE_PLANS)[number]) => {
    addItem({
      productId: plan.productId,
      productName: `Care Plan: ${plan.name} (Monthly)`,
      price: plan.price,
      quantity: 1,
      isDigital: true,
    });
    navigate('/checkout');
  };

  const selectedPlan = CARE_PLANS.find((p) => p.productId === selectedId) || CARE_PLANS[1];

  return (
    <div className="bg-slate-50 min-h-screen pb-28 lg:pb-24">
      <Breadcrumb items={[{ label: 'Services', href: '/services' }, { label: 'Care Plans' }]} />

      {/* Architectural Dark Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 md:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8">
            <div className="max-w-2xl">
              <p className="text-[11px] sm:text-xs font-semibold tracking-wider text-blue-400 uppercase mb-2 sm:mb-3">
                Website Care &amp; Retainer Plans
              </p>
              <h1
                className="font-extrabold tracking-tight text-white leading-[1.1] text-balance"
                style={{ fontSize: 'clamp(1.65rem, 3.5vw, 3.125rem)' }}
              >
                Keep Your Website &amp; Store Fast, Secure &amp; Always Online
              </h1>
              <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Predictable monthly maintenance, cloud backups, security patches, and engineering
                hours handled by our Dhaka team.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3 shrink-0">
              <Link
                to="/book-consultation"
                className="h-11 px-4 sm:px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <span>Book Audit Call</span>
              </Link>
              <Link
                to="/custom-order"
                className="h-11 px-4 sm:px-5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center justify-center whitespace-nowrap transition-colors"
              >
                Custom Retainer
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 md:pt-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {CARE_PLANS.map((plan) => {
            const isSelected = selectedId === plan.productId;
            return (
              <article
                key={plan.productId}
                onClick={() => setSelectedId(plan.productId)}
                className={`bg-white rounded-xl sm:rounded-2xl p-5 sm:p-7 flex flex-col justify-between transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-2 border-blue-600'
                    : plan.popular
                      ? 'border border-slate-950'
                      : 'border border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-bold text-blue-600 tabular-nums">
                      {plan.num} {plan.popular ? '· Recommended' : '· Monthly Retainer'}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected || plan.popular
                          ? 'bg-slate-950 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {plan.productId === 20001 ? (
                        <Wrench className="w-4 h-4" />
                      ) : plan.productId === 20002 ? (
                        <Server className="w-4 h-4" />
                      ) : (
                        <ShieldCheck className="w-4 h-4" />
                      )}
                    </div>
                  </div>

                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-950 tracking-tight">
                    {plan.name}
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {plan.tagline}
                  </p>

                  <div className="mt-5 pb-5 border-b border-slate-100 flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-3xl font-extrabold text-slate-950 tabular-nums">
                      ৳{plan.price.toLocaleString()}
                    </span>
                    <span className="text-xs font-medium text-slate-500">/ {plan.cycle}</span>
                  </div>

                  <ul className="mt-5 space-y-2.5 mb-6">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                        <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOrderNow(plan);
                    }}
                    className={`w-full h-11 px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                      plan.popular || isSelected
                        ? 'bg-blue-600 hover:bg-blue-500 text-white'
                        : 'bg-slate-950 hover:bg-blue-600 text-white'
                    }`}
                  >
                    <span>Subscribe Now</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddPlan(plan);
                    }}
                    className="w-full h-10 px-4 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom Guarantee */}
        <section className="mt-10 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
              Zero Lock-In Contracts
            </p>
            <h3 className="text-base sm:text-xl font-bold text-slate-950">
              Pause, upgrade, or cancel your monthly care plan anytime.
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Need an immediate security audit or migration first? Book a 60-minute strategy call.
            </p>
          </div>
          <Link
            to="/book-consultation"
            className="h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Schedule Audit Call</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </div>

      {/* Mobile Sticky Bottom Plan Action Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5">
        <div className="flex items-center justify-between gap-3 max-w-7xl mx-auto">
          <div className="min-w-0 tabular-nums">
            <div className="text-[11px] font-medium text-slate-500 truncate">
              {selectedPlan.shortName}
            </div>
            <div className="text-base font-extrabold text-slate-950 truncate">
              ৳{selectedPlan.price.toLocaleString()}/mo
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleOrderNow(selectedPlan)}
            className="h-11 px-5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Subscribe Plan</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
}
