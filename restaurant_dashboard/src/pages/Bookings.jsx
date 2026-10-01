import React, { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { CalendarDays, Filter, Eye, Check, X, Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [isAlternateModalOpen, setIsAlternateModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Form states
  const [quoteData, setQuoteData] = useState({ quotedTotalAmount: '', advanceRequired: '', staffMessage: '' });
  const [alternateData, setAlternateData] = useState({ proposedCheckInDate: '', proposedCheckOutDate: '', proposedDishs: '', proposedDishType: '', quotedTotalAmount: '', advanceRequired: '', staffMessage: '' });

  const fetchBookings = async () => {
    try {
      const res = await api.get('/partner/restaurant/bookings');
      setBookings(res.data.bookings || []);
    } catch (error) {
      console.error('Failed to fetch bookings', error);
      Swal.fire('Error', 'Could not load bookings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleSendQuote = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await api.put(`/partner/restaurant/bookings/${selectedBooking._id}/send-quote`, quoteData);
      setIsQuoteModalOpen(false);
      fetchBookings();
      Swal.fire('Success', 'Quote sent successfully', 'success');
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
      await api.put(`/partner/restaurant/bookings/${selectedBooking._id}/propose-alternate`, alternateData);
      setIsAlternateModalOpen(false);
      fetchBookings();
      Swal.fire('Success', 'Alternate options sent', 'success');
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
      confirmButtonColor: '#791916',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, update it!'
    });
    if (!result.isConfirmed) return;
    
    setActionLoading(true);
    try {
      await api.put(`/partner/restaurant/bookings/${id}/status`, { status });
      fetchBookings();
      Swal.fire('Updated!', `Booking has been marked as ${status}.`, 'success');
    } catch (error) {
      console.error('Error updating status:', error);
      Swal.fire('Error', 'Failed to update status', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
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

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-maroon-darker flex items-center gap-2">
            <CalendarDays className="text-gold" size={32} />
            Restaurant Bookings
          </h1>
          <p className="text-maroon-darker/60 mt-1">Manage table reservations and parcel orders.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-gold/40 flex flex-col items-center">
          <CalendarDays size={48} className="text-gold/50 mb-4" />
          <h3 className="text-xl font-serif font-bold text-maroon-darker">No Bookings Yet</h3>
          <p className="text-maroon-darker/60 mt-2 max-w-md">You don't have any Restaurant bookings at the moment. When devotees book tables or parcels, they will appear here.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gold/20 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-premium border-b border-gold/20">
                  <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Devotee</th>
                  <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Booking ID</th>
                  <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Date & Time</th>
                  <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Order Info</th>
                  <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(booking => (
                  <tr key={booking._id} className="hover:bg-gold/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-maroon-darker">{booking.user?.name || 'Unknown'}</div>
                      <div className="text-xs text-maroon-darker/60">{booking.user?.phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-maroon-darker text-sm">
                        #{booking._id.slice(-6).toUpperCase()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-maroon-darker whitespace-nowrap">
                        {formatDate(booking.checkInDate)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-maroon-darker">
                        {booking.dishsRequired} {booking.dishType === 'Parcel' ? 'Parcels' : 'Tables'} ({booking.guests?.adults || 1}A, {booking.guests?.children || 0}C)
                      </div>
                      {booking.dishType && <div className="text-xs font-bold text-gold capitalize">{booking.dishType}</div>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-left space-x-2 whitespace-nowrap">
                      <button 
                        onClick={() => {
                          setSelectedBooking(booking);
                          setIsViewModalOpen(true);
                        }}
                        className="px-3 py-1.5 text-xs font-bold bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors inline-flex items-center gap-1" 
                        title="View Details"
                      >
                        <Eye size={14} /> View
                      </button>

                      {(booking.status === 'Pending Request' || booking.status === 'Quote Sent') && (
                        <>
                          <button
                            onClick={() => {
                              setSelectedBooking(booking);
                              setQuoteData({ quotedTotalAmount: booking.quotedTotalAmount || '', advanceRequired: booking.advanceRequired || '', staffMessage: booking.staffMessage || '' });
                              setIsQuoteModalOpen(true);
                            }}
                        className="px-3 py-1.5 text-xs font-bold bg-maroon text-white rounded-lg hover:bg-maroon-darker transition-colors"
                      >{booking.status === 'Quote Sent' ? 'Update Quote' : 'Send Quote'}</button>
                      <button
                        onClick={() => {
                          setSelectedBooking(booking);
                          setAlternateData({ 
                            proposedCheckInDate: booking.checkInDate.split('T')[0], 
                            proposedCheckOutDate: booking.checkOutDate.split('T')[0], 
                            proposedDishs: booking.dishsRequired, 
                            proposedDishType: booking.dishType || '',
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
                  
                  {booking.status === 'Confirmed' && (
                     <button
                     disabled={actionLoading}
                     onClick={() => handleStatusUpdate(booking._id, 'Completed')}
                     className="px-3 py-1.5 text-xs font-bold bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                   >
                     Mark Completed
                   </button>
                  )}
                  
                  {(booking.status === 'Pending Request' || booking.status === 'Quote Sent' || booking.status === 'Alternate Proposed') && (
                     <button
                     disabled={actionLoading}
                     onClick={() => handleStatusUpdate(booking._id, 'Cancelled')}
                     className="px-3 py-1.5 text-xs font-bold bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                   >
                     Reject
                   </button>
                  )}
                </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {isViewModalOpen && selectedBooking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-gold/20 flex justify-between items-center bg-premium sticky top-0">
              <h3 className="font-bold text-maroon text-lg font-serif flex items-center gap-2">
                Booking Details
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusColor(selectedBooking.status)}`}>
                  {selectedBooking.status}
                </span>
              </h3>
              <button onClick={() => setIsViewModalOpen(false)} className="text-gray-400 hover:text-maroon transition-colors"><X size={20} /></button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Customer Info */}
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Guest Information</h4>
                <div className="space-y-2 text-sm text-gray-800">
                  <p><strong className="font-semibold text-gray-600">Name:</strong> {selectedBooking.user?.name || 'N/A'}</p>
                  <p><strong className="font-semibold text-gray-600">Email:</strong> {selectedBooking.user?.email || 'N/A'}</p>
                  <p><strong className="font-semibold text-gray-600">Phone:</strong> {selectedBooking.user?.phone || 'N/A'}</p>
                  <p><strong className="font-semibold text-gray-600">Booking ID:</strong> {selectedBooking._id}</p>
                </div>
              </div>

              {/* Booking Details */}
              <div className="bg-premium p-5 rounded-xl border border-gold/30">
                <h4 className="text-sm font-bold text-maroon-darker mb-4 border-b border-gold/20 pb-2">Reservation Details</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-maroon-darker/60 mb-1">Date & Time</p>
                    <p className="font-bold text-maroon-darker">{formatDate(selectedBooking.checkInDate)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-maroon-darker/60 mb-1">Booking Type</p>
                    <p className="font-bold text-maroon-darker">{selectedBooking.dishType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-maroon-darker/60 mb-1">{selectedBooking.dishType === 'Parcel' ? 'Parcels' : 'Tables'}</p>
                    <p className="font-bold text-maroon-darker">{selectedBooking.dishsRequired}</p>
                  </div>
                  <div>
                    <p className="text-xs text-maroon-darker/60 mb-1">Guests</p>
                    <p className="font-bold text-maroon-darker">{selectedBooking.guests?.adults} Adults, {selectedBooking.guests?.children} Children</p>
                  </div>
                </div>

                {selectedBooking.selectedDishes && selectedBooking.selectedDishes.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gold/10">
                    <p className="text-xs font-bold text-maroon-darker mb-2">Selected Items</p>
                    <div className="space-y-2">
                      {selectedBooking.selectedDishes.map((dish, i) => (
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

                {selectedBooking.specialRequests && (
                  <div className="mt-4 bg-white p-3 rounded-lg border border-gold/20">
                    <p className="text-xs text-maroon-darker/60 mb-1 font-bold">Special Requests / Notes</p>
                    <p className="text-sm text-maroon-darker italic">{selectedBooking.specialRequests}</p>
                  </div>
                )}
              </div>

              {/* Pricing & Quotes (If any) */}
              {(selectedBooking.quotedTotalAmount || selectedBooking.status === 'Confirmed') && (
                <div className="bg-green-50 p-5 rounded-xl border border-green-100">
                  <h4 className="text-sm font-bold text-green-800 mb-4 border-b border-green-200 pb-2">Pricing & Payment</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-green-700/70 mb-1">Total Amount</p>
                      <p className="font-bold text-green-800 text-lg">₹{selectedBooking.quotedTotalAmount || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-green-700/70 mb-1">Advance Required / Paid</p>
                      <p className="font-bold text-green-800 text-lg">₹{selectedBooking.advanceRequired || 'N/A'}</p>
                    </div>
                  </div>
                  {selectedBooking.paymentStatus && (
                    <div className="mt-3">
                      <p className="text-xs text-green-700/70 mb-1">Payment Status</p>
                      <p className="font-bold text-green-800">{selectedBooking.paymentStatus}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
              <button onClick={() => setIsViewModalOpen(false)} className="px-6 py-2 rounded-xl font-bold text-maroon bg-white border border-maroon hover:bg-maroon/5 transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Send Quote Modal */}
      {isQuoteModalOpen && selectedBooking && (
        <div className="fixed inset-0 bg-maroon-darker/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-gold/20 flex justify-between items-center bg-premium">
              <h3 className="font-bold text-maroon text-lg font-serif">Send Quote (Confirm)</h3>
              <button onClick={() => setIsQuoteModalOpen(false)} className="text-maroon-darker/50 hover:text-maroon"><X size={20} /></button>
            </div>
            <form onSubmit={handleSendQuote} className="p-6 space-y-4 overflow-y-auto">
              <div className="text-sm text-maroon-darker/80 bg-gold/10 p-3 rounded-xl border border-gold/20">
                Booking for <strong>{selectedBooking.user?.name}</strong><br/>
                Date: {formatDate(selectedBooking.checkInDate)}<br/>
                Type: {selectedBooking.dishType} ({selectedBooking.dishsRequired})
              </div>

              {selectedBooking.selectedDishes && selectedBooking.selectedDishes.length > 0 && (
                <div className="text-sm text-maroon-darker bg-white p-3 rounded-xl border border-gold/20">
                  <p className="font-bold border-b border-gold/10 pb-1 mb-2">Selected Items</p>
                  <div className="space-y-1">
                    {selectedBooking.selectedDishes.map((dish, i) => (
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
                <textarea value={quoteData.staffMessage} onChange={(e) => setQuoteData({...quoteData, staffMessage: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon" rows="3" placeholder="Dishs are available. Please pay the advance to confirm..."></textarea>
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
      {isAlternateModalOpen && selectedBooking && (
        <div className="fixed inset-0 bg-maroon-darker/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gold/20 flex justify-between items-center bg-premium sticky top-0 z-10">
              <h3 className="font-bold text-maroon text-lg font-serif">Propose Alternate Options</h3>
              <button onClick={() => setIsAlternateModalOpen(false)} className="text-maroon-darker/50 hover:text-maroon"><X size={20} /></button>
            </div>
            <form onSubmit={handleProposeAlternate} className="p-6 space-y-4">
              <div className="text-sm text-maroon-darker/80 bg-red-50 p-3 rounded-xl border border-red-100">
                Original Request: <strong>{formatDate(selectedBooking.checkInDate)}</strong> ({selectedBooking.dishsRequired} {selectedBooking.dishType})
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-maroon-darker mb-1">New Date</label>
                  <input type="date" required value={alternateData.proposedCheckInDate} onChange={(e) => setAlternateData({...alternateData, proposedCheckInDate: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-maroon-darker mb-1">New Time</label>
                  <input type="time" required value={alternateData.proposedCheckOutDate} onChange={(e) => setAlternateData({...alternateData, proposedCheckOutDate: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-maroon-darker mb-1">Tables/Parcels</label>
                  <input type="number" required value={alternateData.proposedDishs} onChange={(e) => setAlternateData({...alternateData, proposedDishs: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-maroon-darker mb-1">Type</label>
                  <input type="text" value={alternateData.proposedDishType} onChange={(e) => setAlternateData({...alternateData, proposedDishType: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon" placeholder="e.g. Dine-in" />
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
                <textarea required value={alternateData.staffMessage} onChange={(e) => setAlternateData({...alternateData, staffMessage: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon" rows="3" placeholder="Dishs are full on your dates. We can offer you these alternative dates..."></textarea>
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
    </div>
  );
}
