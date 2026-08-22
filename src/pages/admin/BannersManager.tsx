import toast from 'react-hot-toast';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useAuthStore } from '../../store/auth';
import { Save, Plus, Trash2, GripVertical, Image as ImageIcon, Upload, LayoutTemplate } from 'lucide-react';

interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  buttonText: string;
  buttonLink: string;
}

export default function BannersManager() {
  const { token: storeToken } = useAuthStore();
  const token = storeToken || localStorage.getItem('token');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [banners, setBanners] = useState<Banner[]>([]);

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json().catch(() => ({})))
      .then(data => {
        if (data && data.heroBanners) {
          try {
            const parsed = typeof data.heroBanners === 'string' ? JSON.parse(data.heroBanners) : data.heroBanners;
            setBanners(Array.isArray(parsed) ? parsed : []);
          } catch (e) {
            console.error('Failed to parse heroBanners');
            setBanners([]);
          }
        }
      })
      .catch(err => {
        console.error(err);
        setBanners([]);
      });
  }, []);

  const addBanner = () => {
    setBanners([
      ...banners,
      {
        id: Math.random().toString(36).substring(2, 9),
        title: '',
        subtitle: '',
        imageUrl: '',
        buttonText: 'Learn More',
        buttonLink: '/'
      }
    ]);
  };

  const removeBanner = (id: string) => {
    setBanners(banners.filter(b => b.id !== id));
  };

  const handleChange = (id: string, field: keyof Banner, value: string) => {
    setBanners(banners.map(b => b.id === id ? { ...b, [field]: value } : b));
  };

  const handleImageUpload = async (id: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      const data = await res.text().then(t => t ? JSON.parse(t) : {});
      if (!res.ok) throw new Error(data.error);
      
      handleChange(id, 'imageUrl', data.url);
    } catch (error: any) {
      setErrorMsg(error.message || 'Failed to upload image');
    }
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
        body: JSON.stringify({ heroBanners: JSON.stringify(banners) })
      });
      if (!res.ok) throw new Error('Failed to save banners');
      setSuccessMsg('Banners saved successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save banners');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center">
            <LayoutTemplate className="w-6 h-6 mr-2 text-indigo-600" />
            Hero Banners
          </h1>
          <p className="text-slate-600">Manage sliding banners on the homepage</p>
        </div>
        <button
          onClick={addBanner}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition flex items-center shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Banner
        </button>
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

      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          {banners.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
              <ImageIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 mb-4">No banners added yet.</p>
              <button
                type="button"
                onClick={addBanner}
                className="text-indigo-600 font-medium hover:text-indigo-700"
              >
                + Add your first banner
              </button>
            </div>
          )}

          {banners.map((banner, index) => (
            <div key={banner.id} className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-200 relative group">
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => removeBanner(banner.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Remove Banner"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <div className="flex gap-4">
                <div className="flex flex-col items-center justify-center text-slate-400 cursor-move h-full mt-4">
                  <GripVertical className="w-5 h-5" />
                  <span className="text-xs mt-2 font-bold">{index + 1}</span>
                </div>
                
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Background Image</label>
                    <div className="flex items-center gap-4">
                      {banner.imageUrl ? (
                        <div className="w-32 h-20 bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                          <img src={banner.imageUrl} alt="Banner Preview" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-32 h-20 bg-slate-50 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-slate-400">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                      )}
                      <div className="flex-1 w-full">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={banner.imageUrl}
                            onChange={(e) => handleChange(banner.id, 'imageUrl', e.target.value)}
                            placeholder="https://..."
                            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                          <label className="cursor-pointer bg-slate-100 text-slate-700 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-200 transition-colors flex items-center text-sm">
                            <Upload className="w-4 h-4 mr-1" />
                            Upload
                            <input 
                              type="file" 
                              className="hidden" 
                              accept="image/*"
                              onChange={(e) => handleImageUpload(banner.id, e)}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={banner.title}
                      onChange={(e) => handleChange(banner.id, 'title', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="e.g. Next-Gen Cloud ERP"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Subtitle</label>
                    <input
                      type="text"
                      value={banner.subtitle}
                      onChange={(e) => handleChange(banner.id, 'subtitle', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Empower your team with smart tools."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Button Text</label>
                    <input
                      type="text"
                      value={banner.buttonText}
                      onChange={(e) => handleChange(banner.id, 'buttonText', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Button Link</label>
                    <input
                      type="text"
                      value={banner.buttonLink}
                      onChange={(e) => handleChange(banner.id, 'buttonLink', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="/services"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {banners.length > 0 && (
          <div className="mt-8 flex justify-end">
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
              Save Banners
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
