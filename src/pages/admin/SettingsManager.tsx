import toast from 'react-hot-toast';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useAuthStore } from '../../store/auth';
import { Save, Settings, Globe, Mail, Phone, MapPin, Upload, Truck, CreditCard, Layout } from 'lucide-react';

export default function SettingsManager() {
  const { token: storeToken } = useAuthStore();
  const token = storeToken || localStorage.getItem('token');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Local state for settings form
  const [settings, setSettings] = useState({
    siteName: 'WHIZ TECHNOLOGIES',
    telegramBotToken: '',
    telegramChatId: '',
    contactEmail: 'info@whiztechbd.com',
    contactPhone: '+880 1XXX XXXXXX',
    contactAddress: 'Dhaka, Bangladesh',
    contactPageTitle: 'Get in Touch',
    contactPageSubtitle: 'We would love to hear from you. Please fill out the form below or contact us using the details provided.',
    contactGoogleMapsUrl: '',
    facebookUrl: '',
    twitterUrl: '',
    linkedinUrl: '',
    logoUrl: '',
    
    // Shipping
    shippingDhaka: '60',
    shippingOutside: '120',
    
    // Topbar
    topBarEnabled: 'true',
    topBarText: 'Welcome to WHIZ TECHNOLOGIES. Premium IT solutions for your business.',
    
    // UI Settings
    clientLogoHeight: '40',
    
    // Payment Methods
    paymentBkash: 'true',
    paymentNagad: 'true',
    paymentSslcommerz: 'true',
    paymentCod: 'true',
    paymentBanglaQr: 'false',
    paymentBanglaQrImage: '',
    paymentBanglaQrInstructions: 'Scan the QR code below to pay with Bangla QR. Enter the Transaction ID after successful payment.',
    
    // Footer Details
    footerAbout: 'Empowering businesses with cutting-edge software, robust website development, and premium digital solutions.',
    
    // Auth Banner
    authBannerImage: 'https://images.unsplash.com/photo-1551434678-e076c223a692?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
    authBannerBadge: 'Secure Enterprise Access',
    authBannerTitle1: 'Manage your business with',
    authBannerTitle2: 'confidence.',
    authBannerSubtitle: 'Login to access your centralized dashboard, monitor analytics in real-time, and grow your online empire seamlessly.',
    authBannerStat1Value: '99.9%',
    authBannerStat1Label: 'Uptime Guarantee',
    authBannerStat2Value: '24/7',
    authBannerStat2Label: 'Expert Support',
    
    // Home Page Settings
    homeStatsEnabled: 'true',
    homeStat1Value: '10K+',
    homeStat1Label: 'Active Stores',
    homeStat2Value: '99.9%',
    homeStat2Label: 'Uptime',
    homeStat3Value: '24/7',
    homeStat3Label: 'Support',
    homeStat4Value: '5M+',
    homeStat4Label: 'Products Sold',
    
    homeCtaEnabled: 'true',
    homeCtaTitle: 'Ready to start your journey?',
    homeCtaSubtitle: 'Partner with Whiz Technologies to elevate your digital presence and grow online.',
    homeCtaBtnText: 'Get Started Today',
    homeCtaBtnLink: '/register',
    
    homeFeaturesEnabled: 'true',
    homeFeature1Title: 'Lightning Fast',
    homeFeature1Desc: 'Optimized for speed and performance to ensure the best user experience.',
    homeFeature2Title: 'Secure Platform',
    homeFeature2Desc: 'Bank-grade security protocols to protect your data and transactions.',
    homeFeature3Title: 'Mobile Ready',
    homeFeature3Desc: 'Fully responsive design that looks perfect on all devices.',
  });

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json().catch(() => ({})))
      .then(data => {
        if (data && typeof data === 'object' && Object.keys(data).length > 0) {
          setSettings(prev => ({
            ...prev,
            ...data
          }));
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const target = e.target as HTMLInputElement;
    const value = target.type === 'checkbox' ? (target.checked ? 'true' : 'false') : target.value;
    setSettings({ ...settings, [target.name]: value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settings)
      });
      const resData = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(resData.error || 'Failed to update settings');
      setSuccessMsg('Settings updated successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setLoading(true);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });
      const data = await res.text().then(t => t ? JSON.parse(t) : {});
      if (!res.ok) throw new Error(data.error);
      
      setSettings(prev => ({ ...prev, logoUrl: data.url }));
    } catch (error: any) {
      setErrorMsg(error.message || 'Failed to upload logo');
    } finally {
      setLoading(false);
    }
  };

  const handleQrUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setLoading(true);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });
      const data = await res.text().then(t => t ? JSON.parse(t) : {});
      if (!res.ok) throw new Error(data.error);
      
      setSettings(prev => ({ ...prev, paymentBanglaQrImage: data.url }));
    } catch (error: any) {
      setErrorMsg(error.message || 'Failed to upload QR code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center">
            <Settings className="w-6 h-6 mr-2 text-indigo-600" />
            General Settings
          </h1>
          <p className="text-slate-600">Manage your website's global configuration</p>
        </div>
      </div>

      {successMsg && (
        <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-lg border border-green-100 flex items-center">
          <Save className="w-5 h-5 mr-2" />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg border border-red-100">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Topbar Settings */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
            <Layout className="w-5 h-5 mr-2 text-slate-500" />
            Top Bar Settings
          </h2>
          <div className="grid grid-cols-1 gap-6">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="topBarEnabled"
                name="topBarEnabled"
                checked={settings.topBarEnabled === 'true'}
                onChange={handleChange}
                className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
              />
              <label htmlFor="topBarEnabled" className="text-sm font-medium text-slate-700">Enable Top Sliding Bar</label>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Top Bar Scrolling Text</label>
              <input
                type="text"
                name="topBarText"
                value={settings.topBarText}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                disabled={settings.topBarEnabled !== 'true'}
              />
            </div>
          </div>
        </div>

        {/* Website Identity */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
            <Globe className="w-5 h-5 mr-2 text-slate-500" />
            Website Identity
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <input type="text" name="contactPageTitle" value={settings.contactPageTitle} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Contact Page Subtitle</label>
              <textarea name="contactPageSubtitle" value={settings.contactPageSubtitle} onChange={handleChange} rows={2} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Google Maps Embed URL (src only)</label>
              <input type="text" name="contactGoogleMapsUrl" value={settings.contactGoogleMapsUrl} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="https://www.google.com/maps/embed?pb=..." />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Site Name</label>
              <input
                type="text"
                name="siteName"
                value={settings.siteName}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>
            
            <div className="md:col-span-2">
              <input type="text" name="contactPageTitle" value={settings.contactPageTitle} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Contact Page Subtitle</label>
              <textarea name="contactPageSubtitle" value={settings.contactPageSubtitle} onChange={handleChange} rows={2} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Google Maps Embed URL (src only)</label>
              <input type="text" name="contactGoogleMapsUrl" value={settings.contactGoogleMapsUrl} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="https://www.google.com/maps/embed?pb=..." />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Brand Logo URL</label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  name="logoUrl"
                  value={settings.logoUrl}
                  onChange={handleChange}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="/uploads/logo.png"
                />
                <label className="cursor-pointer bg-slate-100 text-slate-700 px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-200 transition-colors flex items-center">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileUpload}
                  />
                </label>
              </div>
              {settings.logoUrl && (
                <div className="mt-2 p-2 bg-slate-50 rounded-lg border border-slate-200 inline-block">
                  <img src={settings.logoUrl} alt="Logo Preview" className="h-12 object-contain" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Shipping Settings */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
            <Truck className="w-5 h-5 mr-2 text-slate-500" />
            Shipping Charges
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Inside Dhaka (৳)</label>
              <input
                type="number"
                name="shippingDhaka"
                value={settings.shippingDhaka}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Outside Dhaka (৳)</label>
              <input
                type="number"
                name="shippingOutside"
                value={settings.shippingOutside}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* UI & Layout Configuration */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
            <Layout className="w-5 h-5 mr-2 text-slate-500" />
            UI & Layout Configuration
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Client Logo Height (px)</label>
              <input
                type="number"
                name="clientLogoHeight"
                value={settings.clientLogoHeight}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                min="20"
                max="120"
              />
              <p className="text-xs text-slate-500 mt-1">Adjust the size of logos in the "Trusted By Our Clients" section (default: 40).</p>
            </div>
          </div>
        </div>

        {/* Auth Banner Settings */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
            <Layout className="w-5 h-5 mr-2 text-slate-500" />
            Auth Page Banner Settings
          </h2>
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Banner Background Image URL</label>
              <input
                type="text"
                name="authBannerImage"
                value={settings.authBannerImage}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="https://images.unsplash.com/..."
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Badge Text</label>
                <input
                  type="text"
                  name="authBannerBadge"
                  value={settings.authBannerBadge}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title Part 1 (White text)</label>
                <input
                  type="text"
                  name="authBannerTitle1"
                  value={settings.authBannerTitle1}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title Part 2 (Gradient text)</label>
                <input
                  type="text"
                  name="authBannerTitle2"
                  value={settings.authBannerTitle2}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            <div className="md:col-span-2">
              <input type="text" name="contactPageTitle" value={settings.contactPageTitle} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Contact Page Subtitle</label>
              <textarea name="contactPageSubtitle" value={settings.contactPageSubtitle} onChange={handleChange} rows={2} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Google Maps Embed URL (src only)</label>
              <input type="text" name="contactGoogleMapsUrl" value={settings.contactGoogleMapsUrl} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="https://www.google.com/maps/embed?pb=..." />
            </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Subtitle</label>
                <textarea
                  name="authBannerSubtitle"
                  value={settings.authBannerSubtitle}
                  onChange={handleChange}
                  rows={2}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Stat 1 Value</label>
                <input
                  type="text"
                  name="authBannerStat1Value"
                  value={settings.authBannerStat1Value}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="99.9%"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Stat 1 Label</label>
                <input
                  type="text"
                  name="authBannerStat1Label"
                  value={settings.authBannerStat1Label}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Uptime Guarantee"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Stat 2 Value</label>
                <input
                  type="text"
                  name="authBannerStat2Value"
                  value={settings.authBannerStat2Value}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="24/7"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Stat 2 Label</label>
                <input
                  type="text"
                  name="authBannerStat2Label"
                  value={settings.authBannerStat2Label}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Expert Support"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Home Page Dynamic Settings */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
            <Layout className="w-5 h-5 mr-2 text-slate-500" />
            Home Page Content Sections
          </h2>
          
          <div className="space-y-8">
            {/* CTA Section */}
            <div className="border border-slate-200 rounded-lg p-5 bg-slate-50">
              <div className="flex items-center gap-2 mb-4">
                <input
                  type="checkbox"
                  id="homeCtaEnabled"
                  name="homeCtaEnabled"
                  checked={settings.homeCtaEnabled === 'true'}
                  onChange={handleChange}
                  className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                />
                <label htmlFor="homeCtaEnabled" className="text-sm font-bold text-slate-800">Enable Bottom Call-to-Action (CTA) Section</label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <input type="text" name="contactPageTitle" value={settings.contactPageTitle} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Contact Page Subtitle</label>
              <textarea name="contactPageSubtitle" value={settings.contactPageSubtitle} onChange={handleChange} rows={2} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Google Maps Embed URL (src only)</label>
              <input type="text" name="contactGoogleMapsUrl" value={settings.contactGoogleMapsUrl} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="https://www.google.com/maps/embed?pb=..." />
            </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">CTA Title</label>
                  <input type="text" name="homeCtaTitle" value={settings.homeCtaTitle} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg" disabled={settings.homeCtaEnabled !== 'true'} />
                </div>
            <div className="md:col-span-2">
              <input type="text" name="contactPageTitle" value={settings.contactPageTitle} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Contact Page Subtitle</label>
              <textarea name="contactPageSubtitle" value={settings.contactPageSubtitle} onChange={handleChange} rows={2} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Google Maps Embed URL (src only)</label>
              <input type="text" name="contactGoogleMapsUrl" value={settings.contactGoogleMapsUrl} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="https://www.google.com/maps/embed?pb=..." />
            </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">CTA Subtitle</label>
                  <input type="text" name="homeCtaSubtitle" value={settings.homeCtaSubtitle} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg" disabled={settings.homeCtaEnabled !== 'true'} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Button Text</label>
                  <input type="text" name="homeCtaBtnText" value={settings.homeCtaBtnText} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg" disabled={settings.homeCtaEnabled !== 'true'} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Button Link</label>
                  <input type="text" name="homeCtaBtnLink" value={settings.homeCtaBtnLink} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg" disabled={settings.homeCtaEnabled !== 'true'} />
                </div>
              </div>
            </div>

            {/* Stats Section */}
            <div className="border border-slate-200 rounded-lg p-5 bg-slate-50">
              <div className="flex items-center gap-2 mb-4">
                <input
                  type="checkbox"
                  id="homeStatsEnabled"
                  name="homeStatsEnabled"
                  checked={settings.homeStatsEnabled === 'true'}
                  onChange={handleChange}
                  className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                />
                <label htmlFor="homeStatsEnabled" className="text-sm font-bold text-slate-800">Enable Stats Counter Section</label>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map(num => (
                  <div key={num} className="space-y-3 p-3 bg-white border border-slate-200 rounded-lg">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Stat {num}</h4>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Value</label>
                      <input type="text" name={`homeStat${num}Value`} value={(settings as any)[`homeStat${num}Value`]} onChange={handleChange} className="w-full px-2 py-1 text-sm border border-slate-300 rounded" disabled={settings.homeStatsEnabled !== 'true'} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Label</label>
                      <input type="text" name={`homeStat${num}Label`} value={(settings as any)[`homeStat${num}Label`]} onChange={handleChange} className="w-full px-2 py-1 text-sm border border-slate-300 rounded" disabled={settings.homeStatsEnabled !== 'true'} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Features Section */}
            <div className="border border-slate-200 rounded-lg p-5 bg-slate-50">
              <div className="flex items-center gap-2 mb-4">
                <input
                  type="checkbox"
                  id="homeFeaturesEnabled"
                  name="homeFeaturesEnabled"
                  checked={settings.homeFeaturesEnabled === 'true'}
                  onChange={handleChange}
                  className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                />
                <label htmlFor="homeFeaturesEnabled" className="text-sm font-bold text-slate-800">Enable Core Features Section</label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[1, 2, 3].map(num => (
                  <div key={num} className="space-y-3 p-4 bg-white border border-slate-200 rounded-lg">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Feature {num}</h4>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
                      <input type="text" name={`homeFeature${num}Title`} value={(settings as any)[`homeFeature${num}Title`]} onChange={handleChange} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded" disabled={settings.homeFeaturesEnabled !== 'true'} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                      <textarea name={`homeFeature${num}Desc`} value={(settings as any)[`homeFeature${num}Desc`]} onChange={handleChange} rows={3} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded" disabled={settings.homeFeaturesEnabled !== 'true'} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
            <CreditCard className="w-5 h-5 mr-2 text-slate-500" />
            Payment Methods
          </h2>
          <div className="grid grid-cols-2 gap-6">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="paymentBkash"
                name="paymentBkash"
                checked={settings.paymentBkash === 'true'}
                onChange={handleChange}
                className="w-4 h-4 text-pink-600 rounded border-slate-300 focus:ring-pink-500"
              />
              <label htmlFor="paymentBkash" className="text-sm font-medium text-slate-700">bKash</label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="paymentNagad"
                name="paymentNagad"
                checked={settings.paymentNagad === 'true'}
                onChange={handleChange}
                className="w-4 h-4 text-orange-600 rounded border-slate-300 focus:ring-orange-500"
              />
              <label htmlFor="paymentNagad" className="text-sm font-medium text-slate-700">Nagad</label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="paymentSslcommerz"
                name="paymentSslcommerz"
                checked={settings.paymentSslcommerz === 'true'}
                onChange={handleChange}
                className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
              />
              <label htmlFor="paymentSslcommerz" className="text-sm font-medium text-slate-700">SSLCommerz</label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="paymentCod"
                name="paymentCod"
                checked={settings.paymentCod === 'true'}
                onChange={handleChange}
                className="w-4 h-4 text-green-600 rounded border-slate-300 focus:ring-green-500"
              />
              <label htmlFor="paymentCod" className="text-sm font-medium text-slate-700">Cash on Delivery (COD)</label>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="paymentBanglaQr"
                name="paymentBanglaQr"
                checked={settings.paymentBanglaQr === 'true'}
                onChange={handleChange}
                className="w-4 h-4 text-purple-600 rounded border-slate-300 focus:ring-purple-500"
              />
              <label htmlFor="paymentBanglaQr" className="text-sm font-medium text-slate-700">Bangla QR</label>
            </div>
          </div>

          {settings.paymentBanglaQr === 'true' && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Bangla QR Code Image URL</label>
                  <div className="flex gap-4 items-start mt-2">
                    {settings.paymentBanglaQrImage && (
                      <img src={settings.paymentBanglaQrImage} alt="QR Preview" className="h-32 w-32 object-contain border border-slate-200 rounded" />
                    )}
                    <div className="flex-1 w-full">
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-8 h-8 mb-2 text-slate-400" />
                          <p className="text-sm text-slate-500">Click to upload QR Code</p>
                        </div>
                        <input type="file" className="hidden" accept="image/*" onChange={handleQrUpload} />
                      </label>
                    </div>
                  </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Payment Instructions</label>
                <textarea
                  name="paymentBanglaQrInstructions"
                  value={settings.paymentBanglaQrInstructions || ''}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                ></textarea>
              </div>
            </div>
          )}
          </div>

        {/* Footer & Contact Information */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
            <Mail className="w-5 h-5 mr-2 text-slate-500" />
            Footer & Contact Info
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Contact Page Title</label>
              <input type="text" name="contactPageTitle" value={settings.contactPageTitle || ""} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Contact Page Subtitle</label>
              <textarea name="contactPageSubtitle" value={settings.contactPageSubtitle} onChange={handleChange} rows={2} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Google Maps Embed URL (src only)</label>
              <input type="text" name="contactGoogleMapsUrl" value={settings.contactGoogleMapsUrl} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="https://www.google.com/maps/embed?pb=..." />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Footer About Text</label>
              <textarea
                name="footerAbout"
                value={settings.footerAbout}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              ></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center">
                <Mail className="w-4 h-4 mr-1 text-slate-400" /> Email Address
              </label>
              <input
                type="email"
                name="contactEmail"
                value={settings.contactEmail}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center">
                <Phone className="w-4 h-4 mr-1 text-slate-400" /> Phone Number
              </label>
              <input
                type="text"
                name="contactPhone"
                value={settings.contactPhone}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div className="md:col-span-2">
              <input type="text" name="contactPageTitle" value={settings.contactPageTitle} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Contact Page Subtitle</label>
              <textarea name="contactPageSubtitle" value={settings.contactPageSubtitle} onChange={handleChange} rows={2} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Google Maps Embed URL (src only)</label>
              <input type="text" name="contactGoogleMapsUrl" value={settings.contactGoogleMapsUrl} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="https://www.google.com/maps/embed?pb=..." />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center">
                <MapPin className="w-4 h-4 mr-1 text-slate-400" /> Physical Address
              </label>
              <input
                type="text"
                name="contactAddress"
                value={settings.contactAddress}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Facebook URL</label>
              <input
                type="text"
                name="facebookUrl"
                value={settings.facebookUrl}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Twitter URL</label>
              <input
                type="text"
                name="twitterUrl"
                value={settings.twitterUrl}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">LinkedIn URL</label>
              <input
                type="text"
                name="linkedinUrl"
                value={settings.linkedinUrl}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Telegram Notifications */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
            <Mail className="w-5 h-5 mr-2 text-slate-500" />
            Telegram Notifications (Order Alerts)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Telegram Bot Token</label>
              <input type="text" name="telegramBotToken" value={settings.telegramBotToken || ""} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="e.g. 123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11" />
              <p className="text-xs text-slate-500 mt-1">Get this from @BotFather on Telegram.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Telegram Chat ID</label>
              <input type="text" name="telegramChatId" value={settings.telegramChatId || ""} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="e.g. -1001234567890" />
              <p className="text-xs text-slate-500 mt-1">The Chat ID of the user, group, or channel.</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end pb-10">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 font-medium shadow-sm"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
            ) : (
              <Save className="w-5 h-5 mr-2" />
            )}
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
