import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Layout, Code, Smartphone, Globe, Briefcase, Zap } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb'; 

export default function ServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/services')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setServices(data.filter((s: any) => s.status === 'published'));
        } else {
          setServices([]);
        }
      })
      .catch((err) => {
        console.error("Failed to load services:", err);
        setServices([]);
      })
      .finally(() => setIsLoading(false));
  }, []);

  // Map to random nice icons if no specific icon handling exists in backend
  const getIcon = (index: number) => {
    const icons = [Layout, Code, Globe, Smartphone, Briefcase, Zap];
    const IconComponent = icons[index % icons.length];
    return <IconComponent className="h-8 w-8" />;
  };

  const getGradient = (index: number) => {
    const gradients = [
      'from-blue-500 to-cyan-500',
      'from-indigo-500 to-purple-500',
      'from-emerald-500 to-teal-500',
      'from-orange-500 to-amber-500',
      'from-pink-500 to-rose-500',
      'from-blue-600 to-indigo-600'
    ];
    return gradients[index % gradients.length];
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <Breadcrumb 
        items={[
          { label: 'Services' }
        ]} 
      />
      {/* Header */}
      <div className="bg-slate-900 pt-16 pb-24 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute w-[500px] h-[500px] top-0 left-1/2 -translate-x-1/2 bg-blue-500 rounded-full blur-[100px] mix-blend-screen"></div>
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">Our Premium <span className="text-blue-400">Services</span></h1>
          <p className="text-xl md:text-2xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Professional IT solutions designed to accelerate your business growth in the digital landscape.
          </p>
        </div>
      </div>

      {/* Services List */}
      <div className="max-w-7xl mx-auto px-4 -mt-16 relative z-20">
        {isLoading ? (
          <div className="text-center py-24 bg-white rounded-3xl shadow-sm border border-slate-100">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-500 font-medium">Loading services...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <div key={service.id} className="bg-white rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 group border border-slate-100 flex flex-col relative overflow-hidden">
                <div className={`h-2 w-full bg-gradient-to-r ${getGradient(index)}`}></div>
                <div className="p-8 flex flex-col flex-grow">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-8 text-white bg-gradient-to-br ${getGradient(index)} shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform duration-300`}>
                    {getIcon(index)}
                  </div>
                  
                  <h2 className="text-2xl font-bold text-slate-900 mb-4">{service.name}</h2>
                  <p className="text-slate-600 mb-8 leading-relaxed flex-grow">{service.shortDescription}</p>
                  
                  <div className="pt-6 border-t border-slate-100 flex items-center justify-between mt-auto">
                    {service.price > 0 ? (
                      <div className="text-sm">
                        <span className="text-slate-400 block mb-1">Starting at</span>
                        <span className="font-bold text-slate-900 text-lg">৳{service.price.toLocaleString()}</span>
                      </div>
                    ) : (
                      <div className="text-sm font-bold text-slate-900 text-lg">Custom Pricing</div>
                    )}
                    
                    <Link to={`/services/${service.slug}`} className={`flex items-center justify-center w-10 h-10 rounded-full bg-slate-50 text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors`}>
                      <ChevronRight className="h-5 w-5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
