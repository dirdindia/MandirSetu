import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';

export default function CreateEvent() {
  const [formData, setFormData] = useState({
    title: '', date: '', time: '', location: '', image: '', description: '', category: 'Katha',
    dham: '', mandir: '', isBookingAvailable: false, ticketPrice: 0, totalSeats: 0
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [dhams, setDhams] = useState([]);
  const [mandirs, setMandirs] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dhamRes, mandirRes] = await Promise.all([
          axiosInstance.get('/dhams'),
          axiosInstance.get('/mandirs')
        ]);
        setDhams(dhamRes.data.data || []);
        setMandirs(mandirRes.data.data || []);
      } catch (err) {
        console.error('Failed to load dhams/mandirs', err);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      await axiosInstance.post('/events', formData);
      setMessage({ type: 'success', text: 'Event created successfully!' });
      setFormData({
        title: '', date: '', time: '', location: '', image: '', description: '', category: 'Katha',
        dham: '', mandir: '', isBookingAvailable: false, ticketPrice: 0, totalSeats: 0
      });
    } catch (error) {
      console.error('Error creating event:', error);
      setMessage({ type: 'error', text: 'Failed to create event. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-maroon mb-2">Create Katha / Event</h1>
          <p className="text-maroon-darker/70">Add a new Katha, spiritual event, or festival to a Dham/Mandir.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gold/20 p-6 md:p-8">
        {message.text && (
          <div className={`p-4 mb-6 rounded-lg font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-maroon-darker/80 mb-1">Event Title *</label>
              <input 
                type="text" name="title" required value={formData.title} onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-gold/30 bg-white text-slate-900 focus:ring-2 focus:ring-maroon outline-none"
                placeholder="e.g. Maha Shivratri Celebration"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-maroon-darker/80 mb-1">Category *</label>
              <select 
                name="category" required value={formData.category} onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-gold/30 bg-white text-slate-900 focus:ring-2 focus:ring-maroon outline-none"
              >
                <option value="Katha">Katha</option>
                <option value="Event">Event</option>
                <option value="Festival">Festival</option>
                <option value="Yoga/Dhyan">Yoga/Dhyan</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-maroon-darker/80 mb-1">Related Dham (Optional)</label>
              <select 
                name="dham" value={formData.dham} onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-gold/30 bg-white text-slate-900 focus:ring-2 focus:ring-maroon outline-none"
              >
                <option value="">Select Dham</option>
                {dhams.map(dham => <option key={dham._id} value={dham._id}>{dham.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-maroon-darker/80 mb-1">Related Mandir (Optional)</label>
              <select 
                name="mandir" value={formData.mandir} onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-gold/30 bg-white text-slate-900 focus:ring-2 focus:ring-maroon outline-none"
              >
                <option value="">Select Mandir</option>
                {mandirs.map(mandir => <option key={mandir._id} value={mandir._id}>{mandir.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-maroon-darker/80 mb-1">Date *</label>
              <input 
                type="text" name="date" required value={formData.date} onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-gold/30 bg-white text-slate-900 focus:ring-2 focus:ring-maroon outline-none"
                placeholder="e.g. March 8, 2026 or Every Evening"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-maroon-darker/80 mb-1">Time *</label>
              <input 
                type="text" name="time" required value={formData.time} onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-gold/30 bg-white text-slate-900 focus:ring-2 focus:ring-maroon outline-none"
                placeholder="e.g. 6:00 PM - 12:00 AM"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-maroon-darker/80 mb-1">Location *</label>
              <input 
                type="text" name="location" required value={formData.location} onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-gold/30 bg-white text-slate-900 focus:ring-2 focus:ring-maroon outline-none"
                placeholder="e.g. Kashi Vishwanath Temple, Varanasi"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-maroon-darker/80 mb-1">Image URL *</label>
              <input 
                type="url" name="image"  value={formData.image} onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-gold/30 bg-white text-slate-900 focus:ring-2 focus:ring-maroon outline-none"
                placeholder="https://..."
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-maroon-darker/80 mb-1">Description *</label>
              <textarea 
                name="description"  value={formData.description} onChange={handleChange} rows="4"
                className="w-full px-4 py-2 rounded-lg border border-gold/30 bg-white text-slate-900 focus:ring-2 focus:ring-maroon outline-none"
                placeholder="Describe the event..."
              ></textarea>
            </div>

            <div className="md:col-span-2 pt-4 border-t border-gold/20">
              <h3 className="text-lg font-semibold text-maroon mb-4">Booking Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-center mt-6">
                  <input 
                    type="checkbox" name="isBookingAvailable" id="isBookingAvailable"
                    checked={formData.isBookingAvailable} onChange={handleChange}
                    className="w-5 h-5 text-maroon border-gold/30 rounded focus:ring-maroon"
                  />
                  <label htmlFor="isBookingAvailable" className="ml-2 text-sm font-medium text-maroon-darker/80">
                    Enable Online Booking / Passes
                  </label>
                </div>
                
                {formData.isBookingAvailable && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-maroon-darker/80 mb-1">
                        Ticket Price (₹) * <span className="text-xs text-maroon/60">(Enter 0 for Free)</span>
                      </label>
                      <input 
                        type="number" name="ticketPrice" required={formData.isBookingAvailable} min="0"
                        value={formData.ticketPrice} onChange={handleChange}
                        className="w-full px-4 py-2 rounded-lg border border-gold/30 bg-white text-slate-900 focus:ring-2 focus:ring-maroon outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-maroon-darker/80 mb-1">Total Seats *</label>
                      <input 
                        type="number" name="totalSeats" required={formData.isBookingAvailable} min="1"
                        value={formData.totalSeats} onChange={handleChange}
                        className="w-full px-4 py-2 rounded-lg border border-gold/30 bg-white text-slate-900 focus:ring-2 focus:ring-maroon outline-none"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button 
              type="submit" disabled={loading}
              className="bg-maroon hover:bg-orange-600 text-white font-semibold py-2.5 px-8 rounded-lg shadow-md transition-colors disabled:opacity-70"
            >
              {loading ? 'Creating...' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
