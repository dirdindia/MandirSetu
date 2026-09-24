import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Camera, MapPin, Phone, Building, CheckSquare, Upload, Plus, X, Search, Store, ImageIcon, Loader2 } from 'lucide-react';
import api from '../../api/axiosInstance';
import Swal from 'sweetalert2';

export default function OnboardLocalVendor() {
  const location = useLocation();
  const navigate = useNavigate();
  const editData = location.state?.editData || null;

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploadingField, setUploadingField] = useState("");
  const [quickLocationInput, setQuickLocationInput] = useState("");
  const [fetchedLocationDetails, setFetchedLocationDetails] = useState(null);
  const [entities, setEntities] = useState([]);
  const [isFetchingEntities, setIsFetchingEntities] = useState(false);

  const [formData, setFormData] = useState({
    shopName: editData?.shopName || '',
    ownerName: editData?.ownerName || '',
    category: editData?.category || 'Prasad',
    description: editData?.description || '',
    address: editData?.location?.address || '',
    city: editData?.location?.city || '',
    state: editData?.location?.state || '',
    pincode: editData?.location?.pincode || '',
    latitude: editData?.geolocation?.latitude || '',
    longitude: editData?.geolocation?.longitude || '',
    phone: editData?.contact?.phone || '',
    email: editData?.contact?.email || '',
    website: editData?.contact?.website || '',
    profilePic: editData?.profilePic || '',
    gallery: editData?.gallery || [],
    entityType: editData?.mandir ? 'mandir' : (editData?.dham ? 'dham' : 'mandir'),
    entityId: editData?.mandir?._id || editData?.mandir || editData?.dham?._id || editData?.dham || ''
  });

  useEffect(() => {
    const fetchEntities = async () => {
      setIsFetchingEntities(true);
      try {
        const res = await api.get(`/${formData.entityType}s?limit=100`);
        setEntities(res.data.data || res.data || []);
      } catch (err) {
        console.error('Failed to fetch entities', err);
      } finally {
        setIsFetchingEntities(false);
      }
    };
    fetchEntities();
  }, [formData.entityType]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingField(field);
    const form = new FormData();
    form.append('file', file);

    try {
      const res = await api.post('/upload/single', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData(prev => ({
        ...prev,
        [field]: field === 'gallery' ? [...prev.gallery, res.data.fileUrl] : res.data.fileUrl
      }));
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'File upload failed', 'error');
    } finally {
      setUploadingField("");
    }
  };

  const removeGalleryImage = (index) => {
    setFormData(prev => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async () => {
    if(!formData.entityId) {
      Swal.fire('Warning', 'Please select a Mandir or Dham to associate this vendor with.', 'warning');
      return;
    }
    
    setLoading(true);
    try {
      const payload = {
        shopName: formData.shopName,
        ownerName: formData.ownerName,
        category: formData.category,
        description: formData.description,
        location: {
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode
        },
        geolocation: {
          latitude: formData.latitude,
          longitude: formData.longitude
        },
        contact: {
          phone: formData.phone,
          email: formData.email,
          website: formData.website
        },
        profilePic: formData.profilePic,
        gallery: formData.gallery
      };

      if (formData.entityType === 'mandir') {
        payload.mandir = formData.entityId;
      } else {
        payload.dham = formData.entityId;
      }

      if (editData) {
        await api.put(`/local-vendors/${editData._id}`, payload);
        Swal.fire('Success', 'Local Vendor updated successfully', 'success');
        navigate(-1);
      } else {
        await api.post('/local-vendors', payload);
        Swal.fire('Success', 'Local Vendor onboarded successfully', 'success');
        navigate('/local-vendors');
      }
    } catch (err) {
      console.error(err);
      Swal.fire('Error', err.response?.data?.message || 'Failed to submit form', 'error');
    } finally {
      setLoading(false);
    }
  };

  const categories = ['Prasad', 'Flowers', 'Books', 'Clothes', 'Transport', 'General', 'Other'];

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 font-sans">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl lg:text-4xl font-serif font-black text-maroon mb-2">{editData ? 'Edit Local Vendor' : 'Onboard Local Vendor'}</h1>
          <p className="text-maroon-darker/60 font-medium text-sm lg:text-base">Register a local shop or service provider</p>
        </div>
      </div>

      <div className="flex justify-between items-center mb-8 relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gold/20 -z-10 rounded-full"></div>
        <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-maroon rounded-full transition-all duration-500 ease-out z-0" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
        
        {[
          { num: 1, icon: <Store size={18} />, label: 'Basic Info' },
          { num: 2, icon: <MapPin size={18} />, label: 'Location' },
          { num: 3, icon: <ImageIcon size={18} />, label: 'Media' },
          { num: 4, icon: <Phone size={18} />, label: 'Contact' }
        ].map((s) => (
          <div key={s.num} onClick={() => setStep(s.num)} className="flex flex-col items-center gap-2 cursor-pointer group hover:scale-105 transition-transform z-10">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold border-4 transition-all duration-300 ${step >= s.num ? 'bg-maroon/50 border-blue-100 text-white shadow-md shadow-blue-500/30' : 'bg-gold/10 border-white text-maroon-darker/40 group-hover:border-blue-200'}`}>
              {s.icon}
            </div>
            <span className={`text-xs font-bold transition-colors ${step >= s.num ? 'text-maroon' : 'text-maroon-darker/40 group-hover:text-maroon'}`}>{s.label}</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gold/20 overflow-hidden p-8">
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-xl font-bold text-maroon-darker mb-6 border-b pb-2">Basic Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Shop/Business Name *</label>
                <input type="text" name="shopName" value={formData.shopName} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="e.g. Ramesh Flowers" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Owner Name *</label>
                <input type="text" name="ownerName" value={formData.ownerName} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="e.g. Ramesh Kumar" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Category *</label>
                <select name="category" value={formData.category} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all">
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              {localStorage.getItem('is_global_staff') === 'true' && (<>
                <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Entity Type</label>
                <select 
                  value={formData.entityType}
                  onChange={(e) => setFormData({...formData, entityType: e.target.value, entityId: ''})}
                  className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all"
                >
                  <option value="mandir">Mandir</option>
                  <option value="dham">Dham</option>
                </select>
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-maroon-darker/80 mb-2">
                  Select {formData.entityType === 'mandir' ? 'Mandir' : 'Dham'} *
                  {isFetchingEntities && <Loader2 size={14} className="animate-spin text-maroon" />}
                </label>
                <select 
                  required
                  value={formData.entityId}
                  disabled={isFetchingEntities}
                  onChange={(e) => setFormData({...formData, entityId: e.target.value})}
                  className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all"
                >
                  <option value="">-- {isFetchingEntities ? 'Loading...' : 'Select'} --</option>
                  {entities.map(ent => (
                    <option key={ent._id} value={ent._id}>{ent.name}</option>
                  ))}
                </select>
              </div>
              </>)}
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Description</label>
                <textarea name="description" rows="4" value={formData.description} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all resize-none" placeholder="Brief description of the shop or services..."></textarea>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-xl font-bold text-maroon-darker mb-6 border-b pb-2">Location Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Full Address *</label>
                <input type="text" name="address" value={formData.address} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="Street, landmark, etc." />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">City *</label>
                <input type="text" name="city" value={formData.city} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">State *</label>
                <input type="text" name="state" value={formData.state} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Pincode *</label>
                <input type="text" name="pincode" value={formData.pincode} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Latitude (Optional)</label>
                <input type="text" name="latitude" value={formData.latitude} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="e.g. 27.5650" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Longitude (Optional)</label>
                <input type="text" name="longitude" value={formData.longitude} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="e.g. 77.6593" />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-xl font-bold text-maroon-darker mb-6 border-b pb-2">Media & Gallery</h3>
            
            <div className="bg-premium p-6 rounded-2xl border border-gold/30">
              <label className="block text-sm font-bold text-maroon-darker/80 mb-4 flex items-center justify-between">
                <span>Profile/Main Image</span>
                {uploadingField === 'profilePic' && <span className="text-maroon text-xs flex items-center gap-1"><Loader2 size={12} className="animate-spin" /> Uploading...</span>}
              </label>
              <div className="flex items-center gap-6">
                {formData.profilePic ? (
                  <div className="relative group">
                    <img src={formData.profilePic} alt="Profile" className="w-32 h-32 rounded-xl object-cover border-4 border-white shadow-md" />
                    <button onClick={() => setFormData({...formData, profilePic: ''})} className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"><X size={14}/></button>
                  </div>
                ) : (
                  <div className="w-32 h-32 rounded-xl border-2 border-dashed border-gold/50 bg-white flex flex-col items-center justify-center text-maroon-darker/40 gap-2">
                    <Camera size={24} />
                    <span className="text-xs font-semibold">No image</span>
                  </div>
                )}
                
                <div className="flex-1">
                  <p className="text-xs text-maroon-darker/60 mb-3">Upload a high-quality image representing the shop. Square aspect ratio recommended.</p>
                  <label className="cursor-pointer bg-white border border-gold/30 text-maroon font-bold py-2 px-4 rounded-xl hover:bg-gold/10 transition-colors inline-flex items-center gap-2 text-sm shadow-sm">
                    <Upload size={16} /> Choose Image
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'profilePic')} />
                  </label>
                </div>
              </div>
            </div>

            <div className="bg-premium p-6 rounded-2xl border border-gold/30">
              <label className="block text-sm font-bold text-maroon-darker/80 mb-4 flex items-center justify-between">
                <span>Gallery Images</span>
                {uploadingField === 'gallery' && <span className="text-maroon text-xs flex items-center gap-1"><Loader2 size={12} className="animate-spin" /> Uploading...</span>}
              </label>
              
              <div className="flex flex-wrap gap-4 mb-4">
                {formData.gallery.map((img, idx) => (
                  <div key={idx} className="relative group">
                    <img src={img} alt="Gallery" className="w-24 h-24 rounded-lg object-cover border-2 border-white shadow-sm" />
                    <button onClick={() => removeGalleryImage(idx)} className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"><X size={12}/></button>
                  </div>
                ))}
                
                <label className="w-24 h-24 rounded-lg border-2 border-dashed border-gold/50 bg-white flex flex-col items-center justify-center text-maroon-darker/40 gap-2 cursor-pointer hover:bg-gold/5 transition-colors">
                  <Plus size={24} />
                  <span className="text-[10px] font-semibold">Add Photo</span>
                  <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'gallery')} />
                </label>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-xl font-bold text-maroon-darker mb-6 border-b pb-2">Contact Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Phone Number *</label>
                <input type="text" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="+91 9876543210" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Email Address</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="contact@shop.com" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Website (Optional)</label>
                <input type="url" name="website" value={formData.website} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="https://www.shop.com" />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 flex justify-between items-center bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-gold/20">
        <button
          onClick={() => setStep(step - 1)}
          disabled={step === 1}
          className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${step === 1 ? 'opacity-0 cursor-default' : 'bg-premium text-maroon-darker border border-gold/30 hover:bg-gold/20'}`}
        >
          Previous Step
        </button>
        
        {step < 4 ? (
          <button
            onClick={() => setStep(step + 1)}
            className="px-8 py-3 rounded-xl font-bold text-sm bg-maroon text-white shadow-lg shadow-maroon/20 hover:bg-maroon-darker hover:-translate-y-0.5 transition-all flex items-center gap-2"
          >
            Next Step <span className="text-xl leading-none">&rarr;</span>
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-8 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-maroon to-maroon-darker text-white shadow-lg shadow-maroon/30 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : <><CheckSquare size={16} /> Complete Onboarding</>}
          </button>
        )}
      </div>
    </div>
  );
}
