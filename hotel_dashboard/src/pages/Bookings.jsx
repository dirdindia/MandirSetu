import React, { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { CalendarDays, Filter, Eye, Check, X } from 'lucide-react';
import Swal from 'sweetalert2';

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/partner/hotel/bookings');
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending Request': return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded-full">Pending</span>;
      case 'Confirmed': return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full">Confirmed</span>;
      case 'Cancelled': return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-bold rounded-full">Cancelled</span>;
      default: return <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-full">{status}</span>;
    }
  };

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-maroon-darker flex items-center gap-2">
            <CalendarDays className="text-gold" size={32} />
            Room Bookings
          </h1>
          <p className="text-maroon-darker/60 mt-1">Manage reservations and devotee bookings.</p>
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
          <p className="text-maroon-darker/60 mt-2 max-w-md">You don't have any room bookings at the moment. When devotees book your rooms, they will appear here.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gold/20 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-premium border-b border-gold/30">
                  <th className="p-4 text-maroon-darker font-bold">Booking ID</th>
                  <th className="p-4 text-maroon-darker font-bold">Guest Name</th>
                  <th className="p-4 text-maroon-darker font-bold">Room Type</th>
                  <th className="p-4 text-maroon-darker font-bold">Check-In / Out</th>
                  <th className="p-4 text-maroon-darker font-bold">Status</th>
                  <th className="p-4 text-maroon-darker font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(booking => (
                  <tr key={booking._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="p-4 text-sm font-medium text-gray-900">#{booking._id.slice(-6).toUpperCase()}</td>
                    <td className="p-4">
                      <p className="text-sm font-bold text-maroon-darker">{booking.user?.name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{booking.user?.phone}</p>
                    </td>
                    <td className="p-4">
                      <p className="text-sm font-bold text-gray-800">{booking.roomType || 'Standard'}</p>
                      <p className="text-xs text-gray-500">{booking.roomsRequired} Room(s)</p>
                    </td>
                    <td className="p-4">
                      <p className="text-sm font-bold text-gray-800">{formatDate(booking.checkInDate)}</p>
                      <p className="text-xs text-gray-500">to {formatDate(booking.checkOutDate)}</p>
                    </td>
                    <td className="p-4">{getStatusBadge(booking.status)}</td>
                    <td className="p-4 text-right">
                      <button className="p-2 text-maroon hover:bg-gold/20 rounded-lg transition-colors" title="View Details">
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
