import React, { useEffect, useState } from 'react';
import api from '../../api/axiosInstance';
import { Store, MapPin, Search, Phone, ExternalLink, Eye, Trash2, Pencil } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

export default function LocalVendorList() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchVendors = async () => {
    try {
      const profileRes = await api.get('/staff/me');
      const profile = profileRes.data?.data;
      let queryParams = [];
      if (profile?.employment?.assignedMandir) {
        queryParams.push(`mandir=${profile.employment.assignedMandir._id || profile.employment.assignedMandir}`);
      } else if (profile?.employment?.assignedDham) {
        queryParams.push(`dham=${profile.employment.assignedDham._id || profile.employment.assignedDham}`);
      }
      
      const query = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';

      const res = await api.get(`/local-vendors${query}`);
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
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: 'Yes, delete it!'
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
              <p class="text-xs text-maroon-darker/60 uppercase font-bold tracking-wider mb-1">Owner</p>
              <p class="text-maroon-darker font-bold text-lg">${vendor.ownerName || 'N/A'}</p>
            </div>
            <div>
              <p class="text-xs text-maroon-darker/60 uppercase font-bold tracking-wider mb-1">Category</p>
              <p class="text-maroon-darker font-bold text-sm">${vendor.category || 'N/A'}</p>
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
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
              Contact
            </p>
            <a href="tel:${vendor.contact.phone}" class="inline-flex items-center gap-2 bg-maroon/5 text-maroon px-4 py-2 rounded-xl font-bold border border-maroon/10 hover:bg-maroon/10 transition-colors">
              ${vendor.contact.phone}
            </a>
          </div>` : ''}
          
          ${vendor.location?.address ? `
          <div>
            <p class="text-xs text-maroon-darker/60 uppercase font-bold tracking-wider mb-2 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              Full Address
            </p>
            <p class="text-maroon-darker/80 text-sm">${vendor.location.address}, ${vendor.location.city}, ${vendor.location.state} - ${vendor.location.pincode}</p>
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-maroon"></div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 lg:space-y-8 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-2">
        <div>
          <h1 className="text-3xl lg:text-4xl font-serif font-black text-maroon mb-2 tracking-tight">Local Vendors</h1>
          <p className="text-maroon-darker/60 font-medium text-sm lg:text-base">Manage local shops, prasad sellers, etc.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {vendors.map((vendor) => (
          <div key={vendor._id} onClick={() => showDetails(vendor)} className="group bg-white rounded-3xl overflow-hidden border border-gold/20 shadow-sm hover:shadow-xl hover:shadow-maroon/5 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col relative">
            <div className="absolute top-3 right-3 z-10 flex gap-2">
              <button 
                onClick={(e) => handleEdit(vendor, e)}
                className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-blue-600 hover:bg-blue-50 transition-colors shadow-sm"
              >
                <Pencil size={14} />
              </button>
              <button 
                onClick={(e) => handleDelete(vendor._id, e)}
                className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors shadow-sm"
              >
                <Trash2 size={14} />
              </button>
            </div>

            <div className="h-48 relative overflow-hidden bg-premium">
              {vendor.profilePic ? (
                <img src={vendor.profilePic} alt={vendor.shopName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-maroon/20 group-hover:scale-105 transition-transform duration-500">
                  <Store size={48} />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <div className="absolute bottom-3 left-3 flex flex-col">
                <span className="text-white font-bold text-lg leading-tight drop-shadow-md">{vendor.shopName}</span>
                <span className="text-gold text-xs font-semibold drop-shadow">{vendor.category}</span>
              </div>
            </div>

            <div className="p-5 flex flex-col flex-1 gap-4">
              <div className="flex items-start gap-2 text-sm text-maroon-darker/70">
                <MapPin size={16} className="text-maroon shrink-0 mt-0.5" />
                <span className="line-clamp-2 leading-tight">{vendor.location?.address}, {vendor.location?.city}</span>
              </div>
              
              <div className="flex items-center gap-2 text-sm text-maroon-darker/70">
                <Phone size={16} className="text-maroon shrink-0" />
                <span className="font-medium">{vendor.contact?.phone}</span>
              </div>
            </div>
            
            <div className="border-t border-gold/10 px-5 py-3 bg-premium/30 flex justify-between items-center">
              <span className="text-xs font-bold text-maroon-darker/50 uppercase tracking-wider">Owner: {vendor.ownerName}</span>
              <span className="text-maroon group-hover:translate-x-1 transition-transform">
                <ExternalLink size={16} />
              </span>
            </div>
          </div>
        ))}
      </div>

      {vendors.length === 0 && (
        <div className="bg-white rounded-3xl border border-gold/20 p-12 text-center shadow-sm">
          <div className="w-20 h-20 mx-auto bg-premium rounded-full flex items-center justify-center text-maroon/30 mb-4">
            <Store size={32} />
          </div>
          <h3 className="text-xl font-bold text-maroon-darker mb-2">No Local Vendors Found</h3>
          <p className="text-maroon-darker/60 max-w-md mx-auto">It seems no local vendors have been onboarded yet. Click the Onboard button to add one.</p>
        </div>
      )}
    </div>
  );
}
