import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/auth';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';

export default function BlogManager() {
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPost, setCurrentPost] = useState<any>(null);
  const { token: storeToken } = useAuthStore();
  const token = storeToken || localStorage.getItem('token');
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await fetch('/api/blog/posts');
      const data = await res.json().catch(() => []);
      setPosts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch posts', error);
      setPosts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: any) => {
    try {
      const url = currentPost ? `/api/blog/posts/${currentPost.id}` : '/api/blog/posts';
      const method = currentPost ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      
      const resData = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(resData.error || 'Failed to save post');
      
      await fetchPosts();
      toast.success('Saved successfully!');
      setIsEditing(false);
      setCurrentPost(null);
      reset();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save post');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
      const res = await fetch(`/api/blog/posts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchPosts();
      toast.success('Saved successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete post');
    }
  };

  const handleEdit = (post: any) => {
    setCurrentPost(post);
    reset(post);
    setIsEditing(true);
  };

  if (isLoading) return <div>Loading blog posts...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Manage Blog</h2>
        {!isEditing && (
          <button 
            onClick={() => {
              setCurrentPost(null);
              reset({ title: '', slug: '', content: '', status: 'draft', seoTitle: '', metaDescription: '' });
              setIsEditing(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add Post
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-100 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">{currentPost ? 'Edit Post' : 'Add New Post'}</h3>
            <button onClick={() => setIsEditing(false)} className="text-slate-500 hover:text-slate-700">
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Title</label>
                <input {...register('title', { required: true })} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Slug</label>
                <input {...register('slug', { required: true })} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Status</label>
                <select {...register('status')} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Content</label>
                <textarea {...register('content')} rows={8} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-sm"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">SEO Title</label>
                <input {...register('seoTitle')} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Meta Description</label>
                <input {...register('metaDescription')} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save Post</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {posts.map((p) => (
                <tr key={p.id}>
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">{p.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${p.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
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
              {posts.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-4 text-center text-slate-500">No posts found.</td>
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
