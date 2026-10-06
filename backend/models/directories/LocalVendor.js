import mongoose from 'mongoose';

const localVendorSchema = new mongoose.Schema({
  shopName: { type: String, required: true, trim: true },
  ownerName: { type: String, required: true, trim: true },
  category: { 
    type: String, 
    required: true, 
    enum: ['Prasad', 'Flowers', 'Books', 'Clothes', 'Transport', 'General', 'Other'] 
  },
  description: { type: String, trim: true },
  mandir: { type: mongoose.Schema.Types.ObjectId, ref: 'Mandir' },
  dham: { type: mongoose.Schema.Types.ObjectId, ref: 'Dham' },
  onboardedByStaff: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' },
  onboardedByAdmin: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  location: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
  },
  geolocation: {
    latitude: { type: String },
    longitude: { type: String },
  },
  contact: {
    phone: { type: String, required: true },
    email: { type: String, trim: true, lowercase: true },
    website: { type: String, trim: true },
  },
  profilePic: { type: String },
  gallery: [{ type: String }],
  status: {
    type: String,
    enum: ['active', 'pending', 'inactive'],
    default: 'active',
  }
}, { timestamps: true });

const LocalVendor = mongoose.model('LocalVendor', localVendorSchema);
export default LocalVendor;
