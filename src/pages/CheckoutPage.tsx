import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useCartStore } from '../store/cart';
import { useAuthStore } from '../store/auth';
import { CreditCard, Wallet, Building, ArrowLeft, ShieldCheck, ChevronRight, Truck, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const { items, getTotal, clearCart } = useCartStore();
  const { token } = useAuthStore();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [settings, setSettings] = useState<any>({});
  const [showQrModal, setShowQrModal] = useState(false);
  
  const { register, handleSubmit, watch, setValue } = useForm<any>({
    defaultValues: { paymentMethod: 'bkash', shippingZone: 'dhaka' }
  });

  const selectedPayment = watch('paymentMethod');
  const selectedShippingZone = watch('shippingZone');

  const isAllDigital = items.length > 0 && items.every(item => item.isDigital);

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.text().then(t => t ? JSON.parse(t) : {}))
      .then(data => {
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

  const shippingCostDhaka = parseInt(settings?.shippingDhaka || '60', 10);
  const shippingCostOutside = parseInt(settings?.shippingOutside || '120', 10);

  const shippingCost = isAllDigital ? 0 : (selectedShippingZone === 'dhaka' ? shippingCostDhaka : shippingCostOutside);
  const grandTotal = getTotal() + shippingCost;

  useEffect(() => {
    if (items.length === 0) {
      navigate('/cart');
    }
  }, [items.length, navigate]);

  if (items.length === 0) {
    return null;
  }

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      const orderData = {
        items,
        totalAmount: grandTotal,
        shippingAddress: isAllDigital ? 'Digital Delivery' : `${data.address}, ${data.city}, ${data.postalCode} (${data.shippingZone === 'dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'})`,
        paymentMethod: data.paymentMethod,
        transactionId: data.transactionId,
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(orderData)
      });

      if (!res.ok) throw new Error('Checkout failed');

      const result = await res.text().then(t => t ? JSON.parse(t) : {});
      clearCart();
      toast.success(`Order placed successfully! Order # ${result.order.orderNumber}`);
      navigate('/');
    } catch (error) {
      toast.error('Failed to place order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 py-6 mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center text-sm font-medium text-slate-500">
            <Link to="/cart" className="hover:text-blue-600 transition-colors flex items-center">
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to Cart
            </Link>
            <ChevronRight className="w-4 h-4 mx-2 text-slate-300" />
            <span className="text-slate-900">Checkout</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-8">Secure Checkout</h1>
        
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col lg:flex-row gap-8 xl:gap-12">
          
          {/* Left Column - Billing & Payment */}
          <div className="flex-1 space-y-8">
            {/* Billing Information */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                <span className="bg-blue-100 text-blue-600 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">1</span>
                Billing Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input {...register('fullName', { required: true })} className="block w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none" placeholder="John Doe" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                  <input type="email" {...register('email', { required: true })} className="block w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none" placeholder="john@example.com" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                  <input type="tel" {...register('phone', { required: true })} className="block w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none" placeholder="+880 1XXX XXXXXX" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Street Address</label>
                  <input {...register('address', { required: true })} className="block w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none" placeholder="123 Main St, Apt 4B" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
                  <input {...register('city', { required: true })} className="block w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none" placeholder="Dhaka" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Postal Code</label>
                  <input {...register('postalCode')} className="block w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none" placeholder="1200" />
                </div>
              </div>
            </div>

            {/* Shipping Method */}
            {!isAllDigital && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
                <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                  <span className="bg-blue-100 text-blue-600 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">2</span>
                  Shipping Method
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className={`relative flex items-center justify-between p-5 border-2 rounded-xl cursor-pointer transition-all ${selectedShippingZone === 'dhaka' ? 'border-blue-500 bg-blue-50/30' : 'border-slate-200 hover:border-slate-300'}`}>
                    <div className="flex items-center">
                      <input type="radio" value="dhaka" {...register('shippingZone')} className="h-5 w-5 text-blue-600 focus:ring-blue-500" />
                      <span className="ml-3 font-semibold text-slate-900 flex flex-col">
                        Inside Dhaka
                        <span className="text-xs text-slate-500 font-normal">Delivery in 1-2 days</span>
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-blue-600">৳{shippingCostDhaka}</span>
                    </div>
                  </label>

                  <label className={`relative flex items-center justify-between p-5 border-2 rounded-xl cursor-pointer transition-all ${selectedShippingZone === 'outside' ? 'border-blue-500 bg-blue-50/30' : 'border-slate-200 hover:border-slate-300'}`}>
                    <div className="flex items-center">
                      <input type="radio" value="outside" {...register('shippingZone')} className="h-5 w-5 text-blue-600 focus:ring-blue-500" />
                      <span className="ml-3 font-semibold text-slate-900 flex flex-col">
                        Outside Dhaka
                        <span className="text-xs text-slate-500 font-normal">Delivery in 3-5 days</span>
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-blue-600">৳{shippingCostOutside}</span>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Payment Method */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                <span className="bg-blue-100 text-blue-600 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">
                  {isAllDigital ? '2' : '3'}
                </span>
                Payment Method
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(!settings || settings.paymentBkash !== 'false') && (
                  <label className={`relative flex items-center justify-between p-5 border-2 rounded-xl cursor-pointer transition-all ${selectedPayment === 'bkash' ? 'border-pink-500 bg-pink-50/30' : 'border-slate-200 hover:border-slate-300'}`}>
                    <div className="flex items-center">
                      <input type="radio" value="bkash" {...register('paymentMethod')} className="h-5 w-5 text-pink-600 focus:ring-pink-500" />
                      <span className="ml-3 font-semibold text-slate-900 flex flex-col">
                        bKash
                        <span className="text-xs text-slate-500 font-normal">Mobile Banking</span>
                      </span>
                    </div>
                    <Wallet className="text-pink-500 w-6 h-6" />
                  </label>
                )}
                {(!settings || settings.paymentNagad !== 'false') && (
                  <label className={`relative flex items-center justify-between p-5 border-2 rounded-xl cursor-pointer transition-all ${selectedPayment === 'nagad' ? 'border-orange-500 bg-orange-50/30' : 'border-slate-200 hover:border-slate-300'}`}>
                    <div className="flex items-center">
                      <input type="radio" value="nagad" {...register('paymentMethod')} className="h-5 w-5 text-orange-600 focus:ring-orange-500" />
                      <span className="ml-3 font-semibold text-slate-900 flex flex-col">
                        Nagad
                        <span className="text-xs text-slate-500 font-normal">Mobile Banking</span>
                      </span>
                    </div>
                    <Wallet className="text-orange-500 w-6 h-6" />
                  </label>
                )}
                {(!settings || settings.paymentSslcommerz !== 'false') && (
                  <label className={`relative flex items-center justify-between p-5 border-2 rounded-xl cursor-pointer transition-all ${selectedPayment === 'sslcommerz' ? 'border-blue-500 bg-blue-50/30' : 'border-slate-200 hover:border-slate-300'}`}>
                    <div className="flex items-center">
                      <input type="radio" value="sslcommerz" {...register('paymentMethod')} className="h-5 w-5 text-blue-600 focus:ring-blue-500" />
                      <span className="ml-3 font-semibold text-slate-900 flex flex-col">
                        Credit/Debit Card (SSLCommerz)
                        <span className="text-xs text-slate-500 font-normal">Visa, MasterCard, Amex, Internet Banking</span>
                      </span>
                    </div>
                    <CreditCard className="text-blue-500 w-6 h-6" />
                  </label>
                )}
                {(!settings || settings.paymentCod !== 'false') && !isAllDigital && (
                  <label className={`relative flex items-center justify-between p-5 border-2 rounded-xl cursor-pointer transition-all ${selectedPayment === 'cod' ? 'border-green-500 bg-green-50/30' : 'border-slate-200 hover:border-slate-300'}`}>
                    <div className="flex items-center">
                      <input type="radio" value="cod" {...register('paymentMethod')} className="h-5 w-5 text-green-600 focus:ring-green-500" />
                      <span className="ml-3 font-semibold text-slate-900 flex flex-col">
                        Cash on Delivery (COD)
                        <span className="text-xs text-slate-500 font-normal">Pay with cash upon delivery</span>
                      </span>
                    </div>
                    <Wallet className="text-green-500 w-6 h-6" />
                  </label>
                )}
                {(!settings || settings.paymentBanglaQr === 'true') && (
                  <label className={`relative flex items-center justify-between p-5 border-2 rounded-xl cursor-pointer transition-all ${selectedPayment === 'bangla_qr' ? 'border-purple-500 bg-purple-50/30' : 'border-slate-200 hover:border-slate-300'}`}>
                    <div className="flex items-center">
                      <input type="radio" value="bangla_qr" {...register('paymentMethod')} className="h-5 w-5 text-purple-600 focus:ring-purple-500" />
                      <span className="ml-3 font-semibold text-slate-900 flex flex-col">
                        Bangla QR
                        <span className="text-xs text-slate-500 font-normal">Scan and Pay</span>
                      </span>
                    </div>
                    <Wallet className="text-purple-500 w-6 h-6" />
                  </label>
                )}
              </div>
              
              {selectedPayment === 'bangla_qr' && settings?.paymentBanglaQrImage && (
                <div className="mt-6 p-6 border border-purple-200 bg-purple-50 rounded-xl text-center">
                  <p className="text-sm text-slate-700 mb-4">{settings.paymentBanglaQrInstructions || 'Please scan the QR code to make your payment.'}</p>
                  <img 
                    src={settings.paymentBanglaQrImage} 
                    alt="Bangla QR Code" 
                    className="mx-auto max-w-[200px] rounded-lg shadow-sm mb-6 cursor-pointer hover:opacity-90 transition-opacity"
                    title="Click to enlarge"
                    onClick={() => setShowQrModal(true)}
                  />
                  <div className="text-left max-w-md mx-auto">
                    <label className="block text-sm font-medium text-slate-700 mb-2">Transaction ID *</label>
                    <input type="text" {...register('transactionId', { required: selectedPayment === 'bangla_qr' })} placeholder="Enter Transaction ID from your Mobile Banking App" className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500" />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:w-[400px] xl:w-[450px]">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8 sticky top-28">
              <h2 className="text-xl font-bold text-slate-900 mb-6">Order Summary</h2>
              
              <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2 mb-6">
                {items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-4">
                    <div className="h-16 w-16 bg-slate-100 rounded-lg overflow-hidden shrink-0">
                      {item.image ? (
                        <img src={item.image} alt={item.productName} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-slate-400 font-bold text-xl">
                          {item.productName.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-slate-900 truncate">{item.productName}</h4>
                      <p className="text-xs text-slate-500 mt-1">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-sm font-bold text-slate-900 shrink-0">
                      ৳{(item.price * item.quantity).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-6 space-y-4">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-900">৳{getTotal().toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Tax & Fees</span>
                  <span className="font-medium text-slate-900">৳0</span>
                </div>
                {!isAllDigital && (
                  <div className="flex justify-between text-slate-600">
                    <span>Shipping</span>
                    <span className="font-medium text-slate-900">৳{shippingCost.toLocaleString()}</span>
                  </div>
                )}
                
                <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-lg font-bold text-slate-900">Total</span>
                  <span className="text-2xl font-extrabold text-blue-600">৳{grandTotal.toLocaleString()}</span>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full mt-8 bg-blue-600 text-white px-6 py-4 rounded-xl font-bold text-lg hover:bg-blue-700 disabled:opacity-70 transition-all flex justify-center items-center gap-2 shadow-sm"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <ShieldCheck className="w-5 h-5" />
                )}
                {isSubmitting ? 'Processing...' : (selectedPayment === 'cod' ? 'Place Order (COD)' : `Pay ৳${grandTotal.toLocaleString()}`)}
              </button>
              
              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500 text-center">
                <ShieldCheck className="w-4 h-4" />
                Payments are secure and encrypted.
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* QR Zoom Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm" onClick={() => setShowQrModal(false)}>
          <div className="relative max-w-2xl w-full bg-white rounded-2xl p-2 shadow-2xl animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
            <button 
              onClick={() => setShowQrModal(false)}
              className="absolute -top-4 -right-4 w-10 h-10 bg-white text-slate-900 rounded-full flex items-center justify-center shadow-lg hover:bg-slate-100 transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="rounded-xl overflow-hidden bg-white p-4">
              <img 
                src={settings.paymentBanglaQrImage} 
                alt="Bangla QR Code Zoomed" 
                className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
              />
            </div>
            <div className="text-center pb-4 text-slate-600 font-medium">
              Scan this QR Code to pay ৳{grandTotal.toLocaleString()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
