import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cart';
import { Trash2, Minus, Plus, ArrowRight, ShoppingBag, ArrowLeft, ShieldCheck } from 'lucide-react';

export default function CartPage() {
  const { items, updateQuantity, removeItem, getTotal } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 bg-slate-50">
        <div className="bg-white p-12 rounded-3xl shadow-sm border border-slate-100 text-center max-w-md w-full">
          <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="h-12 w-12 text-blue-500" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mb-3">Your Cart is Empty</h2>
          <p className="text-slate-500 mb-8">Looks like you haven't added anything to your cart yet.</p>
          <Link to="/products" className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md hover:shadow-lg inline-flex items-center gap-2">
            Start Shopping <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 py-6 mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center text-sm font-medium text-slate-500">
            <Link to="/products" className="hover:text-blue-600 transition-colors flex items-center">
              <ArrowLeft className="w-4 h-4 mr-1" /> Continue Shopping
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Shopping Cart</h1>
            <p className="text-slate-500 mt-2">You have {items.length} item{items.length > 1 ? 's' : ''} in your cart.</p>
          </div>
        </div>
        
        <div className="flex flex-col lg:flex-row gap-8 xl:gap-12">
          {/* Cart Items */}
          <div className="flex-1 space-y-4">
            {items.map((item) => (
              <div key={item.productId} className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row items-center gap-6 transition-all hover:shadow-md group">
                <div className="w-24 h-24 sm:w-28 sm:h-28 bg-slate-100 rounded-xl flex-shrink-0 border border-slate-100 overflow-hidden relative">
                  {item.image ? (
                    <img src={item.image} alt={item.productName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag className="w-8 h-8 text-slate-300" />
                    </div>
                  )}
                </div>
                
                <div className="flex-grow text-center sm:text-left">
                  <h3 className="text-lg font-bold text-slate-900 hover:text-blue-600 transition-colors cursor-pointer line-clamp-1">{item.productName}</h3>
                  <div className="text-blue-600 font-extrabold mt-1 text-xl">৳{item.price.toLocaleString()}</div>
                </div>
                
                <div className="flex items-center gap-4 sm:gap-6 mt-4 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-1">
                    <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="p-2 hover:bg-white rounded-md text-slate-600 transition-colors shadow-sm">
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center font-bold text-slate-900">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="p-2 hover:bg-white rounded-md text-slate-600 transition-colors shadow-sm">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="sm:hidden font-bold text-slate-900">
                    ৳{(item.price * item.quantity).toLocaleString()}
                  </div>
                  <button onClick={() => removeItem(item.productId)} className="p-2.5 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors border border-transparent hover:border-red-100">
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
                
                <div className="hidden sm:block font-bold text-slate-900 w-24 text-right text-lg">
                  ৳{(item.price * item.quantity).toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-[400px] xl:w-[450px] flex-shrink-0">
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100 sticky top-28">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Order Summary</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-900">৳{getTotal().toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Tax (0%)</span>
                  <span className="font-medium text-slate-900">৳0</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="font-medium text-green-600">Free</span>
                </div>
                
                <div className="pt-6 mt-6 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-lg font-bold text-slate-900">Total</span>
                  <span className="text-3xl font-extrabold text-blue-600">৳{getTotal().toLocaleString()}</span>
                </div>
              </div>
              
              <Link to="/checkout" className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-blue-700 transition-all hover:shadow-lg hover:shadow-blue-200 group mt-8">
                Proceed to Checkout <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              
              <div className="mt-6 flex flex-col items-center justify-center gap-2">
                <div className="flex items-center text-xs font-medium text-slate-500">
                  <ShieldCheck className="w-4 h-4 mr-1 text-green-500" /> Secure Checkout
                </div>
                <p className="text-xs text-slate-400 text-center">Taxes and shipping calculated at checkout</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
