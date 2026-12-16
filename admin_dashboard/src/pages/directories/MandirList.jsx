import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Eye, Edit, Trash2, Search, X, RotateCcw } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import Swal from 'sweetalert2';
import { MANDIR_CATEGORIES } from '../../constants/mandirCategories';

export default function MandirList() {
  const [mandirs, setMandirs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [locations, setLocations] = useState({ countries: [], states: [], allCities: [] });

  const navigate = useNavigate();

  const fetchLocations = useCallback(async () => {
    try {
      const res = await axiosInstance.get('/mandirs/locations');
      setLocations({
        countries: Array.isArray(res.data?.countries) ? res.data.countries : [],
        states: Array.isArray(res.data?.states) ? res.data.states : [],
        allCities: Array.isArray(res.data?.allCities) ? res.data.allCities : [],
      });
    } catch (error) {
      console.error('Failed to fetch mandir locations:', error);
    }
  }, []);

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchMandirs = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (selectedCategory) params.set('category', selectedCategory);
      if (selectedCountry) params.set('country', selectedCountry);
      if (selectedState) params.set('state', selectedState);
      if (selectedCity) params.set('city', selectedCity);
      if (searchQuery) params.set('search', searchQuery);

      const response = await axiosInstance.get(`/mandirs?${params.toString()}`);
      if (response.data && response.data.data) {
        setMandirs(response.data.data);
        setTotalPages(response.data.totalPages || 1);
        setTotalItems(response.data.totalItems ?? response.data.data.length);
      } else {
        const list = Array.isArray(response.data) ? response.data : [];
        setMandirs(list);
        setTotalPages(1);
        setTotalItems(list.length);
      }
    } catch (error) {
      console.error('Failed to fetch mandirs:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load Mandir list',
      });
    } finally {
      setLoading(false);
    }
  }, [page, selectedCategory, selectedCountry, selectedState, selectedCity, searchQuery]);

  useEffect(() => {
    fetchMandirs();
  }, [fetchMandirs]);

  const countryOptions = useMemo(
    () => locations.countries.map((c) => c.country),
    [locations.countries]
  );

  const matchedCountry = useMemo(
    () =>
      selectedCountry
        ? locations.countries.find(
            (c) => c.country.toLowerCase() === selectedCountry.toLowerCase()
          ) || null
        : null,
    [locations.countries, selectedCountry]
  );

  const stateOptions = useMemo(() => {
    const sourceStates = matchedCountry ? matchedCountry.states : locations.states;
    return sourceStates.map((s) => s.state);
  }, [matchedCountry, locations.states]);

  const cityOptions = useMemo(() => {
    const sourceStates = matchedCountry ? matchedCountry.states : locations.states;
    if (selectedState) {
      const matchedState = sourceStates.find(
        (s) => s.state.toLowerCase() === selectedState.toLowerCase()
      );
      return matchedState ? matchedState.cities : [];
    }
    return matchedCountry ? matchedCountry.allCities : locations.allCities;
  }, [matchedCountry, locations.states, locations.allCities, selectedState]);

  const hasActiveFilters = Boolean(
    searchInput.trim() || selectedCategory || selectedCountry || selectedState || selectedCity
  );

  const categoryLabelMap = useMemo(
    () => ({
      ...Object.fromEntries(MANDIR_CATEGORIES.map((c) => [c.value.toLowerCase(), c.label])),
      shakti: 'Shaktipith',
    }),
    []
  );

  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
    setPage(1);
  };

  const handleCountryChange = (value) => {
    setSelectedCountry(value);
    setSelectedState('');
    setSelectedCity('');
    setPage(1);
  };

  const handleStateChange = (value) => {
    setSelectedState(value);
    setSelectedCity('');
    setPage(1);
  };

  const handleCityChange = (value) => {
    setSelectedCity(value);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedCountry('');
    setSelectedState('');
    setSelectedCity('');
    setPage(1);
  };

  const handlePrevPage = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNextPage = () => {
    if (page < totalPages) setPage(page + 1);
  };

  const handleDelete = async (id) => {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      customClass: {
        popup: 'ms-swal-popup',
        confirmButton: 'ms-swal-confirm-danger',
        cancelButton: 'ms-swal-cancel',
      },
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axiosInstance.delete(`/mandirs/${id}`);
          Swal.fire('Deleted!', 'Mandir has been deleted.', 'success');
          fetchMandirs();
          fetchLocations();
        } catch (error) {
          Swal.fire('Error!', 'Failed to delete mandir.', 'error');
        }
      }
    });
  };

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-maroon">Mandir Directory</h1>
          <p className="text-maroon-darker/70 mt-1">Manage and view all registered temples on the platform.</p>
        </div>
        <div className="text-sm font-semibold text-maroon bg-gold/15 border border-gold/30 px-4 py-2 rounded-xl">
          Total: {totalItems} {totalItems === 1 ? 'Mandir' : 'Mandirs'}
        </div>
      </div>

      {/* Search, Category & Location Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gold/20 p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div className="sm:col-span-2 lg:col-span-2">
            <label className="block text-xs font-bold text-maroon-darker/70 uppercase tracking-wider mb-1.5">
              Search
            </label>
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-maroon-darker/50" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search mandir, deity, city, state, phone..."
                className="w-full pl-10 pr-9 py-2.5 bg-premium border border-gold/30 rounded-xl text-sm text-maroon-darker focus:ring-2 focus:ring-maroon focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-maroon-darker/50 hover:text-maroon cursor-pointer"
                  title="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-maroon-darker/70 uppercase tracking-wider mb-1.5">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-3 py-2.5 bg-premium border border-gold/30 rounded-xl text-sm text-maroon-darker focus:ring-2 focus:ring-maroon focus:outline-none"
            >
              <option value="">All Categories</option>
              {MANDIR_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-maroon-darker/70 uppercase tracking-wider mb-1.5">
              Country
            </label>
            <select
              value={selectedCountry}
              onChange={(e) => handleCountryChange(e.target.value)}
              className="w-full px-3 py-2.5 bg-premium border border-gold/30 rounded-xl text-sm text-maroon-darker focus:ring-2 focus:ring-maroon focus:outline-none"
            >
              <option value="">All Countries</option>
              {countryOptions.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-maroon-darker/70 uppercase tracking-wider mb-1.5">
              State
            </label>
            <select
              value={selectedState}
              onChange={(e) => handleStateChange(e.target.value)}
              className="w-full px-3 py-2.5 bg-premium border border-gold/30 rounded-xl text-sm text-maroon-darker focus:ring-2 focus:ring-maroon focus:outline-none"
            >
              <option value="">All States</option>
              {stateOptions.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-maroon-darker/70 uppercase tracking-wider">
                City / District
              </label>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-maroon hover:underline cursor-pointer"
                >
                  <RotateCcw size={11} /> Reset
                </button>
              )}
            </div>
            <select
              value={selectedCity}
              onChange={(e) => handleCityChange(e.target.value)}
              className="w-full px-3 py-2.5 bg-premium border border-gold/30 rounded-xl text-sm text-maroon-darker focus:ring-2 focus:ring-maroon focus:outline-none"
            >
              <option value="">All Cities</option>
              {cityOptions.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gold/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-premium/50 border-b border-gold/20 text-gold text-xs uppercase tracking-wider font-bold">
                <th className="p-4">Mandir Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Location</th>
                <th className="p-4">Main Deity</th>
                <th className="p-4">Phone</th>
                <th className="p-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gold">Loading mandirs...</td>
                </tr>
              ) : mandirs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gold">No mandirs found.</td>
                </tr>
              ) : (
                mandirs.map((mandir) => (
                  <tr key={mandir._id} className="hover:bg-gold/5 transition-colors cursor-pointer" onClick={() => navigate(`/mandirs/${mandir._id}/details`)}>
                    <td className="p-4 font-medium text-maroon-darker">
                      <div className="flex items-center gap-2">
                        <span>{mandir.name}</span>
                        {mandir.placementOnTop && (
                          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-gold/25 text-maroon border border-gold/40">
                            Top #1
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-maroon-darker/80">
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gold/15 text-maroon border border-gold/25">
                        {categoryLabelMap[(mandir.category || '').toLowerCase()] || mandir.category || '—'}
                      </span>
                    </td>
                    <td className="p-4 text-maroon-darker/70">
                      <div>{[mandir.location?.city, mandir.location?.state].filter(Boolean).join(', ')}</div>
                      <div className="text-xs text-maroon-darker/50">{mandir.location?.country || 'India'}</div>
                    </td>
                    <td className="p-4 text-maroon-darker/70">{mandir.mainDeity}</td>
                    <td className="p-4 text-maroon-darker/70">{mandir.contact?.phone || '—'}</td>
                    <td className="p-4 text-center">
                      <div className="flex justify-center items-center gap-2">
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate(`/mandirs/${mandir._id}/details`); }}
                          className="p-2 text-maroon-darker/60 hover:text-maroon hover:bg-gold/20 rounded-lg transition-colors"
                          title="View Full Details"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate(`/edit-mandir/${mandir._id}`); }}
                          className="p-2 text-maroon-darker/60 hover:text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                          title="Edit Mandir"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(mandir._id); }}
                          className="p-2 text-maroon-darker/60 hover:text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                          title="Delete Mandir"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {!loading && totalPages > 1 && (
          <div className="p-4 border-t border-gold/20 flex items-center justify-between bg-premium">
            <span className="text-sm text-maroon-darker/70">
              Showing page <span className="font-bold">{page}</span> of <span className="font-bold">{totalPages}</span> ({totalItems} total items)
            </span>
            <div className="flex gap-2">
              <button
                onClick={handlePrevPage}
                disabled={page === 1}
                className="px-3 py-1 border border-gold/30 rounded-lg flex items-center justify-center text-maroon-darker/60 hover:bg-gold/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={18} /> Prev
              </button>
              <button
                onClick={handleNextPage}
                disabled={page === totalPages}
                className="px-3 py-1 border border-gold/30 rounded-lg flex items-center justify-center text-maroon-darker/60 hover:bg-gold/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
