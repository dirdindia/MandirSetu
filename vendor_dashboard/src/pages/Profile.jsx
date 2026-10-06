import React, { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { Building2, Save, MapPin, Phone, Mail, Clock } from 'lucide-react';
import Swal from 'sweetalert2';

export default function Profile() {
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    shopName: '',
    ownerName: '',
    category: '',
    description: '',
    contact: {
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
      const res = await api.get('/partner/vendor/profile');
      if (res.data.vendor) {
        setVendor(res.data.vendor);
        setFormData({
          shopName: res.data.vendor.shopName || '',
          ownerName: res.data.vendor.ownerName || '',
          category: res.data.vendor.category || '',
          description: res.data.vendor.description || '',
          contact: {
            phone: res.data.vendor.contact?.phone || '',
            email: res.data.vendor.contact?.email || '',
            website: res.data.vendor.contact?.website || ''
          },
          location: {
            address: res.data.vendor.location?.address || '',
            city: res.data.vendor.location?.city || '',
            state: res.data.vendor.location?.state || '',
            pincode: res.data.vendor.location?.pincode || ''
          }
        });
      }
    } catch (error) {
      console.error('Error fetching vendor', error);
      Swal.fire('Error', 'Could not load vendor profile', 'error');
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
      const res = await api.put('/partner/vendor/profile', formData);
      setVendor(res.data.vendor);
      Swal.fire('Saved!', 'Your vendor profile has been updated.', 'success');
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
          My Vendor Profile
        </h1>
        <p className="text-maroon-darker/60 mt-1">Manage your vendor details and contact information.</p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl p-8 shadow-md border border-gold/20 space-y-8">
        
        {/* Basic Info */}
        <section>
          <h2 className="text-xl font-bold text-maroon mb-4 flex items-center gap-2 border-b border-gold/20 pb-2">
            <Building2 size={20} /> Basic Information
          </h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Shop Name *</label>
                <input type="text" name="shopName" value={formData.shopName} onChange={handleChange} required className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Owner Name *</label>
                <input type="text" name="ownerName" value={formData.ownerName} onChange={handleChange} required className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Category *</label>
              <select name="category" value={formData.category} onChange={handleChange} required className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none">
                <option value="">Select a category</option>
                <option value="Prasad">Prasad</option>
                <option value="Flowers">Flowers</option>
                <option value="Books">Books</option>
                <option value="Clothes">Clothes</option>
                <option value="Transport">Transport</option>
                <option value="General">General</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} rows="3" className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"></textarea>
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
