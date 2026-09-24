import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Ticket, AlertCircle } from 'lucide-react';
import api from '../../api';

export default function MyEventBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const token = localStorage.getItem('auth-token');
        if (!token) {
          navigate('/signin');
          return;
        }
        const res = await api.get('/events/my-bookings', {
          headers: { 'auth-token': token }
        });
        setBookings(res.data);
      } catch (err) {
        console.error('Failed to fetch event bookings', err);
        if (err.response?.status === 401 || err.response?.status === 403) {
          localStorage.removeItem('auth-token');
          navigate('/signin');
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchBookings();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex justify-center items-center bg-premium">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="rounded-full h-12 w-12 border-b-2 border-[#5a1617]"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#5a1617] mb-2">My Event Bookings</h1>
          <p className="text-[#5a1617]/70">View and manage your spiritual event passes and katha bookings.</p>
        </div>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-[#dfba6b]/20">
            <div className="w-20 h-20 bg-[#fcf7ed] rounded-full flex items-center justify-center mx-auto mb-4 text-[#c09642]">
              <Ticket size={32} />
            </div>
            <h3 className="text-xl font-bold text-[#5a1617] mb-2">No Bookings Found</h3>
            <p className="text-[#5a1617]/70 mb-6">You haven't booked any event passes yet.</p>
            <Link to="/events" className="inline-block bg-[#5a1617] text-[#dfba6b] px-6 py-2 rounded-full font-bold hover:bg-[#3d0b0d] transition-colors">
              Explore Events
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking, idx) => (
              <motion.div 
                key={booking._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white rounded-3xl p-6 shadow-sm border border-[#dfba6b]/30 flex flex-col md:flex-row gap-6 relative overflow-hidden"
              >
                {/* Status Ribbon */}
                <div className={`absolute top-4 -right-8 px-10 py-1 text-xs font-bold text-white uppercase tracking-wider rotate-45 shadow-sm
                  ${booking.bookingStatus === 'Confirmed' ? 'bg-green-600' : 'bg-red-500'}`}
                >
                  {booking.bookingStatus}
                </div>

                {/* Event Image */}
                <div className="w-full md:w-48 h-32 rounded-2xl overflow-hidden shrink-0 border border-slate-100">
                  <img 
                    src={booking.event?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(booking.event?.title || 'Event')}&background=dfba6b&color=5a1617`} 
                    alt={booking.event?.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Event Details */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2 pr-12">
                    <h3 className="text-xl font-bold text-[#5a1617]">{booking.event?.title || 'Unknown Event'}</h3>
                  </div>
                  
                  <div className="flex flex-wrap gap-y-2 gap-x-6 mb-4 text-sm text-[#5a1617]/70">
                    <div className="flex items-center gap-1.5"><Calendar size={14} className="text-[#c09642]"/> {booking.event?.date}</div>
                    <div className="flex items-center gap-1.5"><Clock size={14} className="text-[#c09642]"/> {booking.event?.time}</div>
                    <div className="flex items-center gap-1.5"><MapPin size={14} className="text-[#c09642]"/> {booking.event?.location}</div>
                  </div>
                  
                  <div className="bg-[#fcf7ed] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 border border-[#dfba6b]/20">
                    <div>
                      <p className="text-xs font-semibold text-[#5a1617]/60 uppercase tracking-wider mb-1">Passes</p>
                      <p className="font-bold text-[#5a1617] flex items-center gap-1"><Ticket size={16} className="text-[#c09642]"/> {booking.numberOfPasses} x Pass</p>
                    </div>
                    
                    <div>
                      <p className="text-xs font-semibold text-[#5a1617]/60 uppercase tracking-wider mb-1">Payment Status</p>
                      <p className={`font-bold ${booking.paymentStatus === 'Completed' ? 'text-green-600' : 'text-orange-500'}`}>
                        {booking.paymentStatus}
                      </p>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-xs font-semibold text-[#5a1617]/60 uppercase tracking-wider mb-1">Total Paid</p>
                      <p className="font-bold text-xl text-[#c09642]">{booking.totalAmount > 0 ? `₹${booking.totalAmount}` : 'Free'}</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex items-center gap-2 text-xs text-[#5a1617]/50">
                    <AlertCircle size={12} />
                    <span>Booking ID: {booking._id} • Booked on {new Date(booking.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
