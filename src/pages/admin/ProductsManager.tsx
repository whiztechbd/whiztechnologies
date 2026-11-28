import toast from 'react-hot-toast';
import { useState, useEffect, ChangeEvent } from 'react';
import { useAuthStore } from '../../store/auth';
import { Plus, Edit2, Trash2, X, Upload } from 'lucide-react';
import { useForm } from 'react-hook-form';

export default function ProductsManager() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<any>(null);
  const { token: storeToken } = useAuthStore();
  const token = storeToken || localStorage.getItem('token');
  const { register, handleSubmit, reset, setValue, watch } = useForm();
  
  const featuredImage = watch('featuredImage');
  const isDigital = watch('isDigital');

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/shop/categories');
      const data = await res.json().catch(() => []);
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch categories', error);
      setCategories([]);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/shop/products', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      const data = await res.json().catch(() => []);
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch products', error);
      setProducts([]);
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
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.text().then(t => t ? JSON.parse(t) : {});
      if (!res.ok) throw new Error(data.error);
      
      setValue('featuredImage', data.url);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const onSubmit = async (data: any) => {
    try {
      const url = currentProduct ? `/api/shop/products/${currentProduct.id}` : '/api/shop/products';
      const method = currentProduct ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      
      const resData = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(resData.error || 'Failed to save product');
      
      await fetchProducts();
      toast.success('Saved successfully!');
      setIsEditing(false);
      setCurrentProduct(null);
      reset();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save product');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/shop/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchProducts();
      toast.success('Saved successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete product');
    }
  };

  const handleEdit = (product: any) => {
    setCurrentProduct(product);
    reset(product);
    setIsEditing(true);
  };

  if (isLoading) return <div>Loading products...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Manage Products</h2>
        {!isEditing && (
          <button 
            onClick={() => {
              setCurrentProduct(null);
              reset({
                name: '',
                slug: '',
                sku: '',
                categoryId: '',
                price: 0,
                salePrice: 0,
                stock: 0,
                shortDescription: '',
                isDigital: false,
                digitalDeliveryUrl: '',
                digitalDeliveryNote: '',
                status: 'published',
              });
              setIsEditing(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add Product
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-100 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">{currentProduct ? 'Edit Product' : 'Add New Product'}</h3>
            <button onClick={() => setIsEditing(false)} className="text-slate-500 hover:text-slate-700">
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Name</label>
                <input {...register('name', { required: true })} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Category</label>
                <select {...register('categoryId', { valueAsNumber: true })} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md">
                  <option value="">Select a category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Slug</label>
                <input {...register('slug', { required: true })} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">SKU</label>
                <input {...register('sku')} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Regular Price (৳)</label>
                <input type="number" step="0.01" {...register('price', { valueAsNumber: true, required: true })} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Sale Price (৳)</label>
                <input type="number" step="0.01" {...register('salePrice', { valueAsNumber: true })} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Stock Quantity</label>
                <input type="number" {...register('stock', { valueAsNumber: true })} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Status</label>
                <select {...register('status')} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md">
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
              </div>
              <div className="flex items-center mt-6">
                <input type="checkbox" id="isDigital" {...register('isDigital')} className="h-4 w-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500" />
                <label htmlFor="isDigital" className="ml-2 block text-sm font-medium text-slate-700">
                  Digital Product (No Shipping)
                </label>
              </div>
              {isDigital && (
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-blue-50/70 border border-blue-200/80">
                  <div>
                    <label className="block text-sm font-medium text-slate-800">
                      Digital Download / Access URL
                    </label>
                    <input
                      {...register('digitalDeliveryUrl')}
                      type="url"
                      placeholder="https://drive.google.com/... or /downloads/package.zip"
                      className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md bg-white text-sm"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Unlocked in buyer&apos;s Account Vault once order payment is marked Paid.
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800">
                      License Key / Delivery Instructions
                    </label>
                    <textarea
                      {...register('digitalDeliveryNote')}
                      rows={2}
                      placeholder="Paste setup guide, license instructions, or activation notes..."
                      className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md bg-white text-sm"
                    />
                  </div>
                </div>
              )}
              <div className="lg:col-span-3">
                <label className="block text-sm font-medium text-slate-700">Product Image (Featured)</label>
                <div className="mt-1 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="flex-1 w-full">
                    <input {...register('featuredImage')} type="text" placeholder="/uploads/product.jpg" className="block w-full px-3 py-2 border border-slate-300 rounded-md" />
                  </div>
                  <label className="cursor-pointer bg-slate-100 text-slate-700 px-4 py-2 rounded-md border border-slate-300 hover:bg-slate-200 transition-colors flex items-center shrink-0 w-full sm:w-auto justify-center">
                    {isUploading ? (
                      <div className="w-4 h-4 border-2 border-slate-500 border-t-transparent rounded-full animate-spin mr-2"></div>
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
                    <img src={featuredImage} alt="Preview" className="h-24 w-auto rounded border border-slate-200 object-cover" />
                  </div>
                )}
              </div>
              <div className="lg:col-span-3">
                <label className="block text-sm font-medium text-slate-700">Short Description</label>
                <textarea {...register('shortDescription')} rows={2} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md"></textarea>
              </div>
              <div className="lg:col-span-3">
                <label className="block text-sm font-medium text-slate-700">Full Description</label>
                <textarea {...register('description')} rows={4} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md"></textarea>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save Product</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 shrink-0">
                        {p.featuredImage ? (
                          <img className="h-10 w-10 rounded-md object-cover" src={p.featuredImage} alt="" />
                        ) : (
                          <div className="h-10 w-10 rounded-md bg-slate-200 flex items-center justify-center text-slate-500 font-bold">
                            {p.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="ml-4">
                        <div className="font-medium text-slate-900">{p.name}</div>
                        <div className="text-xs text-slate-500">SKU: {p.sku || 'N/A'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700">
                    {categories.find(c => c.id === p.categoryId)?.name || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700">
                    ৳{Number(p.price || 0).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700">
                    {p.stock}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${p.status === 'published' ? 'bg-green-100 text-green-800' : 
                        p.status === 'out_of_stock' ? 'bg-red-100 text-red-800' : 
                        'bg-yellow-100 text-yellow-800'}`}>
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
              {products.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-slate-500">No products found.</td>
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
