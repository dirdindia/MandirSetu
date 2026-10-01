import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../api';
import { X, CalendarDays, Users, Utensils, MessageSquare, Loader2, Clock, Package, Plus, Minus } from 'lucide-react';
import Swal from 'sweetalert2';

export default function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingData, setBookingData] = useState({
    date: '',
    time: '',
    bookingType: 'Dine-in',
    guests: { adults: 2, children: 0 },
    tablesRequired: 1,
    specialRequests: '',
    selectedDishes: {}
  });

  const handleDishQuantityChange = (dishId, delta) => {
    setBookingData(prev => {
      const current = prev.selectedDishes[dishId] || 0;
      const newQuantity = Math.max(0, current + delta);
      const newSelectedDishes = { ...prev.selectedDishes };
      if (newQuantity === 0) {
        delete newSelectedDishes[dishId];
      } else {
        newSelectedDishes[dishId] = newQuantity;
      }
      return { ...prev, selectedDishes: newSelectedDishes };
    });
  };
  const handleSetDishQuantity = (dishId, quantity) => {
    setBookingData(prev => {
      const newQuantity = Math.max(0, parseInt(quantity) || 0);
      const newSelectedDishes = { ...prev.selectedDishes };
      if (newQuantity === 0) {
        delete newSelectedDishes[dishId];
      } else {
        newSelectedDishes[dishId] = newQuantity;
      }
      return { ...prev, selectedDishes: newSelectedDishes };
    });
  };
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/restaurants/${id}`);
        setRestaurant(res.data);
      } catch (err) {
        console.error('Failed to fetch restaurant details', err);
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
      // Backend expects checkInDate, checkOutDate, dishsRequired, dishType
      // We synthesize checkOutDate by adding 2 hours to checkInDate
      const bookingDateStr = `${bookingData.date}T${bookingData.time || '12:00'}:00`;
      const bookingDate = new Date(bookingDateStr);
      const checkoutDate = new Date(bookingDate.getTime() + 2 * 60 * 60 * 1000); // 2 hours later

      const dishesPayload = Object.keys(bookingData.selectedDishes).map(dishId => {
        const dish = restaurant.dishes.find(d => d._id === dishId);
        return {
          dishId,
          name: dish.name,
          price: dish.price,
          quantity: bookingData.selectedDishes[dishId]
        };
      });

      await api.post('/restaurant-bookings/request', {
        restaurantId: id,
        checkInDate: bookingDate.toISOString(),
        checkOutDate: checkoutDate.toISOString(),
        guests: bookingData.guests,
        dishsRequired: bookingData.tablesRequired,
        dishType: bookingData.bookingType,
        specialRequests: bookingData.specialRequests,
        selectedDishes: dishesPayload
      });
      Swal.fire({
        title: 'Success!',
        text: `${bookingData.bookingType === 'Parcel' ? 'Parcel' : 'Table reservation'} request submitted successfully! Staff will review and confirm.`,
        icon: 'success',
        confirmButtonColor: '#791916'
      });
      setIsBookingModalOpen(false);
    } catch (error) {
      console.error('Error submitting booking', error);
      const errorMsg = error.response?.data?.message || '';
      
      if (error.response?.status === 401 || error.response?.status === 403 || errorMsg.toLowerCase().includes('no token') || errorMsg.toLowerCase().includes('access denied')) {
        Swal.fire({
          title: 'Login Required',
          text: 'You need to be logged in to book a table or order a parcel.',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#791916',
          cancelButtonColor: '#64748b',
          confirmButtonText: 'Go to Login'
        }).then((result) => {
          if (result.isConfirmed) {
            navigate('/login');
          }
        });
      } else {
        Swal.fire({
          title: 'Error!',
          text: errorMsg || 'Failed to submit reservation request. Please try again.',
          icon: 'error',
          confirmButtonColor: '#791916'
        });
      }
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

  if (!restaurant) {
    return (
      <div className="min-h-screen pt-24 pb-12 bg-premium flex flex-col justify-center items-center">
        <h2 className="text-3xl font-serif font-bold text-maroon mb-4">Restaurant Not Found</h2>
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
                src={restaurant.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(restaurant.name)}&background=791916&color=fff&size=512`} 
                alt={restaurant.name} 
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(restaurant.name)}&background=791916&color=fff&size=512` }}
              />
            </div>
            <div className="flex-grow text-center md:text-left flex flex-col justify-center sm:pt-4">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-4">
                <span className="bg-maroon text-premium text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider border border-gold/30 shadow-sm">
                  Restaurant
                </span>
                {restaurant.type && (
                  <span className="bg-white text-maroon text-xs font-bold px-3 py-1.5 rounded-full border border-gold/30 shadow-sm">
                    {restaurant.type}
                  </span>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-maroon mb-3 leading-tight">{restaurant.name}</h1>
              <p className="text-maroon-darker/80 text-lg flex items-center justify-center md:justify-start font-medium">
                <span className="mr-2 text-gold">📍</span> {restaurant.location?.city}, {restaurant.location?.state}
              </p>
            </div>
          </div>

          <div className="p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-10">
              <section>
                <h2 className="text-2xl font-serif font-bold text-maroon mb-4 pb-2 border-b border-gold/20 inline-block">About the Restaurant</h2>
                <p className="text-maroon-darker/80 leading-relaxed text-lg mt-2">
                  {restaurant.description || 'No description available.'}
                </p>
              </section>

              {restaurant.cuisines && restaurant.cuisines.length > 0 && (
                <section>
                  <h2 className="text-xl font-serif font-bold text-maroon mb-4">Cuisines</h2>
                  <div className="flex flex-wrap gap-3">
                    {restaurant.cuisines.map((cuisine, idx) => (
                      <span key={idx} className="bg-premium text-maroon-darker/80 px-4 py-2 rounded-xl text-sm font-semibold border border-gold/20 shadow-sm">
                        {cuisine}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {restaurant.amenities && restaurant.amenities.length > 0 && (
                <section>
                  <h2 className="text-xl font-serif font-bold text-maroon mb-4">Amenities</h2>
                  <div className="flex flex-wrap gap-3">
                    {restaurant.amenities.map((amenity, idx) => (
                      <span key={idx} className="bg-maroon/5 text-maroon px-4 py-2 rounded-xl text-sm font-semibold border border-gold/20">
                        {amenity}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {restaurant.dishes && restaurant.dishes.length > 0 && (
                <section>
                  <h2 className="text-2xl font-serif font-bold text-maroon mb-6 pb-2 border-b border-gold/20 inline-block">Menu / Offerings</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {restaurant.dishes.map((dish) => (
                      <div key={dish._id} className="bg-white rounded-2xl p-5 shadow-sm border border-gold/20 hover:shadow-md transition-shadow flex flex-col h-full">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-maroon-darker text-lg">{dish.name}</h3>
                          <span className="font-bold text-maroon bg-maroon/5 px-3 py-1 rounded-full text-sm">₹{dish.price}</span>
                        </div>
                        {dish.description && <p className="text-sm text-maroon-darker/70 mb-3 flex-grow">{dish.description}</p>}
                        
                        <div className="flex flex-wrap gap-2 mt-auto pt-3 border-t border-gold/10">
                          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded-md">{dish.category}</span>
                          {['Veg Thali', 'Prasadam'].includes(dish.category) && dish.subCategory && (
                            <span className="text-xs font-semibold text-maroon-darker bg-gold/20 px-2 py-1 rounded-md">{dish.subCategory}</span>
                          )}
                          {dish.cuisine && (
                            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded-md">{dish.cuisine}</span>
                          )}
                        </div>
                        
                        {dish.items && dish.items.length > 0 && (
                          <div className="mt-3 bg-gold/5 p-2 rounded-lg">
                            <p className="text-xs font-bold text-maroon mb-1">Included Items:</p>
                            <p className="text-xs text-maroon-darker/80 leading-relaxed">{dish.items.join(', ')}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <div className="space-y-6">
              {restaurant.averageCostForTwo && (
                <div className="bg-gradient-to-br from-maroon to-[#4a0f0d] p-6 rounded-2xl border border-gold/30 shadow-lg text-center">
                  <h3 className="font-bold text-gold text-sm uppercase mb-2 tracking-wider">Average Cost (For Two)</h3>
                  <p className="text-4xl font-serif font-bold text-premium">₹{restaurant.averageCostForTwo}</p>
                </div>
              )}

              <div className="bg-premium p-6 rounded-2xl border border-gold/20 shadow-sm">
                <h3 className="font-serif font-bold text-maroon mb-4 border-b border-gold/20 pb-3">Location</h3>
                <p className="text-maroon-darker/80 text-sm mb-5 leading-relaxed">{restaurant.location?.address}, {restaurant.location?.city}, {restaurant.location?.state} {restaurant.location?.pincode}</p>
                {restaurant.geolocation?.latitude && (
                  <a href={`https://www.google.com/maps/search/?api=1&query=${restaurant.geolocation.latitude},${restaurant.geolocation.longitude}`} target="_blank" rel="noreferrer" className="block w-full text-center bg-white border border-gold/30 hover:bg-gold/10 text-maroon py-3 rounded-xl font-bold transition-all shadow-sm">
                    View on Maps
                  </a>
                )}
              </div>

              <div className="bg-premium p-6 rounded-2xl border border-gold/20 shadow-sm">
                <h3 className="font-serif font-bold text-maroon mb-4 border-b border-gold/20 pb-3">Contact Information</h3>
                <ul className="space-y-4 text-sm text-maroon-darker/80">
                  {restaurant.contact?.managerName && <li><strong className="text-maroon">Manager:</strong> <span className="ml-1">{restaurant.contact.managerName}</span></li>}
                  {restaurant.contact?.phone && <li className="flex items-center"><span className="text-gold mr-2">📞</span> {restaurant.contact.phone}</li>}
                  {restaurant.contact?.email && <li className="flex items-center"><span className="text-gold mr-2">✉️</span> {restaurant.contact.email}</li>}
                  {restaurant.contact?.website && <li className="flex items-center"><span className="text-gold mr-2">🌐</span> <a href={restaurant.contact.website} target="_blank" rel="noreferrer" className="text-maroon hover:text-gold font-semibold transition-colors underline decoration-gold/40 underline-offset-4">Website</a></li>}
                </ul>
                
                <button 
                  onClick={() => setIsBookingModalOpen(true)}
                  className="mt-6 block w-full text-center bg-gradient-to-r from-maroon to-maroon-dark hover:from-maroon-dark hover:to-maroon-darker text-premium py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-maroon/20"
                >
                  Book a Table
                </button>

                {restaurant.contact?.phone && (
                  <a href={`tel:${restaurant.contact.phone}`} className="mt-3 block w-full text-center bg-white border-2 border-maroon hover:bg-maroon/5 text-maroon py-3 rounded-xl font-bold transition-all">
                    Call Now
                  </a>
                )}
              </div>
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
                <h3 className="font-bold text-maroon text-2xl font-serif">Table Reservation</h3>
                <p className="text-sm text-maroon-darker/70 mt-1">{restaurant.name}</p>
              </div>
              <button onClick={() => setIsBookingModalOpen(false)} className="text-maroon-darker/50 hover:text-maroon bg-white p-2 rounded-full shadow-sm border border-gold/20">
                <X size={20} />
              </button>
            </div>
            
            <div className="overflow-y-auto p-6">
              <form id="booking-form" onSubmit={handleBookingSubmit} className="space-y-6">
                
                <div className="mb-2">
                  <label className="block text-sm font-semibold text-maroon-darker mb-3">Booking Type</label>
                  <div className="flex gap-4">
                    <label className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 border rounded-xl cursor-pointer transition-all ${bookingData.bookingType === 'Dine-in' ? 'bg-maroon text-white border-maroon' : 'bg-slate-50 border-gold/30 text-slate-700 hover:bg-gold/10'}`}>
                      <input 
                        type="radio" name="bookingType" value="Dine-in" 
                        checked={bookingData.bookingType === 'Dine-in'} 
                        onChange={(e) => setBookingData({...bookingData, bookingType: e.target.value})} className="hidden" 
                      />
                      <Utensils size={18} /> Dine-in (Sit & Eat)
                    </label>
                    <label className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 border rounded-xl cursor-pointer transition-all ${bookingData.bookingType === 'Parcel' ? 'bg-maroon text-white border-maroon' : 'bg-slate-50 border-gold/30 text-slate-700 hover:bg-gold/10'}`}>
                      <input 
                        type="radio" name="bookingType" value="Parcel" 
                        checked={bookingData.bookingType === 'Parcel'} 
                        onChange={(e) => setBookingData({...bookingData, bookingType: e.target.value})} className="hidden" 
                      />
                      <Package size={18} /> Parcel (Takeaway)
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-maroon-darker mb-2 flex items-center gap-2">
                      <CalendarDays size={16} className="text-gold" /> Date
                    </label>
                    <input 
                      type="date" 
                      required 
                      min={new Date().toISOString().split('T')[0]}
                      value={bookingData.date} 
                      onChange={(e) => setBookingData({...bookingData, date: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon bg-white" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-maroon-darker mb-2 flex items-center gap-2">
                      <Clock size={16} className="text-gold" /> Time
                    </label>
                    <input 
                      type="time" 
                      required 
                      value={bookingData.time} 
                      onChange={(e) => setBookingData({...bookingData, time: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon bg-white" 
                    />
                  </div>
                </div>

                {restaurant.dishes && restaurant.dishes.length > 0 && (
                  <div className="bg-maroon/5 p-4 rounded-2xl border border-gold/20">
                    <label className="block text-sm font-semibold text-maroon-darker mb-3 flex items-center gap-2">
                      <Utensils size={16} className="text-gold" /> Add Items to Order (Optional)
                    </label>
                    
                    <select 
                      className="w-full px-4 py-3 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon bg-white mb-3"
                      onChange={(e) => {
                        const dishId = e.target.value;
                        if (dishId) {
                          handleDishQuantityChange(dishId, 1);
                          e.target.value = ''; // Reset after selecting
                        }
                      }}
                      defaultValue=""
                    >
                      <option value="" disabled>-- Select a Dish / Prasad --</option>
                      {restaurant.dishes.map(dish => (
                        <option key={dish._id} value={dish._id}>
                          {dish.name} - ₹{dish.price}
                        </option>
                      ))}
                    </select>

                    {Object.keys(bookingData.selectedDishes).length > 0 && (
                      <div className="space-y-3 mt-4">
                        <p className="text-xs font-bold text-maroon-darker uppercase tracking-wider border-b border-gold/20 pb-1">Selected Items</p>
                        {Object.keys(bookingData.selectedDishes).map(dishId => {
                          const dish = restaurant.dishes.find(d => d._id === dishId);
                          if (!dish) return null;
                          return (
                            <div key={dishId} className="flex justify-between items-start bg-white p-3 rounded-xl border border-gold/30 shadow-sm">
                              <div className="flex-grow pr-3">
                                <p className="font-bold text-maroon-darker text-sm">{dish.name}</p>
                                <p className="text-xs font-semibold text-gold mb-1">₹{dish.price}</p>
                                {dish.items && dish.items.length > 0 && (
                                  <p className="text-[10px] text-maroon-darker/70 leading-tight">
                                    <span className="font-semibold">Includes:</span> {dish.items.join(', ')}
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center gap-2 bg-maroon/5 px-2 py-1 rounded-lg border border-gold/20 flex-shrink-0">
                                <button type="button" onClick={() => handleDishQuantityChange(dishId, -1)} className="text-maroon hover:text-maroon-darker p-1">
                                  <Minus size={14} />
                                </button>
                                <input 
                                  type="number" 
                                  min="0"
                                  value={bookingData.selectedDishes[dishId] || ''}
                                  onChange={(e) => handleSetDishQuantity(dishId, e.target.value)}
                                  className="font-bold text-sm w-12 text-center bg-transparent border-b border-gold/30 focus:outline-none focus:border-maroon"
                                />
                                <button type="button" onClick={() => handleDishQuantityChange(dishId, 1)} className="text-maroon hover:text-maroon-darker p-1">
                                  <Plus size={14} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-semibold text-maroon-darker mb-2 flex items-center gap-2">
                      {bookingData.bookingType === 'Parcel' ? <Package size={16} className="text-gold" /> : <Utensils size={16} className="text-gold" />} 
                      {bookingData.bookingType === 'Parcel' ? 'Parcels / Items Required' : 'Tables Required'}
                    </label>
                    <input 
                      type="number" 
                      required 
                      min="1"
                      value={bookingData.tablesRequired} 
                      onChange={(e) => setBookingData({...bookingData, tablesRequired: e.target.value})} 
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

                <div>
                  <label className="block text-sm font-semibold text-maroon-darker mb-2 flex items-center gap-2">
                    <MessageSquare size={16} className="text-gold" /> Special Requests (Optional)
                  </label>
                  <textarea 
                    value={bookingData.specialRequests} 
                    onChange={(e) => setBookingData({...bookingData, specialRequests: e.target.value})} 
                    className="w-full px-4 py-3 rounded-xl border border-gold/30 focus:outline-none focus:border-maroon bg-white resize-none" 
                    rows="3" 
                    placeholder={bookingData.bookingType === 'Parcel' ? 'E.g., Extra spicy, pack separately...' : 'E.g., Window seat, Birthday celebration...'}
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
                {submitting ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Submitting...</> : 'Confirm Reservation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
