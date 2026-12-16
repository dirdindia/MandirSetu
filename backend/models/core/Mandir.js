import mongoose from 'mongoose';

const mandirSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  establishedYear: {
    type: String,
    trim: true,
  },
  mainDeity: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  category: {
    type: String,
    trim: true,
  },
  affiliationType: {
    type: String,
    enum: ['individual', 'dham'],
    default: 'individual',
  },
  dham: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dham'
  },
  schedule: {
    openTime: { type: String, trim: true },
    closeTime: { type: String, trim: true },
  },
  howToReach: {
    bus: { type: String, trim: true },
    train: { type: String, trim: true },
    air: { type: String, trim: true },
  },
  location: {
    country: { type: String, trim: true, default: 'India' },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
  },
  contact: {
    phone: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true },
    website: { type: String, trim: true },
  },
  profilePic: {
    type: String, // URL of the profile picture
  },
  gallery: [{
    type: String, // Array of URLs
  }],
  geolocation: {
    latitude: { type: String },
    longitude: { type: String },
  },
  status: {
    type: String,
    enum: ['active', 'pending', 'inactive'],
    default: 'active',
  },
  bestTimeToVisit: [{ type: String }],
  placesToVisitNear: [{ type: String }],
  majorFestivals: [{ type: String }],
  aartiTimings: [{
    name: { type: String, trim: true },
    time: { type: String, trim: true }
  }],
  visitorInformation: [{ type: String }],
  darshanTimings: [{
    name: { type: String, trim: true },
    fromTime: { type: String, trim: true },
    toTime: { type: String, trim: true }
  }],
  mandirSetuTip: { type: String, trim: true },
  religiousImportance: { type: String, trim: true },
  placementOnTop: { type: Boolean, default: false },
}, { timestamps: true });

mandirSchema.index({ placementOnTop: -1, createdAt: -1 });
mandirSchema.index({ dham: 1 });
mandirSchema.index({ status: 1 });
mandirSchema.index({ 'location.city': 1 });
mandirSchema.index({ 'location.state': 1 });
mandirSchema.index({ name: 'text' });

const Mandir = mongoose.model('Mandir', mandirSchema);
export default Mandir;
