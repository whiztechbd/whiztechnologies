import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  X,
  ArrowUpRight,
  ShoppingBag,
  Wrench,
  FileText,
  Calculator,
  PackageCheck,
  Store,
} from 'lucide-react';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    if (!hasLoaded) {
      Promise.all([
        fetch('/api/shop/products').then((r) => (r.ok ? r.json() : [])).catch(() => []),
        fetch('/api/services').then((r) => (r.ok ? r.json() : [])).catch(() => []),
        fetch('/api/blog').then((r) => (r.ok ? r.json() : [])).catch(() => []),
      ]).then(([prodData, servData, blogData]) => {
        setProducts(Array.isArray(prodData) ? prodData.filter((p) => p.status !== 'draft') : []);
        setServices(Array.isArray(servData) ? servData.filter((s) => s.status !== 'draft') : []);
        setPosts(Array.isArray(blogData) ? blogData.filter((b) => b.status !== 'draft') : []);
        setHasLoaded(true);
      });
    }

    return () => clearTimeout(timer);
  }, [isOpen, hasLoaded]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        services: services.slice(0, 3),
        products: products.slice(0, 4),
        posts: posts.slice(0, 2),
      };
    }

    return {
      services: services
        .filter(
          (s) =>
            s.name?.toLowerCase().includes(q) || s.shortDescription?.toLowerCase().includes(q)
        )
        .slice(0, 4),
      products: products
        .filter(
          (p) =>
            p.name?.toLowerCase().includes(q) ||
            p.shortDescription?.toLowerCase().includes(q) ||
            p.sku?.toLowerCase().includes(q)
        )
        .slice(0, 5),
      posts: posts
        .filter((b) => b.title?.toLowerCase().includes(q) || b.summary?.toLowerCase().includes(q))
        .slice(0, 3),
    };
  }, [query, services, products, posts]);

  if (!isOpen) return null;

  const totalMatches =
    results.services.length + results.products.length + results.posts.length;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global site search"
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 sm:px-5 border-b border-slate-100">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, services, or articles..."
            className="w-full h-14 text-sm text-slate-950 placeholder:text-slate-400 outline-none bg-transparent"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-medium text-slate-400 hover:text-slate-700 px-2 py-1"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Container */}
        <div className="max-h-[65vh] overflow-y-auto p-4 sm:p-5 space-y-6">
          {/* Quick Utilities */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <Link
              to="/supermarket"
              onClick={onClose}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 bg-slate-50 hover:bg-slate-100 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Store className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-xs font-semibold text-slate-900 truncate">
                  Supermarket Offers
                </span>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </Link>
            <Link
              to="/track-order"
              onClick={onClose}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 bg-slate-50 hover:bg-slate-100 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <PackageCheck className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-xs font-semibold text-slate-900 truncate">
                  Track Order Status
                </span>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </Link>
            <Link
              to="/estimator"
              onClick={onClose}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 bg-slate-50 hover:bg-slate-100 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Calculator className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-xs font-semibold text-slate-900 truncate">
                  Cost Estimator
                </span>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </Link>
          </div>

          {totalMatches === 0 && query.trim() ? (
            <div className="py-10 text-center">
              <p className="text-sm font-semibold text-slate-900">No matches found</p>
              <p className="mt-1 text-xs text-slate-500">
                Try another keyword or browse all products and services.
              </p>
            </div>
          ) : (
            <>
              {results.services.length > 0 && (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Services</span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {results.services.map((service) => (
                      <Link
                        key={`srv-${service.id}`}
                        to={`/services/${service.slug}`}
                        onClick={onClose}
                        className="py-2.5 flex items-center justify-between gap-4 hover:bg-slate-50 px-2 -mx-2 rounded-lg transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-950 truncate">
                            {service.name}
                          </div>
                          {service.shortDescription && (
                            <div className="text-xs text-slate-500 truncate">
                              {service.shortDescription}
                            </div>
                          )}
                        </div>
                        <span className="text-xs font-bold text-slate-900 tabular-nums shrink-0">
                          {service.price > 0
                            ? `From ৳${Number(service.price).toLocaleString()}`
                            : 'Custom'}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.products.length > 0 && (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Products</span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {results.products.map((product) => (
                      <Link
                        key={`prd-${product.id}`}
                        to={`/products/${product.slug || product.id}`}
                        onClick={onClose}
                        className="py-2.5 flex items-center justify-between gap-4 hover:bg-slate-50 px-2 -mx-2 rounded-lg transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-950 truncate">
                            {product.name}
                          </div>
                          {product.sku && (
                            <div className="text-[11px] text-slate-400 tabular-nums">
                              SKU: {product.sku}
                            </div>
                          )}
                        </div>
                        <span className="text-xs font-bold text-slate-950 tabular-nums shrink-0">
                          ৳{Number(product.salePrice || product.price || 0).toLocaleString()}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.posts.length > 0 && (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Articles</span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {results.posts.map((post) => (
                      <Link
                        key={`blog-${post.id}`}
                        to={`/blog/${post.slug}`}
                        onClick={onClose}
                        className="py-2.5 flex items-center justify-between gap-4 hover:bg-slate-50 px-2 -mx-2 rounded-lg transition-colors"
                      >
                        <div className="text-sm font-semibold text-slate-950 truncate">
                          {post.title}
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-4 sm:px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span>Press ESC to close</span>
          <span>Shortcut: Ctrl+K / Cmd+K</span>
        </div>
      </div>
    </div>
  );
}
