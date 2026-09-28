import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  hotel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hotel',
    required: true,
  },
  roomType: {
    type: String,
    required: true,
    trim: true,
  },
  totalRooms: {
    type: Number,
    required: true,
    min: 1,
  },
  pricePerNight: {
    type: Number,
    required: true,
  },
  amenities: {
    type: [String],
    default: [],
  },
  occupancy: {
    type: Number,
    required: true,
    default: 2,
  },
  bedType: {
    type: String,
    trim: true,
  },
  roomImages: {
    type: [String],
    default: [],
  },
  isAvailable: {
    type: Boolean,
    default: true,
  }
}, { timestamps: true });

const Room = mongoose.model('Room', roomSchema);
export default Room;
