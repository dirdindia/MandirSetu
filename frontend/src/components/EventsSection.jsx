import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Ticket, X } from 'lucide-react';
import api from '../api';
import Swal from 'sweetalert2';

export default function EventsSection({ entityId, entityType }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [numberOfPasses, setNumberOfPasses] = useState(1);
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await api.get('/events');
        // Filter events that belong to this dham or mandir
        const filtered = res.data.filter(e => {
          if (entityType === 'dham' && e.dham === entityId) return true;
          if (entityType === 'mandir' && e.mandir === entityId) return true;
          return false;
        });
        setEvents(filtered);
      } catch (err) {
        console.error('Failed to fetch events', err);
      } finally {
        setLoading(false);
      }
    };
    if (entityId) {
      fetchEvents();
    }
  }, [entityId, entityType]);

  const handleBookClick = (event) => {
    const token = localStorage.getItem('auth-token');
    if (!token) {
      Swal.fire({
        icon: 'warning',
        title: 'Login Required',
        text: 'Please login to book a pass.',
        confirmButtonColor: '#5a1617'
      });
      return;
    }
    setSelectedEvent(event);
    setNumberOfPasses(1);
  };

  const handleConfirmBooking = async () => {
    if (numberOfPasses < 1) return;
    setIsBooking(true);
    try {
      const totalAmount = selectedEvent.ticketPrice * numberOfPasses;
      await api.post('/events/book', {
        eventId: selectedEvent._id,
        numberOfPasses,
        totalAmount
      });
      
      Swal.fire({
        icon: 'success',
        title: 'Booking Confirmed!',
        text: `You have successfully booked ${numberOfPasses} pass(es) for ${selectedEvent.title}.`,
        confirmButtonColor: '#5a1617'
      });
      
      // Update local seats
      setEvents(events.map(e => {
        if (e._id === selectedEvent._id) {
          return { ...e, bookedSeats: (e.bookedSeats || 0) + numberOfPasses };
        }
        return e;
      }));
      
      setSelectedEvent(null);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Booking Failed',
        text: err.response?.data?.message || 'Something went wrong',
        confirmButtonColor: '#5a1617'
      });
    } finally {
      setIsBooking(false);
    }
  };

  if (loading || events.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
      <div className="text-center mb-10">
        <h3 className="text-2xl sm:text-3xl font-serif text-[#5a1617] uppercase tracking-widest font-bold">
           Ongoing Kathas & Events
        </h3>
        <p className="text-[#5a1617]/70 font-serif italic mt-2">Join the spiritual gatherings and celebrations</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {events.map((event, idx) => (
          <motion.div 
            key={event._id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white rounded-3xl overflow-hidden border border-[#dfba6b]/30 shadow-md flex flex-col sm:flex-row group hover:shadow-xl transition-all duration-300"
          >
            {/* Event Image */}
            <div className="w-full sm:w-2/5 h-48 sm:h-auto overflow-hidden relative">
              <img 
                src={event.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(event.title)}&background=dfba6b&color=5a1617`} 
                alt={event.title} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute top-3 left-3 bg-[#5a1617]/90 text-[#dfba6b] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide backdrop-blur-sm">
                {event.category}
              </div>
            </div>
            
            {/* Event Details */}
            <div className="w-full sm:w-3/5 p-5 flex flex-col justify-between">
              <div>
                <h4 className="text-xl font-bold text-[#5a1617] mb-3 leading-tight">{event.title}</h4>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-[#5a1617]/80">
                    <Calendar size={14} className="text-[#c09642]" />
                    <span>{event.date}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[#5a1617]/80">
                    <Clock size={14} className="text-[#c09642]" />
                    <span>{event.time}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[#5a1617]/80">
                    <MapPin size={14} className="text-[#c09642]" />
                    <span className="truncate">{event.location}</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-[#dfba6b]/20 flex items-center justify-between">
                {event.isBookingAvailable ? (
                  <>
                    <div className="flex flex-col">
                      <span className="text-xs text-[#5a1617]/60 font-semibold uppercase">Ticket Price</span>
                      <span className="text-lg font-bold text-[#c09642]">
                        {event.ticketPrice > 0 ? `₹${event.ticketPrice}` : 'Free'}
                      </span>
                    </div>
                    <button 
                      onClick={() => handleBookClick(event)}
                      className="flex items-center gap-2 bg-[#5a1617] hover:bg-[#3d0b0d] text-[#dfba6b] px-5 py-2 rounded-full text-sm font-bold transition-colors"
                    >
                      <Ticket size={16} /> Book Pass
                    </button>
                  </>
                ) : (
                  <div className="w-full text-center py-2 bg-[#fcf7ed] text-[#5a1617]/70 rounded-full text-sm font-medium border border-[#dfba6b]/20">
                    Open for All • No Booking Required
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Booking Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl overflow-hidden max-w-md w-full shadow-2xl border border-[#dfba6b]/30"
          >
            <div className="bg-[#5a1617] p-5 flex justify-between items-center relative">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10 mix-blend-overlay"></div>
              <h3 className="text-xl font-bold text-[#dfba6b] relative z-10">Book Event Pass</h3>
              <button 
                onClick={() => setSelectedEvent(null)}
                className="text-[#dfba6b] hover:text-white relative z-10 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6">
              <h4 className="text-xl font-bold text-[#5a1617] mb-2">{selectedEvent.title}</h4>
              <p className="text-sm text-[#5a1617]/70 mb-6 flex gap-2 items-center">
                <Calendar size={14} className="text-[#c09642]"/> {selectedEvent.date} at {selectedEvent.time}
              </p>
              
              <div className="bg-[#fcf7ed] p-4 rounded-2xl border border-[#dfba6b]/20 mb-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[#5a1617] font-semibold">Price per Pass</span>
                  <span className="text-lg font-bold text-[#c09642]">
                    {selectedEvent.ticketPrice > 0 ? `₹${selectedEvent.ticketPrice}` : 'Free'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[#5a1617] font-semibold">Available Seats</span>
                  <span className="text-sm font-medium text-[#5a1617]/80">
                    {selectedEvent.totalSeats - (selectedEvent.bookedSeats || 0)} left
                  </span>
                </div>
                
                <div className="flex justify-between items-center pt-4 border-t border-[#dfba6b]/20">
                  <span className="text-[#5a1617] font-semibold">Number of Passes</span>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => setNumberOfPasses(Math.max(1, numberOfPasses - 1))}
                      className="w-8 h-8 rounded-full bg-white border border-[#dfba6b]/40 text-[#5a1617] font-bold flex items-center justify-center hover:bg-[#dfba6b]/10"
                    >-</button>
                    <span className="font-bold text-[#5a1617] w-4 text-center">{numberOfPasses}</span>
                    <button 
                      onClick={() => setNumberOfPasses(Math.min(selectedEvent.totalSeats - (selectedEvent.bookedSeats || 0), numberOfPasses + 1))}
                      className="w-8 h-8 rounded-full bg-white border border-[#dfba6b]/40 text-[#5a1617] font-bold flex items-center justify-center hover:bg-[#dfba6b]/10"
                    >+</button>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between items-center mb-6 px-2">
                <span className="text-lg font-bold text-[#5a1617]">Total Amount</span>
                <span className="text-2xl font-bold text-[#c09642]">
                  {selectedEvent.ticketPrice > 0 ? `₹${selectedEvent.ticketPrice * numberOfPasses}` : 'Free'}
                </span>
              </div>
              
              <button 
                onClick={handleConfirmBooking}
                disabled={isBooking}
                className="w-full bg-[#5a1617] hover:bg-[#3d0b0d] text-[#dfba6b] py-3.5 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-70 disabled:hover:shadow-lg"
              >
                {isBooking ? 'Processing...' : (selectedEvent.ticketPrice > 0 ? 'Pay & Book Now' : 'Confirm Free Booking')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
}
