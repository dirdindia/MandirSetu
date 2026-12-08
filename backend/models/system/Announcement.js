import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Announcement title is required'],
      trim: true,
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
    },
    fullText: {
      type: String,
      required: [true, 'Announcement details are required'],
      trim: true,
    },
    // Named `isMarkedNew` to avoid colliding with Mongoose's built-in `doc.isNew`
    isMarkedNew: {
      type: Boolean,
      default: true,
    },
    actionLabel: {
      type: String,
      trim: true,
      default: '',
    },
    actionLink: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

announcementSchema.index({ isMarkedNew: 1, createdAt: -1 });

const Announcement = mongoose.model('Announcement', announcementSchema);
export default Announcement;
