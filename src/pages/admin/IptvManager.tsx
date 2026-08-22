import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/auth';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';

export default function IptvManager() {
  const [packages, setPackages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPackage, setCurrentPackage] = useState<any>(null);
  const { token: storeToken } = useAuthStore();
  const token = storeToken || localStorage.getItem('token');
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      const res = await fetch('/api/iptv/packages');
      const data = await res.json().catch(() => []);
      setPackages(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch packages', error);
      setPackages([]);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: any) => {
    try {
      const url = currentPackage ? `/api/iptv/packages/${currentPackage.id}` : '/api/iptv/packages';
      const method = currentPackage ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      
      const resData = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(resData.error || 'Failed to save package');
      
      await fetchPackages();
      toast.success('Saved successfully!');
      setIsEditing(false);
      setCurrentPackage(null);
      reset();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save package');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this package?')) return;
    try {
      const res = await fetch(`/api/iptv/packages/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchPackages();
      toast.success('Saved successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete package');
    }
  };

  const handleEdit = (pkg: any) => {
    setCurrentPackage(pkg);
    reset(pkg);
    setIsEditing(true);
  };

  if (isLoading) return <div>Loading IPTV packages...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Manage IPTV Packages</h2>
        {!isEditing && (
          <button 
            onClick={() => {
              setCurrentPackage(null);
              reset({ name: '', durationMonths: 1, price: 0, originalPrice: 0, description: '', features: '', status: 'active' });
              setIsEditing(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add Package
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-100 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">{currentPackage ? 'Edit Package' : 'Add New Package'}</h3>
            <button onClick={() => setIsEditing(false)} className="text-slate-500 hover:text-slate-700">
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Package Name</label>
                <input {...register('name', { required: true })} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Duration (Months)</label>
                <input type="number" {...register('durationMonths', { valueAsNumber: true, required: true })} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Price (৳)</label>
                <input type="number" step="0.01" {...register('price', { valueAsNumber: true, required: true })} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Original Price (৳)</label>
                <input type="number" step="0.01" {...register('originalPrice', { valueAsNumber: true })} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Status</label>
                <select {...register('status')} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Description</label>
                <input {...register('description')} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Features (JSON Array format for now)</label>
                <input {...register('features')} placeholder='["4K Streaming", "Unlimited Devices"]' className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save Package</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Package</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Duration</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {packages.map((p) => (
                <tr key={p.id}>
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">{p.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-500">{p.durationMonths} Months</td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-900">৳{Number(p.price || 0).toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${p.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {p.status}
                    </span>
                  </td>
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
              {packages.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-slate-500">No IPTV packages found.</td>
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
