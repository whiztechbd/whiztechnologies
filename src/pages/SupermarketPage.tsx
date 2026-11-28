import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  RefreshCw,
  Search,
  Sparkles,
  Store,
  Tag,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Breadcrumb from '../components/Breadcrumb';
import darazDealsImg from '../assets/images/supermarket_daraz_deals_1795901710272.jpg';
import shwapnoGroceriesImg from '../assets/images/supermarket_shwapno_groceries_1795901711120.jpg';
import ryansLaptopImg from '../assets/images/supermarket_ryans_laptop_1795901711170.jpg';
import startechGamingImg from '../assets/images/supermarket_startech_gaming_1795901711353.jpg';
import homeAppliancesImg from '../assets/images/supermarket_home_appliances_1795901712069.jpg';
import cartupLifestyleImg from '../assets/images/supermarket_cartup_lifestyle_1795901711994.jpg';

interface BrandOffer {
  id: number;
  offerSlug: string;
  brandKey: string;
  brandName: string;
  brandDomain: string;
  category: string;
  title: string;
  subtitle?: string | null;
  discountBadge?: string | null;
  offerPrice?: number | null;
  originalPrice?: number | null;
  promoCode?: string | null;
  imageUrl?: string | null;
  offerUrl: string;
  isLiveSynced?: number | null;
  syncedAt?: string | null;
  sortOrder?: number | null;
}

interface PartnerBrand {
  brandKey: string;
  brandName: string;
  brandDomain: string;
  storeUrl: string;
  focusCategory: string;
  tagline: string;
}

const SAVED_OFFERS_STORAGE_KEY = 'whiz-supermarket-saved-offers';

function getLocalOfferImage(offer: Pick<BrandOffer, 'brandKey' | 'category'>): string {
  const category = (offer.category || '').toLowerCase();
  if (category.includes('grocer')) return shwapnoGroceriesImg;
  if (category.includes('home') || category.includes('kitchen')) return homeAppliancesImg;

  switch (offer.brandKey) {
    case 'daraz':
      return darazDealsImg;
    case 'shwapno':
      return shwapnoGroceriesImg;
    case 'ryans':
      return ryansLaptopImg;
    case 'startech':
      return startechGamingImg;
    case 'othoba':
      return homeAppliancesImg;
    case 'cartup':
      return cartupLifestyleImg;
    default:
      return darazDealsImg;
  }
}

function formatRelativeSync(isoString: string | null): string {
  if (!isoString) return 'Synced just now';
  const parsed = Date.parse(isoString);
  if (Number.isNaN(parsed)) return 'Synced recently';
  const diffMinutes = Math.max(0, Math.floor((Date.now() - parsed) / 60000));
  if (diffMinutes < 1) return 'Updated just now';
  if (diffMinutes === 1) return 'Updated 1 min ago';
  if (diffMinutes < 60) return `Updated ${diffMinutes} mins ago`;
  const hours = Math.floor(diffMinutes / 60);
  return `Updated ${hours}h ago`;
}

function OfferMediaFrame({
  offer,
  aspectClass = 'aspect-[4/3]',
}: {
  offer: BrandOffer;
  aspectClass?: string;
}) {
  const fallbackSrc = getLocalOfferImage(offer);
  const [useFallback, setUseFallback] = useState(!offer.imageUrl);

  useEffect(() => {
    setUseFallback(!offer.imageUrl);
  }, [offer.imageUrl, offer.id]);

  const activeSrc = !useFallback && offer.imageUrl ? offer.imageUrl : fallbackSrc;

  return (
    <div className={`relative w-full ${aspectClass} overflow-hidden bg-slate-100`}>
      <img
        src={activeSrc}
        alt={`${offer.brandName} — ${offer.title}`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => {
          if (!useFallback) setUseFallback(true);
        }}
        className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
      />
    </div>
  );
}

export default function SupermarketPage() {
  const [offers, setOffers] = useState<BrandOffer[]>([]);
  const [brands, setBrands] = useState<PartnerBrand[]>([]);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [autoSyncMinutes, setAutoSyncMinutes] = useState<number>(30);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOffer, setSelectedOffer] = useState<BrandOffer | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [savedSlugs, setSavedSlugs] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_OFFERS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const offersSectionRef = useRef<HTMLElement>(null);

  const fetchOffers = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/supermarket/offers');
      if (!res.ok) throw new Error('Could not load supermarket offers right now.');
      const data = await res.json();
      setOffers(Array.isArray(data?.offers) ? data.offers : []);
      setBrands(Array.isArray(data?.brands) ? data.brands : []);
      setLastSyncedAt(data?.lastSyncedAt || new Date().toISOString());
      if (typeof data?.autoSyncIntervalMinutes === 'number') {
        setAutoSyncMinutes(data.autoSyncIntervalMinutes);
      }
    } catch (err: any) {
      if (!silent) {
        setLoadError(err?.message || 'Unable to load offers.');
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  const handleManualSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const res = await fetch('/api/supermarket/sync', { method: 'POST' });
      if (!res.ok) throw new Error('Sync failed');
      const data = await res.json();
      setOffers(Array.isArray(data?.offers) ? data.offers : []);
      setBrands(Array.isArray(data?.brands) ? data.brands : []);
      setLastSyncedAt(data?.lastSyncedAt || new Date().toISOString());
      toast.success('Brand offers refreshed');
    } catch {
      toast.error('Could not sync live offers right now');
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchOffers(false);

    // Automatically check for fresh synced offers every 5 minutes while page is open
    const interval = setInterval(() => {
      fetchOffers(true);
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [fetchOffers]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_OFFERS_STORAGE_KEY, JSON.stringify(savedSlugs));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedSlugs]);

  useEffect(() => {
    if (!selectedOffer) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedOffer(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedOffer]);

  const toggleSavedOffer = (offerSlug: string, title?: string) => {
    setSavedSlugs((prev) => {
      const exists = prev.includes(offerSlug);
      if (exists) {
        toast('Removed from saved offers');
        return prev.filter((slug) => slug !== offerSlug);
      }
      toast.success(title ? `Saved "${title}"` : 'Offer saved');
      return [...prev, offerSlug];
    });
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success(`Promo code ${code} copied`);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      toast.error('Could not copy promo code');
    }
  };

  const handleSelectBrandCard = (brandKey: string) => {
    setSelectedBrand(brandKey);
    if (selectedCategory === 'saved') {
      setSelectedCategory('all');
    }
    offersSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const categories = useMemo(() => {
    const unique = Array.from(new Set(offers.map((o) => o.category).filter(Boolean)));
    return ['all', ...unique, 'saved'];
  }, [offers]);

  const brandOfferCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const offer of offers) {
      counts[offer.brandKey] = (counts[offer.brandKey] || 0) + 1;
    }
    return counts;
  }, [offers]);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return offers.filter((offer) => {
      const matchesBrand = selectedBrand === 'all' || offer.brandKey === selectedBrand;
      const matchesCategory =
        selectedCategory === 'all' ||
        (selectedCategory === 'saved'
          ? savedSlugs.includes(offer.offerSlug)
          : offer.category === selectedCategory);
      const matchesQuery =
        !q ||
        offer.title.toLowerCase().includes(q) ||
        offer.brandName.toLowerCase().includes(q) ||
        offer.category.toLowerCase().includes(q) ||
        (offer.subtitle || '').toLowerCase().includes(q) ||
        (offer.promoCode || '').toLowerCase().includes(q);

      return matchesBrand && matchesCategory && matchesQuery;
    });
  }, [offers, selectedBrand, selectedCategory, searchQuery, savedSlugs]);

  const hasActiveFilters =
    selectedBrand !== 'all' || selectedCategory !== 'all' || searchQuery.trim().length > 0;

  return (
    <div className="bg-slate-50 min-h-screen pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Supermarket' }]} />

      {/* Architectural Dark Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-wider text-blue-400 uppercase mb-2 sm:mb-3">
                <span>Supermarket &amp; Daily Deals Hub</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="text-slate-300 normal-case tracking-normal tabular-nums">
                  {formatRelativeSync(lastSyncedAt)} · Auto-updates every {autoSyncMinutes}m
                </span>
              </div>
              <h1
                className="font-extrabold tracking-tight text-white leading-[1.1] text-balance"
                style={{ fontSize: 'clamp(1.65rem, 3.5vw, 3.125rem)' }}
              >
                Supermarket &amp; Live Brands Offers in Bangladesh
              </h1>
              <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Compare and claim updated offers from Daraz, CartUp, Ryans.com.bd, Othoba.com,
                Shwapno Super Shop, and Star Tech in one mobile-first marketplace.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={handleManualSync}
                disabled={isSyncing}
                className="h-11 px-4 sm:px-5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-70 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Sync Live Offers'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedBrand('all');
                  setSelectedCategory(selectedCategory === 'saved' ? 'all' : 'saved');
                  offersSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`h-11 px-4 sm:px-5 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                  selectedCategory === 'saved'
                    ? 'border-blue-500 bg-blue-600/20 text-white'
                    : 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100'
                }`}
              >
                <Bookmark className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="tabular-nums">Saved ({savedSlugs.length})</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        {/* Partner Stores Quick-Select Directory inside Brands Offers */}
        <section aria-labelledby="brands-offers-heading" ref={offersSectionRef}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4 sm:mb-6">
            <div>
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
                Live Partner Marketplace
              </p>
              <h2
                id="brands-offers-heading"
                className="text-xl sm:text-3xl font-extrabold text-slate-950 tracking-tight"
              >
                Brands Offers
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 tabular-nums">
              {brands.length} verified BD stores · {offers.length} active offers
            </p>
          </div>

          {/* 6 Requested Partner Store Cards (2 cols mobile, 3 tablet, 6 desktop) */}
          {brands.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5 mb-6 sm:mb-8">
              {brands.map((brand) => {
                const isSelected = selectedBrand === brand.brandKey;
                const count = brandOfferCounts[brand.brandKey] || 0;
                return (
                  <button
                    key={brand.brandKey}
                    type="button"
                    onClick={() =>
                      handleSelectBrandCard(isSelected ? 'all' : brand.brandKey)
                    }
                    className={`text-left rounded-xl border p-3 sm:p-4 transition-colors flex flex-col justify-between min-h-[86px] ${
                      isSelected
                        ? 'bg-slate-950 border-slate-950 text-white'
                        : 'bg-white border-slate-200/80 hover:border-slate-300 text-slate-950'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs sm:text-sm font-bold truncate">
                        {brand.brandName}
                      </span>
                      <Store
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected ? 'text-blue-400' : 'text-blue-600'
                        }`}
                      />
                    </div>
                    <div
                      className={`text-[11px] truncate ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {brand.brandDomain}
                    </div>
                    <div
                      className={`mt-2 pt-2 border-t text-[11px] font-semibold tabular-nums flex items-center justify-between ${
                        isSelected
                          ? 'border-slate-800 text-blue-400'
                          : 'border-slate-100 text-slate-700'
                      }`}
                    >
                      <span>{count} offers</span>
                      <span>{isSelected ? 'Active' : 'Filter'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Mobile-Friendly Search & Filter Toolbar */}
          <div className="space-y-3 pb-5 sm:pb-7 border-b border-slate-200/80">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Search Box */}
              <div className="relative w-full md:max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Daraz, Shwapno, laptops, groceries..."
                  aria-label="Search brand offers"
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

              {/* Scrollable Brand Quick Filter Tabs */}
              <div className="w-full md:w-auto overflow-x-auto no-scrollbar">
                <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl min-w-full sm:min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedBrand('all')}
                    className={`px-3 min-h-[38px] sm:min-h-0 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      selectedBrand === 'all'
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    All Brands
                  </button>
                  {brands.map((brand) => {
                    const active = selectedBrand === brand.brandKey;
                    return (
                      <button
                        key={`tab-${brand.brandKey}`}
                        type="button"
                        onClick={() => setSelectedBrand(brand.brandKey)}
                        className={`px-3 min-h-[38px] sm:min-h-0 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? 'bg-white text-slate-950 shadow-xs'
                            : 'text-slate-600 hover:text-slate-950'
                        }`}
                      >
                        {brand.brandName.replace(' Super Shop', '')}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Category Strip + Count */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="w-full sm:w-auto overflow-x-auto no-scrollbar">
                <div className="inline-flex items-center gap-1.5">
                  {categories.map((cat) => {
                    const active = selectedCategory === cat;
                    const label =
                      cat === 'all'
                        ? 'All Categories'
                        : cat === 'saved'
                          ? `Saved (${savedSlugs.length})`
                          : cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`h-9 px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                          active
                            ? 'bg-slate-950 text-white border-slate-950'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-950'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 px-0.5">
                <span className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
                  Showing {filteredOffers.length} of {offers.length} offers
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBrand('all');
                      setSelectedCategory('all');
                      setSearchQuery('');
                    }}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Brands Offers Grid (2 Columns on Mobile, 3 on Tablet, 4 on Desktop) */}
          <div className="pt-5 sm:pt-8">
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                {[0, 1, 2, 3, 4, 5].map((item) => (
                  <div
                    key={item}
                    className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse"
                  >
                    <div className="aspect-[4/3] bg-slate-200" />
                    <div className="p-3.5 sm:p-5 space-y-2.5">
                      <div className="h-3 w-20 bg-slate-200 rounded" />
                      <div className="h-4 w-full bg-slate-200 rounded" />
                      <div className="h-4 w-2/3 bg-slate-100 rounded" />
                      <div className="pt-3 border-t border-slate-100 flex gap-2">
                        <div className="h-9 flex-1 bg-slate-200 rounded-lg" />
                        <div className="h-9 w-9 bg-slate-200 rounded-lg" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : loadError ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-8 sm:p-10 text-center max-w-lg mx-auto">
                <p className="text-base font-bold text-slate-950">Unable to load brand offers</p>
                <p className="mt-1.5 text-sm text-slate-600">{loadError}</p>
                <button
                  type="button"
                  onClick={() => fetchOffers(false)}
                  className="mt-5 h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Try Again</span>
                </button>
              </div>
            ) : filteredOffers.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-8 sm:p-12 text-center max-w-lg mx-auto">
                <p className="text-base font-bold text-slate-950">
                  {selectedCategory === 'saved'
                    ? 'No saved offers yet'
                    : 'No matching brand offers found'}
                </p>
                <p className="mt-1.5 text-sm text-slate-600">
                  {selectedCategory === 'saved'
                    ? 'Tap the bookmark button on any offer card to keep it handy here.'
                    : 'Try another brand, category, or search term.'}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBrand('all');
                      setSelectedCategory('all');
                      setSearchQuery('');
                    }}
                    className="mt-5 h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
                  >
                    Show All Offers
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                {filteredOffers.map((offer) => {
                  const isSaved = savedSlugs.includes(offer.offerSlug);
                  const hasOfferPrice =
                    typeof offer.offerPrice === 'number' && offer.offerPrice > 0;
                  const hasOriginalPrice =
                    typeof offer.originalPrice === 'number' &&
                    offer.originalPrice > (offer.offerPrice || 0);

                  return (
                    <article
                      key={offer.id}
                      className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 hover:border-slate-300 overflow-hidden flex flex-col group transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedOffer(offer)}
                        className="block w-full text-left focus:outline-none"
                        aria-label={`View offer: ${offer.title}`}
                      >
                        <OfferMediaFrame offer={offer} aspectClass="aspect-[4/3]" />
                      </button>

                      <div className="p-3 sm:p-5 flex flex-col flex-grow">
                        {/* Unboxed Brand + Discount Metadata */}
                        <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs mb-1.5 min-w-0">
                          <span className="font-bold text-blue-600 truncate">
                            {offer.brandName}
                          </span>
                          <span className="text-slate-400 shrink-0 hidden sm:inline">·</span>
                          <span className="text-slate-500 truncate hidden sm:inline">
                            {offer.category}
                          </span>
                        </div>

                        {offer.discountBadge && (
                          <div className="text-[11px] font-bold text-emerald-700 mb-1 truncate">
                            {offer.discountBadge}
                          </div>
                        )}

                        <h3 className="text-xs sm:text-base font-bold text-slate-950 leading-snug line-clamp-2">
                          <button
                            type="button"
                            onClick={() => setSelectedOffer(offer)}
                            className="text-left hover:text-blue-600 transition-colors"
                          >
                            {offer.title}
                          </button>
                        </h3>

                        {offer.subtitle && (
                          <p className="mt-1.5 text-[11px] sm:text-xs text-slate-600 line-clamp-2 leading-relaxed hidden sm:block">
                            {offer.subtitle}
                          </p>
                        )}

                        {/* Pricing Readout */}
                        <div className="mt-auto pt-3">
                          {hasOfferPrice && (
                            <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums mb-2.5">
                              <span className="text-sm sm:text-lg font-extrabold text-slate-950">
                                ৳{Number(offer.offerPrice).toLocaleString()}
                              </span>
                              {hasOriginalPrice && (
                                <span className="text-[11px] sm:text-xs text-slate-400 line-through">
                                  ৳{Number(offer.originalPrice).toLocaleString()}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Touch-Friendly Action Row */}
                          <div className="pt-2.5 border-t border-slate-100 flex items-center gap-1.5 sm:gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedOffer(offer)}
                              className="flex-1 h-9 px-2.5 sm:px-3 rounded-lg bg-slate-950 hover:bg-blue-600 text-white text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors"
                            >
                              <span>View Offer</span>
                              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleSavedOffer(offer.offerSlug, offer.title)}
                              aria-label={isSaved ? 'Remove saved offer' : 'Save offer'}
                              className={`h-9 w-9 rounded-lg border inline-flex items-center justify-center shrink-0 transition-colors ${
                                isSaved
                                  ? 'border-blue-600 bg-blue-50 text-blue-600'
                                  : 'border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-900'
                              }`}
                            >
                              <Bookmark
                                className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`}
                              />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Bottom Store Builder & Partner Offer CTA */}
        <section className="mt-10 sm:mt-14 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-5 sm:p-8 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-8">
            <div className="max-w-xl">
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1.5 sm:mb-2">
                For Brands &amp; Merchants
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight leading-snug">
                Want your e-commerce store or super shop integrated here?
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Launch your own high-speed store with Whiz Technologies or connect your automated
                offers feed directly to reach shoppers across Bangladesh.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <Link
                to="/products"
                className="h-11 px-4 sm:px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <span>Whiz Catalog</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                to="/contact"
                className="h-11 px-4 sm:px-5 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 text-xs sm:text-sm font-semibold inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors"
              >
                Partner With Us
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Mobile-First Bottom Sheet / Offer Claim Modal */}
      {selectedOffer && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setSelectedOffer(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="offer-modal-title"
        >
          <div
            className="bg-white w-full sm:max-w-xl rounded-t-2xl sm:rounded-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Sheet Handle */}
            <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1 bg-slate-300 rounded-full" />
            </div>

            <div className="relative shrink-0">
              <OfferMediaFrame offer={selectedOffer} aspectClass="aspect-[16/9]" />
              <button
                type="button"
                onClick={() => setSelectedOffer(null)}
                aria-label="Close offer details"
                className="absolute top-3 right-3 w-11 h-11 rounded-xl bg-slate-950/80 hover:bg-slate-950 text-white flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-7 overflow-y-auto flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-bold text-blue-600">{selectedOffer.brandName}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedOffer.brandDomain}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedOffer.category}</span>
              </div>

              <h2
                id="offer-modal-title"
                className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight leading-snug"
              >
                {selectedOffer.title}
              </h2>

              {selectedOffer.subtitle && (
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {selectedOffer.subtitle}
                </p>
              )}

              {/* Price & Discount Summary */}
              {(selectedOffer.offerPrice || selectedOffer.discountBadge) && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-4">
                  <div className="tabular-nums">
                    <span className="block text-[11px] font-medium text-slate-500">
                      Offer Price
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl sm:text-2xl font-extrabold text-slate-950">
                        {selectedOffer.offerPrice
                          ? `৳${Number(selectedOffer.offerPrice).toLocaleString()}`
                          : selectedOffer.discountBadge}
                      </span>
                      {selectedOffer.originalPrice &&
                        selectedOffer.offerPrice &&
                        selectedOffer.originalPrice > selectedOffer.offerPrice && (
                          <span className="text-xs text-slate-400 line-through">
                            ৳{Number(selectedOffer.originalPrice).toLocaleString()}
                          </span>
                        )}
                    </div>
                  </div>

                  {selectedOffer.discountBadge && (
                    <div className="text-right">
                      <span className="block text-[11px] font-medium text-slate-500">
                        Savings
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-emerald-700">
                        <Tag className="w-3.5 h-3.5" />
                        <span>{selectedOffer.discountBadge}</span>
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Promo Code Copy Box */}
              {selectedOffer.promoCode && (
                <div className="p-3.5 rounded-xl border border-dashed border-blue-300 bg-blue-50/60 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-[11px] font-medium text-slate-500">
                      Promo / Voucher Code
                    </span>
                    <span className="font-mono text-sm font-bold text-slate-950 tracking-wider">
                      {selectedOffer.promoCode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(selectedOffer.promoCode as string)}
                    className="h-9 px-3.5 rounded-lg bg-white border border-slate-200 hover:border-blue-500 text-xs font-semibold text-slate-900 inline-flex items-center gap-1.5 transition-colors"
                  >
                    {copiedCode === selectedOffer.promoCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>
                  {selectedOffer.isLiveSynced === 1
                    ? 'Verified via live store sync'
                    : 'Verified official store campaign'}{' '}
                  · {formatRelativeSync(selectedOffer.syncedAt || lastSyncedAt)}
                </span>
              </div>
            </div>

            <div className="p-4 sm:px-7 sm:py-5 border-t border-slate-100 bg-slate-50/70 grid grid-cols-1 sm:grid-cols-2 gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  toggleSavedOffer(selectedOffer.offerSlug, selectedOffer.title)
                }
                className="h-11 px-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 text-slate-900 text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <Bookmark
                  className={`w-4 h-4 text-blue-600 ${
                    savedSlugs.includes(selectedOffer.offerSlug) ? 'fill-current' : ''
                  }`}
                />
                <span>
                  {savedSlugs.includes(selectedOffer.offerSlug) ? 'Saved Offer' : 'Save Offer'}
                </span>
              </button>

              <a
                href={selectedOffer.offerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <span>Claim on {selectedOffer.brandName.replace(' Super Shop', '')}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
