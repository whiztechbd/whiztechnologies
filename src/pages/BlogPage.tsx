import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Clock,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';

interface BlogPostItem {
  id: number;
  categoryId?: number | null;
  category?: string | null;
  authorId?: number | null;
  title: string;
  slug: string;
  content?: string | null;
  featuredImage?: string | null;
  imageUrl?: string | null;
  status?: string | null;
  metaDescription?: string | null;
  publishedAt?: string | null;
  createdAt?: string | null;
}

interface BlogCategory {
  id: number;
  name: string;
  slug: string;
}

function ArticleMediaFrame({
  imageUrl,
  title,
  aspectClass = 'aspect-[16/10]',
}: {
  imageUrl?: string | null;
  title: string;
  aspectClass?: string;
}) {
  const [hasError, setHasError] = useState(false);
  const showImage = Boolean(imageUrl && imageUrl.trim().length > 0 && !hasError);

  return (
    <div className={`relative w-full ${aspectClass} overflow-hidden bg-slate-900`}>
      {showImage ? (
        <img
          src={imageUrl as string}
          alt={title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 flex items-center justify-center">
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl border border-white/15 bg-white/5 text-blue-400 flex items-center justify-center">
            <BookOpen className="w-5 h-5 sm:w-7 sm:h-7" />
          </div>
        </div>
      )}
    </div>
  );
}

function getReadTimeMinutes(content?: string | null): number {
  if (!content) return 1;
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function getExcerpt(post: BlogPostItem): string {
  if (post.metaDescription && post.metaDescription.trim()) {
    return post.metaDescription.trim();
  }
  if (post.content && post.content.trim()) {
    const cleaned = post.content.replace(/[#*`_~[\]]/g, '').trim();
    return cleaned.length > 150 ? `${cleaned.slice(0, 150)}...` : cleaned;
  }
  return 'Read the full guide for practical engineering insights and business updates.';
}

function formatPostDate(dateStr?: string | null): string {
  if (!dateStr) return 'Recent';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return 'Recent';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const fetchBlogData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [postsRes, catsRes] = await Promise.all([
        fetch('/api/blog/posts'),
        fetch('/api/blog/categories'),
      ]);

      if (!postsRes.ok) {
        throw new Error('Could not load articles right now.');
      }

      const postsData = await postsRes.json();
      const catsData = catsRes.ok ? await catsRes.json() : [];

      const published = Array.isArray(postsData)
        ? postsData
            .filter((p: BlogPostItem) => !p.status || p.status === 'published')
            .sort((a: BlogPostItem, b: BlogPostItem) => {
              const dateA = new Date(a.publishedAt || a.createdAt || 0).getTime();
              const dateB = new Date(b.publishedAt || b.createdAt || 0).getTime();
              return dateB - dateA;
            })
        : [];

      setPosts(published);
      setCategories(Array.isArray(catsData) ? catsData : []);
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to load blog articles.');
      setPosts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogData();
  }, [fetchBlogData]);

  const categoryNameMap = useMemo(() => {
    const map = new Map<number, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const availableCategories = useMemo(() => {
    const usedIds = new Set(posts.map((p) => p.categoryId).filter(Boolean));
    return categories.filter((c) => usedIds.has(c.id));
  }, [categories, posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        (post.metaDescription || '').toLowerCase().includes(q) ||
        (post.content || '').toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === 'all' ||
        (selectedCategory === 'quick' && getReadTimeMinutes(post.content) <= 3) ||
        String(post.categoryId || '') === selectedCategory;

      return matchesQuery && matchesCategory;
    });
  }, [posts, searchQuery, selectedCategory]);

  const hasActiveFilter = searchQuery.trim().length > 0 || selectedCategory !== 'all';
  const showFeaturedRow = !hasActiveFilter && filteredPosts.length >= 3;
  const remainingCount = showFeaturedRow ? filteredPosts.length - 1 : filteredPosts.length;
  const gridColClass =
    remainingCount === 2 ? 'md:col-span-6 lg:col-span-6' : 'md:col-span-6 lg:col-span-4';

  const getPostImage = (post: BlogPostItem) => post.featuredImage || post.imageUrl;

  const getPostCategoryLabel = (post: BlogPostItem) => {
    if (post.category) return post.category;
    if (post.categoryId && categoryNameMap.has(post.categoryId)) {
      return categoryNameMap.get(post.categoryId);
    }
    return 'Editorial';
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Blog' }]} />

      {/* Architectural Dark Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 md:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8">
            <div className="max-w-2xl">
              <p className="text-[11px] sm:text-xs font-semibold tracking-wider text-blue-400 uppercase mb-2 sm:mb-3">
                Insights &amp; Engineering Journal
              </p>
              <h1
                className="font-extrabold tracking-tight text-white leading-[1.1] text-balance"
                style={{ fontSize: 'clamp(1.65rem, 3.5vw, 3.125rem)' }}
              >
                Practical Guides on Software, SaaS &amp; Digital Commerce
              </h1>
              <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Engineering tutorials, e-commerce growth strategies, and product updates from the
                Whiz Technologies team in Dhaka.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <Link
                to="/services"
                className="h-11 px-4 sm:px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <span>Our Services</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                to="/contact"
                className="h-11 px-4 sm:px-5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors"
              >
                Contact Team
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 md:pt-10">
        {/* Search & Filter Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 pb-5 sm:pb-8 border-b border-slate-200/80">
          <div className="relative w-full md:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search blog articles"
              className="w-full h-11 sm:h-10 pl-10 pr-10 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between md:justify-end gap-2.5 sm:gap-4">
            <div className="w-full sm:w-auto overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-max sm:w-auto">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3 min-h-[38px] sm:min-h-0 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    selectedCategory === 'all'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  All Articles
                </button>
                {availableCategories.length > 0 ? (
                  availableCategories.map((cat) => {
                    const active = selectedCategory === String(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(String(cat.id))}
                        className={`px-3 min-h-[38px] sm:min-h-0 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? 'bg-white text-slate-950 shadow-xs'
                            : 'text-slate-600 hover:text-slate-950'
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('quick')}
                    className={`px-3 min-h-[38px] sm:min-h-0 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      selectedCategory === 'quick'
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    Quick Reads (≤3m)
                  </button>
                )}
              </div>
            </div>

            {!isLoading && !loadError && (
              <span className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap px-0.5">
                {filteredPosts.length} of {posts.length} articles
              </span>
            )}
          </div>
        </div>

        {/* Articles Grid */}
        <div className="pt-5 sm:pt-8">
          {isLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse"
                >
                  <div className="aspect-[16/10] bg-slate-200" />
                  <div className="p-3.5 sm:p-6 space-y-2.5 sm:space-y-3">
                    <div className="h-3 w-24 bg-slate-200 rounded" />
                    <div className="h-4 sm:h-6 w-3/4 bg-slate-200 rounded" />
                    <div className="h-3 sm:h-4 w-full bg-slate-100 rounded" />
                    <div className="pt-3 sm:pt-4 border-t border-slate-100 flex justify-between items-center">
                      <div className="h-4 w-16 bg-slate-200 rounded" />
                      <div className="h-8 w-16 bg-slate-200 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 sm:p-10 text-center max-w-lg mx-auto">
              <p className="text-base font-bold text-slate-950">Unable to load articles</p>
              <p className="mt-1.5 text-sm text-slate-600">{loadError}</p>
              <button
                type="button"
                onClick={fetchBlogData}
                className="mt-5 h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 sm:p-12 text-center max-w-lg mx-auto">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-base font-bold text-slate-950">No matching articles found</p>
              <p className="mt-1.5 text-sm text-slate-600">
                {hasActiveFilter
                  ? 'Try clearing your search keywords or changing category filters.'
                  : 'Check back soon for new engineering guides and product updates.'}
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="mt-5 h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-12 gap-3 sm:gap-6">
              {filteredPosts.map((post, index) => {
                const readMins = getReadTimeMinutes(post.content);
                const dateLabel = formatPostDate(post.publishedAt || post.createdAt);
                const categoryLabel = getPostCategoryLabel(post);
                const isFeaturedLead = showFeaturedRow && index === 0;

                if (isFeaturedLead) {
                  return (
                    <article
                      key={post.id}
                      className="col-span-2 md:col-span-12 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 overflow-hidden group hover:border-slate-300 transition-colors"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-12">
                        <Link to={`/blog/${post.slug}`} className="lg:col-span-6 block">
                          <ArticleMediaFrame
                            imageUrl={getPostImage(post)}
                            title={post.title}
                            aspectClass="aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[320px]"
                          />
                        </Link>

                        <div className="lg:col-span-6 p-4 sm:p-8 lg:p-10 flex flex-col justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs text-slate-500 mb-2.5 sm:mb-4 tabular-nums">
                              <span className="font-semibold text-blue-600">{categoryLabel}</span>
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                {dateLabel}
                              </span>
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                {readMins} min read
                              </span>
                            </div>

                            <h2 className="text-lg sm:text-3xl font-extrabold text-slate-950 tracking-tight leading-snug">
                              <Link
                                to={`/blog/${post.slug}`}
                                className="hover:text-blue-600 transition-colors"
                              >
                                {post.title}
                              </Link>
                            </h2>

                            <p className="mt-2 sm:mt-3 text-xs sm:text-base text-slate-600 leading-relaxed line-clamp-3">
                              {getExcerpt(post)}
                            </p>
                          </div>

                          <div className="mt-5 sm:mt-8 pt-4 sm:pt-6 border-t border-slate-100 flex items-center justify-between gap-4">
                            <span className="text-xs font-semibold text-slate-600">
                              Whiz Editorial Team
                            </span>

                            <Link
                              to={`/blog/${post.slug}`}
                              className="h-11 sm:h-10 px-4 sm:px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                            >
                              <span>Read Article</span>
                              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                return (
                  <article
                    key={post.id}
                    className={`col-span-1 ${gridColClass} bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col group hover:border-slate-300 transition-colors`}
                  >
                    <Link to={`/blog/${post.slug}`} className="block">
                      <ArticleMediaFrame
                        imageUrl={getPostImage(post)}
                        title={post.title}
                        aspectClass="aspect-[16/10]"
                      />
                    </Link>

                    <div className="p-3.5 sm:p-6 flex flex-col flex-grow">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] sm:text-xs text-slate-500 mb-2 tabular-nums">
                        <span className="font-semibold text-blue-600 truncate max-w-[90px] sm:max-w-none">
                          {categoryLabel}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span>{readMins} min read</span>
                      </div>

                      <h2 className="text-sm sm:text-xl font-bold text-slate-950 tracking-tight leading-snug">
                        <Link
                          to={`/blog/${post.slug}`}
                          className="hover:text-blue-600 transition-colors line-clamp-2"
                        >
                          {post.title}
                        </Link>
                      </h2>

                      <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 sm:line-clamp-3 flex-grow">
                        {getExcerpt(post)}
                      </p>

                      <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                        <span className="text-[11px] sm:text-xs font-medium text-slate-400 tabular-nums">
                          {dateLabel}
                        </span>

                        <Link
                          to={`/blog/${post.slug}`}
                          className="w-full sm:w-auto h-9 px-3 sm:px-3.5 rounded-lg bg-slate-100 group-hover:bg-slate-950 text-slate-900 group-hover:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                        >
                          <span>Read</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
