import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import { PlusCircle, Edit2, Trash2, Package, Search, CheckCircle, XCircle } from 'lucide-react';
import Swal from 'sweetalert2';

export default function ProductsList() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    sellingPrice: '',
    stock: 0,
    unit: 'piece',
    category: '',
    isVisible: true
  });

  const fetchProductsAndCategories = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        api.get('/partner/vendor/products'),
        api.get('/partner/vendor/categories')
      ]);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
    } catch (error) {
      console.error('Failed to fetch data', error);
      Swal.fire('Error', 'Could not load products or categories', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductsAndCategories();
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

      if (editingProduct) {
        await api.put(`/partner/vendor/products/${editingProduct._id}`, payload);
        Swal.fire('Saved!', 'Product updated successfully', 'success');
      } else {
        await api.post('/partner/vendor/products', payload);
        Swal.fire('Added!', 'Product added successfully', 'success');
      }
      
      setShowModal(false);
      fetchProductsAndCategories();
    } catch (error) {
      Swal.fire('Error', error.response?.data?.message || 'Failed to save product', 'error');
    }
  };

  const openModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description || '',
        price: product.price,
        sellingPrice: product.sellingPrice || '',
        stock: product.stock,
        unit: product.unit || 'piece',
        category: product.category?._id || product.category || '',
        isVisible: product.isVisible
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        sellingPrice: '',
        stock: 0,
        unit: 'piece',
        category: '',
        isVisible: true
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
        await api.delete(`/partner/vendor/products/${id}`);
        Swal.fire('Deleted!', 'Product has been deleted.', 'success');
        fetchProductsAndCategories();
      } catch (error) {
        Swal.fire('Error', 'Failed to delete product', 'error');
      }
    }
  };

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-maroon-darker flex items-center gap-2">
            <Package className="text-gold" size={32} />
            Manage Products
          </h1>
          <p className="text-maroon-darker/60 mt-1">Add or update your shop products.</p>
        </div>
        <button 
          onClick={() => openModal()} 
          className="bg-gradient-to-r from-maroon to-[#5a1617] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:shadow-xl transition-all"
        >
          <PlusCircle size={20} /> Add New Product
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-gold/40 flex flex-col items-center">
          <Package size={48} className="text-gold/50 mb-4" />
          <h3 className="text-xl font-serif font-bold text-maroon-darker">No Products Added Yet</h3>
          <p className="text-maroon-darker/60 mt-2 max-w-md">You haven't listed any products for your shop yet. Add products to start accepting orders.</p>
          <button onClick={() => openModal()} className="mt-6 text-maroon font-bold underline hover:text-gold">Add Your First Product</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(product => (
            <div key={product._id} className="bg-white rounded-2xl p-5 border border-gold/20 shadow-md hover:shadow-xl transition-all relative group">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-lg text-maroon-darker">{product.name}</h3>
                <span className={`px-2 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider ${product.isVisible ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {product.isVisible ? 'Visible' : 'Hidden'}
                </span>
              </div>
              
              <div className="space-y-2 mb-6">
                <p className="text-sm flex justify-between"><span className="text-gray-500">Category:</span> <span className="font-bold text-maroon-darker">{product.category?.name || 'Uncategorized'}</span></p>
                <p className="text-sm flex justify-between"><span className="text-gray-500">Price:</span> <span className="font-bold text-maroon-darker line-through">₹{product.price}</span></p>
                <p className="text-sm flex justify-between"><span className="text-gray-500">Selling Price:</span> <span className="font-bold text-gold">₹{product.sellingPrice || product.price}</span></p>
                <p className="text-sm flex justify-between"><span className="text-gray-500">Stock:</span> <span className="font-bold text-maroon-darker">{product.stock} {product.unit}</span></p>
              </div>

              <div className="flex gap-2 pt-4 border-t border-gray-100">
                <button onClick={() => openModal(product)} className="flex-1 py-2 bg-premium text-maroon-darker rounded-lg text-sm font-bold flex items-center justify-center gap-1 hover:bg-gold/20 transition">
                  <Edit2 size={14} /> Edit
                </button>
                <button onClick={() => handleDelete(product._id)} className="flex-1 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-bold flex items-center justify-center gap-1 hover:bg-red-100 transition">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] shadow-2xl animate-fade-in-up overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gold/20 flex justify-between items-center bg-white shrink-0">
              <h2 className="text-2xl font-serif font-bold text-maroon-darker">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-maroon transition-colors">
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="overflow-y-auto p-6">
              <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Product Name *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} rows="2" className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"></textarea>
                </div>
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Category *</label>
                  <select name="category" value={formData.category} onChange={handleChange} required className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none appearance-none">
                    <option value="" disabled>Select Category</option>
                    {categories.map(cat => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Unit</label>
                  <select name="unit" value={formData.unit} onChange={handleChange} className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none appearance-none">
                    <option value="piece">Piece</option>
                    <option value="kg">Kg</option>
                    <option value="gm">Gram</option>
                    <option value="packet">Packet</option>
                    <option value="box">Box</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">MRP Price (₹) *</label>
                  <input type="number" name="price" value={formData.price} onChange={handleChange} required min="0" className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Selling Price (₹)</label>
                  <input type="number" name="sellingPrice" value={formData.sellingPrice} onChange={handleChange} min="0" className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Stock Quantity</label>
                  <input type="number" name="stock" value={formData.stock} onChange={handleChange} min="0" className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none" />
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <input type="checkbox" id="isVisible" name="isVisible" checked={formData.isVisible} onChange={handleChange} className="w-4 h-4 text-maroon accent-maroon" />
                <label htmlFor="isVisible" className="font-bold text-maroon-darker">Product is visible on Store</label>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-3 font-bold text-maroon-darker hover:bg-gray-100 rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="px-6 py-3 bg-maroon text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all">
                  {editingProduct ? 'Update Product' : 'Save Product'}
                </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
