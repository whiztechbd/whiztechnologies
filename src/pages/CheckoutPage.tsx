import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useCartStore } from '../store/cart';
import { useAuthStore } from '../store/auth';
import {
  CreditCard,
  Wallet,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  X,
  ShoppingBag,
  ArrowRight,
  Tag,
} from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import toast from 'react-hot-toast';

interface ConfirmedOrderSummary {
  orderNumber: string;
  totalAmount: number;
  discountAmount?: number;
  couponCode?: string | null;
  paymentMethod: string;
  shippingAddress: string;
  items: Array<{ productId: number; productName: string; quantity: number; price: number }>;
}

export default function CheckoutPage() {
  const {
    items,
    appliedCoupon,
    setAppliedCoupon,
    clearAppliedCoupon,
    getTotal,
    clearCart,
  } = useCartStore();
  const { user, token } = useAuthStore();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [settings, setSettings] = useState<any>({});
  const [showQrModal, setShowQrModal] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrderSummary | null>(null);
  const [couponInput, setCouponInput] = useState(appliedCoupon?.code || '');
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [referralCode, setReferralCode] = useState<string>(() => {
    try {
      return localStorage.getItem('whiz_ref_code') || '';
    } catch {
      return '';
    }
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<any>({
    defaultValues: {
      paymentMethod: 'bkash',
      shippingZone: 'dhaka',
      fullName: user?.name || '',
      email: user?.email || '',
    },
  });

  const selectedPayment = watch('paymentMethod');
  const selectedShippingZone = watch('shippingZone');
  const isAllDigital = items.length > 0 && items.every((item) => item.isDigital);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.text().then((t) => (t ? JSON.parse(t) : {})))
      .then((data) => {
        setSettings(data);
        if (data.paymentBkash === 'false') {
          if (data.paymentNagad === 'true') setValue('paymentMethod', 'nagad');
          else if (data.paymentSslcommerz === 'true') setValue('paymentMethod', 'sslcommerz');
          else if (data.paymentCod === 'true' && !isAllDigital) setValue('paymentMethod', 'cod');
          else if (data.paymentBanglaQr === 'true') setValue('paymentMethod', 'bangla_qr');
        }
      })
      .catch(console.error);
  }, [setValue, isAllDigital]);

  useEffect(() => {
    if (isAllDigital && selectedPayment === 'cod') {
      if (!settings || settings.paymentBkash !== 'false') setValue('paymentMethod', 'bkash');
      else if (settings?.paymentNagad === 'true') setValue('paymentMethod', 'nagad');
      else if (settings?.paymentSslcommerz === 'true') setValue('paymentMethod', 'sslcommerz');
      else if (settings?.paymentBanglaQr === 'true') setValue('paymentMethod', 'bangla_qr');
    }
  }, [isAllDigital, selectedPayment, settings, setValue]);

  const subtotal = getTotal();
  const discountAmount = appliedCoupon ? Math.min(subtotal, appliedCoupon.discountAmount) : 0;
  const shippingCostDhaka = parseInt(settings?.shippingDhaka || '60', 10);
  const shippingCostOutside = parseInt(settings?.shippingOutside || '120', 10);
  const shippingCost = isAllDigital
    ? 0
    : selectedShippingZone === 'dhaka'
      ? shippingCostDhaka
      : shippingCostOutside;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingCost);

  useEffect(() => {
    if (items.length === 0 && !confirmedOrder) {
      navigate('/cart');
    }
  }, [items.length, confirmedOrder, navigate]);

  const handleApplyCoupon = async () => {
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

  if (confirmedOrder) {
    return (
      <div className="bg-slate-50 min-h-screen pb-24">
        <Breadcrumb items={[{ label: 'Shop', href: '/products' }, { label: 'Order Confirmed' }]} />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-10">
            <div className="flex items-center gap-3 text-emerald-700 mb-4">
              <CheckCircle2 className="w-7 h-7 shrink-0" />
              <span className="text-sm font-semibold">Order Confirmed</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              Order #{confirmedOrder.orderNumber} Confirmed
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Thank you for your order. Our team is preparing your items and will notify you shortly.
            </p>

            <div className="mt-7 border-t border-b border-slate-100 py-5 space-y-3 text-sm">
              {confirmedOrder.items.map((item) => (
                <div key={item.productId} className="flex justify-between gap-4">
                  <span className="text-slate-700">
                    {item.productName}{' '}
                    <span className="text-slate-400 tabular-nums">× {item.quantity}</span>
                  </span>
                  <span className="font-semibold text-slate-950 tabular-nums shrink-0">
                    ৳{(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="py-5 space-y-2 text-sm border-b border-slate-100">
              <div className="flex justify-between text-slate-600">
                <span>Payment Method</span>
                <span className="font-semibold text-slate-900 uppercase">
                  {confirmedOrder.paymentMethod.replace('_', ' ')}
                </span>
              </div>
              {confirmedOrder.discountAmount && confirmedOrder.discountAmount > 0 ? (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo ({confirmedOrder.couponCode})</span>
                  <span className="font-semibold tabular-nums">
                    -৳{Number(confirmedOrder.discountAmount).toLocaleString()}
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between gap-4 text-slate-600">
                <span>Delivery</span>
                <span className="text-right text-slate-900">{confirmedOrder.shippingAddress}</span>
              </div>
              <div className="pt-2 flex justify-between items-baseline">
                <span className="font-bold text-slate-950">Total Amount</span>
                <span className="text-2xl font-extrabold text-slate-950 tabular-nums">
                  ৳{confirmedOrder.totalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <Link
                to={`/track-order?order=${encodeURIComponent(confirmedOrder.orderNumber)}`}
                className="flex-1 h-11 bg-slate-950 hover:bg-blue-600 text-white rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                Track Order Status <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/account"
                className="flex-1 h-11 border border-slate-300 hover:border-slate-950 text-slate-900 rounded-xl text-sm font-semibold inline-flex items-center justify-center transition-colors"
              >
                View My Orders
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return null;
  }

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      const shippingAddress = isAllDigital
        ? 'Digital Delivery'
        : `${data.address}, ${data.city}${data.postalCode ? `, ${data.postalCode}` : ''} (${data.shippingZone === 'dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'})`;

      const orderData = {
        items,
        shippingAddress,
        shippingZone: isAllDigital ? 'digital' : data.shippingZone,
        paymentMethod: data.paymentMethod,
        transactionId: data.transactionId,
        couponCode: appliedCoupon?.code || null,
        referralCode: referralCode.trim() || null,
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(orderData),
      });

      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(result.error || 'Checkout failed');
      }

      const snapshotItems = [...items];
      const finalAmount = Number(result.order?.totalAmount ?? grandTotal);
      try {
        const existingRaw = localStorage.getItem('whiz_recent_orders');
        const existing = existingRaw ? JSON.parse(existingRaw) : [];
        const updated = [
          {
            orderNumber: result.order.orderNumber,
            totalAmount: finalAmount,
            createdAt: new Date().toISOString(),
          },
          ...(Array.isArray(existing)
            ? existing.filter((o: any) => o.orderNumber !== result.order.orderNumber)
            : []),
        ].slice(0, 5);
        localStorage.setItem('whiz_recent_orders', JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
      clearCart();
      toast.success(`Order #${result.order.orderNumber} placed`);
      setConfirmedOrder({
        orderNumber: result.order.orderNumber,
        totalAmount: finalAmount,
        discountAmount: result.order?.discountAmount || discountAmount,
        couponCode: result.order?.couponCode || appliedCoupon?.code || null,
        paymentMethod: data.paymentMethod,
        shippingAddress,
        items: snapshotItems,
      });
    } catch (err: any) {
      toast.error(err?.message || 'Failed to place order. Please check your details and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <Breadcrumb
        items={[
          { label: 'Shop', href: '/products' },
          { label: 'Cart', href: '/cart' },
          { label: 'Checkout' },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 md:pt-10">
        <div className="mb-6 sm:mb-8">
          <Link
            to="/cart"
            className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-950 transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Back to Cart
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Checkout
          </h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-8 space-y-5 sm:space-y-6">
            {/* 01. Billing Information */}
            <section className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-4 sm:p-8">
              <h2 className="text-base sm:text-lg font-bold text-slate-950 mb-5 sm:mb-6">
                01. Customer &amp; Delivery Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    {...register('fullName', { required: 'Full name is required' })}
                    className="block w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors outline-none"
                    placeholder="Tariqul Islam"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-600">{String(errors.fullName.message)}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    {...register('email', { required: 'Email address is required' })}
                    className="block w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors outline-none"
                    placeholder="you@company.com"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">{String(errors.email.message)}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    {...register('phone', { required: 'Phone number is required' })}
                    className="block w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors outline-none tabular-nums"
                    placeholder="+880 1XXX XXXXXX"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-600">{String(errors.phone.message)}</p>
                  )}
                </div>

                {!isAllDigital && (
                  <>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Street Address *
                      </label>
                      <input
                        {...register('address', { required: 'Street address is required' })}
                        className="block w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors outline-none"
                        placeholder="House, Road, Area"
                      />
                      {errors.address && (
                        <p className="mt-1 text-xs text-red-600">{String(errors.address.message)}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        City *
                      </label>
                      <input
                        {...register('city', { required: 'City is required' })}
                        className="block w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors outline-none"
                        placeholder="Dhaka"
                      />
                      {errors.city && (
                        <p className="mt-1 text-xs text-red-600">{String(errors.city.message)}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Postal Code
                      </label>
                      <input
                        {...register('postalCode')}
                        className="block w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors outline-none tabular-nums"
                        placeholder="1212"
                      />
                    </div>
                  </>
                )}
              </div>
            </section>

            {/* 02. Shipping Method */}
            {!isAllDigital && (
              <section className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-4 sm:p-8">
                <h2 className="text-base sm:text-lg font-bold text-slate-950 mb-4 sm:mb-5">
                  02. Shipping Zone
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                  <label
                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
                      selectedShippingZone === 'dhaka'
                        ? 'border-slate-950 bg-slate-50 ring-1 ring-slate-950'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        value="dhaka"
                        {...register('shippingZone')}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-600"
                      />
                      <div>
                        <div className="text-sm font-semibold text-slate-950">Inside Dhaka</div>
                        <div className="text-xs text-slate-500">1–2 business days</div>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-slate-950 tabular-nums">
                      ৳{shippingCostDhaka}
                    </span>
                  </label>

                  <label
                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
                      selectedShippingZone === 'outside'
                        ? 'border-slate-950 bg-slate-50 ring-1 ring-slate-950'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        value="outside"
                        {...register('shippingZone')}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-600"
                      />
                      <div>
                        <div className="text-sm font-semibold text-slate-950">Outside Dhaka</div>
                        <div className="text-xs text-slate-500">3–5 business days</div>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-slate-950 tabular-nums">
                      ৳{shippingCostOutside}
                    </span>
                  </label>
                </div>
              </section>
            )}

            {/* 03. Payment Method */}
            <section className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-4 sm:p-8">
              <h2 className="text-base sm:text-lg font-bold text-slate-950 mb-4 sm:mb-5">
                {isAllDigital ? '02.' : '03.'} Payment Method
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {(!settings || settings.paymentBkash !== 'false') && (
                  <label
                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
                      selectedPayment === 'bkash'
                        ? 'border-slate-950 bg-slate-50 ring-1 ring-slate-950'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        value="bkash"
                        {...register('paymentMethod')}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-600"
                      />
                      <div>
                        <div className="text-sm font-semibold text-slate-950">bKash</div>
                        <div className="text-xs text-slate-500">Mobile banking</div>
                      </div>
                    </div>
                    <Wallet className="text-pink-600 w-5 h-5 shrink-0" />
                  </label>
                )}

                {(!settings || settings.paymentNagad !== 'false') && (
                  <label
                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
                      selectedPayment === 'nagad'
                        ? 'border-slate-950 bg-slate-50 ring-1 ring-slate-950'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        value="nagad"
                        {...register('paymentMethod')}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-600"
                      />
                      <div>
                        <div className="text-sm font-semibold text-slate-950">Nagad</div>
                        <div className="text-xs text-slate-500">Mobile banking</div>
                      </div>
                    </div>
                    <Wallet className="text-orange-600 w-5 h-5 shrink-0" />
                  </label>
                )}

                {(!settings || settings.paymentSslcommerz !== 'false') && (
                  <label
                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
                      selectedPayment === 'sslcommerz'
                        ? 'border-slate-950 bg-slate-50 ring-1 ring-slate-950'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        value="sslcommerz"
                        {...register('paymentMethod')}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-600"
                      />
                      <div>
                        <div className="text-sm font-semibold text-slate-950">Card / SSLCommerz</div>
                        <div className="text-xs text-slate-500">Visa, MasterCard, NetBanking</div>
                      </div>
                    </div>
                    <CreditCard className="text-blue-600 w-5 h-5 shrink-0" />
                  </label>
                )}

                {(!settings || settings.paymentCod !== 'false') && !isAllDigital && (
                  <label
                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
                      selectedPayment === 'cod'
                        ? 'border-slate-950 bg-slate-50 ring-1 ring-slate-950'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        value="cod"
                        {...register('paymentMethod')}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-600"
                      />
                      <div>
                        <div className="text-sm font-semibold text-slate-950">Cash on Delivery</div>
                        <div className="text-xs text-slate-500">Pay cash upon arrival</div>
                      </div>
                    </div>
                    <Wallet className="text-emerald-600 w-5 h-5 shrink-0" />
                  </label>
                )}

                {(!settings || settings.paymentBanglaQr === 'true') && (
                  <label
                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
                      selectedPayment === 'bangla_qr'
                        ? 'border-slate-950 bg-slate-50 ring-1 ring-slate-950'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        value="bangla_qr"
                        {...register('paymentMethod')}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-600"
                      />
                      <div>
                        <div className="text-sm font-semibold text-slate-950">Bangla QR</div>
                        <div className="text-xs text-slate-500">Scan and pay</div>
                      </div>
                    </div>
                    <Wallet className="text-slate-700 w-5 h-5 shrink-0" />
                  </label>
                )}
              </div>

              {selectedPayment === 'bangla_qr' && settings?.paymentBanglaQrImage && (
                <div className="mt-6 p-6 border border-slate-200 bg-slate-50 rounded-xl text-center">
                  <p className="text-sm text-slate-700 mb-4">
                    {settings.paymentBanglaQrInstructions ||
                      'Please scan the QR code to complete your payment.'}
                  </p>
                  <img
                    src={settings.paymentBanglaQrImage}
                    alt="Bangla QR Code"
                    referrerPolicy="no-referrer"
                    className="mx-auto max-w-[200px] rounded-lg border border-slate-200 mb-5 cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() => setShowQrModal(true)}
                  />
                  <div className="text-left max-w-md mx-auto">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Transaction ID *
                    </label>
                    <input
                      type="text"
                      {...register('transactionId', {
                        required: selectedPayment === 'bangla_qr' ? 'Transaction ID is required' : false,
                      })}
                      placeholder="Enter your mobile banking Transaction ID"
                      className="w-full h-11 px-3.5 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none"
                    />
                    {errors.transactionId && (
                      <p className="mt-1 text-xs text-red-600">
                        {String(errors.transactionId.message)}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Sticky Order Summary + Promo + Referral */}
          <aside className="lg:col-span-4 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-5 sm:p-7 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-slate-950 mb-5">Order Summary</h2>

            <div className="space-y-4 max-h-[32vh] overflow-y-auto pr-1 pb-5 border-b border-slate-100">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center gap-3.5">
                  <div className="h-14 w-14 bg-slate-100 rounded-xl border border-slate-200/70 overflow-hidden shrink-0">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.productName}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-400">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {item.productName}
                    </div>
                    <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                      Qty: {item.quantity}
                    </div>
                  </div>
                  <div className="text-sm font-bold text-slate-950 tabular-nums shrink-0">
                    ৳{(item.price * item.quantity).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>

            {/* Promo & Referral Inputs */}
            <div className="py-4 space-y-3 border-b border-slate-100">
              {appliedCoupon ? (
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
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
                    className="p-1 text-emerald-700 hover:text-red-600"
                    aria-label="Remove coupon"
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
                    placeholder="Promo code (e.g. WHIZ10)"
                    className="flex-1 h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase outline-none focus:bg-white focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={validatingCoupon || !couponInput.trim()}
                    className="h-10 px-3.5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold disabled:opacity-50"
                  >
                    {validatingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
              )}

              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                placeholder="Partner referral code (optional)"
                className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase outline-none focus:bg-white focus:border-blue-600"
              />
            </div>

            <div className="py-4 space-y-2.5 text-sm border-b border-slate-100">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-950 tabular-nums">
                  ৳{subtotal.toLocaleString()}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="font-semibold tabular-nums">
                    -৳{discountAmount.toLocaleString()}
                  </span>
                </div>
              )}
              {!isAllDigital && (
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="font-semibold text-slate-950 tabular-nums">
                    ৳{shippingCost.toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            <div className="py-5 flex justify-between items-baseline">
              <span className="text-base font-bold text-slate-950">Total</span>
              <span className="text-2xl font-extrabold text-slate-950 tabular-nums">
                ৳{grandTotal.toLocaleString()}
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 bg-slate-950 hover:bg-blue-600 text-white px-6 rounded-xl font-semibold text-sm disabled:opacity-60 transition-colors flex justify-center items-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              <span>
                {isSubmitting
                  ? 'Processing Order...'
                  : selectedPayment === 'cod'
                    ? 'Place Order (COD)'
                    : `Confirm & Pay ৳${grandTotal.toLocaleString()}`}
              </span>
            </button>

            <p className="mt-4 text-center text-xs text-slate-500">
              Payments are encrypted and processed securely.
            </p>
          </aside>
        </form>
      </div>

      {/* QR Zoom Modal */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="relative max-w-lg w-full bg-white rounded-2xl p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              aria-label="Close QR preview"
              className="absolute top-4 right-4 w-9 h-9 bg-slate-100 text-slate-700 rounded-lg flex items-center justify-center hover:bg-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="rounded-xl overflow-hidden bg-white pt-4">
              <img
                src={settings.paymentBanglaQrImage}
                alt="Bangla QR Code Zoomed"
                referrerPolicy="no-referrer"
                className="w-full h-auto max-h-[70vh] object-contain rounded-lg"
              />
            </div>
            <div className="text-center pt-4 text-sm text-slate-700 font-semibold tabular-nums">
              Scan to pay ৳{grandTotal.toLocaleString()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
