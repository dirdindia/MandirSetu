import React, { useEffect, useState } from 'react';
import api from '../../api/axiosInstance';
import { Store, MapPin, Search, Phone, ExternalLink, Eye, Trash2, Pencil, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

export default function LocalVendorList() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const fetchVendors = async () => {
    try {
      const res = await api.get(`/local-vendors`);
      if (res.data && res.data.data) {
        setVendors(res.data.data);
      } else {
        setVendors(Array.isArray(res.data) ? res.data : []);
      }
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const handleDelete = (id, e) => {
    e.stopPropagation();
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      customClass: { popup: 'ms-swal-popup', confirmButton: 'ms-swal-confirm-danger', cancelButton: 'ms-swal-cancel' }
    }).then((result) => {
      if (result.isConfirmed) {
        api.delete(`/local-vendors/${id}`).then(() => {
          Swal.fire('Deleted!', 'Local Vendor has been deleted.', 'success');
          fetchVendors();
        }).catch(err => {
          Swal.fire('Error!', 'Failed to delete vendor.', 'error');
        });
      }
    });
  };

  const handleEdit = (vendor, e) => {
    e.stopPropagation();
    navigate('/onboarding/local-vendor', { state: { editData: vendor } });
  };

  const showDetails = (vendor) => {
    const htmlContent = `
      <div class="text-left">
        <div class="relative -mt-6 -mx-6 mb-6">
          ${vendor.profilePic 
            ? `<img src="${vendor.profilePic}" alt="Vendor" class="w-full h-56 object-cover rounded-t-2xl"/>` 
            : `<div class="w-full h-56 bg-gradient-to-br from-maroon to-maroon-darker rounded-t-2xl flex items-center justify-center"><span class="text-white opacity-50"><svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z"></path><path d="m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9"></path><path d="M12 3v6"></path></svg></span></div>`
          }
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent rounded-t-2xl"></div>
          <div class="absolute bottom-0 left-0 w-full p-6">
            <h3 class="text-3xl font-bold text-white mb-1 drop-shadow-md">${vendor.shopName}</h3>
            <p class="text-blue-100 font-medium text-sm drop-shadow flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              ${vendor.location?.city}, ${vendor.location?.state}
            </p>
          </div>
        </div>

        <div class="space-y-6 px-2">
          <div class="grid grid-cols-2 gap-4 bg-premium p-4 rounded-2xl border border-gold/20">
            <div>
              <p class="text-xs text-maroon-darker/60 uppercase font-bold tracking-wider mb-1">Associated With</p>
              <p class="text-maroon-darker font-bold text-sm flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-maroon"><path d="M12 2v20"></path><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>
                ${vendor.mandir?.name || vendor.dham?.name || 'Global'}
              </p>
            </div>
            <div>
              <p class="text-xs text-maroon-darker/60 uppercase font-bold tracking-wider mb-1">Category</p>
              <p class="text-maroon-darker font-bold text-sm">${vendor.category || 'N/A'}</p>
            </div>
            <div class="col-span-2">
              <p class="text-xs text-maroon-darker/60 uppercase font-bold tracking-wider mb-1">Owner Name</p>
              <p class="text-maroon-darker font-bold text-sm">${vendor.ownerName || 'N/A'}</p>
            </div>
          </div>

          ${vendor.description ? `
          <div>
            <p class="text-xs text-maroon-darker/60 uppercase font-bold tracking-wider mb-2">About Shop</p>
            <p class="text-maroon-darker/80 text-sm leading-relaxed">${vendor.description}</p>
          </div>` : ''}

          ${vendor.contact?.phone ? `
          <div>
            <p class="text-xs text-maroon-darker/60 uppercase font-bold tracking-wider mb-2 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-maroon"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
              Contact
            </p>
            <a href="tel:${vendor.contact.phone}" class="inline-flex items-center gap-2 bg-maroon/5 text-maroon px-4 py-2 rounded-xl font-bold border border-maroon/10 hover:bg-maroon/10 transition-colors text-sm">
              ${vendor.contact.phone}
            </a>
          </div>` : ''}
          
          ${vendor.location?.address ? `
          <div>
            <p class="text-xs text-maroon-darker/60 uppercase font-bold tracking-wider mb-2 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-maroon"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              Full Address
            </p>
            <p class="text-maroon-darker/80 text-sm mb-3">${vendor.location.address}, ${vendor.location.city}, ${vendor.location.state} - ${vendor.location.pincode}</p>
            ${vendor.location?.coordinates?.latitude && vendor.location?.coordinates?.longitude ? `
            <div class="flex items-center justify-between bg-gold/10 p-3 rounded-xl border border-gold/20">
              <div class="text-xs text-maroon-darker/70">
                <span class="font-semibold block mb-0.5">Coordinates</span>
                ${vendor.location.coordinates.latitude.toFixed(4)}, ${vendor.location.coordinates.longitude.toFixed(4)}
              </div>
              <a href="https://www.google.com/maps/search/?api=1&query=${vendor.location.coordinates.latitude},${vendor.location.coordinates.longitude}" target="_blank" class="text-xs font-bold text-white bg-maroon hover:bg-maroon-darker transition-colors px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"></polygon><line x1="9" x2="9" y1="3" y2="18"></line><line x1="15" x2="15" y1="6" y2="21"></line></svg>
                View Map
              </a>
            </div>
            ` : ''}
          </div>` : ''}
        </div>
      </div>
    `;

    Swal.fire({
      html: htmlContent,
      showCloseButton: true,
      showConfirmButton: false,
      customClass: {
        popup: 'rounded-3xl p-0 overflow-hidden max-w-md w-full',
        closeButton: 'bg-white/20 text-white hover:bg-white/40 hover:text-white rounded-full mt-2 mr-2 backdrop-blur-sm transition-colors focus:outline-none focus:ring-0',
      },
      padding: '0',
      width: '400px'
    });
  };

  const filteredVendors = vendors.filter(vendor => 
    vendor.shopName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    vendor.ownerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vendor.location?.city?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 lg:space-y-8 font-sans">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-serif font-black text-maroon tracking-tight">Local Vendors</h1>
          <p className="text-maroon-darker/60 mt-1">Manage local shops, prasad sellers, etc.</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gold/20 flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-maroon-darker/40" />
          </div>
          <input
            type="text"
            placeholder="Search by shop name, owner or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gold/20 rounded-xl bg-premium text-maroon-darker focus:outline-none focus:ring-2 focus:ring-maroon transition-colors"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gold/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-maroon-darker/60 bg-premium uppercase border-b border-gold/20">
              <tr>
                <th className="px-6 py-4 font-medium">Shop / Category</th>
                <th className="px-6 py-4 font-medium">Owner & Contact</th>
                <th className="px-6 py-4 font-medium">Location</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-maroon-darker/60">
                    <Loader2 size={24} className="animate-spin mx-auto text-maroon mb-2" />
                    Loading vendors...
                  </td>
                </tr>
              ) : filteredVendors.length > 0 ? (
                filteredVendors.map((vendor) => (
                  <tr key={vendor._id} onClick={() => showDetails(vendor)} className="hover:bg-premium transition-colors cursor-pointer">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        {vendor.profilePic ? (
                          <img src={vendor.profilePic} alt={vendor.shopName} className="w-12 h-12 rounded-lg object-cover border border-gold/20" />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gold/10 flex items-center justify-center text-maroon-darker/40 border border-gold/20">
                            <Store size={20} />
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-maroon-darker text-base">{vendor.shopName}</p>
                          <p className="text-xs text-maroon-darker/60 font-medium uppercase tracking-wider mt-0.5">{vendor.category || 'N/A'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-maroon-darker">{vendor.ownerName}</p>
                      <div className="flex items-center gap-1 text-xs text-maroon-darker/60 mt-1">
                        <Phone size={12} /> {vendor.contact?.phone || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-maroon-darker">{vendor.location?.city}, {vendor.location?.state}</span>
                        <span className="text-xs text-maroon-darker/60 line-clamp-1 max-w-[200px] mt-0.5" title={vendor.location?.address}>
                          {vendor.location?.address}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button 
                          onClick={(e) => { e.stopPropagation(); showDetails(vendor); }}
                          className="text-maroon-darker/60 hover:text-maroon transition-colors" title="View"
                        >
                          <Eye size={18} />
                        </button>
                        <button 
                          onClick={(e) => handleEdit(vendor, e)}
                          className="text-maroon-darker/60 hover:text-blue-600 transition-colors" title="Edit"
                        >
                          <Pencil size={18} />
                        </button>
                        <button 
                          onClick={(e) => handleDelete(vendor._id, e)}
                          className="text-maroon-darker/60 hover:text-rose-600 transition-colors" title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-maroon-darker/60">
                    No vendors found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
