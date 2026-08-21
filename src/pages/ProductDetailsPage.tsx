import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Check, Shield, Truck, Phone, Star, Share2, Heart, MessageCircle, Zap } from 'lucide-react';
import { useCartStore } from '../store/cart';
import Breadcrumb from '../components/Breadcrumb';
import toast from 'react-hot-toast';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [settings, setSettings] = useState<any>({});
  
  const addItem = useCartStore(state => state.addItem);

  useEffect(() => {
    // Fetch product details
    fetch(`/api/shop/products/${slug}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Product not found');
        return res.json();
      })
      .then(data => setProduct(data))
      .catch(err => setError(err.message))
      .finally(() => setIsLoading(false));

    // Fetch settings for WhatsApp number
    fetch('/api/settings')
      .then(res => res.text().then(t => t ? JSON.parse(t) : {}))
      .then(data => setSettings(data))
      .catch(console.error);
  }, [slug]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem({
      productId: product.id,
      productName: product.name,
      price: product.salePrice || product.price,
      quantity: 1,
      image: product.featuredImage,
      isDigital: !!product.isDigital
    });
    // Use a custom toast or alert
    toast.success('Product added to cart successfully!');
  };

  const handleBuyNow = () => {
    if (!product) return;
    addItem({
      productId: product.id,
      productName: product.name,
      price: product.salePrice || product.price,
      quantity: 1,
      image: product.featuredImage,
      isDigital: !!product.isDigital
    });
    navigate('/checkout');
  };

  const handleWhatsAppOrder = () => {
    if (!product) return;
    const phone = settings.contactPhone?.replace(/[^0-9]/g, '') || '8801XXXXXXXXX'; // Fallback
    const message = `Hello, I want to order this product:\n\n*Name:* ${product.name}\n*SKU:* ${product.sku || 'N/A'}\n*Price:* ৳${product.salePrice || product.price}\n\nPlease let me know the details.`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  if (isLoading) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="bg-slate-50 min-h-screen flex flex-col items-center justify-center p-4">
        <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
          <ShoppingCart className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Product Not Found</h2>
        <p className="text-slate-500 mb-8 text-center max-w-md">{error || "We couldn't find the product you're looking for. It might have been removed or the link is incorrect."}</p>
        <Link to="/products" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors">
          Continue Shopping
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.status === 'out_of_stock';

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      <Breadcrumb 
        items={[
          { label: 'Shop', href: '/products' },
          { label: product.name }
        ]} 
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            
            {/* Left: Image Gallery (Single Image for now, styled as gallery) */}
            <div className="p-6 md:p-10 border-b lg:border-b-0 lg:border-r border-slate-100 flex flex-col">
              <div className="relative aspect-square rounded-2xl bg-slate-50 flex items-center justify-center overflow-hidden mb-6 group">
                {product.salePrice && (
                  <div className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full z-10">
                    SALE {Math.round(((product.price - product.salePrice) / product.price) * 100)}% OFF
                  </div>
                )}
                {isOutOfStock && (
                  <div className="absolute top-4 right-4 bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-full z-10">
                    OUT OF STOCK
                  </div>
                )}
                {product.featuredImage ? (
                  <img 
                    src={product.featuredImage} 
                    alt={product.name} 
                    className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500" 
                  />
                ) : (
                  <span className="text-slate-400 text-xl font-medium">No Image Available</span>
                )}
                
                <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-500 hover:text-red-500 hover:bg-red-50 shadow-sm transition-colors">
                    <Heart className="w-5 h-5" />
                  </button>
                  <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-500 hover:text-blue-500 hover:bg-blue-50 shadow-sm transition-colors">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              {/* Feature Highlights */}
              <div className="grid grid-cols-3 gap-4 mt-auto">
                <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl text-center">
                  <Shield className="w-6 h-6 text-emerald-500 mb-2" />
                  <span className="text-xs font-semibold text-slate-700">Secure Payment</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl text-center">
                  <Truck className="w-6 h-6 text-blue-500 mb-2" />
                  <span className="text-xs font-semibold text-slate-700">Fast Delivery</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl text-center">
                  <Star className="w-6 h-6 text-amber-400 mb-2" />
                  <span className="text-xs font-semibold text-slate-700">Top Quality</span>
                </div>
              </div>
            </div>

            {/* Right: Product Info & Actions */}
            <div className="p-6 md:p-10 flex flex-col">
              {product.sku && (
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs font-bold tracking-wider rounded-md font-mono">
                    SKU: {product.sku}
                  </span>
                  <div className="flex items-center text-amber-400 text-sm">
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current text-amber-200" />
                    <span className="text-slate-500 ml-1 text-xs">(4.0)</span>
                  </div>
                </div>
              )}
              
              <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4 leading-tight">
                {product.name}
              </h1>
              
              <div className="flex items-end gap-4 mb-6 pb-6 border-b border-slate-100">
                <div className="text-4xl font-black text-slate-900">
                  ৳{product.salePrice ? Number(product.salePrice).toLocaleString() : Number(product.price || 0).toLocaleString()}
                </div>
                {product.salePrice && (
                  <div className="text-xl font-bold text-slate-400 line-through mb-1">
                    ৳{Number(product.price || 0).toLocaleString()}
                  </div>
                )}
              </div>

              <div className="mb-8">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Description</h3>
                <p className="text-slate-600 text-lg leading-relaxed">
                  {product.shortDescription || 'No short description provided.'}
                </p>
              </div>

              <div className="space-y-3 mb-10 bg-blue-50/50 p-5 rounded-2xl border border-blue-100/50">
                <div className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-700 font-medium">Instant Delivery for Digital Goods or Fast Shipping for physical items.</span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-700 font-medium">100% Secure Checkout Process with Multiple Payment Options.</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-auto space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button 
                    onClick={handleBuyNow}
                    disabled={isOutOfStock}
                    className="w-full py-4 px-6 bg-blue-600 text-white font-bold text-lg rounded-xl hover:bg-blue-700 hover:-translate-y-0.5 transition-all disabled:bg-slate-300 disabled:cursor-not-allowed shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] flex items-center justify-center gap-2 group"
                  >
                    <Zap className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    {isOutOfStock ? 'Out of Stock' : 'Buy Now'}
                  </button>
                  
                  <button 
                    onClick={handleAddToCart}
                    disabled={isOutOfStock}
                    className="w-full py-4 px-6 bg-white text-blue-600 border-2 border-blue-100 font-bold text-lg rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all disabled:text-slate-400 disabled:border-slate-200 disabled:bg-slate-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Add to Cart
                  </button>
                </div>

                <button 
                  onClick={handleWhatsAppOrder}
                  disabled={isOutOfStock}
                  className="w-full py-4 px-6 bg-[#25D366] text-white font-bold text-lg rounded-xl hover:bg-[#128C7E] hover:-translate-y-0.5 transition-all disabled:bg-slate-300 disabled:cursor-not-allowed shadow-[0_4px_14px_0_rgba(37,211,102,0.39)] flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-6 h-6" />
                  Order via WhatsApp
                </button>
              </div>
              
              {/* Payment Methods small icons */}
              <div className="mt-8 flex items-center justify-center gap-3 grayscale opacity-60">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest mr-2">Guaranteed Safe Checkout</span>
                {/* Simulated payment icons using CSS/Text since we don't have images ready */}
                <div className="flex gap-2">
                  <span className="w-10 h-6 bg-slate-200 rounded text-[8px] font-bold flex items-center justify-center text-slate-600">bKash</span>
                  <span className="w-10 h-6 bg-slate-200 rounded text-[8px] font-bold flex items-center justify-center text-slate-600">Nagad</span>
                  <span className="w-10 h-6 bg-slate-200 rounded text-[8px] font-bold flex items-center justify-center text-slate-600">Card</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full Description Section */}
        {product.description && (
          <div className="mt-12 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 md:px-10 py-6 border-b border-slate-100">
              <h2 className="text-2xl font-extrabold text-slate-900">Product Details</h2>
            </div>
            <div className="p-6 md:p-10">
              <div className="prose prose-lg prose-blue max-w-none whitespace-pre-wrap text-slate-600">
                {product.description}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
