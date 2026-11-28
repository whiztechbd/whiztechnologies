import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  ArrowRight,
  ChevronRight,
  Globe,
  User,
  PackageCheck,
  Calculator,
  Search,
  ShoppingCart,
  Phone,
  ShieldCheck,
  CalendarClock,
} from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
}

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  navItems: NavItem[];
  isNavActive: (path: string) => boolean;
  siteName: string;
  logoUrl?: string;
  language: string;
  onToggleLanguage: () => void;
  onOpenSearch: () => void;
  cartCount: number;
  contactPhone?: string;
  accountLabel: string;
  ctaLabel: string;
}

export default function MobileNavDrawer({
  isOpen,
  onClose,
  navItems,
  isNavActive,
  siteName,
  logoUrl,
  language,
  onToggleLanguage,
  onOpenSearch,
  cartCount,
  contactPhone,
  accountLabel,
  ctaLabel,
}: MobileNavDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation menu"
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Full-Screen Slide-Out Panel */}
      <div
        className={`relative ml-auto h-full w-full bg-white flex flex-col shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Top Drawer Header */}
        <div className="h-[68px] px-4 sm:px-6 border-b border-slate-200/80 flex items-center justify-between gap-3 shrink-0 bg-white">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={siteName}
                className="h-8 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="text-lg font-extrabold text-slate-950 uppercase tracking-tight leading-none">
                <span className="text-blue-600">Whiz</span> Technologies
              </span>
            )}
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              aria-label="Switch language"
            >
              <Globe className="w-4 h-4 text-slate-500" />
              <span>{language === 'en' ? 'বাংলা' : 'English'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="h-11 w-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 inline-flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Navigation Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-6">
          {/* Quick Search Trigger */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSearch();
            }}
            className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left flex items-center justify-between gap-3 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-500">
              <Search className="w-4 h-4 text-slate-400" />
              <span>Search products, services, articles...</span>
            </span>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Search
            </span>
          </button>

          {/* Primary Pages */}
          <nav aria-label="Mobile primary navigation">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1 mb-2.5">
              Menu
            </div>
            <div className="space-y-1.5">
              {navItems.map((item, idx) => {
                const active = isNavActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={`min-h-[52px] px-4 rounded-xl flex items-center justify-between gap-3 transition-colors ${
                      active
                        ? 'bg-slate-950 text-white'
                        : 'bg-white hover:bg-slate-50 text-slate-900 border border-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-3.5">
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          active ? 'text-blue-400' : 'text-slate-400'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span className="text-base font-semibold">{item.label}</span>
                    </span>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    />
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Tools & Account */}
          <div className="pt-5 border-t border-slate-100">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1 mb-2.5">
              Account &amp; Utilities
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Link
                to="/account"
                onClick={onClose}
                className="min-h-[52px] px-4 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-slate-100 flex items-center justify-between gap-3 transition-colors"
              >
                <span className="inline-flex items-center gap-3 text-sm font-semibold text-slate-900">
                  <User className="w-4 h-4 text-blue-600" />
                  <span>{accountLabel}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                to="/cart"
                onClick={onClose}
                className="min-h-[52px] px-4 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-slate-100 flex items-center justify-between gap-3 transition-colors"
              >
                <span className="inline-flex items-center gap-3 text-sm font-semibold text-slate-900">
                  <ShoppingCart className="w-4 h-4 text-blue-600" />
                  <span>Shopping Cart</span>
                </span>
                <span className="text-xs font-bold text-slate-700 tabular-nums bg-white border border-slate-200 px-2 py-0.5 rounded-md">
                  {cartCount}
                </span>
              </Link>

              <Link
                to="/track-order"
                onClick={onClose}
                className="min-h-[52px] px-4 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-slate-100 flex items-center justify-between gap-3 transition-colors"
              >
                <span className="inline-flex items-center gap-3 text-sm font-semibold text-slate-900">
                  <PackageCheck className="w-4 h-4 text-blue-600" />
                  <span>Track Order</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                to="/estimator"
                onClick={onClose}
                className="min-h-[52px] px-4 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-slate-100 flex items-center justify-between gap-3 transition-colors"
              >
                <span className="inline-flex items-center gap-3 text-sm font-semibold text-slate-900">
                  <Calculator className="w-4 h-4 text-blue-600" />
                  <span>Cost Estimator</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                to="/care-plans"
                onClick={onClose}
                className="min-h-[52px] px-4 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-slate-100 flex items-center justify-between gap-3 transition-colors"
              >
                <span className="inline-flex items-center gap-3 text-sm font-semibold text-slate-900">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>Care Plans</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                to="/book-consultation"
                onClick={onClose}
                className="min-h-[52px] px-4 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-slate-100 flex items-center justify-between gap-3 transition-colors"
              >
                <span className="inline-flex items-center gap-3 text-sm font-semibold text-slate-900">
                  <CalendarClock className="w-4 h-4 text-blue-600" />
                  <span>Book Consultation</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Conversion Footer */}
        <div className="px-4 sm:px-6 py-4 border-t border-slate-200/80 bg-slate-50 shrink-0 space-y-3">
          <Link
            to="/custom-order"
            onClick={onClose}
            className="w-full h-12 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          {contactPhone && (
            <a
              href={`tel:${contactPhone.replace(/\s+/g, '')}`}
              className="w-full h-10 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-950 flex items-center justify-center gap-2 tabular-nums transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-blue-600" />
              <span>Need help? Call {contactPhone}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
