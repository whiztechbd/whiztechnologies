import { useState, useEffect } from 'react';
import { ExternalLink, Layout, Link as LinkIcon, ArrowRight } from 'lucide-react';

export default function PortfolioPage() {
  const [portfolio, setPortfolio] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/portfolio').then(res => res.json()).catch(() => []),
      fetch('/api/clients').then(res => res.json()).catch(() => [])
    ])
    .then(([portfolioData, clientsData]) => {
      setPortfolio(Array.isArray(portfolioData) ? portfolioData : []);
      setClients(Array.isArray(clientsData) ? clientsData : []);
    })
    .catch((err) => {
      console.error("Failed to load portfolio/clients:", err);
      setPortfolio([]);
      setClients([]);
    })
    .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      {/* Header */}
      <div className="bg-slate-900 pt-24 pb-32 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
           <div className="absolute w-[600px] h-[600px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-500 rounded-full blur-[120px] mix-blend-screen"></div>
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">Our <span className="text-blue-400">Work</span></h1>
          <p className="text-xl md:text-2xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Explore our latest projects and see how we've helped businesses achieve their digital goals.
          </p>
        </div>
      </div>

      {/* Clients Section */}
      {clients.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 -mt-12 relative z-20 mb-16">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 md:p-12">
            <h2 className="text-sm font-bold tracking-widest text-slate-400 uppercase text-center mb-8">Trusted by industry leaders</h2>
            <div className="flex flex-wrap justify-center items-center gap-12 md:gap-20 opacity-70">
              {clients.map(client => (
                <div key={client.id} className="text-xl font-bold text-slate-800 grayscale hover:grayscale-0 hover:text-blue-600 hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                  {client.logoUrl ? (
                    <img src={client.logoUrl} alt={client.name} className="h-12 w-auto object-contain" />
                  ) : (
                    client.name
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Portfolio Grid */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="text-center py-24 bg-white rounded-3xl shadow-sm border border-slate-100">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-500 font-medium">Loading portfolio...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {portfolio.map((project, index) => (
              <div key={project.id} className="bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 group border border-slate-100 flex flex-col overflow-hidden">
                <div className="aspect-[4/3] bg-slate-100 relative flex items-center justify-center overflow-hidden border-b border-slate-100">
                  {project.imageUrl ? (
                    <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                      <Layout className="h-16 w-16 text-slate-300 group-hover:scale-110 transition-transform duration-500" />
                    </div>
                  )}
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-sm">
                    {project.projectUrl ? (
                      <a 
                        href={project.projectUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="bg-white text-slate-900 rounded-full w-14 h-14 flex items-center justify-center transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 shadow-lg hover:bg-blue-50 hover:text-blue-600"
                      >
                        <LinkIcon className="h-6 w-6" />
                      </a>
                    ) : (
                       <div className="bg-white text-slate-900 rounded-full w-14 h-14 flex items-center justify-center transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 shadow-lg">
                        <ArrowRight className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="p-8 flex flex-col flex-grow">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-wider rounded-full">
                      {project.clientName || 'Project'}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">{project.title}</h3>
                  <p className="text-slate-600 leading-relaxed mb-6 line-clamp-3">{project.description}</p>
                  
                  {project.projectUrl && (
                    <a 
                      href={project.projectUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="mt-auto inline-flex items-center gap-2 font-bold text-slate-900 hover:text-blue-600 transition-colors group/link"
                    >
                      View Live Project <ArrowRight className="h-4 w-4 group-hover/link:translate-x-1 transition-transform" />
                    </a>
                  )}
                </div>
              </div>
            ))}
            
            {portfolio.length === 0 && !isLoading && (
              <div className="col-span-full text-center py-24 bg-white rounded-3xl shadow-sm border border-slate-100">
                <p className="text-slate-500 font-medium text-lg">No portfolio items found at the moment.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
