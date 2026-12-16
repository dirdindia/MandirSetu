import React, { useMemo, useState } from 'react';
import api from '../../api/axiosInstance';
import Swal from 'sweetalert2';
import Select from 'react-select';
import { Country, State, City } from 'country-state-city';
import { 
  Landmark, MapPin, Phone, Image as ImageIcon, 
  ChevronRight, ChevronLeft, Save, Map, UploadCloud, Loader2, Search, X
} from 'lucide-react';
import OpenLocationCode from 'open-location-code';
import { MANDIR_CATEGORIES } from '../../constants/mandirCategories';

const MANUAL_CITY_VALUE = '__MANUAL__';

const ASIAN_COUNTRY_CODES = new Set([
  'AF', 'AM', 'AZ', 'BH', 'BD', 'BT', 'BN', 'KH', 'CN', 'CY',
  'GE', 'HK', 'IN', 'ID', 'IR', 'IQ', 'IL', 'JP', 'JO', 'KZ',
  'KW', 'KG', 'LA', 'LB', 'MO', 'MY', 'MV', 'MN', 'MM', 'NP',
  'KP', 'OM', 'PK', 'PS', 'PH', 'QA', 'SA', 'SG', 'KR', 'LK',
  'SY', 'TW', 'TJ', 'TH', 'TL', 'TR', 'TM', 'AE', 'UZ', 'VN', 'YE',
]);

const locationSelectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: '50px',
    borderRadius: '0.75rem',
    backgroundColor: '#fdfbf7',
    borderColor: state.isFocused ? '#791916' : 'rgba(212, 175, 55, 0.3)',
    boxShadow: state.isFocused ? '0 0 0 2px #791916' : 'none',
    '&:hover': {
      borderColor: state.isFocused ? '#791916' : 'rgba(212, 175, 55, 0.5)',
    },
    paddingLeft: '0.35rem',
    cursor: 'pointer',
  }),
  menu: (base) => ({
    ...base,
    borderRadius: '0.75rem',
    overflow: 'hidden',
    zIndex: 60,
    border: '1px solid rgba(212, 175, 55, 0.25)',
    boxShadow: '0 10px 25px -5px rgba(58, 13, 10, 0.12)',
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? '#791916'
      : state.isFocused
      ? 'rgba(212, 175, 55, 0.15)'
      : 'transparent',
    color: state.isSelected ? '#ffffff' : '#3a0d0a',
    fontWeight: state.data?.value === MANUAL_CITY_VALUE ? '700' : '500',
    cursor: 'pointer',
  }),
  singleValue: (base) => ({
    ...base,
    color: '#3a0d0a',
  }),
  placeholder: (base) => ({
    ...base,
    color: 'rgba(58, 13, 10, 0.45)',
  }),
};

const createInitialFormData = () => ({
  name: '',
  establishedYear: '',
  mainDeity: '',
  description: '',
  country: 'India',
  address: '',
  city: '',
  state: '',
  pincode: '',
  latitude: '',
  longitude: '',
  phone: '',
  email: '',
  website: '',
  profilePic: '',
  gallery: [],
  category: '',
  affiliationType: 'individual',
  dham: '',
  schedule: { openTime: '', closeTime: '' },
  howToReach: { bus: '', train: '', air: '' },
  bestTimeToVisit: [],
  placesToVisitNear: [],
  majorFestivals: [],
  aartiTimings: [],
  visitorInformation: [],
  darshanTimings: [],
  mandirSetuTip: '',
  religiousImportance: '',
  placementOnTop: false
});

export default function OnboardMandir() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploadingField, setUploadingField] = useState("");
  const [quickLocationInput, setQuickLocationInput] = useState("");
  const [fetchedLocationDetails, setFetchedLocationDetails] = useState(null);
  const [dhams, setDhams] = useState([]);
  const [isManualCity, setIsManualCity] = useState(false);
  const [citySearchInput, setCitySearchInput] = useState("");

  React.useEffect(() => {
    const fetchDhams = async () => {
      try {
        const res = await api.get('/dhams?limit=100');
        setDhams(res.data.data || []);
      } catch (err) {
        console.error("Failed to fetch dhams", err);
      }
    };
    fetchDhams();
  }, []);

  const [formData, setFormData] = useState(createInitialFormData);

  const asianCountries = useMemo(
    () =>
      Country.getAllCountries()
        .filter((c) => ASIAN_COUNTRY_CODES.has(c.isoCode))
        .sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  const countryOptions = useMemo(
    () =>
      asianCountries.map((c) => ({
        value: c.name,
        label: `${c.flag ? `${c.flag} ` : ''}${c.name}`,
        isoCode: c.isoCode,
      })),
    [asianCountries]
  );

  const matchedCountry = useMemo(
    () =>
      asianCountries.find(
        (c) => c.name.toLowerCase() === (formData.country || '').trim().toLowerCase()
      ) || null,
    [asianCountries, formData.country]
  );

  const countryStates = useMemo(() => {
    if (!matchedCountry) return [];
    return [...State.getStatesOfCountry(matchedCountry.isoCode)].sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [matchedCountry]);

  const stateOptions = useMemo(
    () =>
      countryStates.map((s) => ({
        value: s.name,
        label: s.name,
        isoCode: s.isoCode,
      })),
    [countryStates]
  );

  const matchedState = useMemo(
    () =>
      countryStates.find(
        (s) => s.name.toLowerCase() === formData.state.trim().toLowerCase()
      ) || null,
    [countryStates, formData.state]
  );

  const stateCities = useMemo(() => {
    if (!matchedCountry || !matchedState) return [];
    const raw = City.getCitiesOfState(matchedCountry.isoCode, matchedState.isoCode);
    return Array.from(new Set(raw.map((c) => c.name))).sort((a, b) => a.localeCompare(b));
  }, [matchedCountry, matchedState]);

  const allCountryCityOptions = useMemo(() => {
    if (!matchedCountry) return [];
    const stateByCode = Object.fromEntries(countryStates.map((s) => [s.isoCode, s.name]));
    const seen = new Set();
    const list = [];
    for (const c of City.getCitiesOfCountry(matchedCountry.isoCode)) {
      const key = `${c.name.toLowerCase()}__${c.stateCode}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const stateName = stateByCode[c.stateCode] || '';
      list.push({
        value: c.name,
        label: stateName ? `${c.name} (${stateName})` : c.name,
        cityName: c.name,
        stateName,
      });
    }
    return list.sort((a, b) => a.cityName.localeCompare(b.cityName));
  }, [matchedCountry, countryStates]);

  const cityOptions = useMemo(() => {
    const manualOption = {
      value: MANUAL_CITY_VALUE,
      label: '✏️ Enter City / District Manually (Not in list)',
    };

    if (matchedState) {
      return [
        manualOption,
        ...stateCities.map((cityName) => ({
          value: cityName,
          label: cityName,
          cityName,
          stateName: matchedState.name,
        })),
      ];
    }

    const query = citySearchInput.trim().toLowerCase();
    if (query.length >= 2) {
      const matches = allCountryCityOptions
        .filter((opt) => opt.cityName.toLowerCase().includes(query))
        .slice(0, 80);
      return [manualOption, ...matches];
    }

    return [manualOption];
  }, [matchedState, stateCities, citySearchInput, allCountryCityOptions]);

  const selectedCountryOption = useMemo(() => {
    if (!formData.country?.trim()) return null;
    return (
      countryOptions.find(
        (o) => o.value.toLowerCase() === formData.country.trim().toLowerCase()
      ) || { value: formData.country, label: formData.country }
    );
  }, [formData.country, countryOptions]);

  const selectedStateOption = useMemo(() => {
    if (!formData.state.trim()) return null;
    return (
      stateOptions.find((o) => o.value.toLowerCase() === formData.state.trim().toLowerCase()) || {
        value: formData.state,
        label: formData.state,
      }
    );
  }, [formData.state, stateOptions]);

  const selectedCityOption = useMemo(() => {
    if (isManualCity || !formData.city.trim()) return null;
    return { value: formData.city, label: formData.city };
  }, [formData.city, isManualCity]);

  const handleCountrySelect = (option) => {
    const nextCountry = option ? option.value : '';
    setIsManualCity(false);
    setCitySearchInput('');
    setFormData((prev) => ({
      ...prev,
      country: nextCountry,
      state: '',
      city: '',
    }));
  };

  const handleStateSelect = (option) => {
    const nextState = option ? option.value : '';
    setFormData((prev) => {
      if (!nextState) {
        return { ...prev, state: '', city: isManualCity ? prev.city : '' };
      }
      const nextMatchedState = countryStates.find(
        (s) => s.name.toLowerCase() === nextState.toLowerCase()
      );
      const validCities =
        matchedCountry && nextMatchedState
          ? new Set(
              City.getCitiesOfState(matchedCountry.isoCode, nextMatchedState.isoCode).map((c) =>
                c.name.toLowerCase()
              )
            )
          : new Set();
      const keepCity = isManualCity || (prev.city && validCities.has(prev.city.trim().toLowerCase()));
      return {
        ...prev,
        state: nextState,
        city: keepCity ? prev.city : '',
      };
    });
  };

  const handleCitySelect = (option) => {
    if (!option) {
      setFormData((prev) => ({ ...prev, city: '' }));
      return;
    }
    if (option.value === MANUAL_CITY_VALUE) {
      const typed = citySearchInput.trim();
      setIsManualCity(true);
      setCitySearchInput('');
      if (typed) {
        setFormData((prev) => ({ ...prev, city: typed }));
      }
      return;
    }
    setIsManualCity(false);
    setCitySearchInput('');
    setFormData((prev) => ({
      ...prev,
      city: option.cityName || option.value,
      state: prev.state || option.stateName || '',
    }));
  };

  const handleArrayChange = (field, index, value) => {
    const newArray = [...formData[field]];
    newArray[index] = value;
    setFormData({ ...formData, [field]: newArray });
  };

  const handleAddArrayItem = (field) => {
    setFormData({ ...formData, [field]: [...formData[field], ''] });
  };

  const handleRemoveArrayItem = (field, index) => {
    const newArray = formData[field].filter((_, i) => i !== index);
    setFormData({ ...formData, [field]: newArray });
  };

  const handleTimingArrayChange = (field, index, key, value) => {
    const newArray = [...formData[field]];
    newArray[index][key] = value;
    setFormData({ ...formData, [field]: newArray });
  };

  const handleAddTimingArrayItem = (field) => {
    const newItem = field === 'darshanTimings' 
      ? { name: '', fromTime: '', toTime: '' } 
      : { name: '', time: '' };
    setFormData({ ...formData, [field]: [...formData[field], newItem] });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const nextValue = type === 'checkbox' ? checked : value;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: { ...formData[parent], [child]: nextValue }
      });
    } else {
      setFormData({ ...formData, [name]: nextValue });
    }
  };

  const handleNext = () => setStep(prev => prev + 1);
  const handlePrev = () => setStep(prev => prev - 1);

  // Get Geolocation
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: 'Geolocation is not supported by your browser',
        customClass: { popup: 'ms-swal-popup', confirmButton: 'ms-swal-confirm' }
      });
      return;
    }
    
    // Show loading alert
    Swal.fire({
      title: 'Detecting Location...',
      html: 'Please wait while we fetch your coordinates.',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData({
          ...formData,
          latitude: position.coords.latitude.toString(),
          longitude: position.coords.longitude.toString()
        });
        Swal.fire({
          icon: 'success',
          title: 'Location Fetched!',
          text: 'Latitude and Longitude have been filled automatically.',
          timer: 2000,
          showConfirmButton: false
        });
      },
      (error) => {
        Swal.fire({
          icon: 'error',
          title: 'Location Error',
          text: 'Unable to retrieve your location. Please enter manually.',
          customClass: { popup: 'ms-swal-popup', confirmButton: 'ms-swal-confirm' }
        });
      }
    );
  };

  // Quick Location Fill via Lat/Lng or Plus Code
  const handleQuickLocationFill = async () => {
    if (!quickLocationInput.trim()) return;

    Swal.fire({
      title: 'Resolving Location...',
      html: 'Fetching details from map...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    try {
      let lat, lng;

      // Check if input is lat,lng format
      const latLngMatch = quickLocationInput.match(/^(-?\d+(\.\d+)?),\s*(-?\d+(\.\d+)?)$/);
      if (latLngMatch) {
        lat = parseFloat(latLngMatch[1]);
        lng = parseFloat(latLngMatch[3]);
      } else {
        // Assume it's a Plus Code
        try {
          const decoded = OpenLocationCode.decode(quickLocationInput.trim());
          lat = decoded.latitudeCenter;
          lng = decoded.longitudeCenter;
        } catch (e) {
          throw new Error("Invalid Plus Code or Coordinates format. Please use 'lat, lng' or a valid Plus Code.");
        }
      }

      // Reverse Geocoding using Nominatim
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await res.json();

      if (data.error) throw new Error("Could not find address for these coordinates.");

      const addressDetails = data.address || {};
      const fullAddress = data.display_name || '';
      const rawCity = addressDetails.city || addressDetails.town || addressDetails.village || addressDetails.county || '';
      const rawState = addressDetails.state || '';
      const rawCountry = addressDetails.country || '';
      const rawCountryCode = (addressDetails.country_code || '').toUpperCase();
      const pincode = addressDetails.postcode || '';

      const matchedCountryEntry =
        asianCountries.find((c) => c.isoCode === rawCountryCode) ||
        asianCountries.find((c) => c.name.toLowerCase() === rawCountry.trim().toLowerCase()) ||
        null;
      const country = matchedCountryEntry ? matchedCountryEntry.name : (rawCountry || 'India');

      const resolvedCountryStates = matchedCountryEntry
        ? State.getStatesOfCountry(matchedCountryEntry.isoCode)
        : [];
      const normalizedStateQuery = rawState.replace(/^nct of\s+/i, '').trim().toLowerCase();
      const matchedStateEntry = resolvedCountryStates.find(
        (s) => s.name.toLowerCase() === normalizedStateQuery || s.name.toLowerCase() === rawState.trim().toLowerCase()
      );
      const state = matchedStateEntry ? matchedStateEntry.name : rawState;

      let city = rawCity;
      let shouldUseManualCity = false;
      if (rawCity) {
        if (matchedCountryEntry && matchedStateEntry) {
          const matchedCityEntry = City.getCitiesOfState(
            matchedCountryEntry.isoCode,
            matchedStateEntry.isoCode
          ).find((c) => c.name.toLowerCase() === rawCity.trim().toLowerCase());
          if (matchedCityEntry) {
            city = matchedCityEntry.name;
          } else {
            shouldUseManualCity = true;
          }
        } else {
          shouldUseManualCity = true;
        }
      }

      setIsManualCity(shouldUseManualCity);
      setCitySearchInput('');
      setFormData(prev => ({
        ...prev,
        latitude: lat.toString(),
        longitude: lng.toString(),
        country: country,
        address: fullAddress,
        city: city,
        state: state,
        pincode: pincode
      }));

      setFetchedLocationDetails({
        lat, lng, fullAddress, country, city, state, pincode
      });

      Swal.fire({
        icon: 'success',
        title: 'Location Resolved!',
        text: 'Address and coordinates auto-filled successfully.',
        timer: 2000,
        showConfirmButton: false
      });
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Resolution Failed',
        text: error.message || 'Something went wrong fetching the location.',
        customClass: { popup: 'ms-swal-popup', confirmButton: 'ms-swal-confirm' }
      });
    }
  };

  // Upload handler based on user requirement
  const handleFileChange = async (e, fieldName) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setUploadingField(fieldName);

    const data = new FormData();
    files.forEach((file) => data.append("files", file));

    try {
      const res = await api.post("/upload/upload-files", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setFormData((prev) => ({
        ...prev,
        [fieldName]: fieldName === 'gallery' 
          ? [...prev.gallery, ...res.data.urls] 
          : res.data.urls[0],
      }));
      
      Swal.fire({
        icon: 'success',
        title: 'Uploaded!',
        text: `${fieldName === 'gallery' ? 'Gallery images' : 'Profile picture'} uploaded successfully.`,
        timer: 1500,
        showConfirmButton: false
      });
    } catch (error) {
      console.error("Upload failed:", error);
      Swal.fire({
        icon: 'error',
        title: 'Upload Failed',
        text: 'Could not upload the images. Please check your Cloudinary config.',
        customClass: { popup: 'ms-swal-popup', confirmButton: 'ms-swal-confirm' }
      });
    } finally {
      setUploadingField("");
    }
  };

  const handleRemoveGalleryImage = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleRemoveProfilePic = () => {
    setFormData((prev) => ({ ...prev, profilePic: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    Swal.fire({
      title: 'Onboarding Mandir...',
      html: 'Please wait while we save the details.',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      await api.post('/mandirs', formData);
      Swal.fire({
        icon: 'success',
        title: 'Mandir Onboarded!',
        text: 'The Mandir has been successfully added to the platform.',
        customClass: { popup: 'ms-swal-popup', confirmButton: 'ms-swal-confirm' }
      });
      
      // Reset form
      setFormData(createInitialFormData());
      setIsManualCity(false);
      setCitySearchInput('');
      setFetchedLocationDetails(null);
      setQuickLocationInput('');
      setStep(1);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Submission Failed',
        text: err.response?.data?.message || 'Failed to onboard mandir. Please try again.',
        customClass: { popup: 'ms-swal-popup', confirmButton: 'ms-swal-confirm' }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-maroon">Onboard New Mandir</h2>
        <p className="text-maroon-darker/60 mt-2">Fill out the details step-by-step to register a new temple.</p>
      </div>

      {/* Progress Tracker */}
      <div className="flex items-center justify-between mb-8 relative">
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-slate-200 -z-10 rounded-full"></div>
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 h-1 bg-maroon -z-10 rounded-full transition-all duration-300" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
        
        {[
          { num: 1, icon: <Landmark size={18} />, label: 'Basic Info' },
          { num: 2, icon: <MapPin size={18} />, label: 'Location & Geo' },
          { num: 3, icon: <ImageIcon size={18} />, label: 'Media' },
          { num: 4, icon: <Phone size={18} />, label: 'Contact' }
        ].map((s) => (
          <div 
            key={s.num} 
            onClick={() => setStep(s.num)}
            className="flex flex-col items-center gap-2 cursor-pointer group hover:scale-105 transition-transform"
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold border-4 transition-colors ${step >= s.num ? 'bg-maroon border-gold/20 text-white' : 'bg-slate-100 border-white text-slate-400 group-hover:border-gold/30'}`}>
              {s.icon}
            </div>
            <span className={`text-xs font-bold transition-colors ${step >= s.num ? 'text-maroon' : 'text-slate-400 group-hover:text-gold'}`}>{s.label}</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gold/20 overflow-hidden p-8">
        {/* STEP 1: BASIC INFO */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-xl font-bold text-maroon mb-6 border-b pb-2">Basic Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Mandir Name *</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" placeholder="e.g. Kashi Vishwanath Temple" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Main Deity (Bhagwan) *</label>
                <input type="text" name="mainDeity" value={formData.mainDeity} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" placeholder="e.g. Lord Shiva" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Mandir Affiliation *</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="affiliationType" value="individual" checked={formData.affiliationType === 'individual'} onChange={handleChange} className="text-maroon focus:ring-maroon" />
                    <span className="text-maroon-darker/80">Individual Mandir</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="affiliationType" value="dham" checked={formData.affiliationType === 'dham'} onChange={handleChange} className="text-maroon focus:ring-maroon" />
                    <span className="text-maroon-darker/80">Under a Dham</span>
                  </label>
                </div>
              </div>

              {formData.affiliationType === 'individual' && (
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Category *</label>
                  <select name="category" value={formData.category} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none">
                    <option value="">Select Category</option>
                    {MANDIR_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {formData.affiliationType === 'dham' && (
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Select Dham *</label>
                  <select name="dham" value={formData.dham} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none">
                    <option value="">Select Dham</option>
                    {dhams.map(d => (
                      <option key={d._id} value={d._id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Established Year</label>
                <input type="text" name="establishedYear" value={formData.establishedYear} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" placeholder="e.g. 1780" />
              </div>
              <div className="md:col-span-2">
                <label className="flex items-start gap-3 p-4 bg-premium border border-gold/30 rounded-xl cursor-pointer hover:border-maroon/40 transition-colors">
                  <input
                    type="checkbox"
                    name="placementOnTop"
                    checked={Boolean(formData.placementOnTop)}
                    onChange={handleChange}
                    className="mt-0.5 w-4 h-4 accent-maroon rounded cursor-pointer"
                  />
                  <div>
                    <span className="block text-sm font-bold text-maroon-darker">Placement on Top</span>
                    <span className="block text-xs text-maroon-darker/70 mt-0.5">Pin this mandir to appear at #1 at the top of mandir listings.</span>
                  </div>
                </label>
              </div>
              <div className="md:col-span-2 grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Opening Time</label>
                  <input type="time" name="schedule.openTime" value={formData.schedule.openTime} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Closing Time</label>
                  <input type="time" name="schedule.closeTime" value={formData.schedule.closeTime} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Description</label>
                <textarea name="description" rows="4" value={formData.description} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none resize-none" placeholder="Brief history or description of the temple..."></textarea>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Religious Importance (Optional)</label>
                <textarea name="religiousImportance" rows="3" value={formData.religiousImportance} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none resize-none" placeholder="Why is this temple religiously significant?"></textarea>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Mandir Setu Tip (Optional)</label>
                <input type="text" name="mandirSetuTip" value={formData.mandirSetuTip} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" placeholder="e.g. Visit early morning to avoid crowds." />
              </div>
              
              {/* String Arrays */}
              {['bestTimeToVisit', 'placesToVisitNear', 'majorFestivals', 'visitorInformation'].map((field) => (
                <div key={field} className="md:col-span-2 bg-premium p-4 rounded-xl border border-gold/20">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-bold text-maroon-darker/80 capitalize">
                      {field.replace(/([A-Z])/g, ' $1').trim()} (Optional)
                    </label>
                    <button type="button" onClick={() => handleAddArrayItem(field)} className="text-xs bg-gold/20 text-maroon px-3 py-1 rounded-full font-bold hover:bg-gold/30">
                      + Add Item
                    </button>
                  </div>
                  {formData[field].map((val, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <input 
                        type="text" 
                        value={val} 
                        onChange={(e) => handleArrayChange(field, idx, e.target.value)} 
                        className="flex-1 px-3 py-2 bg-white border border-gold/30 rounded-lg focus:ring-2 focus:ring-maroon focus:outline-none" 
                        placeholder={`Enter ${field}`} 
                      />
                      <button type="button" onClick={() => handleRemoveArrayItem(field, idx)} className="bg-red-50 text-red-500 px-3 rounded-lg hover:bg-red-100">
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                  {formData[field].length === 0 && (
                    <p className="text-xs text-maroon-darker/60 italic">No items added yet.</p>
                  )}
                </div>
              ))}

              {/* Timing Arrays (Objects) */}
              {['aartiTimings', 'darshanTimings'].map((field) => (
                <div key={field} className="md:col-span-2 bg-premium p-4 rounded-xl border border-gold/20">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-bold text-maroon-darker/80 capitalize">
                      {field.replace(/([A-Z])/g, ' $1').trim()} (Optional)
                    </label>
                    <button type="button" onClick={() => handleAddTimingArrayItem(field)} className="text-xs bg-gold/20 text-maroon px-3 py-1 rounded-full font-bold hover:bg-gold/30">
                      + Add Item
                    </button>
                  </div>
                  {formData[field].map((val, idx) => (
                    <div key={idx} className="flex gap-2 mb-2 items-center flex-wrap">
                      <input 
                        type="text" 
                        value={val.name} 
                        onChange={(e) => handleTimingArrayChange(field, idx, 'name', e.target.value)} 
                        className="flex-1 min-w-[150px] px-3 py-2 bg-white border border-gold/30 rounded-lg focus:ring-2 focus:ring-maroon focus:outline-none" 
                        placeholder={field === 'aartiTimings' ? "Name (e.g. Mangala Aarti)" : "Name (e.g. Morning Darshan)"} 
                      />
                      
                      {field === 'aartiTimings' ? (
                        <>
                          <input 
                            type="time" 
                            value={val.time?.split(' ')[0] || ''} 
                            onChange={(e) => {
                              const timeVal = e.target.value;
                              const period = val.time?.split(' ')[1] || 'AM';
                              handleTimingArrayChange(field, idx, 'time', `${timeVal} ${period}`);
                            }} 
                            className="w-32 px-3 py-2 bg-white border border-gold/30 rounded-lg focus:ring-2 focus:ring-maroon focus:outline-none" 
                          />
                          <select
                            value={val.time?.split(' ')[1] || 'AM'}
                            onChange={(e) => {
                              const timeVal = val.time?.split(' ')[0] || '12:00';
                              handleTimingArrayChange(field, idx, 'time', `${timeVal} ${e.target.value}`);
                            }}
                            className="w-24 px-3 py-2 bg-white border border-gold/30 rounded-lg focus:ring-2 focus:ring-maroon focus:outline-none"
                          >
                            <option value="AM">AM</option>
                            <option value="PM">PM</option>
                          </select>
                        </>
                      ) : (
                        <>
                          <span className="text-sm font-bold text-maroon-darker/60 mx-2">From:</span>
                          <input 
                            type="time" 
                            value={val.fromTime?.split(' ')[0] || ''} 
                            onChange={(e) => {
                              const timeVal = e.target.value;
                              const period = val.fromTime?.split(' ')[1] || 'AM';
                              handleTimingArrayChange(field, idx, 'fromTime', `${timeVal} ${period}`);
                            }} 
                            className="w-32 px-3 py-2 bg-white border border-gold/30 rounded-lg focus:ring-2 focus:ring-maroon focus:outline-none" 
                          />
                          <select
                            value={val.fromTime?.split(' ')[1] || 'AM'}
                            onChange={(e) => {
                              const timeVal = val.fromTime?.split(' ')[0] || '12:00';
                              handleTimingArrayChange(field, idx, 'fromTime', `${timeVal} ${e.target.value}`);
                            }}
                            className="w-24 px-3 py-2 bg-white border border-gold/30 rounded-lg focus:ring-2 focus:ring-maroon focus:outline-none"
                          >
                            <option value="AM">AM</option>
                            <option value="PM">PM</option>
                          </select>
                          
                          <span className="text-sm font-bold text-maroon-darker/60 mx-2">To:</span>
                          <input 
                            type="time" 
                            value={val.toTime?.split(' ')[0] || ''} 
                            onChange={(e) => {
                              const timeVal = e.target.value;
                              const period = val.toTime?.split(' ')[1] || 'PM';
                              handleTimingArrayChange(field, idx, 'toTime', `${timeVal} ${period}`);
                            }} 
                            className="w-32 px-3 py-2 bg-white border border-gold/30 rounded-lg focus:ring-2 focus:ring-maroon focus:outline-none" 
                          />
                          <select
                            value={val.toTime?.split(' ')[1] || 'PM'}
                            onChange={(e) => {
                              const timeVal = val.toTime?.split(' ')[0] || '12:00';
                              handleTimingArrayChange(field, idx, 'toTime', `${timeVal} ${e.target.value}`);
                            }}
                            className="w-24 px-3 py-2 bg-white border border-gold/30 rounded-lg focus:ring-2 focus:ring-maroon focus:outline-none"
                          >
                            <option value="AM">AM</option>
                            <option value="PM">PM</option>
                          </select>
                        </>
                      )}

                      <button type="button" onClick={() => handleRemoveArrayItem(field, idx)} className="bg-red-50 text-red-500 px-3 py-2 rounded-lg hover:bg-red-100 ml-auto">
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                  {formData[field].length === 0 && (
                    <p className="text-xs text-maroon-darker/60 italic">No timings added yet.</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: LOCATION & GEO */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-xl font-bold text-maroon mb-6 border-b pb-2">Location & Geolocation</h3>
            
            {/* Quick Location Fill Feature */}
            <div className="bg-gold/5 p-5 rounded-2xl border border-gold/20 mb-6">
              <label className="block text-sm font-bold text-maroon mb-2">
                Quick Fill (Enter Lat, Lng OR Plus Code)
              </label>
              <div className="flex gap-3">
                <input 
                  type="text" 
                  value={quickLocationInput} 
                  onChange={(e) => setQuickLocationInput(e.target.value)} 
                  className="flex-1 px-4 py-3 bg-white border border-gold/20 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" 
                  placeholder="e.g. 25.3109, 83.0107 OR 8JMP6M8X+28" 
                />
                <button 
                  onClick={handleQuickLocationFill} 
                  type="button" 
                  className="px-6 py-3 bg-gradient-to-r from-maroon to-maroon-dark hover:from-maroon-dark hover:to-maroon-darker text-white font-bold rounded-xl shadow-md shadow-maroon/20 cursor-pointer transition-all active:scale-[0.98] flex items-center gap-2"
                >
                  <Search size={18} /> Find
                </button>
              </div>

              {fetchedLocationDetails && (
                <div className="mt-4 p-4 bg-white rounded-xl border border-gold/20 shadow-sm">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Fetched Details</h4>
                  <p className="text-sm text-maroon-darker/80 mb-1"><strong>Address:</strong> {fetchedLocationDetails.fullAddress}</p>
                  <div className="flex flex-wrap gap-4 text-sm text-maroon-darker/70">
                    {fetchedLocationDetails.country && <p><strong>Country:</strong> {fetchedLocationDetails.country}</p>}
                    <p><strong>City / District:</strong> {fetchedLocationDetails.city}</p>
                    <p><strong>State:</strong> {fetchedLocationDetails.state}</p>
                    <p><strong>PIN:</strong> {fetchedLocationDetails.pincode}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Full Address *</label>
                <input type="text" name="address" value={formData.address} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" placeholder="Street address, locality..." />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Country (Asia) *</label>
                <Select
                  options={countryOptions}
                  value={selectedCountryOption}
                  onChange={handleCountrySelect}
                  isClearable
                  isSearchable
                  placeholder="Select Asian Country..."
                  className="text-sm"
                  classNamePrefix="select"
                  styles={locationSelectStyles}
                  menuPosition="fixed"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">State *</label>
                {matchedCountry && stateOptions.length === 0 ? (
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"
                    placeholder="Enter state / province..."
                  />
                ) : (
                  <Select
                    options={stateOptions}
                    value={selectedStateOption}
                    onChange={handleStateSelect}
                    isClearable
                    isSearchable
                    isDisabled={!matchedCountry}
                    placeholder={matchedCountry ? 'Select State...' : 'Select Country first...'}
                    className="text-sm"
                    classNamePrefix="select"
                    styles={locationSelectStyles}
                    menuPosition="fixed"
                  />
                )}
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-bold text-maroon-darker/80">City / District *</label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsManualCity((prev) => !prev);
                      setCitySearchInput('');
                    }}
                    className="text-xs font-bold text-maroon hover:underline cursor-pointer"
                  >
                    {isManualCity ? 'Select from list' : 'Enter manually'}
                  </button>
                </div>
                {isManualCity ? (
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"
                    placeholder="Enter city / district / town..."
                  />
                ) : (
                  <Select
                    options={cityOptions}
                    value={selectedCityOption}
                    onChange={handleCitySelect}
                    inputValue={citySearchInput}
                    onInputChange={(val, actionMeta) => {
                      if (actionMeta.action === 'input-change') {
                        setCitySearchInput(val);
                      }
                    }}
                    filterOption={(option, rawInput) => {
                      if (option.value === MANUAL_CITY_VALUE) return true;
                      const q = rawInput.trim().toLowerCase();
                      if (!q) return true;
                      return option.label.toLowerCase().includes(q);
                    }}
                    isClearable
                    isSearchable
                    isDisabled={!matchedCountry}
                    placeholder={
                      !matchedCountry
                        ? 'Select Country first...'
                        : matchedState
                        ? 'Select City / District...'
                        : 'Select state first or type city...'
                    }
                    className="text-sm"
                    classNamePrefix="select"
                    styles={locationSelectStyles}
                    menuPosition="fixed"
                  />
                )}
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Pincode *</label>
                <input type="text" name="pincode" value={formData.pincode} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" placeholder="e.g. 221001" />
              </div>
              
              <div className="md:col-span-3 mt-4 p-5 bg-orange-50 border border-gold/20 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-bold text-maroon flex items-center gap-2"><Map size={18}/> Geolocation (Required)</h4>
                    <p className="text-xs text-maroon mt-1">Fetch coordinates to show Mandir on the map.</p>
                  </div>
                  <button onClick={handleGetLocation} type="button" className="px-4 py-2 bg-gradient-to-r from-maroon to-maroon-dark hover:from-maroon-dark hover:to-maroon-darker shadow-md shadow-maroon/20 text-white text-sm font-bold rounded-lg cursor-pointer transition-all active:scale-[0.98]">
                    Detect My Location
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-maroon/70 mb-1">Latitude</label>
                    <input type="text" name="latitude" value={formData.latitude} onChange={handleChange} className="w-full px-3 py-2 bg-white border border-gold/30 rounded-lg focus:outline-none" placeholder="25.3109" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-maroon/70 mb-1">Longitude</label>
                    <input type="text" name="longitude" value={formData.longitude} onChange={handleChange} className="w-full px-3 py-2 bg-white border border-gold/30 rounded-lg focus:outline-none" placeholder="83.0107" />
                  </div>
                </div>
              </div>

              <div className="md:col-span-3 mt-6 border-t border-gold/20 pt-6">
                <h4 className="text-lg font-bold text-maroon mb-4">How to Reach</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-maroon-darker/80 mb-2">By Bus</label>
                    <textarea name="howToReach.bus" rows="2" value={formData.howToReach.bus} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none resize-none" placeholder="Nearest bus stand and routes..."></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-maroon-darker/80 mb-2">By Train</label>
                    <textarea name="howToReach.train" rows="2" value={formData.howToReach.train} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none resize-none" placeholder="Nearest railway station..."></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-maroon-darker/80 mb-2">By Air</label>
                    <textarea name="howToReach.air" rows="2" value={formData.howToReach.air} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none resize-none" placeholder="Nearest airport..."></textarea>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: MEDIA UPLOADS */}
        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-xl font-bold text-maroon mb-6 border-b pb-2">Media Uploads</h3>
            
            {/* Profile Pic Upload */}
            <div className="border-2 border-dashed border-gold/30 rounded-2xl p-6 text-center hover:bg-premium transition-colors">
              <UploadCloud className="mx-auto text-gold mb-3" size={32} />
              <label className="block text-sm font-bold text-maroon-darker mb-1">Main Profile Picture</label>
              <p className="text-xs text-maroon-darker/60 mb-4">Upload the main image for the Mandir (JPEG, PNG)</p>
              
              <input type="file" accept="image/*" id="profilePic" className="hidden" onChange={(e) => handleFileChange(e, 'profilePic')} />
              <label htmlFor="profilePic" className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-gold/20 text-maroon border border-gold/30 rounded-lg text-sm font-bold hover:bg-gold/30 transition-colors">
                {uploadingField === 'profilePic' ? <Loader2 size={16} className="animate-spin" /> : 'Select File'}
              </label>

              {formData.profilePic && (
                <div className="mt-4 flex justify-center">
                  <div className="relative group inline-block">
                    <img src={formData.profilePic} alt="Profile" className="w-24 h-24 object-cover rounded-xl shadow-sm border border-gold/20" />
                    <button 
                      type="button" 
                      onClick={handleRemoveProfilePic}
                      className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-all shadow-md cursor-pointer scale-90 hover:scale-100"
                    >
                      <X size={14} strokeWidth={3} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Gallery Upload */}
            <div className="border-2 border-dashed border-gold/30 rounded-2xl p-6 text-center hover:bg-premium transition-colors">
              <UploadCloud className="mx-auto text-gold mb-3" size={32} />
              <label className="block text-sm font-bold text-maroon-darker mb-1">Gallery Images</label>
              <p className="text-xs text-maroon-darker/60 mb-4">Upload multiple images showcasing the temple</p>
              
              <input type="file" multiple accept="image/*" id="gallery" className="hidden" onChange={(e) => handleFileChange(e, 'gallery')} />
              <label htmlFor="gallery" className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-gold/20 text-maroon border border-gold/30 rounded-lg text-sm font-bold hover:bg-gold/30 transition-colors">
                 {uploadingField === 'gallery' ? <Loader2 size={16} className="animate-spin" /> : 'Select Files'}
              </label>

              {formData.gallery.length > 0 && (
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  {formData.gallery.map((url, i) => (
                    <div key={i} className="relative group">
                      <img src={url} alt={`Gallery ${i}`} className="w-16 h-16 object-cover rounded-lg shadow-sm border border-gold/20" />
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

        {/* STEP 4: CONTACT & REVIEW */}
        {step === 4 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-xl font-bold text-maroon mb-6 border-b pb-2">Contact Info & Review</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Phone Number *</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" placeholder="+91 9876543210" />
              </div>
              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Email Address</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" placeholder="contact@temple.com" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Official Website</label>
                <input type="url" name="website" value={formData.website} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" placeholder="https://www.temple.org" />
              </div>
            </div>
            
            <div className="mt-8 p-4 bg-orange-50 text-orange-800 rounded-xl text-sm font-medium border border-gold/30">
              Please ensure all details, especially the Geolocation and Profile Picture, are correct before submitting.
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex justify-between mt-10 pt-6 border-t border-gold/10">
          <button 
            type="button" 
            onClick={handlePrev}
            disabled={step === 1 || loading}
            className={`px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all ${step === 1 ? 'opacity-0 cursor-default' : 'bg-slate-100 text-maroon-darker/70 hover:bg-slate-200 cursor-pointer'}`}
          >
            <ChevronLeft size={18} /> Back
          </button>

          {step < 4 ? (
            <button 
              type="button" 
              onClick={handleNext}
              className="px-6 py-2.5 bg-gradient-to-r from-maroon to-maroon-dark hover:from-maroon-dark hover:to-maroon-darker shadow-md shadow-maroon/20 text-white rounded-xl font-bold flex items-center gap-2 cursor-pointer transition-all active:scale-[0.98]"
            >
              Next <ChevronRight size={18} />
            </button>
          ) : (
            <button 
              type="button" 
              onClick={handleSubmit}
              disabled={loading || uploadingField !== ""}
              className={`px-8 py-2.5 rounded-xl font-bold text-white flex items-center gap-2 shadow-lg shadow-maroon/30 transition-all ${loading || uploadingField !== "" ? 'bg-maroon/80 cursor-not-allowed' : 'bg-gradient-to-r from-maroon to-maroon-dark hover:from-maroon-dark hover:to-maroon-darker cursor-pointer active:scale-[0.98]'}`}
            >
              {loading ? <><Loader2 size={18} className="animate-spin" /> Saving...</> : <><Save size={18} /> Submit Mandir</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
