import React, { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { Package, Eye, X, Loader2, Calendar } from 'lucide-react';
import Swal from 'sweetalert2';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/partner/vendor/orders');
      setOrders(res.data.orders || []);
    } catch (error) {
      console.error('Failed to fetch orders', error);
      Swal.fire('Error', 'Could not load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', { 
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Processing': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Shipped': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Delivered': return 'bg-green-100 text-green-800 border-green-200';
      case 'Cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-maroon-darker flex items-center gap-2">
            <Package className="text-gold" size={32} />
            E-Commerce Orders
          </h1>
          <p className="text-maroon-darker/60 mt-1">View the products you need to prepare for devotees.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-gold/40 flex flex-col items-center">
          <Package size={48} className="text-gold/50 mb-4" />
          <h3 className="text-xl font-serif font-bold text-maroon-darker">No Orders Yet</h3>
          <p className="text-maroon-darker/60 mt-2 max-w-md">You don't have any product orders at the moment. When devotees order your products, they will appear here.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gold/20 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-premium border-b border-gold/20">
                  <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Order ID & Date</th>
                  <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Items Summary</th>
                  <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Your Earnings</th>
                  <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order._id} className="hover:bg-gold/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-maroon-darker text-sm">
                        #{order._id.slice(-6).toUpperCase()}
                      </div>
                      <div className="text-xs text-maroon-darker/60 flex items-center gap-1 mt-1">
                        <Calendar size={12} /> {formatDate(order.createdAt)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-maroon-darker">
                        {order.items.length} unique item(s)
                      </div>
                      <div className="text-xs text-maroon-darker/60 mt-1">
                        Total {order.items.reduce((acc, item) => acc + item.quantity, 0)} qty
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gold text-lg">
                        ₹{order.vendorEarnings}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => {
                          setSelectedOrder(order);
                          setIsViewModalOpen(true);
                        }}
                        className="px-4 py-2 text-xs font-bold bg-premium text-maroon-darker rounded-xl hover:bg-gold/20 transition-colors inline-flex items-center gap-1 border border-gold/30 shadow-sm" 
                        title="View Details"
                      >
                        <Eye size={14} /> View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {isViewModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col border border-gold/20">
            <div className="px-6 py-5 border-b border-gold/20 flex justify-between items-center bg-white shrink-0">
              <h3 className="font-bold text-maroon text-xl font-serif flex items-center gap-3">
                Order #{selectedOrder._id.slice(-6).toUpperCase()}
                <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${getStatusColor(selectedOrder.status)}`}>
                  {selectedOrder.status}
                </span>
              </h3>
              <button onClick={() => setIsViewModalOpen(false)} className="text-gray-400 hover:text-maroon transition-colors"><X size={24} /></button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6">
              
              <div className="bg-premium p-4 rounded-xl border border-gold/30 flex justify-between items-center">
                <div>
                  <p className="text-xs text-maroon-darker/60 font-bold uppercase tracking-wider mb-1">Order Date</p>
                  <p className="font-bold text-maroon-darker">{formatDate(selectedOrder.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-maroon-darker/60 font-bold uppercase tracking-wider mb-1">Your Total Earnings</p>
                  <p className="font-bold text-gold text-2xl">₹{selectedOrder.vendorEarnings}</p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gold/20 overflow-hidden">
                <div className="bg-premium px-4 py-3 border-b border-gold/20">
                  <h4 className="text-sm font-bold text-maroon-darker">Items to Prepare</h4>
                </div>
                <div className="divide-y divide-gold/10">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="p-4 flex gap-4 items-center">
                      <div className="w-16 h-16 rounded-lg bg-gold/10 border border-gold/20 flex shrink-0 overflow-hidden">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <Package className="m-auto text-maroon/30" size={24} />
                        )}
                      </div>
                      <div className="flex-1">
                        <h5 className="font-bold text-maroon-darker text-lg">{item.name}</h5>
                        <p className="text-sm text-maroon-darker/70 mt-1">₹{item.price} x {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-maroon-darker/60 font-bold uppercase mb-1">Total</p>
                        <p className="font-bold text-maroon-darker text-lg">₹{item.price * item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
                <h4 className="text-sm font-bold text-yellow-800 mb-2">Important Note</h4>
                <p className="text-sm text-yellow-700">
                  Customer and shipping details are hidden for privacy. Please pack these items securely and hand them over to the Mandir Sevadar along with the Order ID <strong>#{selectedOrder._id.slice(-6).toUpperCase()}</strong>. The Sevadar will arrange the delivery.
                </p>
              </div>

            </div>
            
            <div className="p-4 border-t border-gold/20 flex justify-end gap-3 bg-premium shrink-0">
              <button onClick={() => setIsViewModalOpen(false)} className="px-8 py-3 rounded-xl font-bold text-white bg-maroon shadow-lg hover:shadow-xl hover:bg-maroon-darker transition-all">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
