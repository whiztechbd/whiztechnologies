import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, ShoppingBag, Package, FileText, 
  Settings, Users, Monitor, LogOut, Menu, X, Tv, Briefcase, LayoutTemplate, Tag, Bell, Check, MessageSquare, BadgePercent
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/auth';
import ErrorBoundary from '../components/ErrorBoundary';
import BrandLogo from '../components/BrandLogo';
import {
  DEFAULT_BRANDING,
  applyFavicon,
  getCachedSettings,
  loadPublicSettings,
  onSettingsUpdated,
} from '../lib/branding';

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [branding, setBranding] = useState<Record<string, any>>(() => ({
    ...DEFAULT_BRANDING,
    ...(getCachedSettings() || {}),
  }));
  const { user, logout, token } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [token]);

  useEffect(() => {
    loadPublicSettings()
      .then((data) => {
        if (data && Object.keys(data).length > 0) {
          setBranding((prev) => ({ ...prev, ...data }));
          if (data.faviconUrl) applyFavicon(data.faviconUrl);
        }
      })
      .catch(() => {});

    return onSettingsUpdated((next) => {
      setBranding((prev) => ({ ...prev, ...next }));
      if (next.faviconUrl) applyFavicon(next.faviconUrl);
    });
  }, []);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close sidebar on mobile after navigation
  useEffect(() => {
    if (window.innerWidth <= 768) {
      setIsSidebarOpen(false);
    }
  }, [location]);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch {
      // Ignore transient network errors
    }
  };

  const markAsRead = async (id: number) => {
    try {
      await fetch(`/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Orders', path: '/admin/orders', icon: ShoppingBag },
    { name: 'Growth & Revenue', path: '/admin/monetization', icon: BadgePercent },
    { name: 'E-commerce', path: '/admin/products', icon: Package },
    { name: 'Categories', path: '/admin/categories', icon: Tag },
    { name: 'Services', path: '/admin/services', icon: Monitor },
    { name: 'Portfolio', path: '/admin/portfolio', icon: FileText },
    { name: 'Clients', path: '/admin/clients', icon: Briefcase },
    { name: 'IPTV', path: '/admin/iptv', icon: Tv },
    { name: 'Blog/CMS', path: '/admin/blog', icon: FileText },
    { name: 'Customers', path: '/admin/customers', icon: Users },
    { name: 'Messages', path: '/admin/messages', icon: MessageSquare },
    { name: 'Hero Banners', path: '/admin/banners', icon: LayoutTemplate },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex overflow-hidden">
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-slate-900/50 z-20 md:hidden transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} 
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full bg-slate-900 text-white transition-all duration-300 flex flex-col z-30
        ${isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0 md:w-20'}
      `}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800 gap-2">
          <div className={`min-w-0 overflow-hidden transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100 flex-1' : 'opacity-0 hidden md:block md:opacity-0 md:w-0'}`}>
            <BrandLogo settings={branding} variant="sidebar" />
          </div>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
            className="p-1 hover:bg-slate-800 rounded hidden md:block"
          >
            <Menu className="h-6 w-6 text-slate-300" />
          </button>
          <button 
            onClick={() => setIsSidebarOpen(false)} 
            className="p-1 hover:bg-slate-800 rounded md:hidden"
          >
            <X className="h-6 w-6 text-slate-300" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar">
          <ul className="space-y-1 px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
              return (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className={`flex items-center px-3 py-3 rounded-md transition-colors ${
                      isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                    title={!isSidebarOpen ? item.name : undefined}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    <span className={`ml-3 font-medium transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 hidden md:block'}`}>
                      {item.name}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white rounded-md transition-colors"
            title={!isSidebarOpen ? "Logout" : undefined}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            <span className={`ml-3 font-medium transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 hidden md:block'}`}>
              Logout
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 flex flex-col h-screen overflow-y-auto transition-all duration-300 min-w-0 ${isSidebarOpen ? 'md:ml-64' : 'md:ml-20'}`}>
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-4 md:px-8 sticky top-0 z-10 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button 
              className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg" 
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-lg md:text-xl font-semibold text-slate-800 line-clamp-1">
              {navItems.find(item => location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path)))?.name || 'Admin'}
            </h2>
          </div>
          <div className="flex items-center space-x-3 md:space-x-6 relative">
            
            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-slate-500 hover:bg-slate-100 rounded-full relative"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border border-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-72 md:w-80 bg-white rounded-lg shadow-xl border border-slate-200 z-50 overflow-hidden">
                  <div className="p-3 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                    <h3 className="font-semibold text-slate-700">Notifications</h3>
                    <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full font-medium">
                      {unreadCount} New
                    </span>
                  </div>
                  <div className="max-h-[60vh] md:max-h-96 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map(notif => (
                        <div key={notif.id} className={`p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors ${!notif.isRead ? 'bg-blue-50/50' : ''}`}>
                          <div className="flex justify-between items-start gap-3">
                            <div className="flex-1 cursor-pointer" onClick={() => { if(notif.link) { navigate(notif.link); setShowNotifications(false); } }}>
                              <h4 className={`text-sm font-semibold ${!notif.isRead ? 'text-slate-900' : 'text-slate-700'}`}>{notif.title}</h4>
                              <p className="text-xs text-slate-500 mt-1">{notif.message}</p>
                              <span className="text-[10px] text-slate-400 mt-2 block">
                                {new Date(notif.createdAt).toLocaleString()}
                              </span>
                            </div>
                            {!notif.isRead && (
                              <button onClick={() => markAsRead(notif.id)} className="p-1 text-blue-600 hover:bg-blue-100 rounded-full" title="Mark as read">
                                <Check className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-6 text-center text-slate-500 text-sm">
                        No notifications found.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <span className="text-sm font-medium text-slate-600 border-l pl-3 md:pl-6 border-slate-200 hidden sm:block">
              Welcome, {user?.name || 'Admin'}
            </span>
          </div>
        </header>
        <div className="p-4 md:p-8 flex-1 overflow-x-hidden">
          <ErrorBoundary fallbackTitle="Admin Section Error">
            <Outlet />
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}
