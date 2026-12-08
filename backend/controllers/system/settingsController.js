import SiteSettings from '../../models/system/SiteSettings.js';

const DEFAULT_HELPLINE = {
  primaryPhone: '1800-309-8800',
  secondaryPhone: '',
  whatsappNumber: '',
  email: 'support@mandirsetu.org',
  availability: '5:00 AM – 10:00 PM IST',
  note: 'On-ground Temple Sevadars ready to assist pilgrims.',
};

export const getSettings = async (req, res) => {
  try {
    const settings = await SiteSettings.findOne({ key: 'global' });
    res.status(200).json({
      status: 'success',
      data: settings || { key: 'global', helpline: DEFAULT_HELPLINE },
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
      data: updated,
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};
