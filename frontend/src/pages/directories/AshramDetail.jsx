import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api';
import { X } from 'lucide-react';

export default function AshramDetail() {
  const { id } = useParams();
  const [ashram, setAshram] = useState(null);
  const [loading, setLoading] = useState(true);

  // Booking State
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingData, setBookingData] = useState({
    requestType: 'Accommodation Only',
    sevaInterests: [],
    checkInDate: '',
    checkOutDate: '',
    guests: { adults: 1, children: 0 },
    roomsRequired: 1,
    roomType: '',
    specialRequests: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/ashrams/${id}`);
        setAshram(res.data);
      } catch (err) {
        console.error('Failed to fetch ashram details', err);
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
      await api.post('/ashram-bookings/request', {
        ashramId: id,
        ...bookingData
      });
      alert('Request submitted successfully! Ashram management will review and contact you.');
      setIsBookingModalOpen(false);
    } catch (error) {
      console.error('Error submitting booking', error);
      alert(error.response?.data?.message || 'Failed to submit request. Make sure you are logged in.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleSevaInterest = (interest) => {
    setBookingData(prev => {
      if (prev.sevaInterests.includes(interest)) {
        return { ...prev, sevaInterests: prev.sevaInterests.filter(i => i !== interest) };
      }
      return { ...prev, sevaInterests: [...prev.sevaInterests, interest] };
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!ashram) {
    return (
      <div className="min-h-screen pt-24 flex flex-col justify-center items-center">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200 mb-4">Ashram Not Found</h2>
      </div>
    );
  }

  return (
    <div className="pt-20 pb-20 bg-slate-50 dark:bg-slate-950 min-h-screen relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button onClick={() => window.history.back()} className="inline-flex items-center text-orange-500 hover:text-orange-600 font-semibold mb-6 transition-colors">
          &larr; Back
        </button>

        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl overflow-hidden border border-slate-100 dark:border-slate-800">
          <div className="h-64 sm:h-96 w-full relative">
             <img 
                src={ashram.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(ashram.name)}&background=f97316&color=fff&size=512`} 
                alt={ashram.name} 
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(ashram.name)}&background=f97316&color=fff&size=512` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              <div className="absolute bottom-0 left-0 p-8 w-full">
                 <div className="flex items-center space-x-3 mb-2">
                    <span className="bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                      Ashram
                    </span>
                 </div>
                 <h1 className="text-4xl sm:text-5xl font-black text-white mb-2">{ashram.name}</h1>
                 <p className="text-slate-200 text-lg flex items-center">
                   <span className="mr-2">📍</span> {ashram.location?.city}, {ashram.location?.state}
                 </p>
              </div>
          </div>

          <div className="p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-10">
              <section>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">About the Ashram</h2>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg">
                  {ashram.description || 'No description available.'}
                </p>
              </section>

              {ashram.strictGuidelines && ashram.strictGuidelines.length > 0 && (
                <section className="bg-[#fcf7ed] dark:bg-red-900/10 p-6 rounded-2xl border border-[#dfba6b]/30">
                  <h2 className="text-xl font-bold text-[#5a1617] dark:text-red-400 mb-3">Rules & Guidelines</h2>
                  <ul className="list-disc pl-5 space-y-2">
                    {ashram.strictGuidelines.map((rule, idx) => (
                      <li key={idx} className="text-[#5a1617]/80 dark:text-slate-300 text-sm">{rule}</li>
                    ))}
                  </ul>
                </section>
              )}

              {ashram.facilities && ashram.facilities.length > 0 && (
                <section>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Facilities</h2>
                  <div className="flex flex-wrap gap-2">
                    {ashram.facilities.map((fac, idx) => (
                      <span key={idx} className="bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 px-4 py-2 rounded-xl text-sm font-semibold border border-orange-100 dark:border-orange-800/50">
                        {fac}
                      </span>
                    ))}
                  </div>
                </section>
              )}
              
              <section className="grid grid-cols-2 gap-4">
                 <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 text-center">
                    <p className="text-sm font-bold text-slate-500 uppercase">Accommodation</p>
                    <p className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-1">{ashram.accommodationAvailable ? 'Available' : 'Not Available'}</p>
                 </div>
                 <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 text-center">
                    <p className="text-sm font-bold text-slate-500 uppercase">Donation</p>
                    <p className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-1">{ashram.donationAccepted ? 'Accepted' : 'Not Specified'}</p>
                 </div>
              </section>
            </div>

            <div className="space-y-6">

              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
                <h3 className="font-bold text-slate-900 dark:text-white mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">Location</h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm mb-4">{ashram.location?.address}, {ashram.location?.city}, {ashram.location?.state} {ashram.location?.pincode}</p>
                {ashram.geolocation?.latitude && (
                  <a href={`https://www.google.com/maps/search/?api=1&query=${ashram.geolocation.latitude},${ashram.geolocation.longitude}`} target="_blank" rel="noreferrer" className="block w-full text-center bg-slate-900 hover:bg-slate-800 dark:bg-orange-500 dark:hover:bg-orange-600 text-white py-2 rounded-xl font-bold transition-colors">
                    View on Maps
                  </a>
                )}
              </div>

              {(ashram.contact?.phone || ashram.contact?.email || ashram.accommodationAvailable) && (
                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
                  <h3 className="font-bold text-slate-900 dark:text-white mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">Contact & Booking</h3>
                  <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300 mb-6">
                    {ashram.contact.managerName && <li><strong className="text-slate-800 dark:text-slate-200">Manager:</strong> {ashram.contact.managerName}</li>}
                    {ashram.contact.phone && <li>📞 {ashram.contact.phone}</li>}
                    {ashram.contact.email && <li>✉️ {ashram.contact.email}</li>}
                  </ul>
                  
                  <button 
                    onClick={() => setIsBookingModalOpen(true)}
                    className="block w-full text-center bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-bold transition-colors shadow-lg shadow-orange-500/30 mb-3"
                  >
                    Request Booking / Seva
                  </button>

                  {ashram.contact.phone && (
                    <a href={`tel:${ashram.contact.phone}`} className="block w-full text-center bg-white dark:bg-slate-900 border-2 border-orange-500 text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 py-2.5 rounded-xl font-bold transition-colors">
                      Call Ashram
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl shadow-2xl relative my-8">
            <button 
              onClick={() => setIsBookingModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X size={24} />
            </button>
            
            <div className="p-8 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Request to Stay / Seva</h2>
              <p className="text-slate-500 dark:text-slate-400">Fill details to volunteer or request accommodation at {ashram.name}.</p>
            </div>

            <form onSubmit={handleBookingSubmit} className="p-8 space-y-6">
              
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Request Type</label>
                <select 
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none dark:text-white"
                  value={bookingData.requestType}
                  onChange={(e) => setBookingData({...bookingData, requestType: e.target.value})}
                  required
                >
                  <option value="Accommodation Only">Accommodation Only</option>
                  <option value="Seva Only">Seva Only</option>
                  <option value="Accommodation + Seva">Accommodation + Seva</option>
                </select>
              </div>

              {bookingData.requestType !== 'Accommodation Only' && (
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Interested In Seva (Select multiple)</label>
                  <div className="flex flex-wrap gap-2">
                    {['Langar Seva', 'Cleaning', 'Management', 'Gardening', 'Gau Seva', 'Other'].map(seva => (
                      <button
                        type="button"
                        key={seva}
                        onClick={() => toggleSevaInterest(seva)}
                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${
                          bookingData.sevaInterests.includes(seva) 
                            ? 'bg-orange-500 text-white border-orange-500' 
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-orange-500'
                        }`}
                      >
                        {seva}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Arrival Date</label>
                  <input 
                    type="date" 
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={bookingData.checkInDate}
                    onChange={(e) => setBookingData({...bookingData, checkInDate: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none dark:text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Departure Date</label>
                  <input 
                    type="date" 
                    required
                    min={bookingData.checkInDate || new Date().toISOString().split('T')[0]}
                    value={bookingData.checkOutDate}
                    onChange={(e) => setBookingData({...bookingData, checkOutDate: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              {bookingData.requestType !== 'Seva Only' && (
                <>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Adults</label>
                      <input 
                        type="number" min="1" required
                        value={bookingData.guests.adults}
                        onChange={(e) => setBookingData({...bookingData, guests: {...bookingData.guests, adults: parseInt(e.target.value)}})}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none dark:text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Children</label>
                      <input 
                        type="number" min="0" required
                        value={bookingData.guests.children}
                        onChange={(e) => setBookingData({...bookingData, guests: {...bookingData.guests, children: parseInt(e.target.value)}})}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Rooms Required</label>
                      <input 
                        type="number" min="1" required
                        value={bookingData.roomsRequired}
                        onChange={(e) => setBookingData({...bookingData, roomsRequired: parseInt(e.target.value)})}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none dark:text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Room Preference (Optional)</label>
                      <input 
                        type="text" placeholder="e.g. Dormitory, Private Room"
                        value={bookingData.roomType}
                        onChange={(e) => setBookingData({...bookingData, roomType: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none dark:text-white"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Special Request / Message (Optional)</label>
                <textarea 
                  rows="3"
                  value={bookingData.specialRequests}
                  onChange={(e) => setBookingData({...bookingData, specialRequests: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none dark:text-white resize-none"
                  placeholder="Any specific needs or information about your stay or seva..."
                ></textarea>
              </div>

              <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-xl border border-orange-100 dark:border-orange-800/30">
                <p className="text-sm text-orange-800 dark:text-orange-200 font-medium text-center">
                  <strong>Note:</strong> Ashram accommodation is primarily donation-based. The ashram staff will review your request and send a confirmation or propose alternatives.
                </p>
              </div>

              <button 
                type="submit" 
                disabled={submitting}
                className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold text-lg transition-all shadow-lg shadow-orange-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
