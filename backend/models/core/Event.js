import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  date: {
    type: String,
    required: true,
    trim: true,
  },
  time: {
    type: String,
    required: true,
    trim: true,
  },
  location: {
    type: String,
    required: true,
    trim: true,
  },
  image: {
    type: String,
    // required: true,
  },
  description: {
    type: String,
    // required: true,
  },
  category: {
    type: String,
    required: true,
  },
  dham: { type: mongoose.Schema.Types.ObjectId, ref: 'Dham' },
  mandir: { type: mongoose.Schema.Types.ObjectId, ref: 'Mandir' },
  isBookingAvailable: { type: Boolean, default: false },
  ticketPrice: { type: Number, default: 0 },
  totalSeats: { type: Number },
  bookedSeats: { type: Number, default: 0 },
}, { timestamps: true });

eventSchema.index({ category: 1 });
eventSchema.index({ title: 'text', location: 'text' });

const Event = mongoose.model('Event', eventSchema);
export default Event;
