import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cart';
import { Trash2, Minus, Plus, ArrowRight, ShoppingBag, ArrowLeft, ShieldCheck } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, getTotal } = useCartStore();
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="bg-slate-50 min-h-[75vh]">
        <Breadcrumb items={[{ label: 'Shop', href: '/products' }, { label: 'Cart' }]} />
        <div className="flex flex-col items-center justify-center px-4 py-20">
          <div className="bg-white p-10 rounded-2xl border border-slate-200/80 text-center max-w-md w-full">
            <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-5">
              <ShoppingBag className="h-7 w-7 text-slate-500" />
            </div>
            <h1 className="text-xl font-bold text-slate-950 mb-2">Your Cart is Empty</h1>
            <p className="text-sm text-slate-500 mb-7">
              Browse our software plans, business systems, and hardware to get started.
            </p>
            <Link
              to="/products"
              className="bg-slate-950 hover:bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-colors inline-flex items-center gap-2"
            >
              Browse Products <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <Breadcrumb items={[{ label: 'Shop', href: '/products' }, { label: 'Cart' }]} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
            {items.map((item) => (
              <div
                key={item.productId}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5"
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-100 rounded-xl shrink-0 border border-slate-200/70 overflow-hidden">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.productName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag className="w-7 h-7 text-slate-300" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    {item.isDigital ? 'Digital Delivery' : 'Physical Delivery'}
                  </div>
                  <h2 className="text-base font-bold text-slate-950 line-clamp-1">
                    {item.productName}
                  </h2>
                  <div className="mt-1 text-sm font-semibold text-slate-600 tabular-nums">
                    ৳{Number(item.price).toLocaleString()} each
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5">
                  <div className="inline-flex items-center bg-slate-50 border border-slate-200 rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      aria-label={`Decrease quantity for ${item.productName}`}
                      className="h-8 w-8 inline-flex items-center justify-center hover:bg-white rounded-lg text-slate-600 transition-colors"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-bold text-slate-950 tabular-nums">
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

                  <div className="font-bold text-slate-950 text-base tabular-nums min-w-[90px] text-right">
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

          {/* Order Summary */}
          <aside className="lg:col-span-4 bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-slate-950 mb-5">Order Summary</h2>

            <div className="space-y-3 text-sm pb-5 border-b border-slate-100">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-950 tabular-nums">
                  ৳{getTotal().toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax</span>
                <span className="font-semibold text-slate-950 tabular-nums">৳0</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span className="text-slate-500">Calculated at checkout</span>
              </div>
            </div>

            <div className="py-5 flex justify-between items-baseline">
              <span className="text-base font-bold text-slate-950">Estimated Total</span>
              <span className="text-2xl font-extrabold text-slate-950 tabular-nums">
                ৳{getTotal().toLocaleString()}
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
    </div>
  );
}
