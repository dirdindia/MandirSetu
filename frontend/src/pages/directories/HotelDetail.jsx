import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api';
import { X, CalendarDays, Users, Bed, MessageSquare, Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';

export default function HotelDetail() {
  const { id } = useParams();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingData, setBookingData] = useState({
    checkInDate: '',
    checkOutDate: '',
    guests: { adults: 2, children: 0 },
    roomsRequired: 1,
    roomType: '',
    specialRequests: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [availableRooms, setAvailableRooms] = useState(null);
  const [fetchingAvailability, setFetchingAvailability] = useState(false);

  useEffect(() => {
    const fetchAvailability = async () => {
      if (bookingData.checkInDate && bookingData.checkOutDate) {
        setFetchingAvailability(true);
        try {
          const res = await api.get(`/hotel-bookings/availability/${id}?checkInDate=${bookingData.checkInDate}&checkOutDate=${bookingData.checkOutDate}`);
          setAvailableRooms(res.data.data);
          
          // Reset roomType if currently selected room is not available
          if (bookingData.roomType) {
            const selectedRoom = res.data.data.find(r => r.roomType === bookingData.roomType);
            if (!selectedRoom || selectedRoom.availableRooms < bookingData.roomsRequired) {
              setBookingData(prev => ({ ...prev, roomType: '' }));
            }
          }
        } catch (error) {
          console.error("Error fetching availability:", error);
        } finally {
          setFetchingAvailability(false);
        }
      } else {
        setAvailableRooms(null);
      }
    };
    fetchAvailability();
  }, [bookingData.checkInDate, bookingData.checkOutDate, id, bookingData.roomsRequired]);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/hotels/${id}`);
        setHotel(res.data);
      } catch (err) {
        console.error('Failed to fetch hotel details', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
    window.scrollTo(0, 0);
  }, [id]);

    const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/hotel-bookings/request', {
        hotelId: id,
        ...bookingData
      });
      Swal.fire({
        title: 'Success!',
        text: 'Booking request submitted successfully! Staff will review and send a quote.',
        icon: 'success',
        confirmButtonColor: '#791916'
      });
      setIsBookingModalOpen(false);
    } catch (error) {
      console.error('Error submitting booking', error);
      Swal.fire({
        title: 'Error!',
        text: error.response?.data?.message || 'Failed to submit booking request. Make sure you are logged in.',
        icon: 'error',
        confirmButtonColor: '#791916'
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-12 bg-premium flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen pt-24 pb-12 bg-premium flex flex-col justify-center items-center">
        <h2 className="text-3xl font-serif font-bold text-maroon mb-4">Hotel Not Found</h2>
        <button onClick={() => window.history.back()} className="mt-4 px-6 py-2 rounded-xl bg-white border border-gold/30 text-maroon font-bold hover:bg-gold/10 transition-all shadow-sm">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 bg-premium min-h-screen font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button onClick={() => window.history.back()} className="inline-flex items-center text-gold hover:text-maroon font-semibold mb-6 transition-colors">
          &larr; Back to Services
        </button>

        <div className="bg-white rounded-3xl shadow-xl shadow-maroon/5 overflow-hidden border border-gold/20">
          <div className="bg-gradient-to-br from-maroon/5 to-gold/10 p-8 sm:p-10 border-b border-gold/20 flex flex-col md:flex-row items-center md:items-start gap-8">
            <div className="flex-shrink-0 w-40 h-40 sm:w-56 sm:h-56 rounded-3xl overflow-hidden shadow-xl shadow-maroon/10 border-4 border-white bg-white">
              <img 
                src={hotel.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(hotel.name)}&background=791916&color=fff&size=512`} 
                alt={hotel.name} 
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(hotel.name)}&background=791916&color=fff&size=512` }}
              />
            </div>
            <div className="flex-grow text-center md:text-left flex flex-col justify-center sm:pt-4">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-4">
                <span className="bg-maroon text-premium text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider border border-gold/30 shadow-sm">
                  Hotel
                </span>
                {hotel.starRating && (
                  <span className="bg-white text-maroon text-xs font-bold px-3 py-1.5 rounded-full border border-gold/30 shadow-sm flex items-center gap-1">
                    {hotel.starRating} Stars
                  </span>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-maroon mb-3 leading-tight">{hotel.name}</h1>
              <p className="text-maroon-darker/80 text-lg flex items-center justify-center md:justify-start font-medium">
                <span className="mr-2 text-gold">📍</span> {hotel.location?.city}, {hotel.location?.state}
              </p>
            </div>
          </div>

          <div className="p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-10">
              <section>
                <h2 className="text-2xl font-serif font-bold text-maroon mb-4 pb-2 border-b border-gold/20 inline-block">About the Hotel</h2>
                <p className="text-maroon-darker/80 leading-relaxed text-lg mt-2">
                  {hotel.description || 'No description available.'}
                </p>
              </section>

              {hotel.amenities && hotel.amenities.length > 0 && (
                <section>
                  <h2 className="text-xl font-serif font-bold text-maroon mb-4">Amenities</h2>
                  <div className="flex flex-wrap gap-3">
                    {hotel.amenities.map((amenity, idx) => (
                      <span key={idx} className="bg-maroon/5 text-maroon px-4 py-2 rounded-xl text-sm font-semibold border border-gold/20">
                        {amenity}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {hotel.roomTypes && hotel.roomTypes.length > 0 && (
                <section>
                  <h2 className="text-xl font-serif font-bold text-maroon mb-4">Room Types</h2>
                  <div className="flex flex-wrap gap-3">
                    {hotel.roomTypes.map((room, idx) => (
                      <span key={idx} className="bg-premium text-maroon-darker/80 px-4 py-2 rounded-xl text-sm font-semibold border border-gold/20 shadow-sm">
                        {room}
                      </span>
                    ))}
                  </div>
                </section>
              )}
              
              <section className="grid grid-cols-2 gap-6">
                 <div className="bg-premium p-6 rounded-2xl border border-gold/20 text-center shadow-sm hover:shadow-md transition-shadow">
                    <p className="text-sm font-bold text-gold uppercase tracking-wider">Banquet / Hall</p>
                    <p className="text-lg font-bold text-maroon mt-2">{hotel.hasHall ? 'Available' : 'Not Available'}</p>
                 </div>
                 <div className="bg-premium p-6 rounded-2xl border border-gold/20 text-center shadow-sm hover:shadow-md transition-shadow">
                    <p className="text-sm font-bold text-gold uppercase tracking-wider">Restaurant</p>
                    <p className="text-lg font-bold text-maroon mt-2">{hotel.foodAvailable ? 'Available' : 'Not Available'}</p>
                 </div>
              </section>
            </div>

            <div className="space-y-6">
              {hotel.startingPrice && (
                <div className="bg-gradient-to-br from-maroon to-[#4a0f0d] p-6 rounded-2xl border border-gold/30 shadow-lg text-center">
                  <h3 className="font-bold text-gold text-sm uppercase mb-2 tracking-wider">Starting Price</h3>
                  <p className="text-4xl font-serif font-bold text-premium">₹{hotel.startingPrice}</p>
                </div>
              )}

              <div className="bg-premium p-6 rounded-2xl border border-gold/20 shadow-sm">
                <h3 className="font-serif font-bold text-maroon mb-4 border-b border-gold/20 pb-3">Location</h3>
                <p className="text-maroon-darker/80 text-sm mb-5 leading-relaxed">{hotel.location?.address}, {hotel.location?.city}, {hotel.location?.state} {hotel.location?.pincode}</p>
                {hotel.geolocation?.latitude && (
                  <a href={`https://www.google.com/maps/search/?api=1&query=${hotel.geolocation.latitude},${hotel.geolocation.longitude}`} target="_blank" rel="noreferrer" className="block w-full text-center bg-white border border-gold/30 hover:bg-gold/10 text-maroon py-3 rounded-xl font-bold transition-all shadow-sm">
                    View on Maps
                  </a>
                )}
              </div>

              {(hotel.contact?.phone || hotel.contact?.email) && (
                <div className="bg-premium p-6 rounded-2xl border border-gold/20 shadow-sm">
                  <h3 className="font-serif font-bold text-maroon mb-4 border-b border-gold/20 pb-3">Contact Information</h3>
                  <ul className="space-y-4 text-sm text-maroon-darker/80">
                    {hotel.contact.managerName && <li><strong className="text-maroon">Manager:</strong> <span className="ml-1">{hotel.contact.managerName}</span></li>}
                    {hotel.contact.phone && <li className="flex items-center"><span className="text-gold mr-2">📞</span> {hotel.contact.phone}</li>}
                    {hotel.contact.email && <li className="flex items-center"><span className="text-gold mr-2">✉️</span> {hotel.contact.email}</li>}
                    {hotel.contact.website && <li className="flex items-center"><span className="text-gold mr-2">🌐</span> <a href={hotel.contact.website} target="_blank" rel="noreferrer" className="text-maroon hover:text-gold font-semibold transition-colors underline decoration-gold/40 underline-offset-4">Website</a></li>}
                  </ul>
                  
                  <button 
                    onClick={() => setIsBookingModalOpen(true)}
                    className="mt-6 block w-full text-center bg-gradient-to-r from-maroon to-maroon-dark hover:from-maroon-dark hover:to-maroon-darker text-premium py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-maroon/20"
                  >
                    Request Booking
                  </button>

                  {hotel.contact.phone && (
                    <a href={`tel:${hotel.contact.phone}`} className="mt-3 block w-full text-center bg-white border-2 border-maroon hover:bg-maroon/5 text-maroon py-3 rounded-xl font-bold transition-all">
                      Call Now
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {isBookingModalOpen && (
        <div className="fixed inset-0 bg-maroon-darker/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-gold/20 flex justify-between items-center bg-premium sticky top-0 z-10">
              <div>
                <h3 className="font-bold text-maroon text-2xl font-serif">Request Booking</h3>
                <p className="text-sm text-maroon-darker/70 mt-1">{hotel.name}</p>
              </div>
              <button onClick={() => setIsBookingModalOpen(false)} className="text-maroon-darker/50 hover:text-maroon bg-white p-2 rounded-full shadow-sm border border-gold/20">
                <X size={20} />
              </button>
            </div>
            
            <div className="overflow-y-auto p-6">
              <form id="booking-form" onSubmit={handleBookingSubmit} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-maroon-darker mb-2 flex items-center gap-2">
                      <CalendarDays size={16} className="text-gold" /> Check-in Date
                    </label>
                    <input 
                      type="date" 
                      required 
                      min={new Date().toISOString().split('T')[0]}
                      value={bookingData.checkInDate} 
                      onChange={(e) => setBookingData({...bookingData, checkInDate: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon bg-white" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-maroon-darker mb-2 flex items-center gap-2">
                      <CalendarDays size={16} className="text-gold" /> Check-out Date
                    </label>
                    <input 
                      type="date" 
                      required 
                      min={bookingData.checkInDate || new Date().toISOString().split('T')[0]}
                      value={bookingData.checkOutDate} 
                      onChange={(e) => setBookingData({...bookingData, checkOutDate: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon bg-white" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-semibold text-maroon-darker mb-2 flex items-center gap-2">
                      <Bed size={16} className="text-gold" /> Rooms Required
                    </label>
                    <input 
                      type="number" 
                      required 
                      min="1"
                      value={bookingData.roomsRequired} 
                      onChange={(e) => setBookingData({...bookingData, roomsRequired: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon bg-white" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-maroon-darker mb-2 flex items-center gap-2">
                      <Users size={16} className="text-gold" /> Adults
                    </label>
                    <input 
                      type="number" 
                      required 
                      min="1"
                      value={bookingData.guests.adults} 
                      onChange={(e) => setBookingData({
                        ...bookingData, 
                        guests: { ...bookingData.guests, adults: e.target.value }
                      })} 
                      className="w-full px-4 py-3 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon bg-white" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-maroon-darker mb-2 flex items-center gap-2">
                      Children
                    </label>
                    <input 
                      type="number" 
                      min="0"
                      value={bookingData.guests.children} 
                      onChange={(e) => setBookingData({
                        ...bookingData, 
                        guests: { ...bookingData.guests, children: e.target.value }
                      })} 
                      className="w-full px-4 py-3 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon bg-white" 
                    />
                  </div>
                </div>

                {availableRooms ? (
                  <div>
                    <label className="block text-sm font-semibold text-maroon-darker mb-2 flex items-center justify-between">
                      <span>Select Room</span>
                      {fetchingAvailability && <span className="text-xs text-gold animate-pulse">Checking availability...</span>}
                    </label>
                    <select 
                      value={bookingData.roomType} 
                      onChange={(e) => setBookingData({...bookingData, roomType: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon bg-white"
                      disabled={fetchingAvailability}
                    >
                      <option value="">Any Room Type</option>
                      {availableRooms.map((room) => {
                        const isAvailable = room.availableRooms >= bookingData.roomsRequired;
                        return (
                          <option key={room._id} value={room.roomType} disabled={!isAvailable}>
                            {room.roomType} - ₹{room.pricePerNight}/night (Max: {room.occupancy} guests) {isAvailable ? `- Only ${room.availableRooms} rooms left!` : '- Sold Out / Not Enough Rooms'}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                ) : hotel.rooms && hotel.rooms.length > 0 ? (
                  <div>
                    <label className="block text-sm font-semibold text-maroon-darker mb-2">Select Room (Select dates first for availability)</label>
                    <select 
                      value={bookingData.roomType} 
                      onChange={(e) => setBookingData({...bookingData, roomType: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon bg-white"
                      disabled
                    >
                      <option value="">Please select Check-in and Check-out dates first</option>
                    </select>
                  </div>
                ) : hotel.roomTypes && hotel.roomTypes.length > 0 && (
                  <div>
                    <label className="block text-sm font-semibold text-maroon-darker mb-2">Preferred Room Type</label>
                    <select 
                      value={bookingData.roomType} 
                      onChange={(e) => setBookingData({...bookingData, roomType: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon bg-white"
                    >
                      <option value="">Any Room Type</option>
                      {hotel.roomTypes.map((room, idx) => (
                        <option key={idx} value={room}>{room}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-maroon-darker mb-2 flex items-center gap-2">
                    <MessageSquare size={16} className="text-gold" /> Special Requests (Optional)
                  </label>
                  <textarea 
                    value={bookingData.specialRequests} 
                    onChange={(e) => setBookingData({...bookingData, specialRequests: e.target.value})} 
                    className="w-full px-4 py-3 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon bg-white resize-none" 
                    rows="3" 
                    placeholder="E.g., Early check-in, ground floor room..."
                  ></textarea>
                </div>
              </form>
            </div>
            
            <div className="p-6 border-t border-gold/20 bg-premium/50 flex gap-4 mt-auto">
              <button 
                type="button" 
                onClick={() => setIsBookingModalOpen(false)} 
                className="flex-1 px-6 py-3 rounded-xl font-bold text-maroon bg-white border border-maroon hover:bg-maroon/5 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                form="booking-form"
                disabled={submitting}
                className={`flex-1 px-6 py-3 rounded-xl font-bold bg-maroon text-white hover:bg-maroon-darker transition-colors shadow-lg shadow-maroon/20 flex items-center justify-center ${submitting ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {submitting ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Submitting...</> : 'Request Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
