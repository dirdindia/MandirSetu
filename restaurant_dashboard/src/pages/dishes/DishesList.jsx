import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import { PlusCircle, Edit2, Trash2, Utensils, Search, CheckCircle, XCircle } from 'lucide-react';
import Swal from 'sweetalert2';

export default function DishesList() {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Veg',
    subCategory: 'Regular',
    items: '',
    cuisine: 'North Indian',
    isAvailable: true
  });

  const cuisines = [
    'North Indian', 'South Indian', 'Chinese', 'Italian', 'Continental', 
    'Fast Food', 'Beverages', 'Desserts', 'Other'
  ];

  const fetchDishes = async () => {
    try {
      setLoading(true);
      const res = await api.get('/partner/restaurant/dishs');
      setDishes(res.data.dishs || []);
    } catch (error) {
      console.error('Failed to fetch dishes', error);
      Swal.fire('Error', 'Could not load dishes', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDishes();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      Swal.showLoading();
      
      const payload = { ...formData };
      
      // If it's a thali or prasadam, items is a comma-separated string, convert to array
      if (['Veg Thali', 'Prasadam'].includes(payload.category)) {
        payload.items = payload.items ? payload.items.split(',').map(i => i.trim()).filter(i => i) : [];
      } else {
        payload.items = [];
        payload.subCategory = 'Regular';
      }

      if (editingDish) {
        await api.put('/partner/restaurant/dishs/' + editingDish._id, payload);
        Swal.fire('Saved!', 'Dish updated successfully', 'success');
      } else {
        await api.post('/partner/restaurant/dishs', payload);
        Swal.fire('Added!', 'Dish added successfully', 'success');
      }
      
      setShowModal(false);
      fetchDishes();
    } catch (error) {
      Swal.fire('Error', error.response?.data?.message || 'Failed to save Dish', 'error');
    }
  };

  const openModal = (dish = null) => {
    if (dish) {
      setEditingDish(dish);
      setFormData({
        name: dish.name,
        description: dish.description || '',
        price: dish.price,
        category: dish.category || 'Veg',
        subCategory: dish.subCategory || 'Regular',
        items: dish.items ? dish.items.join(', ') : '',
        cuisine: dish.cuisine || 'North Indian',
        isAvailable: dish.isAvailable
      });
    } else {
      setEditingDish(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        category: 'Veg',
        subCategory: 'Regular',
        items: '',
        cuisine: 'North Indian',
        isAvailable: true
      });
    }
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        await api.delete('/partner/restaurant/dishs/' + id);
        Swal.fire('Deleted!', 'Dish has been deleted.', 'success');
        fetchDishes();
      } catch (error) {
        Swal.fire('Error', 'Failed to delete Dish', 'error');
      }
    }
  };

  const isThaliOrPrasadam = ['Veg Thali', 'Prasadam'].includes(formData.category);

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-maroon-darker flex items-center gap-2">
            <Utensils className="text-gold" size={32} />
            Manage Dishes
          </h1>
          <p className="text-maroon-darker/60 mt-1">Add or update dishes and their pricing.</p>
        </div>
        <button 
          onClick={() => openModal()} 
          className="bg-gradient-to-r from-maroon to-[#5a1617] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:shadow-xl transition-all"
        >
          <PlusCircle size={20} /> Add New Dish
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
        </div>
      ) : dishes.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-gold/40 flex flex-col items-center">
          <Utensils size={48} className="text-gold/50 mb-4" />
          <h3 className="text-xl font-serif font-bold text-maroon-darker">No Dishes Added Yet</h3>
          <p className="text-maroon-darker/60 mt-2 max-w-md">You haven't listed any dishes for your restaurant yet. Add dishes to start offering them to devotees.</p>
          <button onClick={() => openModal()} className="mt-6 text-maroon font-bold underline hover:text-gold">Add Your First Dish</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {dishes.map((dish) => (
            <div key={dish._id} className="bg-white rounded-2xl overflow-hidden border border-gold/20 shadow-lg hover:shadow-xl transition-all group flex flex-col">
              <div className="p-5 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-maroon-darker">{dish.name}</h3>
                    <div className="flex gap-2 mt-1 flex-wrap">
                      <span className="bg-gold/10 text-maroon text-xs font-bold px-2 py-1 rounded-md">{dish.category}</span>
                      {['Veg Thali', 'Prasadam'].includes(dish.category) && dish.subCategory && (
                        <span className="bg-maroon/10 text-maroon-darker text-xs font-bold px-2 py-1 rounded-md">{dish.subCategory}</span>
                      )}
                      {dish.cuisine && <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2 py-1 rounded-md">{dish.cuisine}</span>}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-maroon">₹{dish.price}</p>
                  </div>
                </div>
                
                <p className="text-sm text-maroon-darker/70 mb-4 line-clamp-2 min-h-[40px]">{dish.description || 'No description provided'}</p>
                
                {['Veg Thali', 'Prasadam'].includes(dish.category) && dish.items && dish.items.length > 0 && (
                  <div className="mb-4 bg-gold/5 p-3 rounded-lg border border-gold/10">
                    <p className="text-xs font-bold text-maroon mb-1">Items Included:</p>
                    <div className="flex flex-wrap gap-1">
                      {dish.items.map((item, idx) => (
                        <span key={idx} className="text-xs bg-white border border-gold/30 px-2 py-0.5 rounded text-slate-600">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="flex items-center gap-2 mb-4 mt-auto">
                  {dish.isAvailable ? (
                    <span className="flex items-center gap-1 text-green-600 text-sm font-bold bg-green-50 px-2 py-1 rounded-md">
                      <CheckCircle size={14} /> Available
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-red-500 text-sm font-bold bg-red-50 px-2 py-1 rounded-md">
                      <XCircle size={14} /> Unavailable
                    </span>
                  )}
                </div>

                <div className="flex gap-2 border-t border-gold/10 pt-4">
                  <button 
                    onClick={() => openModal(dish)}
                    className="flex-1 flex items-center justify-center gap-2 bg-gold/10 hover:bg-gold/20 text-maroon font-bold py-2 rounded-lg transition-colors"
                  >
                    <Edit2 size={16} /> Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(dish._id)}
                    className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-500 font-bold px-4 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          {/* Added overflow-hidden to fix the border-radius issue on the right side */}
          <div className="bg-white rounded-3xl overflow-hidden w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-fade-in-up">
            <div className="bg-white border-b border-gold/20 p-6 flex justify-between items-center z-10 shrink-0">
              <h2 className="text-2xl font-serif font-bold text-maroon">
                {editingDish ? 'Edit Dish' : 'Add New Dish'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-maroon-darker/50 hover:text-red-500 transition-colors">
                <XCircle size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 overflow-y-auto custom-scrollbar flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-maroon-darker mb-2">Dish Name *</label>
                  <input 
                    type="text" name="name" required
                    value={formData.name} onChange={handleChange}
                    className="w-full bg-slate-50 border border-gold/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gold/50 transition-all"
                    placeholder="E.g. Shahi Paneer, VIP Veg Thali"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-maroon-darker mb-2">Price (₹) *</label>
                  <input 
                    type="number" name="price" required min="0"
                    value={formData.price} onChange={handleChange}
                    className="w-full bg-slate-50 border border-gold/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gold/50 transition-all"
                    placeholder="150"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-maroon-darker mb-2">Category *</label>
                  <select 
                    name="category" required
                    value={formData.category} onChange={handleChange}
                    className="w-full bg-slate-50 border border-gold/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gold/50 transition-all"
                  >
                    <option value="Veg">Veg</option>
                    <option value="Non-Veg">Non-Veg</option>
                    <option value="Vegan">Vegan</option>
                    <option value="Egg">Egg</option>
                    <option value="Prasadam">Prasadam</option>
                    <option value="Veg Thali">Veg Thali</option>
                  </select>
                </div>

                {isThaliOrPrasadam && (
                  <>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-bold text-maroon-darker mb-2">Thali/Prasadam Type *</label>
                      <div className="flex flex-wrap gap-3">
                        {['Standard', 'Premium', 'VIP', 'Regular'].map(type => (
                          <label key={type} className={`flex items-center gap-2 px-4 py-2 border rounded-xl cursor-pointer transition-all ${formData.subCategory === type ? 'bg-maroon text-white border-maroon' : 'bg-slate-50 border-gold/30 text-slate-700 hover:bg-gold/10'}`}>
                            <input 
                              type="radio" name="subCategory" value={type} 
                              checked={formData.subCategory === type} 
                              onChange={handleChange} className="hidden" 
                            />
                            {type}
                          </label>
                        ))}
                      </div>
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-bold text-maroon-darker mb-2">Items Included (Comma separated)</label>
                      <textarea 
                        name="items" rows="2"
                        value={formData.items} onChange={handleChange}
                        className="w-full bg-slate-50 border border-gold/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gold/50 transition-all"
                        placeholder="E.g. Dal Makhani, 2 Butter Naan, Rice, Raita, Gulab Jamun"
                      ></textarea>
                    </div>
                  </>
                )}

                {!isThaliOrPrasadam && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-maroon-darker mb-2">Cuisine</label>
                    <select 
                      name="cuisine"
                      value={formData.cuisine} onChange={handleChange}
                      className="w-full bg-slate-50 border border-gold/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gold/50 transition-all"
                    >
                      {cuisines.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                )}

                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-maroon-darker mb-2">Description</label>
                  <textarea 
                    name="description" rows="3"
                    value={formData.description} onChange={handleChange}
                    className="w-full bg-slate-50 border border-gold/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gold/50 transition-all"
                    placeholder="Brief description of the dish..."
                  ></textarea>
                </div>
              </div>

              <div className="mb-8 p-4 bg-gold/5 rounded-xl border border-gold/20 flex justify-between items-center shrink-0">
                <div>
                  <h4 className="font-bold text-maroon-darker">Available to Order?</h4>
                  <p className="text-sm text-maroon-darker/60">Turn off if dish is currently out of stock.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" name="isAvailable" checked={formData.isAvailable} onChange={handleChange} className="sr-only peer" />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-maroon"></div>
                </label>
              </div>

              <div className="flex gap-4 shrink-0">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-maroon to-[#5a1617] hover:shadow-lg text-white font-bold py-3 rounded-xl transition-all">
                  {editingDish ? 'Update Dish' : 'Add Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
