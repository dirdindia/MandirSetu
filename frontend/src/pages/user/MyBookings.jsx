import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { CalendarDays, Hotel, CreditCard, Check, X, ArrowRight, Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/hotel-bookings/my-bookings');
      setBookings(res.data.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptAlternate = async (bookingId) => {
    setActionLoadingId(bookingId);
    try {
      await api.put(`/hotel-bookings/${bookingId}/accept-alternate`);
      fetchBookings();
      Swal.fire('Success', 'Alternate dates accepted successfully. You can now pay the advance to confirm.', 'success');
    } catch (error) {
      console.error('Error accepting alternate:', error);
      Swal.fire('Error', 'Failed to accept alternate dates', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayAdvance = async (bookingId) => {
    setActionLoadingId(bookingId);
    const isScriptLoaded = await loadRazorpayScript();
    if (!isScriptLoaded) {
      Swal.fire('Error', 'Razorpay SDK failed to load. Are you online?', 'error');
      setActionLoadingId(null);
      return;
    }

    try {
      // 1. Create order
      const res = await api.post(`/hotel-bookings/${bookingId}/pay-advance`);
      const { order } = res.data.data;
      
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_YourKeyIdHere',
        amount: order.amount,
        currency: order.currency,
        name: 'MandirSetu Booking',
        description: 'Advance Payment for Hotel Booking',
        order_id: order.id,
        handler: async function (response) {
          try {
            // 2. Verify payment
            await api.post(`/hotel-bookings/${bookingId}/verify-payment`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            Swal.fire('Success', 'Payment successful! Your booking is confirmed.', 'success');
            fetchBookings();
          } catch (err) {
            console.error('Payment verification failed:', err);
            Swal.fire('Error', 'Payment verification failed. Please contact support.', 'error');
          }
        },
        theme: {
          color: '#791916' // maroon
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (error) {
      console.error('Payment initialization failed:', error);
      Swal.fire('Error', 'Failed to initialize payment.', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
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

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-12 bg-premium flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 bg-premium min-h-screen font-sans">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-maroon font-serif mb-8">My Hotel Bookings</h1>

        {bookings.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl shadow-sm text-center border border-gold/20">
            <CalendarDays className="mx-auto h-12 w-12 text-maroon/30 mb-4" />
            <h3 className="text-lg font-bold text-maroon-darker mb-2">No Bookings Found</h3>
            <p className="text-maroon-darker/60 mb-6">You haven't requested any hotel bookings yet.</p>
            <Link to="/services" className="inline-block px-6 py-3 bg-maroon text-white font-bold rounded-xl hover:bg-maroon-darker transition-colors">
              Explore Services
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => (
              <div key={booking._id} className="bg-white rounded-2xl shadow-md border border-gold/20 overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-gold/10 pb-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-maroon/5 rounded-xl flex items-center justify-center text-maroon shrink-0">
                        <Hotel size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-maroon">{booking.hotel?.name || 'Hotel'}</h3>
                        <p className="text-sm text-maroon-darker/60 flex items-center gap-1">
                          Booking ID: {booking._id.substring(booking._id.length - 8).toUpperCase()}
                        </p>
                      </div>
                    </div>
                    <div className="text-left md:text-right">
                      <span className={`inline-block px-4 py-1.5 rounded-full text-xs font-bold border ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-maroon-darker/50 font-bold uppercase tracking-wider mb-1">Requested Dates</p>
                        <p className="font-medium text-maroon-darker text-sm">
                          {formatDate(booking.checkInDate)} <ArrowRight size={12} className="inline text-gold mx-1" /> {formatDate(booking.checkOutDate)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-maroon-darker/50 font-bold uppercase tracking-wider mb-1">Rooms & Guests</p>
                        <p className="font-medium text-maroon-darker text-sm">
                          {booking.roomsRequired} Rooms ({booking.guests.adults} Adults, {booking.guests.children} Children)
                        </p>
                        {booking.roomType && <p className="text-xs text-maroon-darker/70 mt-0.5">{booking.roomType}</p>}
                      </div>
                    </div>

                    <div className="bg-gold/5 p-4 rounded-xl border border-gold/10 flex flex-col justify-center">
                      <p className="text-xs text-maroon-darker/50 font-bold uppercase tracking-wider mb-2">Pricing Details</p>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-maroon-darker">Total Amount:</span>
                        <span className="font-bold text-maroon">
                          {booking.quotedTotalAmount ? `₹${booking.quotedTotalAmount}` : 'Pending Quote'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-maroon-darker">Advance Required:</span>
                        <span className="font-bold text-maroon">
                          {booking.advanceRequired ? `₹${booking.advanceRequired}` : 'Pending Quote'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {booking.staffMessage && (
                    <div className="mt-4 p-4 bg-maroon/5 rounded-xl border border-maroon/10">
                      <p className="text-xs text-maroon-darker/50 font-bold uppercase tracking-wider mb-1">Message from Staff</p>
                      <p className="text-sm text-maroon-darker italic">"{booking.staffMessage}"</p>
                    </div>
                  )}

                  {/* Actions Section */}
                  <div className="mt-6 pt-4 border-t border-gold/10 flex flex-wrap justify-end gap-3">
                    {booking.status === 'Alternate Proposed' && (
                      <div className="w-full mb-2 p-4 bg-orange-50 border border-orange-200 rounded-xl">
                        <h4 className="font-bold text-orange-800 text-sm mb-2">Alternate Dates Proposed</h4>
                        <p className="text-sm text-orange-700 mb-4">
                          Staff proposed: <strong>{formatDate(booking.proposedCheckInDate)}</strong> to <strong>{formatDate(booking.proposedCheckOutDate)}</strong> for <strong>{booking.proposedRooms} Rooms</strong>.
                        </p>
                        <button 
                          onClick={() => handleAcceptAlternate(booking._id)}
                          disabled={actionLoadingId === booking._id}
                          className="px-4 py-2 bg-orange-500 text-white font-bold rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2 text-sm disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                          {actionLoadingId === booking._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check size={16} />}
                          Accept Alternate Dates
                        </button>
                      </div>
                    )}

                    {(booking.status === 'Quote Sent' || (booking.status === 'Alternate Proposed' && booking.advanceRequired > 0)) && (
                      <button 
                        onClick={() => handlePayAdvance(booking._id)}
                        disabled={actionLoadingId === booking._id}
                        className="px-6 py-2.5 bg-maroon text-white font-bold rounded-xl hover:bg-maroon-darker transition-colors flex items-center gap-2 shadow-md shadow-maroon/20 disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {actionLoadingId === booking._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard size={18} />}
                        Pay Advance (₹{booking.advanceRequired})
                      </button>
                    )}

                    {booking.status === 'Confirmed' && (
                      <div className="px-6 py-2.5 bg-green-50 text-green-700 font-bold rounded-xl border border-green-200 flex items-center gap-2">
                        <Check size={18} /> Booking Confirmed
                      </div>
                    )}
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
