import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { Home, ArrowRight, Loader2, CalendarDays } from 'lucide-react';

export default function AshramRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  
  // Modals state
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [isAlternateModalOpen, setIsAlternateModalOpen] = useState(false);

  // Form states
  const [quoteData, setQuoteData] = useState({ quotedMinimumDonation: '', advanceRequired: '', staffMessage: '' });
  const [alternateData, setAlternateData] = useState({ proposedCheckInDate: '', proposedCheckOutDate: '', proposedRooms: '', proposedRoomType: '', quotedMinimumDonation: '', advanceRequired: '', staffMessage: '' });

  const fetchRequests = async () => {
    try {
      const params = {};
      const mandir_id = localStorage.getItem('mandir_id');
      const dham_id = localStorage.getItem('dham_id');
      if (mandir_id) params.mandir = mandir_id;
      if (dham_id) params.dham = dham_id;

      const res = await axiosInstance.get('/ashram-bookings/staff-view', { params });
      setRequests(res.data.data);
    } catch (error) {
      console.error('Error fetching ashram requests:', error);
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
    try {
      await axiosInstance.put(`/ashram-bookings/${selectedRequest._id}/send-quote`, quoteData);
      setIsQuoteModalOpen(false);
      fetchRequests();
    } catch (error) {
      console.error('Error sending quote:', error);
      alert('Failed to send quote');
    }
  };

  const handleProposeAlternate = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.put(`/ashram-bookings/${selectedRequest._id}/propose-alternate`, alternateData);
      setIsAlternateModalOpen(false);
      fetchRequests();
    } catch (error) {
      console.error('Error proposing alternate:', error);
      alert('Failed to propose alternate');
    }
  };

  const handleStatusUpdate = async (id, status) => {
    if (!window.confirm(`Are you sure you want to mark this as ${status}?`)) return;
    try {
      await axiosInstance.put(`/ashram-bookings/${id}/status`, { status });
      fetchRequests();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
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
    return new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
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
          <h1 className="text-2xl sm:text-3xl font-bold text-maroon-darker font-serif">Ashram Requests</h1>
          <p className="text-maroon-darker/60 mt-1">Manage accommodation and seva requests for Ashrams.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gold/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-premium border-b border-gold/20">
                <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Devotee</th>
                <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Ashram</th>
                <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Dates</th>
                <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Details</th>
                <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-sm font-bold text-maroon uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/10">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-maroon-darker/50">
                    No ashram requests found.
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
                        <Home size={14} /> {req.ashram?.name || 'Unknown Ashram'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-maroon-darker whitespace-nowrap">
                        {formatDate(req.checkInDate)} <ArrowRight size={12} className="inline text-gold" /> {formatDate(req.checkOutDate)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-maroon-darker">{req.requestType}</div>
                      {req.requestType !== 'Seva Only' && (
                        <div className="text-xs text-maroon-darker/70 mt-1">
                          {req.roomsRequired} Rooms ({req.guests.adults}A, {req.guests.children}C)
                        </div>
                      )}
                      {req.sevaInterests && req.sevaInterests.length > 0 && (
                        <div className="text-xs text-maroon mt-1 font-semibold border border-maroon/20 bg-maroon/5 inline-block px-2 py-0.5 rounded">
                          {req.sevaInterests.join(', ')}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(req.status)}`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {req.status === 'Pending Request' && (
                        <>
                          <button
                            onClick={() => {
                              setSelectedRequest(req);
                              setQuoteData({ quotedMinimumDonation: '', advanceRequired: '', staffMessage: '' });
                              setIsQuoteModalOpen(true);
                            }}
                            className="px-3 py-1.5 text-xs font-bold bg-maroon text-white rounded-lg hover:bg-maroon-darker transition-colors"
                          >
                            Approve/Quote
                          </button>
                          <button
                            onClick={() => {
                              setSelectedRequest(req);
                              setAlternateData({ 
                                proposedCheckInDate: req.checkInDate.split('T')[0], 
                                proposedCheckOutDate: req.checkOutDate.split('T')[0], 
                                proposedRooms: req.roomsRequired, 
                                proposedRoomType: req.roomType || '',
                                quotedMinimumDonation: '', advanceRequired: '', staffMessage: '' 
                              });
                              setIsAlternateModalOpen(true);
                            }}
                            className="px-3 py-1.5 text-xs font-bold bg-white text-maroon border border-maroon rounded-lg hover:bg-maroon/5 transition-colors"
                          >
                            Suggest Alt.
                          </button>
                        </>
                      )}
                      
                      {req.status === 'Confirmed' && (
                         <button
                         onClick={() => handleStatusUpdate(req._id, 'Completed')}
                         className="px-3 py-1.5 text-xs font-bold bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                       >
                         Mark Completed
                       </button>
                      )}
                      
                      {(req.status === 'Pending Request' || req.status === 'Quote Sent' || req.status === 'Alternate Proposed') && (
                        <button
                          onClick={() => handleStatusUpdate(req._id, 'Cancelled')}
                          className="px-3 py-1.5 text-xs font-bold bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                        >
                          Cancel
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

      {/* Quote Modal */}
      {isQuoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-maroon-darker/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-gold/20 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-premium p-6 border-b border-gold/20">
              <h2 className="text-2xl font-serif font-bold text-maroon">Approve Request</h2>
              <p className="text-maroon-darker/60 text-sm mt-1">Set suggested donation or minimum advance if required.</p>
            </div>
            
            <form onSubmit={handleSendQuote} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Suggested Donation / Total (₹)</label>
                <input type="number" required value={quoteData.quotedMinimumDonation} onChange={(e) => setQuoteData({...quoteData, quotedMinimumDonation: e.target.value})} className="w-full px-4 py-2 bg-white border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" placeholder="Enter 0 if free" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Advance Required to Confirm (₹)</label>
                <input type="number" required value={quoteData.advanceRequired} onChange={(e) => setQuoteData({...quoteData, advanceRequired: e.target.value})} className="w-full px-4 py-2 bg-white border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" placeholder="Enter 0 if no advance needed" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Message to Devotee</label>
                <textarea value={quoteData.staffMessage} onChange={(e) => setQuoteData({...quoteData, staffMessage: e.target.value})} className="w-full px-4 py-2 bg-white border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none resize-none" rows="3" placeholder="Any instructions..."></textarea>
              </div>
              <div className="flex gap-3 pt-4 border-t border-gold/10">
                <button type="button" onClick={() => setIsQuoteModalOpen(false)} className="flex-1 px-4 py-2 bg-premium border border-gold/30 text-maroon font-bold rounded-xl hover:bg-gold/10">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-maroon text-white font-bold rounded-xl hover:bg-maroon-darker">Send & Approve</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Alternate Options Modal */}
      {isAlternateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-maroon-darker/40 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-gold/20 animate-in fade-in zoom-in-95 duration-200 my-8">
            <div className="bg-premium p-6 border-b border-gold/20">
              <h2 className="text-2xl font-serif font-bold text-maroon">Propose Alternate</h2>
              <p className="text-maroon-darker/60 text-sm mt-1">Suggest different dates or accommodation types.</p>
            </div>
            
            <form onSubmit={handleProposeAlternate} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Check-in</label>
                  <input type="date" required value={alternateData.proposedCheckInDate} onChange={(e) => setAlternateData({...alternateData, proposedCheckInDate: e.target.value})} className="w-full px-4 py-2 bg-white border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Check-out</label>
                  <input type="date" required value={alternateData.proposedCheckOutDate} onChange={(e) => setAlternateData({...alternateData, proposedCheckOutDate: e.target.value})} className="w-full px-4 py-2 bg-white border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Rooms</label>
                  <input type="number" value={alternateData.proposedRooms} onChange={(e) => setAlternateData({...alternateData, proposedRooms: e.target.value})} className="w-full px-4 py-2 bg-white border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Room Type</label>
                  <input type="text" value={alternateData.proposedRoomType} onChange={(e) => setAlternateData({...alternateData, proposedRoomType: e.target.value})} className="w-full px-4 py-2 bg-white border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Suggested Donation</label>
                  <input type="number" required value={alternateData.quotedMinimumDonation} onChange={(e) => setAlternateData({...alternateData, quotedMinimumDonation: e.target.value})} className="w-full px-4 py-2 bg-white border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Advance Req.</label>
                  <input type="number" required value={alternateData.advanceRequired} onChange={(e) => setAlternateData({...alternateData, advanceRequired: e.target.value})} className="w-full px-4 py-2 bg-white border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Message (Why alternate?)</label>
                <textarea value={alternateData.staffMessage} onChange={(e) => setAlternateData({...alternateData, staffMessage: e.target.value})} className="w-full px-4 py-2 bg-white border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none resize-none" rows="2"></textarea>
              </div>
              <div className="flex gap-3 pt-4 border-t border-gold/10">
                <button type="button" onClick={() => setIsAlternateModalOpen(false)} className="flex-1 px-4 py-2 bg-premium border border-gold/30 text-maroon font-bold rounded-xl hover:bg-gold/10">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-maroon text-white font-bold rounded-xl hover:bg-maroon-darker">Propose Alternate</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
