import SiteSettings from '../../models/system/SiteSettings.js';

export const DEFAULT_SETTINGS = {
  key: 'global',
  helpline: {
    primaryPhone: '1800-309-8800',
    secondaryPhone: '',
    whatsappNumber: '',
    email: 'support@mandirsetu.org',
    availability: '5:00 AM – 10:00 PM IST',
    note: 'On-ground Temple Sevadars ready to assist pilgrims.',
  },
  general: {
    platformName: 'MandirSetu',
    tagline: 'Bridging devotees and divine Indian temples.',
    mantra: 'ॐ नमो भगवते वासुदेवाय नमः',
    headquarters: 'Sector-5, Haridwar, Uttarakhand',
    copyrightText: 'All rights reserved by DIRD India Pvt Ltd.',
    website: 'https://mandirsetu.org',
    instagram: '',
    facebook: '',
    youtube: '',
    twitter: '',
  },
  operations: {
    gstPercentage: 5,
    platformFee: 0,
    standardDeliveryCharge: 49,
    freeDeliveryAbove: 499,
    allowGroupBookings: true,
    allowPrasadOrders: true,
    allowSevadarRegistrations: true,
    maintenanceMode: false,
    maintenanceMessage: 'MandirSetu is undergoing scheduled sacred maintenance. Please check back shortly.',
  },
  homepage: {
    heroBadgeText: 'ॐ नमो भगवते वासुदेवाय नमः • Verified Pilgrimage Ecosystem',
    showPanchang: true,
    showDailyGita: true,
    showAnnouncements: true,
    showHelpline: true,
  },
};

const SECTION_SANITIZERS = {
  general: (body) => ({
    platformName: body.platformName?.trim() || DEFAULT_SETTINGS.general.platformName,
    tagline: body.tagline?.trim() || '',
    mantra: body.mantra?.trim() || '',
    headquarters: body.headquarters?.trim() || '',
    copyrightText: body.copyrightText?.trim() || '',
    website: body.website?.trim() || '',
    instagram: body.instagram?.trim() || '',
    facebook: body.facebook?.trim() || '',
    youtube: body.youtube?.trim() || '',
    twitter: body.twitter?.trim() || '',
  }),
  operations: (body) => ({
    gstPercentage: Math.min(100, Math.max(0, Number(body.gstPercentage) || 0)),
    platformFee: Math.max(0, Number(body.platformFee) || 0),
    standardDeliveryCharge: Math.max(0, Number(body.standardDeliveryCharge) || 0),
    freeDeliveryAbove: Math.max(0, Number(body.freeDeliveryAbove) || 0),
    allowGroupBookings: Boolean(body.allowGroupBookings),
    allowPrasadOrders: Boolean(body.allowPrasadOrders),
    allowSevadarRegistrations: Boolean(body.allowSevadarRegistrations),
    maintenanceMode: Boolean(body.maintenanceMode),
    maintenanceMessage: body.maintenanceMessage?.trim() || '',
  }),
  homepage: (body) => ({
    heroBadgeText: body.heroBadgeText?.trim() || DEFAULT_SETTINGS.homepage.heroBadgeText,
    showPanchang: Boolean(body.showPanchang),
    showDailyGita: Boolean(body.showDailyGita),
    showAnnouncements: Boolean(body.showAnnouncements),
    showHelpline: Boolean(body.showHelpline),
  }),
};

const mergeWithDefaults = (doc) => {
  const plain = doc?.toObject ? doc.toObject() : doc || {};
  return {
    key: 'global',
    helpline: { ...DEFAULT_SETTINGS.helpline, ...(plain.helpline || {}) },
    general: { ...DEFAULT_SETTINGS.general, ...(plain.general || {}) },
    operations: { ...DEFAULT_SETTINGS.operations, ...(plain.operations || {}) },
    homepage: { ...DEFAULT_SETTINGS.homepage, ...(plain.homepage || {}) },
  };
};

export const getSettings = async (req, res) => {
  try {
    const settings = await SiteSettings.findOne({ key: 'global' });
    res.status(200).json({
      status: 'success',
      data: mergeWithDefaults(settings),
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

export const updateHelplineSettings = async (req, res) => {
  try {
    const {
      primaryPhone,
      secondaryPhone,
      whatsappNumber,
      email,
      availability,
      note,
    } = req.body;

    if (!primaryPhone?.trim()) {
      return res.status(400).json({ message: 'Primary helpline number is required.' });
    }

    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'global' },
      {
        $set: {
          key: 'global',
          helpline: {
            primaryPhone: primaryPhone.trim(),
            secondaryPhone: secondaryPhone?.trim() || '',
            whatsappNumber: whatsappNumber?.trim() || '',
            email: email?.trim() || '',
            availability: availability?.trim() || '',
            note: note?.trim() || '',
          },
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      status: 'success',
      message: 'Helpline settings updated successfully',
      data: mergeWithDefaults(updated),
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

export const updateSettingsSection = async (req, res) => {
  try {
    const { section } = req.params;
    const sanitizer = SECTION_SANITIZERS[section];
    if (!sanitizer) {
      return res.status(400).json({ message: `Unknown settings section: ${section}` });
    }

    const sanitizedPayload = sanitizer(req.body || {});
    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'global' },
      {
        $set: {
          key: 'global',
          [section]: sanitizedPayload,
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      status: 'success',
      message: `${section.charAt(0).toUpperCase() + section.slice(1)} settings updated successfully`,
      data: mergeWithDefaults(updated),
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};
