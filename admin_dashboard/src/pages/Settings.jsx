import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { Settings as SettingsIcon, PhoneCall, Save, Loader2 } from 'lucide-react';
import api from '../api/axiosInstance';

const TABS = [
  { id: 'helpline', label: 'Helpline Details', icon: PhoneCall },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState('helpline');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [helpline, setHelpline] = useState({
    primaryPhone: '',
    secondaryPhone: '',
    whatsappNumber: '',
    email: '',
    availability: '',
    note: '',
  });

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const res = await api.get('/settings');
        const h = res.data?.data?.helpline;
        if (h) {
          setHelpline({
            primaryPhone: h.primaryPhone || '',
            secondaryPhone: h.secondaryPhone || '',
            whatsappNumber: h.whatsappNumber || '',
            email: h.email || '',
            availability: h.availability || '',
            note: h.note || '',
          });
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setHelpline((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveHelpline = async (e) => {
    e.preventDefault();
    if (!helpline.primaryPhone.trim()) {
      Swal.fire({ icon: 'warning', title: 'Required', text: 'Primary Helpline Number is required.' });
      return;
    }

    setSaving(true);
    try {
      await api.put('/settings/helpline', helpline);
      Swal.fire({
        icon: 'success',
        title: 'Saved!',
        text: 'Helpline details updated successfully.',
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Save Failed',
        text: err.response?.data?.message || 'Could not update helpline settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-maroon flex items-center gap-2.5">
          <SettingsIcon className="text-gold" size={26} />
          Platform Settings
        </h2>
        <p className="text-maroon-darker/60 mt-1 text-sm">
          Manage global configuration for the MandirSetu platform.
        </p>
      </div>

      {/* Settings Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gold/20 pb-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                isActive
                  ? 'bg-maroon text-white shadow-sm'
                  : 'bg-white border border-gold/25 text-maroon-darker/80 hover:bg-gold/10'
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'helpline' && (
        <div className="bg-white rounded-3xl shadow-sm border border-gold/25 p-6 sm:p-8">
          {loading ? (
            <div className="flex justify-center py-12 text-maroon">
              <Loader2 size={28} className="animate-spin" />
            </div>
          ) : (
            <form onSubmit={handleSaveHelpline} className="space-y-5">
              <div className="border-b border-gold/20 pb-3">
                <h3 className="text-lg font-bold text-maroon">Helpline Details</h3>
                <p className="text-xs text-maroon-darker/60 mt-0.5">
                  These helpline numbers appear in the right sidebar of the Home page for devotees.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1.5">
                    Primary Helpline Number *
                  </label>
                  <input
                    type="text"
                    name="primaryPhone"
                    value={helpline.primaryPhone}
                    onChange={handleChange}
                    placeholder="e.g. 1800-309-8800"
                    className="w-full px-4 py-2.5 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1.5">
                    Alternate / Emergency Phone
                  </label>
                  <input
                    type="text"
                    name="secondaryPhone"
                    value={helpline.secondaryPhone}
                    onChange={handleChange}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-4 py-2.5 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1.5">
                    WhatsApp Support Number
                  </label>
                  <input
                    type="text"
                    name="whatsappNumber"
                    value={helpline.whatsappNumber}
                    onChange={handleChange}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-4 py-2.5 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-maroon-darker/80 mb-1.5">
                    Support Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={helpline.email}
                    onChange={handleChange}
                    placeholder="e.g. support@mandirsetu.org"
                    className="w-full px-4 py-2.5 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-1.5">
                  Service Hours / Availability
                </label>
                <input
                  type="text"
                  name="availability"
                  value={helpline.availability}
                  onChange={handleChange}
                  placeholder="e.g. 5:00 AM – 10:00 PM IST"
                  className="w-full px-4 py-2.5 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-maroon-darker/80 mb-1.5">
                  Short Helpline Note
                </label>
                <textarea
                  name="note"
                  rows={2}
                  value={helpline.note}
                  onChange={handleChange}
                  placeholder="e.g. On-ground Temple Sevadars ready to assist pilgrims."
                  className="w-full px-4 py-2.5 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none resize-none"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-7 py-2.5 rounded-xl bg-gradient-to-r from-maroon to-maroon-dark hover:from-maroon-dark hover:to-maroon-darker text-white font-bold flex items-center gap-2 shadow-md shadow-maroon/20 cursor-pointer disabled:opacity-60 transition-all"
                >
                  {saving ? (
                    <><Loader2 size={18} className="animate-spin" /> Saving...</>
                  ) : (
                    <><Save size={18} /> Save Helpline Details</>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
