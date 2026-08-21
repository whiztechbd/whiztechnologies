import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';

export default function ServiceDetailsPage() {
  const { slug } = useParams();
  const [service, setService] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/services/${slug}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Service not found');
        return res.json();
      })
      .then(data => setService(data))
      .catch(err => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [slug]);

  if (isLoading) return <div className="text-center py-24">Loading...</div>;
  if (error || !service) return <div className="text-center py-24 text-red-500">{error || 'Service not found'}</div>;

  return (
    <div className="bg-white min-h-screen">
      <Breadcrumb 
        items={[
          { label: 'Services', href: '/services' },
          { label: service.name }
        ]} 
      />
      {/* Hero Section */}
      <div className="bg-slate-900 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <Link to="/services" className="text-blue-400 hover:text-blue-300 flex items-center gap-2 mb-8 font-medium">
            <ArrowLeft className="h-4 w-4" /> Back to Services
          </Link>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-6">{service.name}</h1>
          <p className="text-xl text-slate-300 mb-8">{service.shortDescription}</p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/custom-order" className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-8 py-3 rounded-md text-center transition-colors">
              Get a Quote
            </Link>
            {service.price > 0 && (
              <div className="flex items-center px-6 py-3 bg-white/10 rounded-md border border-white/20">
                <span className="text-slate-300 mr-2">Starting at:</span>
                <span className="font-bold text-white text-xl">৳{service.price.toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="prose prose-lg prose-slate max-w-none">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Service Overview</h2>
          <div className="text-slate-700 whitespace-pre-wrap">
            {service.fullDescription || 'No detailed description available.'}
          </div>
        </div>

        {/* Generic feature list for visual completeness */}
        <div className="mt-16 bg-slate-50 p-8 rounded-xl border border-slate-100">
          <h3 className="text-xl font-bold text-slate-900 mb-6">Why choose our {service.name}?</h3>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              'Professional Quality & Standards',
              'Timely Delivery & Support',
              'Cost-Effective Solutions',
              'SEO & Performance Optimized',
              'Scalable Architecture',
              'Dedicated Maintenance'
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-green-500 shrink-0" />
                <span className="text-slate-700">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
