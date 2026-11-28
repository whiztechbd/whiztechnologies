import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/auth';
import { Eye, X, Package, CreditCard, MapPin, CheckCircle2 } from 'lucide-react';

export default function OrdersManager() {
  const [orders, setOrders] = useState<any[]>([]);
  const [customOrders, setCustomOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'standard' | 'custom'>('standard');
  const [viewingOrder, setViewingOrder] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const { token } = useAuthStore();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const [resOrders, resCustom] = await Promise.all([
        fetch('/api/orders', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/custom-orders', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      const dataOrders = await resOrders.json().catch(() => []);
      const dataCustom = await resCustom.json().catch(() => []);
      setOrders(Array.isArray(dataOrders) ? dataOrders : []);
      setCustomOrders(Array.isArray(dataCustom) ? dataCustom : []);
    } catch (error) {
      console.error('Failed to fetch orders', error);
      setOrders([]);
      setCustomOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  const viewOrderDetails = async (id: number) => {
    try {
      setLoadingDetails(true);
      const res = await fetch(`/api/orders/${id}`, { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.text().then(t => t ? JSON.parse(t) : {});
      setViewingOrder(data);
    } catch (error) {
      toast.error('Failed to load details');
    } finally {
      setLoadingDetails(false);
    }
  };

  const updateStatus = async (
    id: number,
    type: 'standard' | 'custom',
    newStatus: string,
    newPaymentStatus?: string
  ) => {
    try {
      const endpoint = type === 'standard' ? `/api/orders/${id}/status` : `/api/custom-orders/${id}/status`;
      const payload =
        type === 'standard'
          ? { status: newStatus, ...(newPaymentStatus ? { paymentStatus: newPaymentStatus } : {}) }
          : { status: newStatus };

      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Update failed');
      fetchOrders();
      toast.success('Order updated successfully');
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (isLoading) return <div>Loading orders...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Order Management</h2>
      </div>

      <div className="flex space-x-4 mb-6 border-b border-slate-200">
        <button
          className={`py-2 px-4 border-b-2 font-medium ${activeTab === 'standard' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          onClick={() => setActiveTab('standard')}
        >
          Store Orders
        </button>
        <button
          className={`py-2 px-4 border-b-2 font-medium ${activeTab === 'custom' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          onClick={() => setActiveTab('custom')}
        >
          Custom Project Requests
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                {activeTab === 'standard' ? 'Order ID' : 'Client Name'}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                {activeTab === 'standard' ? 'Amount' : 'Project Type'}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
              {activeTab === 'standard' && (
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Payment</th>
              )}
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {activeTab === 'standard' && orders.map((o) => (
              <tr key={o.id}>
                <td className="px-6 py-4 font-medium text-slate-900">
                  <div>{o.orderNumber}</div>
                  {o.couponCode && (
                    <span className="text-[11px] font-semibold text-emerald-700">
                      Coupon: {o.couponCode}
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-slate-500 tabular-nums">৳{Number(o.totalAmount || 0).toLocaleString()}</td>
                <td className="px-6 py-4 text-slate-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <select 
                    value={o.status}
                    onChange={(e) => updateStatus(o.id, 'standard', e.target.value, o.paymentStatus)}
                    className="text-sm border border-slate-300 rounded-md p-1"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="px-6 py-4">
                  <select
                    value={o.paymentStatus || 'unpaid'}
                    onChange={(e) => updateStatus(o.id, 'standard', o.status, e.target.value)}
                    className={`text-sm border rounded-md p-1 font-medium ${
                      o.paymentStatus === 'paid'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : o.paymentStatus === 'failed'
                        ? 'border-red-300 bg-red-50 text-red-800'
                        : 'border-amber-300 bg-amber-50 text-amber-800'
                    }`}
                  >
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="failed">Failed</option>
                  </select>
                </td>
                <td className="px-6 py-4 text-right text-sm font-medium">
                  <button onClick={() => viewOrderDetails(o.id)} className="text-blue-600 hover:text-blue-900"><Eye className="h-4 w-4 inline" /></button>
                </td>
              </tr>
            ))}

            {activeTab === 'custom' && customOrders.map((co) => (
              <tr key={co.id}>
                <td className="px-6 py-4 font-medium text-slate-900">
                  {co.customerName}
                  <div className="text-xs text-slate-500">{co.customerEmail}</div>
                </td>
                <td className="px-6 py-4 text-slate-500">{co.projectType}</td>
                <td className="px-6 py-4 text-slate-500">{new Date(co.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <select 
                    value={co.status}
                    onChange={(e) => updateStatus(co.id, 'custom', e.target.value)}
                    className="text-sm border border-slate-300 rounded-md p-1"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="quoted">Quoted</option>
                    <option value="approved">Approved</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </td>
                <td className="px-6 py-4 text-right text-sm font-medium">
                  <button className="text-blue-600 hover:text-blue-900"><Eye className="h-4 w-4 inline" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
          </div>
        
        {activeTab === 'standard' && orders.length === 0 && (
          <div className="p-6 text-center text-slate-500">No store orders found.</div>
        )}
        {activeTab === 'custom' && customOrders.length === 0 && (
          <div className="p-6 text-center text-slate-500">No custom orders found.</div>
        )}
      </div>

      {/* Order Details Modal */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Order {viewingOrder.orderNumber}</h3>
                <p className="text-sm text-slate-500">Placed on {new Date(viewingOrder.createdAt).toLocaleString()}</p>
              </div>
              <button onClick={() => setViewingOrder(null)} className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 p-2 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Column */}
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Package className="w-4 h-4 text-slate-400" /> Order Items
                    </h4>
                    <div className="bg-slate-50 rounded-xl p-4 space-y-4">
                      {viewingOrder.items?.map((item: any) => (
                        <div key={item.id} className="flex justify-between items-center">
                          <div>
                            <p className="font-medium text-slate-900">{item.productName}</p>
                            <p className="text-xs text-slate-500">Qty: {item.quantity} x ৳{item.price}</p>
                          </div>
                          <p className="font-bold text-slate-900">৳{(item.quantity * item.price).toLocaleString()}</p>
                        </div>
                      ))}
                      <div className="border-t border-slate-200 pt-3 flex justify-between items-center font-bold text-lg">
                        <span>Total</span>
                        <span className="text-blue-600">৳{viewingOrder.totalAmount?.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Right Column */}
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-slate-400" /> Payment Info
                    </h4>
                    <div className="bg-slate-50 rounded-xl p-4">
                      <div className="grid grid-cols-2 gap-y-2 text-sm">
                        <span className="text-slate-500">Method:</span>
                        <span className="font-medium text-slate-900 capitalize">{viewingOrder.paymentMethod === 'bangla_qr' ? 'Bangla QR' : viewingOrder.paymentMethod}</span>
                        
                        {viewingOrder.transactionId && (
                          <>
                            <span className="text-slate-500">Trx ID:</span>
                            <span className="font-medium text-slate-900 bg-blue-50 px-2 py-0.5 rounded text-xs break-all">{viewingOrder.transactionId}</span>
                          </>
                        )}
                        
                        <span className="text-slate-500">Status:</span>
                        <span className={`font-medium capitalize ${viewingOrder.paymentStatus === 'paid' ? 'text-green-600' : 'text-orange-600'}`}>
                          {viewingOrder.paymentStatus}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400" /> Shipping
                    </h4>
                    <div className="bg-slate-50 rounded-xl p-4">
                      <p className="text-sm text-slate-700">{viewingOrder.shippingAddress}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex justify-end gap-3">
              <button onClick={() => setViewingOrder(null)} className="px-6 py-2.5 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
