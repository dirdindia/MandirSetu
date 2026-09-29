import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import { PlusCircle, Edit2, Trash2, Bed, Search, CheckCircle, XCircle } from 'lucide-react';
import Swal from 'sweetalert2';

export default function RoomsList() {
  const AVAILABLE_AMENITIES = [
    'WiFi', 'AC', 'TV', 'Geyser', 'Room Heater', 
    'Balcony', 'City View', 'Mini Fridge', 'Intercom', 
    'Power Backup', 'Room Service', 'Daily Housekeeping'
  ];

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState({
    roomType: '',
    totalRooms: 1,
    pricePerNight: '',
    occupancy: 2,
    bedType: '',
    amenities: [],
    isAvailable: true
  });

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const res = await api.get('/partner/hotel/rooms');
      setRooms(res.data.rooms || []);
    } catch (error) {
      console.error('Failed to fetch rooms', error);
      Swal.fire('Error', 'Could not load rooms', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      Swal.showLoading();
      const payload = {
        ...formData
      };

      if (editingRoom) {
        await api.put(`/partner/hotel/rooms/${editingRoom._id}`, payload);
        Swal.fire('Saved!', 'Room updated successfully', 'success');
      } else {
        await api.post('/partner/hotel/rooms', payload);
        Swal.fire('Added!', 'Room added successfully', 'success');
      }
      
      setShowModal(false);
      fetchRooms();
    } catch (error) {
      Swal.fire('Error', error.response?.data?.message || 'Failed to save room', 'error');
    }
  };

  const openModal = (room = null) => {
    if (room) {
      setEditingRoom(room);
      setFormData({
        roomType: room.roomType,
        totalRooms: room.totalRooms,
        pricePerNight: room.pricePerNight,
        occupancy: room.occupancy,
        bedType: room.bedType || '',
        amenities: room.amenities || [],
        isAvailable: room.isAvailable
      });
    } else {
      setEditingRoom(null);
      setFormData({
        roomType: '',
        totalRooms: 1,
        pricePerNight: '',
        occupancy: 2,
        bedType: '',
        amenities: [],
        isAvailable: true
      });
    }
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        await api.delete(`/partner/hotel/rooms/${id}`);
        Swal.fire('Deleted!', 'Room has been deleted.', 'success');
        fetchRooms();
      } catch (error) {
        Swal.fire('Error', 'Failed to delete room', 'error');
      }
    }
  };

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-maroon-darker flex items-center gap-2">
            <Bed className="text-gold" size={32} />
            Manage Rooms
          </h1>
          <p className="text-maroon-darker/60 mt-1">Add or update rooms and their pricing.</p>
        </div>
        <button 
          onClick={() => openModal()} 
          className="bg-gradient-to-r from-maroon to-[#5a1617] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:shadow-xl transition-all"
        >
          <PlusCircle size={20} /> Add New Room
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
        </div>
      ) : rooms.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-gold/40 flex flex-col items-center">
          <Bed size={48} className="text-gold/50 mb-4" />
          <h3 className="text-xl font-serif font-bold text-maroon-darker">No Rooms Added Yet</h3>
          <p className="text-maroon-darker/60 mt-2 max-w-md">You haven't listed any rooms for your hotel yet. Add rooms to start accepting bookings.</p>
          <button onClick={() => openModal()} className="mt-6 text-maroon font-bold underline hover:text-gold">Add Your First Room</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map(room => (
            <div key={room._id} className="bg-white rounded-2xl p-5 border border-gold/20 shadow-md hover:shadow-xl transition-all relative group">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-lg text-maroon-darker">{room.roomType}</h3>
                <span className={`px-2 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider ${room.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {room.isAvailable ? 'Available' : 'Unavailable'}
                </span>
              </div>
              
              <div className="space-y-2 mb-6">
                <p className="text-sm flex justify-between"><span className="text-gray-500">Price/Night:</span> <span className="font-bold text-gold">₹{room.pricePerNight}</span></p>
                <p className="text-sm flex justify-between"><span className="text-gray-500">Total Rooms:</span> <span className="font-bold text-maroon-darker">{room.totalRooms}</span></p>
                <p className="text-sm flex justify-between"><span className="text-gray-500">Occupancy:</span> <span className="font-bold text-maroon-darker">{room.occupancy} Guests</span></p>
                <p className="text-sm flex justify-between"><span className="text-gray-500">Bed Type:</span> <span className="font-bold text-maroon-darker">{room.bedType || 'N/A'}</span></p>
              </div>

              <div className="flex gap-2 pt-4 border-t border-gray-100">
                <button onClick={() => openModal(room)} className="flex-1 py-2 bg-premium text-maroon-darker rounded-lg text-sm font-bold flex items-center justify-center gap-1 hover:bg-gold/20 transition">
                  <Edit2 size={14} /> Edit
                </button>
                <button onClick={() => handleDelete(room._id)} className="flex-1 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-bold flex items-center justify-center gap-1 hover:bg-red-100 transition">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] shadow-2xl animate-fade-in-up overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gold/20 flex justify-between items-center bg-white shrink-0">
              <h2 className="text-2xl font-serif font-bold text-maroon-darker">
                {editingRoom ? 'Edit Room' : 'Add New Room'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-maroon transition-colors">
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="overflow-y-auto p-6">
              <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Room Type *</label>
                  <select name="roomType" value={formData.roomType} onChange={handleChange} required className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none appearance-none">
                    <option value="" disabled>Select Room Type</option>
                    <option value="Standard Non-AC">Standard Non-AC</option>
                    <option value="Standard AC">Standard AC</option>
                    <option value="Deluxe AC">Deluxe AC</option>
                    <option value="Premium AC">Premium AC</option>
                    <option value="Super Deluxe AC">Super Deluxe AC</option>
                    <option value="Suite">Suite</option>
                    <option value="Family Room">Family Room</option>
                    <option value="Dormitory">Dormitory</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Price Per Night (₹) *</label>
                  <input type="number" name="pricePerNight" value={formData.pricePerNight} onChange={handleChange} required className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Total Rooms *</label>
                  <input type="number" name="totalRooms" value={formData.totalRooms} onChange={handleChange} required min="1" className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Max Occupancy (Guests) *</label>
                  <input type="number" name="occupancy" value={formData.occupancy} onChange={handleChange} required min="1" className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Bed Type</label>
                  <select name="bedType" value={formData.bedType} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none appearance-none">
                    <option value="" disabled>Select Bed Type</option>
                    <option value="Single Bed">Single Bed</option>
                    <option value="Twin Beds">Twin Beds</option>
                    <option value="Double Bed">Double Bed</option>
                    <option value="Queen Size Bed">Queen Size Bed</option>
                    <option value="King Size Bed">King Size Bed</option>
                    <option value="Bunk Bed">Bunk Bed</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Amenities</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-premium p-4 rounded-xl border border-gold/30">
                  {AVAILABLE_AMENITIES.map(amenity => (
                    <label key={amenity} className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={formData.amenities.includes(amenity)}
                        onChange={(e) => {
                          const isChecked = e.target.checked;
                          setFormData(prev => ({
                            ...prev,
                            amenities: isChecked 
                              ? [...prev.amenities, amenity]
                              : prev.amenities.filter(a => a !== amenity)
                          }));
                        }}
                        className="w-4 h-4 text-maroon accent-maroon" 
                      />
                      <span className="text-sm text-maroon-darker font-medium">{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" id="isAvailable" name="isAvailable" checked={formData.isAvailable} onChange={handleChange} className="w-4 h-4 text-maroon accent-maroon" />
                <label htmlFor="isAvailable" className="font-bold text-maroon-darker">Currently Available for Booking</label>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-3 font-bold text-maroon-darker hover:bg-gray-100 rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="px-6 py-3 bg-maroon text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all">
                  {editingRoom ? 'Update Room' : 'Save Room'}
                </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
