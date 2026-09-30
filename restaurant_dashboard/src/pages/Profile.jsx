import React, { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { Building2, Save, MapPin, Phone, Mail, Clock } from 'lucide-react';
import Swal from 'sweetalert2';

export default function Profile() {
  const [restaurant, setrestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    amenities: '',
    policies: '',
    contact: {
      managerName: '',
      phone: '',
      email: '',
      website: ''
    },
    location: {
      address: '',
      city: '',
      state: '',
      pincode: ''
    }
  });

  const fetchProfile = async () => {
    try {
      const res = await api.get('/partner/restaurant/my-restaurant');
      if (res.data.restaurant) {
        setrestaurant(res.data.restaurant);
        setFormData({
          name: res.data.restaurant.name || '',
          description: res.data.restaurant.description || '',
          amenities: res.data.restaurant.amenities ? res.data.restaurant.amenities.join(', ') : '',
          policies: res.data.restaurant.policies ? res.data.restaurant.policies.join(', ') : '',
          contact: {
            managerName: res.data.restaurant.contact?.managerName || '',
            phone: res.data.restaurant.contact?.phone || '',
            email: res.data.restaurant.contact?.email || '',
            website: res.data.restaurant.contact?.website || ''
          },
          location: {
            address: res.data.restaurant.location?.address || '',
            city: res.data.restaurant.location?.city || '',
            state: res.data.restaurant.location?.state || '',
            pincode: res.data.restaurant.location?.pincode || ''
          }
        });
      }
    } catch (error) {
      console.error('Error fetching restaurant', error);
      Swal.fire('Error', 'Could not load restaurant profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...formData,
        amenities: formData.amenities.split(',').map(a => a.trim()).filter(a => a),
        policies: formData.policies.split(',').map(a => a.trim()).filter(a => a),
      };
      
      const res = await api.put('/partner/restaurant/my-restaurant', payload);
      setrestaurant(res.data.restaurant);
      Swal.fire('Saved!', 'Your restaurant profile has been updated.', 'success');
    } catch (error) {
      console.error(error);
      Swal.fire('Error', 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-maroon-darker flex items-center gap-2">
          <Building2 className="text-gold" size={32} />
          My restaurant Profile
        </h1>
        <p className="text-maroon-darker/60 mt-1">Manage your restaurant details and contact information.</p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl p-8 shadow-md border border-gold/20 space-y-8">
        
        {/* Basic Info */}
        <section>
          <h2 className="text-xl font-bold text-maroon mb-4 flex items-center gap-2 border-b border-gold/20 pb-2">
            <Building2 size={20} /> Basic Information
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-maroon-darker/80 mb-1">restaurant Name *</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} rows="3" className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"></textarea>
            </div>
            <div>
              <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Amenities (comma separated)</label>
              <input type="text" name="amenities" value={formData.amenities} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" placeholder="WiFi, Parking, AC" />
            </div>
            <div>
              <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Policies (comma separated)</label>
              <input type="text" name="policies" value={formData.policies} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" placeholder="No Smoking, Couple Friendly" />
            </div>
          </div>
        </section>

        {/* Contact Info */}
        <section>
          <h2 className="text-xl font-bold text-maroon mb-4 flex items-center gap-2 border-b border-gold/20 pb-2">
            <Phone size={20} /> Contact Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Manager Name</label>
              <input type="text" name="contact.managerName" value={formData.contact.managerName} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Phone Number *</label>
              <input type="text" name="contact.phone" value={formData.contact.phone} onChange={handleChange} required className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Email Address</label>
              <input type="email" name="contact.email" value={formData.contact.email} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Website (Optional)</label>
              <input type="text" name="contact.website" value={formData.contact.website} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
            </div>
          </div>
        </section>

        {/* Location Info */}
        <section>
          <h2 className="text-xl font-bold text-maroon mb-4 flex items-center gap-2 border-b border-gold/20 pb-2">
            <MapPin size={20} /> Location Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Street Address *</label>
              <input type="text" name="location.address" value={formData.location.address} onChange={handleChange} required className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-maroon-darker/80 mb-1">City *</label>
              <input type="text" name="location.city" value={formData.location.city} onChange={handleChange} required className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-maroon-darker/80 mb-1">State *</label>
              <input type="text" name="location.state" value={formData.location.state} onChange={handleChange} required className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Pincode *</label>
              <input type="text" name="location.pincode" value={formData.location.pincode} onChange={handleChange} required className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
            </div>
          </div>
        </section>

        <div className="pt-6 border-t border-gold/20 flex justify-end">
          <button 
            type="submit" 
            disabled={saving}
            className="bg-gradient-to-r from-maroon to-[#5a1617] text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:shadow-xl transition-all disabled:opacity-70"
          >
            {saving ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : <Save size={20} />}
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
