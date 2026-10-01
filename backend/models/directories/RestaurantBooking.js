import mongoose from 'mongoose';

const restaurantBookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  mandir: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Mandir'
  },
  dham: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dham'
  },
  // Original Request Details
  checkInDate: { type: Date, required: true },
  checkOutDate: { type: Date, required: true },
  guests: {
    adults: { type: Number, required: true, min: 1 },
    children: { type: Number, default: 0 }
  },
  dishsRequired: { type: Number, required: true, min: 1 },
  dishType: { type: String, trim: true },
  specialRequests: { type: String, trim: true },
  selectedDishes: [{
    dishId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dish' },
    name: String,
    quantity: Number,
    price: Number
  }],

  // Counter Proposal (Alternate Details by Staff)
  proposedCheckInDate: { type: Date },
  proposedCheckOutDate: { type: Date },
  proposeddishs: { type: Number },
  proposeddishType: { type: String, trim: true },
  staffMessage: { type: String, trim: true },

  // Pricing & Payment
  quotedTotalAmount: { type: Number },
  advanceRequired: { type: Number },
  advancePaid: { type: Number, default: 0 },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'AdvancePaid', 'FullyPaid', 'Refunded'],
    default: 'Pending'
  },
  
  // Razorpay Details
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },

  // Booking Status
  status: {
    type: String,
    enum: [
      'Pending Request',    // User submitted request
      'Alternate Proposed', // Staff proposed new dates
      'Quote Sent',         // Ready for payment
      'Confirmed',          // Advance paid
      'Completed',          // Stay completed
      'Cancelled'           // Cancelled by user or staff
    ],
    default: 'Pending Request'
  },

  // Track who handled it
  handledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff'
  }
}, { timestamps: true });

const RestaurantBooking = mongoose.model('RestaurantBooking', restaurantBookingSchema);
export default RestaurantBooking;
