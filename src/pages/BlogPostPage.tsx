import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';

export default function BlogPostPage() {
  const { slug } = useParams();
  const [post, setPost] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/blog/posts/${slug}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Post not found');
        return res.json();
      })
      .then(data => setPost(data))
      .catch(err => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [slug]);

  if (isLoading) return <div className="text-center py-24">Loading...</div>;
  if (error || !post) return <div className="text-center py-24 text-red-500">{error || 'Post not found'}</div>;

  return (
    <div className="bg-white min-h-screen">
      <Breadcrumb 
        items={[
          { label: 'Blog', href: '/blog' },
          { label: post.title }
        ]} 
      />
      <div className="max-w-3xl mx-auto px-4 py-12">
        <Link to="/blog" className="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-8 font-medium">
          <ArrowLeft className="h-4 w-4" /> Back to Blog
        </Link>
        
        <header className="mb-12 border-b border-slate-100 pb-8">
          <div className="flex items-center text-sm text-slate-500 mb-4 gap-2">
            <Calendar className="h-4 w-4" />
            {new Date(post.createdAt).toLocaleDateString()}
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 leading-tight">
            {post.title}
          </h1>
        </header>

        <div className="prose prose-lg prose-blue max-w-none text-slate-700">
          {/* Note: Ideally use a markdown parser or HTML sanitizer here in production */}
          <div className="whitespace-pre-wrap">{post.content}</div>
        </div>
      </div>
    </div>
  );
}
