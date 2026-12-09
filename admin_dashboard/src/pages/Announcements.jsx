import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { Megaphone, Plus, Trash2, Edit2, Sparkles, Archive, Loader2, Save, X } from 'lucide-react';
import api from '../api/axiosInstance';

const CATEGORIES = [
  'Darshan Alert',
  'Group Yatra',
  'Prasad Seva',
  'Puja Ritual',
  'Festival Update',
  'General',
];

const createInitialForm = () => ({
  title: '',
  category: 'Darshan Alert',
  fullText: '',
  isMarkedNew: true,
});

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(createInitialForm);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get('/announcements');
      setAnnouncements(res.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch announcements:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const resetForm = () => {
    setFormData(createInitialForm());
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.fullText.trim()) {
      Swal.fire({ icon: 'warning', title: 'Missing Fields', text: 'Title and full details are required.' });
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        const res = await api.put(`/announcements/${editingId}`, formData);
        setAnnouncements((prev) =>
          prev.map((item) => (item._id === editingId ? res.data.data : item))
        );
        Swal.fire({ icon: 'success', title: 'Updated!', text: 'Announcement updated successfully.', timer: 1500, showConfirmButton: false });
      } else {
        const res = await api.post('/announcements', formData);
        setAnnouncements((prev) => [res.data.data, ...prev]);
        Swal.fire({ icon: 'success', title: 'Published!', text: 'Announcement is now live.', timer: 1500, showConfirmButton: false });
      }
      resetForm();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Save Failed',
        text: err.response?.data?.message || 'Could not save announcement.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setFormData({
      title: item.title || '',
      category: item.category || 'General',
      fullText: item.fullText || '',
      isMarkedNew: Boolean(item.isMarkedNew),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleNew = async (item) => {
    try {
      const res = await api.put(`/announcements/${item._id}`, {
        isMarkedNew: !item.isMarkedNew,
      });
      setAnnouncements((prev) =>
        prev.map((ann) => (ann._id === item._id ? res.data.data : ann))
      );
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Update Failed', text: 'Could not toggle status.' });
    }
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      icon: 'warning',
      title: 'Delete Announcement?',
      text: 'This announcement will be permanently removed.',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete',
      customClass: { popup: 'ms-swal-popup', confirmButton: 'ms-swal-confirm-danger', cancelButton: 'ms-swal-cancel' }
});

    if (!confirm.isConfirmed) return;

    try {
      await api.delete(`/announcements/${id}`);
      setAnnouncements((prev) => prev.filter((item) => item._id !== id));
      if (editingId === id) resetForm();
      Swal.fire({ icon: 'success', title: 'Deleted!', timer: 1200, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Delete Failed', text: 'Could not delete announcement.' });
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-6 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-maroon flex items-center gap-2.5">
            <Megaphone className="text-gold" size={26} />
            Latest Announcements
          </h2>
          <p className="text-maroon-darker/60 mt-1 text-sm">
            Create and manage announcements shown in the Home page marquee. Only items marked as <strong>New</strong> scroll on the landing page.
          </p>
        </div>
      </div>

      {/* Create / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl shadow-sm border border-gold/25 p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-gold/20 pb-3">
          <h3 className="text-lg font-bold text-maroon flex items-center gap-2">
            {editingId ? <Edit2 size={18} /> : <Plus size={18} />}
            {editingId ? 'Edit Announcement' : 'Add New Announcement'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-red-600 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <X size={14} /> Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-maroon-darker/80 mb-1.5">
              Announcement Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Kashi Vishwanath Mangala Aarti Timing Update"
              className="w-full px-4 py-2.5 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-maroon-darker/80 mb-1.5">
              Category
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-maroon-darker/80 mb-1.5">
            Full Announcement Details *
          </label>
          <textarea
            name="fullText"
            rows={4}
            value={formData.fullText}
            onChange={handleChange}
            placeholder="Write the complete notice that opens when a devotee clicks this announcement..."
            className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none resize-none"
            required
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              name="isMarkedNew"
              checked={formData.isMarkedNew}
              onChange={handleChange}
              className="w-4 h-4 accent-maroon rounded cursor-pointer"
            />
            <span className="text-sm font-semibold text-maroon-darker">
              Mark as <span className="text-maroon font-bold">NEW</span> (Show in Home page marquee)
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="px-7 py-2.5 rounded-xl bg-gradient-to-r from-maroon to-maroon-dark hover:from-maroon-dark hover:to-maroon-darker text-white font-bold flex items-center justify-center gap-2 shadow-md shadow-maroon/20 cursor-pointer disabled:opacity-60 transition-all"
          >
            {submitting ? (
              <><Loader2 size={18} className="animate-spin" /> Saving...</>
            ) : (
              <><Save size={18} /> {editingId ? 'Update Announcement' : 'Publish Announcement'}</>
            )}
          </button>
        </div>
      </form>

      {/* Announcements List */}
      <div className="bg-white rounded-3xl shadow-sm border border-gold/25 p-6 sm:p-8">
        <div className="flex items-center justify-between mb-5 border-b border-gold/20 pb-3">
          <h3 className="text-lg font-bold text-maroon">
            Published Announcements ({announcements.length})
          </h3>
        </div>

        {loading ? (
          <div className="flex justify-center py-12 text-maroon">
            <Loader2 size={28} className="animate-spin" />
          </div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-12 text-maroon-darker/60 text-sm">
            No announcements added yet. Publish your first announcement above!
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map((item) => (
              <div
                key={item._id}
                className="border border-gold/20 bg-premium/60 rounded-2xl p-5 flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                        item.isMarkedNew
                          ? 'bg-maroon text-gold'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {item.isMarkedNew ? 'NEW (Live)' : 'Archived'}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gold/15 text-maroon">
                      {item.category}
                    </span>
                    <span className="text-xs text-maroon-darker/50">
                      {new Date(item.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-maroon">{item.title}</h4>
                  <p className="text-sm text-maroon-darker/80 leading-relaxed">{item.fullText}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleNew(item)}
                    title={item.isMarkedNew ? 'Move to Archive' : 'Mark as New'}
                    className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                      item.isMarkedNew
                        ? 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    {item.isMarkedNew ? <><Archive size={14} /> Archive</> : <><Sparkles size={14} /> Mark New</>}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="p-2 rounded-xl bg-gold/15 text-maroon hover:bg-gold/30 transition-colors cursor-pointer"
                    title="Edit"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item._id)}
                    className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
