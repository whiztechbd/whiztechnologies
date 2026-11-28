import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Clock,
  Code,
  LayoutTemplate,
  Monitor,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';

interface PlatformOption {
  id: string;
  label: string;
  customOrderType: string;
  baseMin: number;
  baseMax: number;
  weeks: string;
  icon: typeof Monitor;
}

interface ModuleOption {
  id: string;
  label: string;
  desc: string;
  addMin: number;
  addMax: number;
}

const PLATFORMS: PlatformOption[] = [
  {
    id: 'ecommerce',
    label: 'E-Commerce Storefront',
    customOrderType: 'E-commerce Website',
    baseMin: 20000,
    baseMax: 32000,
    weeks: '2 – 3 weeks',
    icon: ShoppingCart,
  },
  {
    id: 'webapp',
    label: 'SaaS / Web Application',
    customOrderType: 'Web Application',
    baseMin: 45000,
    baseMax: 80000,
    weeks: '4 – 6 weeks',
    icon: LayoutTemplate,
  },
  {
    id: 'software',
    label: 'Custom POS / ERP Software',
    customOrderType: 'Custom Software',
    baseMin: 60000,
    baseMax: 120000,
    weeks: '5 – 8 weeks',
    icon: Code,
  },
  {
    id: 'website',
    label: 'Corporate / Agency Website',
    customOrderType: 'Website Development',
    baseMin: 12000,
    baseMax: 22000,
    weeks: '1 – 2 weeks',
    icon: Monitor,
  },
  {
    id: 'marketing',
    label: 'SEO & Performance Marketing',
    customOrderType: 'Digital Marketing',
    baseMin: 10000,
    baseMax: 20000,
    weeks: 'Monthly Sprint',
    icon: TrendingUp,
  },
];

const MODULES: ModuleOption[] = [
  {
    id: 'bd_payments',
    label: 'bKash, Nagad & SSLCommerz Payments',
    desc: 'Direct Bangladeshi gateway integration with transaction verification.',
    addMin: 5000,
    addMax: 9000,
  },
  {
    id: 'courier_sync',
    label: 'Pathao & Steadfast Courier API',
    desc: 'Automated parcel booking and live delivery status webhooks.',
    addMin: 6000,
    addMax: 10000,
  },
  {
    id: 'inventory_pos',
    label: 'Multi-Warehouse Inventory & POS Billing',
    desc: 'Barcode SKU tracking, stock alerts, and thermal receipt printing.',
    addMin: 12000,
    addMax: 20000,
  },
  {
    id: 'rbac_admin',
    label: 'Role-Based Admin & Staff Portals',
    desc: 'Granular permissions for managers, dispatchers, and accountants.',
    addMin: 8000,
    addMax: 14000,
  },
  {
    id: 'seo_analytics',
    label: 'Technical SEO, Pixel & Conversion Tracking',
    desc: 'Meta Pixel, Google Analytics 4, and structured Schema.org setup.',
    addMin: 4000,
    addMax: 7000,
  },
  {
    id: 'cloud_deploy',
    label: 'Custom Domain, SSL & Managed Cloud Setup',
    desc: 'Production deployment, automated backups, and uptime monitoring.',
    addMin: 3500,
    addMax: 6000,
  },
];

function mapTotalToBudgetRange(midpoint: number): string {
  if (midpoint < 10000) return 'Under 10,000';
  if (midpoint <= 25000) return '10,000 - 25,000';
  if (midpoint <= 50000) return '25,000 - 50,000';
  if (midpoint <= 100000) return '50,000 - 100,000';
  return '100,000+';
}

export default function ProjectEstimatorPage() {
  const navigate = useNavigate();
  const [selectedPlatformId, setSelectedPlatformId] = useState<string>('ecommerce');
  const [selectedModules, setSelectedModules] = useState<string[]>(['bd_payments', 'cloud_deploy']);
  const [deliveryPace, setDeliveryPace] = useState<'standard' | 'express'>('standard');

  const selectedPlatform =
    PLATFORMS.find((p) => p.id === selectedPlatformId) || PLATFORMS[0];

  const toggleModule = (id: string) => {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const estimate = useMemo(() => {
    const activeModuleObjects = MODULES.filter((m) => selectedModules.includes(m.id));
    const modulesMin = activeModuleObjects.reduce((sum, m) => sum + m.addMin, 0);
    const modulesMax = activeModuleObjects.reduce((sum, m) => sum + m.addMax, 0);

    const paceMultiplier = deliveryPace === 'express' ? 1.2 : 1;
    const minTotal = Math.round((selectedPlatform.baseMin + modulesMin) * paceMultiplier);
    const maxTotal = Math.round((selectedPlatform.baseMax + modulesMax) * paceMultiplier);

    return {
      minTotal,
      maxTotal,
      activeModuleObjects,
      budgetRange: mapTotalToBudgetRange((minTotal + maxTotal) / 2),
    };
  }, [selectedPlatform, selectedModules, deliveryPace]);

  const handleLockAndProceed = () => {
    const moduleLines =
      estimate.activeModuleObjects.length > 0
        ? estimate.activeModuleObjects.map((m) => `- ${m.label}`).join('\n')
        : '- Core platform setup only';

    const requirements = [
      `Selected Platform: ${selectedPlatform.label}`,
      `Delivery Pace: ${deliveryPace === 'express' ? 'Priority Delivery (+20%)' : `Standard (${selectedPlatform.weeks})`}`,
      `Estimated Range: ৳${estimate.minTotal.toLocaleString()} – ৳${estimate.maxTotal.toLocaleString()}`,
      '',
      'Requested Modules:',
      moduleLines,
    ].join('\n');

    navigate('/custom-order', {
      state: {
        projectType: selectedPlatform.customOrderType,
        budgetRange: estimate.budgetRange,
        requirements,
      },
    });
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <Breadcrumb items={[{ label: 'Project Estimator' }]} />

      {/* Architectural Dark Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-400 mb-3">
              Scope &amp; Budget Planner
            </p>
            <h1
              className="font-extrabold tracking-tight text-white leading-[1.1]"
              style={{ fontSize: 'clamp(2rem, 3.5vw, 3.125rem)' }}
            >
              Interactive Project Cost Estimator
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
              Configure your platform, payment gateways, and operational modules to see a transparent
              BDT investment estimate before requesting a formal proposal.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Configurator */}
          <div className="lg:col-span-8 space-y-6">
            {/* Step 01: Platform */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
              <h2 className="text-lg font-bold text-slate-950 mb-1">
                01. Choose Core Platform
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-5">
                Select the primary system architecture you want to build.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {PLATFORMS.map((platform) => {
                  const Icon = platform.icon;
                  const active = platform.id === selectedPlatformId;
                  return (
                    <button
                      key={platform.id}
                      type="button"
                      onClick={() => setSelectedPlatformId(platform.id)}
                      className={`text-left p-4 rounded-xl border transition-colors flex items-start gap-3.5 ${
                        active
                          ? 'border-blue-600 bg-blue-50/50'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-950">{platform.label}</div>
                        <div className="mt-1 text-xs font-medium text-slate-500 tabular-nums">
                          Base: ৳{platform.baseMin.toLocaleString()} – ৳
                          {platform.baseMax.toLocaleString()}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 02: Modules */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
              <h2 className="text-lg font-bold text-slate-950 mb-1">
                02. Add Modules &amp; Integrations
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-5">
                Toggle the capabilities your business needs at launch.
              </p>

              <div className="divide-y divide-slate-100">
                {MODULES.map((mod) => {
                  const checked = selectedModules.includes(mod.id);
                  return (
                    <label
                      key={mod.id}
                      className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4 cursor-pointer group"
                    >
                      <div className="flex items-start gap-3.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleModule(mod.id)}
                          className="sr-only"
                        />
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'bg-slate-950 border-slate-950 text-white'
                              : 'bg-white border-slate-300 group-hover:border-slate-500'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div>
                          <div className="text-sm font-bold text-slate-950">{mod.label}</div>
                          <p className="mt-0.5 text-xs text-slate-500">{mod.desc}</p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-slate-700 tabular-nums whitespace-nowrap shrink-0">
                        +৳{mod.addMin.toLocaleString()}
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Step 03: Timeline */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
              <h2 className="text-lg font-bold text-slate-950 mb-1">03. Delivery Timeline</h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-5">
                Choose standard milestone pacing or accelerated priority delivery.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => setDeliveryPace('standard')}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    deliveryPace === 'standard'
                      ? 'border-blue-600 bg-blue-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="text-sm font-bold text-slate-950">Standard Schedule</div>
                  <div className="mt-1 text-xs text-slate-500">
                    {selectedPlatform.weeks} · Base pricing
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryPace('express')}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    deliveryPace === 'express'
                      ? 'border-blue-600 bg-blue-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="text-sm font-bold text-slate-950">Priority Express</div>
                  <div className="mt-1 text-xs text-slate-500">
                    Dedicated sprint team · +20% priority fee
                  </div>
                </button>
              </div>
            </section>
          </div>

          {/* Right Sticky Estimate Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Estimated Investment
            </span>
            <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-950 tabular-nums">
              ৳{estimate.minTotal.toLocaleString()} – ৳{estimate.maxTotal.toLocaleString()}
            </div>
            <p className="mt-1.5 text-xs text-slate-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>
                Est. timeline:{' '}
                <strong className="text-slate-800">
                  {deliveryPace === 'express' ? 'Accelerated (7–14 days)' : selectedPlatform.weeks}
                </strong>
              </span>
            </p>

            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Included Scope ({estimate.activeModuleObjects.length + 1})
              </div>
              <ul className="space-y-2 text-xs text-slate-700">
                <li className="flex items-start gap-2 font-semibold text-slate-950">
                  <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <span>{selectedPlatform.label}</span>
                </li>
                {estimate.activeModuleObjects.map((mod) => (
                  <li key={mod.id} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{mod.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 space-y-2.5">
              <button
                type="button"
                onClick={handleLockAndProceed}
                className="w-full h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Proceed with This Scope</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/contact"
                className="w-full h-10 px-4 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 text-xs font-semibold inline-flex items-center justify-center transition-colors"
              >
                Ask Engineering Team
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
