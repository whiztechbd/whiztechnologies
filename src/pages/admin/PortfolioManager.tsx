import toast from 'react-hot-toast';
import { ChangeEvent, useState, useEffect } from 'react';
import { useAuthStore } from '../../store/auth';
import { Plus, Edit2, Trash2, X, Upload } from 'lucide-react';
import { useForm } from 'react-hook-form';

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function PortfolioManager() {
  const [portfolio, setPortfolio] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentItem, setCurrentItem] = useState<any>(null);
  const { token: storeToken } = useAuthStore();
  const token = storeToken || localStorage.getItem('token');
  const { register, handleSubmit, reset, setValue, watch } = useForm();

  const featuredImage = watch('featuredImage');

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const fetchPortfolio = async () => {
    try {
      const res = await fetch('/api/portfolio');
      const data = await res.json().catch(() => []);
      setPortfolio(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch portfolio', error);
      setPortfolio([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setIsUploading(true);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || 'Failed to upload image');
        return;
      }

      setValue('featuredImage', data.url);
      toast.success('Image uploaded');
    } catch {
      toast.error('Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const onSubmit = async (data: any) => {
    const title = String(data.title || '').trim();
    const slug = slugify(String(data.slug || '').trim() || title);

    if (!title) {
      toast.error('Please enter a project title');
      return;
    }
    if (!slug) {
      toast.error('Please enter a valid slug');
      return;
    }

    const payload = {
      title,
      slug,
      clientName: data.clientName ? String(data.clientName).trim() : '',
      projectUrl: data.projectUrl ? String(data.projectUrl).trim() : '',
      featuredImage: data.featuredImage ? String(data.featuredImage).trim() : '',
      description: data.description ? String(data.description).trim() : '',
    };

    try {
      setIsSaving(true);
      const url = currentItem ? `/api/portfolio/${currentItem.id}` : '/api/portfolio';
      const method = currentItem ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const rawText = await res.text();
      let resData: any = {};
      try {
        resData = rawText ? JSON.parse(rawText) : {};
      } catch {
        resData = {};
      }

      if (!res.ok) {
        toast.error(resData.error || `Failed to save portfolio item (HTTP ${res.status})`);
        return;
      }

      await fetchPortfolio();
      toast.success('Saved successfully!');
      setIsEditing(false);
      setCurrentItem(null);
      reset();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to save portfolio item');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this portfolio item?')) return;
    try {
      const res = await fetch(`/api/portfolio/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const resData = await res.json().catch(() => ({}));
        toast.error(resData.error || 'Failed to delete portfolio item');
        return;
      }
      await fetchPortfolio();
      toast.success('Portfolio item deleted!');
    } catch {
      toast.error('Failed to delete portfolio item');
    }
  };

  const handleEdit = (item: any) => {
    setCurrentItem(item);
    reset({
      title: item.title || '',
      slug: item.slug || '',
      clientName: item.clientName || '',
      projectUrl: item.projectUrl || '',
      featuredImage: item.featuredImage || item.imageUrl || '',
      description: item.description || '',
    });
    setIsEditing(true);
  };

  if (isLoading) return <div>Loading portfolio...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Manage Portfolio</h2>
        {!isEditing && (
          <button
            onClick={() => {
              setCurrentItem(null);
              reset({
                title: '',
                slug: '',
                clientName: '',
                description: '',
                projectUrl: '',
                featuredImage: '',
              });
              setIsEditing(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add Project
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-100 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">{currentItem ? 'Edit Project' : 'Add New Project'}</h3>
            <button onClick={() => setIsEditing(false)} className="text-slate-500 hover:text-slate-700">
              <X className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Title</label>
                <input
                  {...register('title', {
                    required: true,
                    onChange: (e) => {
                      if (!currentItem) {
                        setValue('slug', slugify(e.target.value));
                      }
                    },
                  })}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Slug</label>
                <input
                  {...register('slug', { required: true })}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Client Name</label>
                <input
                  {...register('clientName')}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Project URL</label>
                <input
                  {...register('projectUrl')}
                  placeholder="https://example.com"
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Featured Image</label>
                <div className="mt-1 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="flex-1 w-full">
                    <input
                      {...register('featuredImage')}
                      type="text"
                      placeholder="/uploads/project.jpg or https://..."
                      className="block w-full px-3 py-2 border border-slate-300 rounded-md"
                    />
                  </div>
                  <label className="cursor-pointer bg-slate-100 text-slate-700 px-4 py-2 rounded-md border border-slate-300 hover:bg-slate-200 transition-colors flex items-center shrink-0 w-full sm:w-auto justify-center">
                    {isUploading ? (
                      <div className="w-4 h-4 border-2 border-slate-500 border-t-transparent rounded-full animate-spin mr-2" />
                    ) : (
                      <Upload className="w-4 h-4 mr-2" />
                    )}
                    Upload
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleFileUpload}
                      disabled={isUploading}
                    />
                  </label>
                </div>
                {featuredImage && (
                  <div className="mt-2">
                    <img
                      src={featuredImage}
                      alt="Preview"
                      referrerPolicy="no-referrer"
                      className="h-24 w-auto rounded border border-slate-200 object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Description</label>
                <textarea
                  {...register('description')}
                  rows={4}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Client
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {portfolio.map((p) => (
                  <tr key={p.id}>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">
                      <div className="flex items-center gap-3">
                        {(p.featuredImage || p.imageUrl) && (
                          <img
                            src={p.featuredImage || p.imageUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-9 w-12 rounded object-cover border border-slate-200 shrink-0"
                          />
                        )}
                        <span>{p.title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500">{p.clientName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => handleEdit(p)} className="text-blue-600 hover:text-blue-900 mr-4">
                        <Edit2 className="h-4 w-4 inline" />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:text-red-900">
                        <Trash2 className="h-4 w-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
                {portfolio.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-6 py-4 text-center text-slate-500">
                      No portfolio items found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
