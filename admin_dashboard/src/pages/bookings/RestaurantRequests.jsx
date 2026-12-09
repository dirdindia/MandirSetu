import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { Search, Edit, Check, X, Eye, CalendarDays, MapPin, Users, Utensils, Loader2, ArrowRight } from 'lucide-react';
import Swal from 'sweetalert2';

export default function RestaurantRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  
  // Modals state
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [isAlternateModalOpen, setIsAlternateModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Form states
  const [quoteData, setQuoteData] = useState({ quotedTotalAmount: '', advanceRequired: '', staffMessage: '' });
  const [alternateData, setAlternateData] = useState({ proposedCheckInDate: '', proposedCheckOutDate: '', proposedDishs: '', proposeddishType: '', quotedTotalAmount: '', advanceRequired: '', staffMessage: '' });

  const fetchRequests = async () => {
    try {
      const params = {};
      const mandir_id = localStorage.getItem('mandir_id');
      const dham_id = localStorage.getItem('dham_id');
      if (mandir_id) params.mandir = mandir_id;
      if (dham_id) params.dham = dham_id;

      const res = await axiosInstance.get('/restaurant-bookings/staff-view', { params });
      setRequests(res.data.data);
    } catch (error) {
      console.error('Error fetching restaurant requests:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    
    const handleEntityChange = () => fetchRequests();
    window.addEventListener('entityChanged', handleEntityChange);
    return () => window.removeEventListener('entityChanged', handleEntityChange);
  }, []);

  const handleSendQuote = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await axiosInstance.put(`/restaurant-bookings/${selectedRequest._id}/send-quote`, quoteData);
      setIsQuoteModalOpen(false);
      fetchRequests();
      Swal.fire('Success', 'Quote sent successfully!', 'success');
    } catch (error) {
      console.error('Error sending quote:', error);
      Swal.fire('Error', 'Failed to send quote', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleProposeAlternate = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await axiosInstance.put(`/restaurant-bookings/${selectedRequest._id}/propose-alternate`, alternateData);
      setIsAlternateModalOpen(false);
      fetchRequests();
      Swal.fire('Success', 'Alternate dates proposed!', 'success');
    } catch (error) {
      console.error('Error proposing alternate:', error);
      Swal.fire('Error', 'Failed to propose alternate', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to mark this booking as ${status}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, update it!',
      customClass: { popup: 'ms-swal-popup', confirmButton: 'ms-swal-confirm', cancelButton: 'ms-swal-cancel' }
    });
    
    if (!result.isConfirmed) return;
    
    setActionLoading(true);
    try {
      await axiosInstance.put(`/restaurant-bookings/${id}/status`, { status });
      fetchRequests();
      Swal.fire('Updated!', `Booking has been marked as ${status}.`, 'success');
    } catch (error) {
      console.error('Error updating status:', error);
      Swal.fire('Error', 'Failed to update status', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending Request': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Alternate Proposed': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Quote Sent': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Confirmed': return 'bg-green-100 text-green-800 border-green-200';
      case 'Completed': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-maroon" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-maroon-darker font-serif">Restaurant Bookings</h1>
          <p className="text-maroon-darker/60 mt-1">Manage room requests, send quotes, and propose alternates.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gold/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-premium border-b border-gold/20">
                <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Devotee</th>
                <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Restaurant</th>
                <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Dates</th>
                <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Table/Parcels/Guests</th>
                <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/10">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-maroon-darker/50">
                    No booking requests found.
                  </td>
                </tr>
              ) : (
                requests.map((req) => (
                  <tr key={req._id} className="hover:bg-gold/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-maroon-darker">{req.user?.name || 'Unknown'}</div>
                      <div className="text-xs text-maroon-darker/60">{req.user?.phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-maroon-darker flex items-center gap-1">
                        <Utensils size={14} /> {req.restaurant?.name || 'Unknown Restaurant'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-maroon-darker whitespace-nowrap">
                        {formatDate(req.checkInDate)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-maroon-darker">
                        {req.dishsRequired} Table/Parcels ({req.guests.adults}A, {req.guests.children}C)
                      </div>
                      {req.dishType && <div className="text-xs text-maroon-darker/60 capitalize">{req.dishType}</div>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(req.status)}`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-left space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setSelectedRequest(req);
                          setIsViewModalOpen(true);
                        }}
                        className="px-3 py-1.5 text-xs font-bold bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors inline-flex items-center gap-1"
                        title="View Details"
                      >
                        <Eye size={14} /> View
                      </button>
                      
                      {(req.status === 'Pending Request' || req.status === 'Quote Sent') && (
                        <>
                          <button
                            onClick={() => {
                              setSelectedRequest(req);
                              setQuoteData({ quotedTotalAmount: req.quotedTotalAmount || '', advanceRequired: req.advanceRequired || '', staffMessage: req.staffMessage || '' });
                              setIsQuoteModalOpen(true);
                            }}
                            className="px-3 py-1.5 text-xs font-bold bg-maroon text-white rounded-lg hover:bg-maroon-darker transition-colors"
                          >{req.status === 'Quote Sent' ? 'Update Quote' : 'Send Quote'}</button>
                          <button
                            onClick={() => {
                              setSelectedRequest(req);
                              setAlternateData({ 
                                proposedCheckInDate: req.checkInDate.split('T')[0], 
                                proposedCheckOutDate: req.checkOutDate.split('T')[0], 
                                proposedDishs: req.dishsRequired, 
                                proposeddishType: req.dishType || '',
                                quotedTotalAmount: '', advanceRequired: '', staffMessage: '' 
                              });
                              setIsAlternateModalOpen(true);
                            }}
                            className="px-3 py-1.5 text-xs font-bold bg-white text-maroon border border-maroon rounded-lg hover:bg-maroon/5 transition-colors"
                          >
                            Propose Alternate
                          </button>
                        </>
                      )}
                      
                      {req.status === 'Confirmed' && (
                         <button
                         disabled={actionLoading}
                         onClick={() => handleStatusUpdate(req._id, 'Completed')}
                         className="px-3 py-1.5 text-xs font-bold bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                       >
                         Mark Completed
                       </button>
                      )}
                      
                      {(req.status === 'Pending Request' || req.status === 'Quote Sent' || req.status === 'Alternate Proposed') && (
                         <button
                         disabled={actionLoading}
                         onClick={() => handleStatusUpdate(req._id, 'Cancelled')}
                         className="px-3 py-1.5 text-xs font-bold bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                       >
                         Reject
                       </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Send Quote Modal */}
      {isQuoteModalOpen && selectedRequest && (
        <div className="fixed inset-0 bg-maroon-darker/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-gold/20 flex justify-between items-center bg-premium">
              <h3 className="font-bold text-maroon text-lg font-serif">Send Quote (Confirm)</h3>
              <button onClick={() => setIsQuoteModalOpen(false)} className="text-maroon-darker/50 hover:text-maroon"><X size={20} /></button>
            </div>
            <form onSubmit={handleSendQuote} className="p-6 space-y-4 overflow-y-auto">
              <div className="text-sm text-maroon-darker/80 bg-gold/10 p-3 rounded-xl border border-gold/20">
                Booking for <strong>{selectedRequest.user?.name}</strong> at <strong>{selectedRequest.restaurant?.name}</strong><br/>
                Date: {formatDate(selectedRequest.checkInDate)}<br/>
                Type: {selectedRequest.dishType} ({selectedRequest.dishsRequired})
              </div>

              {selectedRequest.selectedDishes && selectedRequest.selectedDishes.length > 0 && (
                <div className="text-sm text-maroon-darker bg-white p-3 rounded-xl border border-gold/20">
                  <p className="font-bold border-b border-gold/10 pb-1 mb-2">Selected Items</p>
                  <div className="space-y-1">
                    {selectedRequest.selectedDishes.map((dish, i) => (
                      <div key={i} className="flex justify-between">
                        <span>{dish.name} <span className="text-maroon-darker/60">(x{dish.quantity})</span></span>
                        <span className="font-bold">₹{dish.price * dish.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div>
                <label className="block text-sm font-semibold text-maroon-darker mb-1">Total Amount (₹)</label>
                <input type="number" required value={quoteData.quotedTotalAmount} onChange={(e) => setQuoteData({...quoteData, quotedTotalAmount: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon" placeholder="e.g. 5000" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-maroon-darker mb-1">Advance Required (₹)</label>
                <input type="number" required value={quoteData.advanceRequired} onChange={(e) => setQuoteData({...quoteData, advanceRequired: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon" placeholder="e.g. 1000" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-maroon-darker mb-1">Message to Devotee</label>
                <textarea value={quoteData.staffMessage} onChange={(e) => setQuoteData({...quoteData, staffMessage: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon" rows="3" placeholder="Table/Parcels are available. Please pay the advance to confirm..."></textarea>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" disabled={actionLoading} onClick={() => setIsQuoteModalOpen(false)} className="flex-1 px-4 py-2 rounded-xl font-bold text-maroon border border-maroon hover:bg-maroon/5 transition-colors disabled:opacity-50">Cancel</button>
                <button type="submit" disabled={actionLoading} className="flex-1 px-4 py-2 rounded-xl font-bold bg-maroon text-white hover:bg-maroon-darker transition-colors shadow-md flex items-center justify-center disabled:opacity-70">
                  {actionLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Send Quote
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Propose Alternate Modal */}
      {isAlternateModalOpen && selectedRequest && (
        <div className="fixed inset-0 bg-maroon-darker/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gold/20 flex justify-between items-center bg-premium sticky top-0 z-10">
              <h3 className="font-bold text-maroon text-lg font-serif">Propose Alternate Options</h3>
              <button onClick={() => setIsAlternateModalOpen(false)} className="text-maroon-darker/50 hover:text-maroon"><X size={20} /></button>
            </div>
            <form onSubmit={handleProposeAlternate} className="p-6 space-y-4">
              <div className="text-sm text-maroon-darker/80 bg-red-50 p-3 rounded-xl border border-red-100">
                Original Request: <strong>{formatDate(selectedRequest.checkInDate)} to {formatDate(selectedRequest.checkOutDate)}</strong> ({selectedRequest.dishsRequired} Table/Parcels)
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-maroon-darker mb-1">New Check-in</label>
                  <input type="date" required value={alternateData.proposedCheckInDate} onChange={(e) => setAlternateData({...alternateData, proposedCheckInDate: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-maroon-darker mb-1">New Check-out</label>
                  <input type="date" required value={alternateData.proposedCheckOutDate} onChange={(e) => setAlternateData({...alternateData, proposedCheckOutDate: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-maroon-darker mb-1">Table/Parcels Available</label>
                  <input type="number" required value={alternateData.proposedDishs} onChange={(e) => setAlternateData({...alternateData, proposedDishs: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-maroon-darker mb-1">Table/Parcel Type (Opt)</label>
                  <input type="text" value={alternateData.proposeddishType} onChange={(e) => setAlternateData({...alternateData, proposeddishType: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon" placeholder="e.g. AC Deluxe" />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gold/20">
                <div>
                  <label className="block text-sm font-semibold text-maroon-darker mb-1">Total Amount (₹)</label>
                  <input type="number" required value={alternateData.quotedTotalAmount} onChange={(e) => setAlternateData({...alternateData, quotedTotalAmount: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-maroon-darker mb-1">Advance (₹)</label>
                  <input type="number" required value={alternateData.advanceRequired} onChange={(e) => setAlternateData({...alternateData, advanceRequired: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-maroon-darker mb-1">Message to Devotee</label>
                <textarea required value={alternateData.staffMessage} onChange={(e) => setAlternateData({...alternateData, staffMessage: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon" rows="3" placeholder="Table/Parcels are full on your dates. We can offer you these alternative dates..."></textarea>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" disabled={actionLoading} onClick={() => setIsAlternateModalOpen(false)} className="flex-1 px-4 py-2 rounded-xl font-bold text-maroon border border-maroon hover:bg-maroon/5 transition-colors disabled:opacity-50">Cancel</button>
                <button type="submit" disabled={actionLoading} className="flex-1 px-4 py-2 rounded-xl font-bold bg-maroon text-white hover:bg-maroon-darker transition-colors shadow-md flex items-center justify-center disabled:opacity-70">
                  {actionLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Propose Alternate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {isViewModalOpen && selectedRequest && (
        <div className="fixed inset-0 bg-maroon-darker/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-gold/20 flex justify-between items-center bg-premium sticky top-0">
              <h3 className="font-bold text-maroon text-lg font-serif flex items-center gap-2">
                Booking Details
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusColor(selectedRequest.status)}`}>
                  {selectedRequest.status}
                </span>
              </h3>
              <button onClick={() => setIsViewModalOpen(false)} className="text-maroon-darker/50 hover:text-maroon"><X size={20} /></button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Customer & Restaurant Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Devotee Information</h4>
                  <div className="space-y-2 text-sm text-maroon-darker">
                    <p><strong className="font-semibold text-gray-600">Name:</strong> {selectedRequest.user?.name || 'N/A'}</p>
                    <p><strong className="font-semibold text-gray-600">Email:</strong> {selectedRequest.user?.email || 'N/A'}</p>
                    <p><strong className="font-semibold text-gray-600">Phone:</strong> {selectedRequest.user?.phone || 'N/A'}</p>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Restaurant Information</h4>
                  <div className="space-y-2 text-sm text-maroon-darker">
                    <p><strong className="font-semibold text-gray-600">Restaurant:</strong> {selectedRequest.restaurant?.name || 'N/A'}</p>
                    <p><strong className="font-semibold text-gray-600">Booking ID:</strong> {selectedRequest._id}</p>
                    <p><strong className="font-semibold text-gray-600">Requested On:</strong> {new Date(selectedRequest.createdAt).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              </div>

              {/* Booking Details */}
              <div className="bg-premium p-5 rounded-xl border border-gold/30">
                <h4 className="text-sm font-bold text-maroon-darker mb-4 border-b border-gold/20 pb-2">Reservation Details</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-maroon-darker/60 mb-1">Check-in</p>
                    <p className="font-bold text-maroon-darker">{formatDate(selectedRequest.checkInDate)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-maroon-darker/60 mb-1">Check-out</p>
                    <p className="font-bold text-maroon-darker">{formatDate(selectedRequest.checkOutDate)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-maroon-darker/60 mb-1">Table/Parcels</p>
                    <p className="font-bold text-maroon-darker">{selectedRequest.dishsRequired}</p>
                  </div>
                  <div>
                    <p className="text-xs text-maroon-darker/60 mb-1">Guests</p>
                    <p className="font-bold text-maroon-darker">{selectedRequest.guests?.adults} Adults, {selectedRequest.guests?.children} Children</p>
                  </div>
                </div>
                
                {selectedRequest.dishType && (
                  <div className="mt-4 pt-4 border-t border-gold/10">
                    <p className="text-xs text-maroon-darker/60 mb-1">Requested Table/Parcel Type</p>
                    <p className="font-bold text-maroon-darker">{selectedRequest.dishType}</p>
                  </div>
                )}

                {selectedRequest.selectedDishes && selectedRequest.selectedDishes.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gold/10">
                    <p className="text-xs font-bold text-maroon-darker mb-2">Selected Items</p>
                    <div className="space-y-2">
                      {selectedRequest.selectedDishes.map((dish, i) => (
                        <div key={i} className="flex justify-between items-center bg-white p-2 rounded-lg border border-gold/20">
                          <span className="text-sm font-bold text-maroon-darker">{dish.name}</span>
                          <div className="flex gap-4">
                            <span className="text-xs text-maroon-darker/70">Qty: {dish.quantity}</span>
                            <span className="text-sm font-bold text-gold">₹{dish.price * dish.quantity}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedRequest.specialRequests && (
                  <div className="mt-4 bg-white p-3 rounded-lg border border-gold/20">
                    <p className="text-xs text-maroon-darker/60 mb-1 font-bold">Special Requests / Notes</p>
                    <p className="text-sm text-maroon-darker italic">{selectedRequest.specialRequests}</p>
                  </div>
                )}
              </div>

              {/* Pricing & Quotes (If any) */}
              {(selectedRequest.quotedTotalAmount || selectedRequest.status === 'Confirmed') && (
                <div className="bg-green-50 p-5 rounded-xl border border-green-100">
                  <h4 className="text-sm font-bold text-green-800 mb-4 border-b border-green-200 pb-2">Pricing & Payment</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-green-700/70 mb-1">Total Amount</p>
                      <p className="font-bold text-green-800 text-lg">₹{selectedRequest.quotedTotalAmount || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-green-700/70 mb-1">Advance Required</p>
                      <p className="font-bold text-green-800 text-lg">₹{selectedRequest.advanceRequired || 'N/A'}</p>
                    </div>
                  </div>
                  {selectedRequest.paymentStatus && (
                    <div className="mt-3">
                      <p className="text-xs text-green-700/70 mb-1">Payment Status</p>
                      <p className="font-bold text-green-800">{selectedRequest.paymentStatus}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-gold/20 flex justify-end gap-3 bg-gray-50">
              <button onClick={() => setIsViewModalOpen(false)} className="px-6 py-2 rounded-xl font-bold text-maroon bg-white border border-maroon hover:bg-maroon/5 transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
