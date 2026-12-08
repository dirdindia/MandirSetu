import Announcement from '../../models/system/Announcement.js';

export const getAnnouncements = async (req, res) => {
  try {
    const filter = req.query.onlyNew === 'true' ? { isMarkedNew: true } : {};
    const announcements = await Announcement.find(filter).sort({ createdAt: -1 }).limit(50);

    res.status(200).json({
      status: 'success',
      data: announcements,
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

export const createAnnouncement = async (req, res) => {
  try {
    const { title, category, fullText, isMarkedNew, actionLabel, actionLink } = req.body;

    if (!title?.trim() || !fullText?.trim()) {
      return res.status(400).json({ message: 'Title and full announcement text are required.' });
    }

    const announcement = await Announcement.create({
      title: title.trim(),
      category: category?.trim() || 'General',
      fullText: fullText.trim(),
      isMarkedNew: typeof isMarkedNew === 'boolean' ? isMarkedNew : true,
      actionLabel: actionLabel?.trim() || '',
      actionLink: actionLink?.trim() || '',
    });

    res.status(201).json({
      status: 'success',
      message: 'Announcement created successfully',
      data: announcement,
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

export const updateAnnouncement = async (req, res) => {
  try {
    const { title, category, fullText, isMarkedNew, actionLabel, actionLink } = req.body;
    const updates = {};

    if (title !== undefined) updates.title = title.trim();
    if (category !== undefined) updates.category = category.trim() || 'General';
    if (fullText !== undefined) updates.fullText = fullText.trim();
    if (isMarkedNew !== undefined) updates.isMarkedNew = Boolean(isMarkedNew);
    if (actionLabel !== undefined) updates.actionLabel = actionLabel.trim();
    if (actionLink !== undefined) updates.actionLink = actionLink.trim();

    const updated = await Announcement.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Announcement updated successfully',
      data: updated,
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

export const deleteAnnouncement = async (req, res) => {
  try {
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Announcement deleted successfully',
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};
