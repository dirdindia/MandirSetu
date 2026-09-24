import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { Search, MapPin, Calendar, Clock, Ticket } from 'lucide-react';


export default function EventBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await axiosInstance.get('/events/all-bookings');
        setBookings(res.data.data || []);
      } catch (err) {
        console.error('Failed to fetch event bookings', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const filteredBookings = bookings.filter(b => 
    b.event?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-maroon mb-2">Event Bookings</h1>
          <p className="text-maroon-darker/70">Manage and view all passes booked by devotees for Kathas and Events.</p>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold h-5 w-5" />
          <input 
            type="text" 
            placeholder="Search by event or user..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none w-full md:w-64"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-maroon"></div>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gold/20 p-12 text-center">
          <Ticket className="mx-auto h-12 w-12 text-gold mb-4" />
          <h3 className="text-lg font-bold text-maroon mb-2">No Bookings Found</h3>
          <p className="text-maroon-darker/70">There are no event bookings yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredBookings.map((booking) => (
            <div key={booking._id} className="bg-white rounded-2xl shadow-sm border border-gold/20 p-6 flex flex-col sm:flex-row gap-6 relative overflow-hidden">
              {/* Status Ribbon */}
              <div className={`absolute top-4 -right-8 px-10 py-1 text-[10px] font-bold text-white uppercase tracking-wider rotate-45 shadow-sm
                  ${booking.bookingStatus === 'Confirmed' ? 'bg-green-600' : 'bg-red-500'}`}
              >
                {booking.bookingStatus}
              </div>

              <div className="w-full sm:w-32 h-32 rounded-xl overflow-hidden shrink-0 border border-slate-100 hidden sm:block">
                <img 
                  src={booking.event?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(booking.event?.title || 'Event')}&background=dfba6b&color=5a1617`} 
                  alt={booking.event?.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1">
                <h3 className="text-xl font-bold text-maroon mb-1 pr-6">{booking.event?.title || 'Unknown Event'}</h3>
                
                <div className="flex flex-wrap gap-3 mb-4 text-xs font-medium text-maroon-darker/70">
                  <span className="flex items-center gap-1 bg-gold/10 px-2 py-1 rounded-md"><Calendar size={12}/> {booking.event?.date}</span>
                  <span className="flex items-center gap-1 bg-gold/10 px-2 py-1 rounded-md"><Clock size={12}/> {booking.event?.time}</span>
                </div>

                <div className="bg-premium p-4 rounded-xl border border-gold/20 mb-4">
                  <p className="text-sm font-bold text-maroon-darker mb-1">Devotee Details</p>
                  <p className="text-xs text-maroon-darker/80">{booking.user?.name || 'Unknown User'}</p>
                  <p className="text-xs text-maroon-darker/80">{booking.user?.email}</p>
                  {booking.user?.phone && <p className="text-xs text-maroon-darker/80">{booking.user.phone}</p>}
                </div>

                <div className="flex items-center justify-between border-t border-gold/20 pt-4">
                  <div>
                    <p className="text-[10px] font-bold text-maroon/60 uppercase">Passes</p>
                    <p className="font-bold text-maroon flex items-center gap-1"><Ticket size={14} className="text-gold"/> {booking.numberOfPasses}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-maroon/60 uppercase">Total Amount</p>
                    <p className="font-bold text-maroon">{booking.totalAmount > 0 ? `₹${booking.totalAmount}` : 'Free'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-maroon/60 uppercase">Payment</p>
                    <p className={`font-bold text-xs ${booking.paymentStatus === 'Completed' ? 'text-green-600' : 'text-orange-500'}`}>
                      {booking.paymentStatus}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
