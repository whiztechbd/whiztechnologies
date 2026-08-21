import { useState, useEffect } from 'react';
import { ShoppingCart, Tv, CheckCircle2, Zap, PlayCircle, MonitorPlay, Infinity } from 'lucide-react';
import { useCartStore } from '../store/cart';
import toast from 'react-hot-toast';

export default function IptvPage() {
  const [packages, setPackages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const addItem = useCartStore(state => state.addItem);

  useEffect(() => {
    fetch('/api/iptv/packages')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setPackages(data.filter((p: any) => p.status === 'active'));
        } else {
          setPackages([]);
        }
      })
      .catch((err) => {
        console.error("Failed to load IPTV packages:", err);
        setPackages([]);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleAddToCart = (pkg: any) => {
    addItem({
      productId: pkg.id + 10000, // offset to avoid collision with physical products for now
      productName: `IPTV: ${pkg.name} (${pkg.durationMonths} Months)`,
      price: pkg.price,
      quantity: 1,
      isDigital: true
    });
    toast.success('IPTV Package added to cart!');
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      {/* Hero Section */}
      <div className="bg-slate-900 pt-24 pb-32 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
           <div className="absolute w-[600px] h-[600px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-purple-600 rounded-full blur-[120px] mix-blend-screen"></div>
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 font-medium text-sm mb-6">
            <Zap className="h-4 w-4" /> 4K Ultra HD Streaming Available
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">Premium <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">IPTV</span> Subscriptions</h1>
          <p className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Enjoy unlimited entertainment with thousands of live channels, movies, and series from around the world.
          </p>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 -mt-10 relative z-20 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center shrink-0">
              <MonitorPlay className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900">Multi-Device</h4>
              <p className="text-sm text-slate-500">Watch on TV, Mobile, or PC</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center shrink-0">
              <PlayCircle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900">10,000+ Channels</h4>
              <p className="text-sm text-slate-500">Live sports, news, and more</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="w-12 h-12 bg-pink-50 text-pink-600 rounded-full flex items-center justify-center shrink-0">
              <Infinity className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900">99.9% Uptime</h4>
              <p className="text-sm text-slate-500">Anti-freeze technology</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Table */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900">Choose Your Plan</h2>
          <p className="text-slate-600 mt-2">Select the subscription duration that fits your needs.</p>
        </div>

        {isLoading ? (
          <div className="text-center py-24 bg-white rounded-3xl shadow-sm border border-slate-100">
            <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-500 font-medium">Loading packages...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {packages.map((pkg, index) => {
              let featuresList = [];
              try {
                featuresList = pkg.features ? pkg.features.trim() ? JSON.parse(pkg.features) : [] : ['HD & 4K Streaming', 'Sports & Movies', '99.9% Uptime'];
              } catch {
                featuresList = ['HD & 4K Streaming', 'Sports & Movies', '99.9% Uptime'];
              }
              
              const isPopular = index === 1; // Highlight the second package usually (e.g. 6 months or 1 year)

              return (
                <div key={pkg.id} className={`bg-white rounded-3xl overflow-hidden flex flex-col hover:-translate-y-2 transition-all duration-300 relative ${isPopular ? 'ring-2 ring-purple-500 shadow-xl shadow-purple-500/10' : 'border border-slate-100 shadow-sm hover:shadow-xl'}`}>
                  {isPopular && (
                    <div className="absolute top-0 inset-x-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold py-1.5 text-center uppercase tracking-wider z-20">
                      Most Popular
                    </div>
                  )}
                  {pkg.originalPrice && pkg.originalPrice > pkg.price && (
                    <div className="absolute top-4 right-4 bg-red-100 text-red-600 text-xs font-bold px-3 py-1.5 rounded-full z-10 shadow-sm">
                      SAVE ৳{pkg.originalPrice - pkg.price}
                    </div>
                  )}
                  
                  <div className={`p-8 text-center relative ${isPopular ? 'pt-12 bg-slate-50' : 'bg-white'}`}>
                    <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-6 ${isPopular ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30' : 'bg-slate-100 text-slate-700'}`}>
                      <Tv className="h-8 w-8" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2 text-slate-900">{pkg.name}</h3>
                    <p className="text-slate-500 text-sm mb-6 h-10">{pkg.description || `${pkg.durationMonths} Months Full Access`}</p>
                    
                    <div className="flex items-end justify-center gap-1 mb-2">
                      <span className="text-4xl font-extrabold text-slate-900">৳{pkg.price.toLocaleString()}</span>
                    </div>
                    
                    {pkg.originalPrice && (
                      <div className="text-slate-400 line-through text-sm">Regularly ৳{pkg.originalPrice.toLocaleString()}</div>
                    )}
                  </div>
                  
                  <div className="p-8 border-t border-slate-100 flex-grow bg-white">
                    <ul className="space-y-4 mb-8">
                      {featuresList.map((feature: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-3">
                          <CheckCircle2 className={`h-5 w-5 shrink-0 ${isPopular ? 'text-purple-500' : 'text-blue-500'}`} />
                          <span className="text-slate-700 font-medium">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="p-6 pt-0 mt-auto bg-white">
                    <button 
                      onClick={() => handleAddToCart(pkg)}
                      className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                        isPopular 
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg hover:shadow-purple-500/25 hover:opacity-90' 
                        : 'bg-slate-900 text-white hover:bg-slate-800 shadow-md hover:shadow-lg'
                      }`}
                    >
                      <ShoppingCart className="h-5 w-5" /> Choose Plan
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
