import fs from 'fs';
let code = fs.readFileSync('src/pages/admin/OrdersManager.tsx', 'utf8');

// Replace view button
code = code.replace(
  '<button className="text-blue-600 hover:text-blue-900"><Eye className="h-4 w-4 inline" /></button>',
  '<button onClick={() => viewOrderDetails(o.id)} className="text-blue-600 hover:text-blue-900"><Eye className="h-4 w-4 inline" /></button>'
);

// Add Modal
const modalCode = `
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
                        <span className={\`font-medium capitalize \${viewingOrder.paymentStatus === 'paid' ? 'text-green-600' : 'text-orange-600'}\`}>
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
`;

code = code.replace('    </div>\n  );\n}', modalCode + '    </div>\n  );\n}');
fs.writeFileSync('src/pages/admin/OrdersManager.tsx', code);
