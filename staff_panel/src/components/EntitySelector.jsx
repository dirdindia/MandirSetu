import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';
import { Building2, Home, MapPin, Loader2, ChevronDown } from 'lucide-react';
import Swal from 'sweetalert2';

export default function EntitySelector() {
  const [mandirs, setMandirs] = useState([]);
  const [dhams, setDhams] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedEntity, setSelectedEntity] = useState(() => {
    const m_id = localStorage.getItem('mandir_id');
    const d_id = localStorage.getItem('dham_id');
    const e_name = localStorage.getItem('entity_name');
    if (m_id) return { id: m_id, type: 'mandir', name: e_name || 'Mandir' };
    if (d_id) return { id: d_id, type: 'dham', name: e_name || 'Dham' };
    return null;
  });

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    fetchEntities();
  }, []);

  const fetchEntities = async () => {
    try {
      const [mandirsRes, dhamsRes] = await Promise.all([
        axiosInstance.get('/mandirs'),
        axiosInstance.get('/dhams')
      ]);
      setMandirs(mandirsRes.data.data || mandirsRes.data);
      setDhams(dhamsRes.data.data || dhamsRes.data);
    } catch (error) {
      console.error('Failed to fetch entities:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (entity, type) => {
    if (!entity) {
      // Clear selection (All Entities)
      setSelectedEntity(null);
      localStorage.removeItem('entity_name');
      localStorage.removeItem('mandir_id');
      localStorage.removeItem('dham_id');
      
      setIsOpen(false);
      window.dispatchEvent(new CustomEvent('entityChanged'));
      
      Swal.fire({
        title: 'Entity Cleared',
        text: 'Now managing: All Entities (Global View)',
        icon: 'success',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000
      });
      return;
    }

    setSelectedEntity({ id: entity._id, type, name: entity.name });
    localStorage.setItem('entity_name', entity.name);
    
    if (type === 'mandir') {
      localStorage.setItem('mandir_id', entity._id);
      localStorage.removeItem('dham_id');
    } else {
      localStorage.setItem('dham_id', entity._id);
      localStorage.removeItem('mandir_id');
    }
    
    setIsOpen(false);
    
    // Dispatch a custom event so other components can listen and refetch
    window.dispatchEvent(new CustomEvent('entityChanged'));
    
    Swal.fire({
      title: 'Entity Changed',
      text: `Now managing: ${entity.name}`,
      icon: 'success',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2000
    });
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-white hover:bg-gold/10 px-4 py-2 rounded-xl border border-gold/30 shadow-sm transition-colors cursor-pointer relative z-50"
      >
        <MapPin size={16} className="text-maroon-darker/60" />
        <span className="text-sm font-bold text-maroon-darker max-w-[150px] truncate">
          {selectedEntity ? selectedEntity.name : 'All Entities (Global View)'}
        </span>
        <ChevronDown size={14} className="text-maroon-darker/40" />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gold/20 overflow-hidden z-50 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center p-4">
              <Loader2 size={20} className="animate-spin text-maroon" />
            </div>
          ) : (
            <div className="py-2">
              <div className="mb-2 border-b border-gold/10 pb-2">
                <button
                  onClick={() => handleSelect(null, null)}
                  className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 hover:bg-maroon/5 transition-colors cursor-pointer ${!selectedEntity ? 'bg-maroon/10 text-maroon font-bold' : 'text-maroon-darker/70'}`}
                >
                  <MapPin size={14} />
                  <span className="truncate">All Entities (Global View)</span>
                </button>
              </div>

              {dhams.length > 0 && (
                <div className="mb-2">
                  <div className="px-4 py-1 text-xs font-bold text-maroon-darker/40 uppercase tracking-wider bg-premium">
                    Dhams
                  </div>
                  {dhams.map(dham => (
                    <button
                      key={dham._id}
                      onClick={() => handleSelect(dham, 'dham')}
                      className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 hover:bg-maroon/5 transition-colors cursor-pointer ${selectedEntity?.id === dham._id ? 'bg-maroon/10 text-maroon font-bold' : 'text-maroon-darker/70'}`}
                    >
                      <Building2 size={14} />
                      <span className="truncate">{dham.name}</span>
                    </button>
                  ))}
                </div>
              )}
              
              {mandirs.length > 0 && (
                <div>
                  <div className="px-4 py-1 text-xs font-bold text-maroon-darker/40 uppercase tracking-wider bg-premium">
                    Mandirs
                  </div>
                  {mandirs.map(mandir => (
                    <button
                      key={mandir._id}
                      onClick={() => handleSelect(mandir, 'mandir')}
                      className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 hover:bg-maroon/5 transition-colors cursor-pointer ${selectedEntity?.id === mandir._id ? 'bg-maroon/10 text-maroon font-bold' : 'text-maroon-darker/70'}`}
                    >
                      <Home size={14} />
                      <span className="truncate">{mandir.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {dhams.length === 0 && mandirs.length === 0 && (
                <div className="p-4 text-center text-sm text-maroon-darker/50">
                  No entities found
                </div>
              )}
            </div>
          )}
        </div>
      )}
      
      {/* Backdrop for closing when clicking outside */}
      {isOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
      )}
    </div>
  );
}
