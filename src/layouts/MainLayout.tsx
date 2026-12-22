import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingCart, User, Globe, Mail, Phone, MapPin, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useCartStore } from '../store/cart';
import { useTranslation } from 'react-i18next';
import ErrorBoundary from '../components/ErrorBoundary';
import GlobalSearchModal from '../components/GlobalSearchModal';
import MobileNavDrawer from '../components/MobileNavDrawer';
import BrandLogo from '../components/BrandLogo';
import {
  DEFAULT_BRANDING,
  applyFavicon,
  getCachedSettings,
  loadPublicSettings,
  onSettingsUpdated,
} from '../lib/branding';

const CLIENTS_CACHE_KEY = 'whiz_public_clients_cache_v1';

function getCachedClients(): any[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CLIENTS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function MainLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTopBarDismissed, setIsTopBarDismissed] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const cartItems = useCartStore(state => state.items);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'bn' : 'en';
    i18n.changeLanguage(newLang);
  };

  const initialCached = getCachedSettings();
  const [settingsLoaded, setSettingsLoaded] = useState(Boolean(initialCached));
  const [settings, setSettings] = useState<Record<string, any>>(() => ({
    ...DEFAULT_BRANDING,
    contactEmail: 'info@whiztechbd.com',
    contactPhone: '+880 1XXX XXXXXX',
    contactAddress: 'Dhaka, Bangladesh',
    facebookUrl: '',
    twitterUrl: '',
    linkedinUrl: '',
    topBarEnabled: 'false',
    topBarText: '',
    clientLogoHeight: '40',
    footerAbout: 'Smart IT Solutions. Powerful Digital Experiences for Modern Businesses.',
    ...(initialCached || {}),
  }));
  
  const [clients, setClients] = useState<any[]>(() => getCachedClients());

  useEffect(() => {
    if (initialCached?.faviconUrl) {
      applyFavicon(initialCached.faviconUrl);
    }

    loadPublicSettings()
      .then((data) => {
        if (data && Object.keys(data).length > 0) {
          setSettings((prev) => ({ ...prev, ...data }));
        }
      })
      .catch((err) => console.error('Could not load settings', err))
      .finally(() => setSettingsLoaded(true));

    const unsubscribe = onSettingsUpdated((next) => {
      setSettings((prev) => ({ ...prev, ...next }));
      if (next.faviconUrl) applyFavicon(next.faviconUrl);
      setSettingsLoaded(true);
    });
      
    fetch('/api/clients', { cache: 'no-store' })
      .then((res) => res.json().catch(() => []))
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setClients(list);
        try {
          window.localStorage.setItem(CLIENTS_CACHE_KEY, JSON.stringify(list));
        } catch {
          // Ignore storage quota errors
        }
      })
      .catch((err) => {
        console.error(err);
      });

    return unsubscribe;
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Capture referral affiliate code (?ref=CODE)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const refCode = params.get('ref');
    if (refCode && refCode.trim().length >= 3) {
      try {
        localStorage.setItem('whiz_ref_code', refCode.trim().toUpperCase());
      } catch {
        // Ignore storage restrictions
      }
    }
  }, [location.search]);

  // Global Ctrl+K / Cmd+K search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navItems = [
    { to: '/', label: t('nav.home') },
    { to: '/services', label: t('nav.services') },
    { to: '/portfolio', label: t('nav.portfolio') },
    { to: '/products', label: t('nav.products') },
    { to: '/supermarket', label: t('nav.supermarket', 'Supermarket') },
    { to: '/iptv', label: t('nav.iptv') },
    { to: '/blog', label: t('nav.blog') },
    { to: '/contact', label: t('nav.contact', 'Contact') },
  ];

  const isNavActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900">
      {/* Top Announcement Strip */}
      {!isTopBarDismissed && settings.topBarEnabled === 'true' && settings.topBarText && (
        <div className="bg-slate-950 text-slate-100 border-b border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-center relative">
            <p className="text-xs sm:text-[13px] font-medium tracking-wide text-slate-200 truncate pr-8 text-center">
              {settings.topBarText}
            </p>
            <button
              type="button"
              onClick={() => setIsTopBarDismissed(true)}
              className="absolute right-4 sm:right-6 lg:right-8 p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="Dismiss announcement"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-8 h-[68px]">
            {/* Zone 1: Brand Wordmark */}
            <Link
              to="/"
              className="flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
            >
              {settingsLoaded ? (
                <BrandLogo settings={settings} variant="header" />
              ) : (
                <span
                  aria-hidden="true"
                  className="inline-block h-9 w-36 rounded-md bg-slate-200/70 animate-pulse"
                />
              )}
            </Link>

            {/* Zone 2: Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-4 xl:gap-6" aria-label="Main navigation">
              {navItems.map((item) => {
                const active = isNavActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`relative py-2 text-[14px] whitespace-nowrap shrink-0 transition-colors duration-150 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:rounded-full after:bg-blue-600 after:transition-transform after:duration-200 after:origin-left ${
                      active
                        ? 'text-slate-950 font-semibold after:scale-x-100'
                        : 'text-slate-600 font-medium hover:text-slate-950 after:scale-x-0 hover:after:scale-x-100'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Zone 3: Desktop Actions */}
            <div className="hidden lg:flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-950 hover:bg-slate-100/80 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                aria-label="Search site"
              >
                <Search className="h-3.5 w-3.5 text-slate-500" />
                <span className="hidden xl:inline text-slate-500">Search</span>
              </button>

              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-950 hover:bg-slate-100/80 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                aria-label="Switch language"
              >
                <Globe className="h-3.5 w-3.5 text-slate-500" />
                <span>{i18n.language === 'en' ? 'BN' : 'EN'}</span>
              </button>

              <Link
                to="/cart"
                className="relative inline-flex items-center justify-center h-9 w-9 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-100/80 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shrink-0"
                aria-label="Shopping cart"
              >
                <ShoppingCart className="h-[18px] w-[18px]" />
                {cartCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 bg-blue-600 text-white text-[10px] font-bold tabular-nums rounded-full h-4 min-w-4 px-1 flex items-center justify-center leading-none">
                    {cartCount}
                  </span>
                )}
              </Link>

              <Link
                to="/account"
                className="inline-flex items-center justify-center h-9 w-9 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-100/80 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shrink-0"
                aria-label={t('nav.myAccount', 'My Account')}
              >
                <User className="h-[18px] w-[18px]" />
              </Link>

              <span className="h-4 w-px bg-slate-200 mx-1.5" aria-hidden="true" />

              <Link
                to="/custom-order"
                className="inline-flex items-center justify-center h-9 px-4 rounded-lg text-[13px] font-semibold text-white bg-slate-950 hover:bg-blue-600 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                {t('home.getCustomQuote', 'Get a Quote')}
              </Link>
            </div>

            {/* Mobile & Tablet Actions (Uncluttered 44px touch targets) */}
            <div className="lg:hidden flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="inline-flex items-center justify-center h-11 w-11 rounded-xl text-slate-600 hover:text-slate-950 hover:bg-slate-100 transition-colors shrink-0"
                aria-label="Search site"
              >
                <Search className="h-5 w-5" />
              </button>

              <Link
                to="/cart"
                className="relative inline-flex items-center justify-center h-11 w-11 rounded-xl text-slate-600 hover:text-slate-950 hover:bg-slate-100 transition-colors shrink-0"
                aria-label="Shopping cart"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 bg-blue-600 text-white text-[10px] font-bold tabular-nums rounded-full h-4 min-w-4 px-1 flex items-center justify-center leading-none">
                    {cartCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="inline-flex items-center justify-center h-11 w-11 rounded-xl bg-slate-100 text-slate-800 hover:text-slate-950 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors shrink-0"
                aria-label="Open navigation menu"
                aria-expanded={isMenuOpen}
              >
                {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileNavDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        navItems={navItems}
        isNavActive={isNavActive}
        siteName={settings.siteName}
        logoUrl={settings.logoUrl}
        brandingSettings={settings}
        language={i18n.language}
        onToggleLanguage={toggleLanguage}
        onOpenSearch={() => setIsSearchOpen(true)}
        cartCount={cartCount}
        contactPhone={settings.contactPhone}
        accountLabel={t('nav.myAccount', 'My Account')}
        ctaLabel={t('home.getCustomQuote', 'Get a Quote')}
      />

      {/* Main Content */}
      <main className="flex-grow flex flex-col w-full overflow-x-hidden">
        <ErrorBoundary fallbackTitle="Page Load Error">
          <Outlet />
        </ErrorBoundary>
      </main>

      {/* Trusted By Our Clients Section */}
      {clients.length > 0 && (
        <section className="bg-white py-10 md:py-14 border-t border-slate-100 overflow-hidden relative">
          <div className="max-w-7xl mx-auto px-4 mb-8">
            <h2 className="text-xs md:text-sm font-bold tracking-widest text-slate-400 uppercase text-center">Trusted By Our Clients</h2>
          </div>
          
          <div className="relative flex overflow-x-hidden group">
            <div className="animate-marquee flex items-center gap-12 md:gap-20 px-6">
              {/* Duplicate array for seamless infinite loop */}
              {[...clients, ...clients, ...clients, ...clients].map((client, index) => (
                <div key={`${client.id}-${index}`} className="flex-shrink-0 grayscale hover:grayscale-0 transition-all opacity-70 hover:opacity-100 flex items-center">
                  {client.logoUrl ? (
                    <img
                      src={client.logoUrl}
                      alt={client.name}
                      referrerPolicy="no-referrer"
                      className="w-auto object-contain max-w-[120px] md:max-w-[180px]"
                      style={{ height: `${settings.clientLogoHeight || 40}px` }}
                      onError={(e) => {
                        const el = e.target as HTMLElement;
                        el.style.display = 'none';
                        const fallback = el.parentElement?.querySelector('.marquee-fallback');
                        if (fallback) {
                          (fallback as HTMLElement).classList.remove('hidden');
                        }
                      }}
                    />
                  ) : null}
                  <span className={client.logoUrl ? 'marquee-fallback hidden text-lg md:text-2xl font-bold text-slate-600 whitespace-nowrap' : 'text-lg md:text-2xl font-bold text-slate-600 whitespace-nowrap'}>
                    {client.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-300 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Brand Column */}
            <div className="lg:col-span-5">
              <Link to="/" className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md">
                <BrandLogo settings={settings} variant="footer" />
              </Link>
              <p className="mt-4 text-sm text-slate-400 leading-relaxed max-w-sm">
                {settings.footerAbout || 'Smart IT Solutions. Powerful Digital Experiences for Modern Businesses.'}
              </p>

              {(settings.facebookUrl || settings.twitterUrl || settings.linkedinUrl) && (
                <div className="flex items-center gap-2.5 mt-6">
                  {settings.facebookUrl && (
                    <a
                      href={settings.facebookUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Facebook"
                      className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white hover:border-slate-700 hover:bg-slate-800 transition-colors duration-150"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                      </svg>
                    </a>
                  )}
                  {settings.twitterUrl && (
                    <a
                      href={settings.twitterUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Twitter"
                      className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white hover:border-slate-700 hover:bg-slate-800 transition-colors duration-150"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                      </svg>
                    </a>
                  )}
                  {settings.linkedinUrl && (
                    <a
                      href={settings.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="LinkedIn"
                      className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white hover:border-slate-700 hover:bg-slate-800 transition-colors duration-150"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
                      </svg>
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Services Column */}
            <div className="lg:col-span-2">
              <h4 className="text-sm font-semibold text-white tracking-tight mb-4">{t('footer.services')}</h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link to="/services" className="hover:text-white transition-colors duration-150">
                    {t('home.service1Title', 'Website Development')}
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-white transition-colors duration-150">
                    {t('home.service2Title', 'Web-Based Software')}
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-white transition-colors duration-150">
                    {t('home.service3Title', 'Digital Marketing')}
                  </Link>
                </li>
                <li>
                  <Link to="/iptv" className="hover:text-white transition-colors duration-150">
                    {t('home.service4Title', 'IPTV Subscription')}
                  </Link>
                </li>
                <li>
                  <Link to="/care-plans" className="hover:text-white transition-colors duration-150">
                    Website Care Plans
                  </Link>
                </li>
              </ul>
            </div>

            {/* Quick Links Column */}
            <div className="lg:col-span-2">
              <h4 className="text-sm font-semibold text-white tracking-tight mb-4">{t('footer.quickLinks')}</h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link to="/products" className="hover:text-white transition-colors duration-150">
                    {t('nav.products')}
                  </Link>
                </li>
                <li>
                  <Link to="/book-consultation" className="hover:text-white transition-colors duration-150">
                    Book Consultation
                  </Link>
                </li>
                <li>
                  <Link to="/portfolio" className="hover:text-white transition-colors duration-150">
                    {t('nav.portfolio')}
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="hover:text-white transition-colors duration-150">
                    {t('nav.blog')}
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors duration-150">
                    {t('footer.contactUs')}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Column */}
            <div className="lg:col-span-3">
              <h4 className="text-sm font-semibold text-white tracking-tight mb-4">{t('footer.contactUs')}</h4>
              <ul className="space-y-3 text-sm text-slate-400">
                <li>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="group inline-flex items-start gap-2.5 hover:text-white transition-colors duration-150"
                  >
                    <Mail className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                    <span className="break-all">{settings.contactEmail}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`tel:${settings.contactPhone}`}
                    className="group inline-flex items-start gap-2.5 hover:text-white transition-colors duration-150 tabular-nums"
                  >
                    <Phone className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                    <span>{settings.contactPhone}</span>
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                  <span>{settings.contactAddress}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>&copy; {new Date().getFullYear()} {settings.siteName}. {t('footer.copyright', 'All rights reserved.')}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/track-order" className="hover:text-slate-300 transition-colors">
                Track Order
              </Link>
              <span aria-hidden="true">·</span>
              <Link to="/estimator" className="hover:text-slate-300 transition-colors">
                Cost Estimator
              </Link>
              <span aria-hidden="true">·</span>
              <Link to="/custom-order" className="hover:text-slate-300 transition-colors">
                {t('home.getCustomQuote', 'Get a Quote')}
              </Link>
              <span aria-hidden="true">·</span>
              <Link to="/account" className="hover:text-slate-300 transition-colors">
                {t('nav.myAccount', 'My Account')}
              </Link>
              <span aria-hidden="true">·</span>
              <Link to="/contact" className="hover:text-slate-300 transition-colors">
                {t('nav.contact', 'Contact')}
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </div>
  );
}
