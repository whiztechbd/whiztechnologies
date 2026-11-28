import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Check,
  Shield,
  Truck,
  Clock,
  Share2,
  MessageCircle,
  Zap,
  Minus,
  Plus,
  Box,
  Bookmark,
} from 'lucide-react';
import { useCartStore } from '../store/cart';
import { useWishlistStore } from '../store/wishlist';
import Breadcrumb from '../components/Breadcrumb';
import toast from 'react-hot-toast';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [bundleSupport, setBundleSupport] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [settings, setSettings] = useState<any>({});

  const addItem = useCartStore((state) => state.addItem);
  const { savedIds, toggleSaved } = useWishlistStore();

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    setImageFailed(false);
    setQuantity(1);
    setBundleSupport(false);

    fetch(`/api/shop/products/${slug}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Product not found');
        return res.json();
      })
      .then((data) => setProduct(data))
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));

    fetch('/api/settings')
      .then((res) => res.text().then((t) => (t ? JSON.parse(t) : {})))
      .then((data) => setSettings(data))
      .catch(console.error);
  }, [slug]);

  const addSelectedItems = () => {
    if (!product) return;
    addItem({
      productId: product.id,
      productName: product.name,
      price: product.salePrice || product.price,
      quantity,
      image: product.featuredImage,
      isDigital: !!product.isDigital,
    });
    if (bundleSupport) {
      addItem({
        productId: 21001,
        productName: 'Add-On: Installation, Configuration & Priority Support',
        price: 1500,
        quantity: 1,
        isDigital: true,
      });
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addSelectedItems();
    toast.success(
      bundleSupport
        ? `Added ${quantity} × ${product.name} + Setup Bundle to cart`
        : `Added ${quantity} × ${product.name} to cart`
    );
  };

  const handleBuyNow = () => {
    if (!product) return;
    addSelectedItems();
    navigate('/checkout');
  };

  const handleWhatsAppOrder = () => {
    if (!product) return;
    const phone = settings.contactPhone?.replace(/[^0-9]/g, '') || '8801878044243';
    const message = `Hello, I want to order this product:\n\n*Name:* ${product.name}\n*SKU:* ${product.sku || 'N/A'}\n*Quantity:* ${quantity}\n*Price:* ৳${Number((product.salePrice || product.price) * quantity).toLocaleString()}\n\nPlease let me know the details.`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product?.name, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Product link copied to clipboard');
      }
    } catch {
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Product link copied to clipboard');
      } catch {
        toast.error('Could not copy link');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
            <div className="lg:col-span-7 aspect-[4/3] bg-slate-200/70 rounded-2xl" />
            <div className="lg:col-span-5 space-y-5">
              <div className="h-4 w-36 bg-slate-200/70 rounded" />
              <div className="h-9 w-4/5 bg-slate-200/70 rounded" />
              <div className="h-10 w-40 bg-slate-200/70 rounded" />
              <div className="h-24 w-full bg-slate-200/70 rounded" />
              <div className="h-12 w-full bg-slate-200/70 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="bg-slate-50 min-h-[75vh] flex flex-col items-center justify-center p-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-slate-100 text-slate-500 rounded-xl flex items-center justify-center mx-auto mb-5">
            <ShoppingCart className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-950 mb-2">Product Not Found</h2>
          <p className="text-sm text-slate-500 mb-6">
            {error || "We couldn't find the product you're looking for."}
          </p>
          <Link
            to="/products"
            className="inline-flex items-center justify-center px-5 py-2.5 bg-slate-950 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const isOutOfStock = product.status === 'out_of_stock';
  const hasSale = Boolean(product.salePrice && product.salePrice < product.price);
  const effectivePrice = Number(product.salePrice || product.price || 0);
  const originalPrice = Number(product.price || 0);
  const discountPct = hasSale ? Math.round(((originalPrice - effectivePrice) / originalPrice) * 100) : 0;

  return (
    <div className="bg-slate-50 min-h-screen pb-28 lg:pb-20">
      <Breadcrumb
        items={[
          { label: 'Shop', href: '/products' },
          { label: product.name },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12">
        {/* Main Product Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Sticky Gallery + Guarantees */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-6">
            <div className="relative aspect-[4/3] rounded-2xl bg-white border border-slate-200/80 overflow-hidden flex items-center justify-center group">
              {hasSale && !isOutOfStock && (
                <span className="absolute top-4 left-4 bg-blue-600 text-white text-xs font-semibold tabular-nums px-3 py-1 rounded-md z-10">
                  Save {discountPct}%
                </span>
              )}
              {isOutOfStock && (
                <span className="absolute top-4 left-4 bg-slate-950 text-white text-xs font-semibold px-3 py-1 rounded-md z-10">
                  Out of Stock
                </span>
              )}

              <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
                <button
                  type="button"
                  onClick={() => {
                    const added = toggleSaved(product.id);
                    toast.success(added ? 'Saved to bookmarks' : 'Removed from saved');
                  }}
                  aria-label={savedIds.includes(product.id) ? 'Remove from saved' : 'Save product'}
                  className={`h-9 w-9 border rounded-lg flex items-center justify-center transition-colors ${
                    savedIds.includes(product.id)
                      ? 'bg-slate-950 border-slate-950 text-white'
                      : 'bg-white/95 border-slate-200 text-slate-600 hover:text-slate-950 hover:border-slate-300'
                  }`}
                >
                  <Bookmark
                    className="w-4 h-4"
                    fill={savedIds.includes(product.id) ? 'currentColor' : 'none'}
                  />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share product"
                  className="h-9 w-9 bg-white/95 border border-slate-200 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-950 hover:border-slate-300 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>

              {product.featuredImage && !imageFailed ? (
                <img
                  src={product.featuredImage}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-400 p-8">
                  <Box className="w-14 h-14 mb-3" />
                  <span className="text-sm font-medium text-slate-500">{product.name}</span>
                </div>
              )}
            </div>

            {/* Clean hairline-separated guarantee row (no nested cards) */}
            <div className="grid grid-cols-3 divide-x divide-slate-200 bg-white border border-slate-200/80 rounded-2xl py-4">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 px-3 text-center sm:text-left">
                <Shield className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-xs font-semibold text-slate-700">Verified License</span>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 px-3 text-center sm:text-left">
                {product.isDigital ? (
                  <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                ) : (
                  <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                )}
                <span className="text-xs font-semibold text-slate-700">
                  {product.isDigital ? 'Instant Delivery' : 'Nationwide Delivery'}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 px-3 text-center sm:text-left">
                <Check className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-xs font-semibold text-slate-700">Local Payment</span>
              </div>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 lg:sticky lg:top-24">
            {/* Unboxed Metadata */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
              <span className="font-semibold text-blue-700 uppercase tracking-wider">
                {product.isDigital ? 'Digital Product' : 'Hardware & Software'}
              </span>
              {product.sku && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-slate-600">SKU: {product.sku}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className={isOutOfStock ? 'text-red-600 font-semibold' : 'text-emerald-700 font-semibold'}>
                {isOutOfStock ? 'Unavailable' : 'In Stock'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight leading-tight text-balance">
              {product.name}
            </h1>

            {/* Price */}
            <div className="mt-5 pb-6 border-b border-slate-100 flex items-baseline gap-3 tabular-nums">
              <span className="text-3xl sm:text-4xl font-extrabold text-slate-950">
                ৳{effectivePrice.toLocaleString()}
              </span>
              {hasSale && (
                <span className="text-lg font-medium text-slate-400 line-through">
                  ৳{originalPrice.toLocaleString()}
                </span>
              )}
            </div>

            {/* Summary */}
            <p className="mt-6 text-sm sm:text-base text-slate-600 leading-relaxed">
              {product.shortDescription || 'Production-ready solution built and supported by Whiz Technologies.'}
            </p>

            {/* Key Inclusions */}
            <ul className="mt-6 space-y-2.5 text-sm text-slate-700 pb-6 border-b border-slate-100">
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
                <span>
                  {product.isDigital
                    ? 'Fast activation & onboarding directly after order confirmation.'
                    : 'Doorstep courier delivery across Dhaka and nationwide.'}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
                <span>Dedicated technical support from our Dhaka engineering team.</span>
              </li>
            </ul>

            {/* Quantity + Actions */}
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || isOutOfStock}
                    aria-label="Decrease quantity"
                    className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-white hover:text-slate-950 disabled:opacity-40 transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-slate-950 tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    disabled={isOutOfStock}
                    aria-label="Increase quantity"
                    className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-white hover:text-slate-950 disabled:opacity-40 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Optional Bundle Add-On Upsell */}
              <label
                className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                  bundleSupport
                    ? 'border-blue-600 bg-blue-50/70'
                    : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={bundleSupport}
                  disabled={isOutOfStock}
                  onChange={(e) => setBundleSupport(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-950">
                      + Add Setup &amp; Priority Support Bundle
                    </span>
                    <span className="text-xs font-extrabold text-blue-600 tabular-nums shrink-0">
                      +৳1,500
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                    Installation, server/domain configuration &amp; 30-day priority onboarding by our engineers.
                  </p>
                </div>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  className="h-12 px-5 bg-slate-950 hover:bg-blue-600 text-white font-semibold text-sm rounded-xl transition-colors disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Zap className="w-4 h-4" />
                  {isOutOfStock ? 'Out of Stock' : 'Buy Now'}
                </button>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className="h-12 px-5 bg-white text-slate-900 border border-slate-300 hover:border-slate-950 font-semibold text-sm rounded-xl transition-colors disabled:text-slate-400 disabled:border-slate-200 disabled:bg-slate-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </button>
              </div>

              <button
                type="button"
                onClick={handleWhatsAppOrder}
                disabled={isOutOfStock}
                className="w-full h-11 px-5 bg-emerald-50/70 text-emerald-800 border border-emerald-200 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 font-semibold text-sm rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Order via WhatsApp
              </button>
            </div>

            <p className="mt-5 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
              Supports bKash · Nagad · SSLCommerz · Cash on Delivery
            </p>
          </div>
        </div>

        {/* Full Product Details */}
        {product.description && (
          <section className="mt-10 bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <div className="px-6 sm:px-8 py-5 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-950">Specifications &amp; Overview</h2>
            </div>
            <div className="p-6 sm:p-8 max-w-3xl">
              <div className="text-base text-slate-600 leading-relaxed whitespace-pre-wrap">
                {product.description}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Buy Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3">
        <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
          <div className="tabular-nums">
            <div className="text-xs text-slate-500">
              Total ({quantity}{bundleSupport ? ' + Bundle' : ''})
            </div>
            <div className="text-lg font-extrabold text-slate-950">
              ৳{(effectivePrice * quantity + (bundleSupport ? 1500 : 0)).toLocaleString()}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              aria-label="Add to cart"
              className="h-11 px-4 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 bg-white disabled:opacity-50"
            >
              Add
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className="h-11 px-5 rounded-xl text-sm font-semibold text-white bg-slate-950 hover:bg-blue-600 disabled:bg-slate-300 whitespace-nowrap"
            >
              {isOutOfStock ? 'Unavailable' : 'Buy Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
