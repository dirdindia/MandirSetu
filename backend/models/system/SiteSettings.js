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
  },
  { timestamps: true }
);

const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
export default SiteSettings;
