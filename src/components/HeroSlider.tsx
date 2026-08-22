import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

import { useTranslation } from 'react-i18next';

interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  buttonText: string;
  buttonLink: string;
}

export default function HeroSlider() {
  const { t } = useTranslation();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.text().then(t => t ? JSON.parse(t) : {}))
      .then(data => {
        if (data.heroBanners) {
          try {
            const parsed = data.heroBanners.trim() ? JSON.parse(data.heroBanners) : [];
            if (parsed && parsed.length > 0) {
              setBanners(parsed);
            }
          } catch (e) {
            console.error('Failed to parse banners');
          }
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % banners.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
  };

  if (banners.length === 0) {
    // Fallback UI if no banners configured
    return (
      <section className="bg-slate-900 text-white pt-16 pb-20 md:pt-28 md:pb-36 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
           <div className="absolute w-[600px] h-[600px] -top-64 -right-40 bg-blue-500 rounded-full blur-[120px] mix-blend-screen"></div>
           <div className="absolute w-[500px] h-[500px] bottom-0 -left-40 bg-indigo-500 rounded-full blur-[100px] mix-blend-screen opacity-50"></div>
        </div>
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-medium text-sm mb-8">
            <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse"></span>
            {t('home.heroBadge', 'Elevating Digital Experiences')}
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight mb-6 md:mb-8 leading-tight">
            {t('home.heroTitle1', 'Transform Your Business With')}<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">{t('home.heroTitle2', 'Next-Gen Software')}</span>
          </h1>
          <p className="text-lg md:text-2xl text-slate-300 max-w-3xl mb-10 md:mb-12 leading-relaxed">
            {t('home.heroSubtitle', 'Professional web development, custom software, and robust IT solutions tailored to your unique needs.')}
          </p>
          <div className="flex flex-col w-full sm:w-auto sm:flex-row gap-4">
            <Link to="/custom-order" className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-lg px-8 py-4 rounded-xl transition-all shadow-[0_0_40px_rgba(37,99,235,0.3)] flex items-center justify-center gap-2 group">
              {t('home.getCustomQuote', 'Get a Custom Quote')} <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative w-full h-[600px] md:h-[700px] lg:h-[800px] bg-slate-900 overflow-hidden">
      {banners.map((banner, index) => (
        <div 
          key={banner.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
        >
          {banner.imageUrl ? (
            <div className="absolute inset-0">
              <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover object-center" />
              {/* Overlay */}
              <div className="absolute inset-0 bg-slate-900/60 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
            </div>
          ) : (
             <div className="absolute inset-0 bg-gradient-to-r from-slate-800 to-slate-900"></div>
          )}
          
          <div className="relative z-20 h-full max-w-7xl mx-auto px-4 flex flex-col justify-center items-start md:items-center md:text-center pt-20">
             <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight text-white max-w-4xl animate-fade-in-up">
                {banner.title}
             </h1>
             {banner.subtitle && (
               <p className="text-lg md:text-2xl text-slate-200 max-w-3xl mb-10 leading-relaxed drop-shadow-md">
                 {banner.subtitle}
               </p>
             )}
             {banner.buttonText && (
               <Link to={banner.buttonLink || '/'} className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-lg px-8 py-4 rounded-xl transition-all shadow-[0_0_40px_rgba(37,99,235,0.3)] hover:shadow-[0_0_60px_rgba(37,99,235,0.4)] flex items-center justify-center gap-2 group">
                 {banner.buttonText} <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
               </Link>
             )}
          </div>
        </div>
      ))}

      {/* Navigation Arrows */}
      {banners.length > 1 && (
        <>
          <button 
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-2 md:p-3 rounded-full bg-black/20 hover:bg-black/50 text-white backdrop-blur-md transition-all border border-white/10 opacity-0 group-hover:opacity-100 md:opacity-100"
          >
            <ChevronLeft className="w-6 h-6 md:w-8 md:h-8" />
          </button>
          <button 
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-2 md:p-3 rounded-full bg-black/20 hover:bg-black/50 text-white backdrop-blur-md transition-all border border-white/10 opacity-0 group-hover:opacity-100 md:opacity-100"
          >
            <ChevronRight className="w-6 h-6 md:w-8 md:h-8" />
          </button>
          
          {/* Indicators */}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-30 flex space-x-3">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`transition-all duration-300 rounded-full ${index === currentSlide ? 'w-8 h-2 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]' : 'w-2 h-2 bg-white/50 hover:bg-white/80'}`}
                aria-label={`Go to slide ${index + 1}`}
              ></button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
