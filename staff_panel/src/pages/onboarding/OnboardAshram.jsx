import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import Swal from 'sweetalert2';
import { 
  Home, MapPin, Phone, Image as ImageIcon, CheckSquare,
  ChevronRight, ChevronLeft, Save, Map, UploadCloud, Loader2, Search, X
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import OpenLocationCode from 'open-location-code';

const FACILITY_OPTIONS = ["Library", "Meditation Hall", "Yoga Center", "Community Kitchen (Langar)", "Gaushala", "Dispensary", "Guest House", "Satsang Bhavan"];

export default function OnboardAshram() {
  const location = useLocation();
  const navigate = useNavigate();
  const editData = location.state?.editData;
  const isEditMode = !!editData;

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploadingField, setUploadingField] = useState("");
  const [quickLocationInput, setQuickLocationInput] = useState("");
  const [fetchedLocationDetails, setFetchedLocationDetails] = useState(null);
  const [entities, setEntities] = useState([]);
  const [isFetchingEntities, setIsFetchingEntities] = useState(false);
  const [currentGuideline, setCurrentGuideline] = useState("");

  const [formData, setFormData] = useState({
    name: editData?.name || '',
    description: editData?.description || '',
    founder: editData?.founder || '',
    capacity: editData?.capacity || '',
    accommodationAvailable: editData?.accommodationAvailable || false,
    donationAccepted: editData?.donationAccepted || false,
    facilities: editData?.facilities || [],
    rules: editData?.rules || '',
    strictGuidelines: editData?.strictGuidelines || [],
    strictGuidelines: editData?.strictGuidelines || [],
    openTime: editData?.schedule?.openTime || '',
    closeTime: editData?.schedule?.closeTime || '',
    alwaysOpen: editData?.schedule?.alwaysOpen || false,
    address: editData?.location?.address || '',
    city: editData?.location?.city || '',
    state: editData?.location?.state || '',
    pincode: editData?.location?.pincode || '',
    latitude: editData?.geolocation?.latitude || '',
    longitude: editData?.geolocation?.longitude || '',
    managerName: editData?.contact?.managerName || '',
    phone: editData?.contact?.phone || '',
    email: editData?.contact?.email || '',
    website: editData?.contact?.website || '',
    profilePic: editData?.profilePic || '',
    gallery: editData?.gallery || [],
    entityType: editData?.mandir_id ? 'mandir' : (editData?.dham_id ? 'dham' : 'mandir'),
    entityId: editData?.mandir_id?._id || editData?.mandir_id || editData?.dham_id?._id || editData?.dham_id || ''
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
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleArrayToggle = (field, value) => {
    setFormData(prev => {
      const currentArr = prev[field];
      if (currentArr.includes(value)) {
        return { ...prev, [field]: currentArr.filter(item => item !== value) };
      } else {
        return { ...prev, [field]: [...currentArr, value] };
      }
    });
  };

  const handleNext = () => setStep(prev => prev + 1);
  const handlePrev = () => setStep(prev => prev - 1);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      Swal.fire({ icon: 'error', title: 'Oops...', text: 'Geolocation is not supported', customClass: { confirmButton: 'bg-maroon text-white rounded-xl' } });
      return;
    }
    
    Swal.fire({ title: 'Detecting Location...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData({ ...formData, latitude: pos.coords.latitude.toString(), longitude: pos.coords.longitude.toString() });
        Swal.fire({ icon: 'success', title: 'Location Fetched!', timer: 1500, showConfirmButton: false });
      },
      () => Swal.fire({ icon: 'error', title: 'Error', text: 'Unable to retrieve location.', customClass: { confirmButton: 'bg-maroon text-white rounded-xl' } })
    );
  };

  const handleQuickLocationFill = async () => {
    if (!quickLocationInput.trim()) return;
    Swal.fire({ title: 'Resolving Location...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
      let lat, lng;
      const match = quickLocationInput.match(/^(-?\d+(\.\d+)?),\s*(-?\d+(\.\d+)?)$/);
      if (match) { lat = parseFloat(match[1]); lng = parseFloat(match[3]); } 
      else { const decoded = OpenLocationCode.decode(quickLocationInput.trim()); lat = decoded.latitudeCenter; lng = decoded.longitudeCenter; }

      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await res.json();
      if (data.error) throw new Error("Could not find address.");

      setFormData(prev => ({
        ...prev, latitude: lat.toString(), longitude: lng.toString(),
        address: data.display_name || '', city: data.address?.city || data.address?.town || data.address?.village || '',
        state: data.address?.state || '', pincode: data.address?.postcode || ''
      }));
      setFetchedLocationDetails({ fullAddress: data.display_name, city: data.address?.city || data.address?.town, state: data.address?.state, pincode: data.address?.postcode });
      Swal.fire({ icon: 'success', title: 'Location Resolved!', timer: 2000, showConfirmButton: false });
    } catch (error) { Swal.fire({ icon: 'error', title: 'Failed', text: error.message, customClass: { confirmButton: 'bg-maroon text-white rounded-xl' } }); }
  };

  const handleFileChange = async (e, fieldName) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploadingField(fieldName);
    const data = new FormData();
    files.forEach((file) => data.append("files", file));

    try {
      const res = await api.post("/upload/upload-files", data, { headers: { "Content-Type": "multipart/form-data" } });
      setFormData((prev) => ({
        ...prev, [fieldName]: fieldName === 'gallery' ? [...prev.gallery, ...res.data.urls] : res.data.urls[0],
      }));
      Swal.fire({ icon: 'success', title: 'Uploaded!', text: 'Image uploaded successfully.', timer: 1500, showConfirmButton: false });
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Upload Failed', text: 'Error uploading image.', customClass: { confirmButton: 'bg-maroon text-white rounded-xl' } });
    } finally { setUploadingField(""); }
  };

  const handleRemoveGalleryImage = (index) => {
    setFormData(prev => ({ ...prev, gallery: prev.gallery.filter((_, i) => i !== index) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (localStorage.getItem('is_global_staff') === 'true' && !formData.entityId) {
      Swal.fire({ icon: 'warning', title: 'Select Entity', text: 'Please select a Mandir or Dham.', customClass: { confirmButton: 'bg-maroon text-white rounded-xl' } });
      return;
    }
    setLoading(true);
    Swal.fire({ title: isEditMode ? 'Updating Ashram...' : 'Onboarding Ashram...', html: 'Please wait...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
      const payload = {
        name: formData.name, description: formData.description,
        founder: formData.founder, rules: formData.rules,
        strictGuidelines: formData.strictGuidelines,
        strictGuidelines: formData.strictGuidelines,
        facilities: formData.facilities,
        accommodationAvailable: formData.accommodationAvailable,
        donationAccepted: formData.donationAccepted,
        capacity: formData.capacity ? Number(formData.capacity) : undefined,
        schedule: { openTime: formData.openTime, closeTime: formData.closeTime, alwaysOpen: formData.alwaysOpen },
        location: { address: formData.address, city: formData.city, state: formData.state, pincode: formData.pincode },
        contact: { managerName: formData.managerName, phone: formData.phone, email: formData.email, website: formData.website },
        geolocation: { latitude: formData.latitude, longitude: formData.longitude },
        profilePic: formData.profilePic, gallery: formData.gallery
      };

      if (localStorage.getItem('is_global_staff') === 'true') {
          if (formData.entityType === 'mandir') payload.mandir_id = formData.entityId;
          else payload.dham_id = formData.entityId;
        }

      if (isEditMode) {
        await api.put(`/ashrams/${editData._id}`, payload);
        Swal.fire({ icon: 'success', title: 'Updated!', text: 'Ashram successfully updated.', customClass: { confirmButton: 'bg-maroon text-white rounded-xl' } });
        navigate('/directories/ashrams');
      } else {
        await api.post('/ashrams', payload);
        Swal.fire({ icon: 'success', title: 'Onboarded!', text: 'Ashram successfully added.', customClass: { confirmButton: 'bg-maroon text-white rounded-xl' } });
        setFormData({ name: '', description: '', founder: '', capacity: '', accommodationAvailable: false, donationAccepted: false, facilities: [], rules: '', strictGuidelines: [], strictGuidelines: [], strictGuidelines: [], openTime: '', closeTime: '', alwaysOpen: false, address: '', city: '', state: '', pincode: '', latitude: '', longitude: '', managerName: '', phone: '', email: '', website: '', profilePic: '', gallery: [], entityType: 'mandir', entityId: '' });
        setStep(1);
      }
    } catch (err) { Swal.fire({ icon: 'error', title: 'Failed', text: err.response?.data?.message || 'Error occurred.', customClass: { confirmButton: 'bg-maroon text-white rounded-xl' } }); } finally { setLoading(false); }
  };

  return (
    <div className="max-w-4xl mx-auto py-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-maroon-darker ">{isEditMode ? 'Edit Ashram' : 'Onboard New Ashram'}</h2>
        <p className="text-maroon-darker/60 mt-2">{isEditMode ? 'Update the details of the ashram.' : 'Fill out the details step-by-step to register a spiritual center.'}</p>
      </div>

      <div className="flex items-center justify-between mb-10 relative">
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1.5 bg-slate-200  -z-10 rounded-full"></div>
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 h-1.5 bg-maroon -z-10 rounded-full transition-all duration-500 ease-out" style={{ width: `${((step - 1) / 4) * 100}%` }}></div>
        
        {[
          { num: 1, icon: <Home size={18} />, label: 'Basic Info' },
          { num: 2, icon: <CheckSquare size={18} />, label: 'Facilities' },
          { num: 3, icon: <MapPin size={18} />, label: 'Location' },
          { num: 4, icon: <ImageIcon size={18} />, label: 'Media' },
          { num: 5, icon: <Phone size={18} />, label: 'Contact' }
        ].map((s) => (
          <div key={s.num} onClick={() => setStep(s.num)} className="flex flex-col items-center gap-2 cursor-pointer group hover:scale-105 transition-transform">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold border-4 transition-all duration-300 ${step >= s.num ? 'bg-maroon border-gold/30 text-white shadow-md shadow-maroon/30' : 'bg-gold/10 border-white text-maroon-darker/40   group-hover:border-gold/40'}`}>
              {s.icon}
            </div>
            <span className={`text-xs font-bold transition-colors ${step >= s.num ? 'text-maroon' : 'text-maroon-darker/40 group-hover:text-maroon'}`}>{s.label}</span>
          </div>
        ))}
      </div>

      <div className="bg-white  rounded-3xl shadow-sm border border-gold/20  overflow-hidden p-8">
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-xl font-bold text-maroon-darker  mb-6 border-b pb-2">Basic Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-maroon-darker/80  mb-2">Ashram Name *</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-3 bg-premium  border border-gold/30  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="e.g. Geeta Ashram" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80  mb-2">Founder / Guru</label>
                <input type="text" name="founder" value={formData.founder} onChange={handleChange} className="w-full px-4 py-3 bg-premium  border border-gold/30  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="e.g. Swami Sivananda" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80  mb-2">Visitor Capacity</label>
                <input type="number" name="capacity" value={formData.capacity} onChange={handleChange} className="w-full px-4 py-3 bg-premium  border border-gold/30  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="e.g. 500" />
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
                <label className="block text-sm font-bold text-maroon-darker/80  mb-2">Description / Background</label>
                <textarea name="description" rows="4" value={formData.description} onChange={handleChange} className="w-full px-4 py-3 bg-premium  border border-gold/30  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all resize-none" placeholder="Brief history or activities..."></textarea>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-xl font-bold text-maroon-darker  mb-6 border-b pb-2">Facilities & Rules</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <label className="flex items-center gap-3 font-bold text-maroon-darker/80  bg-premium/50  border border-gold/30  px-4 py-4 rounded-2xl cursor-pointer hover:bg-premium  transition-colors">
                <input type="checkbox" name="accommodationAvailable" checked={formData.accommodationAvailable} onChange={handleChange} className="w-5 h-5 rounded text-maroon focus:ring-maroon" /> 
                <span className="text-maroon-darker ">Accommodation Available for Devotees</span>
              </label>
              <label className="flex items-center gap-3 font-bold text-maroon-darker/80  bg-premium/50  border border-gold/30  px-4 py-4 rounded-2xl cursor-pointer hover:bg-premium  transition-colors">
                <input type="checkbox" name="donationAccepted" checked={formData.donationAccepted} onChange={handleChange} className="w-5 h-5 rounded text-maroon focus:ring-maroon" /> 
                <span className="text-maroon-darker ">Accepts Donations / Online Chanda</span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-bold text-maroon-darker/80  mb-3">Key Facilities</label>
              <div className="flex flex-wrap gap-3">
                {FACILITY_OPTIONS.map(fa => (
                  <label key={fa} className={`px-4 py-2 rounded-xl border cursor-pointer font-bold text-sm transition-all active:scale-95 ${formData.facilities.includes(fa) ? 'bg-premium border-maroon text-maroon shadow-sm' : 'bg-premium border-gold/20 text-maroon-darker/70 hover:border-maroon-300   '}`}>
                    <input type="checkbox" className="hidden" checked={formData.facilities.includes(fa)} onChange={() => handleArrayToggle('facilities', fa)} />
                    {fa}
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-4">
              <label className="block text-sm font-bold text-maroon-darker/80  mb-2">Strict Guidelines for Visitors (Line by Line)</label>
              <div className="flex gap-2 mb-2">
                <input 
                  type="text" 
                  value={currentGuideline} 
                  onChange={(e) => setCurrentGuideline(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (currentGuideline.trim()) {
                        setFormData(prev => ({ ...prev, strictGuidelines: [...prev.strictGuidelines, currentGuideline.trim()] }));
                        setCurrentGuideline("");
                      }
                    }
                  }}
                  className="w-full px-4 py-2 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" 
                  placeholder="e.g. Mobile phones are strictly prohibited"
                />
                <button 
                  type="button" 
                  onClick={() => {
                    if (currentGuideline.trim()) {
                      setFormData(prev => ({ ...prev, strictGuidelines: [...prev.strictGuidelines, currentGuideline.trim()] }));
                      setCurrentGuideline("");
                    }
                  }}
                  className="px-4 py-2 bg-maroon text-white rounded-xl hover:bg-maroon-darker font-bold"
                >Add</button>
              </div>
              <ul className="space-y-2 mt-3">
                {formData.strictGuidelines.map((g, idx) => (
                  <li key={idx} className="flex justify-between items-center bg-white p-2 border border-gold/20 rounded-lg">
                    <span className="text-sm font-medium text-maroon-darker">{g}</span>
                    <button 
                      type="button" 
                      onClick={() => setFormData(prev => ({ ...prev, strictGuidelines: prev.strictGuidelines.filter((_, i) => i !== idx) }))}
                      className="text-red-500 hover:text-red-700"
                    ><X size={16} /></button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-xl font-bold text-maroon-darker  mb-6 border-b pb-2">Schedule & Location</h3>
            
            <div className="bg-premium  p-6 rounded-2xl border border-gold/20  mb-6">
              <label className="flex items-center gap-3 font-bold text-maroon-darker/80  mb-4 cursor-pointer">
                <input type="checkbox" name="alwaysOpen" checked={formData.alwaysOpen} onChange={handleChange} className="w-5 h-5 rounded text-maroon focus:ring-maroon" /> 
                <span>24/7 Open for Visitors</span>
              </label>
              {!formData.alwaysOpen && (
                <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gold/20 ">
                  <div>
                    <label className="block text-sm font-bold text-maroon-darker/80  mb-2">Open Time</label>
                    <input type="time" name="openTime" value={formData.openTime} onChange={handleChange} className="w-full px-4 py-3 bg-white  border border-gold/30  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-maroon-darker/80  mb-2">Close Time</label>
                    <input type="time" name="closeTime" value={formData.closeTime} onChange={handleChange} className="w-full px-4 py-3 bg-white  border border-gold/30  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" />
                  </div>
                </div>
              )}
            </div>

            <div className="bg-premium  p-5 rounded-2xl border border-gold/40  mb-6">
              <label className="block text-sm font-bold text-maroon-darker  mb-2">
                Quick Fill (Enter Lat, Lng OR Plus Code)
              </label>
              <div className="flex gap-3">
                <input 
                  type="text" 
                  value={quickLocationInput} 
                  onChange={(e) => setQuickLocationInput(e.target.value)} 
                  className="flex-1 px-4 py-3 bg-white  border border-gold/40  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" 
                  placeholder="e.g. 25.3109, 83.0107 OR 8JMP6M8X+28" 
                />
                <button 
                  onClick={handleQuickLocationFill} 
                  type="button" 
                  className="px-6 py-3 bg-gradient-to-r from-maroon to-maroon hover:from-maroon hover:to-maroon text-white font-bold rounded-xl shadow-md shadow-maroon/20 cursor-pointer transition-all active:scale-[0.98] flex items-center gap-2"
                >
                  <Search size={18} /> Find
                </button>
              </div>
              
              {fetchedLocationDetails && (
                <div className="mt-4 p-4 bg-white  rounded-xl border border-gold/30  shadow-sm">
                  <h4 className="text-xs font-bold text-maroon-darker/40 uppercase tracking-wider mb-2">Fetched Details</h4>
                  <p className="text-sm text-maroon-darker/80  mb-1"><strong>Address:</strong> {fetchedLocationDetails.fullAddress}</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-3">
                <label className="block text-sm font-bold text-maroon-darker/80  mb-2">Full Address *</label>
                <input type="text" name="address" value={formData.address} onChange={handleChange} className="w-full px-4 py-3 bg-premium  border border-gold/30  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="Street address..." />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80  mb-2">City *</label>
                <input type="text" name="city" value={formData.city} onChange={handleChange} className="w-full px-4 py-3 bg-premium  border border-gold/30  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="e.g. Varanasi" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80  mb-2">State *</label>
                <input type="text" name="state" value={formData.state} onChange={handleChange} className="w-full px-4 py-3 bg-premium  border border-gold/30  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="e.g. UP" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80  mb-2">Pincode *</label>
                <input type="text" name="pincode" value={formData.pincode} onChange={handleChange} className="w-full px-4 py-3 bg-premium  border border-gold/30  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="e.g. 221001" />
              </div>
              
              <div className="md:col-span-3 mt-2 p-5 bg-premium  border border-gold/40  rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-bold text-maroon-darker  flex items-center gap-2"><Map size={18}/> Geolocation (Required)</h4>
                    <p className="text-xs text-maroon  mt-1">Fetch coordinates to show ashram on the map.</p>
                  </div>
                  <button onClick={handleGetLocation} type="button" className="px-5 py-2.5 bg-gradient-to-r from-maroon to-maroon hover:from-maroon hover:to-maroon shadow-md shadow-maroon/20 text-white text-sm font-bold rounded-xl cursor-pointer transition-all active:scale-[0.98]">
                    Detect My Location
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-maroon-800/70  mb-1">Latitude</label>
                    <input type="text" name="latitude" value={formData.latitude} onChange={handleChange} className="w-full px-3 py-2 bg-white  border border-gold/40  rounded-lg focus:outline-none transition-all" placeholder="25.3109" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-maroon-800/70  mb-1">Longitude</label>
                    <input type="text" name="longitude" value={formData.longitude} onChange={handleChange} className="w-full px-3 py-2 bg-white  border border-gold/40  rounded-lg focus:outline-none transition-all" placeholder="83.0107" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-xl font-bold text-maroon-darker  mb-6 border-b pb-2">Media Uploads</h3>
            
            <div className="border-2 border-dashed border-gold/30  rounded-2xl p-8 text-center hover:bg-premium  transition-colors">
              <UploadCloud className="mx-auto text-maroon-400 mb-3" size={40} />
              <label className="block text-sm font-bold text-maroon-darker/80  mb-1">Main Profile Picture</label>
              <p className="text-xs text-maroon-darker/60 mb-4">Upload the main cover image (JPEG, PNG)</p>
              
              <input type="file" accept="image/*" id="profilePic" className="hidden" onChange={(e) => handleFileChange(e, 'profilePic')} />
              <label htmlFor="profilePic" className="cursor-pointer inline-flex items-center gap-2 px-6 py-2.5 bg-gold/30  text-maroon  border border-gold/40  rounded-xl text-sm font-bold hover:bg-gold/40  transition-colors">
                {uploadingField === 'profilePic' ? <Loader2 size={16} className="animate-spin" /> : 'Select File'}
              </label>

              {formData.profilePic && (
                <div className="mt-6 flex justify-center">
                  <div className="relative group inline-block">
                    <img src={formData.profilePic} alt="Profile" className="w-32 h-32 object-cover rounded-2xl shadow-sm border border-gold/20 " />
                    <button 
                      type="button" 
                      onClick={() => setFormData(p => ({...p, profilePic: ''}))}
                      className="absolute -top-3 -right-3 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-all shadow-md cursor-pointer scale-90 hover:scale-100"
                    >
                      <X size={16} strokeWidth={3} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="border-2 border-dashed border-gold/30  rounded-2xl p-8 text-center hover:bg-premium  transition-colors">
              <UploadCloud className="mx-auto text-maroon-400 mb-3" size={40} />
              <label className="block text-sm font-bold text-maroon-darker/80  mb-1">Gallery Images</label>
              <p className="text-xs text-maroon-darker/60 mb-4">Upload multiple images showcasing the ashram facilities</p>
              
              <input type="file" multiple accept="image/*" id="gallery" className="hidden" onChange={(e) => handleFileChange(e, 'gallery')} />
              <label htmlFor="gallery" className="cursor-pointer inline-flex items-center gap-2 px-6 py-2.5 bg-gold/30  text-maroon  border border-gold/40  rounded-xl text-sm font-bold hover:bg-gold/40  transition-colors">
                 {uploadingField === 'gallery' ? <Loader2 size={16} className="animate-spin" /> : 'Select Files'}
              </label>

              {formData.gallery.length > 0 && (
                <div className="mt-6 flex flex-wrap justify-center gap-4">
                  {formData.gallery.map((url, i) => (
                    <div key={i} className="relative group">
                      <img src={url} alt={`Gallery ${i}`} className="w-20 h-20 object-cover rounded-xl shadow-sm border border-gold/20 " />
                      <button 
                        type="button" 
                        onClick={() => handleRemoveGalleryImage(i)}
                        className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-all shadow-md cursor-pointer scale-90 hover:scale-100"
                      >
                        <X size={12} strokeWidth={3} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-xl font-bold text-maroon-darker  mb-6 border-b pb-2">Contact Info & Review</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-maroon-darker/80  mb-2">Manager / Contact Person</label>
                <input type="text" name="managerName" value={formData.managerName} onChange={handleChange} className="w-full px-4 py-3 bg-premium  border border-gold/30  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80  mb-2">Phone Number *</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-3 bg-premium  border border-gold/30  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="+91 9876543210" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80  mb-2">Email Address</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-3 bg-premium  border border-gold/30  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="ashram@example.com" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-maroon-darker/80  mb-2">Official Website</label>
                <input type="url" name="website" value={formData.website} onChange={handleChange} className="w-full px-4 py-3 bg-premium  border border-gold/30  rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none transition-all" placeholder="https://www.ashram.com" />
              </div>
            </div>
            
            <div className="mt-8 p-5 bg-premium  text-maroon-800  rounded-xl text-sm font-bold border border-gold/40 ">
              Please review all details before submitting. Geolocation is required.
            </div>
          </div>
        )}

        <div className="flex justify-between mt-10 pt-6 border-t border-gold/20 ">
          <button 
            type="button" 
            onClick={handlePrev}
            disabled={step === 1 || loading}
            className={`px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all ${step === 1 ? 'opacity-0 cursor-default' : 'bg-gold/10 text-maroon-darker/70 hover:bg-slate-200   cursor-pointer'}`}
          >
            <ChevronLeft size={18} /> Back
          </button>

          {step < 5 ? (
            <button 
              type="button" 
              onClick={handleNext}
              className="px-8 py-3 bg-gradient-to-r from-maroon to-maroon hover:from-maroon hover:to-maroon shadow-md shadow-maroon/20 text-white rounded-xl font-bold flex items-center gap-2 cursor-pointer transition-all active:scale-[0.98]"
            >
              Next <ChevronRight size={18} />
            </button>
          ) : (
            <button 
              type="button" 
              onClick={handleSubmit}
              disabled={loading || uploadingField !== ""}
              className={`px-8 py-3 rounded-xl font-bold text-white flex items-center gap-2 shadow-lg transition-all ${loading || uploadingField !== "" ? 'bg-maroon-400 shadow-none cursor-not-allowed' : 'bg-gradient-to-r from-maroon to-maroon hover:from-maroon hover:to-maroon shadow-maroon/30 cursor-pointer active:scale-[0.98]'}`}
            >
              {loading ? <><Loader2 size={18} className="animate-spin" /> Saving...</> : <><Save size={18} /> {isEditMode ? 'Update Ashram' : 'Submit Ashram'}</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
