import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Share2, Facebook, Twitter, Linkedin, User } from 'lucide-react';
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

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }
  
  if (error || !post) {
    return (
      <div className="text-center py-24 min-h-[60vh] flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-slate-700 mb-4">{error || 'Post not found'}</h2>
        <Link to="/blog" className="text-blue-600 hover:underline flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Return to Blog
        </Link>
      </div>
    );
  }

  // Generate a reading time estimate based on content word count
  const wordCount = post.content ? post.content.split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Dynamic Hero Banner */}
      <div className="relative w-full h-[400px] md:h-[500px] bg-slate-900 overflow-hidden">
        {post.featuredImage ? (
          <img 
            src={post.featuredImage} 
            alt={post.title} 
            className="w-full h-full object-cover opacity-50"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900 to-indigo-900 opacity-80" />
        )}
        
        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
          <div className="max-w-4xl mx-auto px-4 text-center mt-12">
            <div className="flex items-center justify-center gap-4 text-blue-200 text-sm font-medium mb-4 uppercase tracking-wider">
              <span className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full">
                <Calendar className="h-4 w-4" /> {new Date(post.createdAt).toLocaleDateString()}
              </span>
              <span className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full">
                {readingTime} min read
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6 drop-shadow-lg">
              {post.title}
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 -mt-10 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          {/* Breadcrumb row */}
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-center gap-4">
            <Breadcrumb 
              items={[
                { label: 'Blog', href: '/blog' },
                { label: post.title.length > 30 ? post.title.substring(0, 30) + '...' : post.title }
              ]} 
            />
            <Link to="/blog" className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-2 bg-blue-50 px-3 py-1.5 rounded-full transition-colors">
              <ArrowLeft className="h-4 w-4" /> All Articles
            </Link>
          </div>

          <div className="p-6 md:p-12 lg:px-16 flex flex-col lg:flex-row gap-12">
            {/* Social Share Sidebar */}
            <div className="hidden lg:flex flex-col gap-4 items-center shrink-0 w-12 sticky top-24 h-max">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest rotate-180" style={{ writingMode: 'vertical-rl' }}>Share</span>
              <div className="w-px h-12 bg-slate-200 my-2"></div>
              <button className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-blue-100 hover:text-blue-600 transition-colors shadow-sm"><Facebook className="h-4 w-4" /></button>
              <button className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-blue-100 hover:text-blue-400 transition-colors shadow-sm"><Twitter className="h-4 w-4" /></button>
              <button className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-blue-100 hover:text-blue-700 transition-colors shadow-sm"><Linkedin className="h-4 w-4" /></button>
              <button className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-blue-100 hover:text-blue-500 transition-colors shadow-sm"><Share2 className="h-4 w-4" /></button>
            </div>

            {/* Article Content */}
            <div className="flex-1">
              <article className="prose prose-lg md:prose-xl prose-slate max-w-none text-slate-700 mb-12">
                <div 
                  className="whitespace-pre-wrap leading-relaxed font-serif"
                  style={{ fontSize: '1.15rem' }}
                >
                  {post.content}
                </div>
              </article>

              {/* Mobile Share (Bottom) */}
              <div className="lg:hidden flex items-center justify-center gap-4 py-6 border-t border-b border-slate-100 mb-10">
                <span className="text-sm font-bold text-slate-500 mr-2">SHARE:</span>
                <button className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-blue-100 hover:text-blue-600"><Facebook className="h-4 w-4" /></button>
                <button className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-blue-100 hover:text-blue-400"><Twitter className="h-4 w-4" /></button>
                <button className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-blue-100 hover:text-blue-700"><Linkedin className="h-4 w-4" /></button>
              </div>

              {/* Author Bio Box */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 shadow-sm">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 shrink-0">
                  <User className="w-10 h-10" />
                </div>
                <div className="text-center sm:text-left">
                  <h3 className="text-xl font-bold text-slate-900 mb-1">Whiz Technologies Editor</h3>
                  <p className="text-blue-600 text-sm font-medium mb-3">Content Team</p>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    We share insights, updates, and expert opinions on technology, software development, digital marketing, and the latest digital trends in Bangladesh and beyond.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

