import mongoose from 'mongoose';

const dishSchema = new mongoose.Schema({
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
  },
  category: {
    type: String,
    enum: ['Veg', 'Non-Veg', 'Vegan', 'Egg', 'Prasadam', 'Veg Thali'],
    default: 'Veg',
  },
  subCategory: {
    type: String,
    enum: ['Standard', 'Premium', 'VIP', 'Regular'],
    default: 'Regular',
  },
  items: {
    type: [String],
    default: [],
  },
  cuisine: {
    type: String,
    trim: true,
  },
  dishImages: {
    type: [String],
    default: [],
  },
  isAvailable: {
    type: Boolean,
    default: true,
  }
}, { timestamps: true });

const Dish = mongoose.model('Dish', dishSchema);
export default Dish;
