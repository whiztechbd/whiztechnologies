import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  ExternalLink,
  Layers,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';

interface PortfolioItem {
  id: number;
  title: string;
  slug?: string;
  clientName?: string | null;
  description?: string | null;
  featuredImage?: string | null;
  imageUrl?: string | null;
  projectUrl?: string | null;
  createdAt?: string | null;
}

interface ClientItem {
  id: number;
  name: string;
  logoUrl?: string | null;
  websiteUrl?: string | null;
  sortOrder?: number | null;
}

type PortfolioFilter = 'all' | 'live' | 'case';

function ProjectMediaFrame({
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
        <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 flex flex-col items-center justify-center p-4 text-center">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl border border-white/15 bg-white/5 text-blue-400 flex items-center justify-center mb-2">
            <Layers className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <span className="text-[11px] sm:text-xs font-medium text-slate-400 line-clamp-1 max-w-[180px]">
            {title}
          </span>
        </div>
      )}
    </div>
  );
}

function ClientLogoCard({ client }: { client: ClientItem }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const hasLogo = Boolean(client.logoUrl && client.logoUrl.trim().length > 0 && !logoFailed);

  const inner = (
    <div className="h-[72px] sm:h-20 px-4 bg-white rounded-xl border border-slate-200/80 hover:border-slate-300 transition-colors flex items-center justify-center text-center">
      {hasLogo ? (
        <img
          src={client.logoUrl as string}
          alt={client.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setLogoFailed(true)}
          className="max-h-9 sm:max-h-11 w-auto max-w-full object-contain grayscale hover:grayscale-0 transition-all duration-300"
        />
      ) : (
        <span className="text-xs sm:text-sm font-bold text-slate-700 truncate max-w-full">
          {client.name}
        </span>
      )}
    </div>
  );

  if (client.websiteUrl) {
    return (
      <a
        href={client.websiteUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={client.name}
        className="block"
      >
        {inner}
      </a>
    );
  }

  return inner;
}

export default function PortfolioPage() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [clients, setClients] = useState<ClientItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<PortfolioFilter>('all');
  const [selectedProject, setSelectedProject] = useState<PortfolioItem | null>(null);

  const fetchPortfolioData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [portfolioRes, clientsRes] = await Promise.all([
        fetch('/api/portfolio', { cache: 'no-store' }),
        fetch('/api/clients', { cache: 'no-store' }),
      ]);

      if (!portfolioRes.ok) {
        throw new Error('Could not load portfolio projects right now.');
      }

      const portfolioData = await portfolioRes.json();
      const clientsData = clientsRes.ok ? await clientsRes.json() : [];

      setPortfolio(Array.isArray(portfolioData) ? portfolioData : []);
      setClients(
        Array.isArray(clientsData)
          ? [...clientsData].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
          : []
      );
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to load portfolio.');
      setPortfolio([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPortfolioData();
  }, [fetchPortfolioData]);

  useEffect(() => {
    if (!selectedProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject]);

  const filteredPortfolio = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return portfolio.filter((project) => {
      const matchesQuery =
        !q ||
        project.title.toLowerCase().includes(q) ||
        (project.clientName || '').toLowerCase().includes(q) ||
        (project.description || '').toLowerCase().includes(q);

      const hasLiveUrl = Boolean(project.projectUrl && project.projectUrl.trim().length > 0);
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'live' && hasLiveUrl) ||
        (activeFilter === 'case' && !hasLiveUrl);

      return matchesQuery && matchesFilter;
    });
  }, [portfolio, searchQuery, activeFilter]);

  const hasActiveFilter = searchQuery.trim().length > 0 || activeFilter !== 'all';
  const showFeaturedRow = !hasActiveFilter && filteredPortfolio.length >= 3;
  const remainingCount = showFeaturedRow ? filteredPortfolio.length - 1 : filteredPortfolio.length;
  const gridColClass =
    remainingCount === 2 ? 'md:col-span-6 lg:col-span-6' : 'md:col-span-6 lg:col-span-4';

  const getProjectImage = (project: PortfolioItem) => project.featuredImage || project.imageUrl;

  return (
    <div className="bg-slate-50 min-h-screen pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Portfolio' }]} />

      {/* Architectural Dark Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 md:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8">
            <div className="max-w-2xl">
              <p className="text-[11px] sm:text-xs font-semibold tracking-wider text-blue-400 uppercase mb-2 sm:mb-3">
                Selected Works &amp; Case Studies
              </p>
              <h1
                className="font-extrabold tracking-tight text-white leading-[1.1] text-balance"
                style={{ fontSize: 'clamp(1.65rem, 3.5vw, 3.125rem)' }}
              >
                Digital Platforms &amp; Software Engineered for Real Growth
              </h1>
              <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Explore production web applications, SaaS platforms, and digital commerce builds
                delivered for businesses across Bangladesh and beyond.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <Link
                to="/custom-order"
                className="h-11 px-4 sm:px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <span className="sm:hidden">Start Project</span>
                <span className="hidden sm:inline">Start a Project</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                to="/estimator"
                className="h-11 px-4 sm:px-5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <Calculator className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="sm:hidden">Estimate Cost</span>
                <span className="hidden sm:inline">Project Cost Estimator</span>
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
              placeholder="Search projects or clients..."
              aria-label="Search portfolio projects"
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
              <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-full sm:w-auto min-w-0">
                {[
                  { key: 'all', label: 'All Projects', shortLabel: 'All' },
                  { key: 'live', label: 'Live Launches', shortLabel: 'Live URLs' },
                  { key: 'case', label: 'Private Builds', shortLabel: 'Case Studies' },
                ].map((tab) => {
                  const active = activeFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveFilter(tab.key as PortfolioFilter)}
                      className={`flex-1 sm:flex-none px-3 min-h-[38px] sm:min-h-0 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      <span className="sm:hidden">{tab.shortLabel}</span>
                      <span className="hidden sm:inline">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {!isLoading && !loadError && (
              <span className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap px-0.5">
                {filteredPortfolio.length} of {portfolio.length} projects
              </span>
            )}
          </div>
        </div>

        {/* Portfolio Grid States */}
        <div className="pt-5 sm:pt-8">
          {isLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse"
                >
                  <div className="aspect-[16/10] sm:aspect-[4/3] bg-slate-200" />
                  <div className="p-3.5 sm:p-6 space-y-2.5 sm:space-y-3">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                    <div className="h-4 sm:h-6 w-3/4 bg-slate-200 rounded" />
                    <div className="h-3 sm:h-4 w-full bg-slate-100 rounded" />
                    <div className="pt-3 sm:pt-4 border-t border-slate-100 flex justify-between items-center">
                      <div className="h-8 w-20 bg-slate-200 rounded-lg" />
                      <div className="h-8 w-8 bg-slate-200 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 sm:p-10 text-center max-w-lg mx-auto">
              <p className="text-base font-bold text-slate-950">Unable to load portfolio</p>
              <p className="mt-1.5 text-sm text-slate-600">{loadError}</p>
              <button
                type="button"
                onClick={fetchPortfolioData}
                className="mt-5 h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
            </div>
          ) : filteredPortfolio.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 sm:p-12 text-center max-w-lg mx-auto">
              <p className="text-base font-bold text-slate-950">No matching projects found</p>
              <p className="mt-1.5 text-sm text-slate-600">
                {hasActiveFilter
                  ? 'Try clearing your search or switching project filters.'
                  : 'New case studies and client builds will appear here soon.'}
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveFilter('all');
                  }}
                  className="mt-5 h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-12 gap-3 sm:gap-6">
              {filteredPortfolio.map((project, index) => {
                const projectNum = `${String(index + 1).padStart(2, '0')}.`;
                const imageUrl = getProjectImage(project);
                const isFeaturedLead = showFeaturedRow && index === 0;

                if (isFeaturedLead) {
                  return (
                    <article
                      key={project.id}
                      className="col-span-2 md:col-span-12 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 overflow-hidden group hover:border-slate-300 transition-colors"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-12">
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="lg:col-span-6 block text-left w-full focus:outline-none"
                          aria-label={`Preview ${project.title}`}
                        >
                          <ProjectMediaFrame
                            imageUrl={imageUrl}
                            title={project.title}
                            aspectClass="aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[320px]"
                          />
                        </button>

                        <div className="lg:col-span-6 p-4 sm:p-8 lg:p-10 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-blue-600 mb-2.5 sm:mb-4 tabular-nums">
                              <span>{projectNum}</span>
                              <span className="text-slate-300">·</span>
                              <span className="uppercase tracking-wider text-slate-500 truncate">
                                {project.clientName || 'Featured Case Study'}
                              </span>
                            </div>

                            <h2 className="text-lg sm:text-3xl font-extrabold text-slate-950 tracking-tight leading-snug">
                              <button
                                type="button"
                                onClick={() => setSelectedProject(project)}
                                className="text-left hover:text-blue-600 transition-colors"
                              >
                                {project.title}
                              </button>
                            </h2>

                            <p className="mt-2 sm:mt-3 text-xs sm:text-base text-slate-600 leading-relaxed line-clamp-3 sm:line-clamp-none">
                              {project.description ||
                                'Custom software architecture and responsive product delivery built for scale.'}
                            </p>
                          </div>

                          <div className="mt-5 sm:mt-8 pt-4 sm:pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                            <div className="text-xs text-slate-500 font-medium hidden sm:block">
                              {project.projectUrl ? 'Production deployment live' : 'Client engagement'}
                            </div>

                            <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
                              <button
                                type="button"
                                onClick={() => setSelectedProject(project)}
                                className="h-11 sm:h-10 px-3.5 sm:px-4 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                              >
                                <span>Preview</span>
                                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                              </button>
                              {project.projectUrl ? (
                                <a
                                  href={project.projectUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="h-11 sm:h-10 px-3.5 sm:px-4 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                                >
                                  <span>Live Site</span>
                                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                                </a>
                              ) : (
                                <Link
                                  to="/custom-order"
                                  className="h-11 sm:h-10 px-3.5 sm:px-4 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 text-xs font-semibold inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors"
                                >
                                  Build Similar
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                return (
                  <article
                    key={project.id}
                    className={`col-span-1 ${gridColClass} bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col group hover:border-slate-300 transition-colors`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="block w-full text-left focus:outline-none"
                      aria-label={`Preview ${project.title}`}
                    >
                      <ProjectMediaFrame
                        imageUrl={imageUrl}
                        title={project.title}
                        aspectClass="aspect-[16/10]"
                      />
                    </button>

                    <div className="p-3.5 sm:p-6 flex flex-col flex-grow">
                      <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500 mb-2 min-w-0">
                        <span className="font-bold text-slate-400 tabular-nums shrink-0">
                          {projectNum}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 shrink-0">
                          ·
                        </span>
                        <span className="font-medium text-blue-600 truncate">
                          {project.clientName || 'Client Build'}
                        </span>
                      </div>

                      <h2 className="text-sm sm:text-xl font-bold text-slate-950 tracking-tight leading-snug">
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="text-left hover:text-blue-600 transition-colors line-clamp-2"
                        >
                          {project.title}
                        </button>
                      </h2>

                      <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 sm:line-clamp-3 flex-grow">
                        {project.description ||
                          'Custom digital product engineered for performance and reliability.'}
                      </p>

                      <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-100 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="flex-1 h-9 px-3 rounded-lg bg-slate-100 group-hover:bg-slate-950 text-slate-900 group-hover:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                        >
                          <span>Details</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                        {project.projectUrl && (
                          <a
                            href={project.projectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open live site for ${project.title}`}
                            className="h-9 w-9 sm:w-auto sm:px-3 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-blue-600 text-xs font-semibold inline-flex items-center justify-center gap-1 shrink-0 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                            <span className="hidden sm:inline">Live</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Clients Logo Grid */}
        {clients.length > 0 && (
          <section className="mt-10 sm:mt-14 pt-8 sm:pt-10 border-t border-slate-200/80">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5 sm:mb-7">
              <div>
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
                  Client Partners
                </p>
                <h2 className="text-lg sm:text-2xl font-extrabold text-slate-950 tracking-tight">
                  Trusted by Growing Teams &amp; Brands
                </h2>
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {clients.length} partner organizations
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {clients.map((client) => (
                <ClientLogoCard key={client.id} client={client} />
              ))}
            </div>
          </section>
        )}

        {/* Bottom CTA Band */}
        <section className="mt-10 sm:mt-14 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-5 sm:p-8 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-8">
            <div className="max-w-xl">
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1.5 sm:mb-2">
                Next Build
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight leading-snug">
                Have a product or e-commerce system you want to launch?
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Share your goals with our engineering team or calculate an instant project estimate.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <Link
                to="/custom-order"
                className="h-11 px-4 sm:px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <span>Start Project</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                to="/services"
                className="h-11 px-4 sm:px-5 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 text-xs sm:text-sm font-semibold inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors"
              >
                Our Services
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Responsive Lightbox / Project Detail Sheet */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-modal-title"
        >
          <div
            className="bg-white w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1 bg-slate-300 rounded-full" />
            </div>

            <div className="relative shrink-0">
              <ProjectMediaFrame
                imageUrl={getProjectImage(selectedProject)}
                title={selectedProject.title}
                aspectClass="aspect-[16/9]"
              />
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project preview"
                className="absolute top-3 right-3 w-11 h-11 rounded-xl bg-slate-950/80 hover:bg-slate-950 text-white flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-7 overflow-y-auto flex-1">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <span className="font-semibold text-blue-600">
                  {selectedProject.clientName || 'Client Project'}
                </span>
                {selectedProject.projectUrl && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Live Deployment</span>
                  </>
                )}
              </div>

              <h2
                id="portfolio-modal-title"
                className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight"
              >
                {selectedProject.title}
              </h2>

              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-wrap">
                {selectedProject.description ||
                  'Custom software and digital commerce build delivered by Whiz Technologies.'}
              </p>
            </div>

            <div className="p-4 sm:px-7 sm:py-5 border-t border-slate-100 bg-slate-50/70 grid grid-cols-1 sm:grid-cols-2 gap-2.5 shrink-0">
              {selectedProject.projectUrl ? (
                <a
                  href={selectedProject.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
                >
                  <span>Visit Live Project</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              ) : (
                <Link
                  to="/estimator"
                  className="h-11 px-5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 text-slate-900 text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
                >
                  <Calculator className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Estimate Similar</span>
                </Link>
              )}
              <Link
                to="/custom-order"
                className="h-11 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <span>Build Something Similar</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
