import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Monitor, Code, TrendingUp, Tv, ChevronRight, CheckCircle2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import HeroSlider from '../components/HeroSlider';

export default function HomePage() {
  const { t } = useTranslation();
  
  const [settings, setSettings] = useState<any>({
    homeStatsEnabled: 'true',
    homeStat1Value: '10K+', homeStat1Label: t('home.stat1', 'Active Stores'),
    homeStat2Value: '99.9%', homeStat2Label: t('home.stat2', 'Uptime'),
    homeStat3Value: '24/7', homeStat3Label: t('home.stat3', 'Support'),
    homeStat4Value: '5M+', homeStat4Label: t('home.stat4', 'Products Sold'),
    
    homeCtaEnabled: 'true',
    homeCtaTitle: t('home.ctaTitle', 'Ready to start your journey?'),
    homeCtaSubtitle: t('home.ctaSubtitle', 'Partner with Whiz Technologies to elevate your digital presence and grow online.'),
    homeCtaBtnText: t('home.ctaBtn', 'Get Started Today'),
    homeCtaBtnLink: '/register',
    
    homeFeaturesEnabled: 'true',
    homeFeature1Title: t('home.feat1Title', 'Lightning Fast'),
    homeFeature1Desc: t('home.feat1Desc', 'Optimized for speed and performance to ensure the best user experience.'),
    homeFeature2Title: t('home.feat2Title', 'Secure Platform'),
    homeFeature2Desc: t('home.feat2Desc', 'Bank-grade security protocols to protect your data and transactions.'),
    homeFeature3Title: t('home.feat3Title', 'Mobile Ready'),
    homeFeature3Desc: t('home.feat3Desc', 'Fully responsive design that looks perfect on all devices.'),
  });

  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);

  useEffect(() => {
    // Fetch Settings
    fetch('/api/settings')
      .then(res => res.text().then(t => t ? JSON.parse(t) : {}))
      .then(data => {
        if (Object.keys(data).length > 0) {
          setSettings((prev: any) => ({ ...prev, ...data }));
        }
      })
      .catch(console.error);

    // Fetch some products for "Featured Products" section
    fetch('/api/shop/products')
      .then(res => res.text().then(t => t ? JSON.parse(t) : {}))
      .then(data => {
        if (Array.isArray(data)) {
          setFeaturedProducts(data.slice(0, 4));
        }
      })
      .catch(console.error);
  }, []);

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <HeroSlider />

      {/* Stats Section */}
      {settings.homeStatsEnabled === 'true' && (
        <section className="bg-blue-600 py-12 md:py-16 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
          <div className="max-w-7xl mx-auto px-4 relative z-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-blue-500/50">
              {[1, 2, 3, 4].map(num => (
                <div key={num} className="flex flex-col justify-center">
                  <div className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tight">
                    {settings[`homeStat${num}Value`]}
                  </div>
                  <div className="text-blue-200 font-medium tracking-wide uppercase text-sm">
                    {settings[`homeStat${num}Label`] === 'Active Stores' ? t('home.stat1', 'Active Stores') : 
                     settings[`homeStat${num}Label`] === 'Uptime' ? t('home.stat2', 'Uptime') : 
                     settings[`homeStat${num}Label`] === 'Support' ? t('home.stat3', 'Support') : 
                     settings[`homeStat${num}Label`] === 'Products Sold' ? t('home.stat4', 'Products Sold') : 
                     settings[`homeStat${num}Label`]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Services Overview */}
      <section className="py-20 md:py-32 px-4 bg-slate-50 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 md:mb-20">
            <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight">{t('home.ourServices')}</h2>
            <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">{t('home.servicesSubtitle')}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Service 1 */}
            <div className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 group border border-slate-100 flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-[100px] -z-0 transition-transform group-hover:scale-110"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-8 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                  <Monitor className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">{t('home.service1Title')}</h3>
                <p className="text-slate-600 mb-8 leading-relaxed flex-grow">{t('home.service1Desc')}</p>
                <Link to="/services/website-development" className="inline-flex items-center gap-2 text-blue-600 font-bold hover:text-blue-700 group/link mt-auto">
                  {t('home.learnMore')} <ChevronRight className="h-5 w-5 group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
            
            {/* Service 2 */}
            <div className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 group border border-slate-100 flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-[100px] -z-0 transition-transform group-hover:scale-110"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mb-8 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                  <Code className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">{t('home.service2Title')}</h3>
                <p className="text-slate-600 mb-8 leading-relaxed flex-grow">{t('home.service2Desc')}</p>
                <Link to="/services/software" className="inline-flex items-center gap-2 text-indigo-600 font-bold hover:text-indigo-700 group/link mt-auto">
                  {t('home.learnMore')} <ChevronRight className="h-5 w-5 group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* Service 3 */}
            <div className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 group border border-slate-100 flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-[100px] -z-0 transition-transform group-hover:scale-110"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mb-8 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
                  <TrendingUp className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">{t('home.service3Title')}</h3>
                <p className="text-slate-600 mb-8 leading-relaxed flex-grow">{t('home.service3Desc')}</p>
                <Link to="/services/marketing" className="inline-flex items-center gap-2 text-emerald-600 font-bold hover:text-emerald-700 group/link mt-auto">
                  {t('home.learnMore')} <ChevronRight className="h-5 w-5 group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* Service 4 */}
            <div className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 group border border-slate-100 flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-bl-[100px] -z-0 transition-transform group-hover:scale-110"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mb-8 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors duration-300">
                  <Tv className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">{t('home.service4Title')}</h3>
                <p className="text-slate-600 mb-8 leading-relaxed flex-grow">{t('home.service4Desc')}</p>
                <Link to="/iptv" className="inline-flex items-center gap-2 text-purple-600 font-bold hover:text-purple-700 group/link mt-auto">
                  {t('home.learnMore')} <ChevronRight className="h-5 w-5 group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      {featuredProducts.length > 0 && (
        <section className="py-24 px-4 bg-white relative">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
              <div>
                <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">{t('home.trendingProducts')}</h2>
                <p className="text-lg text-slate-500 max-w-xl">{t('home.trendingSubtitle')}</p>
              </div>
              <Link to="/products" className="inline-flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-full transition-colors flex-shrink-0">
                {t('home.viewAllProducts')} <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts.map((product) => (
                <Link key={product.id} to={`/products/${product.slug || product.id}`} className="group flex flex-col bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-300 overflow-hidden">
                  <div className="relative aspect-[4/3] bg-slate-50 flex items-center justify-center p-6 overflow-hidden">
                    {product.salePrice && (
                      <div className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full z-10 shadow-sm">
                        SALE
                      </div>
                    )}
                    {product.featuredImage ? (
                      <img src={product.featuredImage} alt={product.name} className="w-full h-full object-cover mix-blend-multiply group-hover:scale-110 transition-transform duration-700" />
                    ) : (
                      <ShoppingBag className="w-16 h-16 text-slate-200" />
                    )}
                  </div>
                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="font-bold text-slate-900 text-lg mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">{product.name}</h3>
                    <div className="mt-auto pt-4 flex items-center justify-between">
                      <div className="flex flex-col">
                        {product.salePrice ? (
                          <>
                            <span className="text-xl font-black text-slate-900">৳{product.salePrice.toLocaleString()}</span>
                            <span className="text-sm font-semibold text-slate-400 line-through">৳{product.price.toLocaleString()}</span>
                          </>
                        ) : (
                          <span className="text-xl font-black text-slate-900">৳{product.price.toLocaleString()}</span>
                        )}
                      </div>
                      <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors text-slate-400">
                        <ChevronRight className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Dynamic Features (Why Choose Us) */}
      {settings.homeFeaturesEnabled === 'true' && (
        <section className="py-24 px-4 bg-slate-900 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>
          
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center mb-16 md:mb-20">
              <h2 className="text-3xl md:text-5xl font-extrabold mb-6 tracking-tight text-white">{t('home.whyChooseUs')}</h2>
              <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto">{t('home.whyChooseUsSubtitle')}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
              {[1, 2, 3].map(num => (
                <div key={num} className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-8 rounded-3xl hover:bg-slate-800 transition-colors">
                  <div className="w-14 h-14 bg-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-white">
                    {settings[`homeFeature${num}Title`] === 'Lightning Fast' ? t('home.feat1Title', 'Lightning Fast') :
                     settings[`homeFeature${num}Title`] === 'Secure Platform' ? t('home.feat2Title', 'Secure Platform') :
                     settings[`homeFeature${num}Title`] === 'Mobile Ready' ? t('home.feat3Title', 'Mobile Ready') :
                     settings[`homeFeature${num}Title`]}
                  </h3>
                  <p className="text-slate-400 leading-relaxed text-lg">
                    {settings[`homeFeature${num}Desc`] === 'Optimized for speed and performance to ensure the best user experience.' ? t('home.feat1Desc', 'Optimized for speed and performance to ensure the best user experience.') :
                     settings[`homeFeature${num}Desc`] === 'Bank-grade security protocols to protect your data and transactions.' ? t('home.feat2Desc', 'Bank-grade security protocols to protect your data and transactions.') :
                     settings[`homeFeature${num}Desc`] === 'Fully responsive design that looks perfect on all devices.' ? t('home.feat3Desc', 'Fully responsive design that looks perfect on all devices.') :
                     settings[`homeFeature${num}Desc`]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Dynamic CTA Section */}
      {settings.homeCtaEnabled === 'true' && (
        <section className="py-24 px-4 bg-white relative">
          <div className="max-w-5xl mx-auto">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden shadow-2xl shadow-blue-900/20">
              <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557682250-33bd709cbe85?auto=format&fit=crop&q=80')] mix-blend-overlay opacity-20 object-cover"></div>
              <div className="relative z-10">
                <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight leading-tight">
                  {settings.homeCtaTitle === 'Ready to start your journey?' ? t('home.ctaTitle', 'Ready to start your journey?') : settings.homeCtaTitle}
                </h2>
                <p className="text-xl md:text-2xl text-blue-100 mb-10 max-w-3xl mx-auto font-medium">
                  {settings.homeCtaSubtitle === 'Partner with Whiz Technologies to elevate your digital presence and grow online.' ? t('home.ctaSubtitle', 'Partner with Whiz Technologies to elevate your digital presence and grow online.') : settings.homeCtaSubtitle}
                </p>
                <Link to={settings.homeCtaBtnLink} className="inline-flex items-center gap-3 px-8 py-4 bg-white text-blue-600 hover:bg-blue-50 font-bold text-lg md:text-xl rounded-full transition-all hover:scale-105 shadow-[0_0_40px_rgba(255,255,255,0.3)]">
                  {settings.homeCtaBtnText === 'Get Started Today' ? t('home.ctaBtn', 'Get Started Today') : settings.homeCtaBtnText} <ArrowRight className="w-6 h-6" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
