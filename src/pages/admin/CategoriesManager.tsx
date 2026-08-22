import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Tag, Save, X } from 'lucide-react';
import { useAuthStore } from '../../store/auth';

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
}

export default function CategoriesManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<Partial<Category>>({});
  const [errorMsg, setErrorMsg] = useState('');
  const { token: storeToken } = useAuthStore();
  const token = storeToken || localStorage.getItem('token');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/shop/categories');
      const data = await res.text().then(t => t ? JSON.parse(t) : []);
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!currentCategory.name || !currentCategory.slug) {
      setErrorMsg('Name and Slug are required');
      return;
    }
    try {
      const isNew = !currentCategory.id;
      const url = isNew ? '/api/shop/categories' : `/api/shop/categories/${currentCategory.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(currentCategory)
      });
      
      const data = await res.text().then(t => t ? JSON.parse(t) : {});
      if (!res.ok) throw new Error(data.error || 'Failed to save');
      
      setIsEditing(false);
      setCurrentCategory({});
      setErrorMsg('');
      fetchCategories();
    } catch (error: any) {
      setErrorMsg(error.message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
      const res = await fetch(`/api/shop/categories/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete');
      fetchCategories();
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  if (isEditing) {
    return (
      <div className="max-w-2xl bg-white p-6 rounded-lg shadow-sm">
        <h2 className="text-xl font-bold mb-4">{currentCategory.id ? 'Edit Category' : 'New Category'}</h2>
        
        {errorMsg && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">{errorMsg}</div>}
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input 
              type="text" 
              value={currentCategory.name || ''} 
              onChange={e => setCurrentCategory({...currentCategory, name: e.target.value})}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Slug</label>
            <input 
              type="text" 
              value={currentCategory.slug || ''} 
              onChange={e => setCurrentCategory({...currentCategory, slug: e.target.value})}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea 
              value={currentCategory.description || ''} 
              onChange={e => setCurrentCategory({...currentCategory, description: e.target.value})}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
          </div>
        </div>

        <div className="mt-6 flex gap-4">
          <button onClick={handleSave} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Save className="w-4 h-4 mr-2" /> Save Category
          </button>
          <button onClick={() => setIsEditing(false)} className="flex items-center px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50">
            <X className="w-4 h-4 mr-2" /> Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Tag className="w-6 h-6 text-blue-600" />
          Product Categories
        </h1>
        <button 
          onClick={() => { setCurrentCategory({}); setIsEditing(true); }}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" /> Add Category
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Slug</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{cat.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{cat.slug}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button onClick={() => { setCurrentCategory(cat); setIsEditing(true); }} className="text-blue-600 hover:text-blue-900 mr-4">
                    <Edit2 className="w-4 h-4 inline" />
                  </button>
                  <button onClick={() => handleDelete(cat.id)} className="text-red-600 hover:text-red-900">
                    <Trash2 className="w-4 h-4 inline" />
                  </button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-4 text-center text-slate-500">No categories found.</td>
              </tr>
            )}
          </tbody>
        </table>
          </div>
      </div>
    </div>
  );
}
