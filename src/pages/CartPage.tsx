import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cart';
import {
  Trash2,
  Minus,
  Plus,
  ArrowRight,
  ShoppingBag,
  ArrowLeft,
  ShieldCheck,
  Tag,
  Check,
  X,
  Wrench,
} from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import toast from 'react-hot-toast';

const CART_UPSELLS = [
  {
    productId: 21001,
    productName: 'Add-On: Installation, Configuration & Priority Support',
    price: 1500,
    desc: 'Full setup & walkthrough by our Dhaka team.',
  },
  {
    productId: 21002,
    productName: 'Add-On: 1-Year Speed, SSL & Security Care Bundle',
    price: 3500,
    desc: 'Annual backups, SSL & security updates.',
  },
];

export default function CartPage() {
  const {
    items,
    appliedCoupon,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    setAppliedCoupon,
    clearAppliedCoupon,
    getTotal,
  } = useCartStore();

  const [couponInput, setCouponInput] = useState(appliedCoupon?.code || '');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const subtotal = getTotal();
  const discountAmount = appliedCoupon
    ? Math.min(subtotal, appliedCoupon.discountAmount)
    : 0;
  const estimatedTotal = Math.max(0, subtotal - discountAmount);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    setValidatingCoupon(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.valid) {
        throw new Error(data.error || 'Invalid promo code');
      }
      setAppliedCoupon({
        code: data.code,
        discountType: data.discountType,
        discountValue: data.discountValue,
        discountAmount: data.discountAmount,
      });
      toast.success(`Coupon ${data.code} applied (-৳${data.discountAmount.toLocaleString()})`);
    } catch (err: any) {
      toast.error(err?.message || 'Could not apply coupon');
    } finally {
      setValidatingCoupon(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-slate-50 min-h-[75vh]">
        <Breadcrumb items={[{ label: 'Shop', href: '/products' }, { label: 'Cart' }]} />
        <div className="flex flex-col items-center justify-center px-4 py-16 sm:py-20">
          <div className="bg-white p-8 sm:p-10 rounded-2xl border border-slate-200/80 text-center max-w-md w-full">
            <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-5">
              <ShoppingBag className="h-7 w-7 text-slate-500" />
            </div>
            <h1 className="text-xl font-bold text-slate-950 mb-2">Your Cart is Empty</h1>
            <p className="text-sm text-slate-500 mb-7">
              Browse our software plans, business systems, and hardware to get started.
            </p>
            <Link
              to="/products"
              className="bg-slate-950 hover:bg-blue-600 text-white px-6 h-11 rounded-xl text-sm font-semibold transition-colors inline-flex items-center gap-2"
            >
              Browse Products <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-28 lg:pb-24">
      <Breadcrumb items={[{ label: 'Shop', href: '/products' }, { label: 'Cart' }]} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 md:pt-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div>
            <Link
              to="/products"
              className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-950 transition-colors mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Continue Shopping
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              Shopping Cart
            </h1>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500 tabular-nums">
            <span>
              <strong className="text-slate-900">{totalCount}</strong> item{totalCount === 1 ? '' : 's'}
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={clearCart}
              className="font-semibold text-slate-500 hover:text-red-600 transition-colors"
            >
              Clear cart
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Cart Items & Smart Add-On Upsells */}
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5"
                >
                  <div className="flex items-center gap-3.5 sm:gap-5 flex-1 min-w-0">
                    <div className="w-16 h-16 sm:w-24 sm:h-24 bg-slate-100 rounded-xl shrink-0 border border-slate-200/70 overflow-hidden">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.productName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingBag className="w-6 h-6 sm:w-7 sm:h-7 text-slate-300" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-0.5">
                        {item.isDigital ? 'Digital Delivery' : 'Physical Delivery'}
                      </div>
                      <h2 className="text-sm sm:text-base font-bold text-slate-950 line-clamp-2">
                        {item.productName}
                      </h2>
                      <div className="mt-1 text-xs sm:text-sm font-semibold text-slate-600 tabular-nums">
                        ৳{Number(item.price).toLocaleString()} each
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <div className="inline-flex items-center bg-slate-50 border border-slate-200 rounded-xl p-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        aria-label={`Decrease quantity for ${item.productName}`}
                        className="h-8 w-8 inline-flex items-center justify-center hover:bg-white rounded-lg text-slate-600 transition-colors"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 sm:w-9 text-center text-sm font-bold text-slate-950 tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        aria-label={`Increase quantity for ${item.productName}`}
                        className="h-8 w-8 inline-flex items-center justify-center hover:bg-white rounded-lg text-slate-600 transition-colors"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="font-bold text-slate-950 text-sm sm:text-base tabular-nums min-w-[80px] text-right">
                      ৳{(item.price * item.quantity).toLocaleString()}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.productName}`}
                      className="h-9 w-9 inline-flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Bundle & Add-On Upsells */}
            <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-4 sm:p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600 mb-3">
                <Wrench className="w-3.5 h-3.5" />
                <span>Recommended Add-On Bundles</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CART_UPSELLS.map((upsell) => {
                  const alreadyInCart = items.some((i) => i.productId === upsell.productId);
                  return (
                    <div
                      key={upsell.productId}
                      className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold text-slate-950 line-clamp-1">
                          {upsell.productName.replace('Add-On: ', '')}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                          {upsell.desc}
                        </div>
                        <div className="text-xs font-extrabold text-slate-950 mt-1 tabular-nums">
                          +৳{upsell.price.toLocaleString()}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={alreadyInCart}
                        onClick={() => {
                          addItem({
                            productId: upsell.productId,
                            productName: upsell.productName,
                            price: upsell.price,
                            quantity: 1,
                            isDigital: true,
                          });
                          toast.success('Bundle add-on added');
                        }}
                        className={`h-9 px-3 rounded-lg text-xs font-semibold shrink-0 inline-flex items-center gap-1 transition-colors ${
                          alreadyInCart
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-950 hover:bg-blue-600 text-white'
                        }`}
                      >
                        {alreadyInCart ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Order Summary + Promo Code */}
          <aside className="lg:col-span-4 bg-white p-5 sm:p-7 rounded-xl sm:rounded-2xl border border-slate-200/80 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-slate-950 mb-4">Order Summary</h2>

            {/* Coupon Form */}
            <form onSubmit={handleApplyCoupon} className="mb-5 pb-5 border-b border-slate-100">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Promo Code
              </label>
              {appliedCoupon ? (
                <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-semibold">
                    <Tag className="w-3.5 h-3.5" />
                    <span>{appliedCoupon.code}</span>
                    <span className="tabular-nums">
                      (-৳{discountAmount.toLocaleString()})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      clearAppliedCoupon();
                      setCouponInput('');
                    }}
                    aria-label="Remove coupon"
                    className="p-1 text-emerald-700 hover:text-red-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter code (e.g. WHIZ10)"
                    className="flex-1 h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm uppercase outline-none focus:bg-white focus:border-blue-600"
                  />
                  <button
                    type="submit"
                    disabled={validatingCoupon || !couponInput.trim()}
                    className="h-10 px-4 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
                  >
                    {validatingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
              )}
            </form>

            <div className="space-y-3 text-sm pb-5 border-b border-slate-100">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-950 tabular-nums">
                  ৳{subtotal.toLocaleString()}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo Discount</span>
                  <span className="font-semibold tabular-nums">
                    -৳{discountAmount.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span className="text-slate-500">Calculated at checkout</span>
              </div>
            </div>

            <div className="py-5 flex justify-between items-baseline">
              <span className="text-base font-bold text-slate-950">Estimated Total</span>
              <span className="text-2xl font-extrabold text-slate-950 tabular-nums">
                ৳{estimatedTotal.toLocaleString()}
              </span>
            </div>

            <Link
              to="/checkout"
              className="w-full h-12 bg-slate-950 hover:bg-blue-600 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors group"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <div className="mt-5 flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Encrypted &amp; secure local checkout</span>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Checkout Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5">
        <div className="flex items-center justify-between gap-3 max-w-7xl mx-auto">
          <div className="min-w-0 tabular-nums">
            <div className="text-[11px] text-slate-500">
              {totalCount} item{totalCount === 1 ? '' : 's'}
              {discountAmount > 0 ? ` · Saved ৳${discountAmount.toLocaleString()}` : ''}
            </div>
            <div className="text-base font-extrabold text-slate-950 truncate">
              ৳{estimatedTotal.toLocaleString()}
            </div>
          </div>
          <Link
            to="/checkout"
            className="h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
