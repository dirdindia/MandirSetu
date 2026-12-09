import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'global',
    },
    helpline: {
      primaryPhone: {
        type: String,
        trim: true,
        default: '1800-309-8800',
      },
      secondaryPhone: {
        type: String,
        trim: true,
        default: '',
      },
      whatsappNumber: {
        type: String,
        trim: true,
        default: '',
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
        default: 'support@mandirsetu.org',
      },
      availability: {
        type: String,
        trim: true,
        default: '5:00 AM – 10:00 PM IST',
      },
      note: {
        type: String,
        trim: true,
        default: 'On-ground Temple Sevadars ready to assist pilgrims.',
      },
    },
    general: {
      platformName: { type: String, trim: true, default: 'MandirSetu' },
      tagline: {
        type: String,
        trim: true,
        default: 'Bridging devotees and divine Indian temples.',
      },
      mantra: {
        type: String,
        trim: true,
        default: 'ॐ नमो भगवते वासुदेवाय नमः',
      },
      headquarters: {
        type: String,
        trim: true,
        default: 'Sector-5, Haridwar, Uttarakhand',
      },
      copyrightText: {
        type: String,
        trim: true,
        default: 'All rights reserved by DIRD India Pvt Ltd.',
      },
      website: { type: String, trim: true, default: 'https://mandirsetu.org' },
      instagram: { type: String, trim: true, default: '' },
      facebook: { type: String, trim: true, default: '' },
      youtube: { type: String, trim: true, default: '' },
      twitter: { type: String, trim: true, default: '' },
    },
    operations: {
      gstPercentage: { type: Number, min: 0, max: 100, default: 5 },
      platformFee: { type: Number, min: 0, default: 0 },
      standardDeliveryCharge: { type: Number, min: 0, default: 49 },
      freeDeliveryAbove: { type: Number, min: 0, default: 499 },
      allowGroupBookings: { type: Boolean, default: true },
      allowPrasadOrders: { type: Boolean, default: true },
      allowSevadarRegistrations: { type: Boolean, default: true },
      maintenanceMode: { type: Boolean, default: false },
      maintenanceMessage: {
        type: String,
        trim: true,
        default: 'MandirSetu is undergoing scheduled sacred maintenance. Please check back shortly.',
      },
    },
    homepage: {
      heroBadgeText: {
        type: String,
        trim: true,
        default: 'ॐ नमो भगवते वासुदेवाय नमः • Verified Pilgrimage Ecosystem',
      },
      showPanchang: { type: Boolean, default: true },
      showDailyGita: { type: Boolean, default: true },
      showAnnouncements: { type: Boolean, default: true },
      showHelpline: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
export default SiteSettings;
