import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, BookOpen, Clock, Tag, Sparkles } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';

export default function BlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/blog/posts')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setPosts(data.filter((p: any) => p.status === 'published'));
        } else {
          setPosts([]);
        }
      })
      .catch((err) => {
        console.error("Failed to load blog posts:", err);
        setPosts([]);
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <Breadcrumb 
        items={[
          { label: 'Blog' }
        ]} 
      />
      {/* Header */}
      <div className="bg-slate-900 pt-16 pb-24 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
           <div className="absolute w-[600px] h-[600px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-500 rounded-full blur-[120px] mix-blend-screen"></div>
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-medium text-sm mb-6">
            <Sparkles className="h-4 w-4" /> Latest Updates
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">Insights & <span className="text-blue-400">News</span></h1>
          <p className="text-xl md:text-2xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Discover technology trends, expert advice, and updates from the Whiz Technologies team.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-10 relative z-20">
        {isLoading ? (
          <div className="text-center py-24 bg-white rounded-3xl shadow-sm border border-slate-100">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-500 font-medium">Loading articles...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, index) => (
              <div key={post.id} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden group hover:shadow-xl hover:-translate-y-2 transition-all duration-300 flex flex-col">
                <Link to={`/blog/${post.slug}`} className="block aspect-[16/9] relative bg-slate-100 overflow-hidden">
                  {post.imageUrl ? (
                    <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${index % 2 === 0 ? 'from-blue-500 to-indigo-500' : 'from-indigo-500 to-purple-500'} group-hover:scale-105 transition-transform duration-500`}>
                      <BookOpen className="h-16 w-16 text-white/50" />
                    </div>
                  )}
                  {post.category && (
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-slate-900 text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                      <Tag className="w-3 h-3" /> {post.category}
                    </div>
                  )}
                </Link>
                <div className="p-8 flex flex-col flex-grow">
                  <div className="flex flex-wrap items-center text-sm font-medium text-slate-500 mb-4 gap-4">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-slate-400" />
                      {Math.max(1, Math.ceil((post.content?.length || 0) / 1000))} min read
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-4 group-hover:text-blue-600 transition-colors line-clamp-2">
                    <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  <p className="text-slate-600 mb-8 line-clamp-3 leading-relaxed flex-grow">
                    {post.metaDescription || (post.content ? post.content.substring(0, 150).replace(/[#*`_~\[\]]/g, '') + '...' : 'Read the full article to learn more about this topic and discover valuable insights.')}
                  </p>
                  
                  <div className="pt-6 border-t border-slate-100 mt-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs uppercase">
                        {post.authorId ? 'A' : 'WT'}
                      </div>
                      <span className="text-sm font-bold text-slate-900">Whiz Team</span>
                    </div>
                    
                    <Link to={`/blog/${post.slug}`} className="text-blue-600 font-bold hover:text-blue-700 flex items-center gap-1 group/link">
                      Read <ArrowRight className="h-4 w-4 group-hover/link:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
            
            {posts.length === 0 && (
              <div className="col-span-full text-center py-24 bg-white rounded-3xl shadow-sm border border-slate-100">
                <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-slate-900 mb-2">No articles found</h3>
                <p className="text-slate-500">Check back later for new insights and updates.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
