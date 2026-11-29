import toast from 'react-hot-toast';
import { ChangeEvent, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, X, Upload } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../../store/auth';

export default function ClientsManager() {
  const navigate = useNavigate();
  const [clients, setClients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentClient, setCurrentClient] = useState<any>(null);
  const { token: storeToken, logout } = useAuthStore();
  const token = storeToken || localStorage.getItem('token');
  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      name: '',
      logoUrl: '',
      websiteUrl: '',
      sortOrder: 0,
    },
  });

  const logoUrl = watch('logoUrl');

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const res = await fetch('/api/clients', { cache: 'no-store' });
      const data = await res.json().catch(() => []);
      setClients(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch clients', error);
      setClients([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnauthorized = () => {
    toast.error('Session expired. Please sign in again.');
    logout();
    navigate('/login');
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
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

      if (res.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || 'Failed to upload logo');
        return;
      }

      setValue('logoUrl', data.url, {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      });
      toast.success('Logo uploaded! Click Save Client to save.');
    } catch {
      toast.error('Failed to upload logo');
    } finally {
      setIsUploading(false);
    }
  };

  const onSubmit = async (data: any) => {
    const name = String(data.name || '').trim();
    const cleanLogoUrl = String(data.logoUrl || '').trim();

    if (!name) {
      toast.error('Please enter a client name');
      return;
    }
    if (!cleanLogoUrl) {
      toast.error('Please upload a logo or paste a valid logo URL');
      return;
    }

    const payload = {
      name,
      logoUrl: cleanLogoUrl,
      websiteUrl: data.websiteUrl ? String(data.websiteUrl).trim() : '',
      sortOrder: Number.isFinite(Number(data.sortOrder)) ? Number(data.sortOrder) : 0,
    };

    try {
      setIsSaving(true);
      const url = currentClient ? `/api/clients/${currentClient.id}` : '/api/clients';
      const method = currentClient ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        handleUnauthorized();
        return;
      }

      const resData = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(resData.error || 'Failed to save client');
        return;
      }

      await fetchClients();
      toast.success('Client saved successfully!');
      setIsEditing(false);
      setCurrentClient(null);
      reset({ name: '', logoUrl: '', websiteUrl: '', sortOrder: 0 });
    } catch {
      toast.error('Failed to save client');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this client?')) return;
    try {
      const res = await fetch(`/api/clients/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) {
        const resData = await res.json().catch(() => ({}));
        toast.error(resData.error || 'Failed to delete client');
        return;
      }
      await fetchClients();
      toast.success('Client deleted successfully!');
    } catch {
      toast.error('Failed to delete client');
    }
  };

  const handleEdit = (client: any) => {
    setCurrentClient(client);
    reset({
      name: client.name || '',
      logoUrl: client.logoUrl || '',
      websiteUrl: client.websiteUrl || '',
      sortOrder: Number.isFinite(Number(client.sortOrder)) ? Number(client.sortOrder) : 0,
    });
    setIsEditing(true);
  };

  if (isLoading) return <div>Loading clients...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Manage Clients (Logos)</h2>
        {!isEditing && (
          <button
            onClick={() => {
              setCurrentClient(null);
              reset({ name: '', logoUrl: '', websiteUrl: '', sortOrder: 0 });
              setIsEditing(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add Client
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-100 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">{currentClient ? 'Edit Client' : 'Add New Client'}</h3>
            <button onClick={() => setIsEditing(false)} className="text-slate-500 hover:text-slate-700">
              <X className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Client Name</label>
                <input
                  {...register('name', { required: true })}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Client Logo (Upload or URL)</label>
                <div className="mt-1 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="flex-1 w-full">
                    <input
                      {...register('logoUrl')}
                      type="text"
                      placeholder="https://example.com/logo.png or upload"
                      className="block w-full px-3 py-2 border border-slate-300 rounded-md"
                    />
                  </div>
                  <label className="cursor-pointer bg-slate-100 text-slate-700 px-4 py-2 rounded-md border border-slate-300 hover:bg-slate-200 transition-colors flex items-center shrink-0 w-full sm:w-auto justify-center">
                    {isUploading ? (
                      <div className="w-4 h-4 border-2 border-slate-500 border-t-transparent rounded-full animate-spin mr-2" />
                    ) : (
                      <Upload className="w-4 h-4 mr-2" />
                    )}
                    {isUploading ? 'Uploading...' : 'Upload'}
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleFileUpload}
                      disabled={isUploading}
                    />
                  </label>
                </div>
                {logoUrl && (
                  <div className="mt-2">
                    <img
                      src={logoUrl}
                      alt="Preview"
                      referrerPolicy="no-referrer"
                      className="h-20 w-auto rounded border border-slate-200 object-contain bg-slate-50 p-1"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Website URL (Optional)</label>
                <input
                  {...register('websiteUrl')}
                  type="text"
                  placeholder="https://example.com"
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Sort Order</label>
                <input
                  type="number"
                  {...register('sortOrder', { valueAsNumber: true })}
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
                disabled={isSaving || isUploading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save Client'}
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Logo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Sort Order</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {clients.map((c) => (
                  <tr key={c.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {c.logoUrl ? (
                        <img
                          src={c.logoUrl}
                          alt={c.name}
                          referrerPolicy="no-referrer"
                          className="h-12 w-auto max-w-[140px] object-contain bg-slate-50 p-1 rounded border border-slate-100"
                        />
                      ) : (
                        <span className="text-slate-400 italic">No Logo</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-slate-900">{c.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-700 tabular-nums">
                      {c.sortOrder || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => handleEdit(c)} className="text-blue-600 hover:text-blue-900 mr-4">
                        <Edit2 className="h-4 w-4 inline" />
                      </button>
                      <button onClick={() => handleDelete(c.id)} className="text-red-600 hover:text-red-900">
                        <Trash2 className="h-4 w-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
                {clients.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-4 text-center text-slate-500">No clients found.</td>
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
