import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import Swal from 'sweetalert2';
import { Plus, Search, Edit, Trash2, Image as ImageIcon, X, Check, Upload, Loader2, Tags } from 'lucide-react';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [newCategory, setNewCategory] = useState({ name: '', description: '', image: '', isVisible: true });
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/partner/vendor/categories');
      setCategories(res.data.categories || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      setCategories([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleVisibility = async (category) => {
    const actionText = category.isVisible ? 'hide' : 'show';
    
    const result = await Swal.fire({
      title: 'Change Visibility?',
      text: `Are you sure you want to ${actionText} this category?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: `Yes, ${actionText} it!`
    });

    if (!result.isConfirmed) return;

    try {
      // Toggle logic will be hitting put /categories/:id with just the swapped visibility
      const res = await api.put(`/partner/vendor/categories/${category._id}`, { isVisible: !category.isVisible });
      setCategories(categories.map(cat => 
        cat._id === category._id ? { ...cat, isVisible: res.data.category.isVisible } : cat
      ));
      
      Swal.fire({
        icon: 'success',
        title: 'Updated!',
        text: `Category is now ${res.data.category.isVisible ? 'visible' : 'hidden'}.`,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000
      });
    } catch (error) {
      console.error('Failed to toggle visibility:', error);
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: 'Failed to toggle visibility.'
      });
    }
  };

  const openEditModal = (category) => {
    setNewCategory({ 
      name: category.name, 
      description: category.description || '', 
      image: category.image || '', 
      isVisible: category.isVisible
    });
    setEditingCategoryId(category._id);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCategoryId(null);
    setNewCategory({ name: '', description: '', image: '', isVisible: true });
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    });

    if (!result.isConfirmed) return;
    
    Swal.fire({
      title: 'Deleting...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      await api.delete(`/partner/vendor/categories/${id}`);
      setCategories(categories.filter(cat => cat._id !== id));
      Swal.fire('Deleted!', 'Category has been deleted.', 'success');
    } catch (error) {
      console.error('Failed to delete category:', error);
      Swal.fire('Error!', 'Failed to delete category.', 'error');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('files', file);

    setIsUploading(true);
    try {
      const res = await api.post(`/upload/upload-files`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data && res.data.urls && res.data.urls.length > 0) {
        setNewCategory({ ...newCategory, image: res.data.urls[0] });
        Swal.fire({
          icon: 'success',
          title: 'Uploaded!',
          text: 'Image uploaded successfully.',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000
        });
      }
    } catch (error) {
      console.error('Image upload failed:', error);
      Swal.fire({
        icon: 'error',
        title: 'Upload Failed',
        text: 'Failed to upload image. Please try again.'
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.name) return;
    
    setIsSaving(true);
    try {
      const payload = {
        name: newCategory.name,
        description: newCategory.description,
        image: newCategory.image,
        isVisible: newCategory.isVisible
      };

      if (editingCategoryId) {
        await api.put(`/partner/vendor/categories/${editingCategoryId}`, payload);
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Category updated successfully.',
          timer: 2000,
          showConfirmButton: false
        });
      } else {
        await api.post(`/partner/vendor/categories`, payload);
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Category created successfully.',
          timer: 2000,
          showConfirmButton: false
        });
      }
      
      fetchCategories();
      handleCloseModal();
    } catch (error) {
      console.error('Failed to save category:', error);
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: 'Failed to save category.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const filteredCategories = categories.filter(cat => 
    cat.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (cat.description && cat.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-maroon-darker flex items-center gap-2">
            <Tags className="text-gold" size={32} />
            Manage Categories
          </h1>
          <p className="text-maroon-darker/60 mt-1">Manage product categories for your shop.</p>
        </div>
        <button 
          onClick={() => {
            setEditingCategoryId(null);
            setNewCategory({ name: '', description: '', image: '', isVisible: true });
            setIsModalOpen(true);
          }}
          className="bg-gradient-to-r from-maroon to-[#5a1617] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:shadow-xl transition-all"
        >
          <Plus size={20} /> Add New Category
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gold/20 mb-6 flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-maroon-darker/40" />
          </div>
          <input
            type="text"
            placeholder="Search categories..."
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
                <th className="px-6 py-4 font-bold">Image</th>
                <th className="px-6 py-4 font-bold">Category Name</th>
                <th className="px-6 py-4 font-bold">Description</th>
                <th className="px-6 py-4 font-bold text-center">Visibility</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/10">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-maroon-darker/60">
                    <Loader2 size={24} className="animate-spin mx-auto text-maroon mb-2" />
                    Loading categories...
                  </td>
                </tr>
              ) : filteredCategories.length > 0 ? (
                filteredCategories.map((category) => (
                  <tr key={category._id} className="hover:bg-premium transition-colors">
                    <td className="px-6 py-4">
                      {category.image ? (
                        <img src={category.image} alt={category.name} className="w-12 h-12 rounded-lg object-cover border border-gold/20" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-gold/10 flex items-center justify-center text-maroon-darker/40 border border-gold/20">
                          <ImageIcon size={20} />
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 font-bold text-maroon-darker">{category.name}</td>
                    <td className="px-6 py-4 text-maroon-darker/70 truncate max-w-xs">{category.description || '-'}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider ${category.isVisible ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {category.isVisible ? 'Visible' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button 
                          onClick={() => openEditModal(category)}
                          className="text-maroon-darker hover:text-gold transition-colors font-bold flex items-center gap-1"
                        >
                          <Edit size={16} /> Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(category._id)}
                          className="text-red-500 hover:text-red-700 transition-colors font-bold flex items-center gap-1"
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-maroon-darker/60">
                    No categories found. Click "Add New Category" to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col border border-gold/20">
            <div className="flex items-center justify-between p-6 border-b border-gold/20 bg-white shrink-0">
              <h2 className="text-2xl font-serif font-bold text-maroon-darker">
                {editingCategoryId ? 'Edit Category' : 'Add New Category'}
              </h2>
              <button 
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-maroon transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="overflow-y-auto p-6">
              <form onSubmit={handleAddCategory} className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Category Name *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Prasad"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                    className="w-full px-4 py-3 border border-gold/30 rounded-xl bg-premium text-maroon-darker focus:outline-none focus:ring-2 focus:ring-maroon"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Description</label>
                  <textarea 
                    rows="3"
                    placeholder="Short description about this category"
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
                    className="w-full px-4 py-3 border border-gold/30 rounded-xl bg-premium text-maroon-darker focus:outline-none focus:ring-2 focus:ring-maroon resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1">Category Image</label>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-xl bg-premium border border-gold/30 flex items-center justify-center overflow-hidden shrink-0 relative">
                      {isUploading ? (
                        <Loader2 size={24} className="text-maroon animate-spin" />
                      ) : newCategory.image ? (
                        <img src={newCategory.image} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon size={24} className="text-maroon-darker/40" />
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <label className="cursor-pointer bg-white border border-gold/30 hover:bg-premium transition-colors text-maroon-darker px-4 py-2 rounded-xl text-sm font-bold flex items-center justify-center w-max">
                        <Upload size={16} className="mr-2" />
                        {isUploading ? 'Uploading...' : 'Upload Image'}
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={handleImageUpload}
                          disabled={isUploading}
                        />
                      </label>
                      <p className="text-xs text-maroon-darker/60 mt-2 font-medium">Recommended: 400x400px. Max 2MB.</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <input 
                    type="checkbox" 
                    id="isVisible" 
                    checked={newCategory.isVisible}
                    onChange={(e) => setNewCategory({...newCategory, isVisible: e.target.checked})}
                    className="w-4 h-4 text-maroon accent-maroon" 
                  />
                  <label htmlFor="isVisible" className="font-bold text-maroon-darker">Visible on Storefront</label>
                </div>

                <div className="pt-4 flex justify-end gap-3 mt-4 border-t border-gold/20">
                  <button 
                    type="button"
                    onClick={handleCloseModal}
                    className="px-6 py-3 rounded-xl font-bold text-maroon-darker hover:bg-gray-100 transition-colors"
                    disabled={isSaving}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={isSaving || isUploading}
                    className="bg-maroon text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg hover:shadow-xl flex items-center disabled:opacity-70"
                  >
                    {isSaving ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
                    {isSaving ? 'Saving...' : (editingCategoryId ? 'Update Category' : 'Save Category')}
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
