import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Clock,
  Facebook,
  Linkedin,
  Share2,
  Twitter,
  User,
} from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import toast from 'react-hot-toast';

interface BlogPostItem {
  id: number;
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

function getReadTimeMinutes(content?: string | null): number {
  if (!content) return 1;
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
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

export default function BlogPostPage() {
  const { slug } = useParams();
  const [post, setPost] = useState<BlogPostItem | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<BlogPostItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    setImageFailed(false);

    fetch(`/api/blog/posts/${slug}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Article not found');
        return res.json();
      })
      .then((data) => {
        setPost(data);
        return fetch('/api/blog/posts')
          .then((r) => (r.ok ? r.json() : []))
          .then((all) => {
            if (Array.isArray(all)) {
              const others = all
                .filter(
                  (p: BlogPostItem) =>
                    p.slug !== slug && (!p.status || p.status === 'published')
                )
                .slice(0, 3);
              setRelatedPosts(others);
            }
          })
          .catch(() => setRelatedPosts([]));
      })
      .catch((err) => setError(err?.message || 'Article not found'))
      .finally(() => setIsLoading(false));
  }, [slug]);

  const handleNativeShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: post?.title, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Article link copied to clipboard');
      }
    } catch {
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Article link copied to clipboard');
      } catch {
        toast.error('Could not copy article link');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="bg-slate-50 min-h-screen pb-20">
        <div className="bg-slate-950 border-b border-slate-800 py-8 sm:py-14">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse space-y-4">
            <div className="h-4 w-28 bg-slate-800 rounded" />
            <div className="h-9 sm:h-11 w-4/5 bg-slate-800 rounded" />
            <div className="h-4 w-48 bg-slate-800 rounded" />
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 animate-pulse space-y-6">
          <div className="aspect-[16/9] bg-slate-200 rounded-xl sm:rounded-2xl" />
          <div className="h-72 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80" />
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="bg-slate-50 min-h-screen py-16 sm:py-24 px-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 text-center">
          <h1 className="text-xl font-bold text-slate-950">Article Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            {error || 'The requested article could not be located.'}
          </p>
          <Link
            to="/blog"
            className="mt-6 h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Articles</span>
          </Link>
        </div>
      </div>
    );
  }

  const readingTime = getReadTimeMinutes(post.content);
  const dateLabel = formatPostDate(post.publishedAt || post.createdAt);
  const featuredImage = post.featuredImage || post.imageUrl;
  const showFeaturedImage = Boolean(featuredImage && featuredImage.trim().length > 0 && !imageFailed);
  const encodedUrl = typeof window !== 'undefined' ? encodeURIComponent(window.location.href) : '';
  const encodedTitle = encodeURIComponent(post.title);

  return (
    <div className="bg-slate-50 min-h-screen pb-16 sm:pb-24">
      <Breadcrumb
        items={[
          { label: 'Blog', href: '/blog' },
          { label: post.title.length > 36 ? `${post.title.slice(0, 36)}...` : post.title },
        ]}
      />

      {/* Architectural Dark Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-12 md:py-16">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 min-h-[36px] text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-3 sm:mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Articles</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 mb-3 sm:mb-4 tabular-nums">
            <span className="font-semibold text-blue-400">Whiz Editorial</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {dateLabel}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {readingTime} min read
            </span>
          </div>

          <h1
            className="font-extrabold tracking-tight text-white leading-[1.12] text-balance"
            style={{ fontSize: 'clamp(1.6rem, 3.5vw, 3rem)' }}
          >
            {post.title}
          </h1>

          {post.metaDescription && (
            <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {post.metaDescription}
            </p>
          )}
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-10">
        {showFeaturedImage && (
          <div className="mb-5 sm:mb-8 rounded-xl sm:rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-900 aspect-[16/9]">
            <img
              src={featuredImage as string}
              alt={post.title}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          </div>
        )}

        <article className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-5 sm:p-10 md:p-12">
          <div className="max-w-3xl mx-auto">
            <div className="text-[15px] sm:text-lg text-slate-700 leading-[1.75] whitespace-pre-wrap">
              {post.content}
            </div>

            {/* Share Bar */}
            <div className="mt-8 sm:mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Share This Article
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="h-10 px-4 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share / Copy Link</span>
                </button>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on Facebook"
                  className="w-10 h-10 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-blue-600 flex items-center justify-center transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on X"
                  className="w-10 h-10 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 flex items-center justify-center transition-colors"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on LinkedIn"
                  className="w-10 h-10 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-blue-700 flex items-center justify-center transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </article>

        {/* Author Card */}
        <section className="mt-5 sm:mt-6 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-5 sm:p-7 flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-blue-600 flex items-center justify-center shrink-0">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-950">Whiz Technologies Editorial</h2>
            <p className="text-xs font-medium text-blue-600 mt-0.5">Engineering &amp; Product Team</p>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              Practical insights on custom software architecture, SaaS operations, e-commerce growth,
              and digital products built for Bangladesh and global markets.
            </p>
          </div>
        </section>

        {/* Related Articles (2-column mobile, 3-column desktop) */}
        {relatedPosts.length > 0 && (
          <section className="mt-10 sm:mt-14 pt-8 border-t border-slate-200/80">
            <div className="flex items-center justify-between gap-4 mb-5 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-950 tracking-tight">
                More Articles
              </h2>
              <Link
                to="/blog"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>View All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
              {relatedPosts.map((item) => (
                <Link
                  key={item.id}
                  to={`/blog/${item.slug}`}
                  className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 hover:border-slate-300 transition-colors flex flex-col justify-between group"
                >
                  <div>
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-blue-600 flex items-center justify-center mb-3">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-950 group-hover:text-blue-600 transition-colors leading-snug line-clamp-2">
                      {item.title}
                    </h3>
                  </div>
                  <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs text-slate-500 tabular-nums">
                    <span>{getReadTimeMinutes(item.content)} min read</span>
                    <span className="font-semibold text-slate-700 group-hover:text-blue-600 inline-flex items-center gap-1">
                      Read <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
