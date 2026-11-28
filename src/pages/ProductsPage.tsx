import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Search, Box, SlidersHorizontal, ArrowUpRight, RotateCcw, Bookmark } from 'lucide-react';
import { useCartStore } from '../store/cart';
import { useWishlistStore } from '../store/wishlist';
import Breadcrumb from '../components/Breadcrumb';
import toast from 'react-hot-toast';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | 'All' | 'Saved'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const addItem = useCartStore((state) => state.addItem);
  const { savedIds, toggleSaved } = useWishlistStore();

  const loadCatalog = () => {
    setIsLoading(true);
    setError(null);
    Promise.all([
      fetch('/api/shop/products').then(async (res) => {
        if (!res.ok) throw new Error('Could not load products');
        return res.json();
      }),
      fetch('/api/shop/categories').then(async (res) => {
        if (!res.ok) return [];
        return res.json();
      }),
    ])
      .then(([productsData, categoriesData]) => {
        const published = (Array.isArray(productsData) ? productsData : []).filter(
          (p: any) => p.status !== 'draft'
        );
        setProducts(published);
        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      })
      .catch((err) => {
        console.error(err);
        setError('Unable to load products right now. Please try again.');
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...products];
    if (selectedCategory === 'Saved') {
      result = result.filter((p) => savedIds.includes(p.id));
    } else if (selectedCategory !== 'All') {
      result = result.filter((p) => p.categoryId === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.shortDescription?.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'price-asc') {
      result.sort((a, b) => (a.salePrice || a.price || 0) - (b.salePrice || b.price || 0));
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => (b.salePrice || b.price || 0) - (a.salePrice || a.price || 0));
    } else if (sortBy === 'newest') {
      result.sort((a, b) => (b.id || 0) - (a.id || 0));
    }
    return result;
  }, [products, selectedCategory, searchQuery, sortBy, savedIds]);

  const handleAddToCart = (product: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      productId: product.id,
      productName: product.name,
      price: product.salePrice || product.price,
      quantity: 1,
      image: product.featuredImage,
      isDigital: !!product.isDigital,
    });
    toast.success(`${product.name} added to cart`);
  };

  const getCategoryName = (categoryId: number) => {
    return categories.find((c) => c.id === categoryId)?.name || 'Software';
  };

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <Breadcrumb items={[{ label: 'Shop' }]} />

      {/* Editorial Storefront Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-blue-400 uppercase mb-3">
                Whiz Storefront
              </p>
              <h1
                className="font-extrabold tracking-tight text-white leading-[1.1] text-balance"
                style={{ fontSize: 'clamp(2rem, 3.5vw, 3.125rem)' }}
              >
                Software Plans, Licenses &amp; Business Hardware
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Ready-to-deploy e-commerce plans, POS software, and verified IT solutions built for businesses in Bangladesh.
              </p>
            </div>
            <div className="flex items-center gap-6 text-sm text-slate-400 border-t md:border-t-0 pt-4 md:pt-0 border-slate-800 shrink-0">
              <div>
                <div className="text-xl font-bold text-white tabular-nums">{products.length}</div>
                <div className="text-xs text-slate-400">Available Items</div>
              </div>
              <span className="h-8 w-px bg-slate-800" aria-hidden="true" />
              <div>
                <div className="text-xl font-bold text-white tabular-nums">{categories.length}</div>
                <div className="text-xs text-slate-400">Categories</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Top Control Bar: Search, Category Pills/Tabs, Sort */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
              <input
                type="text"
                placeholder="Search software, POS, or SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
              />
            </div>

            {/* Category Tabs + Sort */}
            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto max-w-full">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    selectedCategory === 'All'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      selectedCategory === cat.id
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSelectedCategory('Saved')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors tabular-nums ${
                    selectedCategory === 'Saved'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  <Bookmark className="w-3 h-3" />
                  <span>Saved ({savedIds.length})</span>
                </button>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <SlidersHorizontal className="w-4 h-4 text-slate-400" aria-hidden="true" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort products"
                  className="h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Newest First</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="tabular-nums">
              Showing <strong className="text-slate-800">{filteredProducts.length}</strong> product
              {filteredProducts.length === 1 ? '' : 's'}
            </span>
            {(selectedCategory !== 'All' || searchQuery || sortBy !== 'featured') && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-white border border-red-200 rounded-2xl p-8 text-center mb-8">
            <p className="text-sm font-medium text-red-600 mb-4">{error}</p>
            <button
              type="button"
              onClick={loadCatalog}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-950 text-white hover:bg-blue-600 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:gap-7">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-slate-100" />
                <div className="p-3.5 sm:p-6 space-y-2.5 sm:space-y-3">
                  <div className="h-3 w-20 sm:w-24 bg-slate-100 rounded" />
                  <div className="h-4 sm:h-5 w-3/4 bg-slate-100 rounded" />
                  <div className="h-3 sm:h-4 w-full bg-slate-100 rounded" />
                  <div className="pt-3 sm:pt-4 border-t border-slate-100 flex justify-between items-center">
                    <div className="h-5 sm:h-6 w-16 sm:w-20 bg-slate-100 rounded" />
                    <div className="h-8 sm:h-9 w-16 sm:w-24 bg-slate-100 rounded-lg" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:gap-7">
            {filteredProducts.map((product) => {
              const isOutOfStock = product.status === 'out_of_stock';
              const hasSale = Boolean(product.salePrice && product.salePrice < product.price);
              const discountPct = hasSale
                ? Math.round(((product.price - product.salePrice) / product.price) * 100)
                : 0;
              const showFallbackImage = !product.featuredImage || failedImages[product.id];

              return (
                <article
                  key={product.id}
                  className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 hover:border-slate-300 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden group"
                >
                  {/* 4:3 Image Area */}
                  <Link
                    to={`/products/${product.slug}`}
                    className="aspect-[4/3] bg-slate-100 relative overflow-hidden border-b border-slate-100 block"
                  >
                    {!showFallbackImage ? (
                      <img
                        src={product.featuredImage}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                        }
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200/70 p-4 sm:p-6 text-center">
                        <Box className="w-8 h-8 sm:w-10 sm:h-10 text-slate-400 mb-2" />
                        <span className="text-[11px] sm:text-xs font-semibold text-slate-500 line-clamp-1">
                          {product.name}
                        </span>
                      </div>
                    )}

                    {/* Single restrained corner tag */}
                    {isOutOfStock ? (
                      <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-slate-950/90 text-white px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-semibold rounded-md">
                        Out of Stock
                      </span>
                    ) : hasSale ? (
                      <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-blue-600 text-white px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-semibold tabular-nums rounded-md">
                        Save {discountPct}%
                      </span>
                    ) : null}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const added = toggleSaved(product.id);
                        toast.success(added ? 'Saved to bookmarks' : 'Removed from saved');
                      }}
                      aria-label={savedIds.includes(product.id) ? 'Remove from saved' : 'Save product'}
                      className={`absolute top-2 right-2 sm:top-3 sm:right-3 h-7 w-7 sm:h-8 sm:w-8 rounded-lg border flex items-center justify-center transition-colors ${
                        savedIds.includes(product.id)
                          ? 'bg-slate-950 border-slate-950 text-white'
                          : 'bg-white/95 border-slate-200 text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      <Bookmark
                        className="w-3.5 h-3.5"
                        fill={savedIds.includes(product.id) ? 'currentColor' : 'none'}
                      />
                    </button>
                  </Link>

                  {/* Card Body — Identical field order across cards */}
                  <div className="p-3.5 sm:p-6 flex flex-col flex-grow">
                    {/* Clean unboxed metadata */}
                    <div className="flex items-center gap-2 text-[10px] sm:text-xs text-slate-500 mb-1.5 sm:mb-2">
                      <span className="font-semibold text-blue-700 uppercase tracking-wider truncate">
                        {getCategoryName(product.categoryId)}
                      </span>
                      <span className="hidden sm:inline" aria-hidden="true">·</span>
                      <span className="hidden sm:inline">
                        {product.isDigital ? 'Instant Digital' : 'Physical Delivery'}
                      </span>
                    </div>

                    <h2 className="text-sm sm:text-base font-bold text-slate-950 leading-snug line-clamp-2 min-h-[2.4rem] sm:min-h-[2.75rem] group-hover:text-blue-600 transition-colors">
                      <Link to={`/products/${product.slug}`} className="inline-flex items-start gap-1">
                        <span>{product.name}</span>
                      </Link>
                    </h2>

                    <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-slate-500 line-clamp-2 min-h-[2rem] sm:min-h-[2.5rem]">
                      {product.shortDescription || 'Verified Whiz Technologies business solution.'}
                    </p>

                    {/* Price + Action Row */}
                    <div className="mt-auto pt-3.5 sm:pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4">
                      <div className="flex items-baseline gap-1.5 sm:gap-2 tabular-nums">
                        <span className="text-base sm:text-xl font-extrabold text-slate-950">
                          ৳{Number(product.salePrice || product.price || 0).toLocaleString()}
                        </span>
                        {hasSale && (
                          <span className="text-[11px] sm:text-xs font-medium text-slate-400 line-through">
                            ৳{Number(product.price || 0).toLocaleString()}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <Link
                          to={`/products/${product.slug}`}
                          aria-label={`View ${product.name}`}
                          className="h-8 w-8 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-slate-950 hover:border-slate-300 transition-colors shrink-0"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={(e) => handleAddToCart(product, e)}
                          disabled={isOutOfStock}
                          className="flex-1 sm:flex-none h-8 sm:h-9 px-3 sm:px-3.5 rounded-lg bg-slate-950 hover:bg-blue-600 text-white text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>{isOutOfStock ? 'Unavailable' : 'Add'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200/80 px-4">
            <Box className="w-10 h-10 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-1.5">No matching products</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
              Try adjusting your search keywords or selecting a different category.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-950 text-white hover:bg-blue-600 transition-colors"
            >
              View All Products
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
