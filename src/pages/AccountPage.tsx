import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/auth';
import { LogOut, Package, Clock, Shield, CheckCircle, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AccountPage() {
  const { user, logout, token } = useAuthStore();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [profileRes, ordersRes] = await Promise.all([
        fetch('/api/user/profile', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('/api/user/orders', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (profileRes.ok) {
        setProfile(await profileRes.text().then(t => t ? JSON.parse(t) : {}));
      }
      if (ordersRes.ok) {
        setOrders(await ordersRes.text().then(t => t ? JSON.parse(t) : {}));
      }
    } catch (error) {
      console.error("Failed to fetch user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My Account</h1>
            <p className="text-slate-600 mt-1">Manage your profile and track your orders</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 px-4 py-2 bg-white text-slate-700 hover:text-red-600 border border-slate-200 hover:border-red-100 hover:bg-red-50 rounded-xl transition-colors font-medium shadow-sm"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="h-16 w-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-2xl font-bold mb-4">
                {profile?.name?.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-xl font-bold text-slate-900">{profile?.name}</h2>
              <p className="text-slate-500 mb-6">{profile?.email}</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Role</label>
                  <div className="flex items-center space-x-2 text-slate-700">
                    <Shield className="w-4 h-4 text-indigo-500" />
                    <span className="capitalize">{profile?.role.replace('_', ' ')}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Phone</label>
                  <div className="text-slate-700">{profile?.phone || 'Not provided'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Address</label>
                  <div className="text-slate-700">{profile?.address || 'Not provided'}</div>
                </div>
              </div>
            </div>
            
            {user?.role !== 'customer' && (
              <div className="bg-indigo-600 rounded-2xl p-6 shadow-sm text-white">
                <h3 className="font-bold text-lg mb-2">Admin Access</h3>
                <p className="text-indigo-100 text-sm mb-4">You have staff privileges. Access the admin panel to manage the store.</p>
                <button
                  onClick={() => navigate('/admin')}
                  className="w-full py-2 bg-white text-indigo-600 rounded-xl font-medium hover:bg-indigo-50 transition-colors"
                >
                  Go to Admin Panel
                </button>
              </div>
            )}
          </div>

          {/* Orders History */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <h2 className="text-xl font-bold text-slate-900 flex items-center">
                  <Package className="w-6 h-6 mr-2 text-indigo-600" />
                  Order History
                </h2>
              </div>
              
              <div className="divide-y divide-slate-100">
                {orders.length === 0 ? (
                  <div className="p-8 text-center text-slate-500">
                    <Package className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                    <p>You haven't placed any orders yet.</p>
                    <button 
                      onClick={() => navigate('/products')}
                      className="mt-4 text-indigo-600 font-medium hover:text-indigo-700"
                    >
                      Browse Products &rarr;
                    </button>
                  </div>
                ) : (
                  orders.map((order) => (
                    <div key={order.id} className="p-6 hover:bg-slate-50 transition-colors">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                        <div>
                          <div className="text-sm font-medium text-slate-500 flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {new Date(order.createdAt).toLocaleDateString()}
                          </div>
                          <div className="font-bold text-lg text-slate-900 mt-1">
                            {order.orderNumber}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 text-sm font-medium">
                          <span className={`px-3 py-1 rounded-full ${
                            order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                            order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </span>
                          <span className={`px-3 py-1 rounded-full flex items-center ${
                            order.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' :
                            'bg-amber-100 text-amber-700'
                          }`}>
                            {order.paymentStatus === 'paid' ? <CheckCircle className="w-4 h-4 mr-1" /> : <XCircle className="w-4 h-4 mr-1" />}
                            {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                        <div className="text-slate-600 text-sm">
                          {order.paymentMethod ? (
                            <span>Paid via <span className="font-medium text-slate-900">{order.paymentMethod}</span></span>
                          ) : 'Payment method unselected'}
                        </div>
                        <div className="text-lg font-bold text-indigo-600">
                          ৳{order.totalAmount.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
